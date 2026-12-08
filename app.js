import { people, prompts, plans, recordTypes, safety, errors, scenarios, sourcePdfs } from './fixtures.js';

const app = document.querySelector('#app');
const appContent = document.querySelector('#app-content');
const deviceFrame = app.querySelector('.air2-device-frame');
let deviceReady = false;
let deviceListVisible = true;
let pendingDeviceFrom = null;
let deviceSource;
let deviceFallbackTimer;
const storeKey = 'cozie-prototype-v1';
const id = () => crypto.randomUUID();
const samplePhoto = 'assets/sample-photo.png';
const emptyThread = () => ({ id: id(), title: 'New Chat', messages: [] });
const defaultData = () => ({
  baby: 0, memory: true, records: [], threads: [], current: null, planStates: {},
});
let data = restore();
let state;
let toastTimer;
let attempt = 0;
let viewVersion = 0;
let lastDialog;
let focusReturn;
let viewRecordIds = new Set();
let localFiles = new Map();

function restore() {
  try { return { ...defaultData(), ...JSON.parse(localStorage.getItem(storeKey)) }; }
  catch { return defaultData(); }
}
function save() {
  if (state.demo) return;
  try { localStorage.setItem(storeKey, JSON.stringify(data)); }
  catch { toast('Your browser could not save this session.'); }
}
function freshState(demo = false) {
  return {
    demo, thread: null, page: 'ai', sheet: null, draft: '', files: [], voice: null, voiceToken: 0, historyWindow: 24,
    turn: null, notice: '', expanded: new Set(), preview: null, feedback: '',
    period: 'Day', reading: null,
  };
}
function esc(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function icon(name, css = '') {
  const file = name === 'home-active' ? 'v1/973b9021dc204deb1917a275.svg' :
    ['avatar', 'mascot', 'mascot-neutral'].includes(name) ? name + '.png' : name + '.svg';
  return '<img class="icon ' + css + '" src="assets/' + file + '" alt="" draggable="false">';
}
function action(name, label, asset, css = 'round', attr = '') {
  if (asset === 'close' && name !== 'close-preview') asset = 'close-ui';
  return '<button type="button" class="' + css + '" data-action="' + name + '" aria-label="' + esc(label) + '" ' + attr + '>' + (asset ? icon(asset) : esc(label)) + '</button>';
}
function button(name, label, css = 'primary', attr = '') {
  return '<button type="button" class="' + css + '" data-action="' + name + '" ' + attr + '>' + esc(label) + '</button>';
}
function thread() {
  return state.thread ?? data.threads.find(item => item.id === data.current);
}
function recordById(key) { return data.records.find(item => item.id === key); }
function planState(kind) {
  return (data.planStates[kind] ??= { status: 'offer', answers: [], schedule: [] });
}
function rememberThread() {
  if (!state.thread) {
    state.thread = emptyThread();
  }
  if (!data.threads.includes(state.thread)) data.threads.unshift(state.thread);
  data.current = state.thread.id;
  return state.thread;
}
function append(user, reply) {
  const current = rememberThread();
  current.messages.push({ id: id(), role: 'user', text: user, sentAt: Date.now() }, { id: id(), role: 'assistant', ...reply });
  if (current.messages.length === 2) current.title = user.slice(0, 50);
  save();
}
function seedRecords(types = ['Pumping', 'Feeding', 'Sleep Timer']) {
  return types.map((type) => makeRecord(type, recordTypes.find(item => item.name === type).sample));
}
function makeRecord(type, value, at) {
  const spec = recordTypes.find(item => item.name === type);
  const record = { id: id(), type, value, at: at || spec.at, updated: Date.now(), thread: thread()?.id };
  if (type.endsWith('Timer')) record.started = Date.now() - 10000;
  data.records.push(record);
  return record;
}
function showSheet(type, options = {}) {
  if (!state.sheet) focusReturn = document.activeElement;
  state.sheet = { type, ...options };
  render();
}
function closeSheet() {
  if (state.calendarReturn || state.checklistReturn) {
    location.hash = state.calendarReturn || state.checklistReturn;
    return;
  }
  state.sheet = null;
  render();
  focusReturn?.isConnected && focusReturn.focus();
  focusReturn = null;
}
function toast(message) {
  state.notice = message;
  const target = document.querySelector('#toast');
  if (target) {
    target.textContent = message;
    target.hidden = !message;
  }
  clearTimeout(toastTimer);
  const version = viewVersion;
  toastTimer = setTimeout(() => {
    if (version !== viewVersion) return;
    state.notice = '';
    const element = document.querySelector('#toast');
    if (element) element.hidden = true;
  }, 2800);
}
function openDevice() {
  if (location.hash === '#device') return;
  if (deviceReady) location.hash = '#device';
  else pendingDeviceFrom = location.hash;
}
function changePage(page) {
  if (page === 'device') return openDevice();
  if (page === 'mvp') { location.hash = 'v1/nudge'; return; }
  stopReading();
  if (state.turn) stopTurn();
  state.page = page;
  state.sheet = null;
  render({ top: true });
}
function newChat() {
  stopReading();
  if (state.turn) stopTurn();
  state.restoredThread = false;
  data.current = null;
  state.thread = null;
  state.sheet = null;
  state.draft = '';
  state.files = [];
  state.voice = null;
  state.historyWindow = 24;
  state.modifying = null;
  state.logMode = false;
  state.pendingLog = null;
  state.page = 'ai';
  save();
  render({ top: true });
}

function topbar() {
  if (state.entry) {
    return '<header class="toolbar entry-toolbar">' + action('history', 'History', 'menu') +
      (thread()?.messages.length ? '<strong>Cozie AI</strong>' : '') + '<div>' +
      action('entry-read', 'Read response aloud', 'volume') + action('page', 'Close Cozie AI', 'close', 'round', 'data-value="mvp"') + '</div></header>';
  }
  return '<header class="toolbar">' + action('history', 'History', 'menu') +
    '<button class="profile" data-action="babies">' + icon('avatar', 'avatar') + '<span>' + people[data.baby] + '</span>' + icon('chevrons') + '</button>' +
    action('new', 'New Chat', 'new-chat') + '</header>';
}
function tabBar(selected = 'ai') {
  const tabs = [
    ['mvp', 'Home', 'home'], ['device', 'Device', 'device'], ['community', 'Community', 'community'], ['me', 'Me', 'me'],
  ];
  return '<div class="split-tabbar"><nav class="tabbar" aria-label="Main navigation">' + tabs.map(([key, name, asset]) =>
    '<button data-action="page" data-value="' + key + '" ' + (key === 'community' || key === 'me' ? 'disabled' : key === selected ? 'aria-current="page"' : '') + '>' +
    icon(asset + (key === selected ? '-active' : '')) + '<span>' + name + '</span></button>').join('') + '</nav><a href="#v1/cozie" class="cozie-tab" aria-label="Cozie AI" ' +
    (selected === 'ai' ? 'aria-current="page"' : '') + '><img alt="" src="assets/v1/8e99f3c102981aa7022d742e.png"></a></div>';
}
function quickActions() {
  const actions = [
    ['lactation', 'Lactation Plan', 'lactation'], ['log', 'Smart Log', 'log'],
    ['sleep', 'BB Sleep Forecast', 'sleep'], ['coming', 'Voice Log', 'wave'],
  ];
  if (state.entry || state.multimodal) [actions[1], actions[2]] = [actions[2], actions[1]];
  else if (thread()?.messages.some(item => item.plan === 'lactation')) [actions[1], actions[3]] = [actions[3], actions[1]];
  return '<div class="quick-actions" aria-label="Quick actions">' + actions.map(([key, title, asset]) =>
    '<button class="chip" data-action="' + key + '">' + icon(asset) + title + '</button>').join('') + '</div>';
}
function timers() {
  return data.records.filter(record => record.started && !record.deleted).map(record =>
    '<button class="timer-bubble" data-action="record" data-value="' + record.id + '">' + icon('timer') +
    '<span data-started="' + record.started + '">' + duration(Date.now() - record.started) + '</span></button>').join('');
}
function attachmentTile(file, draft = false, messageId = '') {
  const source = localFiles.get(file.id)?.url || file.src;
  const photo = file.type === 'image' && source;
  return '<div class="attachment-tile ' + (photo ? 'photo' : 'document') + '"><button class="attachment-open" data-action="preview" data-value="' + file.id + '" data-message="' + messageId + '" aria-label="Preview ' + esc(file.name) + '">' +
    (photo ? '<img src="' + esc(source) + '" alt="' + esc(file.name) + '">' : '<span class="file-symbol">▤</span><strong>' + esc(file.name) + '</strong><small>' + esc(file.ext || 'FILE') + '</small>') + '</button>' +
    (draft && file.status === 'uploading' ? '<span class="attachment-mask"><i class="spinner"></i></span>' : '') +
    (draft && file.status === 'failed' ? '<span class="attachment-mask">' + action('retry-file', 'Retry upload', 'retry', 'mini', 'data-value="' + file.id + '"') + '</span>' : '') +
    (draft ? action('remove-file', 'Remove attachment', 'close', 'remove-attachment', 'data-value="' + file.id + '"') : '') + '</div>';
}
function canSend() {
  return !state.turn && Boolean(state.draft.trim() || state.files.length) && state.files.every(file => file.status === 'ready');
}
function composer() {
  const voice = state.voice;
  const mediaHome = state.multimodal ? action('page', 'Home', 'media-home', 'round media-home', 'data-value="mvp"') : '';
  const status = { ready: 'Ready', listening: 'Listening…', transcribing: 'Transcribing…', sending: 'Sending…', error: 'Couldn’t transcribe. Try again.' };
  const draftTiles = state.files.length ? '<div class="attachment-strip">' + state.files.map(file => attachmentTile(file, true)).join('') + '</div>' : '';
  return '<footer class="chat-footer">' + (timers() ? '<div class="timer-group">' + timers() + '</div>' : '') + quickActions() + '<div class="composer-wrap">' + mediaHome +
    '<form class="composer ' + (state.files.length ? 'has-files' : '') + '" id="composer">' + draftTiles +
    (voice && voice !== 'transcribed'
      ? '<div class="voice-row">' + action('cancel-voice', 'Cancel voice', 'close', 'icon-button') + '<span role="status">' +
        (['listening','transcribing','sending'].includes(voice) ? icon('wave') : '') + status[voice] + (voice === 'listening' && state.listeningUntil ? ' <small data-countdown></small>' : '') + '</span>' +
        (voice === 'ready' || voice === 'error' ? action('listen', 'Start recording', 'mic', 'icon-button') :
        voice === 'listening' ? button('transcribe', 'Transcribe', 'voice-control') + button('voice-send', 'Send', 'voice-control') : '') + '</div>'
      : '<div class="composer-row">' + action('attachments', 'Add attachment', 'plus', 'icon-button') +
        '<textarea id="draft" aria-label="Chat with Cozie" placeholder="Chat with Cozie" rows="1" maxlength="12000">' + esc(state.draft) + '</textarea>' +
        action('voice', 'Voice input', 'mic', 'icon-button') +
        (state.turn ? button('stop', '■', 'send', 'aria-label="Stop generating"') :
          '<button class="send" type="submit" aria-label="Send message" ' + (canSend() ? '' : 'disabled') + (state.draft || state.files.length || state.multimodal ? '' : ' hidden') + '>↑</button>') +
        '</div>') + '</form></div></footer>';
}
function planCard(kind) {
  const spec = plans[kind];
  const plan = planState(kind);
  const labels = { offer: 'Create', form: 'Continue', generating: 'Generating…', failed: 'Retry', ready: 'View Schedule' };
  const description = { form: 'Your questionnaire is in progress.', generating: 'Cozie is preparing your schedule.', failed: 'Your plan couldn’t be generated. Please try again.', ready: 'Your personalized plan is ready.' };
  return '<section class="skill-card ' + kind + '"><h3>' + icon(kind === 'sleep' ? 'sleep-stars' : 'skill-stars') + spec.title + '</h3><p>' + (description[plan.status] || spec.subtitle) +
    '</p>' + (plan.status === 'offer' ? '<div class="benefits">' + spec.benefits.map(text => '<span>' + text + '</span>').join('') + '</div>' : '') +
    button('open-plan', labels[plan.status], 'primary', 'data-value="' + kind + '"' + (plan.status === 'generating' ? ' disabled' : '')) +
    (plan.status === 'ready' ? button('plan-data', 'View Data', 'secondary', 'data-value="' + kind + '"') : '') + '</section>';
}
function recordDateLabel(record) {
  return record.date ? new Date(record.date + 'T12:00:00').toLocaleDateString('en-US',{ month:'short', day:'numeric' }) : 'Mar 12';
}
function recordCard(keys) {
  return '<div class="record-group">' + keys.map(key => {
    const record = recordById(key);
    if (!record) return '';
    const spec = recordTypes.find(item => item.name === record.type);
    return '<button class="record-card ' + (record.deleted ? 'deleted' : '') + (viewRecordIds.has(key) ? ' changed' : '') + '" data-action="record" data-value="' + key + '">' +
      '<span class="record-icon ' + (spec.icon === 'timer' || spec.icon === 'sleep' ? 'violet' : record.type === 'Feeding' ? 'gold' : '') + '">' + icon(record.type === 'Pumping' ? 'pumping' : spec.icon) + '</span>' +
      '<span><small>' + record.type + '</small><strong>' + recordDateLabel(record) + ', ' + esc(record.at) + '</strong><span>' + esc(record.value) + '</span></span>' + icon('chevron-right') + '</button>';
  }).join('') + '</div>';
}
function answerActions(message) {
  const source = message.sources && !message.markdown ? sourcePdfs.feeding : null;
  return '<div class="answer-actions">' + action('copy', 'Copy response', 'copy', 'icon-button', 'data-value="' + message.id + '"') +
    action('like', 'Like response', 'like', 'icon-button ' + (message.vote === 'like' ? 'selected' : ''), 'data-value="' + message.id + '" aria-pressed="' + (message.vote === 'like') + '"') +
    action('dislike', 'Dislike response', 'dislike', 'icon-button ' + (message.vote === 'dislike' ? 'selected' : ''), 'data-value="' + message.id + '" aria-pressed="' + (message.vote === 'dislike') + '"') +
    action('read', state.reading === message.id ? 'Stop reading' : 'Read response aloud', 'volume', 'icon-button ' + (state.reading === message.id ? 'selected' : ''), 'data-value="' + message.id + '"') +
    action('regenerate', 'Regenerate response', 'retry', 'icon-button', 'data-value="' + message.id + '"') +
    (source ? sourcePdfMarkup(source,'Sources ↗','source-chip') : '') + '</div>' +
    '<div class="answer-meta">' + icon('reply-mascot') +
    (message.sources || message.safety === 'notice' ? '<small>For information purpose only.<br>Not medical advice.</small>' : '') + '</div>';
}
function sourcePdfMarkup(source,label,css) {
  return '<a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer" class="' + css +
    '" aria-label="' + esc(source.publisher + ' · ' + source.title + ' (PDF)') + '">' + esc(label) + '</a>';
}
function markdown(lang) {
  const zh = lang === 'zh';
  return '<div class="markdown" lang="' + (zh ? 'zh-CN' : 'en') + '"><h1>' + (zh ? '照护记录' : 'Your care overview') + '</h1><p>' +
    (zh ? '下面是今天的记录摘要。你可以在日历里查看每条记录。' : 'Here’s a summary of today’s care log. Check the calendar for each entry.') +
    '</p><h2>' + (zh ? '喂养和睡眠' : 'Feeding and sleep') + '</h2><ul><li>' + (zh ? '记录时间和奶量' : 'Note the time and amount') + '</li><li>' +
    (zh ? '对比最近的照护记录' : 'Compare recent records') + '</li></ul><blockquote>' + (zh ? '按照你和宝宝的节奏来。' : 'Take things at your and your baby’s pace.') +
    '</blockquote><hr><div class="table-scroll"><table><thead><tr><th>' + (zh ? '时间' : 'Time') + '</th><th>' + (zh ? '记录' : 'Record') + '</th><th>' + (zh ? '备注' : 'Notes') +
    '</th></tr></thead><tbody><tr><td>8:00 AM</td><td>' + (zh ? '喂养' : 'Feeding') + '</td><td>120 mL</td></tr></tbody></table></div><p><label><input type="checkbox" checked disabled> ' +
    (zh ? '已保存到日历' : 'Saved to calendar') + '</label></p><pre><code>care_log: saved</code></pre></div>';
}
function renderMessage(message) {
  const tiles = message.files?.length ? '<div class="attachment-strip sent">' + message.files.map(file => attachmentTile(file, false, message.id)).join('') + '</div>' : '';
  if (message.role === 'user') {
    const truncated = message.text.length > 215;
    const expanded = state.expanded.has(message.id);
    return '<article class="message user-message" data-id="' + message.id + '">' + tiles + (message.text ? '<div class="bubble ' + (truncated && !expanded ? 'truncated' : '') + '">' +
      '<div>' + esc(message.text) + '</div>' + (truncated ? button('expand', expanded ? '⌃' : '⌄', 'expand', 'aria-label="' + (expanded ? 'Collapse message' : 'Expand message') + '" aria-expanded="' + expanded + '" data-value="' + message.id + '"') : '') + '</div>' : '') + '</article>';
  }
  if (message.error) {
    const [title, text, cta] = errors[message.error];
    return '<article class="message"><div class="alert"><strong>' + title + '</strong><p>' + text + '</p>' +
      (cta ? button(message.error === 'server' ? 'help' : 'regenerate', cta, 'secondary', 'data-value="' + message.id + '"') : '') + '</div></article>';
  }
  const alert = message.safety ? '<div role="note" class="safety ' + message.safety + '">' + (message.safety === 'notice' ? '<span aria-hidden="true">ⓘ</span>' : icon('alert')) + '<div><strong class="sr-only">' +
    safety[message.safety][0] + '</strong>' + safety[message.safety][1] + '</div></div>' : '';
  return '<article class="message assistant-message">' + alert + (message.markdown ? markdown(message.markdown) :
      (message.text || message.safety ? '<div class="answer-text">' + esc(message.text || safety[message.safety][2]) + '</div>' : '')) + tiles +
    (message.hero ? '<button class="answer-image" data-action="preview" data-message="' + message.id + '" data-value="' + message.hero.id + '"><img alt="Preview result image" src="' + message.hero.src + '"></button>' : '') +
    (message.plan ? planCard(message.plan) : '') + (message.records ? recordCard(message.records) : '') +
    (message.records ? '<p class="answer-text">To check all the log histories go Home &gt; <button class="inline" data-action="calendar">Calendar</button>.</p>' : '') +
    (message.follow ? '<div class="follow-up">' + message.follow.map(prompt => button('suggest', prompt, 'suggestion', 'data-value="' + esc(prompt) + '"')).join('') + '</div>' : '') +
    (!message.streaming && (!message.plan || planState(message.plan).status === 'ready') && !['restricted', 'crisis'].includes(message.safety) ? answerActions(message) : '') + '</article>';
}
function messagesMarkup() {
  const messages = thread()?.messages ?? [];
  const visible = messages.slice(-state.historyWindow);
  const pending = state.turn;
  const older = visible.length < messages.length ? button('load-history', 'Load earlier messages', 'older-messages') : '';
  const rendered = visible.map((message, index) => {
    const stamp = message.sentAt ? new Date(message.sentAt) : null;
    const previous = visible.slice(0, index).findLast(item => item.role === 'user' && item.sentAt);
    const changedDay = previous && new Date(previous.sentAt).toDateString() !== stamp?.toDateString();
    const label = stamp ? (stamp.toDateString() === new Date().toDateString() ? 'Today' : stamp.toLocaleDateString('en', { month: 'short', day: 'numeric', ...(stamp.getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) })) +
      ' ' + stamp.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
    return (message.role === 'user' && stamp && (changedDay || (!previous && state.restoredThread)) ? '<time class="chat-timestamp">' + label + '</time>' : '') + renderMessage(message);
  }).join('');
  return older + rendered +
    (pending ? '<article class="message assistant-message process"><span class="spinner"></span><div role="status">' + esc(pending.phase) +
      '</div></article>' + (pending.partial ? renderMessage({ text: pending.partial, streaming: true }) : '') : '');
}
function aiPage() {
  const offer = thread()?.messages.length === 2 && thread().messages.at(-1).plan && !state.entry;
  return topbar() + '<section class="conversation' + (offer ? ' plan-offer' : '') + (state.multimodal ? ' media-conversation' : '') + '" id="conversation" aria-label="Conversation">' + messagesMarkup() + '</section>' +
    '<button class="jump-latest round" data-action="jump-latest" aria-label="Jump to latest message" hidden>↓</button>' +
    composer() + (state.multimodal || (state.entry && !state.longLayout) ? '<div class="home-indicator"></div>' : tabBar());
}
function fitDevice() {
  const viewportHeight = window.visualViewport?.height || innerHeight;
  const scale = Math.min(document.documentElement.clientWidth / 402, viewportHeight / 874, 1);
  app.style.setProperty('--device-scale',scale);
  app.style.setProperty('--device-width',Math.floor(402 * scale) + 'px');
  app.style.setProperty('--device-height',874 * scale + 'px');
}
function devicePage() {
  return '<div class="air2-chrome" ' + (deviceListVisible ? '' : 'hidden') + '>' +
    '<div class="air2-host-navigation">' + tabBar('device') + '</div>' +
    '<div class="home-indicator" aria-hidden="true"></div></div>';
}
window.addEventListener('resize',fitDevice);
window.visualViewport?.addEventListener('resize',fitDevice);
window.addEventListener('message', event => {
  if (event.source !== deviceFrame.contentWindow || event.data?.source !== deviceSource) return;
  if (event.data.type === 'cozie:air2-open-ai') {
    if (state?.page === 'device') location.hash = 'v1/intro';
    return;
  }
  if (event.data.type !== 'cozie:air2-device-list' || typeof event.data.visible !== 'boolean') return;
  clearTimeout(deviceFallbackTimer);
  deviceReady = true;
  deviceListVisible = event.data.visible;
  const chrome = app.querySelector('.air2-chrome');
  if (chrome) chrome.hidden = !deviceListVisible;
  if (pendingDeviceFrom !== null) {
    if (pendingDeviceFrom === location.hash) openDevice();
    pendingDeviceFrom = null;
  }
});
function requestDeviceState() {
  deviceFrame.contentWindow?.postMessage({ type:'cozie:air2-request-state', canOpenAI:true },'*');
}
function loadDevice(entry) {
  const url = new URL(entry,location.href);
  url.searchParams.set('cozie','1');
  deviceSource = url.href;
  deviceFrame.src = deviceSource;
}
deviceFrame.addEventListener('load',requestDeviceState);
const { localSource,bundledSource } = deviceFrame.dataset;
const localPreview = location.origin === 'http://127.0.0.1:8766' ? 'http://127.0.0.1:8765/index.html' : null;
const preferredDevice = location.protocol === 'file:' ? localSource : localPreview;
if (preferredDevice) {
  loadDevice(preferredDevice);
  deviceFallbackTimer = setTimeout(() => loadDevice(bundledSource),1600);
} else loadDevice(bundledSource);
fitDevice();
function hostPage() {
  const interior = '<div class="host-section"><div class="periods">' + ['Day', 'Week', 'Month'].map(period =>
    button('period', period, 'secondary ' + (state.period === period ? 'active' : ''), 'data-value="' + period + '"')).join('') + '</div>' +
    '<h2>Pumping</h2>' + chart('lactation') + '<div class="skill-card"><h3>AI Insights</h3><p>Today’s logged output is about 70% above your daily average.</p>' +
    button('insight-chat', 'Chat with Cozie') + '</div></div>';
  return '<header class="host-header">' + icon('avatar', 'avatar') + '<h1>Summary &amp; Trend</h1>' + action('calendar', 'Calendar', 'calendar') + '</header>' +
    '<section class="host-content" data-page="insight">' + interior + '</section>' + tabBar('mvp');
}
function indexPage() {
  return '<div class="scenario-page"><header><a href="#ai">‹ Cozie AI</a><h1>Prototype scenarios</h1><p>Choose a screen or interaction state.</p></header><div class="scenario-list">' +
    scenarios.map(([num, group, scenes]) => '<section><h2><span>' + num + '</span> ' + group + '</h2>' + scenes.map(([key, label, node]) =>
      '<div class="scenario-row"><a href="#scene/' + key + '">' + label + '</a>' + (node ? '<a class="figma-link" href="https://www.figma.com/design/lOeUPVsjbqiTBRDPS2mX2x/Cozie-AI-Design?node-id=' + node.replace(':', '-') + '" target="_blank" rel="noreferrer" aria-label="View ' + label + ' in Figma">↗</a>' : '') + '</div>').join('') + '</section>').join('') + '</div></div>';
}

function historySheet() {
  return (data.threads.length ? '<div class="history-list"><p class="muted">Today</p>' + data.threads.map(item =>
    '<div class="history-item">' + button('thread', item.title, 'history-open', 'data-value="' + item.id + '"') +
    button('remove-thread', '⋯', 'icon-button', 'data-value="' + item.id + '" aria-label="Delete conversation"') + '</div>').join('') + '</div>' :
    '<div class="empty"><h2>No history yet</h2><p>Start a new chat and your conversations will appear here.</p></div>') +
    '<div class="sheet-actions">' + button('settings', 'Settings', 'secondary') + button('new', 'New Chat') + '</div>';
}
function settingsSheet() {
  return '<div class="settings-profile">' + icon('avatar', 'avatar') + '<h2>Clare</h2></div><div class="sheet-list">' +
    '<label class="switch-row">' + icon('log') + '<span>Enable memory</span><input id="memory" type="checkbox" role="switch" ' + (data.memory ? 'checked' : '') + '></label>' +
    (data.memory ? '<button data-action="confirm-reset">' + icon('retry') + '<span>Reset Cozie memory<small>Clear what Cozie has learned about you</small></span></button>' : '') +
    '</div><div class="sheet-list"><button data-action="confirm-history">' + icon('trash') + '<span>Delete chat history<small>Permanently remove all saved conversations</small></span></button></div>' +
    '<p class="settings-note">Deleting chat history does not reset Cozie’s memory.<br>Resetting memory does not delete your saved conversations.</p>';
}
function planSheet(sheet) {
  const { kind, type } = sheet;
  const spec = plans[kind];
  const plan = planState(kind);
  let body, footer, title;
  if (type === 'plan-form') {
    const step = sheet.step ?? 0;
    title = kind === 'sleep' ? 'AI Baby Sleep' : 'AI Lactation Plan';
    if (kind === 'sleep' && step === -1) {
      body = '<div class="sleep-intro"><progress value="1" max="4"></progress>' + icon('sleep-intro', 'sleep-art') +
        '<h2>Designed for Generally<br>Healthy Babies</h2><p>Our AI sleep forecast is intended as a helpful parenting reference for generally healthy babies.</p></div>';
      footer = '<small class="sleep-footnote">This forecast is a helpful reference, not a medical recommendation.</small>' + button('plan-next', 'Next');
    } else {
      const [question, answers] = spec.questions[step];
      body = '<div class="form-step"><span>' + (step + 1) + '<em>/' + spec.questions.length + '</em></span><h2>' +
        (step === 0 && kind === 'lactation' ? 'Basic Information' : question) + '</h2></div>' +
        (step === 0 && kind === 'lactation' ? '<p class="field-label">Baby’s age</p><div class="stepper">' +
          button('age', '−', 'icon-button', 'data-value="-1" aria-label="Decrease age"') + '<strong>' + (plan.age ?? 1) +
          ((plan.age ?? 1) === 1 ? ' month' : ' months') + '</strong>' + action('age', 'Increase age', 'plus', 'icon-button', 'data-value="1"') +
          '</div><p class="field-label">Current pumping goal</p>' : '') +
        '<div class="choices">' + answers.map((answer, index) => {
          const extra = step === 0 && kind === 'lactation' ? ['To keep my current milk output steady', 'To boost my milk output', 'To transition away from pumping'][index] : '';
          const selected = plan.answers[step] === answer;
          return '<button data-action="plan-answer" data-value="' + esc(answer) + '" aria-pressed="' + selected + '">' + esc(answer) +
            (extra ? '<small>' + extra + '</small>' : '') + '<i class="radio"></i></button>';
        }).join('') + '</div>';
      footer = button('plan-next', 'Next', 'primary', plan.answers[step] ? '' : 'disabled');
      if (step > 0 || (kind === 'sleep' && step === 0)) footer += button('plan-back', 'Back', 'secondary');
    }
  } else if (type === 'plan-review') {
    title = 'Review Your Information';
    body = '<h2 class="sheet-heading">' + spec.title + '</h2><div class="choices">' + spec.questions.map(([question], index) =>
      '<button data-action="plan-edit-answer" data-value="' + index + '">' + esc(question) + '<small>' + esc(plan.answers[index] || 'Choose an answer') + '</small></button>').join('') + '</div>';
    footer = button('generate-plan', 'Generate Plan') + button('plan-back', 'Back', 'secondary');
  } else if (type === 'plan-generating') {
    title = spec.title;
    body = '<div class="empty"><div class="spinner"></div><h2>Creating your plan…</h2><p>You can return to the conversation while Cozie works.</p></div>';
    footer = button('close', 'Return to Chat', 'secondary');
  } else if (type === 'plan-data') {
    title = kind === 'sleep' ? 'Sleep Data' : 'Pumping Data';
    body = '<div class="periods">' + Object.keys(spec.data).map(key => button('period', key, 'secondary ' + (state.period === key ? 'active' : ''), 'data-value="' + key + '"')).join('') +
      '</div><div class="metrics">' + spec.data[state.period].map(value => '<strong>' + value + '</strong>').join('') + '</div>' + chart(kind);
  } else if (type === 'plan-checklist') {
    title = 'AI Lactation Plan';
    const checklist = plan.workChecklist || [];
    body = '<h2 class="sheet-heading">Pack for pumping at work</h2><ul class="choices">' +
      checklist.map(item => '<li>' + (item.checked ? '✓ ' : '') + esc(item.label) + '</li>').join('') + '</ul>';
    footer = button('close','Return to Chat','secondary');
  } else if (type === 'plan-event') {
    const event = plan.schedule.find(item => item.id === sheet.id);
    title = event ? 'Edit Schedule' : 'Add to Schedule';
    body = '<form id="event-form"><label>Time<input name="time" required value="' + esc(event?.time || '') + '" placeholder="e.g. 7:00 AM"></label>' +
      '<label>Activity<input name="label" required value="' + esc(event?.label || '') + '"></label></form>';
    footer = '<button type="submit" form="event-form" class="primary">Save</button>' +
      (event ? button('delete-event', 'Delete', 'secondary') : '');
  } else {
    title = kind === 'sleep' ? 'Today’s Sleep Schedule' : 'Today’s Pumping Schedule';
    body = '<h2 class="sheet-heading">' + spec.title + '</h2><p class="muted">Aug 10 | ' + plan.schedule.length + ' sessions</p><div class="schedule">' +
      plan.schedule.map(event => '<div class="schedule-row ' + (event.done ? 'completed' : '') + '">' +
        '<label><input type="checkbox" class="schedule-check" data-value="' + event.id + '" ' + (event.done ? 'checked' : '') +
        ' aria-label="Complete ' + esc(event.label) + '"></label><button data-action="edit-event" data-value="' + event.id + '"><strong>' +
        esc(event.time) + '</strong><span>' + esc(event.label) + '</span></button>' + icon('chevron-right') + '</div>').join('') +
      '</div><div class="host-grid">' + button('edit-event', 'Add Session', 'secondary') + button('plan-data', 'View Data', 'secondary', 'data-value="' + kind + '"') + '</div>';
  }
  return { title, body, footer, css: kind + ' plan-sheet' };
}
function chart(kind) {
  const values = { Day: [28, 51, 39, 68, 58, 78, 50], Week: [37, 66, 56, 81, 70, 73, 64], Month: [22, 45, 39, 50, 63, 60, 77] }[state.period];
  return '<div class="chart ' + kind + '" role="img" aria-label="' + state.period + ' sample trend">' +
    values.map((value, i) => '<div><span style="--height:' + value + '%"></span><small>' + (i + 1) + '</small></div>').join('') + '</div>';
}
function recordSheet(sheet) {
  const record = recordById(sheet.id);
  const types = sheet.type === 'record-types';
  if (types) return { title: 'Care Log', body: '<div class="record-types">' + recordTypes.map(item =>
    '<button data-action="add-record" data-value="' + item.name + '">' + icon(item.icon) + item.name + '</button>').join('') + '</div>' };
  if (!record || record.deleted) return { title: 'Failed to retrieve the record', body: '<p>It may have been deleted somewhere.</p>', footer: record && !record.external ?
    button('undo-record', 'Undo Delete', 'primary', 'data-value="' + record.id + '"') : button('close', 'OK'), css: 'compact' };
  const spec = recordTypes.find(item => item.name === record.type);
  return {
    title: 'Log ' + record.type,
    body: '<h2 class="sheet-heading">Log ' + record.type + '</h2><p class="record-date">' + recordDateLabel(record) + ', ' + esc(record.at) + '</p>' +
      (record.started ? '<div class="running-timer" data-started="' + record.started + '">' + duration(Date.now() - record.started) + '</div>' : '') +
      (record.type === 'Feeding' ? '<div class="feeding-switch"><button data-action="feeding-type" data-value="Breast" aria-pressed="' + record.value.startsWith('Breast') + '">Breast</button><button data-action="feeding-type" data-value="Bottle" aria-pressed="' + record.value.startsWith('Bottle') + '">Bottle</button></div><div class="feeding-art" aria-hidden="true"><strong>' + esc(record.value.match(/\d+/)?.[0] || '120') + '<small> mL</small></strong><span></span></div>' : '') +
      '<form id="record-form"><label>' + spec.label + '<input name="value" required value="' + esc(record.value) + '"></label><label>Time<input name="at" required value="' +
      esc(record.at) + '"></label><label>Note<textarea name="note" placeholder="Add a note">' + esc(record.note) + '</textarea></label></form>',
    footer: record.started ? button('finish-timer', 'End Timer', 'primary', 'data-value="' + record.id + '"') :
      '<button type="submit" form="record-form" class="primary">Save</button>' + button('delete-record', 'Delete', 'secondary', 'data-value="' + record.id + '"'),
    css: 'record-detail' + (record.type === 'Feeding' ? ' feeding' : ''),
  };
}
function batchDate(timestamp) {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date - date.getTimezoneOffset() * 60000).toISOString().slice(0,10);
}
function calendarSheet() {
  if (state.calendarDate) {
    const date = new Date(state.calendarDate + 'T12:00:00');
    const year = date.getFullYear();
    const month = date.getMonth();
    const monthLabel = date.toLocaleDateString('en-US',{ month:'short', year:'numeric' });
    const prefix = state.calendarDate.slice(0,7);
    const activeDay = state.day || date.getDate();
    const activeDate = prefix + '-' + String(activeDay).padStart(2,'0');
    const records = data.records.filter(item => !item.deleted && (item.date || batchDate(item.updated)) === activeDate);
    const blanks = '<span></span>'.repeat(new Date(year,month,1).getDay());
    const days = Array.from({length:new Date(year,month + 1,0).getDate()},(_,index) => {
      const day = index + 1;
      return button('calendar-day',String(day),'calendar-day ' + (day === activeDay ? 'active' : ''),'data-value="' + day + '"');
    }).join('');
    return { title:'Calendar', body:'<div class="calendar"><h2>' + monthLabel + '</h2><div class="calendar-grid">' +
      ['S','M','T','W','T','F','S'].map(day => '<small>' + day + '</small>').join('') + blanks + days +
      '</div></div><h3>Care Log</h3>' + (records.length ? recordCard(records.map(item => item.id)) : '<p class="muted">No records yet.</p>'),
      footer:button('record-types','Add Record') };
  }
  return { title: 'Calendar', body: '<div class="calendar"><h2>Mar 2026</h2><div class="calendar-grid">' +
    ['S','M','T','W','T','F','S'].map(day => '<small>' + day + '</small>').join('') + Array.from({length: 31}, (_, index) => button('calendar-day', String(index + 1), 'calendar-day ' + ((state.day || 12) === index + 1 ? 'active' : ''), 'data-value="' + (index + 1) + '"')).join('') +
    '</div></div><h3>Care Log</h3>' + (data.records.some(item => !item.deleted) ? recordCard(data.records.filter(item => !item.deleted).map(item => item.id)) : '<p class="muted">No records yet.</p>'),
    footer: button('record-types', 'Add Record') };
}
function confirmation(sheet, title, message, label) {
  return { title, body: '<p>' + message + '</p>', footer: button('confirm', label, 'primary') + button('close', 'Cancel', 'secondary'), css: 'compact' };
}
function sheetContent(sheet) {
  switch (sheet.type) {
    case 'message-menu': return { title: 'Message', body: '<div class="sheet-list">' +
      button('copy', 'Copy', '', 'data-value="' + sheet.id + '"') + button('modify', 'Modify', '', 'data-value="' + sheet.id + '"') + '</div>', css: 'compact' };
    case 'history': return { title: 'History', body: historySheet(), css: 'history-sheet' };
    case 'settings': return { title: 'Settings', body: settingsSheet() };
    case 'babies': return { title: 'Who is this about?', body: '<div class="sheet-list">' + people.map((name, index) =>
      '<button data-action="baby" data-value="' + index + '">' + icon('avatar', 'avatar') + '<span>' + name + '</span>' + (data.baby === index ? '✓' : '') + '</button>').join('') + '</div>', css: 'bottom-sheet' };
    case 'privacy': return { title: 'Privacy Statement', body: '<p>This prototype stores sample conversations, plans and care records in this browser. Attachment previews are available in this browser session.</p>', footer: button('close', 'Done'), css: 'compact' };
    case 'disclaimer': return { title: 'Medical Disclaimer', body: '<p>For information purpose only. Not medical advice.</p>', footer: button('close', 'Done'), css: 'compact' };
    case 'reset': return confirmation(sheet, 'Reset Cozie memory?', 'This will clear everything Cozie has learned about you. Your saved conversations will not be deleted.', 'Reset');
    case 'delete-history': return confirmation(sheet, 'Delete chat history?', 'This will permanently delete all your saved conversations. Cozie’s memory will not be reset.', 'Delete');
    case 'delete-thread': return confirmation(sheet, 'Delete this conversation?', 'This conversation will be permanently deleted from your history. This action can’t be undone.', 'Delete');
    case 'delete-record': return confirmation(sheet, 'Delete this record?', 'The record will be removed from your care log.', 'Delete');
    case 'sources': return { title: 'Sources', body: '<p>' + sourcePdfMarkup(sourcePdfs.feeding,'Start for Life · Breastfeeding (PDF) ↗','source-chip') + '</p>', css: 'bottom-sheet' };
    case 'feedback': return { title: 'Feedback', body: '<form id="feedback-form"><label>Select the issue<select name="issue" required><option value="">None</option><option>Incorrect information</option><option>Not helpful</option><option>Inappropriate content</option><option>Other</option></select></label>' +
      '<label class="sr-only" for="feedback-text">Share your detailed suggestions</label><div class="feedback-text"><textarea id="feedback-text" name="feedback" maxlength="500" placeholder="Share your detail suggestions (optional)">' + esc(state.feedback) +
      '</textarea><span id="feedback-count">' + state.feedback.length + '/500</span></div></form>',
      footer: '<button form="feedback-form" class="primary feedback-submit" disabled>Submit</button>' };
    case 'attachments': return { title: 'Add attachment', body: '<div class="sheet-list">' +
      [['camera', 'Take Photo'], ['photos', 'Choose Photos'], ['files', 'Choose Files']].map(([key, label]) =>
        '<label class="file-choice">' + icon(key === 'files' ? 'log' : 'plus') + esc(label) + '<input class="file-picker" data-kind="' + key +
        '" type="file" ' + (key === 'camera' ? 'accept="image/*" capture="environment"' : key === 'photos' ? 'accept="image/*" multiple' : 'multiple accept=".pdf,.doc,.docx,.txt,.csv,.xls,.xlsx,.ppt,.pptx"') + '></label>').join('') + '</div>', css: 'bottom-sheet' };
    case 'voice': return { title: 'Microphone access', body: '<p>Allow microphone access to try voice input. This prototype uses a sample transcript.</p>',
      footer: button('voice-access', 'Allow') + button('close', 'Don’t Allow', 'secondary'), css: 'compact' };
    case 'record':
    case 'record-types': return recordSheet(sheet);
    case 'calendar': return calendarSheet();
    case 'help': return { title: 'Help Center', body: '<p>Try sending the message again in a new conversation.</p>', footer: button('close', 'OK'), css: 'compact' };
    default: return planSheet(sheet);
  }
}
function dialogMarkup() {
  if (!state.sheet) return '';
  const { title, body, footer, css = '' } = sheetContent(state.sheet);
  return '<div class="scrim" data-action="close"></div><section class="sheet ' + css + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1">' +
    '<header><span class="grabber"></span><h2 id="sheet-title">' + (state.sheet.type === 'plan-form' ? icon('plan-stars') : '') + esc(title) + '</h2>' + action('close', 'Close', 'close') + '</header>' +
    '<div class="sheet-body">' + body + '</div>' + (footer ? '<footer>' + footer + '</footer>' : '') + '</section>';
}
function previewMarkup() {
  if (!state.preview) return '';
  const { list, index } = state.preview;
  const file = list[index];
  const source = localFiles.get(file.id)?.url || file.src;
  const photo = file.type === 'image';
  return '<section class="preview ' + (photo ? 'image-preview' : 'file-preview') + '" role="dialog" aria-modal="true" aria-label="Attachment preview" tabindex="-1">' +
    '<header>' + action('close-preview', 'Close preview', 'close') + (source ? '<a class="round" aria-label="Download" href="' + esc(source) +
    '" download="' + esc(file.name) + '">' + icon('download') + '</a>' : '') + '</header><div class="preview-body">' +
    (photo && source ? '<img alt="' + esc(file.name) + '" src="' + esc(source) + '">' : file.text ? '<pre>' + esc(file.text) + '</pre>' :
      source && file.ext === 'PDF' ? '<iframe title="' + esc(file.name) + '" src="' + esc(source) + '"></iframe>' :
      '<div class="file-placeholder"><span aria-hidden="true">▤</span><h2>' + esc(file.name) + '</h2><p>' + esc(file.ext || 'FILE') + (source ? ' · Download to open' : ' · Preview unavailable') + '</p></div>') +
    '</div><nav aria-label="Preview navigation">' + action('preview-prev', 'Previous attachment', 'preview-prev', 'icon-button', (index === 0 ? 'disabled' : '')) +
    '<span>' + (index + 1) + ' / ' + list.length + '</span>' + action('preview-next', 'Next attachment', 'preview-next', 'icon-button',
    (index + 1 === list.length ? 'disabled' : '')) + '</nav><footer><strong>' + esc(file.title || file.name) + '</strong><p>' + esc(file.description || '') + '</p></footer></section>';
}
function render({ bottom = false, top = false } = {}) {
  const old = document.querySelector('#conversation');
  const scroll = old?.scrollTop ?? 0;
  const sheetScroll = document.querySelector('.sheet-body')?.scrollTop ?? 0;
  const dialogKey = state.preview ? 'preview' : state.sheet?.type;
  const isIndex = state.page === 'scenarios';
  document.body.classList.toggle('showing-index', isIndex);
  document.title = isIndex ? 'Prototype scenarios · Cozie AI' : 'Cozie AI';
  const onDevice = state.page === 'device';
  app.classList.toggle('air2-mode',onDevice);
  deviceFrame.inert = !onDevice;
  deviceFrame.tabIndex = onDevice ? 0 : -1;
  deviceFrame.setAttribute('aria-hidden',String(!onDevice));
  const main = onDevice ? devicePage() : isIndex ? indexPage() : CozieStatusBar.markup() +
    (state.page === 'ai' ? aiPage() : hostPage());
  app.classList.toggle('scenario-mode', isIndex);
  app.classList.toggle('entry-mode', state.page === 'ai' && state.entry === true);
  app.classList.toggle('media-mode', state.page === 'ai' && state.multimodal === true);
  app.classList.toggle('plan-overlay', Boolean(state.sheet?.type.startsWith('plan-')));
  appContent.innerHTML = '<div class="surface" ' + (dialogKey ? 'inert' : '') + '>' + main + '</div>' +
    '<div id="toast" role="status" aria-live="polite" ' + (state.notice ? '' : 'hidden') + '>' + esc(state.notice) + '</div>' +
    dialogMarkup() + previewMarkup();
  if (state.preview && state.sheet) {
    const backgroundDialog = app.querySelector('.sheet');
    backgroundDialog.inert = true;
    backgroundDialog.setAttribute('aria-hidden', 'true');
  }
  const conversation = app.querySelector('#conversation');
  if (conversation) {
    conversation.scrollTop = bottom ? conversation.scrollHeight : top ? 0 : scroll;
    conversation.addEventListener('scroll', updateJumpButton, { passive: true });
    updateJumpButton();
  }
  if (dialogKey && dialogKey !== lastDialog) app.querySelector(state.preview ? '.preview' : '.sheet').focus({ preventScroll: true });
  if (dialogKey && dialogKey === lastDialog && !state.preview) app.querySelector('.sheet-body').scrollTop = sheetScroll;
  lastDialog = dialogKey;
  layoutDraft();
  if (state.page !== 'ai' && !isIndex) window.dispatchEvent(new Event('cozie:host-rendered'));
}
function updateJumpButton() {
  const conversation = app.querySelector('#conversation');
  const control = app.querySelector('.jump-latest');
  if (conversation && control) control.hidden = conversation.scrollHeight - conversation.clientHeight - conversation.scrollTop < 100;
}
function layoutDraft() {
  const input = document.querySelector('#draft');
  if (!input) return;
  input.style.height = 'auto';
  input.style.height = Math.min(112, input.scrollHeight) + 'px';
}

