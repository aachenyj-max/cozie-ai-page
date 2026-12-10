export const v1PostpartumStyles = `
  .v1-postpartum-home {
    --postpartum-serif:"Cozie Home Exposure","Source Serif 4",Georgia,serif;
    position:relative; height:100%; overflow:hidden; isolation:isolate; background:#f9f7f5; color:#240f1b;
    font-family:"Cozie Home Aeonik","Aeonik Soft Pro","Avenir Next",Arial,sans-serif;
  }
  .v1-postpartum-home :is(h1,h2,h3,p) { margin:0; }
  .v1-postpartum-home button { font:inherit; cursor:pointer; color:inherit; }
  .v1-postpartum-home button:focus-visible { outline:2px solid #770523; outline-offset:2px; }
  .postpartum-bg {
    position:absolute; inset:0 0 auto; height:776px; overflow:hidden; pointer-events:none;
    background:linear-gradient(#f8f4ee,transparent) left bottom 3px / 100% 156px no-repeat;
  }
  .postpartum-bg::before { content:""; position:absolute; inset:0 0 auto; height:617px; background:#f8f4ee; mask:var(--postpartum-mask) center top / 100% 617px no-repeat; }
  .postpartum-bg::after { content:""; position:absolute; inset:0 0 auto; height:176px; background:linear-gradient(#f8f4ee,transparent); }
  .postpartum-bg img { position:absolute; width:604px; height:604px; max-width:none; left:50%; top:-20px; translate:-50% 0; object-fit:cover; }
  .postpartum-nav { position:absolute; z-index:1; inset:62px 16px auto; display:flex; justify-content:space-between; align-items:center; gap:12px; }
  .postpartum-nav p { display:flex; align-items:center; gap:9px; font-size:16px; font-weight:500; line-height:22px; letter-spacing:.32px; }
  .postpartum-nav p img { width:24px; height:24px; border-radius:50%; object-fit:cover; }
  .postpartum-nav button { position:relative; isolation:isolate; display:grid; place-items:center; width:44px; height:44px; border:1px solid #ffffffbc; border-radius:50%; background:#ffffff80; backdrop-filter:blur(10px); }
  .postpartum-nav button::before { content:""; position:absolute; z-index:-1; inset:-2px; border-radius:50%; background:#240f1b0a; mask:var(--postpartum-glass-mask) center / 196px 196px no-repeat; filter:blur(10px); pointer-events:none; }
  .postpartum-nav button img { width:20px; height:20px; }
  .postpartum-nav [data-home-action="notifications"] img { width:18px; height:16px; }
  .postpartum-scroll { position:absolute; inset:106px 0 0; overflow:auto; overscroll-behavior-y:contain; scrollbar-width:none; padding:0 16px calc(104px + env(safe-area-inset-bottom, 0px)); }
  .postpartum-scroll::-webkit-scrollbar,.postpartum-rail::-webkit-scrollbar { display:none; }
  .postpartum-content { display:flex; flex-direction:column; gap:16px; }
  .postpartum-hero { padding:40px 0 24px; text-align:center; }
  .postpartum-hero h1 { display:grid; gap:4px; font:400 32px/38px var(--postpartum-serif); color:#770523; }
  .postpartum-heading { display:flex; align-items:center; justify-content:space-between; min-height:48px; padding:0 8px; gap:8px; }
  .postpartum-heading h2 { font-size:16px; font-weight:500; line-height:22px; letter-spacing:.32px; }
  .postpartum-heading button { display:flex; align-items:center; gap:4px; min-height:44px; padding:0; background:none; color:#240f1b70; font-size:14px; font-weight:500; letter-spacing:.28px; white-space:nowrap; }
  .postpartum-reminders,.postpartum-checkin,.postpartum-banner,.postpartum-shop { border-radius:24px; box-shadow:0 4px 24px #0000000a; }
  .postpartum-reminders { position:relative; padding:4px 16px; }
  .postpartum-reminders::before { content:""; position:absolute; inset:0; border-radius:inherit; background:#ffffffbf; mix-blend-mode:color-dodge; pointer-events:none; }
  .postpartum-reminder { position:relative; display:grid; grid-template-columns:32px minmax(0,1fr) auto; gap:8px; align-items:center; height:62px; }
  .postpartum-reminder + .postpartum-reminder { border-top:.5px solid #240f1b12; }
  .postpartum-reminder-icon { position:relative; display:grid; place-items:start; width:32px; height:32px; }
  .postpartum-reminder-icon img + img { position:absolute; top:9.75px; left:9.69px; opacity:.7; }
  .postpartum-reminder-copy { display:grid; min-width:0; }
  .postpartum-reminder strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:14px; font-weight:400; line-height:20px; letter-spacing:.28px; }
  .postpartum-reminder small { color:#1b18217a; font-size:12px; line-height:18px; letter-spacing:.24px; }
  .postpartum-reminder button { min-height:44px; padding:0; display:grid; place-items:center; background:none; color:#3e0010; font-size:12px; font-weight:500; letter-spacing:.24px; }
  .postpartum-reminder button[aria-pressed] { width:26px; }
  .postpartum-start { display:grid; place-items:center; padding:0 12px; height:32px; border:1px solid #0000001a; border-radius:22px; }
  .postpartum-rail.postpartum-checkins { padding-block:0; }
  .postpartum-rail > .postpartum-checkin {
    display:grid; justify-items:center; align-content:center; gap:12px; width:108px; height:122px; padding:20px 8px;
    color:var(--checkin-ink,#770523); background:linear-gradient(var(--checkin-color,#ffdde1) var(--checkin-color-stop,0%),white);
    box-shadow:inset 0 4px 12px white, 0 4px 24px #0000000a;
  }
  .postpartum-checkin[data-kind="feeding"] { --checkin-ink:#1a5140; --checkin-color:#e0f0dc; --checkin-color-stop:25%; }
  .postpartum-checkin[data-kind="supplement"] { --checkin-ink:#7e451f; --checkin-color:#f7eac8; --checkin-color-stop:38%; }
  .postpartum-checkin-icon { position:relative; display:grid; place-items:center; width:32px; height:32px; }
  .postpartum-checkin:not([data-kind="supplement"]) .postpartum-checkin-icon { opacity:.7; }
  .postpartum-checkin[data-kind="feeding"] img { rotate:45deg; translate:2.3px -1.7px; }
  .postpartum-checkin strong,.postpartum-checkin small { display:block; }
  .postpartum-checkin strong { font-size:14px; font-weight:500; line-height:20px; letter-spacing:.28px; }
  .postpartum-checkin small { font-size:12px; line-height:18px; letter-spacing:.24px; opacity:.6; }
  .postpartum-banner { position:relative; overflow:hidden; height:184px; background:white; }
  .postpartum-banner > img { position:absolute; top:50%; left:0; width:473.655px; height:193.656px; translate:0 -50%; max-width:none; object-fit:cover; }
  .postpartum-banner::after { content:""; position:absolute; inset:0; background:#0003; pointer-events:none; }
  .postpartum-banner p { position:absolute; z-index:1; inset:102px auto auto 16px; color:#fff9e2; font:400 24px/29px var(--postpartum-serif); letter-spacing:-.48px; }
  .postpartum-pager { position:absolute; z-index:1; bottom:8px; left:50%; translate:-50% 0; display:flex; gap:4px; }
  .postpartum-pager i { width:4px; height:4px; border-radius:50%; background:#ffffff60; }
  .postpartum-pager i:nth-child(3) { background:white; }
  .postpartum-rail { display:flex; gap:12px; overflow-x:auto; scrollbar-width:none; scroll-snap-type:x proximity; padding:2px 16px 10px; margin:0 -16px; }
  .postpartum-rail > * { flex:none; scroll-snap-align:start; scroll-margin-inline:16px; }
  .postpartum-article { position:relative; overflow:hidden; width:248px; height:218px; border-radius:24px; background:white; text-align:left; box-shadow:0 4px 24px #0000000a; }
  .postpartum-article img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .postpartum-article img + img { height:140px; }
  .postpartum-article span { position:absolute; inset:auto 0 0; height:78px; display:flex; align-items:center; padding:10px 16px; background:#0003; backdrop-filter:blur(50px); font:400 16px/21px var(--postpartum-serif); color:white; }
  .postpartum-shop { width:211px; padding:32px 20px 20px; background:white; }
  .postpartum-product { display:grid; place-items:center; position:relative; height:128px; margin-bottom:24px; overflow:hidden; }
  .postpartum-product > div { position:relative; width:82px; height:128px; overflow:hidden; }
  .postpartum-product > div img { position:absolute; width:193.81%; height:124%; max-width:none; left:-47.55%; top:-12%; }
  .postpartum-product.speaker > div { width:128px; }
  .postpartum-product.speaker img { inset:0; width:100%; height:100%; object-fit:contain; }
  .postpartum-shop h3 { font-size:16px; line-height:22px; font-weight:500; }
  .postpartum-shop p { margin-top:12px; color:#503f49; font-size:12px; line-height:18px; }
  .postpartum-modal-copy { color:#503f49; font-size:14px; line-height:1.5; }
  .postpartum-return-notice {
    position:absolute; z-index:2; inset:auto 24px calc(94px + env(safe-area-inset-bottom, 0px)) auto;
    width:min(272px,calc(100% - 48px)); border-radius:22px; background:#fffbf5;
    box-shadow:0 10px 14px #78052429;
  }
  .v1-postpartum-home .postpartum-return-notice-open {
    display:grid; gap:10px; width:100%; padding:14px 14px 12px 16px; border-radius:inherit;
    background:transparent; text-align:left; font-size:14px; line-height:1.4;
  }
  .postpartum-return-notice-byline { display:flex; align-items:center; gap:6px; padding-right:40px; }
  .postpartum-return-notice-byline strong { color:#770523; font-size:13px; font-weight:500; }
  .postpartum-return-notice-byline small { color:#786f75; font-size:12px; }
  .postpartum-return-notice-title { font:italic 18px/1.25 "Source Serif 4", Georgia, serif; }
  .v1-postpartum-home .postpartum-return-notice-close {
    position:absolute; inset:0 0 auto auto; display:grid; place-items:center;
    width:44px; height:44px; border-radius:50%; background:transparent;
  }
  @media (prefers-reduced-motion:no-preference) {
    .postpartum-return-notice { animation:postpartum-return-notice-in 240ms ease-out both; }
  }
  @keyframes postpartum-return-notice-in { from { opacity:0; translate:0 6px; } }
`;

