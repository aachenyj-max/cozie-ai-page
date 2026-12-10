export const v1PostpartumStyles = `
  .v1-postpartum-home { position:relative; height:100%; overflow:hidden; isolation:isolate; background:#f9f7f5; color:#240f1b; }
  .v1-postpartum-home :is(h1,h2,h3,p,dl,dd) { margin:0; }
  .v1-postpartum-home button { font:inherit; cursor:pointer; color:inherit; }
  .v1-postpartum-home button:focus-visible { outline:2px solid #770523; outline-offset:2px; }
  .postpartum-bg { position:absolute; inset:0 0 auto; height:776px; overflow:hidden; pointer-events:none; }
  .postpartum-bg::before { content:""; position:absolute; inset:0 0 auto; height:617px; background:#f8f4ee; mask:var(--postpartum-mask) center top / 100% 617px no-repeat; }
  .postpartum-bg::after { content:""; position:absolute; inset:0 0 auto; height:176px; background:linear-gradient(#f8f4ee,transparent); }
  .postpartum-bg img { position:absolute; width:604px; height:604px; max-width:none; left:50%; top:-20px; translate:-50% 0; object-fit:cover; }
  .postpartum-nav { position:absolute; z-index:1; inset:62px 16px auto; display:flex; justify-content:space-between; align-items:center; gap:12px; }
  .postpartum-nav p { display:flex; align-items:center; gap:9px; font-size:16px; font-weight:500; }
  .postpartum-nav p img { width:24px; height:24px; border-radius:50%; object-fit:cover; }
  .postpartum-nav button { position:relative; isolation:isolate; display:grid; place-items:center; width:44px; height:44px; border:1px solid #ffffffbc; border-radius:50%; background:#ffffff80; backdrop-filter:blur(10px); }
  .postpartum-nav button::before { content:""; position:absolute; z-index:-1; inset:-2px; border-radius:50%; background:#240f1b0a; mask:var(--postpartum-glass-mask) center / 196px 196px no-repeat; filter:blur(10px); pointer-events:none; }
  .postpartum-nav button img { width:20px; height:20px; }
  .postpartum-nav [data-home-action="notifications"] img { width:18px; height:16px; }
  .postpartum-scroll { position:absolute; inset:106px 0 0; overflow:auto; overscroll-behavior-y:contain; scrollbar-width:none; padding:0 16px calc(104px + env(safe-area-inset-bottom, 0px)); }
  .postpartum-scroll::-webkit-scrollbar,.postpartum-rail::-webkit-scrollbar { display:none; }
  .postpartum-content { display:flex; flex-direction:column; gap:16px; }
  .postpartum-hero { display:grid; justify-items:center; gap:20px; padding:40px 0 24px; text-align:center; }
  .postpartum-hero h1 { font:400 32px/1.27 "Source Serif 4", Georgia, serif; color:#770523; }
  .v1-postpartum-home .postpartum-primary { min-height:44px; padding:0 16px; border-radius:30px; background:#632733; color:white; font-size:14px; }
  .postpartum-heading { display:flex; align-items:center; justify-content:space-between; min-height:48px; padding:0 8px; gap:8px; }
  .postpartum-heading h2 { font-size:16px; font-weight:600; }
  .postpartum-heading button { display:flex; align-items:center; gap:4px; min-height:44px; padding:0; background:none; color:#77676d; font-size:14px; white-space:nowrap; }
  .postpartum-heading img { width:12px; height:12px; }
  .postpartum-weight,.postpartum-reminders,.postpartum-shop { border-radius:24px; box-shadow:0 4px 24px #0000000a; }
  .postpartum-weight { display:flex; align-items:center; gap:12px; width:100%; padding:20px 16px; text-align:left; background:linear-gradient(#ffdde1,white); color:#770523!important; }
  .postpartum-weight img,.postpartum-reminder > img { width:32px; height:32px; }
  .postpartum-weight span,.postpartum-reminder span { display:grid; gap:2px; min-width:0; }
  .postpartum-weight strong,.postpartum-reminder strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:14px; font-weight:500; line-height:20px; }
  .postpartum-weight small,.postpartum-reminder small { font-size:12px; line-height:18px; }
  .postpartum-reminders { padding:4px 16px; background:#ffffffbf; }
  .postpartum-reminder { display:grid; grid-template-columns:32px minmax(0,1fr) auto; gap:8px; align-items:center; min-height:62px; padding:9px 0; }
  .postpartum-reminder + .postpartum-reminder { border-top:1px solid #240f1b12; }
  .postpartum-reminder small { color:#77676d; }
  .postpartum-reminder button { min-width:44px; min-height:44px; display:grid; place-items:center; background:none; font-size:12px; }
  .postpartum-reminder button img { width:24px; height:24px; }
  .postpartum-reminder button i { width:20px; height:20px; border-radius:50%; border:1px solid #8d8085; }
  .postpartum-reminder button .postpartum-start { display:grid; place-items:center; padding:0 12px; height:32px; border:1px solid #240f1b1a; border-radius:22px; }
  .postpartum-insights { margin-top:12px; }
  .postpartum-plan { position:relative; isolation:isolate; overflow:hidden; display:flex; flex-direction:column; justify-content:space-between; gap:8px; min-height:184px; padding:16px 20px; border-radius:24px; background:#770523; color:white; }
  .postpartum-plan > img { position:absolute; left:calc(50% + 148.73px); top:calc(50% - 338.27px); translate:-50% -50%; rotate:125.99deg; width:979px; height:979px; max-width:none; filter:blur(50px); opacity:.5; mix-blend-mode:plus-lighter; z-index:-1; pointer-events:none; }
  .postpartum-plan-label,.postpartum-plan-update { display:flex; align-items:center; gap:6px; font-size:14px; }
  .postpartum-plan-label img,.postpartum-plan-update img { width:16px; height:16px; }
  .postpartum-plan h3 { font:400 16px/21px "Source Serif 4",Georgia,serif; }
  .postpartum-plan dl { display:flex; gap:72px; }
  .postpartum-plan dt,.postpartum-plan-update { font-size:12px; color:#ffe6ec; }
  .postpartum-plan dd { font-size:20px; font-weight:300; }
  .postpartum-plan dd small { font-size:12px; }
  .postpartum-plan-footer { display:flex; justify-content:space-between; align-items:center; gap:8px; }
  .postpartum-plan-footer button { min-height:36px; padding:0 16px; border-radius:30px; color:#770523; background:white; font-size:12px; }
  .postpartum-banner { position:relative; overflow:hidden; height:184px; border-radius:24px; background:#e9d1b3; margin-top:12px; }
  .postpartum-banner > img { position:absolute; top:50%; left:0; width:473.655px; height:193.656px; translate:0 -50%; max-width:none; object-fit:cover; }
  .postpartum-banner p { position:absolute; inset:auto auto 24px 16px; color:#fff9e2; font:400 24px/1.15 "Source Serif 4",Georgia,serif; text-shadow:0 1px 5px #2a150f55; }
  .postpartum-pager { position:absolute; bottom:8px; left:50%; translate:-50% 0; display:flex; gap:4px; }
  .postpartum-pager i { width:4px; height:4px; border-radius:50%; background:#ffffff60; }
  .postpartum-pager i:nth-child(3) { background:white; }
  .postpartum-rail { display:flex; gap:12px; overflow-x:auto; scrollbar-width:none; scroll-snap-type:x proximity; padding:2px 16px 10px; margin:0 -16px; }
  .postpartum-rail > * { flex:none; scroll-snap-align:start; scroll-margin-inline:16px; }
  .postpartum-article { position:relative; overflow:hidden; width:248px; height:218px; border-radius:24px; background:white; text-align:left; box-shadow:0 4px 24px #0000000a; }
  .postpartum-article img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
  .postpartum-article img + img { height:140px; }
  .postpartum-article span { position:absolute; inset:auto 0 0; height:78px; display:flex; align-items:center; padding:10px 16px; background:#0004; backdrop-filter:blur(30px); font:400 16px/21px "Source Serif 4",Georgia,serif; color:white; }
  .postpartum-shop { width:211px; padding:32px 20px 28px; background:white; }
  .postpartum-product { display:grid; place-items:center; position:relative; height:128px; margin-bottom:24px; overflow:hidden; }
  .postpartum-product > div { position:relative; width:82px; height:128px; overflow:hidden; }
  .postpartum-product > div img { position:absolute; width:193.81%; height:124%; max-width:none; left:-47.55%; top:-12%; }
  .postpartum-product.speaker > div { width:128px; }
  .postpartum-product.speaker img { inset:0; width:100%; height:100%; object-fit:contain; }
  .postpartum-shop h3 { font-size:16px; line-height:22px; font-weight:500; }
  .postpartum-shop p { margin-top:12px; color:#503f49; font-size:12px; line-height:18px; }
  .postpartum-modal-copy { color:#503f49; font-size:14px; line-height:1.5; }
`;