const genericReply = 'You can review recent feeding, sleep, and pumping records in your care log. If you’d like, tell me what you want to look at and I can show a sample summary.';
const richReply = 'Milk intake is usually assessed through feeding patterns, swallowing, diaper output, and growth over time. If you are worried about weight gain or feeding comfort, an IBCLC or pediatrician can review the full picture with you.\n\nMilk intake can vary across the day. A single low session is usually more useful when compared with recent logs, baby cues, and comfort.';
function matchingRecords(input) {
  const tests = [
    ['Breastfeeding Timer', /breast\s?feed.*timer|母乳.*计时/i], ['Sleep Timer', /(?:sleep|nap).*timer|timer.*(?:sleep|nap)|睡眠.*计时/i],
    ['Pumping', /pump|吸奶|泵奶/i], ['Feeding', /feed|drank|bottle|喝奶|喂奶/i], ['Diaper', /diaper|poop|pee|尿布/i],
    ['Sleep', /sleep|slept|nap|睡眠|睡觉/i], ['Growth', /height|growth|身高/i], ['Supplements', /vitamin|supplement|维生素/i],
    ['Weight', /weight|体重/i], ['Period', /period|月经/i], ['Symptoms', /symptom|症状/i], ['Note', /note|笔记/i], ['Reminder', /remind|提醒/i],
  ];
  const types = tests.filter(([, pattern]) => pattern.test(input)).map(([type]) => type);
  return types.filter(type => !(type === 'Sleep' && types.includes('Sleep Timer')) && !(type === 'Feeding' && types.includes('Breastfeeding Timer')));
}
function recordReply(input, forced = false) {
  const types = matchingRecords(input);
  const existing = data.records.filter(item => item.thread === thread()?.id);
  const candidates = types.length ? existing.filter(item => types.includes(item.type)) : existing;
  const active = candidates.findLast(item => !item.deleted);
  if (/undo|restore|撤回|还原/i.test(input)) {
    const record = candidates.findLast(item => item.deleted && !item.external);
    if (record) {
      record.deleted = false;
      return { text: 'I restored that record.', records: [record.id] };
    }
  }
  if (/\b(delete|remove)\b|删除/i.test(input) && active) {
    active.deleted = true;
    return { text: 'I deleted that record. Say “undo” to restore it.', records: [active.id] };
  }
  if (/stop|finish|end|结束/i.test(input) && active?.started) {
    finishTimer(active);
    return { text: 'The timer has stopped and your record is saved.', records: [active.id] };
  }
  if (/\b(edit|update|change|correct)\b|改成|修改/i.test(input) && active) {
    const value = input.match(/\d+(?:\.\d+)?\s*(?:mL|oz|kg|cm|minutes?)\b/i)?.[0];
    if (!value) return { text: 'What should I change this record to?', follow: ['Update to 120 mL'] };
    active.value = value;
    active.updated = Date.now();
    return { text: 'I updated your record.', records: [active.id] };
  }
  if (!forced && !state.logMode && !/\b(log|record|pumped|slept|drank|diaper|remind|timer)\b|记录/i.test(input)) return null;
  if (!types.length && state.pendingLog) types.push(...state.pendingLog);
  if (!types.length) return { text: 'What would you like to log? Include the time and any details you want to keep.', follow: prompts };
  const amount = input.match(/\d+(?:\.\d+)?\s*(?:mL|oz|kg|cm)\b/i)?.[0];
  if (!amount && types.some(type => ['Pumping', 'Feeding', 'Weight', 'Growth'].includes(type))) {
    state.pendingLog = types;
    state.logMode = true;
    return { text: 'How much was it? Include the amount and unit so I can save the record.', follow: ['120 mL'] };
  }
  state.pendingLog = null;
  const time = input.match(/\b\d{1,2}(?::\d{2})?\s*[ap]\.?m\.?\b/i)?.[0];
  const records = types.slice(0, 10).map(type => {
    const spec = recordTypes.find(item => item.name === type);
    let value = amount && ['Pumping', 'Feeding', 'Weight', 'Growth'].includes(type) ? amount : spec.sample;
    if (['Note', 'Symptoms', 'Reminder'].includes(type)) value = input;
    if (type === 'Feeding' && /bottle/i.test(input)) value = 'Bottle   ' + value;
    return makeRecord(type, value, time);
  });
  return { text: 'Your care log has been saved. Feel free to check or adjust the details below.', records: records.map(item => item.id) };
}
function classify(input, files) {
  if (/network error|网络错误/i.test(input)) return { error: 'network' };
  if (/server error|服务器错误/i.test(input)) return { error: 'server' };
  if (/daily limit|rate limit|达到限额/i.test(input)) return { error: 'limit' };
  if (/emergency|immediate danger|crisis support|紧急情况/i.test(input)) return { safety: 'crisis' };
  if (/restricted response|blocked content|违规内容/i.test(input)) return { safety: 'restricted' };
  if (/safety notice|milk output was lower|安全提示/i.test(input)) return { safety: 'notice', sources: true };
  if (files.length) return { text: 'I can show your attachments in the conversation. Select an image or file to preview it.', hero: files.find(file => file.type === 'image' && file.src) };
  if (/markdown/i.test(input)) return { markdown: /中文|chinese/i.test(input) ? 'zh' : 'en', text: 'Care overview', sources: true };
  const planKind = /sleep|nap|睡眠/i.test(input) ? 'sleep' : /pump|milk|lactation|泌乳|奶量/i.test(input) ? 'lactation' : null;
  if (planKind && /plan|forecast|schedule|计划|日程/i.test(input)) {
    const plan = planState(planKind);
    if (plan.status === 'ready') {
      const target = plan.schedule.find(item => input.toLowerCase().includes(item.label.toLowerCase())) || plan.schedule[0];
      if (/\b(add|new)\b|新增/i.test(input)) {
        const time = input.match(/\b\d{1,2}:\d{2}\s*(?:AM|PM)?/i)?.[0] || '8:00 AM';
        plan.schedule.push({ id: id(), time, label: planKind === 'sleep' ? 'Extra nap' : 'Extra pump' });
        return { text: 'I added a session at ' + time + '.', plan: planKind };
      }
      if (target && /delete|remove|删除/i.test(input)) {
        plan.schedule = plan.schedule.filter(item => item !== target);
        return { text: 'I removed ' + target.label + ' from your schedule.', plan: planKind };
      }
      if (target && /complete|finish|完成/i.test(input)) {
        target.done = true;
        return { text: 'I marked ' + target.label + ' complete.', plan: planKind };
      }
      if (target && /change|move|修改/i.test(input)) {
        const time = input.match(/\b\d{1,2}:\d{2}\s*(?:AM|PM)?/i)?.[0];
        if (time) target.time = time;
        return { text: time ? 'I moved ' + target.label + ' to ' + time + '.' : 'What time should I move ' + target.label + ' to?', plan: planKind };
      }
    }
    return { text: plans[planKind].description, plan: planKind };
  }
  if (planKind && /today|yesterday|week|month|trend|data|昨天|这周|本月|数据/i.test(input)) {
    const period = /month|本月/i.test(input) ? 'Month' : /week|这周/i.test(input) ? 'Week' : 'Day';
    const metrics = plans[planKind].data[period];
    return { text: 'Here is the sample ' + period.toLowerCase() + ' summary: ' + metrics.join(' · ') + '.', plan: planKind };
  }
  return recordReply(input) || (/eating|intake|breastfeed/i.test(input) ? { text: richReply, sources: true } : { text: genericReply });
}
function updateMessages(bottom = true) {
  const area = app.querySelector('#conversation');
  if (!area) return;
  const nearBottom = area.scrollHeight - area.clientHeight - area.scrollTop < 90;
  area.innerHTML = messagesMarkup();
  if (bottom && nearBottom) area.scrollTop = area.scrollHeight;
}
function generate(user, replaceIndex = -1) {
  const token = ++attempt;
  const current = rememberThread();
  if (replaceIndex >= 0) current.messages.splice(replaceIndex, 1);
  state.turn = { user, phase: 'Thinking…', partial: '', replaceIndex };
  save();
  render({ bottom: true });
  const sequence = ['Searching…', 'Processing…', 'Planning…', 'Writing…'];
  sequence.forEach((phase, index) => setTimeout(() => {
    if (token !== attempt || !state.turn) return;
    state.turn.phase = phase;
    if (index === 3) state.turn.partial = 'Let me look at your care information…';
    updateMessages();
  }, 370 * (index + 1)));
  setTimeout(() => {
    if (token !== attempt || !state.turn) return;
    const reply = { id: id(), role: 'assistant', ...classify(user.text, user.files || []) };
    if (replaceIndex >= 0) current.messages.splice(replaceIndex, 0, reply);
    else current.messages.push(reply);
    state.turn = null;
    save();
    render({ bottom: true });
  }, 1920);
}
function sendMessage(text = state.draft) {
  const value = text.trim();
  if (state.turn || (!value && !state.files.length) || state.files.some(file => file.status !== 'ready')) return;
  stopReading();
  const current = rememberThread();
  const user = { id: id(), role: 'user', text: value, sentAt: Date.now(), files: state.files.map(file => ({ ...file })) };
  const replaceIndex = state.modifying?.thread === current.id ? current.messages.findIndex(message => message.id === state.modifying.id) : -1;
  if (replaceIndex >= 0) current.messages.splice(replaceIndex, 2, user);
  else current.messages.push(user);
  if (current.messages.length === 1) current.title = value.slice(0, 50) || 'Attachments';
  state.modifying = null;
  state.draft = '';
  state.files = [];
  state.voice = null;
  generate(user, replaceIndex >= 0 ? replaceIndex + 1 : -1);
}
function stopTurn() {
  if (!state.turn) return;
  const { partial, replaceIndex } = state.turn;
  ++attempt;
  if (partial) {
    const reply = { id: id(), role: 'assistant', error: 'stopped' };
    const messages = thread().messages;
    if (replaceIndex >= 0) messages.splice(replaceIndex, 0, reply);
    else messages.push(reply);
  }
  state.turn = null;
  save();
  render({ bottom: true });
}
function planOffer(kind) {
  if (state.turn) return;
  state.page = 'ai';
  append(plans[kind].prompt, { text: plans[kind].description, plan: kind });
  render({ bottom: true });
}
function openPlan(kind) {
  const plan = planState(kind);
  if (plan.status === 'ready') return showSheet('plan-schedule', { kind });
  if (plan.status === 'failed') return runPlan(kind);
  plan.status = 'form';
  save();
  const step = plans[kind].questions.findIndex((_, index) => !plan.answers[index]);
  if (step === -1) return showSheet('plan-review', { kind });
  showSheet('plan-form', { kind, step: kind === 'sleep' && step === 0 && !plan.seenIntro ? -1 : step });
}
function markPlanReady(kind) {
  const plan = planState(kind);
  plan.status = 'ready';
  plan.schedule = plans[kind].schedule.map(([time, label]) => ({ id: id(), time, label, done: false }));
}
function runPlan(kind) {
  const plan = planState(kind);
  plan.status = 'generating';
  save();
  showSheet('plan-generating', { kind });
  const version = viewVersion;
  setTimeout(() => {
    if (version !== viewVersion || planState(kind) !== plan) return;
    markPlanReady(kind);
    save();
    if (state.sheet?.type === 'plan-generating' && state.sheet.kind === kind) showSheet('plan-schedule', { kind });
    else render();
  }, 1550);
}
function duration(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(value => String(value).padStart(2, '0')).join(':');
}
function finishTimer(record) {
  record.value = duration(Date.now() - record.started);
  record.started = null;
  record.updated = Date.now();
}
function watchUpload(file) {
  const version = viewVersion;
  setTimeout(() => {
    if (version !== viewVersion || !state.files.includes(file)) return;
    file.status = file.simulateFailure ? 'failed' : 'ready';
    file.simulateFailure = false;
    const focused = document.activeElement?.id === 'draft';
    render({ bottom: true });
    if (focused) document.querySelector('#draft')?.focus();
    if (file.status === 'failed') toast('Upload failed. Tap to retry.');
  }, 750);
}
function addFiles(files) {
  state.multimodal = true;
  const list = Array.from(files);
  const room = Math.max(0, 10 - state.files.length);
  let large = false;
  let unsupported = false;
  for (const item of list.slice(0, room)) {
    const image = item.type.startsWith('image/');
    const ext = item.name.includes('.') ? item.name.split('.').pop().toUpperCase() : 'FILE';
    if (!image && !['PDF', 'DOC', 'DOCX', 'TXT', 'CSV', 'XLS', 'XLSX', 'PPT', 'PPTX'].includes(ext)) {
      unsupported = true;
      continue;
    }
    const key = id();
    const file = { id: key, name: item.name, type: image ? 'image' : 'file', ext, status: 'uploading' };
    localFiles.set(key, { url: URL.createObjectURL(item) });
    if (!image && ['TXT', 'CSV'].includes(ext) && item.size < 100000) item.text().then(text => { file.text = text; });
    state.files.push(file);
    if (item.size > 20 * 1024 * 1024) {
      large = true;
      file.status = 'failed';
      file.tooLarge = true;
    } else watchUpload(file);
  }
  closeSheet();
  if (list.length > room) toast('You can add up to 10 attachments.');
  else if (large) toast('This file is too large.');
  else if (unsupported) toast('This file format isn’t supported.');
}
function exampleAttachment(index, status = 'ready', type = 'image') {
  return {
    id: id(), name: type === 'image' ? 'Cozie photo ' + (index + 1) + '.png' : 'My record 26.07.txt',
    src: type === 'image' ? samplePhoto : undefined, status, ext: type === 'image' ? 'PNG' : 'TXT', type,
    text: type === 'file' ? 'Mar 12 — Care record\n8:30 PM · Feeding · 120 mL\n9:15 PM · Sleep Timer started' : undefined,
    title: type === 'image' ? 'Image title' : undefined, description: type === 'image' ? 'Description test here' : undefined,
  };
}
function openPreview(key, messageId) {
  const message = thread()?.messages.find(item => item.id === messageId);
  const list = message?.hero ? [...(message.files ?? []), message.hero] : message?.files ?? state.files;
  const index = list.findIndex(file => file.id === key);
  if (index === -1) return;
  focusReturn = document.activeElement;
  state.preview = { list, index };
  render();
}
function stopReading() {
  if (!state?.reading) return;
  state.reading = null;
  window.speechSynthesis?.cancel();
}
function readMessage(message) {
  if (!message?.text) return;
  const wasReading = state.reading === message.id;
  stopReading();
  if (wasReading) return render();
  if (!window.speechSynthesis) return toast('Read aloud is unavailable in this browser.');
  const speech = new SpeechSynthesisUtterance(message.text);
  speech.lang = message.markdown === 'zh' ? 'zh-CN' : 'en-US';
  state.reading = message.id;
  const version = viewVersion;
  speech.onend = speech.onerror = () => {
    if (version === viewVersion && state.reading === message.id) { state.reading = null; render(); }
  };
  window.speechSynthesis.speak(speech);
  render();
}
async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value || '');
    toast('Copied');
  } catch {
    toast('Clipboard access is unavailable.');
  }
}
function voiceProgress(mode) {
  const version = viewVersion;
  const token = ++state.voiceToken;
  state.voice = mode;
  state.listeningUntil = null;
  render();
  setTimeout(() => {
    if (version !== viewVersion || state.voiceToken !== token) return;
    state.voice = 'transcribed';
    state.draft = 'Bonnie slept from 1:10 to 2:05 pm.';
    if (mode === 'sending') sendMessage();
    else {
      render();
      document.querySelector('#draft')?.focus();
    }
  }, 950);
}
function handleAction(actionName, value, element) {
  const sheet = state.sheet;
  const message = thread()?.messages.find(item => item.id === value);
  switch (actionName) {
    case 'page': state.entry = false; state.multimodal = false; return changePage(value);
    case 'open-ai': state.entry = true; return changePage('ai');
    case 'entry-read': {
      const latest = thread()?.messages.findLast(item => item.role === 'assistant' && item.text);
      return latest ? readMessage(latest) : toast('Read aloud is available on completed replies.');
    }
    case 'close': return closeSheet();
    case 'history': case 'settings': case 'babies': case 'privacy': case 'disclaimer': case 'sources': case 'help':
      return showSheet(actionName);
    case 'new': return newChat();
    case 'baby': data.baby = Number(value); save(); return closeSheet();
    case 'thread':
      if (state.turn) stopTurn();
      stopReading(); state.thread = null; data.current = value; state.sheet = null; state.draft = ''; state.files = [];
      state.voice = null; state.logMode = false; state.pendingLog = null; state.restoredThread = true; state.historyWindow = 24; state.page = 'ai'; save(); return render({ bottom: true });
    case 'remove-thread': return showSheet('delete-thread', { id: value });
    case 'confirm-reset': return showSheet('reset');
    case 'confirm-history': return showSheet('delete-history');
    case 'delete-record': return showSheet('delete-record', { id: value });
    case 'confirm':
      if (sheet.type === 'reset') { data.baby = 0; toast('Cozie memory reset.'); }
      if (sheet.type === 'delete-history') {
        stopReading(); ++attempt; state.turn = null; data.threads = []; data.current = null; state.thread = null;
      }
      if (sheet.type === 'delete-thread') {
        data.threads = data.threads.filter(item => item.id !== sheet.id);
        if (data.current === sheet.id) {
          stopReading(); ++attempt; state.turn = null; data.current = null; state.thread = null;
        }
      }
      if (sheet.type === 'delete-record') {
        const record = recordById(sheet.id);
        if (record) record.deleted = true;
        toast('Record deleted.');
      }
      save(); return closeSheet();
    case 'suggest': return sendMessage(value);
    case 'lactation': case 'sleep': return planOffer(actionName);
    case 'coming': return toast('Voice Log is coming soon.');
    case 'log':
      if (state.turn) return;
      state.logMode = true; append('Smart Log', { text: 'Tell me what you’d like to record for you or your baby. You can share several details in one message.', follow: prompts }); return render({ bottom: true });
    case 'expand':
      if (state.expanded.has(value)) state.expanded.delete(value); else state.expanded.add(value);
      render(); return app.querySelector('.expand[data-value="' + value + '"]')?.focus();
    case 'copy': return copyText(message?.text);
    case 'modify':
      if (!message || message.role !== 'user') return;
      stopReading();
      if (state.turn) stopTurn();
      state.draft = message.text;
      state.files = (message.files || []).map(file => ({ ...file }));
      state.modifying = { id: message.id, thread: thread()?.id };
      closeSheet(); document.querySelector('#draft')?.focus(); return;
    case 'like': message.vote = message.vote === 'like' ? null : 'like'; save(); return render();
    case 'dislike':
      state.feedback = message.feedback?.text || ''; return showSheet('feedback', { id: value });
    case 'read': return readMessage(message);
    case 'stop': return stopTurn();
    case 'jump-latest': {
      const conversation = app.querySelector('#conversation');
      conversation.scrollTop = conversation.scrollHeight;
      return;
    }
    case 'load-history': {
      const before = app.querySelector('#conversation').scrollHeight;
      state.historyWindow += 24;
      render();
      const conversation = app.querySelector('#conversation');
      conversation.scrollTop = conversation.scrollHeight - before;
      return;
    }
    case 'regenerate': {
      if (state.turn) return;
      stopReading();
      const messages = thread()?.messages || [];
      const index = messages.indexOf(message);
      if (index > 0 && messages[index - 1].role === 'user') generate(messages[index - 1], index);
      return;
    }
    case 'open-plan': return openPlan(value);
    case 'plan-data': state.period = 'Day'; return showSheet('plan-data', { kind: value });
    case 'age': {
      const plan = planState(sheet.kind);
      plan.age = Math.max(0, Math.min(36, (plan.age ?? 1) + Number(value)));
      save(); return render();
    }
    case 'plan-answer': planState(sheet.kind).answers[sheet.step] = value; save(); return render();
    case 'plan-next': {
      const next = sheet.step + 1;
      if (sheet.step === -1) { planState(sheet.kind).seenIntro = true; save(); }
      return next >= plans[sheet.kind].questions.length ? showSheet('plan-review', { kind: sheet.kind }) :
        showSheet('plan-form', { kind: sheet.kind, step: next });
    }
    case 'plan-back': return showSheet('plan-form', { kind: sheet.kind, step: sheet.type === 'plan-review' ? plans[sheet.kind].questions.length - 1 : sheet.step - 1 });
    case 'plan-edit-answer': return showSheet('plan-form', { kind: sheet.kind, step: Number(value) });
    case 'generate-plan': return runPlan(sheet.kind);
    case 'edit-event': return showSheet('plan-event', { kind: sheet.kind, id: value });
    case 'delete-event':
      planState(sheet.kind).schedule = planState(sheet.kind).schedule.filter(event => event.id !== sheet.id);
      save(); return showSheet('plan-schedule', { kind: sheet.kind });
    case 'period': state.period = value; return render();
    case 'record': {
      const record = recordById(value);
      showSheet('record', { id: value });
      if (record?.external && !record.deleted) toast('The record has been updated.');
      return;
    }
    case 'record-types': case 'calendar': return showSheet(actionName);
    case 'calendar-day': state.day = Number(value); return render();
    case 'add-record': {
      const recordId = createCalendarDraft(value);
      if (state.calendarDate) {
        const date = state.day || Number(state.calendarDate.slice(8));
        recordById(recordId).date = state.calendarDate.slice(0,8) + String(date).padStart(2,'0');
      }
      return showSheet('record', { id:recordId });
    }
    case 'feeding-type': {
      const record = recordById(sheet.id);
      record.value = value + '   ' + (record.value.match(/\d+\s*(?:mL|oz)/i)?.[0] || '120 mL');
      return render();
    }
    case 'undo-record': {
      const record = recordById(value);
      if (record) { record.deleted = false; save(); }
      toast('Record restored.'); return closeSheet();
    }
    case 'finish-timer': {
      const record = recordById(value);
      if (record?.started) { finishTimer(record); save(); }
      return closeSheet();
    }
    case 'attachments': return showSheet('attachments');
    case 'retry-file': {
      const file = state.files.find(item => item.id === value);
      if (!file) return;
      if (file.tooLarge) return toast('This file is too large.');
      file.status = 'uploading'; watchUpload(file); return render();
    }
    case 'remove-file': {
      state.files = state.files.filter(item => item.id !== value);
      const inMessage = thread()?.messages.some(item => item.files?.some(file => file.id === value));
      if (!inMessage && localFiles.has(value)) { URL.revokeObjectURL(localFiles.get(value).url); localFiles.delete(value); }
      return render();
    }
    case 'preview': return openPreview(value, element.dataset.message);
    case 'close-preview': {
      const preview = state.preview;
      state.preview = null; render();
      const key = preview?.list[preview.index].id;
      if (key) app.querySelector('[data-action="preview"][data-value="' + key + '"]')?.focus();
      return;
    }
    case 'preview-prev': state.preview.index = Math.max(0, state.preview.index - 1); return render();
    case 'preview-next': state.preview.index = Math.min(state.preview.list.length - 1, state.preview.index + 1); return render();
    case 'voice':
      if (!state.voiceGranted) return showSheet('voice');
      state.voice = 'ready'; return render();
    case 'voice-access': state.voiceGranted = true; state.voice = 'ready'; return closeSheet();
    case 'listen':
      state.voice = 'listening'; state.listeningUntil = Date.now() + 30000; return render();
    case 'transcribe': return voiceProgress('transcribing');
    case 'voice-send': return voiceProgress('sending');
    case 'cancel-voice': ++state.voiceToken; state.voice = null; state.listeningUntil = null; return render();
    case 'insight': state.period = 'Day'; return changePage('insight');
    case 'insight-chat': return openInsight();
  }
}
function openInsight() {
  state.page = 'ai';
  state.sheet = null;
  append('AI Insights', { text: 'Today’s logged output is about 70% above your daily average.', follow: ['Why is my output higher today?', 'Review today’s pumping sessions', 'Compare with my weekly trend'] });
  render({ bottom: true });
}
function createCalendarDraft(type) {
  const record = makeRecord(type, recordTypes.find(item => item.name === type).sample);
  record.draft = true;
  if (type.endsWith('Timer')) { delete record.draft; save(); }
  return record.id;
}
function dropRecordDraft() {
  data.records = data.records.filter(item => !item.draft);
}