let v1PostpartumOffset = 0;
let v1CheckinOffset = 0;
let v1PumpingReminderDone = false;
const v1IsHomeRoute = hash => !hash || hash === '#v1/nudge';
let v1HomeVisited = v1IsHomeRoute(location.hash);
let v1HomeReturns = 0;
let v1HomeReturnNoticeOpen = false;

function v1MountHomeReturnNotice(page) {
  if (!v1HomeReturnNoticeOpen || !page || page.querySelector('.postpartum-return-notice')) return;
  page.insertAdjacentHTML('beforeend', `<aside class="postpartum-return-notice" data-node-id="1209:11457" aria-label="Cozie notification">
    <button type="button" class="postpartum-return-notice-open" data-home-action="open-return-notice">
      <span class="postpartum-return-notice-byline"><strong>Cozie</strong><small>· just now</small></span>
      <span class="postpartum-return-notice-title">9 feeds since 7 AM</span>
      <span>Growth-spurt week. Check she’s getting enough?</span>
    </button>
    <button type="button" class="postpartum-return-notice-close" data-home-action="dismiss-return-notice" aria-label="Dismiss notification"><img src="${v1Asset('assets/v1/home-postpartum-nudge-close.svg')}" alt=""></button>
  </aside>`);
}

export function v1UpdateHomeReturnNotice(oldURL) {
  if (!document.documentElement.classList.contains('prototype-tab-host')) return;
  if (!v1IsHomeRoute(location.hash)) {
    v1HomeReturnNoticeOpen = false;
    v1Canvas.querySelector('.postpartum-return-notice')?.remove();
  } else if (!v1IsHomeRoute(new URL(oldURL).hash)) {
    if (v1HomeVisited) v1HomeReturns++;
    v1HomeVisited = true;
    v1HomeReturnNoticeOpen = v1HomeReturns === 2;
    v1MountHomeReturnNotice(v1Canvas.querySelector('.v1-postpartum-home'));
  }
}

