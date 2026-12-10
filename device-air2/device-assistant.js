(() => {
  const shell = document.getElementById('air2-phone-shell');
  const demo = document.getElementById('demo');
  const page = globalThis['document'];
  const assistant = document.createElement('section');
  assistant.className = 'device-assistant';
  assistant.setAttribute('aria-label', 'Device setup demo');
  assistant.hidden = true;
  shell.append(assistant);

  const asset = name => './assets/device-assistant/' + name;
  const img = (name, className = '', alt = '') =>
    `<img src="${asset(name)}" class="${className}" alt="${alt}" draggable="false">`;
  const button = (action, copy, className = 'da-primary', label = '') =>
    `<button type="button" class="${className}" data-da="${action}"${label ? ` aria-label="${label}"` : ''}>${copy}</button>`;
  const actions = content => `<footer class="da-actions">${content}</footer>`;
  const switchStatus = '<p class="da-switch-status" role="status" hidden>Finish the current pumping session before switching devices.</p>';
  const phases = [
    ['unboxing.svg', 'Unboxing', 'Open the box and get to know your parts', '20s'],
    ['wash.svg', 'Clean &amp; Assemble', 'Wash, dry, and put your pump together', '1min20s'],
    ['calendar.svg', 'First Use', 'Wear it and start your first session', '2min10s']
  ];
  let screen = '';
  let deviceList = 'v3';
  let addedTimer;

  function discovery() {
    return `<div class="da-scrim" data-da="exit"></div>
      <section class="da-discovery" role="dialog" aria-modal="true" aria-labelledby="da-discovery-title">
        <h1 id="da-discovery-title">V3</h1><p>Connection Successful</p>
        ${img('pump.png', 'da-device-photo', 'V3 breast pump')}
        ${button('connect', 'Done', 'da-primary da-neutral')}
      </section>`;
  }

  function connection() {
    return `<div class="da-connecting-status" aria-hidden="true">${img('time.svg')}
        <span>${img('cell.svg')}${img('wifi.svg')}<i class="da-connecting-battery">${img('battery.svg')}</i></span></div>
      <header class="da-toolbar">
        ${button('discovery', img('back.svg'), 'da-back', 'Back')}
        <h1 tabindex="-1">Connecting</h1>
      </header>
      ${img('pump.png', 'da-connecting-photo', 'V3 breast pump')}
      <div class="da-connection-copy"><p>V3</p><p>Connect Successfully ${img('check.svg')}</p></div>
      ${actions(button('connected', 'Done', 'da-primary da-neutral'))}
      <span class="da-home-indicator" aria-hidden="true"></span>`;
  }

  function otherDevices() {
    return `<article class="da-monitor" aria-label="BM04 baby monitor">
        <header><span class="da-monitor-icon"><span>${img('monitor.png')}</span></span><h2>BM04</h2>${img('purple-chevron.svg')}</header>
        <div class="da-monitor-feed">${img('baby.png', '', 'Sleeping baby')}<time datetime="2025-01-08T11:50:55">2025-01-08 11:50:55</time></div>
      </article>
      <article class="da-white-noise" aria-label="WN02 white noise machine">
        <div class="da-noise-icon">${img('white-noise.png')}</div>
        <div><h2>WN02</h2><p>${img('rain-dot.svg')}${img('rain-lines.svg', 'da-rain-line')}${img('rain-lines.svg', 'da-rain-line')}Rain</p></div>
        ${img('gray-chevron.svg', 'da-noise-chevron')}
      </article>`;
  }

  function list() {
    const model = deviceList === 'v3'
      ? `<span class="da-device-pending">V3 ${img('connection-spinner.svg')}</span>`
      : `<span class="da-device-added">${deviceList === 'multiple' ? 'Mobile Flow Added' : 'V3 Added'}</span>`;
    return `${img('outline.svg', 'da-device-outline')}<header class="da-list-header">
        <h1 tabindex="-1">My Device</h1>
        ${button('add-device', img('plus.svg'), 'da-round', 'Add device')}
      </header>
      <div class="da-device-list">
        <article class="da-pump-card">
          ${img('card-glow.svg', 'da-card-glow')}
          <header><span class="da-pump-icon">${img('pump-icon.svg')}</span>
            <div><h2>Breast Pump</h2>${model}</div>
            ${button('exit', img('chevron.svg'), 'da-card-chevron', 'Back to connected devices')}
          </header>
          <div class="da-quick-guide">
            <p>Tap below for a quick<br>setup guide</p>
            <div class="da-quick-action">
              ${img('rabbit-face.png', 'da-rabbit-face')}
              ${button('welcome', 'Get Start', 'da-quick-button')}
              ${img('rabbit-ear.png', 'da-rabbit-ear')}
              ${img('rabbit-blush.svg', 'da-rabbit-blush da-rabbit-blush-left')}
              ${img('rabbit-blush.svg', 'da-rabbit-blush da-rabbit-blush-right')}
            </div>
          </div>
        </article>
        ${deviceList === 'multiple' ? otherDevices() : ''}
      </div>`;
  }

  function infoRow(icon, title, copy, extra = '') {
    return `${img(icon)}<span><strong>${title}</strong><small>${copy}</small>${extra}</span>`;
  }

  function welcome() {
    return `${img('welcome-glow.svg', 'da-welcome-glow')}
      <div class="da-welcome-scroll">
        <div class="da-skip-row">${button('skip', 'Skip', 'da-skip')}</div>
        ${img('welcome-hero.svg', 'da-welcome-hero')}
        <h1 tabindex="-1">Welcome to V3</h1>
        <p class="da-welcome-copy">Set up in 3 phases around 4min and pump right the first time.</p>
        <ul class="da-phases">${phases.map(([icon, title, copy, duration]) =>
          `<li>${infoRow(icon, title, copy, `<span class="da-duration">${duration}</span>`)}</li>`).join('')}</ul>
      </div>${actions(button('detail', 'Get started'))}
      ${switchStatus}`;
  }

  function detail(last) {
    const step = last ? 7 : 2;
    return `<header class="da-toolbar">
        ${button('skip', img('close.svg'), 'da-round', 'Close setup')}
        <p>${last ? 'V3' : 'Air One'} Setup</p>
      </header>
      <div class="da-detail-scroll">
        <div class="da-step"><p>Step ${step}</p><h1 tabindex="-1">Disassemble Parts</h1>
          <div class="da-progress" role="progressbar" aria-label="Setup progress" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${step}">
            ${Array.from({ length: 7 }, (_, i) => `<span${i < step ? ' class="da-progress-filled"' : ''}></span>`).join('')}
          </div>
        </div>
        <div class="da-video${last ? ' da-video-last' : ''}">
          ${img('poster.png', 'da-poster', 'Breast pump parts laid out for cleaning')}
          ${button('preview', img('fullscreen.svg'), 'da-fullscreen', 'Open video preview')}
          ${button('play', '▶', 'da-play', 'Play how-to video')}
          <p class="da-video-caption">How-to video · 15s</p>
          <p class="da-video-status" role="status" hidden>Video unavailable in this prototype.</p>
        </div>
        <article class="da-tips">
          ${last ? `<span class="da-badge">${img('badge-tail.svg', 'da-badge-tail')}${img('badge-glow.svg', 'da-badge-glow')}${img('star.svg')}70% Moms Agree</span>` : ''}
          <p>${last ? 'Confirm all accessories are included' : 'Remove parts in the correct order'}</p>
          <details><summary>${img('question.svg')}How to do it${img('down.svg', 'da-tip-chevron')}</summary>
            <p>${last ? 'Confirm all accessories are included.' : 'Remove parts in the correct order.'}</p>
          </details>
          <details><summary>${img('warning.svg')}What to watch out for${img('down.svg', 'da-tip-chevron')}</summary>
            <p>See the instructions included with your pump.</p>
          </details>
        </article>
      </div>
      ${actions(last ? button('finish', 'Finish Setup') : button('welcome', 'Back', 'da-secondary') + button('last', 'Next'))}
      ${switchStatus}
      <div class="da-preview" role="dialog" aria-modal="true" aria-label="How-to video preview" hidden>
        ${button('close-preview', img('close.svg'), 'da-round', 'Close video preview')}
        ${img('poster.png', 'da-preview-image', 'Breast pump parts laid out for cleaning')}
      </div>`;
  }

  function finish() {
    return `${img('finish-glow.svg', 'da-finish-glow')}
      <div class="da-finish-scroll"><div class="da-finish-main">
        <div class="da-finish-illustration">${img('finish-hero.svg')}</div>
        <h1 tabindex="-1">You're all set!</h1>
        <p>Your <span>Air One</span> is set up and ready.<br>Start your first pumping session.</p>
        ${button('open-v3', 'Start using V3')}
        ${switchStatus}
      </div>
      <section class="da-help" aria-label="Help">
        <p>Help is always available when you need it</p>
        ${button('cozie', infoRow('chat.svg', 'Cozy Assistant', 'Device » Cozy Assistant entry'), 'da-help-link')}
        ${button('detail', infoRow('course.svg', 'Clean &amp; Assemble', 'Device page - How to use your Pump?'), 'da-help-link')}
        <a class="da-help-link" href="mailto:support@momcozy.com">${infoRow('support.svg', 'Contact support', 'support@momcozy.com')}</a>
      </section></div>`;
  }

  function selection() {
    return `<div class="da-selection-scroll"><img class="da-selection-art" src="${asset('device-selection.png')}" alt="选择设备类型。附近设备正在搜索；可手动选择吸奶器、婴儿监视器和声音设备。"></div>
      <button type="button" class="da-selection-back" data-da="exit" aria-label="返回我的设备"></button>
      <button type="button" class="da-selection-refresh" data-da="refresh-selection" aria-label="重新搜索附近设备"></button>
      <span class="da-selection-status" role="status" hidden>正在搜索附近设备</span>`;
  }

  const views = { discovery, connect: connection, list, welcome, detail: () => detail(false), last: () => detail(true), finish, selection };

  function show(next, { focus = true } = {}) {
    screen = next;
    const atHome = next === 'discovery';
    const targetRoute = atHome ? '#v1/nudge' : '#device';
    if (next && location.hash !== targetRoute && !(atHome && !location.hash)) {
      location.hash = targetRoute.slice(1);
    }
    (atHome ? page.querySelector('.prototype-tab-shell') : shell).append(assistant);
    assistant.classList.toggle('da-on-home', atHome);
    assistant.hidden = !next;
    demo.inert = !!next && !atHome;
    if (next) shell.dataset.deviceAssistant = next;
    else delete shell.dataset.deviceAssistant;
    assistant.innerHTML = next ? views[next]() : '';
    window.dispatchEvent(new Event('device-assistant-view-change'));
    if (focus && next) focusView();
  }

  function focusView() {
    assistant.querySelector(screen === 'discovery' ? '.da-discovery button' : 'h1')?.focus({ preventScroll: true });
  }

  function stop() {
    const atHome = screen === 'discovery';
    clearTimeout(addedTimer);
    show('');
    const target = atHome ? page.querySelector('.demo-trigger-toggle') : demo.querySelector('.d4-add, [data-v4="device"]');
    target?.focus({ preventScroll: true });
  }

  function start() {
    clearTimeout(addedTimer);
    deviceList = 'v3';
    show('discovery');
  }

  function afterConnection() {
    show('list');
    if (deviceList !== 'v3') return;
    addedTimer = setTimeout(() => {
      if (deviceList !== 'v3') return;
      deviceList = 'added';
      const pending = assistant.querySelector('.da-device-pending');
      if (pending) pending.outerHTML = '<span class="da-device-added" role="status">V3 Added</span>';
    }, 1400);
  }

  function setPreview(open) {
    const preview = assistant.querySelector('.da-preview');
    preview.hidden = !open;
    for (const sibling of assistant.children) {
      if (sibling !== preview) sibling.inert = open;
    }
    assistant.querySelector(open ? '[data-da="close-preview"]' : '[data-da="preview"]').focus();
  }

  function openV3(skipped) {
    if (!window.Air2PumpModels.select('v3-pro')) {
      assistant.querySelector('.da-switch-status').hidden = false;
      return;
    }
    state.page = 'control';
    state.modal = null;
    if (skipped) window.PumpBeginnerGuide.showSkipNotice('device');
    else v4View();
    show('');
    demo.querySelector(skipped ? '[data-cozie-guide-notice="device"]' : '.v3-pro-mode-heading')?.focus({ preventScroll: true });
  }

  const commands = {
    exit: stop,
    'refresh-selection'() { const status = assistant.querySelector('.da-selection-status'); status.hidden = false; },
    connected: afterConnection,
    skip: () => openV3(true),
    'open-v3': () => openV3(false),
    'add-device'() {
      clearTimeout(addedTimer);
      if (deviceList === 'multiple') return;
      deviceList = 'multiple';
      show('list', { focus: false });
      assistant.querySelector('[data-da="add-device"]').focus();
    },
    play() {
      assistant.querySelector('.da-video-status').hidden = false;
    },
    preview: () => setPreview(true),
    'close-preview': () => setPreview(false),
    cozie() {
      show('list');
      page.querySelector('.prototype-rabbit')?.click();
    }
  };

  assistant.addEventListener('click', event => {
    const action = event.target.closest('[data-da]')?.dataset.da;
    if (Object.hasOwn(commands, action)) commands[action]();
    else if (Object.hasOwn(views, action)) show(action);
  });
  window.addEventListener('hashchange', () => {
    if (screen !== 'discovery') return;
    if (!location.hash || location.hash === '#v1/nudge') focusView();
    else stop();
  });
  page.addEventListener('keydown', event => {
    if (!screen || (screen !== 'discovery' && location.hash !== '#device') || shell.classList.contains('cozie-sheet-open')) return;
    const preview = assistant.querySelector('.da-preview:not([hidden])');
    if (event.key === 'Tab' && (preview || screen === 'discovery')) {
      event.preventDefault();
      event.stopPropagation();
      (preview || assistant).querySelector('button').focus();
    }
    if (event.key === 'Escape') {
      if (page.querySelector('.demo-trigger-root.is-open')) return;
      event.preventDefault();
      event.stopPropagation();
      if (preview) setPreview(false);
      else if (screen === 'connect') show('discovery');
      else if (screen === 'list' || screen === 'discovery') stop();
      else if (screen === 'detail' || screen === 'last') commands.skip();
      else show('list');
    }
  }, true);
  window.addEventListener('device-assistant-demo', start);
  window.addEventListener('device-assistant-select-device', () => show('selection', { focus: false }));
  window.addEventListener('device-assistant-open-quick-guide', () => show('welcome'));
})();