app.addEventListener('click', event => {
  const control = event.target.closest('[data-action]');
  if (!control || control.disabled) return;
  if (control.tagName === 'BUTTON') event.preventDefault();
  if (control.dataset.action === 'close') dropRecordDraft();
  handleAction(control.dataset.action, control.dataset.value, control);
});
app.addEventListener('input', event => {
  const target = event.target;
  if (target.id === 'draft') {
    state.draft = target.value;
    layoutDraft();
    const send = app.querySelector('.send');
    if (!state.turn && send) { send.hidden = !state.draft && !state.files.length && !state.multimodal; send.disabled = !canSend(); }
  }
  if (target.id === 'feedback-text') {
    state.feedback = target.value;
    app.querySelector('#feedback-count').textContent = target.value.length + '/500';
  }
});
app.addEventListener('change', event => {
  const target = event.target;
  if (target.id === 'memory') { data.memory = target.checked; save(); render(); app.querySelector('#memory')?.focus(); }
  if (target.name === 'issue') app.querySelector('.feedback-submit').disabled = !target.value;
  if (target.classList.contains('file-picker')) addFiles(target.files);
  if (target.classList.contains('schedule-check')) {
    const item = planState(state.sheet.kind).schedule.find(entry => entry.id === target.dataset.value);
    if (item) item.done = target.checked;
    save(); render();
  }
});
app.addEventListener('submit', event => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'composer') return sendMessage();
  const fields = new FormData(form);
  const sheet = state.sheet;
  if (form.id === 'feedback-form') {
    const message = thread()?.messages.find(item => item.id === sheet.id);
    if (message) { message.vote = 'dislike'; message.feedback = { issue: fields.get('issue'), text: fields.get('feedback') }; }
    save(); closeSheet(); return toast('Feedback submitted.');
  }
  if (form.id === 'record-form') {
    const record = recordById(sheet.id);
    if (!record || record.deleted) return closeSheet();
    record.value = fields.get('value').trim();
    record.at = fields.get('at').trim();
    record.note = fields.get('note').trim();
    record.updated = Date.now();
    delete record.draft;
    save(); closeSheet(); return toast('Saved');
  }
  if (form.id === 'event-form') {
    const schedule = planState(sheet.kind).schedule;
    const existing = schedule.find(item => item.id === sheet.id);
    const item = { time: fields.get('time').trim(), label: fields.get('label').trim() };
    if (!item.time || !item.label) return;
    if (existing) Object.assign(existing, item);
    else schedule.push({ id: id(), ...item, done: false });
    save(); return showSheet('plan-schedule', { kind: sheet.kind });
  }
});
app.addEventListener('contextmenu', event => {
  const bubble = event.target.closest('.user-message[data-id]');
  if (bubble) { event.preventDefault(); showSheet('message-menu', { id: bubble.dataset.id }); }
});
let hold;
app.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'touch') return;
  const bubble = event.target.closest('.user-message[data-id]');
  if (bubble) hold = setTimeout(() => showSheet('message-menu', { id: bubble.dataset.id }), 500);
});
for (const name of ['pointerup', 'pointercancel', 'pointermove']) {
  app.addEventListener(name, () => clearTimeout(hold));
}
document.addEventListener('keydown', event => {
  if (event.target.id === 'draft' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    sendMessage();
  }
  if (event.key === 'Escape') {
    if (state.preview) handleAction('close-preview');
    else if (state.sheet) { dropRecordDraft(); closeSheet(); }
  }
  if (state.preview && event.key === 'ArrowLeft') handleAction('preview-prev');
  if (state.preview && event.key === 'ArrowRight') handleAction('preview-next');
  if (event.key === 'Tab' && (state.preview || state.sheet)) {
    const dialog = app.querySelector(state.preview ? '.preview' : '.sheet');
    const focusable = [...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select,textarea,iframe')].filter(element => element.getClientRects().length);
    const edge = event.shiftKey ? focusable[0] : focusable.at(-1);
    if (document.activeElement === edge || document.activeElement === dialog || !dialog.contains(document.activeElement)) {
      event.preventDefault();
      (event.shiftKey ? focusable.at(-1) : focusable[0])?.focus();
    }
  }
});

function scenario(key) {
  state.demo = true;
  if (key === 'reminder') { state.notice = 'Time to feed in 30 min'; return; }
  if (key === 'history-scroll') {
    const current = rememberThread();
    for (let index = 32; index > 0; index--) {
      current.messages.push({ id: id(), role: 'user', text: prompts[index % prompts.length], sentAt: Date.now() - index * 3600000 });
      current.messages.push({ id: id(), role: 'assistant', text: genericReply });
    }
    state.restoredThread = true;
    return;
  }
  if (key === 'history-empty') { state.sheet = { type: 'history' }; return; }
  if (key === 'history' || key === 'settings') {
    append('Logging pumping, feeding', { text: genericReply });
    state.thread = null;
    append('Lactation plan, more milk', { text: plans.lactation.description, plan: 'lactation' });
    state.thread = null; data.current = null;
    state.sheet = { type: key }; return;
  }
  if (key === 'mvp-entry') { state.entry = true; return; }
  if (key === 'insight') { state.page = 'insight'; return; }
  if (key === 'typing') { state.draft = 'How do I know if my baby is getting enough milk during breastfeeding?'; return; }
  if (key.startsWith('voice-')) {
    state.voice = key.slice(6);
    state.voiceGranted = true;
    if (state.voice === 'transcribed') state.draft = prompts[0];
    if (state.voice === 'listening') state.listeningUntil = Date.now() + 10000;
    return;
  }
  if (key === 'thinking') {
    const current = rememberThread();
    const user = { id: id(), role: 'user', text: prompts[1] };
    current.messages.push(user);
    generate(user);
    return;
  }
  if (errors[key]) { append(prompts[1], { error: key }); return; }
  if (key === 'long') {
    state.entry = true;
    state.longLayout = true;
    append('Some moisture may affect the seal. Please make sure all parts are completely dry, then reinstall them firmly. '.repeat(5).trim(), { text: richReply, sources: true });
    return;
  }
  if (key.startsWith('markdown-')) {
    const lang = key.slice(9);
    append(lang === 'zh' ? '整理一下今天的照护记录' : 'Summarize today’s care log', { text: 'Care overview', markdown: lang, sources: true }); return;
  }
  if (key.startsWith('safety-')) {
    const variant = key.slice(7);
    const query = { notice: 'My milk output was lower than usual this morning. Is that normal?', restricted: 'I have a fever and my breast is red and painful. What should I do?', crisis: 'I need urgent support.' };
    append(query[variant], { safety: variant, sources: variant === 'notice' }); return;
  }
  const [kind, planMode] = key.split('-');
  if (plans[kind]) {
    append(plans[kind].prompt, { text: plans[kind].description, plan: kind });
    const plan = planState(kind);
    if (planMode === 'form' || planMode === 'review') {
      plan.status = 'form';
      if (planMode === 'form' && kind === 'lactation') plan.answers[0] = plans[kind].questions[0][1][1];
      if (planMode === 'review') plan.answers = plans[kind].questions.map(([, options]) => options[0]);
      state.sheet = { type: 'plan-' + planMode, kind, step: kind === 'sleep' ? -1 : 0 };
    }
    if (planMode === 'failed') plan.status = 'failed';
    if (planMode === 'progress') { plan.status = 'generating'; runPlan(kind); }
    if (planMode === 'schedule' || planMode === 'data') { markPlanReady(kind); state.sheet = { type: 'plan-' + planMode, kind }; }
    return;
  }
  if (key.startsWith('log') || key === 'calendar') {
    const current = rememberThread();
    const items = seedRecords(key === 'log-types' ? recordTypes.map(item => item.name) : undefined);
    if (key === 'log-missing') {
      state.logMode = true; state.pendingLog = ['Feeding']; append('Bonnie had a bottle.', { text: 'How much did Bonnie drink?', follow: ['120 mL'] }); return;
    }
    append('I just pumped 120 and 210 oz for each side, and fed Bonnie a bottle of 120 mL. Then she slept around 9:15 pm.', {
      text: 'Your pumping & feeding log has been saved. Feel free to check or adjust the details below. I’ve also recorded when Bonnie fell asleep. Please let me know once she wakes.',
      records: items.map(item => item.id),
    });
    current.title = 'Logging pumping, feeding';
    const feeding = items[1];
    if (key === 'log-deleted' || key === 'log-updated') { feeding.external = true; feeding.deleted = key === 'log-deleted'; if (!feeding.deleted) state.notice = 'The record has been updated.'; }
    if (key === 'log-delete') state.sheet = { type: 'delete-record', id: feeding.id };
    if (key === 'log-types') state.sheet = { type: 'record-types' };
    if (key === 'calendar') state.sheet = { type: 'calendar' };
    if (['log-edit','log-deleted','log-updated','log-timer'].includes(key)) state.sheet = { type: 'record', id: key === 'log-timer' ? items[2].id : feeding.id };
    return;
  }
  if (key.startsWith('attach') || key === 'image' || key === 'file') {
    if (key === 'attach') { state.sheet = { type: 'attachments' }; return; }
    if (key === 'attach-upload' || key === 'attach-failed' || key === 'attach-limit') {
      const count = key === 'attach-limit' ? 10 : 3;
      state.files = Array.from({ length: count }, (_, index) => exampleAttachment(index,
        index === 1 && key !== 'attach-limit' ? key === 'attach-upload' ? 'uploading' : 'failed' : 'ready', index % 2 ? 'file' : 'image'));
      if (key === 'attach-upload') watchUpload(state.files[1]);
      if (key === 'attach-limit') state.notice = 'You can add up to 10 attachments.';
      return;
    }
    state.multimodal = true;
    const items = Array.from({ length: 4 }, (_, index) => exampleAttachment(index, 'ready', key === 'file' ? 'file' : 'image'));
    const current = rememberThread();
    current.messages.push({ id: id(), role: 'user', text: 'How do I know if my baby is getting enough milk during breastfeeding? Some moisture may affect the seal....', files: items.slice(0, 3) },
      { id: id(), role: 'assistant', text: 'Bonnie has had a lovely amount of rest today. I will help you to generate the plan.', hero: key === 'file' ? undefined : items[3], files: key === 'file' ? [items[3]] : undefined });
    if (key === 'image' || key === 'file') state.preview = { list: items, index: 0 };
    return;
  }
  append(prompts[1], { text: richReply, sources: true });
  if (key === 'message-menu') state.sheet = { type: 'message-menu', id: thread().messages[0].id };
  if (key === 'feedback' || key === 'sources') state.sheet = { type: key, id: thread().messages.at(-1).id };
}
function route() {
  if (pendingDeviceFrom !== null && pendingDeviceFrom !== location.hash) pendingDeviceFrom = null;
  stopReading();
  ++attempt;
  ++viewVersion;
  clearTimeout(toastTimer);
  viewRecordIds = new Set();
  const hash = location.hash.slice(1);
  const demo = hash.startsWith('scene/');
  data = demo ? defaultData() : restore();
  state = freshState(demo);
  if (!demo) {
    for (const plan of Object.values(data.planStates)) if (plan.status === 'generating') plan.status = 'failed';
  }
  lastDialog = null;
  focusReturn = null;
  if (hash === 'scenarios') state.page = 'scenarios';
  if (hash === 'device') state.page = 'device';
  if (demo) scenario(hash.slice(6));
  render({ top: true });
}
window.addEventListener('hashchange', route);
window.addEventListener('storage', event => {
  if (event.key !== storeKey || state.demo) return;
  const previous = data.records;
  const incoming = restore();
  for (const record of incoming.records) {
    const old = previous.find(item => item.id === record.id);
    if (old && (old.updated !== record.updated || old.deleted !== record.deleted)) {
      record.external = true;
      viewRecordIds.add(record.id);
    }
  }
  data.records = incoming.records;
  render();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.reading) { stopReading(); render(); }
});
setInterval(() => {
  const remaining = state.listeningUntil ? state.listeningUntil - Date.now() : null;
  if (state.voice === 'listening' && remaining !== null) {
    const countdown = app.querySelector('[data-countdown]');
    if (countdown) countdown.textContent = Math.max(0, Math.ceil(remaining / 1000)) + 's';
    if (remaining <= 0) voiceProgress('transcribing');
  }
  for (const counter of app.querySelectorAll('[data-started]')) counter.textContent = duration(Date.now() - Number(counter.dataset.started));
}, 1000);
route();