export function v1OpenHomeReturnNotice() {
  if (!v1HomeReturnNoticeOpen) return false;
  v1HomeReturnNoticeOpen = false;
  const [title,,reply] = v1ReminderTypes.feeding;
  v1State.chatReturn = 'nudge';
  v1State.diaryReply = [title,reply];
  v1Go('chat');
  return true;
}

export function v1PostpartumHome() {
  const asset = name => v1Asset('assets/v1/home-postpartum-' + name);
  const image = (name, extra = '') => `<img src="${asset(name)}" alt="" ${extra}>`;
  const heading = (name, action = '', label = 'View all') =>
    `<header class="postpartum-heading"><h2>${name}</h2>${action ? `<button type="button" data-home-action="${action}" aria-label="${name}: ${label}">${label}${image('lineicon2.svg')}</button>` : ''}</header>`;
  const articles = [
    ['A Complete Guide to Newborn Bathing Bathing...','rectangle400770382.png'],
    ['How to Use a Breast Massager to Relieve Clogged Milk','rectangle400770381.png']
  ];
  const products = [
    ['CozyBreath Air purifier','Create a cleaner and healthier environment for you sleep'],
    ['WN08 Relax & Sleep Light Speaker','See and talk to your baby from anywhere at home']
  ];
  const reminderRows = [
    ['Add your device.', 'add-device', image('reminder-device.svg'), '14:8921'],
    ['Start pumping.', 'toggle-pumping', image('reminder-pump-background.svg') + image('reminder-pump-icon.svg'), '14:8935'],
    ['Chat with Cozie AI', 'chat', image('reminder-cozie.svg'), '14:8951']
  ];
  const pumpingCheck = () => v1PumpingReminderDone
    ? `<img src="${v1Asset('assets/v1/reminder-figma-check.svg')}" alt="">`
    : image('reminder-unchecked.svg');
  const reminders = reminderRows.map(([label, action, icon, node]) => {
    const toggle = action === 'toggle-pumping';
    return `<div class="postpartum-reminder" data-node-id="${node}">
      <span class="postpartum-reminder-icon">${icon}</span>
      <span class="postpartum-reminder-copy"><small>All Day</small><strong>${label}</strong></span>
      <button type="button" data-home-action="${action}" aria-label="${label}"${toggle ? ` aria-pressed="${v1PumpingReminderDone}"` : ''}>${toggle ? pumpingCheck() : '<span class="postpartum-start">Start</span>'}</button>
    </div>`;
  }).join('');
  const checkins = [
    ['Pump', 'No records', 'pump', 'pump', '14:14831'],
    ['Feeding', 'No records', 'feeding', 'feeding', '14:14841'],
    ['Supplement', 'No records', 'supplement', 'supplement', '14:14846'],
    ['Pump', '1h 30m ago', 'pump', 'pump-recorded', '14:14851']
  ].map(([name, status, kind, icon, node]) => `<button type="button" class="postpartum-checkin" data-kind="${kind}" data-node-id="${node}" data-home-action="calendar">
      <span class="postpartum-checkin-icon">${image('checkin-' + icon + '.svg')}</span>
      <span><strong>${name}</strong><small>${status}</small></span>
    </button>`).join('');
  v1Canvas.innerHTML = `<div class="v1-postpartum-home prototype-home-page" data-node-id="14:8835" aria-label="Home">
    <div class="postpartum-bg" style="--postpartum-mask:url('${asset('rectangle400770529.svg')}')">${image('image209.png')}</div>
    <header class="postpartum-nav" aria-label="Home toolbar" style="--postpartum-glass-mask:url('${asset('blur.svg')}')">
      <button type="button" data-home-action="calendar" aria-label="Calendar">${image('lineicon.svg')}</button>
      <p>${image('profilepicture.png')}Hi, Clare</p>
      <button type="button" data-home-action="notifications" aria-label="Notifications">${image('notifications.svg')}</button>
    </header>
    <main class="postpartum-scroll" aria-label="Home content" tabindex="0"><div class="postpartum-content">
      <section class="postpartum-hero" data-node-id="14:8864"><h1><span>Welcome to life</span><span>with baby</span></h1></section>
      <section data-node-id="14:8887">${heading('Reminders','reminders','3')}<div class="postpartum-reminders">${reminders}</div></section>
      <section data-node-id="14:14828">${heading('Daily Check-ins','calendar')}<div class="postpartum-rail postpartum-checkins" tabindex="0" role="region" aria-label="Daily Check-ins">${checkins}</div></section>
      <section class="postpartum-banner" aria-label="One app. Every moment.">${image('image6346526.png')}<p>One app.<br>Every moment.</p><div class="postpartum-pager" aria-hidden="true"><i></i><i></i><i></i><i></i></div></section>
      <section>${heading('Things to read','articles')}<div class="postpartum-rail" tabindex="0" aria-label="Articles">${articles.map(([title, file], i) => `<button type="button" class="postpartum-article" data-home-action="article-${i}">${image(file)}${image(file)}<span>${title}</span></button>`).join('')}</div></section>
      <section>${heading('Featured goods','products')}<div class="postpartum-rail" tabindex="0" aria-label="Featured goods">${products.map(([title, copy], i) => `<article class="postpartum-shop"><div class="postpartum-product${i ? ' speaker' : ''}"><div>${image('p1airpurifier1.png')}${i ? image('p1airpurifier2.png') : ''}</div></div><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></section>
    </div></main>
  </div>`;

  const page = v1Canvas.firstElementChild;
  v1MountHomeReturnNotice(page);
  const scroll = page.querySelector('.postpartum-scroll');
  const checkinRail = page.querySelector('.postpartum-checkins');
  scroll.scrollTop = v1PostpartumOffset;
  checkinRail.scrollLeft = v1CheckinOffset;
  scroll.addEventListener('scroll', () => { v1PostpartumOffset = scroll.scrollTop; }, {passive:true});
  checkinRail.addEventListener('scroll', () => { v1CheckinOffset = checkinRail.scrollLeft; }, {passive:true});
  page.addEventListener('click', event => {
    const trigger = event.target.closest('[data-home-action]');
    const action = trigger?.dataset.homeAction;
    if (!action) return;
    if (action === 'open-return-notice') return v1OpenHomeReturnNotice();
    if (action === 'dismiss-return-notice') {
      v1HomeReturnNoticeOpen = false;
      trigger.closest('.postpartum-return-notice').remove();
      return page.querySelector('[data-home-action="notifications"]').focus({preventScroll:true});
    }
    if (action === 'calendar') return v1Legacy('calendar');
    if (action === 'notifications') {
      v1NextReminder('nudge');
      if (!v1ActiveReminder) return v1Dialog('Notifications', v1Element('p','No new notifications.'));
      const [title, description] = v1ReminderTypes[v1ActiveReminder.type];
      const body = v1Element('div');
      body.append(v1Element('h3',title),v1Element('p',description),v1NudgeActions());
      return v1Dialog('Notifications', body);
    }
    if (action === 'reminders') return v1Dialog('Reminders', v1Element('p',reminderRows.map(([label]) => label).join(' · '),'postpartum-modal-copy'));
    if (action === 'add-device') {
      window.dispatchEvent(new Event('device-assistant-select-device'));
      return;
    }
    if (action === 'chat') return v1Legacy('chat');
    if (action === 'toggle-pumping') {
      v1PumpingReminderDone = !v1PumpingReminderDone;
      trigger.setAttribute('aria-pressed', String(v1PumpingReminderDone));
      trigger.innerHTML = pumpingCheck();
      return;
    }
    const titles = action === 'products' ? products : articles;
    const body = v1Element('ul');
    for (const [title] of titles) body.append(v1Element('li',title));
    if (action === 'articles' || action === 'products') return v1Dialog(action === 'articles' ? 'Things to read' : 'Featured goods', body);
    if (action.startsWith('article-')) {
      const [title,file] = articles[Number(action.at(-1))];
      const preview = v1Element('img');
      preview.src = asset(file);
      preview.alt = '';
      return v1Dialog(title,preview);
    }
  });
}