let v1PostpartumOffset = 0;
const v1PostpartumReminders = [false, true, false];

export function v1PostpartumHome() {
  const asset = name => v1Asset('assets/v1/home-postpartum-' + name);
  const image = (name, extra = '') => `<img src="${asset(name)}" alt="" ${extra}>`;
  const heading = (name, action = '', label = 'View all') =>
    `<header class="postpartum-heading"><h2>${name}</h2>${action ? `<button type="button" data-home-action="${action}" aria-label="${name}: ${label}">${label}${image('lineicon2.svg')}</button>` : ''}</header>`;
  const articles = [
    ['A Complete Guide to Newborn Bathing','rectangle400770382.png'],
    ['How to Use a Breast Massager to Relieve Clogged Milk','rectangle400770381.png']
  ];
  const products = [
    ['CozyBreath Air purifier','Create a cleaner and healthier environment for you sleep'],
    ['WN08 Relax & Sleep Light Speaker','See and talk to your baby from anywhere at home']
  ];
  const reminderNames = ['Let’s start journey Add your device.', '记录数据', 'Chat with Cozie AI'];
  const reminderIcons = ['device', 'record', 'chat'];
  const reminders = () => reminderNames.map((name, index) => {
    const checked = v1PostpartumReminders[index];
    const icon = file => `<img src="${v1Asset('assets/v1/reminder-figma-' + file + '.svg')}" alt="">`;
    return `<div class="postpartum-reminder">${icon(reminderIcons[index])}<span><small>All Day</small><strong>${name}</strong></span>
      <button type="button" data-home-action="reminder-${index}" aria-label="${name}" ${index === 1 ? `aria-pressed="${checked}"` : ''}>${index === 1 && checked ? icon('check') : index === 1 ? '<i aria-hidden="true"></i>' : '<span class="postpartum-start">Start</span>'}</button></div>`;
  }).join('');
  const weight = Number(v1State.postpartumWeight);
  v1Canvas.innerHTML = `<div class="v1-postpartum-home prototype-home-page" data-node-id="5512:15234" aria-label="Home">
    <div class="postpartum-bg" style="--postpartum-mask:url('${asset('rectangle400770529.svg')}')">${image('image209.png')}</div>
    <header class="postpartum-nav" aria-label="Home toolbar" style="--postpartum-glass-mask:url('${asset('blur.svg')}')">
      <button type="button" data-home-action="calendar" aria-label="Calendar">${image('lineicon.svg')}</button>
      <p>${image('profilepicture.png')}Hi, Clare</p>
      <button type="button" data-home-action="notifications" aria-label="Notifications">${image('notifications.svg')}</button>
    </header>
    <main class="postpartum-scroll" aria-label="Home content" tabindex="0"><div class="postpartum-content">
      <section class="postpartum-hero"><h1>Welcome to life<br>with baby</h1><button type="button" class="postpartum-primary" data-home-action="parenting">Start Parenting</button></section>
      <section>${heading('Daily Check-ins','calendar')}<button type="button" class="postpartum-weight" data-home-action="weight">${image('frame2147240188.svg')}<span><strong>Weight</strong><small>${weight > 0 ? weight + ' kg' : 'No Record'}</small></span></button></section>
      <section>${heading('Reminders','reminders','3')}<div class="postpartum-reminders">${reminders()}</div></section>
      <section class="postpartum-insights">${heading('AI insights')}<div class="postpartum-plan">${image('image6346545.png')}
        <p class="postpartum-plan-label">${image('union.svg')}AI Lactation Plan</p>
        <div><h3>Build your plan from data and needs</h3><dl><div><dt>Volume</dt><dd>650 <small>ml</small></dd></div><div><dt>Sessions</dt><dd>3</dd></div></dl></div>
        <div class="postpartum-plan-footer"><p class="postpartum-plan-update">${image('group2147240038.svg')}Updated at 6:15</p><button type="button" data-home-action="plan">Get Started</button></div>
      </div></section>
      <section class="postpartum-banner" aria-label="One app. Every moment.">${image('image6346526.png')}<p>One app.<br>Every moment.</p><div class="postpartum-pager" aria-hidden="true"><i></i><i></i><i></i><i></i></div></section>
      <section>${heading('Things to read','articles')}<div class="postpartum-rail" tabindex="0" aria-label="Articles">${articles.map(([title, file], i) => `<button type="button" class="postpartum-article" data-home-action="article-${i}">${image(file)}${image(file)}<span>${title}</span></button>`).join('')}</div></section>
      <section>${heading('Featured goods','products')}<div class="postpartum-rail" tabindex="0" aria-label="Featured goods">${products.map(([title, copy], i) => `<article class="postpartum-shop"><div class="postpartum-product${i ? ' speaker' : ''}"><div>${image('p1airpurifier1.png')}${i ? image('p1airpurifier2.png') : ''}</div></div><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></section>
    </div></main>
  </div>`;

  const page = v1Canvas.firstElementChild;
  const scroll = page.querySelector('.postpartum-scroll');
  scroll.scrollTop = v1PostpartumOffset;
  scroll.addEventListener('scroll', () => { v1PostpartumOffset = scroll.scrollTop; }, {passive:true});
  page.addEventListener('click', event => {
    const action = event.target.closest('[data-home-action]')?.dataset.homeAction;
    if (!action) return;
    if (action === 'calendar') return v1Legacy('calendar');
    if (action === 'parenting') return v1OpenDiary('nudge');
    if (action === 'plan') return v1Draft(v1ConversationTopics.work.sample);
    if (action === 'notifications') {
      v1NextReminder('nudge');
      if (!v1ActiveReminder) return v1Dialog('Notifications', v1Element('p','No new notifications.'));
      const [title, description] = v1ReminderTypes[v1ActiveReminder.type];
      const body = v1Element('div');
      body.append(v1Element('h3',title),v1Element('p',description),v1NudgeActions());
      return v1Dialog('Notifications', body);
    }
    if (action === 'weight') {
      const form = v1Element('form');
      const input = v1Element('input');
      Object.assign(input,{type:'number',min:'0.1',step:'0.1',required:true,value:weight > 0 ? weight : ''});
      input.setAttribute('aria-label','Weight in kilograms');
      const save = v1Element('button','Save');
      save.type = 'submit';
      form.append(input,save);
      form.onsubmit = event => {
        event.preventDefault();
        if (!input.reportValidity()) return;
        v1State.postpartumWeight = input.valueAsNumber;
        v1Save();
        v1Render();
      };
      return v1Dialog('Weight (kg)', form);
    }
    if (action === 'reminders') return v1Dialog('Reminders', v1Element('p',reminderNames.join(' · '),'postpartum-modal-copy'));
    if (action.startsWith('reminder-')) {
      const index = Number(action.at(-1));
      if (index === 0) { location.hash = 'device'; return; }
      if (index === 2) return v1Legacy('chat');
      v1PostpartumReminders[index] = !v1PostpartumReminders[index];
      page.querySelector('.postpartum-reminders').innerHTML = reminders();
      page.querySelector(`[data-home-action="${action}"]`).focus({preventScroll:true});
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