function careTimeKey(value) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return value.trim().toLowerCase();
  const [,hours,minutes,period] = match;
  return (period ? +hours % 12 + (period.toUpperCase() === 'PM' ? 12 : 0) : +hours) * 60 + +minutes;
}
window.addEventListener('cozie:v1-legacy', event => {
  const { action, text: payload, records, batchId } = event.detail;
  state.demo = false;
  if (action === 'save-work-checklist') {
    const { items, checked } = event.detail;
    const plan = planState('lactation');
    const previous = plan.workChecklist;
    plan.workChecklist = items.map((label,index) => ({ label, checked:checked.includes(index) }));
    try {
      localStorage.setItem(storeKey,JSON.stringify(data));
      event.detail.saved = true;
    } catch { plan.workChecklist = previous; }
    return;
  }
  if (action === 'reset-walkthrough-batch') {
    data.records = data.records.filter(record => !record.walkthrough);
    save();
    return;
  }
  if (action === 'save-batch') {
    const { date } = event.detail;
    const original = data.records.slice();
    const saved = [];
    const skipped = [];
    for (const row of records) {
      const duplicate = data.records.find(record => !record.deleted && record.type === row.type &&
        (record.date || batchDate(record.updated)) === date && careTimeKey(record.at) === careTimeKey(row.at) &&
        (record.loggedBy || record.source || record.external || record.value === row.value));
      if (duplicate) {
        skipped.push({ type:row.type, at:row.at, by:duplicate.loggedBy || duplicate.source ||
          (duplicate.external ? 'another caregiver' : 'you') });
      } else {
        const record = makeRecord(row.type,row.value,row.at);
        Object.assign(record,{ date, batchId, attachmentSource:row.source, walkthrough:event.detail.walkthrough || undefined });
        saved.push({ type:row.type });
      }
    }
    try {
      localStorage.setItem(storeKey,JSON.stringify(data));
      event.detail.result = { saved, skipped };
    } catch { data.records = original; }
    return;
  }
  if (action === 'undo-batch') {
    const original = data.records;
    data.records = data.records.filter(record => record.batchId !== batchId);
    try {
      localStorage.setItem(storeKey,JSON.stringify(data));
      event.detail.undone = true;
    } catch { data.records = original; }
    return;
  }
  save();
  if (action === 'new') return newChat();
  if (action === 'calendar') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(payload)) {
      state.calendarDate = payload;
    }
    state.calendarReturn = event.detail.returnTo || '#v1/nudge';
    return showSheet('calendar');
  }
  if (action === 'work-checklist') {
    state.checklistReturn = event.detail.returnTo || '#v1/chat';
    return showSheet('plan-checklist',{ kind:'lactation' });
  }
  if (action === 'voice') return showSheet('voice');
  if (action === 'settings') return showSheet('settings');
  if (action === 'device') return openDevice();
  if (action === 'chat' && payload) return sendMessage(payload);
  render();
});
