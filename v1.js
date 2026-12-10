import { installAllSkillsStyles, openAllSkills } from './all-skills.js';
import { figmaFrames } from './v1-frames.js';
import { v1ReferenceCss } from './v1-reference.js';
import { sourcePdfs } from './fixtures.js';
import { v1PostpartumHome, v1PostpartumStyles, v1UpdateHomeReturnNotice, v1OpenHomeReturnNotice } from './home-postpartum.js';

const v1Groups = [
  ['Data & Memory', [
    ['intro', 2587, 'Choose what Cozie can do'], ['health', 2639, 'Apple Health permissions'],
    ['checkup', 2686, 'First insight and checkup upload'], ['personal', 2293, 'Answer with data sources'],
  ]],
  ['Expert guidance', [
    ['experts', 2964, 'Swipeable expert cards'], ['reader', 3004, 'Full-screen expert cards'],
    ['quote', 3508, 'Source excerpt'], ['points', 3545, 'Key points'],
    ['follow', 3368, 'Conversation with follow-up questions'], ['suggestions', 3418, 'Conversation with suggested questions'],
    ['expert-spec', 3034, 'Expert card specification', 639],
  ]],
  ['Diary & insights', [
    ['sidebar', 5542, 'History and My Diary'], ['nudge', 5437, 'Home insight notification'],
    ['letter', 5143, 'Welcome letter'], ['today', 5182, 'Cozie home and daily brief'],
    ['diary', 5269, 'Today’s story'],
  ]],
  ['Batch care logging', [
    ['batch', 3715, 'Mixed attachment composer'], ['review', 3766, 'Review recognized records'],
    ['batch-states', 3854, 'Saved and exception states', 483],
  ]],
  ['Dark mode', [
    ['night', 4533, 'Cozie chat home'], ['night-sleep', 4609, 'Sleep schedule'],
    ['night-pump', 6093, 'Pumping schedule'], ['night-files', 4801, 'Attachments and reply'],
    ['night-log', 4903, 'Care log and timer'],
  ]],
];
const v1OnboardingScenes = new Set(['intro','health','checkup','care','chat','mom','baby','personal']);
const v1FullscreenChatScenes = new Set(['intro','chat','chat-motion']);
const v1SheetFlowScenes = new Set(['intro','chat','health','care','checkup','personal','experts','quote','points','review']);
const v1Scenes = Object.fromEntries(v1Groups.flatMap(([, list]) => list.map(row => [row[0], row])));
v1Scenes.mom = ['mom',2500,'Memory · Clare'];
v1Scenes.baby = ['baby',2769,'Memory · Bonnie'];
v1Scenes.care = ['care',2639,'Care log permissions'];
v1Scenes.chat = ['chat',2587,'Cozie AI conversation'];
v1Scenes['chat-motion'] = ['chat-motion',2587,'Work Pumping Checklist'];
const v1MascotPath = 'assets/v1/149a74dacb20d6479fde5cfc.png';
const v1Host = document.querySelector('#cozie-v1');
const v1InSheet = window.parent !== window && new URLSearchParams(location.search).get('cozie') === 'sheet';
const v1InReportDemo = v1InSheet && new URLSearchParams(location.search).get('reportDemo') === '1';
if (v1InSheet) document.body.classList.add('cozie-in-sheet');
const v1Shadow = v1Host.attachShadow({ mode: 'open' });
const v1Styles = document.createElement('style');
v1Styles.textContent = v1ReferenceCss;
v1Shadow.append(v1Styles);
CozieStatusBar.install(v1Shadow);
installAllSkillsStyles(v1Shadow);
const v1Ui = document.createElement('style');
v1Ui.textContent = `
  ${v1PostpartumStyles}
  :host { color:#240f1b; color-scheme:light; --cozie-brand:#770523; }
  .v1-canvas { width:402px; position:absolute; inset:0 auto auto 0; transform-origin:0 0; overflow:hidden; font-family:"Aeonik Soft Pro","Avenir Next",Arial,sans-serif; }
  .prototype-home-page { border:0 !important; border-radius:0 !important; }
  .prototype-home-page > :is([data-name^="Shell/Tab bar"], [data-name="Shell/Home indicator"], [data-name="Badge"]) { display:none; }
  .v1-canvas > .prototype-home-page > [data-name="Shell/Status bar"] { visibility:hidden; }
  .v1-canvas[data-sheet] > :first-child { border:0; border-radius:0; }
  .v1-canvas[data-sheet="flow"] > :first-child { background-image:none !important; }
  .v1-canvas[data-sheet] :is([data-name="Shell/Status bar"], [data-name="Status bar - iPhone"], [data-name="Shell/Home indicator"], [data-name="Tab Bar - iPhone"], [data-name^="Shell/Tab bar"], .v1-night-tabs) { display:none; }
  .v1-canvas[data-sheet] [data-name="Shell/Top bar"] { left:0; }
  .v1-canvas[data-sheet] [data-node-id="1:5274"] { left:72px; }

  .v1-chat-topic { position:absolute; inset:0 123px 0 67px; align-content:center; text-align:center; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:14px; font-weight:600; visibility:visible; }
  .v1-chat-topic::before { content:""; display:inline-block; width:12px; height:12px; margin-right:7px; border-radius:50%; background:linear-gradient(90deg,#ffd4dc,#f29bae); vertical-align:-1px; }
  [data-sheet] .v1-chat-topic { right:122px; }
  :is(.v1-packing-chat, .v1-pump-pain-turn) .v1-progress::before { display:none; }
  .v1-packing-chat [data-name="Shell/Input bar"] { height:calc(52px + var(--composer-extra, 0px)); }
  .v1-canvas[data-fullscreen-chat] > .v1-packing-chat .v1-conversation { bottom:calc(134px + var(--composer-extra, 0px)); }
  .v1-packing-chat textarea.v1-composer-entry {
    box-sizing:border-box; inset-block:50% auto; transform:translateY(-50%);
    height:20px; padding:0; line-height:20px; resize:none;
    overflow-y:auto; overflow-x:hidden; overflow-wrap:anywhere; scrollbar-width:none;
  }
  .v1-packing-chat [data-name="Shell/Input bar"] > :is(.v1-send,[data-node-id="1:40"]) {
    top:50%; transform:translateY(-50%);
  }
  .v1-thinking-dots { display:inline-flex; gap:4px; }
  .v1-thinking-dots i { width:6px; height:6px; border-radius:50%; background:#b63355; }
  @media (prefers-reduced-motion:no-preference) {
    .v1-thinking-dots i { animation:v1-pulse 450ms ease-in-out infinite alternate; }
    .v1-thinking-dots i:nth-child(2) { animation-delay:90ms; }
    .v1-thinking-dots i:nth-child(3) { animation-delay:180ms; }
    .v1-packing-chat .v1-turn:last-child .v1-user-bubble, .v1-pump-pain-sending .v1-user-bubble { animation:v1-send-bubble 220ms ease-out both; }
    .v1-pump-pain-card, .v1-pump-pain-reply { animation:v1-send-bubble 220ms ease-out both; }
  }
  @keyframes v1-send-bubble { from { opacity:0; translate:0 6px; } }
  .v1-canvas[data-rabbit-toolbar] [data-name="Shell/Top bar"] { visibility:hidden; }
  .v1-canvas[data-sheet] [data-name="Shell/Top bar"] > [aria-label="New chat"] { left:auto; right:70px; }
  .v1-canvas[data-sheet="flow"] [data-name="Shell/Input bar"] { top:auto; bottom:22px; }
  .v1-canvas[data-sheet="flow"] .v1-quick-actions { top:auto; bottom:86px; }
  .v1-canvas[data-sheet="flow"] .v1-conversation { bottom:86px; }
  .v1-canvas[data-sheet="flow"] > :first-child > [data-name="Content"] {
    max-height:calc(100% - 209px);
    overflow:auto;
    overscroll-behavior:contain;
    scrollbar-width:thin;
  }
  .v1-canvas[data-sheet="flow"]:has(.v1-quick-actions) > :first-child > [data-name="Content"] { max-height:calc(100% - 259px); }
  .v1-canvas[data-fullscreen-chat] > :first-child :is([data-name="Tab Bar - iPhone"],[data-name^="Shell/Tab bar"],[data-name="Shell/Home indicator"]) { display:none; }
  .v1-canvas[data-fullscreen-chat] > :first-child [data-name="Shell/Input bar"] { top:auto; bottom:22px; }
  .v1-canvas[data-fullscreen-chat] > :first-child :is(.v1-conversation,.v1-quick-actions) { top:auto; bottom:86px; }
  .v1-canvas[data-fullscreen-chat] > :first-child .v1-conversation { top:120px; }
  .v1-canvas[data-fullscreen-chat] > :first-child > [data-name="Content"] {
    max-height:calc(100% - 209px); overflow:auto; overscroll-behavior:contain;
  }
  .v1-canvas[data-fullscreen-chat] > :first-child [data-name="Shell/Top bar"] > [aria-label="New chat"] { left:auto; right:70px; }
  .v1-fullscreen-chat-close {
    position:absolute; top:5px; right:16px; display:grid; place-items:center; width:44px; height:44px;
    padding:0; border:1px solid #fff; border-radius:50%; background:#ffffffb3;
    box-shadow:0 4px 12px #78052414; cursor:pointer;
  }
  .v1-fullscreen-chat-close img { width:24px; height:24px; }
  .v1-chat-transition-underlay {
    position:absolute; inset:0; background:#efebea; overflow:hidden; pointer-events:none;
  }
  .v1-chat-transition-underlay::after {
    content:""; position:absolute; inset:0; background:#240f1b20;
  }
  @media (max-width:600px) {
    .v1-canvas[data-fullscreen-chat] > :first-child { border:0; border-radius:0; }
    :host([data-home-tab]) .v1-canvas,
    :host([data-home-tab]) .v1-canvas > .prototype-home-page { overflow:visible; }
  }
  [class*="Aeonik_Soft_Pro"] { font-family:"Aeonik Soft Pro","Avenir Next",Arial,sans-serif; letter-spacing:-.17px; }
  [class*="Aeonik_Soft_Pro:Medium"] { font-weight:500; }
  [class*="Aeonik_Soft_Pro:SemiBold"], [class*="Aeonik_Soft_Pro:Bold"] { font-weight:600; }
  [class*="Source_Serif_4"] { font-family:"Source Serif 4",Georgia,serif; }
  [class*="Source_Serif_4:Regular"] { font-weight:400; }
  :is([data-name="Tab Bar - iPhone"],[data-name^="Shell/Tab bar"]) [data-name="Fill + Shadow"] > [aria-hidden] { display:none; }
  :is([data-name="Tab Bar - iPhone"],[data-name^="Shell/Tab bar"]) [data-name="Glass Effect"] {
    background:linear-gradient(180deg,rgba(227,226,226,.62),rgba(247,246,246,.73) 54%,rgba(255,255,255,.8));
    box-shadow:inset 0 0 0 1px #fff,0 0 0 .5px #d8d4d5,0 8px 15px #240f1b06;
    backdrop-filter:blur(14px);
    pointer-events:none;
  }
  [data-name="Search"] [data-name="Glass Effect"], [data-name="Liquid Glass · IP"] [data-name="Glass Effect"] {
    background:linear-gradient(160deg,#f1eeee9e,#fff9);
  }
  .v1-disabled-tab, .v1-tab-label-disabled, .v1-night-tabs button:disabled { opacity:.5; cursor:default; }
  .v1-cozie-control img:not(.v1-cozie-icon) { visibility:hidden; }
  .v1-cozie-control:is([aria-current],:active)::before {
    content:""; position:absolute; z-index:1; inset:50% auto auto 50%; width:62px; height:62px; transform:translate(-50%,-50%);
    background:url("${v1Asset('assets/v1/968a8b5a24aa38e01f6798d0.svg')}") center no-repeat; pointer-events:none;
  }
  .v1-cozie-control .v1-cozie-icon {
    position:absolute; z-index:2; inset:calc(50% - .5px) auto auto 50%; width:40px; height:40px;
    transform:translate(-50%,-50%); object-fit:contain; pointer-events:none;
  }
  [class*="Exposure"] { font-family:Exposure,Georgia,serif; }
  [class*="SF_Pro"] { font-family:-apple-system,"Arial",sans-serif; }
  [data-v1-action] { cursor:pointer; }
  [data-v1-action]:focus-visible, input:focus-visible, button:focus-visible, a:focus-visible { outline:2px solid #b63355; outline-offset:2px; }
  [data-node-id="1:2593"] > [data-v1-action]:focus-visible { outline-offset:-2px; }
  [data-node-id="1:2593"] > [data-v1-action]:active { background:#fff1f3; }
  [data-node-id="1:2593"] [id^="cozie-guide-data-"] { color:#73656c; white-space:normal; }
  [data-node-id="1:2615"] { min-height:44px; align-items:center; }
  .v1-history-close { position:absolute; inset:0 0 0 310px; background:transparent; cursor:pointer; }
  .v1-history-close:focus-visible { outline-offset:-2px; }
  .v1-canvas[data-history-preview] > :first-child {
    translate:310px 0; border-radius:48px; box-shadow:-6px 0 24px #240f1b1f;
  }
  .v1-canvas[data-history-preview] > .v1-history-drawer {
    position:absolute; inset:0; background:linear-gradient(to right, white 310px, transparent 310px);
  }
  .v1-history-drawer :is([data-node-id="1:5620"], [data-node-id="1:5623"]) { top:auto; bottom:34px; }
  .v1-history-entries { position:absolute; inset:198px auto 112px 8px; width:294px; overflow:auto; scrollbar-width:thin; }
  .v1-history-date { padding:0 16px; margin:0 0 8px; line-height:20px; font-size:14px; color:#9f969b; }
  .v1-history-date:not(:first-child) { margin-top:20px; }
  .v1-history-entry {
    display:flex; width:100%; min-height:44px; gap:10px; align-items:center; justify-content:space-between;
    padding:8px 14px 8px 16px; border:0; border-radius:12px; background:transparent;
    color:#240f1b; text-align:left; font:inherit; font-size:16px; line-height:20px; cursor:pointer;
  }
  .v1-history-entry[aria-current="true"] { background:#f0eeef; }
  .v1-history-entry time { color:#9f969b; font-size:14px; white-space:nowrap; }
  [data-name="Card/Permission · Care log"] [data-node-id="1:2661"] { border-bottom:0; }
  .v1-panel { position:absolute; z-index:20; inset:0; display:grid; align-items:end; background:#240f1b58; }
  .v1-panel > section { max-height:80%; overflow:auto; padding:24px 20px 28px; background:#f9f7f5; border-radius:28px 28px 0 0; box-shadow:0 -16px 46px #240f1b19; }
  .v1-panel h2 { font-size:20px; font-weight:600; margin-bottom:12px; }
  .v1-panel p { margin-bottom:12px; line-height:1.45; }
  .v1-panel label { display:block; margin-bottom:8px; }
  .v1-panel button, .v1-panel a { display:inline-flex; justify-content:center; align-items:center; padding:10px 16px; min-height:42px; margin:3px 5px 3px 0; border-radius:23px; font-size:14px; cursor:pointer; background:#eee9ea; text-decoration:none; }
  .v1-panel button.primary { color:white; background:#770523; }
  .v1-panel input:not([type=checkbox]), .v1-panel textarea { display:block; width:100%; min-height:44px; padding:10px 12px; margin:6px 0 10px; border:1px solid #e6dadd; border-radius:13px; background:white; }
  .v1-panel input[type=checkbox] { accent-color:#770523; }
  .v1-toast { position:absolute; z-index:40; top:108px; left:50%; transform:translateX(-50%); max-width:88%; width:max-content; padding:11px 18px; border-radius:25px; background:#fff; box-shadow:0 8px 25px #240f1b23; font-size:14px; }
  .v1-index { width:402px; height:100%; overflow:auto; padding:22px 16px 26px; background:#f9f7f5; }
  .v1-index h1 { font:400 28px Georgia,serif; margin:13px 0 20px; }
  .v1-index h2 { margin:18px 0 5px; color:#770523; font-weight:600; }
  .v1-index p { margin:4px 0; }
  .v1-index a { display:inline-block; padding:6px 0; color:#240f1b; text-decoration:underline; text-underline-offset:3px; }
  .v1-index .row { display:flex; justify-content:space-between; border-bottom:1px solid #eee5e8; }
  .v1-index .row a:first-child { flex:1; text-decoration:none; }
  .v1-index .row a:last-child { padding-inline:8px; }
  .v1-composer-entry { position:absolute; z-index:2; left:48px; right:49px; inset-block:6px; width:calc(100% - 97px); font:inherit; font-size:16px; border:0; outline:0; background:transparent; }
  .v1-composer-entry::placeholder { color:#9f969b; }
  .v1-progress { min-height:24px; color:#67555d; display:flex; align-items:center; gap:8px; }
  .v1-progress::before { content:""; flex:0 0 7px; height:7px; border-radius:50%; background:#b63355; animation:v1-pulse 850ms ease-in-out infinite alternate; }
  @keyframes v1-pulse { from { opacity:.35; } to { opacity:1; } }
  @media (prefers-reduced-motion: reduce) { .v1-progress::before { animation:none; } }
  .v1-send.v1-stop { display:grid; place-items:center; }
  .v1-stop::before { content:""; width:11px; height:11px; background:white; border-radius:2px; }
  .v1-checklist-row { display:flex; align-items:center; gap:10px; min-height:44px; padding:6px 12px; border-radius:12px; background:#f9f7f5; }
  .v1-checklist-row input { appearance:none; display:grid; place-items:center; width:20px; height:20px; flex:none; border:1px solid #a99b9d; border-radius:50%; }
  .v1-checklist-row input:checked { background:#240f1b; border-color:#240f1b; }
  .v1-checklist-row input:checked::after { content:""; width:8px; height:5px; border:solid white; border-width:0 0 1.5px 1.5px; transform:translateY(-1px) rotate(-45deg); }
  .v1-checklist .v1-guide-actions { justify-content:space-between; flex-wrap:wrap; }
  .v1-checklist .v1-guide-actions button { min-height:44px; }
  .v1-checklist .v1-guide-actions button:not(.primary) { color:#67555d; background:#f9f7f5; opacity:1; }
  .v1-progress-retry { justify-self:start; padding:6px 14px; border-radius:20px; border:1px solid #e6dadd; }
  .v1-walkthroughs { padding:0 0 14px; border-bottom:1px solid #eee5e8; }
  .v1-walkthroughs p { margin:10px 0; }
  .v1-walkthroughs button { display:block; padding:6px 2px; min-height:42px; text-align:left; color:var(--cozie-brand); }
  [data-name="Shell/Input bar"]:has(.v1-persistent-skills) { overflow:visible!important; }
  .v1-persistent-skills { position:absolute; left:0; bottom:calc(100% + 8px); width:100%; display:flex; gap:8px; align-items:center; overflow-x:auto; scrollbar-width:none; z-index:5; }
  .v1-persistent-skills::-webkit-scrollbar { display:none; }
  .v1-persistent-skills button { display:flex; flex:none; gap:6px; align-items:center; height:40px; padding:0 12px; border:0; border-radius:100px; background:white; color:#240f1b; font:400 14px/18px "Aeonik Soft Pro","Avenir Next",Arial,sans-serif; white-space:nowrap; cursor:pointer; }
  .v1-persistent-skills button:focus-visible { outline:2px solid #770523; outline-offset:-2px; }
  .v1-persistent-skills img { width:18px; height:18px; object-fit:contain; }
  .v1-skill-strip .v1-skill-menu {
    display:flex; flex:none; align-items:center; justify-content:center; width:40px; height:40px; padding:0;
    border:1px solid white; border-radius:100px; background:white; backdrop-filter:blur(10px); cursor:pointer;
  }
  .v1-skill-strip .v1-skill-menu img { width:14px; height:14px; object-fit:cover; }
  .v1-skill-strip .v1-skill-menu:focus-visible { outline:2px solid var(--cozie-brand); outline-offset:-2px; }
  .v1-night-skills { right:16px; overflow-x:auto; scrollbar-width:none; }
  .v1-skill-options { display:grid; margin-bottom:8px; }
  .v1-canvas[data-sheet] { --all-skills-top: 58px; }
  .v1-persistent-skills .v1-feature-guide-skill { border:1px solid white; backdrop-filter:blur(10px); letter-spacing:.28px; }
  .v1-persistent-skills .v1-feature-guide-spotlight {
    background:#fae2eb; color:#770523; border-color:#a94f68;
    box-shadow:inset 0 0 0 1px #a94f68;
  }
  @media (prefers-reduced-motion:no-preference) {
    .v1-feature-guide-spotlight { animation:v1-guide-spotlight .85s ease-out 2; }
    @keyframes v1-guide-spotlight { 50% { background:#f5c6d6; } }
  }
  .v1-persistent-skills .v1-feature-guide-skill img { width:15px; height:15px; object-fit:cover; }
  .v1-persistent-skills .v1-quick-start-guide-skill { border:1px solid white; backdrop-filter:blur(10px); letter-spacing:.28px; }
  .v1-persistent-skills .v1-quick-start-guide-skill img { width:16px; height:16px; }
  .v1-quick-actions { visibility:hidden; pointer-events:none; }
  .v1-canvas[data-fullscreen-chat] > :first-child .v1-conversation, .v1-canvas[data-sheet="flow"] .v1-conversation { bottom:136px; }
  .v1-quick-actions { right:0; overflow-x:auto; scrollbar-width:none; overscroll-behavior-x:contain; padding:2px 15px 2px 0; scroll-padding-right:15px; user-select:none; }
  .v1-quick-actions button { cursor:pointer; }
  .v1-quick-actions button:focus-visible { outline-offset:-2px; }
  .v1-quick-actions button:active { background:#fff1f3; }
  .v1-quick-actions[data-dragging], .v1-quick-actions[data-dragging] button { cursor:grabbing; }
  .v1-quick-actions img { pointer-events:none; }
  .v1-conversation { position:absolute; inset:120px 0 158px; overflow:auto; overscroll-behavior:contain; padding:4px 16px 14px; scroll-padding:12px; }
  .v1-conversation:focus-visible { outline:2px solid var(--cozie-brand); outline-offset:-2px; }
  .v1-conversation > .v1-turn + .v1-turn { margin-top:24px; }
  .v1-turn { display:grid; gap:10px; font-size:15.5px; line-height:1.4; overflow-wrap:anywhere; }
  .v1-turn .v1-user-bubble { justify-self:end; max-width:86%; border-radius:24px; background:#fff1f3; padding:11px 16px; white-space:pre-wrap; }
  .v1-guide-card { background:white; border-radius:24px; padding:16px; display:grid; gap:10px; }
  .v1-guide-card h2 { font:400 20px/1.2 "Source Serif 4",Georgia,serif; }
  .v1-guide-card small { font-size:12px; color:#67555d; }
  .v1-guide-options { display:grid; gap:8px; }
  .v1-guide-options[data-mode="multiple"] { display:flex; flex-wrap:wrap; }
  .v1-guide-option { display:flex; align-items:center; gap:10px; min-height:44px; cursor:pointer; background:#f9f7f5; border:1px solid transparent; border-radius:16px; padding:8px 13px; font-size:15px; }
  .v1-guide-options[data-mode="multiple"] .v1-guide-option { border-radius:99px; gap:5px; }
  .v1-guide-options[data-mode="multiple"] input { position:absolute; opacity:0; }
  .v1-guide-option:has(input:focus-visible) { outline:2px solid #b63355; outline-offset:2px; }
  .v1-guide-option:has(:checked) { background:#fff1f3; border-color:#f2b8c3; }
  .v1-guide-options[data-mode="multiple"] .v1-guide-option:has(:checked) { background:#ffdde1; color:var(--cozie-brand); }
  .v1-guide-option input { appearance:auto; accent-color:var(--cozie-brand); width:16px; height:16px; flex:none; }
  .v1-guide-actions, .v1-guide-summary { display:flex; gap:8px; align-items:center; justify-content:space-between; }
  .v1-guide-actions > button, .v1-guide-summary > button { min-width:54px; min-height:44px; border-radius:100px; padding:0 12px; color:var(--cozie-brand); cursor:pointer; }
  .v1-guide-actions > .primary, .v1-send { color:white; background:var(--cozie-brand); }
  .v1-guide-actions > button:disabled { opacity:.45; cursor:default; }
  .v1-guide-summary { border-radius:20px; padding-block:8px; }
  .v1-guide-summary div { min-width:0; }
  .v1-guide-summary p { white-space:nowrap; text-overflow:ellipsis; overflow:hidden; font-size:14px; }
  .v1-pump-pain-card h2 { font-size:18px; line-height:1.4; scroll-margin:12px; }
  .v1-pump-pain-card h2:focus, .v1-pump-pain-reply p:focus { outline:none; }
  .v1-pump-pain-card .v1-guide-option { width:100%; text-align:left; }
  .v1-pump-pain-location { width:247px; max-width:100%; height:auto; border-radius:16px; }
  .v1-pump-pain-speed { padding:16px 20px; }
  .v1-pump-pain-speed h2 { font-family:inherit; font-size:14px; font-weight:500; }
  .v1-pump-pain-speeds { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); background:#f4f4f4; border-radius:30px; padding:4px; }
  .v1-pump-pain-speeds button { min-height:40px; border-radius:30px; color:#756971; cursor:pointer; }
  .v1-pump-pain-speeds button[aria-pressed="true"] { background:white; color:#240f1b; box-shadow:0 3px 8px #240f1b12; }
  .v1-pump-pain-options { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .v1-pump-pain-options button { display:flex; align-items:center; justify-content:space-between; gap:8px; min-height:46px; padding:8px 14px; border:1px solid #e9e5e7; border-radius:30px; background:white; text-align:left; cursor:pointer; }
  .v1-pump-pain-options button[aria-pressed="true"] { color:var(--cozie-brand); }
  .v1-pump-pain-radio { width:20px; height:20px; flex:none; border:1.5px solid #d5c6cd; border-radius:50%; }
  .v1-pump-pain-options button[aria-pressed="true"] .v1-pump-pain-radio { border:6px solid var(--cozie-brand); }
  .v1-pump-pain-reply { display:grid; gap:10px; margin-block-start:14px; }
  .v1-pump-pain-playback-target { outline:2px solid #b63355; outline-offset:2px; }
  .v1-suggested { padding-block:5px; gap:0; }
  .v1-suggested button { min-height:44px; display:flex; align-items:center; gap:10px; text-align:left; width:100%; cursor:pointer; }
  .v1-suggested button + button { border-top:1px solid #efeaec; }
  .v1-suggested-icon { display:grid; place-items:center; width:30px; height:30px; flex:none; border-radius:10px; background:#fff1f3; }
  .v1-send { position:absolute; z-index:3; right:5px; top:4px; width:44px; height:44px; border-radius:50%; font-size:23px; cursor:pointer; }
  .v1-night-tabs { position:absolute; left:20px; right:20px; bottom:21px; height:62px; display:flex; gap:9px; z-index:3; color:#fff7fb; }
  .v1-night-tabs nav, .v1-night-tabs > button { display:flex; align-items:center; border:1px solid #fff4; box-shadow:inset 0 5px 22px #fff2; background:#252326; border-radius:40px; }
  .v1-night-tabs nav { flex:1; padding:3px 9px; }
  .v1-night-tabs button { display:grid; place-items:center; align-content:center; gap:2px; flex:1; border-radius:30px; cursor:pointer; font-size:10px; }
  .v1-night-tabs nav img { filter:brightness(0) invert(1); }
  .v1-night-tabs > button { position:relative; flex:0 0 62px; border-color:#9c5b70; }
  .v1-memory-action { display:inline-flex; justify-content:center; align-items:center; padding:7px 12px; border-radius:40px; background:#fff1f3; color:#770523; font-size:13px; font-weight:500; min-height:32px; }
  .v1-expert-carousel { overflow-x:auto; scrollbar-width:none; scroll-snap-type:x proximity; }
  .v1-expert-carousel > * { scroll-snap-align:start; }
  .v1-expert-carousel > :focus-visible { outline-offset:-3px; }
  .v1-expert-art { transform-origin:top left; }
  .v1-expert-carousel .v1-expert-art, .v1-expert-reader > .v1-expert-art { z-index:1; pointer-events:none; }
  .v1-expert-art .v1-pdf-link { pointer-events:auto; }
  .v1-expert-open { position:absolute; inset:0; cursor:pointer; }
  .v1-pdf-link { text-decoration:underline; text-underline-offset:2px; }
  .v1-expert-four { position:relative; width:160px; height:259px; background:#e9d8c9; padding:17px 12px; }
  .v1-expert-four h2 { font:16px/1.08 "Source Serif 4",Georgia,serif; }
  .v1-expert-four p { margin-top:9px; font:8px/1.45 "Aeonik Soft Pro",Arial,sans-serif; }
  .v1-expert-four img { position:absolute; inset:auto 14px 31px; width:132px; height:110px; object-fit:contain; }
  .v1-expert-four small { position:absolute; inset:auto 12px 12px; font-size:6px; }
  [data-node-id="1:3004"] { touch-action:none; }
  .v1-expert-reader { user-select:none; }
  .v1-expert-reader button { position:absolute; top:0; bottom:0; width:50%; background:none; cursor:pointer; }
  .v1-expert-reader button:first-of-type { left:0; }
  .v1-expert-reader button:last-of-type { right:0; }
  .v1-expert-reader button:focus-visible { outline-offset:-4px; }
  [data-node-id="1:3030"] a { color:inherit; }
  .v1-diary-actions { display:flex; flex-wrap:wrap; gap:8px; }
  .v1-diary-actions button, .v1-letters { min-height:34px; padding:6px 11px; border-radius:20px; background:#f5e7eb; color:#770523; font-size:12px; cursor:pointer; }
  .v1-letter-actions button.primary { background:#770523; color:#fff; }
  .v1-letters { position:absolute; top:145px; right:112px; }
  .v1-letter-actions { position:absolute; top:565px; left:24px; }
  [data-node-id="1:5168"] { top:610px; }
  [data-node-id="1:5185"] { bottom:158px; overflow:auto; scrollbar-width:none; }
  [data-node-id="1:5185"] > [data-node-id="1:5255"] { position:relative; inset:auto; }
  [data-node-id="1:5182"] [data-name="Shell/Input bar"] { height:52px; }
  [data-node-id="1:5278"] { bottom:100px; overflow:auto; scrollbar-width:none; }
  .v1-diary-week { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); justify-items:center; touch-action:pan-y; user-select:none; }
  .v1-diary-day { display:grid; justify-items:center; gap:4px; min-width:44px; padding:0; background:none; color:#240f1b; font-size:11px; cursor:pointer; }
  .v1-diary-day-number { display:grid; place-items:center; width:36px; height:36px; border-radius:50%; background:#fff; font-size:14px; }
  .v1-diary-day[aria-current="date"] .v1-diary-day-number { background:var(--cozie-brand); color:#fff; }
  .v1-diary-day:disabled { color:#aaa0a5; cursor:default; }
  .v1-diary-day:disabled .v1-diary-day-number { background:#f4f1f2; color:#c9c1c5; }
  .v1-diary-day-marker { width:5px; height:5px; border-radius:50%; }
  .v1-diary-day-marker[data-recorded] { background:#e76c86; }
  .v1-diary-photo { position:absolute; inset:9% 10% 25%; width:80%; height:66%; object-fit:cover; }
  .v1-diary-weather { font-size:12px; color:#755d68; }
  .v1-diary-entry { white-space:normal; overflow-wrap:anywhere; }
  .v1-diary-chat { width:100%; font-size:16px; line-height:1.45; }
  .v1-diary-chat strong { display:block; width:fit-content; margin:0 0 12px auto; padding:10px 14px; border-radius:18px; background:#fff; }
  [data-node-id="1:5512"]:has(.v1-diary-actions) { top:auto; bottom:95px; }
  .v1-batch-composer { top:auto; bottom:101px; }
  .v1-batch-strip { overflow-x:auto; scrollbar-width:none; }
  .v1-batch-strip[hidden] { display:none; }
  [data-node-id="1:3770"].v1-batch-strip { justify-content:safe end; min-height:50px; }
  .v1-batch-tile { flex:none; position:relative; display:grid; align-items:center; }
  .v1-batch-photo { width:44px; height:44px; object-fit:cover; border-radius:10px; flex:none; background:#f6e7c9; }
  .v1-batch-photo.draft { width:64px; height:64px; border-radius:14px; }
  .v1-batch-document { max-width:144px; flex:none; }
  .v1-batch-document p { max-width:96px; overflow:hidden; text-overflow:ellipsis; }
  .v1-batch-remove { position:absolute; right:4px; top:4px; width:16px; height:16px; border-radius:50%; background:#5b4951d9; color:#fff; font:14px/16px Arial,sans-serif; cursor:pointer; z-index:1; }
  .v1-batch-document:has(+ .v1-batch-remove) { width:130px; padding-right:24px; }
  .v1-batch-document:has(+ .v1-batch-remove) p { max-width:68px; }
  .v1-batch-mask { position:absolute; left:0; right:0; bottom:0; padding:3px; text-align:center; background:#fffdf3e8; font-size:10px; }
  .v1-batch-entry { border:0; background:none; resize:none; width:100%; font:inherit; font-size:16px; line-height:1.4; }
  .v1-batch-status { font-size:12px; color:#a43148; }
  .v1-batch-send { cursor:pointer; flex:none; }
  .v1-batch-send:disabled { opacity:.4; cursor:default; }
  .v1-batch-thread { bottom:153px; overflow-y:auto; scrollbar-width:none; }
  .v1-batch-card { display:block; }
  .v1-batch-header { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:14px 16px 10px; }
  .v1-batch-header h2 { font:500 16px/1.4 "Source Serif 4",Georgia,serif; }
  .v1-batch-header small, .v1-batch-record small { display:block; color:#9f969b; font-size:12px; line-height:1.4; }
  .v1-batch-line { display:flex; gap:10px; align-items:center; min-height:47px; padding:7px 16px; }
  .v1-batch-line.uncertain { background:#fceff1; align-items:flex-start; }
  .v1-batch-line.uncertain small { color:#a43148; }
  .v1-batch-check { appearance:none; width:20px; height:20px; flex:none; margin:2px 0 0; border:1px solid #a9949e; border-radius:6px; background:white; cursor:pointer; }
  .v1-batch-check:checked { border:0; background:var(--v1-batch-checked) center / 20px 20px no-repeat; }
  .v1-batch-record { flex:1; min-width:0; font-size:14px; line-height:1.4; }
  .v1-batch-record strong { font-weight:600; overflow-wrap:anywhere; }
  .v1-batch-source { background:#eeebed; color:#5b4951; padding:4px 9px; border-radius:20px; font-size:11px; white-space:nowrap; }
  .v1-batch-choices { display:flex; flex-wrap:wrap; gap:5px; margin-top:7px; font-size:13px; }
  .v1-batch-choices button { background:white; border-radius:100px; padding:4px 10px; cursor:pointer; }
  .v1-batch-choices button:first-child { background:#770523; color:white; }
  .v1-batch-choices .v1-batch-link { background:transparent; }
  .v1-batch-link, .v1-batch-more { color:#770523; font-size:12px; cursor:pointer; }
  .v1-batch-more { margin:4px 16px; min-height:26px; }
  .v1-batch-footer { display:flex; gap:8px; padding:6px 16px 14px; }
  .v1-batch-footer button { border-radius:30px; height:46px; cursor:pointer; padding:0 18px; font-weight:600; font-size:14px; }
  .v1-batch-footer .secondary { border:1px solid #e6dfe3; }
  .v1-batch-footer .primary { flex:1; background:#770523; color:#fff; }
  .v1-batch-footer .primary:disabled { opacity:.45; cursor:default; }
  .v1-batch-disclosure, .v1-batch-duplicate { color:#5b4951; font-size:13px; }
  .v1-batch-disclosure { padding:11px 16px 0; }
  .v1-batch-card > [data-name^="State/"] + [data-name^="State/"] { border-top:1px solid #f3e9ec; }
  .v1-panel select { display:block; padding:8px 12px; margin:6px 0 10px; border:1px solid #e6dadd; border-radius:13px; background:white; }
`;
v1Shadow.append(v1Ui);
const v1Canvas = document.createElement('div');
v1Canvas.className = 'v1-canvas';
v1Shadow.append(v1Canvas);

const v1MainState = {
  scene: '', health: [true, true, false], healthConnected: false, care: false, monitor: true,
  memory: true, notes: {}, forgotten: {}, batchDraft: null, batchReview: null,
};
let v1State = v1MainState;
let v1PackingState;
const v1StoredKeys = ['health','healthConnected','care','monitor','reportReady','memory','notes','forgotten',
  'mood','diaryNote','diaryEntries','firstBabyPhoto','welcomeSeen','deliveryTime','deliveryOff','fewerInsights','insightDay','reminders','conversation','workChecklist','postpartumWeight'];
try {
  const stored = JSON.parse(localStorage.getItem('cozie-v1-design') || '{}');
  for (const key of v1StoredKeys) if (stored[key] !== undefined) v1State[key] = stored[key];
} catch {}
let v1PumpSessionId = null;
const v1V3ProConversations = new Map();
let v1PumpPainContext = null;
let v1PendingPainTurn;
let v1GettingStartedEntry = false;
let v1DeviceGuideEntry = false;
const v1Save = () => {
  if (v1State === v1PackingState) return;
  if (v1V3ProConversations.has(v1PumpSessionId)) {
    v1V3ProConversations.set(v1PumpSessionId, v1State.conversation || []);
    return;
  }
  try {
    if (v1PumpSessionId) { localStorage.setItem('cozie-pump-chat:' + v1PumpSessionId,JSON.stringify(v1State.conversation || [])); return; }
    const stored = JSON.parse(localStorage.getItem('cozie-v1-design') || '{}');
    for (const key of v1StoredKeys) {
      if (v1PumpSessionId && key === 'conversation') continue;
      stored[key] = v1State[key];
    }
    localStorage.setItem('cozie-v1-design',JSON.stringify(stored));
    if (v1PumpSessionId) localStorage.setItem('cozie-pump-chat:' + v1PumpSessionId,JSON.stringify(v1State.conversation || []));
  } catch {}
};
const v1Go = (key) => {
  if (location.hash === '#v1/' + key) return v1Render();
  if (v1InSheet) {
    history.replaceState(null, '', '#v1/' + key);
    return v1Render();
  }
  location.hash = 'v1/' + key;
};
const v1Node = id => v1Canvas.querySelector('[data-node-id="1:' + id + '"]');
const v1Put = (id, value) => { const target = v1Node(id); if (target) target.textContent = value; };
function v1Clickable(node, label, callback) {
  if (!node) return;
  node.dataset.v1Action = '';
  if (node.tagName !== 'BUTTON') { node.setAttribute('role', 'button'); node.tabIndex = 0; }
  node.setAttribute('aria-label', label);
  node.onclick = event => { event.stopPropagation(); callback(event); };
  node.onkeydown = event => {
    if (node.tagName !== 'BUTTON' && ['Enter',' '].includes(event.key)) { event.preventDefault(); node.click(); }
  };
}
function v1Bind(id, label, callback, levels = 0) {
  let node = v1Node(id);
  while (levels-- && node) node = node.parentElement;
  v1Clickable(node, label, callback);
}
function v1Nav(label, key) {
  const open = () => {
    if (key.startsWith('legacy:')) return v1Legacy(key.slice(7));
    if (key === 'nudge' && v1State.scene === 'nudge') return;
    v1Go(key);
  };
  for (const node of v1Canvas.querySelectorAll('p,span')) {
    if (node.textContent.trim() !== label || node.children.length) continue;
    const tab = node.closest('[data-name="_Tab Bar Button"]');
    if (tab) {
      if (key) v1Clickable(tab,label,open);
      else {
        tab.classList.add('v1-disabled-tab');
        tab.setAttribute('role','button');
        tab.setAttribute('aria-label',label);
        tab.setAttribute('aria-disabled','true');
      }
      continue;
    }
    const shell = node.closest('[data-name^="Shell/Tab bar"]');
    if (!shell) continue;
    const hit = document.createElement('button');
    hit.type = 'button';
    const center = { Home:64.75,Device:132.25,Community:199.75,Me:267.25 }[label];
    hit.style.cssText = 'position:absolute;top:16px;width:64px;height:54px;left:' + (center - 32) + 'px';
    shell.append(hit);
    if (key) v1Clickable(hit,label,open);
    else {
      node.classList.add('v1-tab-label-disabled');
      hit.disabled = true;
      hit.setAttribute('aria-label',label);
    }
  }
}
function v1AddTabBar(container) {
  if (container.querySelector('[data-name="Tab Bar - iPhone"], [data-name^="Shell/Tab bar"]')) return;
  const template = document.createElement('template');
  template.innerHTML = v1Markup(figmaFrames[2587]);
  const bar = template.content.querySelector('[data-node-id="1:2623"]');
  container.append(bar);
}
function v1CozieTab(rabbit, selected) {
  rabbit.classList.add('v1-cozie-control');
  if (selected) rabbit.setAttribute('aria-current','page');
  const icon = v1Element('img',undefined,'v1-cozie-icon');
  icon.alt = '';
  icon.src = v1Asset('assets/v1/8e99f3c102981aa7022d742e.png');
  rabbit.append(icon);
}
function v1BindTabBar() {
  for (const [label, route] of [['Home','nudge'],['Device','legacy:device'],['Community'],['Me']]) v1Nav(label,route);
  const rabbit = v1Canvas.querySelector('[data-name="Search"],[data-name="Cozie AI entry (IP)"]');
  if (!rabbit) return;
  const ring = rabbit.querySelector('[data-name="IP active ring"] img');
  const selected = v1OnboardingScenes.has(v1State.scene) ||
    ring?.getAttribute('src') === v1Asset('assets/v1/968a8b5a24aa38e01f6798d0.svg');
  v1CozieTab(rabbit,selected);
  v1Clickable(rabbit,'Cozie AI',v1EnterCozie);
}
function v1Legacy(action = 'chat', text = '') {
  if (action === 'device') {
    window.dispatchEvent(new CustomEvent('cozie:v1-legacy',{ detail:{ action } }));
    return;
  }
  const returnTo = location.hash || '#v1/nudge';
  location.hash = 'legacy/' + action;
  setTimeout(() => window.dispatchEvent(new CustomEvent('cozie:v1-legacy', {detail: {action, text, returnTo}})), 80);
}
function v1Toast(text) {
  v1Canvas.querySelector('.v1-toast')?.remove();
  const toast = document.createElement('div');
  toast.className = 'v1-toast';
  toast.setAttribute('role','status');
  toast.textContent = text;
  v1Canvas.append(toast);
  setTimeout(() => toast.remove(), 2300);
}
function v1Dialog(title, body) {
  v1Canvas.querySelector('.v1-panel')?.remove();
  const overlay = document.createElement('div');
  overlay.className = 'v1-panel';
  overlay.innerHTML = '<section role="dialog" aria-modal="true" aria-labelledby="v1-dialog-title"><h2 id="v1-dialog-title"></h2><div class="content"></div><button type="button" class="close">Close</button></section>';
  overlay.querySelector('h2').textContent = title;
  overlay.querySelector('.content').append(body);
  overlay.querySelector('.close').onclick = () => overlay.remove();
  overlay.onclick = event => { if (event.target === overlay) overlay.remove(); };
  v1Canvas.append(overlay);
  (overlay.querySelector('input,textarea') || overlay.querySelector('button')).focus();
  return overlay;
}
function v1Buttons(entries) {
  const panel = document.createElement('div');
  for (const [label, fn, primary] of entries) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (primary) button.className = 'primary';
    button.onclick = fn;
    panel.append(button);
  }
  return panel;
}
function v1Edit(title, value, save, multiline = false) {
  const content = document.createElement('div');
  const input = document.createElement(multiline ? 'textarea' : 'input');
  input.value = value || '';
  input.setAttribute('aria-label',title);
  content.append(input, v1Buttons([['Save', () => {
    if (!input.value.trim()) return;
    content.closest('.v1-panel').remove();
    save(input.value.trim());
  }, true]]));
  v1Dialog(title, content);
}
let v1Response;
let v1StoppedResponse;
function v1ClearResponse() {
  clearTimeout(v1Response?.timer);
  v1Response = null;
  v1StoppedResponse = null;
}
function v1Generate({ scene = v1State === v1PackingState ? 'chat-motion' : 'chat', question, steps, text, done, stopped, index, pumpPain }) {
  if (v1Response) return;
  v1StoppedResponse = null;
  const response = { scene, question, steps, text, index, status:steps[0], partial:null, done, stopped, pumpPain };
  v1Response = response;
  v1Go(scene);
  const update = (after, callback) => {
    response.timer = setTimeout(() => { if (v1Response === response) callback(); },after);
  };
  const finish = () => {
    v1Response = null;
    done();
  };
  update(1080,() => {
    response.status = steps[1];
    v1Canvas.querySelectorAll('.v1-progress').forEach(node => { (node.querySelector('.v1-progress-label') || node).textContent = response.status; });
    update(1220,() => {
      const output = typeof text === 'function' ? text() : text;
      if (!output || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
      const line = v1Canvas.querySelector('.v1-progress');
      if (!line) return finish();
      line.classList.remove('v1-progress');
      line.removeAttribute('role');
      let cursor = 0;
      const write = () => {
        cursor += Math.max(5,Math.ceil(output.length / 22));
        response.partial = output.slice(0,cursor);
        line.textContent = response.partial;
        const conversation = line.closest('.v1-conversation');
        if (conversation) conversation.scrollTop = conversation.scrollHeight;
        if (cursor >= output.length) update(110,finish);
        else update(31,write);
      };
      write();
    });
  });
}
function v1StopResponse() {
  const response = v1Response;
  if (!response) return;
  v1ClearResponse();
  if (response.stopped) return response.stopped();
  v1StoppedResponse = response;
  v1Render();
}
function v1ResponseMarkup(response) {
  const pending = response === v1Response;
  const line = v1Element('p',pending ? response.partial ?? response.status : 'Response stopped.',
    pending && response.partial === null ? 'v1-progress' : '');
  if (pending && response.partial === null) {
    line.setAttribute('role','status');
    if (v1State === v1PackingState || response.pumpPain) {
      const dots = v1Element('span', undefined, 'v1-thinking-dots');
      dots.setAttribute('aria-hidden', 'true');
      dots.append(...Array.from({length:3}, () => v1Element('i')));
      line.replaceChildren(dots, v1Element('span', response.status, 'v1-progress-label'));
    }
  }
  const nodes = [line];
  if (!pending) nodes.push(v1ConversationButton('Retry',() => v1Generate(response),'v1-progress-retry'));
  return nodes;
}
function v1ResetChat() {
  v1ClearResponse();
  Object.assign(v1State, {
    question: '', questionSource: null, healthDraft: null, healthReturn: null,
    reportOnly: false, reportReturn: null, checkupFollowUp: null, historyReturn: null,
    batchDraft: null, batchReview: null, memoryFromAnswer: false, expertQuestion: '', expertScroll: 0, slide: null, diaryReply: null,
    conversation: [], chatDraft:'', chatFocus:null, referenceQuestion:null,
  });
  v1Save();
}
function v1NewChat() {
  if (v1State === v1PackingState) {
    v1StartPackingDemo();
    return;
  }
  v1ResetChat();
  v1Go('intro');
}
function v1EnterCozie() {
  if (v1OnboardingScenes.has(v1State.scene)) return;
  v1State.chatReturn = v1State.scene;
  v1ResetChat();
  if (v1State.walkthrough !== 'data' && v1MaybeWelcome('intro')) return;
  v1Go('intro');
}
function v1CloseFullscreenChat() {
  if (v1State.scene === 'chat-motion') {
    location.hash = v1MotionReturn;
    return;
  }
  const destination = v1State.chatReturn || 'nudge';
  v1State.chatReturn = null;
  v1Go(destination);
}
let v1MotionReturn = '#v1/nudge';
window.addEventListener('cozie-chat-motion-demo', () => {
  if (location.hash !== '#v1/chat-motion') v1MotionReturn = location.hash || '#v1/nudge';
  v1StartPackingDemo();
});
function v1StartPackingDemo() {
  v1ClearResponse();
  v1PackingState = { ...v1MainState, conversation:[], diaryReply:null, chatFocus:null,
    chatDraft:v1ConversationTopics.work.sample, typeSample:true, workChecklist:{checked:[]} };
  v1Go('chat-motion');
}

function v1ChatTopic(topbar, key) {
  if (!topbar || !['intro','chat','chat-motion'].includes(key)) return;
  const latest = v1State.conversation?.at(-1);
  const question = v1Response?.question || v1StoppedResponse?.question || latest?.question;
  const topic = question && (latest?.question === question ? latest : v1ConversationReply(question));
  const title = key === 'chat-motion' ? v1Scenes[key][2] : key === 'intro' ? 'New conversation' :
    (topic?.pumpPain ? '疼痛询问' : topic?.checklist ? 'Work Pumping Checklist' : v1ConversationTopics[topic?.topic]?.title) ||
    v1State.diaryReply?.[0] || question || 'New conversation';
  const heading = v1Element('h1', title, 'v1-chat-topic');
  heading.title = title;
  topbar.append(heading);
}

let v1HistoryPreview;
let v1OpenedHistoryScene;
let v1SelectedHistory = '';
try { v1SelectedHistory = localStorage.getItem('cozie-v1-selected-history') || ''; } catch {}
function v1OpenHistory() {
  v1HistoryPreview = v1Canvas.firstElementChild;
  v1MainState.historyReturn = v1State.scene;
  v1Go('sidebar');
}
function v1CloseHistory() {
  const destination = v1State.historyReturn || 'today';
  v1HistoryPreview = undefined;
  v1State.historyReturn = null;
  v1Go(destination);
}

function v1HistoryEntries() {
  const list = v1Element('div',undefined,'v1-history-entries');
  const entries = [5605,5607,5609,5611,5614,5616,5618].map((id,index) => {
    const title = v1Node(id);
    const date = v1Node(id + 1);
    const key = String(id);
    const row = v1Element('button',undefined,'v1-history-entry');
    row.type = 'button';
    row.append(v1Element('span',title.textContent),v1Element('time',date.textContent));
    if (key === (v1SelectedHistory || '5605')) row.setAttribute('aria-current','true');
    row.onclick = () => {
      v1SelectedHistory = key;
      try { localStorage.setItem('cozie-v1-selected-history',key); } catch {}
      v1HistoryPreview = undefined;
      v1State.historyReturn = null;
      const scene = ['personal','review','follow','points'][index % 4];
      v1OpenedHistoryScene = scene === 'follow' ? 'chat' : scene;
      v1Go(scene);
    };
    title.remove();
    date.remove();
    return {key,row,today:index < 4};
  });
  const selected = entries.find(entry => entry.key === v1SelectedHistory);
  if (selected && !selected.today) list.append(selected.row);
  for (const [today,label,id] of [[true,'Today',5603],[false,'Earlier',5613]]) {
    list.append(v1Element('p',label,'v1-history-date'));
    if (today && selected?.today) list.append(selected.row);
    list.append(...entries.filter(entry => entry.today === today && entry !== selected).map(entry => entry.row));
    v1Node(id).remove();
  }
  v1Node(5604).remove();
  v1Canvas.firstElementChild.append(list);
}
function v1Chat() {
  v1Node(2593).remove();
  v1Node(2615).remove();
  const content = v1Node(2590);
  const mark = content.firstElementChild.cloneNode(true);
  content.className = 'v1-conversation';
  content.setAttribute('role','region');
  content.setAttribute('aria-label','Conversation');
  content.tabIndex = 0;
  v1Put(2592, v1PumpSessionId === 'device-selection-check'
    ? 'Please turn on your device first. Then return to device selection and refresh Nearby Devices to search again.'
    : 'How can I help?');
  if (v1State.diaryReply) {
    const [title,reply] = v1State.diaryReply;
    const turn = v1Element('div',undefined,'v1-diary-chat');
    turn.append(v1Element('strong',title),v1Element('p',reply));
    v1Node(2592).replaceWith(turn);
  }
  const turns = v1State.conversation || [];
  const response = v1Response ?? v1StoppedResponse;
  if ((turns.length || response) && !v1State.diaryReply) content.replaceChildren();
  const asked = new Set(turns.map(turn => v1QuestionKey(turn.question)));
  turns.forEach((turn,index) => {
    const article = v1Element('article',undefined,'v1-turn');
    const assistant = mark.cloneNode(true);
    assistant.removeAttribute('data-node-id');
    assistant.querySelectorAll('[data-node-id]').forEach(node => node.removeAttribute('data-node-id'));
    article.append(v1Element('p',turn.question,'v1-user-bubble'),assistant);
    if (turn.pumpPain) {
      article.classList.add('v1-pump-pain-turn');
      article.append(...(response?.index === index ? v1ResponseMarkup(response) : v1PumpPainMarkup(turn.pumpPain, index, assistant)));
      content.append(article);
      return;
    }
    const topic = v1ConversationTopics[turn.topic];
    const active = turn.followUp && (!turn.followUp.submitted || turn.followUp.edit);
    if (turn.followUp) {
      if (active) article.append(v1Element('p',topic.intro));
      article.append(v1FollowUpCard(turn.followUp,index));
    }
    if (v1Response) article.querySelectorAll('form, .v1-guide-summary').forEach(node => { node.inert = true; });
    if (response?.index === index) {
      article.append(...v1ResponseMarkup(response));
    } else if (!active) {
      const reply = turn.followUp ? topic.complete(turn.followUp.answers) : turn.reply;
      article.append(v1Element('p',reply));
      if (turn.checklist) article.append(v1Checklist());
      if (index === turns.length - 1) {
        const suggestions = topic?.suggestions || [];
        const available = suggestions.filter(question => !asked.has(v1QuestionKey(question))).slice(0,3);
        if (available.length && (!turn.checklist || v1State !== v1PackingState)) article.append(v1SuggestedQuestions(available));
      }
    }
    content.append(article);
  });
  if (response && response.index === undefined) {
    const article = v1Element('article',undefined,'v1-turn');
    if (response.pumpPain) article.classList.add('v1-pump-pain-turn','v1-pump-pain-sending');
    const assistant = mark.cloneNode(true);
    assistant.removeAttribute('data-node-id');
    assistant.querySelectorAll('[data-node-id]').forEach(node => node.removeAttribute('data-node-id'));
    article.append(v1Element('p',response.question,'v1-user-bubble'),assistant,...v1ResponseMarkup(response));
    content.append(article);
  }
  if (turns.length || response) content.scrollTop = content.scrollHeight;
}

const v1ConversationTopics = {
  work: {
    sample:'Help me plan a workday pumping schedule', title:'Workday pumping',
    intro:'I can help you fit this around your workday. Two details will help me tailor the plan.',
    questions:[
      { title:'When do you go back to work?', options:['Within 2 weeks','In about a month','I’m already back'] },
      { title:'Which places could you use at work?', multiple:true, options:['Private room','Car','Another space'] },
    ],
    complete:([timing = [],locations = []]) => {
      const start = timing[0] === 'I’m already back' ? 'Start with your next workday.' : timing.length ? 'Try a practice run before you return.' : 'Start with a practice run when you have time.';
      const place = locations.length ? 'Check access, privacy, and travel time for each place you selected.' : 'Check what quiet, private space you can book.';
      return start + ' ' + place + ' Put a reminder on your calendar for the breaks you can reliably take.';
    },
    suggestions:['What should I pack for pumping at work?','How can I protect breaks on my calendar?'],
  },
  bedtime: {
    sample:'Help me plan a bedtime routine', title:'Bedtime routine',
    intro:'Let’s make the evening easier to repeat. Tell me what you want to simplify.',
    questions:[
      { title:'What would help most?', options:['Fewer steps','More consistency','An easier handoff'] },
      { title:'Who usually helps at bedtime?', multiple:true, options:['Me','Partner','Another caregiver'] },
    ],
    complete:([goal = [],people = []]) => {
      const steps = goal[0] === 'Fewer steps' ? 'Choose two familiar steps you can repeat, like dimming the lights and reading a short book.' : 'Write down a short sequence you can repeat each evening.';
      const handoff = people.length > 1 ? 'Share it with everyone who helps and agree who takes each step.' : 'Keep it somewhere easy to see when the evening gets busy.';
      return steps + ' ' + handoff;
    },
    suggestions:['Can you make that a two-step bedtime routine?','How can we hand off bedtime?'],
  },
};

function v1QuestionKey(question) {
  return question.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}

function v1ConversationReply(value) {
  if (/pump.*at night|夜里.*泵奶|夜间.*泵奶/i.test(value)) {
    return { reply:'What are you trying to work around at night: a missed feed, a shift at work, or a change to your usual routine?' };
  }
  if (/pack|bring|清单|带什么/i.test(value) && /pump|work|泵奶|上班/i.test(value)) {
    return { topic:'work', checklist:true, reply:'Here’s a short list to pack the night before work.' };
  }
  if (/protect.*break|calendar.*break|breaks.*calendar|安排.*休息/i.test(value)) {
    return { topic:'work', reply:'Block breaks around the meetings you can’t move. Add travel and setup time, plus a backup window if the day runs late.' };
  }
  if (/two.step.*bedtime|两步.*睡前/i.test(value)) {
    return { topic:'bedtime', reply:'Dim the lights, then read one short book. Keep the same order whenever you can.' };
  }
  if (/hand.off.*bedtime|bedtime.*hand.off|交接.*睡前/i.test(value)) {
    return { topic:'bedtime', reply:'Leave a short note with what’s done and what comes next. Agree ahead of time who takes over if plans change.' };
  }
  if (/bedtime routine|evening routine|睡前流程|睡前安排/i.test(value)) return v1NewFollowUp('bedtime');
  if (/pump(?:ing)?.*(schedule|workday|at work|back to work)|(?:schedule|workday|back to work|return to work).*pump|返岗|上班.*泵奶|泵奶.*上班/i.test(value)) return v1NewFollowUp('work');
  return null;
}

function v1NewFollowUp(topic) {
  const { title, questions } = v1ConversationTopics[topic];
  return { topic, followUp:{ title, questions, answers:[], step:0, submitted:false } };
}

function v1AddConversationTurn(question, reply) {
  (v1State.conversation ??= []).push({ question, ...reply });
  v1Save();
  v1State.chatFocus = 'composer';
  v1Go(v1State === v1PackingState ? 'chat-motion' : 'chat');
}

function v1ConversationButton(label, onClick, className) {
  const button = v1Element('button',label,className);
  button.type = 'button';
  button.onclick = onClick;
  return button;
}

const v1PumpPainPrompt = 'What should I do if using a breast pump hurts?';
const v1PumpPainIntro = 'Pumping should not hurt. If you feel pain, let’s work together to find the cause and help you feel more comfortable：';
const v1PumpPainAdvice = 'Based on the information you provided, the pain may be caused by an unsuitable speed setting. Try adjusting the speed to find a level that feels comfortable for you：';
const v1PumpPainPlaybackPace = 1.5;
let v1PumpPainPlayback = 0;
let v1PumpPainAutoSend;

function v1StopPumpPainPlayback() {
  v1PumpPainPlayback++;
  v1Canvas.querySelector('.v1-pump-pain-playback-target')?.classList.remove('v1-pump-pain-playback-target');
}

async function v1PlayPumpPain(flow, index, playback) {
  const turn = `.v1-turn:has(.v1-pump-pain-card[data-followup="${index}"])`;
  const speed = flow.startSpeed === 2 ? 1 : 2;
  const stages = [
    ['input[value="NO"]', 900],
    ['.v1-guide-actions .primary', 650],
    ['input[value="A：Nipple tip"]', 1600],
    ['input[value="A single brief episode of pain"]', 1400],
    ['input[value="Just right"]', 1400],
    [`.v1-pump-pain-speeds button:nth-child(${speed})`, 1700],
    ['.v1-pump-pain-options button:first-child', 1500],
  ];
  const isPlaying = () => playback === v1PumpPainPlayback && v1PumpPainContext?.id === flow.id &&
    v1State.conversation?.[index]?.pumpPain === flow && v1State.scene === 'chat';
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  for (const [selector, pause] of stages) {
    while (isPlaying() && v1Response?.index === index) await wait(100);
    await wait(pause * v1PumpPainPlaybackPace);
    if (!isPlaying()) return;
    const control = v1Canvas.querySelector(`${turn} ${selector}`);
    if (!control || control.disabled) return;
    const target = control.closest('label') || control;
    target.scrollIntoView({block:'nearest'});
    target.classList.add('v1-pump-pain-playback-target');
    await wait(300 * v1PumpPainPlaybackPace);
    target.classList.remove('v1-pump-pain-playback-target');
    if (!isPlaying() || !control.isConnected) return;
    control.click();
  }
}

function v1PumpPainLevel(levels) {
  return levels[0] === levels[1] ? String(levels[0]) : levels.join(' / ');
}

function v1PumpPainMarkup(flow, index, mark) {
  const active = v1PumpPainContext?.id === flow.id && !flow.confirmed;
  const refresh = (focus = 'heading') => {
    v1Save();
    v1State.chatFocus = {index, focus};
    v1Render();
  };
  const headingId = 'v1-pump-pain-' + index;
  const card = v1Element('section',undefined,'v1-guide-card v1-pump-pain-card');
  card.dataset.followup = index;
  card.setAttribute('aria-labelledby', headingId);
  const heading = v1Element('h2');
  heading.id = headingId;
  heading.tabIndex = -1;
  heading.dataset.focus = 'heading';
  card.append(heading);
  const questions = [
    ['Do you feel any rubbing or friction?', ['NO','Yes']],
    ['Where do you feel the pain?', ['A：Nipple tip','B：Base of the nipple','C：Areola']],
    ['Select the option that best describes your pain.', ['A single brief episode of pain','Continuous pain','Repeated brief episodes of pain']],
    [`Your suction is currently set to level ${v1PumpPainLevel(flow.levels)}. Does it feel comfortable?`, ['Too high','Just right','Too low']],
  ];
  if (flow.step < questions.length) {
    const [question, options] = questions[flow.step];
    heading.textContent = question;
    if (flow.step === 1) {
      const image = v1Element('img',undefined,'v1-pump-pain-location');
      image.src = v1Asset('assets/v1/pump-pain-location.png');
      image.alt = 'Diagram showing the nipple tip, base of the nipple, and areola';
      image.width = 247;
      image.height = 184;
      card.append(image);
    }
    const group = v1Element('fieldset',undefined,'v1-guide-options');
    group.setAttribute('aria-labelledby', headingId);
    const advance = answer => {
      flow.answers[flow.step++] = answer;
      if (flow.step === questions.length) {
        v1Save();
        return v1Generate({
          index, pumpPain:true, steps:['Thinking…','Reviewing your answers and pump settings…'],
          text:v1PumpPainAdvice, done:() => refresh(), stopped:() => refresh(),
        });
      }
      refresh();
    };
    for (const value of options) {
      const label = v1Element('label',undefined,'v1-guide-option');
      const radio = v1Element('input');
      radio.type = 'radio';
      radio.name = headingId;
      radio.value = value;
      radio.disabled = !active;
      radio.checked = value === flow.answers[flow.step];
      radio.onchange = () => {
        if (flow.step > 0) return advance(value);
        flow.answers[0] = value;
        next.disabled = false;
        v1Save();
      };
      label.append(radio,v1Element('span',value));
      group.append(label);
    }
    card.append(group);
    const next = v1ConversationButton('Next',() => advance(flow.answers[0]),'primary');
    if (flow.step === 0 && active) {
      next.disabled = !flow.answers[0];
      const actions = v1Element('div',undefined,'v1-guide-actions');
      actions.append(v1ConversationButton('Skip',() => advance(null)),next);
      card.append(actions);
    }
    return [v1Element('p',v1PumpPainIntro),card];
  }
  heading.textContent = 'Speed';
  card.classList.add('v1-pump-pain-speed');
  const speeds = v1Element('div',undefined,'v1-pump-pain-speeds');
  const selected = flow.speed ?? flow.startSpeed;
  for (const speed of [1,2,3,4,5]) {
    const button = v1ConversationButton(String(speed),() => {
      flow.speed = speed;
      flow.declined = false;
      refresh('feedback');
    });
    button.setAttribute('aria-pressed', String(speed === selected));
    button.disabled = !active || speed === selected;
    speeds.append(button);
  }
  card.append(speeds);
  const nodes = [v1Element('p',v1PumpPainAdvice),card];
  if (!flow.speed) return nodes;
  const feedback = v1Element('section',undefined,'v1-pump-pain-reply');
  const question = v1Element('p','You have turn down the speed , Feel better now？');
  question.tabIndex = -1;
  question.dataset.focus = 'feedback';
  feedback.dataset.followup = index;
  const options = v1Element('div',undefined,'v1-pump-pain-options');
  for (const yes of [true,false]) {
    const button = v1ConversationButton(yes ? 'Yes' : 'No',() => {
      if (!yes) { flow.declined = true; return refresh('feedback'); }
      v1PendingPainTurn = flow;
      window.parent.postMessage({type:'cozie-pump-pain-confirm', id:flow.id, speed:flow.speed}, location.protocol === 'file:' ? '*' : location.origin);
    });
    button.disabled = !active;
    button.setAttribute('aria-pressed',String(yes ? Boolean(flow.confirmed) : Boolean(flow.declined)));
    const radio = v1Element('span',undefined,'v1-pump-pain-radio');
    radio.setAttribute('aria-hidden','true');
    button.append(radio);
    options.append(button);
  }
  feedback.append(mark.cloneNode(true),question,options);
  nodes.push(feedback);
  if (flow.confirmed) {
    const reply = v1Element('div',undefined,'v1-pump-pain-reply');
    reply.append(mark.cloneNode(true), v1Element('p',`Your comfortable settings are suction level ${v1PumpPainLevel(flow.levels)} and speed level ${flow.speed}. I’ve saved them for you to use next time.`));
    nodes.push(reply);
  }
  return nodes;
}

function v1FollowUpCard(card,index) {
  const refresh = (focus = 'heading') => {
    v1Save();
    v1State.chatFocus = { index, focus };
    v1Render();
  };
  if (card.submitted && !card.edit) {
    const summary = v1Element('section',undefined,'v1-guide-card v1-guide-summary');
    const text = v1Element('div');
    const values = card.answers.map(selected => selected.join(', ')).filter(Boolean).join(' · ') || 'Skipped';
    const label = v1Element('p',values);
    label.title = values;
    text.append(v1Element('small',card.title),label);
    const edit = v1ConversationButton('Edit',() => {
      card.edit = { step:0, answers:card.answers.map(selected => [...selected]) };
      refresh();
    });
    edit.dataset.focus = 'edit';
    edit.setAttribute('aria-label','Edit ' + card.title + ' answers');
    summary.append(text,edit);
    summary.dataset.followup = index;
    return summary;
  }
  const draft = card.edit || card;
  const { step, answers } = draft;
  const { title, options, multiple } = card.questions[step];
  const section = v1Element('form',undefined,'v1-guide-card');
  section.dataset.followup = index;
  const heading = v1Element('h2',title);
  heading.id = 'v1-followup-' + index;
  heading.tabIndex = -1;
  heading.dataset.focus = 'heading';
  const group = v1Element('fieldset',undefined,'v1-guide-options');
  group.dataset.mode = multiple ? 'multiple' : 'single';
  group.setAttribute('aria-labelledby',heading.id);
  const selected = () => Array.from(group.querySelectorAll('input:checked'),input => input.value);
  for (const value of options.slice(0,3)) {
    const option = v1Element('label',undefined,'v1-guide-option');
    const input = v1Element('input');
    input.type = multiple ? 'checkbox' : 'radio';
    input.name = heading.id;
    input.value = value;
    input.checked = answers[step]?.includes(value) || false;
    option.append(input);
    if (multiple) {
      const check = v1Element('span','✓');
      check.setAttribute('aria-hidden','true');
      check.hidden = !input.checked;
      input.onchange = () => { check.hidden = !input.checked; };
      option.append(check);
    }
    option.append(v1Element('span',value));
    group.append(option);
  }
  const last = step + 1 === card.questions.length;
  const commit = values => {
    answers[step] = values;
    if (!last) { draft.step++; refresh(); return; }
    card.answers = answers;
    card.submitted = true;
    delete card.edit;
    v1Save();
    v1Generate({
      index, steps:['Thinking…','Putting your plan together…'],
      text:v1ConversationTopics[v1State.conversation[index].topic].complete(answers),
      done:() => refresh('edit'),
    });
  };
  const next = v1Element('button',last ? 'Done' : 'Next','primary');
  next.type = 'submit';
  next.disabled = selected().length === 0;
  group.onchange = () => {
    answers[step] = selected();
    next.disabled = answers[step].length === 0;
    v1Save();
  };
  section.onsubmit = event => {
    event.preventDefault();
    if (selected().length) commit(selected());
  };
  const actions = v1Element('div',undefined,'v1-guide-actions');
  if (card.edit) actions.append(v1ConversationButton('Cancel',() => { delete card.edit; refresh('edit'); }));
  actions.append(v1ConversationButton('Skip',() => commit([])),next);
  section.append(v1Element('small',(step + 1) + ' / ' + card.questions.length),heading,group,actions);
  return section;
}

function v1SuggestedQuestions(questions) {
  const section = v1Element('section',undefined,'v1-guide-card v1-suggested');
  section.setAttribute('aria-label','Suggested questions');
  questions.forEach(question => {
    const button = v1ConversationButton(question,() => v1Draft(question));
    const badge = v1Element('span',undefined,'v1-suggested-icon');
    const icon = v1Element('img');
    icon.src = v1Asset('assets/new-chat.svg');
    icon.alt = '';
    badge.append(icon);
    button.prepend(badge);
    section.append(button);
  });
  return section;
}

const v1ChecklistItems = ['Pump and clean parts','Milk storage containers','Cooler and ice packs','Power adapter or charger'];
function v1Checklist() {
  const checklist = v1State.workChecklist ??= { checked:[] };
  const card = v1Element('section',undefined,'v1-guide-card v1-checklist');
  card.setAttribute('aria-label','Pack for pumping at work');
  const title = v1Element('h2','Pack for pumping at work');
  const count = v1Element('small');
  const updateCount = () => { count.textContent = checklist.checked.length + ' of ' + v1ChecklistItems.length + ' ready'; };
  updateCount();
  card.append(title,count);
  const syncPlan = action => {
    if (v1State === v1PackingState) return true;
    const detail = { action, items:v1ChecklistItems, checked:checklist.checked };
    dispatchEvent(new CustomEvent('cozie:v1-legacy',{ detail }));
    return detail.saved;
  };
  for (const [index,item] of v1ChecklistItems.entries()) {
    const row = v1Element('label',undefined,'v1-checklist-row');
    const check = v1Element('input');
    check.type = 'checkbox';
    check.checked = checklist.checked.includes(index);
    check.onchange = () => {
      const previous = checklist.checked;
      checklist.checked = check.checked ? [...previous,index] : previous.filter(value => value !== index);
      if (checklist.saved && !syncPlan('save-work-checklist')) {
        checklist.checked = previous;
        check.checked = !check.checked;
        return v1Toast('Couldn’t update your plan. Try again.');
      }
      v1Save();
      updateCount();
    };
    row.append(check,v1Element('span',item));
    card.append(row);
  }
  const actions = v1Element('div',undefined,'v1-guide-actions');
  const save = v1ConversationButton(checklist.saved ? 'View saved plan' : 'Save to my plan',() => {
    if (checklist.saved) {
      if (v1State !== v1PackingState) return v1Legacy('work-checklist');
      const list = v1Element('ul');
      for (const index of checklist.checked) list.append(v1Element('li', v1ChecklistItems[index]));
      return v1Dialog('AI Lactation Plan', list);
    }
    if (!syncPlan('save-work-checklist')) return v1Toast('Couldn’t save your plan. Try again.');
    checklist.saved = true;
    v1Save();
    save.textContent = 'View saved plan';
    v1Toast('Saved to your lactation plan.');
  },'primary');
  const reminder = v1ConversationButton(checklist.reminder ? 'Reminder set · Sun 8 PM' : 'Remind me · Sun 8 PM',() => {
    if (checklist.reminder) return;
    const due = new Date();
    due.setDate(due.getDate() + (7 - due.getDay()) % 7);
    due.setHours(20,0,0,0);
    if (due <= new Date()) due.setDate(due.getDate() + 7);
    checklist.reminder = due.getTime();
    v1Save();
    reminder.textContent = 'Reminder set · Sun 8 PM';
    reminder.disabled = true;
    v1Toast('Reminder set for Sunday at 8 PM.');
  });
  reminder.disabled = Boolean(checklist.reminder);
  actions.append(save,reminder);
  card.append(actions);
  return card;
}
function v1Draft(text) {
  const value = text.trim();
  if (!value || v1Response) return;
  if (v1PumpPainContext && (v1QuestionKey(value) === v1QuestionKey(v1PumpPainPrompt) ||
      (/\bnipples?\b/i.test(value) && /\b(?:pain(?:ful)?|hurts?|hurting|sore(?:ness)?)\b/i.test(value)))) {
    const {id, speed, levels} = v1PumpPainContext;
    const flow = {id, levels, startSpeed:speed, step:0, answers:[]};
    const auto = v1PumpPainAutoSend;
    v1PumpPainAutoSend = undefined;
    return v1Generate({
      question:value, pumpPain:true, steps:['Thinking…','Preparing a few follow-up questions…'], text:v1PumpPainIntro,
      done:() => {
        if (auto) v1State.chatDraft = auto.draft;
        v1AddConversationTurn(value,{pumpPain:flow});
        if (auto?.playback === v1PumpPainPlayback) {
          v1PlayPumpPain(flow,v1State.conversation.length - 1,auto.playback);
        }
      },
    });
  }
  const generate = (done, text, lookup) => v1Generate({
    question:value, text, done,
    steps:['Thinking…',lookup ? 'Checking ' + lookup + '…' : 'Preparing your reply…'],
  });
  if (v1State === v1PackingState) {
    const reply = v1ConversationReply(value) || {reply:'Ask about planning a workday pumping schedule or what to pack.'};
    const text = reply.followUp ? v1ConversationTopics[reply.topic].intro : reply.reply;
    return generate(() => v1AddConversationTurn(value,reply),text);
  }
  for (const [pattern, key] of [
    [/checkup|health report/i,'report'],[/apple health/i,'health'],
    [/baby monitor/i,'monitor'],[/care log/i,'care'],
  ]) {
    if (pattern.test(value)) return v1Ask(value,key);
  }
  const reference = /milk.*(out|store)|储奶/i.test(value) ? 'quote' :
    /pumping at work.*first week|返岗第一周/.test(value.toLowerCase()) ? 'points' : null;
  if (reference) {
    return generate(() => { v1State.referenceQuestion = value; v1Go(reference); },
      v1ReferenceIntros[reference],'trusted health resources');
  }
  const reply = v1ConversationReply(value);
  if (reply) {
    const text = reply.followUp ? v1ConversationTopics[reply.topic].intro : reply.reply;
    return generate(() => v1AddConversationTurn(value,reply),text);
  }
  if (/growth spurt|cluster feed|getting enough (?:breast )?milk|enough milk|feed.*every hour|猛长期|密集喂养|频繁吃奶|奶[量水]够不够|吃饱|吃奶够不够/i.test(value)) {
    return generate(() => {
      v1State.expertQuestion = value;
      v1State.expertScroll = 0;
      v1Go('experts');
    },v1ExpertIntro,'trusted health resources');
  }
  if (/sleep|slept|woke|wake|夜醒|睡眠/i.test(value)) return v1Ask(value);
  const fallback = 'I can help with care records, connected devices, checkup reports, or planning a daily routine. What would you like to focus on?';
  return generate(() => v1AddConversationTurn(value,{ reply:fallback }),fallback);
}
function v1TypeSample(input, sample, {update, active, done, characterDelay = 32}) {
  let startedAt;
  let frame;
  const finish = () => {
    cancelAnimationFrame(frame);
    input.value = sample;
    update();
    done();
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finish();
    return;
  }
  input.value = '';
  update();
  const type = now => {
    if (!input.isConnected || !active()) return;
    startedAt ??= now + 180;
    const length = Math.min(sample.length, Math.max(0, 1 + Math.floor((now - startedAt) / characterDelay)));
    if (length === sample.length) return finish();
    if (length !== input.value.length) {
      input.value = sample.slice(0,length);
      update();
    }
    frame = requestAnimationFrame(type);
  };
  frame = requestAnimationFrame(type);
  return finish;
}

function v1Composer() {
  const bar = v1Canvas.querySelector('[data-name="Shell/Input bar"]');
  if (!bar || v1State.scene === 'sidebar') return;
  const label = [...bar.querySelectorAll('p')].find(node => node.textContent.trim() === 'Chat with Cozie');
  if (!label) return;
  label.hidden = true;
  const isPacking = v1State === v1PackingState;
  const input = document.createElement(isPacking ? 'textarea' : 'input');
  if (isPacking) input.rows = 1;
  input.className = 'v1-composer-entry';
  input.placeholder = 'Chat with Cozie';
  input.setAttribute('aria-label',input.placeholder);
  bar.append(input);
  const icons = [...bar.children].filter(child => child.querySelector('img'));
  if (!isPacking) {
    v1Clickable(icons[0], 'Add attachment', () => v1PickBatch(input.value));
    v1Clickable(icons.at(-1), 'Voice input', () => {
      if (!v1OnboardingScenes.has(v1State.scene)) return v1Legacy('voice');
      v1Dialog('Voice input',v1Buttons([['Use sample question',() => v1Ask(v1SleepQuestion),true]]));
    });
  }
  const inChat = ['chat','chat-motion'].includes(v1State.scene);
  let finishTyping;
  const submit = () => {
    finishTyping?.();
    if (!input.value.trim()) return;
    const value = input.value;
    v1State.chatDraft = '';
    v1Draft(value);
  };
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.isComposing && !(isPacking && event.shiftKey)) {
      event.preventDefault();
      submit();
    }
  };
  if (v1Response) {
    input.disabled = true;
    for (const icon of icons) icon.hidden = true;
    const stop = v1ConversationButton(undefined,v1StopResponse,'v1-send v1-stop');
    stop.setAttribute('aria-label','Stop generating');
    bar.append(stop);
    return;
  }
  const send = v1ConversationButton('↑',submit,'v1-send');
  send.setAttribute('aria-label','Send message');
  bar.append(send);
  if (inChat) input.value = v1State.chatDraft || '';
  const update = () => {
    if (isPacking) {
      input.style.height = '20px';
      const height = Math.max(20, Math.min(40, input.scrollHeight));
      input.style.height = height + 'px';
      bar.closest('.v1-packing-chat').style.setProperty('--composer-extra', (height - 20) + 'px');
    }
    if (inChat) v1State.chatDraft = input.value;
    send.hidden = !input.value.trim();
    if (icons.at(-1)) icons.at(-1).hidden = isPacking || !send.hidden;
    const suggestions = v1Canvas.querySelector('.v1-suggested');
    if (suggestions) suggestions.hidden = Boolean(input.value);
  };
  input.oninput = update;
  if (isPacking && v1State.typeSample) {
    v1State.typeSample = false;
    finishTyping = v1TypeSample(input,input.value,{
      update, active:() => location.hash === '#v1/chat-motion',
      done:() => { finishTyping = undefined; },
    });
    input.addEventListener('focus', () => finishTyping?.(), {once:true});
  }
  update();
  if (!inChat) return;
  const focus = v1State.chatFocus;
  v1State.chatFocus = null;
  if (focus === 'composer') input.focus();
  else if (focus) v1Canvas.querySelector(`[data-followup="${focus.index}"] [data-focus="${focus.focus}"]`)?.focus();
}
function v1OpenFile(onFiles, multiple = false, accept = 'image/*,.pdf', capture = false) {
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = accept;
  picker.multiple = multiple;
  if (capture) picker.setAttribute('capture','environment');
  picker.onchange = () => { if (picker.files.length) onFiles([...picker.files]); };
  picker.click();
}
const v1DiaryToday = '2025-11-20';
const v1DiaryStart = '2025-10-11';
const v1DiaryMoods = ['🥱 Tired','🥰 Full of love','😟 A bit worried'];
const v1DiaryStories = {
  '2025-11-17': ['She settled against your shoulder.','Settled in your arms','Mike remembered how quiet the room became.'],
  '2025-11-18': ['She reached for your finger.','A tiny handhold','Mike wrote that she held on for a little while.'],
  '2025-11-19': ['She stayed asleep a little longer.','A peaceful nap','Mike wrote that she relaxed when you hummed.'],
  [v1DiaryToday]: ['She smiled back at you.','Her first smile back','Mike wrote that she smiled again when you leaned closer.'],
};
const v1MoodReplies = [
  'I hear you. It sounds like you’ve been carrying a lot today. What would give you a little room to rest?',
  'I’m glad there was a moment you wanted to keep. What made you feel especially close to Bonnie today?',
  'I’m here with you. What’s been on your mind most today?',
];
const v1DayKey = date => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
function v1CareRecords() {
  try { return JSON.parse(localStorage.getItem('cozie-prototype-v1') || '{}').records?.filter(record => !record.deleted) || []; }
  catch { return []; }
}
function v1DiaryDialog() {
  const body = v1Element('div');
  const prefs = v1State.reminders ??= {};
  const label = v1Element('label','In-app Cozie reminders ');
  const toggle = v1Element('input');
  toggle.type = 'checkbox';
  toggle.checked = prefs.enabled !== false;
  toggle.onchange = () => {
    prefs.enabled = toggle.checked;
    if (!toggle.checked) prefs.pending = null;
    v1Save();
  };
  label.append(toggle);
  body.append(label,v1Element('p','Up to two reminders a day. Quiet hours are 10 PM–7 AM.'));
  v1Dialog('Settings',body);
}
function v1OpenDiary(from = v1State.scene) {
  v1State.diaryReturn = from;
  v1State.diaryDate = v1DiaryToday;
  v1Go('diary');
}
function v1MaybeWelcome(resume) {
  if (v1State.welcomeSeen || !(v1State.care || v1State.healthConnected || v1State.reportReady)) return false;
  v1State.welcomeSeen = true;
  v1State.letterResume = resume;
  v1Save();
  v1Go('letter');
  return true;
}
function v1OpenMood(index) {
  v1State.diaryDate = v1DiaryToday;
  const entries = v1State.diaryEntries ??= {};
  entries[v1DiaryToday] = { ...entries[v1DiaryToday], mood:index };
  v1Save();
  v1State.diaryReply = [v1DiaryMoods[index],v1MoodReplies[index]];
  v1Go('chat');
}
function v1DiaryPhoto(captionId, photo, save) {
  const frame = v1Node(captionId).parentElement;
  if (photo) {
    const img = v1Element('img',undefined,'v1-diary-photo');
    img.src = photo;
    img.alt = 'Bonnie’s diary photo';
    frame.append(img);
  }
  v1Clickable(frame,photo ? 'Replace diary photo' : 'Add diary photo',() => v1OpenFile(async ([file]) => {
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1,512 / Math.max(bitmap.width,bitmap.height));
      const canvas = v1Element('canvas');
      canvas.width = Math.max(1,Math.round(bitmap.width * scale));
      canvas.height = Math.max(1,Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      save(canvas.toDataURL('image/jpeg',.8));
      v1Save();
      v1Render();
    } catch { v1Toast('This photo couldn’t be opened.'); }
  },false,'image/*'));
}
function v1DiaryWeek(date, entries, pick) {
  const strip = v1Node(5279);
  const format = new Intl.DateTimeFormat('en',{month:'long',day:'numeric',timeZone:'UTC'});
  const dayAt = offset => new Date(Date.parse(date) + offset * 86400000);
  const shift = offset => {
    const key = dayAt(offset).toISOString().slice(0,10);
    if (key >= v1DiaryStart && key <= v1DiaryToday) pick(key);
  };
  strip.classList.add('v1-diary-week');
  strip.setAttribute('aria-label','Diary dates');
  strip.replaceChildren();
  for (let offset = -3; offset <= 3; offset++) {
    const day = dayAt(offset);
    const key = day.toISOString().slice(0,10);
    const button = v1Element('button',undefined,'v1-diary-day');
    button.type = 'button';
    button.disabled = key < v1DiaryStart || key > v1DiaryToday;
    button.setAttribute('aria-label','Read ' + format.format(day));
    if (offset === 0) button.setAttribute('aria-current','date');
    const marker = v1Element('span',undefined,'v1-diary-day-marker');
    if (!button.disabled && (v1DiaryStories[key] || entries[key])) marker.dataset.recorded = '';
    button.append(v1Element('span','SMTWTFS'[day.getUTCDay()]),
      v1Element('span',String(day.getUTCDate()),'v1-diary-day-number'),marker);
    button.onclick = () => { if (offset) shift(offset); };
    strip.append(button);
  }
  let start;
  let swiped = false;
  strip.onpointerdown = event => {
    if (event.button !== 0) return;
    start = {id:event.pointerId,x:event.clientX,y:event.clientY};
    swiped = false;
  };
  strip.onpointercancel = () => { start = null; };
  strip.onpointerup = event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) < 28 || Math.abs(dx) <= Math.abs(dy)) return;
    swiped = true;
    shift(dx > 0 ? -1 : 1);
  };
  strip.addEventListener('click',event => {
    if (!swiped || !event.detail) return;
    swiped = false;
    event.stopPropagation();
  },true);
  strip.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    shift(event.key === 'ArrowLeft' ? -1 : 1);
    v1Node(5279).querySelector('[aria-current="date"]')?.focus({preventScroll:true});
  };
}
function v1RenderDiaryPage() {
  const date = v1State.diaryDate || v1DiaryToday;
  const entries = v1State.diaryEntries ??= {};
  const entry = entries[date] || (date === v1DiaryToday ? { mood:v1State.mood, note:v1State.diaryNote } : {});
  const story = v1DiaryStories[date];
  const dateFormat = new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'});
  const display = dateFormat.format(new Date(date + 'T00:00:00Z'));
  const day = 41 + Math.round((Date.parse(date) - Date.parse(v1DiaryToday)) / 86400000);
  const pick = key => { v1State.diaryDate = key; v1Render(); };
  const edit = () => v1Edit('Write today’s feeling',entry.note,value => {
    entries[date] = { ...entry,note:value };
    v1Save();
    v1Render();
  },true);
  v1Bind(5272,'Back',() => v1Go(v1State.diaryReturn || 'today'));
  v1Bind(5274,'Open diary calendar',() => {
    const input = v1Element('input');
    input.type = 'date';
    input.max = v1DiaryToday;
    input.min = v1DiaryStart;
    input.value = date;
    input.setAttribute('aria-label','Diary date');
    const body = v1Element('div');
    body.append(input,v1Buttons([['Open day',() => { if (input.value && input.checkValidity()) pick(input.value); },true]]));
    v1Dialog('Choose a diary date',body);
  });
  v1DiaryWeek(date,entries,pick);
  v1Put(5317,'Day ' + day + ' with Bonnie');
  const title = v1Node(5317);
  title.parentElement.append(v1Element('span',story ? display + ' · Partly cloudy' : display,'v1-diary-weather'));
  v1Node(5323).parentElement.hidden = entry.mood == null;
  v1Node(5325).parentElement.hidden = true;
  if (entry.mood != null) v1Put(5323,v1DiaryMoods[entry.mood]);
  v1Put(5327,entry.note ? '“' + entry.note + '”' : 'A little space for whatever you want to remember.');
  v1Node(5327).classList.add('v1-diary-entry');
  v1Node(5331).hidden = !entry.note;
  v1Put(5331,'— written by you');
  v1Put(5344,story?.[1] || 'A moment to keep');
  v1DiaryPhoto(5344,entry.photo,photo => { entries[date] = { ...entry,photo }; });
  v1Put(5346,story ? 'A first ✨' : 'BONNIE');
  v1Put(5347,story?.[0] || 'No moments recorded for this day.');
  v1Put(5350,'🌱 Growing');
  v1Put(5352,'🌙 Resting');
  for (const id of [5350,5352]) v1Node(id).parentElement.hidden = !story;
  if (story) {
    const moments = v1Element('div');
    moments.style.cssText = 'font:italic 12px/1.45 "Source Serif 4",Georgia,serif;color:#5b4951';
    moments.append(v1Element('p','Care log · You helped her settle.'),v1Element('p',story[2]));
    v1Node(5347).after(moments);
    const skill = v1Node(5352).parentElement.cloneNode(false);
    skill.append(v1Element('p','✨ New skill',v1Node(5352).className));
    v1Node(5352).parentElement.after(skill);
  }
  v1Put(5355,'You made room for these little moments. Make a little room to rest, too. — Cozie');
  v1Bind(5332,'Add a line',edit);
  v1Bind(5358,'Write today’s feeling',edit,1);
  v1Put(5360,'Share with Mike');
  v1Bind(5360,'Share with Mike',() => {
    const share = ['Day ' + day + ' with Bonnie',entry.note,story?.[0]].filter(Boolean).join('\n\n');
    const body = v1Element('div');
    const copy = v1Element('textarea',share);
    copy.readOnly = true;
    copy.setAttribute('aria-label','Diary text to share with Mike');
    const actions = [['Copy',async () => {
      try { await navigator.clipboard.writeText(share); v1Toast('Diary entry copied.'); }
      catch { copy.select(); v1Toast('Diary text selected.'); }
    },true]];
    if (navigator.share) actions.unshift(['Share',async () => {
      try { await navigator.share({title:'Day ' + day + ' with Bonnie',text:share}); }
      catch (error) { if (error.name !== 'AbortError') v1Toast('You can copy the story to share it.'); }
    }]);
    body.append(copy,v1Buttons(actions));
    v1Dialog('Share with Mike',body);
  },1);
  if (v1State.deliveryTime) v1Put(5362,v1State.deliveryTime + ' daily · Change');
  if (v1State.deliveryOff) v1Put(5364,'Turn on');
  v1Bind(5362,'Change diary reminder time',() => v1Edit('Daily reminder time',v1State.deliveryTime || '8:00 PM',value => {
    v1State.deliveryTime = value; v1Save(); v1Render();
  }));
  v1Bind(5364,'Toggle diary reminder',() => { v1State.deliveryOff = !v1State.deliveryOff; v1Save(); v1Render(); });
}
const v1ReminderTypes = {
  feeding: ['9 feeds since 7 AM','Feeds are closer together today. Want to see what to watch for?',
    'Bonnie’s feeds have been closer together today. Feed frequency is one piece of the picture. I’ve pulled together what to watch for.'],
  plan: ['Evening pump · 9:00 PM','Your planned session is coming up. Want a quick check-in?',
    'Your evening pump is on the plan for 9:00 PM. Take a moment to check whether that timing still works for you.'],
  pack: ['Pack for pumping at work','Your packing reminder is due. Want to open your checklist?',
    'Here’s a short list to pack the night before work.'],
  device: ['Baby Monitor · connection interrupted','The latest device update didn’t come through. Want to check what’s available?',
    'The Baby Monitor missed its latest update. Check the monitor connection in Device before relying on new readings.'],
};
let v1ActiveReminder;
let v1ReminderTimer;
let v1ActiveReminderDemo = false;
function v1NextReminder(surface) {
  const prefs = v1State.reminders ??= {};
  if (prefs.enabled === false) return;
  const now = new Date();
  const minutes = now.getHours()*60 + now.getMinutes();
  if (minutes >= 22*60 || minutes < 7*60 || v1ActiveReminder) return;
  const day = v1DayKey(now);
  if (prefs.day !== day) {
    prefs.day = day;
    prefs.shown = [];
    prefs.pending = null;
  }
  if (prefs.pending || prefs.shown.length >= 2) return;
  const records = v1CareRecords().filter(record => record.type === 'Feeding');
  const current = records.filter(record => v1DayKey(new Date(record.updated)) === day).length;
  const previous = records.filter(record => record.updated < new Date(day + 'T00:00:00').getTime() &&
    record.updated > now.getTime() - 7*86400000);
  const activeDays = new Set(previous.map(record => v1DayKey(new Date(record.updated)))).size;
  const increased = activeDays >= 2 && current >= Math.ceil(previous.length / activeDays * 1.5);
  const candidates = [];
  const checklist = v1State.workChecklist;
  if (checklist?.reminder && !checklist.reminderDelivered && checklist.reminder <= +now) candidates.push('pack');
  if (minutes >= 20*60+30 && minutes <= 21*60) candidates.push('plan');
  if (surface === 'device' && (v1State.deviceAlert || !records.length)) candidates.push('device');
  if (increased || (surface === 'nudge' && !records.length)) candidates.push('feeding');
  const type = candidates.find(key => {
    if (prefs.shown.includes(key)) return false;
    const status = prefs.dismissals?.[key];
    return !status || status.count < 3 || now.getTime() - status.time >= 3*86400000;
  });
  if (!type) return;
  prefs.shown.push(type);
  if (type === 'pack') checklist.reminderDelivered = true;
  v1ActiveReminder = {type,count:increased ? current : null};
  v1Save();
  clearTimeout(v1ReminderTimer);
  v1ReminderTimer = setTimeout(() => v1FinishReminder('later'),8000);
}
function v1FinishReminder(action) {
  const prefs = v1State.reminders ??= {};
  const type = v1ActiveReminder?.type || prefs.pending;
  if (!type) return;
  clearTimeout(v1ReminderTimer);
  v1ActiveReminder = null;
  prefs.pending = action === 'later' && !v1ActiveReminderDemo ? type : null;
  prefs.dismissals ??= {};
  if (action === 'dismiss') {
    prefs.dismissals[type] = {count:(prefs.dismissals[type]?.count || 0)+1,time:Date.now()};
  } else if (action === 'open' || action === 'later') {
    delete prefs.dismissals[type];
  }
  v1ActiveReminderDemo = false;
  v1Save();
  if (action === 'open') {
    v1ResetChat();
    if (type === 'pack') return v1Draft('What should I pack for pumping at work?');
    const [title,,reply] = v1ReminderTypes[type];
    v1State.diaryReply = [title,reply];
    v1Go('chat');
  } else if (v1State.scene === 'nudge' && !v1Host.hidden) {
    v1Render();
  } else {
    v1RenderLegacyReminder();
  }
}
function v1NudgeActions() {
  const actions = v1Buttons([
    ['Check in 30 sec',() => v1FinishReminder('open'),true],
    ['Later',() => v1FinishReminder('later')],
  ]);
  actions.className = 'v1-diary-actions';
  return actions;
}
function v1RenderNudge() {
  if (v1State.walkthrough === 'data') {
    if (v1Node(5512)) v1Node(5512).hidden = true;
    const tail = v1Node(5521);
    if (tail) { tail.hidden = true; if (tail.nextElementSibling) tail.nextElementSibling.hidden = true; }
    return;
  }
  v1NextReminder('nudge');
  const prefs = v1State.reminders ??= {};
  const card = v1Node(5512);
  const tail = v1Node(5521);
  const dot = tail.nextElementSibling;
  card.hidden = !v1ActiveReminder;
  tail.hidden = !v1ActiveReminder;
  if (dot) dot.hidden = !v1ActiveReminder && !prefs.pending;
  if (prefs.pending) v1Clickable(v1Node(62),'Cozie AI',() => v1FinishReminder('open'));
  if (!v1ActiveReminder) return;
  const [title,description] = v1ReminderTypes[v1ActiveReminder.type];
  v1Put(5519,v1ActiveReminder.count ? v1ActiveReminder.count + ' feeds logged today' : title);
  v1Put(5520,description);
  card.append(v1NudgeActions());
  v1Bind(5517,'Dismiss notification',() => v1FinishReminder('dismiss'));
}
function v1RenderLegacyReminder() {
  const app = document.querySelector('#app');
  const host = app?.querySelector('.host-content');
  const rabbit = app?.querySelector('.cozie-tab');
  if (!host || !rabbit) return;
  app.querySelector('.legacy-cozie-note')?.remove();
  v1NextReminder(host.dataset.page);
  const prefs = v1State.reminders ??= {};
  rabbit.classList.toggle('legacy-cozie-pending',Boolean(prefs.pending || v1ActiveReminder));
  rabbit.onclick = prefs.pending ? event => { event.preventDefault(); v1FinishReminder('open'); } : null;
  if (!v1ActiveReminder || host.closest('[inert]')) return;
  const [title,description] = v1ReminderTypes[v1ActiveReminder.type];
  const note = v1Element('aside',undefined,'legacy-cozie-note');
  const close = v1Element('button','×');
  close.type = 'button';
  close.setAttribute('aria-label','Dismiss notification');
  close.onclick = () => v1FinishReminder('dismiss');
  const actions = document.createElement('div');
  for (const [text,action] of [['Check in 30 sec','open'],['Later','later']]) {
    const actionButton = v1Element('button',text);
    actionButton.type = 'button';
    actionButton.onclick = () => v1FinishReminder(action);
    actions.append(actionButton);
  }
  note.append(close,v1Element('h2',v1ActiveReminder.count ? v1ActiveReminder.count + ' feeds logged today' : title),
    v1Element('p',description),actions);
  rabbit.closest('.split-tabbar').before(note);
}
window.addEventListener('cozie:host-rendered',v1RenderLegacyReminder);
window.addEventListener('cozie:device-alert',event => {
  v1State.deviceAlert = Boolean(event.detail?.active);
  if (v1Host.hidden) v1RenderLegacyReminder();
});
function v1BriefInsight(ids) {
  const day = v1DayKey(new Date());
  const card = v1Node(ids[0])?.closest('[data-name*="Insight"]');
  if (!card) return;
  const records = v1CareRecords().filter(record => record.type === 'Pumping');
  const today = records.filter(record => v1DayKey(new Date(record.updated)) === day).length;
  const previous = records.filter(record => record.updated < new Date(day + 'T00:00:00').getTime() &&
    record.updated > Date.now() - 7*86400000);
  const days = new Set(previous.map(record => v1DayKey(new Date(record.updated)))).size;
  if (Date.now() < Number(v1State.fewerInsights) || v1State.insightDay === day || (records.length && (!days || today < previous.length / days * 1.5))) {
    card.hidden = true;
    return;
  }
  if (records.length) v1Put(5197,'You logged ' + today + ' pumping sessions today, more than your recent daily average.');
  v1Bind(ids[0],'Why?',() => {
    const evidence = records.length ? today + ' sessions today compared with ' +
      (previous.length/days).toFixed(1) + ' sessions per logged day over the previous week.' :
      'Sample Care log · 6 sessions yesterday, about 3 hours apart. That’s a steadier pattern than earlier in the week.';
    let details = card.querySelector('[data-insight-evidence]');
    if (details) { details.remove(); return; }
    details = v1Element('p',evidence);
    details.dataset.insightEvidence = '';
    details.style.cssText = 'font-size:12px;line-height:1.4;color:#5b4951';
    v1Node(5197).after(details);
  },1);
  v1Bind(ids[1],'Fewer like this',() => {
    v1State.fewerInsights = Date.now() + 3*86400000;
    v1Save();
    v1Render();
  },1);
  v1Bind(ids[2],'Dismiss insight',() => { v1State.insightDay = day; v1Save(); v1Render(); });
}
function v1Diary(scene) {
  if (scene === 'letter') {
    v1Put(5161,'Clare & Bonnie');
    v1Put(5160,'41 days together');
    v1Put(5166,'I’ll remember these moments for you. — Cozie');
    v1DiaryPhoto(5158,v1State.firstBabyPhoto,photo => { v1State.firstBabyPhoto = photo; });
    const connected = ['care','health','report'].filter(v1SourceConnected);
    v1Put(5167,connected.map(key => v1DataSources[key].title).join(' · '));
    if (connected.length) v1Bind(5167,'View connected sources',() => v1Ask(v1DataSources[connected[0]].prompt,connected[0]));
    const actions = v1Buttons([
      ['Open our diary',() => v1Go('today'),true],
      ['Read later',() => v1Go(v1State.letterResume || 'sidebar')],
    ]);
    actions.className = 'v1-diary-actions v1-letter-actions';
    v1Canvas.firstElementChild.append(actions);
    v1Bind(5175,'Pumping at work',() => v1Draft(v1ConversationTopics.work.sample),1);
    v1Bind(5180,'Should I pump at night?',() => v1Draft('Should I pump at night?'),1);
  }
  if (scene === 'today' || scene === 'sidebar') {
    const ids = scene === 'today' ? [5200,5202,5195,5223,5225,5227,5230,5232] : [5561,5563,5556,5584,5586,5588,5591,5593];
    if (scene === 'today') {
      v1Node(5185).append(v1Node(5255));
      v1BriefInsight(ids);
    }
    v1Put(scene === 'today' ? 5211 : 5572,'A little more rest');
    v1Put(scene === 'today' ? 5216 : 5577,'She slept a little longer last night. When she stirred, you hummed her back to sleep.');
    const story = v1Node(scene === 'today' ? 5216 : 5577);
    if (story) {
      const credit = v1Element('p','written by Cozie, for you to keep');
      credit.style.cssText = 'font:italic 11px "Source Serif 4",Georgia,serif;color:#755d68';
      story.after(credit);
    }
    v1Put(scene === 'today' ? 5220 : 5581,'How’s your heart today?');
    ids.slice(3,6).forEach((id,index) => {
      v1Put(id,v1DiaryMoods[index]);
      v1Bind(id,v1DiaryMoods[index],() => v1OpenMood(index),1);
    });
    v1Put(ids[6],'✎ Add a line of my own');
    v1Bind(ids[6],'Add a line of my own',() => v1Edit('Add a line of my own',v1State.diaryEntries?.[v1DiaryToday]?.note || v1State.diaryNote,value => {
      const entries = v1State.diaryEntries ??= {};
      entries[v1DiaryToday] = { ...entries[v1DiaryToday],note:value };
      v1Save();
      v1OpenDiary('today');
    },true),1);
    v1Bind(ids[7],'Today’s story',() => v1OpenDiary(),1);
    v1Bind(5262,'Pumping at work',() => v1Draft(v1ConversationTopics.work.sample),1);
    v1Bind(5267,'Should I pump at night?',() => v1Draft('Should I pump at night?'),1);
    v1Bind(5627,'My Diary',() => v1OpenDiary('sidebar'));
    v1Bind(5623,'Settings',v1DiaryDialog);
    if (scene === 'sidebar' && v1State.welcomeSeen) {
      const letters = v1Element('button','Letters','v1-letters');
      letters.type = 'button';
      letters.onclick = () => { v1State.letterResume = 'sidebar'; v1Go('letter'); };
      v1Canvas.firstElementChild.append(letters);
    }
    v1Bind(5620,'New Chat',v1NewChat);
    if (scene === 'sidebar') v1HistoryEntries();
  }
  if (scene === 'diary') v1RenderDiaryPage();
  if (scene === 'nudge') {
    v1RenderNudge();
    v1Bind(5484,'View all check-ins',() => v1Legacy('calendar'));
  }
}
const v1BatchFormats = ['PDF','DOC','DOCX','TXT','CSV','XLS','XLSX','PPT','PPTX'];
const v1BatchAccept = 'image/*,' + v1BatchFormats.map(format => '.' + format.toLowerCase()).join(',');
const v1BatchIntent = /\b(log|record|care|daycare|feed|feeding|bottle|diaper|nap|sleep|pumping|notebook)\b|照护|批量识别|喂养|喂奶|尿布|睡眠|记录|托育/i;
const v1BatchSampleText = 'Log these for today — grandma’s notebook and the daycare sheet';
const v1BatchSamples = [
  { name:'Grandma’s notebook 1', image:true, art:0, sample:0 },
  { name:'Grandma’s notebook 2', image:true, art:1, sample:1 },
  { name:'Grandma’s notebook 3', image:true, art:2, sample:2 },
  { name:'Daycare_1120', ext:'PDF', sample:3 },
];
const v1BatchExamples = [
  [['Feeding','Bottle · 3 oz','6:10 AM']],
  [['Sleep','Nap · 1h 15m','9:05 AM']],
  [['Feeding','Breastfeed · 15 min','',['3:20 PM','8:20 PM']]],
  [['Diaper','Wet','10:30 AM'],['Diaper','Dirty','11:20 AM']],
];

function v1BatchNew(sample = false, text = '') {
  const now = new Date();
  const date = sample ? '2025-11-20' : new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0,10);
  return { date, text:sample ? v1BatchSampleText : text, files:sample ? v1BatchSamples.map(file => ({ ...file, status:'ready' })) : [] };
}
function v1PickBatch(text) {
  v1OpenFile(files => {
    const draft = v1BatchNew(false,text);
    v1State.batchDraft = draft;
    v1BatchAdd(draft,files);
    v1Go('batch');
  },true,v1BatchAccept);
}
function v1BatchFile(file) {
  const ext = file.name.includes('.') ? file.name.split('.').pop().toUpperCase() : '';
  const image = file.type.startsWith('image/') || /^(AVIF|GIF|HEIC|HEIF|JPEG|JPG|PNG|SVG|WEBP)$/.test(ext);
  if (!image && !v1BatchFormats.includes(ext)) return null;
  return { name:file.name, ext, image, tooLarge:file.size > 20 * 1024 * 1024, file, status:'uploading' };
}
function v1BatchAdd(draft, files) {
  let message = '';
  for (const file of files) {
    const attachment = v1BatchFile(file);
    if (!attachment) { message = 'This file format isn’t supported.'; continue; }
    if (draft.files.length >= 10) { message = 'You can add up to 10 attachments.'; break; }
    draft.files.push(attachment);
    setTimeout(() => {
      if (!draft.files.includes(attachment)) return;
      attachment.status = attachment.tooLarge ? 'failed' : 'ready';
      if (v1State.batchDraft === draft && v1State.scene === 'batch') v1BatchRenderDraft(draft);
    },450);
  }
  draft.notice = message;
}
function v1BatchTemplate(frame, node) {
  const template = document.createElement('template');
  template.innerHTML = v1Markup(figmaFrames[frame]);
  return template.content.querySelector('[data-node-id="1:' + node + '"]');
}
function v1BatchButton(label, run, style, ariaLabel) {
  const button = v1Element('button',label,style);
  button.type = 'button';
  if (ariaLabel) button.setAttribute('aria-label',ariaLabel);
  button.onclick = run;
  return button;
}
function v1BatchSource(files, attachment) {
  return attachment.image ? 'Photo ' + (files.filter(file => file.image).indexOf(attachment) + 1) : attachment.ext;
}
function v1BatchTile(attachment, draft = false) {
  if (attachment.image && attachment.sample !== undefined) {
    const frame = draft ? 3715 : 3766;
    const ids = draft ? [3726,3734,3742] : [3771,3775,3779];
    const photo = v1BatchTemplate(frame,ids[attachment.art ?? 2]);
    photo.setAttribute('aria-label',attachment.name);
    photo.setAttribute('role','img');
    return photo;
  }
  if (attachment.image) {
    const picture = v1Element('img',undefined,draft ? 'v1-batch-photo draft' : 'v1-batch-photo');
    picture.alt = attachment.name;
    attachment.preview ??= URL.createObjectURL(attachment.file);
    picture.src = attachment.preview;
    return picture;
  }
  const tile = v1BatchTemplate(draft ? 3715 : 3766,draft ? 3749 : 3783);
  const [name, type] = tile.querySelectorAll('p');
  name.textContent = attachment.name;
  name.title = attachment.name;
  type.textContent = attachment.sample !== undefined && draft ? 'PDF · 2 pages' : attachment.ext;
  tile.classList.add('v1-batch-document');
  return tile;
}
function v1BatchRenderDraft(draft) {
  const list = v1Node(3724);
  const send = v1Canvas.querySelector('.v1-batch-send');
  const status = v1Canvas.querySelector('.v1-batch-status');
  if (!list || !send || !status) return;
  const scroll = list.scrollLeft;
  list.replaceChildren(...draft.files.map((file,index) => {
    const tile = v1Element('div',undefined,'v1-batch-tile');
    const remove = v1BatchButton('×',() => {
      draft.files.splice(index,1);
      if (file.preview) URL.revokeObjectURL(file.preview);
      draft.notice = '';
      v1BatchRenderDraft(draft);
    },'v1-batch-remove','Remove ' + file.name);
    tile.append(v1BatchTile(file,true), remove);
    if (file.status !== 'ready') tile.append(v1Element('small',file.status === 'failed' ? 'Over 20 MB' : 'Uploading…','v1-batch-mask'));
    return tile;
  }));
  list.hidden = !draft.files.length;
  list.scrollLeft = scroll;
  v1Put(3761,'  ' + draft.files.length + ' files · up to 10');
  send.disabled = !draft.files.length || draft.files.some(file => file.status !== 'ready');
  status.textContent = draft.notice || (draft.files.some(file => file.status === 'failed') ? 'Remove files over 20 MB to send.' : '');
  status.hidden = !status.textContent;
}
function v1BatchCompose(draft) {
  v1Node(3723).classList.add('v1-batch-composer');
  v1Node(3724).classList.add('v1-batch-strip');
  const entry = v1Element('textarea',undefined,'v1-batch-entry');
  entry.value = draft.text;
  entry.rows = 2;
  entry.placeholder = 'Chat with Cozie';
  entry.setAttribute('aria-label','Message');
  entry.oninput = () => { draft.text = entry.value; };
  v1Node(3757).replaceWith(entry);
  const status = v1Element('p',undefined,'v1-batch-status');
  status.setAttribute('role','status');
  v1Node(3758).after(status);
  v1Bind(3759,'Add files',() => v1OpenFile(files => {
    v1BatchAdd(draft,files);
    v1BatchRenderDraft(draft);
  },true,v1BatchAccept));
  const send = v1BatchButton('',() => {
    const care = draft.files.some(file => file.sample !== undefined) || v1BatchIntent.test([draft.text,...draft.files.map(file => file.name)].join(' '));
    v1State.batchReview = { ...draft, rows:[], failures:[], care, expanded:false };
    v1State.batchDraft = null;
    if (!care) return v1Go('review');
    v1GenerateBatch(v1State.batchReview,draft);
  },'v1-batch-send','Send attachments');
  const sendIcon = v1Node(3763);
  sendIcon.replaceWith(send);
  send.append(sendIcon);
  v1BatchRenderDraft(draft);
}
function v1GenerateBatch(review, draft) {
  v1Generate({
    scene:'review', steps:['Reading attachments…','Organizing care records…'],
    done:() => { v1BatchRecognize(review); v1Render(); },
    stopped:() => {
      if (draft) {
        v1State.batchDraft = draft;
        v1State.batchReview = null;
        v1Go('batch');
        return;
      }
      v1Render();
    },
  });
}
function v1BatchRecognize(review, files = review.files) {
  review.care = true;
  for (const file of files) {
    const source = v1BatchSource(review.files,file);
    if (file.unreadable || file.file?.size === 0 || /(?:blurry|unreadable|模糊|无法识别)/i.test(file.name)) {
      review.failures.push({ file, source });
      continue;
    }
    const photoIndex = review.files.filter(item => item.image).indexOf(file);
    const sample = file.sample ?? (file.image ? Math.min(photoIndex,2) : 3);
    const examples = v1BatchExamples[sample];
    const offset = file.sample === undefined ? (file.image ? Math.max(0,photoIndex - 2) : review.files.filter(item => !item.image).indexOf(file)) : 0;
    for (const [type,value,at,candidates] of examples) {
      const adjust = time => offset ? v1BatchDisplayTime((v1BatchTime(time) + offset * 5) % 1440) : time;
      review.rows.push({ type, value, at:at && adjust(at), candidates:candidates?.map(adjust), source, selected:true,
        display: sample === 1 && !offset ? '9:05 – 10:20 AM' : '', file });
    }
  }
}
function v1BatchTime(time) {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  const [,hours,minutes,period] = match;
  if (+minutes > 59 || (period ? +hours < 1 || +hours > 12 : +hours > 23)) return null;
  return (period ? +hours % 12 + (period.toUpperCase() === 'PM' ? 12 : 0) : +hours) * 60 + +minutes;
}
function v1BatchDisplayTime(minutes) {
  const hours = Math.floor(minutes / 60);
  return (hours % 12 || 12) + ':' + String(minutes % 60).padStart(2,'0') + (hours < 12 ? ' AM' : ' PM');
}
function v1BatchEdit(review, row, failure) {
  const form = v1Element('form');
  const field = (label, control) => {
    const wrapper = v1Element('label',label);
    control.required = true;
    wrapper.append(control);
    form.append(wrapper);
    return control;
  };
  const type = field('Record type',v1Element('select'));
  for (const category of ['Feeding','Sleep','Diaper','Pumping','Growth','Supplements','Note']) {
    type.append(v1Element('option',category));
  }
  type.value = row?.type || 'Feeding';
  const value = field('Details',v1Element('input'));
  value.value = row?.value || '';
  const time = field('Time',v1Element('input'));
  time.type = 'time';
  if (row?.at) {
    const minutes = v1BatchTime(row.at);
    time.value = [Math.floor(minutes / 60),minutes % 60].map(n => String(n).padStart(2,'0')).join(':');
  }
  const done = v1Element('button','Save changes','primary');
  done.type = 'submit';
  form.append(done);
  form.onsubmit = event => {
    event.preventDefault();
    if (!value.value.trim()) { value.focus(); return; }
    const updated = { type:type.value, value:value.value.trim(), at:v1BatchDisplayTime(v1BatchTime(time.value)), display:'', selected:true };
    if (row) Object.assign(row,updated);
    else {
      review.rows.push({ ...updated, source:failure.source + ' · Manual', file:failure.file });
      review.failures.splice(review.failures.indexOf(failure),1);
    }
    form.closest('.v1-panel').remove();
    v1BatchRenderReview(review);
  };
  v1Dialog(row ? 'Edit record' : 'Enter a record',form);
}
function v1BatchSave(review) {
  const reviewed = review.rows.filter(row => !row.saved);
  const records = reviewed.filter(row => row.selected);
  if (!records.length || records.some(row => !row.at)) return;
  const batchId = crypto.randomUUID();
  const detail = { action:'save-batch', batchId, date:review.date, records, walkthrough:review.walkthrough };
  dispatchEvent(new CustomEvent('cozie:v1-legacy',{ detail }));
  if (!detail.result) return v1Toast('Couldn’t save records. Try again.');
  (review.results ??= []).push({ ...detail.result, batchId, reviewed });
  for (const row of reviewed) row.saved = true;
  v1BatchRenderReview(review);
}
function v1BatchResult(card, review, result) {
  const { saved, skipped, batchId, reviewed } = result;
  if (saved.length) {
    const block = v1BatchTemplate(3854,3857);
    const counts = new Map();
    for (const row of saved) {
      const type = row.type === 'Sleep' ? 'Nap' : row.type;
      counts.set(type,(counts.get(type) || 0) + 1);
    }
    block.querySelector('[data-node-id="1:3863"]').textContent = saved.length + (saved.length === 1 ? ' record saved to Care log' : ' records saved to Care log');
    block.querySelector('[data-node-id="1:3864"]').textContent = ['Feeding','Diaper','Nap',...counts.keys()].filter((key,index,all) => counts.has(key) && all.indexOf(key) === index).map(key => key + ' ' + counts.get(key)).join(' · ');
    v1Clickable(block.querySelector('[data-node-id="1:3866"]'),'View in calendar',() => v1Legacy('calendar',review.date));
    v1Clickable(block.querySelector('[data-node-id="1:3868"]'),'Undo',() => {
      const detail = { action:'undo-batch', batchId };
      dispatchEvent(new CustomEvent('cozie:v1-legacy',{ detail }));
      if (!detail.undone) return v1Toast('Couldn’t undo the save. Try again.');
      for (const row of reviewed) row.saved = false;
      review.results.splice(review.results.indexOf(result),1);
      v1BatchRenderReview(review);
      v1Toast('Save undone.');
    });
    card.append(block);
  }
  if (skipped.length) {
    const block = v1BatchTemplate(3854,3870);
    const heading = block.querySelector('[data-node-id="1:3871"]');
    heading.textContent = skipped.length + (skipped.length === 1 ? ' duplicate skipped' : ' duplicates skipped');
    block.querySelector('[data-node-id="1:3872"]').replaceWith(...skipped.map(row =>
      v1Element('p',row.type + ' ' + row.at + ' was already logged by ' + row.by + '.','v1-batch-duplicate')));
    card.append(block);
  }
}
function v1BatchRenderRow(review,row) {
  const uncertain = !row.at;
  const line = v1Element('div',undefined,'v1-batch-line' + (uncertain ? ' uncertain' : ''));
  const check = v1Element('input',undefined,'v1-batch-check');
  check.type = 'checkbox';
  const checked = v1BatchTemplate(3766,3801).querySelector('img');
  check.style.setProperty('--v1-batch-checked','url("' + checked.getAttribute('src') + '")');
  check.checked = row.selected;
  check.setAttribute('aria-label','Select ' + row.value + ' from ' + row.source);
  check.onchange = () => { row.selected = check.checked; v1BatchRenderReview(review); };
  const main = v1Element('div',undefined,'v1-batch-record');
  const title = row.type === 'Diaper' ? 'Diaper · ' + row.value : row.value;
  main.append(v1Element('strong',title));
  main.append(v1Element('small',uncertain ? 'Time unclear in ' + row.source + ' — which one?' : row.display || row.at));
  if (uncertain) {
    const choices = v1Element('div',undefined,'v1-batch-choices');
    for (const time of row.candidates) {
      choices.append(v1BatchButton(time,() => { row.at = time; row.selected = true; v1BatchRenderReview(review); }));
    }
    choices.append(v1BatchButton('Edit',() => v1BatchEdit(review,row), 'v1-batch-link','Edit time for ' + row.value));
    main.append(choices);
  }
  line.append(check,main,v1Element('span',row.source,'v1-batch-source'));
  return line;
}
function v1BatchRetake(review,failure) {
  v1OpenFile(([item]) => {
    const file = v1BatchFile(item);
    if (!file || file.tooLarge || file.image !== failure.file.image) return v1Toast('Choose a supported replacement under 20 MB.');
    if (failure.file.preview) URL.revokeObjectURL(failure.file.preview);
    review.files[review.files.indexOf(failure.file)] = file;
    review.failures.splice(review.failures.indexOf(failure),1);
    v1BatchRecognize(review,[file]);
    if (v1State.scene === 'review') v1BatchRenderReview(review);
  },false,failure.file.image ? 'image/*' : v1BatchAccept,failure.file.image);
}
function v1BatchFailures(card,review) {
  for (const failure of review.failures) {
    const block = v1BatchTemplate(3854,3873);
    block.querySelector('[data-node-id="1:3875"]').replaceWith(v1BatchTile(failure.file));
    block.querySelector('[data-node-id="1:3880"]').textContent = 'Couldn’t read ' + failure.source;
    block.querySelector('[data-node-id="1:3881"]').textContent = failure.file.image ? 'Retake the photo or type it in.' : 'Choose another file or type it in.';
    if (!failure.file.image) block.querySelector('[data-node-id="1:3884"]').textContent = 'Choose another file';
    v1Clickable(block.querySelector('[data-node-id="1:3883"]'),failure.file.image ? 'Retake' : 'Choose another file',() => v1BatchRetake(review,failure));
    v1Clickable(block.querySelector('[data-node-id="1:3885"]'),'Type instead',() => v1BatchEdit(review,null,failure));
    card.append(block);
  }
}
function v1BatchRenderReview(review) {
  const card = v1Node(3793);
  const display = v1Node(3769);
  const scroll = display.scrollTop;
  display.classList.add('v1-batch-thread');
  const sent = v1Node(3770);
  sent.classList.add('v1-batch-strip');
  sent.replaceChildren(...review.files.map(file => v1BatchTile(file)));
  sent.scrollLeft = sent.scrollWidth;
  if (v1Response?.scene === 'review') {
    card.hidden = true;
    const [status] = v1ResponseMarkup(v1Response);
    const message = v1Node(3792);
    message.classList.add('v1-progress');
    message.setAttribute('role','status');
    message.textContent = status.textContent;
    return;
  }
  card.hidden = false;
  const rows = review.rows.filter(row => !row.saved).sort((a,b) => Number(!b.at) - Number(!a.at));
  const selected = rows.filter(row => row.selected);
  const unclear = rows.filter(row => !row.at).length;
  const sample = review.files.some(file => file.file);
  const count = (number, noun) => number + ' ' + noun + (number === 1 ? '' : 's');
  const summary = review.care ? 'I found ' + count(review.rows.length,'record') + ' in ' + count(review.files.length,'file') + '. ' +
    (unclear === 1 ? 'One needs a quick check.' : unclear > 1 ? unclear + ' need a quick check.' : rows.length ? 'Review the records before saving.' : '') :
    'I received ' + count(review.files.length,'attachment') + '. Would you like to review care records from these files?';
  v1Node(3792).classList.remove('v1-progress');
  v1Node(3792).removeAttribute('role');
  v1Put(3792,summary);
  const focus = v1Shadow.activeElement;
  const label = card.contains(focus) ? focus.getAttribute('aria-label') : null;
  card.replaceChildren();
  card.classList.add('v1-batch-card');
  if (sample && review.care) card.append(v1Element('p','Sample recognition for this prototype','v1-batch-disclosure'));
  if (!review.care) {
    const prompt = v1Element('div',undefined,'v1-batch-footer');
    prompt.append(v1BatchButton('Review care records',() => v1GenerateBatch(review),'primary'));
    card.append(prompt);
  }
  for (const result of review.results ?? []) v1BatchResult(card,review,result);
  if (rows.length) {
    const header = v1Element('header',undefined,'v1-batch-header');
    const info = v1Element('div');
    const photoCount = review.files.filter(file => file.image).length;
    const sources = [photoCount && count(photoCount,'photo'), ...Array.from(new Set(review.files.filter(file => !file.image).map(file => file.ext)),
      ext => count(review.files.filter(file => file.ext === ext).length,ext))].filter(Boolean);
    const date = new Date(review.date + 'T12:00:00').toLocaleDateString('en-US',{ weekday:'short',month:'short',day:'numeric' });
    info.append(v1Element('h2','Review ' + count(rows.length,'record')),v1Element('small',date + ' · from ' + sources.join(', ')));
    header.append(info,v1BatchButton('Select all',() => { for (const row of rows) row.selected = true; v1BatchRenderReview(review); },'v1-batch-link','Select all records'));
    card.append(header,...(review.expanded ? rows : rows.slice(0,4)).map(row => v1BatchRenderRow(review,row)));
    if (rows.length > 4) card.append(v1BatchButton(review.expanded ? 'Show less' : 'Show ' + (rows.length - 4) + ' more',
      () => { review.expanded = !review.expanded; v1BatchRenderReview(review); },'v1-batch-more'));
    const footer = v1Element('div',undefined,'v1-batch-footer');
    const edit = v1BatchButton('Edit',() => v1Dialog('Edit records', v1Buttons(rows.map(row =>
      [row.value + ' · ' + row.source,() => v1BatchEdit(review,row)]))), 'secondary');
    const save = v1BatchButton('Save ' + selected.length + ' to Care log',() => v1BatchSave(review),'primary','Save ' + selected.length + ' to Care log');
    save.disabled = !selected.length || selected.some(row => !row.at);
    footer.append(edit,save);
    card.append(footer);
  }
  v1BatchFailures(card,review);
  if (label) {
    const replacement = [...card.querySelectorAll('[aria-label]')].find(node => node.getAttribute('aria-label') === label);
    replacement?.focus({ preventScroll:true });
  }
  display.scrollTop = scroll;
}
function v1RecordReview(scene) {
  if (scene === 'batch') v1BatchCompose(v1State.batchDraft ??= v1BatchNew(true));
  if (scene === 'review') {
    if (!v1State.batchReview) {
      v1State.batchReview = { ...v1BatchNew(true), rows:[], failures:[], expanded:false };
      v1BatchRecognize(v1State.batchReview);
    }
    v1BatchRenderReview(v1State.batchReview);
  }
  if (scene === 'batch-states') {
    v1Bind(3867,'View in calendar',() => v1Legacy('calendar','2025-11-20'),1);
    v1Bind(3869,'Undo',() => { v1State.batchReview = null; v1Go('review'); },1);
    const recover = manual => {
      const review = { ...v1BatchNew(true), rows:[], failures:[], expanded:false };
      review.files[2].unreadable = true;
      v1BatchRecognize(review);
      v1State.batchReview = review;
      v1Go('review');
      if (manual) setTimeout(() => v1BatchEdit(review,null,review.failures[0]),0);
      else v1BatchRetake(review,review.failures[0]);
    };
    v1Bind(3884,'Retake',() => recover(false),1);
    v1Bind(3886,'Type instead',() => recover(true),1);
  }
}
const v1ExpertCards = [
  { id:2973, title:'Understanding Growth Spurts', source:sourcePdfs.cluster },
  { id:2977, title:'Why Feeds Increase', source:sourcePdfs.cluster, bodyId:'I1:2978;18:795',
    body:'Babies may feed more often during a growth spurt. Feeding more frequently can help increase milk supply.' },
  { id:2979, title:'What You May Notice', source:sourcePdfs.cluster, bodyId:'I1:2980;18:811',
    body:'You may notice several feeds close together, often in the late afternoon or evening. Clusters can happen at other times too.' },
  { title:'What You Can Do', source:sourcePdfs.cluster },
  { id:3022, title:'Check the Bigger Picture', source:sourcePdfs.feeding },
];
const v1ExpertReviewer = 'Reviewed by IBCLC Experts · sample credit';
function v1PdfLink(source,label) {
  const link = v1Element('a',label,'v1-pdf-link');
  link.href = source.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label',source.publisher + ' · ' + source.title + ' (PDF)');
  return link;
}
function v1SetPdfLink(target,source,label) {
  target?.replaceChildren(v1PdfLink(source,label));
}
function v1ExpertArt(index, art) {
  const card = v1ExpertCards[index];
  if (!card.id) {
    art = v1Element('article',undefined,'v1-expert-four');
    const picture = v1ExpertArt(0).querySelector('img').cloneNode();
    art.append(v1Element('h2',card.title),
      v1Element('p','Get comfortable and ask for help with other tasks during frequent feeds. If wet diapers are fewer than expected for your baby’s age, contact a lactation consultant or health care provider.'),
      picture,v1Element('small','Source'));
  } else if (!art) {
    const template = document.createElement('template');
    template.innerHTML = v1Markup(figmaFrames[index === 4 ? 3004 : 2964]);
    art = template.content.querySelector('[data-node-id="1:' + card.id + '"]').firstElementChild;
  }
  const credit = [...art.querySelectorAll('p,small')].find(line => line.textContent.startsWith('Source'));
  v1SetPdfLink(credit,card.source,'Source · ' + card.source.publisher + ' · PDF ↗');
  if (card.bodyId) art.querySelector(`[data-node-id="${card.bodyId}"]`).textContent = card.body;
  if (index === 4) art.querySelector('[data-node-id="1:1042"]').textContent = 'From day 5, at least six wet diapers in 24 hours.';
  return art;
}
function v1ExpertSourceLink(card) {
  return v1PdfLink(card.source,card.source.title + ' (PDF) ↗');
}
async function v1SaveExpertCard(index) {
  const card = v1ExpertCards[index];
  const art = v1ExpertArt(index);
  try {
    for (const img of art.querySelectorAll('img')) {
      if (img.src.startsWith('data:')) continue;
      const response = await fetch(img.src);
      if (!response.ok) throw new Error('Card artwork could not be downloaded');
      const blob = await response.blob();
      img.src = await new Promise((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
    const footer = v1Element('footer');
    footer.append(v1Element('p',v1ExpertReviewer),v1ExpertSourceLink(card));
    const layout = '<style>' + v1ReferenceCss + v1Ui.textContent +
      'body{margin:24px;font-family:system-ui,sans-serif;color:#2a1a20}main{width:362px;max-width:100%;margin:auto}.saved-card{position:relative;height:586px;overflow:hidden;border-radius:24px}footer{margin-top:16px}footer a{color:#770523}</style>';
    art.classList.add('v1-expert-art');
    if (index !== 4) art.style.transform = 'scale(2.2625)';
    const file = new Blob(['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>',
      card.title,'</title>',layout,'<main><div class="saved-card">',art.outerHTML,'</div>',footer.outerHTML,'</main></html>'],{type:'text/html'});
    const url = URL.createObjectURL(file);
    const download = v1Element('a');
    download.href = url;
    download.download = 'Cozie - ' + card.title + '.html';
    v1Canvas.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url),30000);
    v1Toast('Card downloaded.');
  } catch {
    v1Toast('Couldn’t download this card. Try again.');
  }
}
function v1ExpertCareComparison() {
  const row = v1Node(2981);
  // The Figma scenario comes with its own sample records. Chat answers use the Care log.
  if (!v1State.expertQuestion) return;
  if (!v1State.care) { row.hidden = true; return; }
  let records = [];
  try { records = JSON.parse(localStorage.getItem('cozie-prototype-v1') || '{}').records || []; } catch {}
  const recent = records.filter(record => !record.deleted && record.updated >= Date.now() - 86400000);
  const wet = recent.filter(record => record.type === 'Diaper' && /wet/i.test(record.value)).length;
  if (!wet) { row.hidden = true; return; }
  const feeds = recent.filter(record => record.type === 'Feeding').length;
  const needsAttention = wet < 6;
  const feedCount = feeds ? feeds + ' feeds and ' : '';
  v1Put(2985,'Care log · ' + feedCount + wet + ' wet diapers logged in 24h. ' +
    (needsAttention ? 'Needs attention if the log is complete.' : 'Wet diaper count is in the expected range.'));
  if (needsAttention) {
    row.style.background = '#fff1f3';
    v1Node(2985).style.color = '#770523';
    v1Node(2982).hidden = true;
  }
}
let v1ReaderWheelAt = 0;
const v1ExpertIntro = 'That can feel worrying. Frequent feeds can happen in clusters, and these signs can help you look at the bigger picture.';
const v1ReferenceIntros = {
  quote:'Up to 4 hours at 77°F (25°C) or cooler. Here’s the matching entry in the CDC storage chart.',
  points:'Here are three tips from the USDA breastfeeding guide.',
};
function v1Expert(scene) {
  if (scene === 'experts') {
    const carousel = v1Node(2972);
    carousel.classList.add('v1-expert-carousel');
    carousel.style.width = '100%';
    if (v1State.expertQuestion) v1Node(2969).querySelector('p').textContent = v1State.expertQuestion;
    v1Put(2971,v1ExpertIntro);
    v1ExpertCards.forEach((card,index) => {
      let tile = index < 3 ? v1Node(card.id) : null;
      const art = v1ExpertArt(index,tile?.firstElementChild);
      art.classList.add('v1-expert-art');
      if (!tile) {
        tile = v1Node(2973).cloneNode(false);
        tile.removeAttribute('data-node-id');
        if (index === 4) art.style.transform = 'scale(.442)';
        tile.append(art);
        carousel.append(tile);
      }
      const open = v1ConversationButton(undefined,() => {
        v1State.expertScroll = carousel.scrollLeft;
        v1State.slide = index;
        v1Go('reader');
      },'v1-expert-open');
      open.setAttribute('aria-label','Open expert card ' + (index + 1) + ': ' + card.title);
      tile.prepend(open);
    });
    carousel.scrollLeft = v1State.expertScroll || 0;
    v1ExpertCareComparison();
  }
  if (scene === 'reader') {
    const slide = v1State.slide ?? 4;
    const card = v1ExpertCards[slide];
    const layer = v1Node(3022);
    const art = v1ExpertArt(slide);
    art.classList.add('v1-expert-art');
    if (slide !== 4) art.style.transform = 'scale(2.2625)';
    layer.replaceChildren(art);
    layer.classList.add('v1-expert-reader');
    v1Put(3018,(slide + 1) + ' / ' + v1ExpertCards.length);
    v1Put(3029,v1ExpertReviewer);
    v1Node(3030).replaceChildren(v1ExpertSourceLink(card));
    for (let index=0; index<v1ExpertCards.length; index++) {
      v1Node(3009 + index).style.background = index <= slide ? '#fff' : '#ffffff59';
    }
    const close = () => v1Go('experts');
    const change = direction => {
      const next = slide + direction;
      if (!v1ExpertCards[next]) return;
      v1State.slide = next;
      v1Render();
    };
    for (const [label,direction] of [['Previous expert card',-1],['Next expert card',1]]) {
      const button = v1Element('button');
      button.type = 'button';
      button.setAttribute('aria-label',label);
      button.onclick = () => change(direction);
      layer.append(button);
    }
    const viewer = v1Node(3004);
    let start;
    let dragged = false;
    viewer.onpointerdown = event => {
      if (event.button !== 0 || event.target.closest('a,[data-node-id="1:3032"],[data-node-id="1:3020"]')) return;
      start = { id:event.pointerId, x:event.clientX, y:event.clientY };
      dragged = false;
      if (event.isTrusted) event.target.setPointerCapture(event.pointerId);
    };
    viewer.onpointercancel = () => { start = null; };
    viewer.onpointerup = event => {
      if (!start || event.pointerId !== start.id) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      start = null;
      if (dy > 45 && dy > Math.abs(dx)) {
        dragged = true;
        close();
      } else if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        dragged = true;
        change(dx < 0 ? 1 : -1);
      }
    };
    viewer.addEventListener('click',event => {
      if (!dragged || !event.detail) return;
      dragged = false;
      event.stopPropagation();
    },true);
    let wheelDistance = 0;
    let lastWheel = 0;
    viewer.addEventListener('wheel',event => {
      const horizontal = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
      if (!horizontal || (!event.shiftKey && Math.abs(horizontal) <= Math.abs(event.deltaY))) return;
      event.preventDefault();
      const now = performance.now();
      if (v1ReaderWheelAt && now - v1ReaderWheelAt < 250) {
        v1ReaderWheelAt = now;
        return;
      }
      if (now - lastWheel > 180) wheelDistance = 0;
      lastWheel = now;
      wheelDistance += horizontal * (event.deltaMode === 0 ? 1 : 24);
      if (Math.abs(wheelDistance) < 40) return;
      v1ReaderWheelAt = now;
      change(wheelDistance > 0 ? 1 : -1);
      wheelDistance = 0;
    },{passive:false});
    v1Bind(3020,'Close expert cards',close);
    v1Bind(3032,'Save tip',() => v1SaveExpertCard(slide));
    v1Canvas.onkeydown = e => {
      if (e.key === 'ArrowLeft') change(-1);
      if (e.key === 'ArrowRight') change(1);
    };
  }
  if (scene === 'quote' || scene === 'points') {
    const quote = scene === 'quote';
    const source = quote ? sourcePdfs.storage : sourcePdfs.work;
    const userMessage = v1Node(quote ? 3512 : 3549)?.querySelector('p');
    if (userMessage && v1State.referenceQuestion) userMessage.textContent = v1State.referenceQuestion;
    if (quote) {
      v1Put(3514,v1ReferenceIntros.quote);
      v1Put(3519,'“Freshly Expressed or Pumped” · “Up to 4 Hours” at 77°F (25°C) or colder.');
      v1Put(3525,'Thawed milk and milk left over from a feeding have different limits. See the other rows in the same chart.');
    } else {
      v1Put(3551,v1ReferenceIntros.points);
      v1Put(3557,'Pump about as often as your baby normally feeds while you’re away.');
      v1Put(3561,'Practice pumping at home before you return to work.');
      v1Put(3565,'Bring a cooler with ice packs if you don’t have a fridge.');
      v1Put(3588,'Before you return, talk with your supervisor about where you can pump privately and when you can take breaks.');
    }
    v1SetPdfLink(v1Node(quote ? 3522 : 3568),source,'Source · ' + source.publisher + ' · PDF ↗');
    const sources = [...v1Canvas.querySelectorAll('p')].find(p => p.textContent.trim().startsWith('Sources'));
    v1SetPdfLink(sources,source,'Sources ↗');
  }
}
function v1DarkNav() {
  const previous = v1Canvas.querySelector('[data-name="Tab Bar"]');
  if (!previous) return;
  const stage = document.createElement('div');
  stage.className = 'v1-night-tabs';
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label','Main navigation');
  for (const [key,label] of [['home','Home'],['device','Device'],['community','Community'],['me','Me']]) {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.innerHTML = '<img src="' + v1Asset('assets/' + key + '.svg') + '" alt=""><span>' + label + '</span>';
    tab.disabled = key === 'community' || key === 'me';
    if (!tab.disabled) tab.onclick = () => key === 'home' ? v1Go('nudge') : v1Legacy(key);
    nav.append(tab);
  }
  const cozie = document.createElement('button');
  cozie.type = 'button';
  cozie.setAttribute('aria-label','Cozie AI');
  v1CozieTab(cozie,true);
  cozie.onclick = () => v1Go('night');
  stage.append(nav,cozie);
  previous.style.visibility = 'hidden';
  v1Canvas.append(stage);
}
function v1Night(scene) {
  if (['night-sleep','night-pump','night-log'].includes(scene)) v1DarkNav();
  if (scene === 'night-files') {
    const example = v1Canvas.querySelector('[data-node-id="I1:4873;2348:40487"]');
    v1SetPdfLink(example,sourcePdfs.feeding,'Source ↗');
  }
  const skillStrip = [...v1Canvas.querySelectorAll('p')]
    .find(node => node.textContent.trim() === 'Lactation Plan')?.parentElement.parentElement.parentElement;
  if (skillStrip) {
    for (const chip of skillStrip.children) {
      const label = chip.textContent.trim();
      const route = v1QuickActionRoutes[label];
      if (!route) continue;
      const open = () => v1Go(route);
      v1Clickable(chip,label,open);
    }
    skillStrip.classList.add('v1-night-skills');
    v1PrependSkillMenu(skillStrip, () => v1Go('night-pump'));
  }
  const target = [...v1Canvas.querySelectorAll('p')].find(p => /^Chat (with|about)/.test(p.textContent.trim()));
  if (target) v1Clickable(target,'Chat with Cozie',() => v1Legacy('chat'));
  if (scene === 'night-sleep') {
    const insight = [...v1Canvas.querySelectorAll('p')].find(p => p.textContent.trim() === 'View Insight');
    v1Clickable(insight?.parentElement,'View Insight',() => v1Go('personal'));
  }
}
const v1QuickActionRoutes = { 'Lactation Plan':'night-pump', 'Smart Log':'night-log', 'BB Sleep Forecast':'night-sleep' };
function v1OpenSkill(label) {
  if (v1Response) return;
  const replies = {
    'Lactation Plan':'I can help you make a lactation plan. What does your current pumping or feeding schedule look like?',
    'BB Sleep Forecast':'I can help you understand the next sleep window. When did your baby last wake up, and how old is your baby?',
    'Smart Log':'I can help you record a feeding, pumping session, sleep or diaper change. What would you like to log?'
  };
  if (replies[label]) v1AddConversationTurn(label, {reply:replies[label]});
}
let v1CloseSkills;
function v1PrependSkillMenu(strip, openLactation = () => v1OpenSkill('Lactation Plan')) {
  const setPanel = open => {
    if (v1InSheet) window.parent.postMessage({type:'cozie-sheet-skills', open},
      location.protocol === 'file:' ? '*' : location.origin);
  };
  const button = v1ConversationButton(undefined, () => {
    v1CloseSkills = openAllSkills({
      host: v1Canvas,
      background: v1Canvas.firstElementChild,
      opener: button,
      select: (key, label) => {
        if (key === 'lactation') return openLactation();
        if (v1InSheet && ['setup','feature'].includes(key)) {
          const message = key === 'setup' ? 'cozie-open-device-quick-guide' : 'cozie-open-getting-started-guide';
          return window.parent.postMessage(message, location.protocol === 'file:' ? '*' : location.origin);
        }
        if (v1Response) return;
        const record = { pumping:'pumping session', feeding:'feeding', diaper:'diaper change' }[key];
        if (record) return v1AddConversationTurn(label, {reply:'What would you like to record about this ' + record + '?'});
        const input = v1Canvas.querySelector('.v1-composer-entry');
        if (!input) return v1Legacy('chat', label);
        input.value = [input.value,label].filter(Boolean).join(' ');
        input.dispatchEvent(new Event('input', {bubbles:true}));
        input.focus();
      },
      onClose: () => {
        v1CloseSkills = undefined;
        setPanel(false);
      },
    });
    setPanel(true);
  }, 'v1-skill-menu');
  button.dataset.nodeId = '14:14699';
  button.setAttribute('aria-label','Browse skills');
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-expanded','false');
  const icon = v1Element('img');
  icon.src = v1Asset('assets/cozie-skill-menu.png');
  icon.alt = '';
  icon.draggable = false;
  button.append(icon);
  strip.classList.add('v1-skill-strip');
  strip.prepend(button);
}
function v1PersistentSkills() {
  const bar = v1Canvas.querySelector('[data-name="Shell/Input bar"]');
  if (!bar || !bar.querySelector('.v1-composer-entry')) return;
  const strip = v1Element('div',undefined,'v1-persistent-skills');
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Cozie skills');
  const firstSkill = v1GettingStartedEntry
    ? ['Feature guide','assets/quick-feature-guide.png']
    : v1DeviceGuideEntry ? ['Quick start guide','assets/quick-start-guide.png'] : ['Lactation Plan','assets/v1/quick-lactation.svg'];
  const skills = [firstSkill, ['BB Sleep Forecast','assets/v1/quick-sleep.svg'], ['Smart Log','assets/v1/quick-log.svg']];
  for (const [label, icon] of skills) {
    const isFeatureGuide = label === 'Feature guide';
    const isQuickStartGuide = label === 'Quick start guide';
    const open = () => {
      if (isQuickStartGuide) {
        window.parent.postMessage('cozie-open-device-quick-guide', location.protocol === 'file:' ? '*' : location.origin);
        return;
      }
      if (!isFeatureGuide) return v1OpenSkill(label);
      window.parent.postMessage('cozie-open-getting-started-guide', location.protocol === 'file:' ? '*' : location.origin);
    };
    const button = v1ConversationButton(undefined,open);
    if (isFeatureGuide) {
      button.classList.add('v1-feature-guide-skill');
      if (v1InReportDemo) button.classList.add('v1-feature-guide-spotlight');
    }
    if (isQuickStartGuide) {
      button.classList.add('v1-quick-start-guide-skill');
      if (v1InReportDemo) button.classList.add('v1-feature-guide-spotlight');
    }
    const image = document.createElement('img');
    image.src = v1Asset(icon); image.alt = '';
    button.append(image,document.createTextNode(label));
    strip.append(button);
  }
  v1PrependSkillMenu(strip);
  bar.append(strip);
}
function v1AnswerQuickActions() {
  const strip = v1Node(2321);
  strip.classList.add('v1-quick-actions');
  strip.setAttribute('role','group');
  strip.setAttribute('aria-label','Recommended actions');
  const chips = [...strip.children];
  const voice = chips[0].cloneNode(true);
  [voice,...voice.querySelectorAll('[data-node-id]')].forEach(node => node.removeAttribute('data-node-id'));
  voice.querySelector('p').textContent = 'Voice Log';
  chips.push(voice);
  const buttons = chips.map(chip => {
    const text = chip.querySelector('p');
    const label = text.textContent;
    const open = label === 'Voice Log' ? () => v1Legacy('voice') : () => v1OpenSkill(label);
    const button = v1ConversationButton(undefined,open,chip.className);
    if (chip.dataset.nodeId) button.dataset.nodeId = chip.dataset.nodeId;
    text.replaceWith(v1Element('span',label,text.className));
    button.append(...chip.children);
    button.querySelector('img').draggable = false;
    return button;
  });
  strip.replaceChildren(...buttons);

  let drag = null;
  let dragged = false;
  strip.onpointerdown = event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragged = false;
    drag = { id:event.pointerId, x:event.clientX, offset:strip.scrollLeft,
      scale:strip.getBoundingClientRect().width / strip.offsetWidth };
  };
  strip.onpointermove = event => {
    if (!drag || drag.id !== event.pointerId || !event.buttons) return;
    const distance = event.clientX - drag.x;
    if (!dragged && Math.abs(distance) < 6) return;
    if (!dragged) {
      dragged = true;
      strip.dataset.dragging = '';
      strip.setPointerCapture(event.pointerId);
    }
    strip.scrollLeft = drag.offset - distance / drag.scale;
  };
  const endDrag = () => { drag = null; delete strip.dataset.dragging; };
  strip.onpointerup = endDrag;
  strip.onpointercancel = endDrag;
  strip.onlostpointercapture = endDrag;
  strip.addEventListener('click',event => {
    if (!dragged || !event.detail) return;
    dragged = false;
    event.stopPropagation();
  },true);
  strip.onkeydown = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const index = buttons.indexOf(event.target);
    const next = buttons[index + (event.key === 'ArrowRight' ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };
}
function v1StartWalkthrough(key) {
  v1ResetChat();
  v1State.walkthrough = key;
  if (v1ActiveReminderDemo) {
    v1ActiveReminder = null;
    clearTimeout(v1ReminderTimer);
    v1ActiveReminderDemo = false;
  }
  if (key === 'data') return v1Go('nudge');
  if (key === 'expert') return v1Go('chat');
  if (key === 'nudge') {
    clearTimeout(v1ReminderTimer);
    v1ActiveReminderDemo = true;
    v1ActiveReminder = { type:'feeding', count:null };
    return v1Go('nudge');
  }
  if (key === 'letter') {
    v1State.letterResume = 'index';
    return v1Go('letter');
  }
  dispatchEvent(new CustomEvent('cozie:v1-legacy',{ detail:{ action:'reset-walkthrough-batch' } }));
  v1State.batchDraft = { ...v1BatchNew(true), walkthrough:true };
  v1Go('batch');
}
function v1Index() {
  const container = document.createElement('main');
  container.className = 'v1-index';
  container.innerHTML = '<a href="#v1/intro">‹ Cozie AI</a><h1>Cozie AI 1.0</h1>';
  const walkthroughs = v1Element('section',undefined,'v1-walkthroughs');
  walkthroughs.append(v1Element('h2','Demo 走查'),
    v1Element('p','每次从这里进入都会开启新对话。主动提醒和批量记录使用固定样例。'));
  for (const [key,label] of [
    ['data','01 · 懂你智能'],
    ['expert','02 · 专业可信'],
    ['nudge','03 · 主动贴心：提醒'],
    ['letter','03 · 主动贴心：欢迎信与日记'],
    ['batch','04 · 低负担记录'],
  ]) walkthroughs.append(v1ConversationButton(label,() => v1StartWalkthrough(key)));
  container.append(walkthroughs);
  for (const [title, rows] of v1Groups) {
    const group = document.createElement('section');
    const header = document.createElement('h2');
    header.textContent = title;
    group.append(header);
    for (const [key,id,label] of rows) {
      const row = document.createElement('div');
      row.className = 'row';
      const local = document.createElement('a');
      local.href = '#v1/' + key;
      local.textContent = label;
      const figma = document.createElement('a');
      if (id) {
        figma.href = 'https://www.figma.com/design/nbiRV3wnx9ctLM5markRaV/Untitled?node-id=1-' + id;
        figma.textContent = '↗';
        figma.target = '_blank';
        figma.rel = 'noreferrer';
        figma.setAttribute('aria-label','View ' + label + ' in Figma');
      }
      row.append(local);
      if (id) row.append(figma);
      group.append(row);
    }
    container.append(group);
  }
  v1Canvas.append(container);
}
function v1Asset(path) {
  return path;
}
function v1Markup(html) {
  return html;
}
function v1Fit(height) {
  const viewportWidth = document.documentElement.clientWidth;
  const scene = v1State.scene;
  const layoutScene = scene === 'sidebar' && v1HistoryPreview ? v1State.historyReturn : scene;
  const sharedHome = scene === 'nudge' && document.documentElement.classList.contains('prototype-tab-host');
  const viewportHeight = sharedHome ? innerHeight : window.visualViewport?.height || innerHeight;
  const statusHeight = v1InSheet ? 58 : 0;
  const flow = v1InSheet && v1SheetFlowScenes.has(layoutScene);
  const fullscreenMobile = v1Canvas.hasAttribute('data-fullscreen-chat') && viewportWidth <= 600;
  const mobileHome = !v1InSheet && v1State.scene === 'nudge' && viewportWidth <= 600;
  const fit = sharedHome && mobileHome ? viewportWidth / 402 :
    Math.min(viewportWidth / 402, viewportHeight / (flow || fullscreenMobile ? 240 : height - statusHeight), v1InSheet || fullscreenMobile ? Infinity : 1);
  if ((fullscreenMobile || sharedHome && mobileHome) && fit) height = viewportHeight / fit;
  if (v1InSheet && fit) {
    v1Canvas.dataset.sheet = flow ? 'flow' : 'fixed';
    v1Canvas.style.top = -statusHeight * fit + 'px';
    if (flow) height = viewportHeight / fit + statusHeight;
  }
  v1Canvas.style.height = height + 'px';
  v1Canvas.style.transform = 'scale(' + fit + ')';
  v1Host.toggleAttribute('data-home-tab', mobileHome);
  v1Canvas.style.left = mobileHome ? (viewportWidth - 402 * fit) / 2 + 'px' : '';
  if (!v1InSheet) v1Canvas.style.top = mobileHome ? (viewportHeight - height * fit) / 2 + 'px' : '';
  v1Host.style.width = (mobileHome ? viewportWidth : sharedHome ? 402 * fit : Math.floor(402 * fit)) + 'px';
  v1Host.style.height = (mobileHome ? viewportHeight : (height - statusHeight) * fit) + 'px';
}
function v1SlideChatOver(previousPage, previousBounds, previousSize) {
  const incoming = v1Canvas.firstElementChild;
  const canvasBounds = v1Canvas.getBoundingClientRect();
  if (!incoming || !canvasBounds.width || !previousBounds.width) return;
  const scale = canvasBounds.width / 402;
  const underlay = v1Element('div',undefined,'v1-chat-transition-underlay');
  underlay.inert = true;
  underlay.setAttribute('aria-hidden','true');
  Object.assign(previousPage.style, {
    position:'absolute',
    left:(previousBounds.left - canvasBounds.left) / scale + 'px',
    top:(previousBounds.top - canvasBounds.top) / scale + 'px',
    width:previousSize.width + 'px',
    height:previousSize.height + 'px',
    transformOrigin:'top left',
    transform:'scale(' + previousBounds.width / previousSize.width / scale + ')'
  });
  underlay.append(previousPage);
  v1Canvas.append(underlay);
  incoming.style.zIndex = '1';
  const slide = incoming.animate(
    [{transform:'translateY(100%)'}, {transform:'translateY(0)'}],
    {duration:360, easing:'cubic-bezier(.2, .75, .22, 1)'}
  );
  function finish() {
    underlay.remove();
    incoming.style.removeProperty('z-index');
  }
  slide.onfinish = finish;
  slide.oncancel = finish;
}
function v1Render(hash = location.hash === '#device' ? '#v1/nudge' : location.hash) {
  v1CloseSkills?.({restoreFocus:false});
  const [namespace, screen] = hash.slice(1).split('/');
  if (namespace === 'v1' && screen === 'chat-motion') {
    if (!v1PackingState) {
      history.replaceState(null,'','#v1/nudge');
      return v1Render();
    }
    v1State = v1PackingState;
  } else {
    if (v1State === v1PackingState) v1PackingState = undefined;
    v1State = v1MainState;
  }
  if ((namespace === 'legacy' && [undefined,'community','me'].includes(screen)) ||
      (namespace === 'scene' && screen === 'mvp')) {
    history.replaceState(null,'','#v1/nudge');
    return v1Render();
  }
  if (namespace === 'ai' || (namespace === 'v1' && screen === 'cozie') ||
      (namespace === 'scene' && ['welcome','consent','home'].includes(screen))) {
    v1ResetChat();
    history.replaceState(null,'','#v1/intro');
    return v1Render();
  }
  const key = namespace === 'v1' ? screen || 'intro' : !namespace ? 'nudge' : '';
  if ((v1Response ?? v1StoppedResponse) && (v1Response ?? v1StoppedResponse).scene !== key) v1ClearResponse();
  if (['follow','choices','suggestions'].includes(key)) {
    const question = key === 'suggestions' ? v1ConversationTopics.work.suggestions[0] : v1ConversationTopics.work.sample;
    const turns = v1State.conversation ??= [];
    if (!turns.length || (key === 'suggestions' && !turns.some(turn => turn.question === question))) {
      turns.push({ question, ...v1ConversationReply(question) });
      v1Save();
    }
    history.replaceState(null,'','#v1/chat');
    return v1Render();
  }
  if (key === 'data' || (['mom','baby'].includes(key) && !v1State.memoryFromAnswer)) {
    history.replaceState(null,'','#v1/personal');
    return v1Render();
  }
  const show = Boolean(key) && (key === 'index' || Boolean(v1Scenes[key]));
  v1Host.hidden = !show;
  document.body.classList.toggle('v1-active',show);
  const layoutScene = key === 'sidebar' && v1HistoryPreview ? v1State.historyReturn : key;
  const fullscreenChat = !v1InSheet && (v1FullscreenChatScenes.has(layoutScene) || layoutScene === v1OpenedHistoryScene);
  const enteringChat = key !== 'sidebar' && fullscreenChat && v1State.scene && v1State.scene !== 'sidebar' &&
    !v1FullscreenChatScenes.has(v1State.scene) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const previousPage = enteringChat ? v1Canvas.firstElementChild : null;
  const previousBounds = previousPage?.getBoundingClientRect();
  const previousSize = previousPage && {width:previousPage.offsetWidth, height:previousPage.offsetHeight};
  v1Canvas.toggleAttribute('data-fullscreen-chat', fullscreenChat);
  document.body.classList.toggle('v1-fullscreen-chat', fullscreenChat);
  if (!show) return;
  if (v1InSheet) window.parent.postMessage({type:'cozie-sheet-history', open:key === 'sidebar', diary:key === 'diary'},
    location.protocol === 'file:' ? '*' : location.origin);
  v1State.scene = key;
  v1Canvas.dataset.dark = String(key.startsWith('night'));
  v1Canvas.onkeydown = null;
  const frame = v1Scenes[key];
  v1Fit(frame?.[3] || 874);
  document.title = 'Cozie AI 1.0';
  if (key === 'index') { v1Canvas.replaceChildren(); v1Index(); return; }
  if (key === 'nudge' && document.documentElement.classList.contains('prototype-tab-host')) {
    v1Host.setAttribute('data-shared-home', '');
    v1PostpartumHome();
    return;
  }
  v1Host.removeAttribute('data-shared-home');
  v1Canvas.innerHTML = v1Markup(figmaFrames[frame[1]]);
  const statusBar = v1Canvas.querySelector('[data-name="Shell/Status bar"],[data-name="Status bar - iPhone"]');
  if (statusBar) statusBar.innerHTML = CozieStatusBar.markup(key.startsWith('night'));
  v1Canvas.firstElementChild.setAttribute('aria-label',frame[2]);
  v1Canvas.toggleAttribute('data-history-preview', key === 'sidebar' && Boolean(v1HistoryPreview));
  if (key === 'sidebar') {
    v1Node(5543).inert = true;
    const close = v1Element('button',undefined,'v1-history-close');
    close.type = 'button';
    v1Clickable(close,'Close history',v1CloseHistory);
    v1Canvas.firstElementChild.append(close);
    v1Diary(key);
    v1Canvas.firstElementChild.classList.add('v1-history-drawer');
    if (v1HistoryPreview) {
      v1Node(5543).remove();
      v1HistoryPreview.inert = true;
      v1HistoryPreview.setAttribute('aria-hidden','true');
      v1Canvas.prepend(v1HistoryPreview);
    }
    return;
  }
  if (!v1InSheet && !fullscreenChat && (v1OnboardingScenes.has(key) || key === 'diary')) v1AddTabBar(v1Canvas.firstElementChild);
  const topbar = v1Canvas.querySelector('[data-name="Shell/Top bar"]');
  const topButtons = topbar ? [...topbar.children].filter(node => node.querySelector('img') && /size-\[44px\]/.test(node.className)) : [];
  v1Clickable(topButtons[0],'History and My Diary',v1OpenHistory);
  v1Clickable(topButtons.at(-1) === topButtons[0] ? null : topButtons.at(-1),'New chat',v1NewChat);
  if (fullscreenChat && topbar) {
    const close = v1Element('button', undefined, 'v1-fullscreen-chat-close');
    close.type = 'button';
    const icon = v1Element('img');
    icon.src = v1Asset('assets/close-ui.svg');
    icon.alt = '';
    close.append(icon);
    v1Clickable(close,'Close Cozie AI',v1CloseFullscreenChat);
    topbar.append(close);
  }
  v1ChatTopic(topbar, key);
  if (key === 'chat-motion') {
    v1Canvas.firstElementChild.classList.add('v1-packing-chat');
    v1Chat();
    v1Composer();
    v1PersistentSkills();
    return;
  }
  v1BindTabBar();
  if (key === 'chat') v1Chat();
  v1Composer();
  v1PersistentSkills();
  if (key === 'intro') v1Guide();
  if (key === 'care') v1CarePermission();
  v1Health(key);
  if (key === 'personal') v1Answer();
  if (key === 'mom' || key === 'baby') v1Memory(key);
  v1Diary(key);
  v1Expert(key);
  v1RecordReview(key);
  if (key.startsWith('night')) v1Night(key);
  if (previousSize?.width) v1SlideChatOver(previousPage, previousBounds, previousSize);
}
window.addEventListener('hashchange', event => {
  v1UpdateHomeReturnNotice(event.oldURL);
  if (location.hash === '#device') {
    if (v1State === v1PackingState) {
      v1ClearResponse();
      v1PackingState = undefined;
      v1State = v1MainState;
    }
    return;
  }
  if (!v1Canvas.querySelector('.v1-packing-chat') && new URL(event.oldURL).hash === '#device' && !v1Host.hidden &&
      (location.hash || '#v1/nudge') === '#v1/' + v1State.scene) return;
  v1Render();
});
window.addEventListener('cozie-prototype-open-dock', () => {
  if (v1State.scene === 'nudge' && !v1OpenHomeReturnNotice()) v1EnterCozie();
});
window.addEventListener('resize',() => { if (!v1Host.hidden) v1Fit(v1Scenes[v1State.scene]?.[3] || 874); });
window.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return;
  const panel = v1Canvas.querySelector('.v1-panel');
  if (v1InSheet && (v1Host.hidden || (!panel && ['intro','chat','today'].includes(v1State.scene)))) {
    window.parent.postMessage('cozie-sheet-close', '*');
    return;
  }
  if (v1Host.hidden) return;
  if (panel) panel.remove();
  else if (v1State.scene === 'sidebar') v1CloseHistory();
  else if (v1Canvas.hasAttribute('data-fullscreen-chat')) v1CloseFullscreenChat();
  else if (['mom','baby'].includes(v1State.scene)) v1LeaveMemory();
  else if (['health','checkup','care'].includes(v1State.scene)) v1Go('intro');
  else if (v1OnboardingScenes.has(v1State.scene)) return;
  else if (v1State.scene === 'reader') v1Go('experts');
  else v1Go('today');
});
const v1OpenedPumpAlerts = new Set();
function v1OpenPumpAlert(alert) {
  if (!alert || typeof alert.id !== 'string' || v1OpenedPumpAlerts.has(alert.id)) return;
  const model = ['Air 2','M5 Smart','V3 Pro'].includes(alert.model) ? alert.model : 'pump';
  let question, reply;
  if (alert.kind === 'leak') {
    question = `My ${model} detected an air leak. How should I adjust the fit?`;
    reply = 'Pause pumping and reseat the cups. Center your nipple in each flange and check that the cups sit flush. Resume at a comfortable level once the seal feels secure.';
  } else if (alert.kind === 'level' && ['left','right','both'].includes(alert.side) &&
      [alert.level,alert.usual].every(level => Number.isInteger(level) && level >= 0 && level <= 15)) {
    const side = alert.side === 'both' ? 'on both sides' : 'on the ' + alert.side + ' side';
    question = `My ${model} is at level ${alert.level} ${side}. I usually use level ${alert.usual} in this mode. Should I adjust it?`;
    reply = 'Use the level that feels comfortable right now. If the suction feels too strong, lower it a step and reassess. You don’t need to match your usual setting.';
  } else {
    return;
  }
  v1OpenedPumpAlerts.add(alert.id);
  const turns = v1State.conversation ??= [];
  const index = turns.length;
  turns.push({question, reply});
  v1Save();
  if (v1Response) return v1Go('chat');
  v1Generate({question, index, steps:['Thinking…','Checking your pump alert…'], text:reply, done:v1Render});
}
function v1ShowLactationPlanChat() {
  v1Go('chat');
  window.parent.postMessage('cozie-lactation-plan-ready', location.protocol === 'file:' ? '*' : location.origin);
}
if (v1InSheet) {
  v1Canvas.addEventListener('pointerdown', v1StopPumpPainPlayback, true);
  v1Canvas.addEventListener('keydown', v1StopPumpPainPlayback, true);
}
if (v1InSheet) window.addEventListener('message', event => {
  const parentOrigin = location.protocol === 'file:' ? 'null' : location.origin;
  if (event.source !== window.parent || event.origin !== parentOrigin) return;
  if (event.data?.type === 'report-demo-locate-guide' && v1InReportDemo) {
    const rect = v1Canvas.querySelector('.v1-feature-guide-spotlight')?.getBoundingClientRect();
    if (rect) {
      window.parent.postMessage({
        type:'report-demo-guide-location',
        x:rect.left / window.innerWidth,
        y:rect.top / window.innerHeight,
        width:rect.width / window.innerWidth,
        height:rect.height / window.innerHeight
      }, location.protocol === 'file:' ? '*' : location.origin);
    }
    return;
  }
  if (event.data?.type === 'report-demo-click-guide' && v1InReportDemo) {
    const chip = v1Canvas.querySelector('.v1-feature-guide-spotlight');
    if (chip) {
      chip.click();
      window.parent.postMessage({type:'report-demo-guide-clicked'}, location.protocol === 'file:' ? '*' : location.origin);
    }
    return;
  }
  if (event.data === 'cozie-sheet-dismiss-skills') return v1CloseSkills?.({restoreFocus:false});
  if (event.data?.type === 'cozie-sheet-toolbar') {
    v1Canvas.toggleAttribute('data-rabbit-toolbar', event.data.compact === true);
    return;
  }
  if (event.data?.type === 'cozie-pump-session') {
    v1StopPumpPainPlayback();
    v1Canvas.toggleAttribute('data-rabbit-toolbar', event.data.rabbitToolbar === true);
    v1PumpPainContext = event.data.pumpPain || null;
    const id = event.data.id;
    if (v1PumpPainContext && !v1V3ProConversations.has(id)) {
      v1V3ProConversations.set(id,id === v1PumpSessionId ? v1State.conversation || [] : []);
    }
    const wasGuideEntry = v1GettingStartedEntry;
    const wasDeviceGuideEntry = v1DeviceGuideEntry;
    v1GettingStartedEntry = event.data.guideEntry === 'pump';
    v1DeviceGuideEntry = event.data.guideEntry === 'device';
    if (id === v1PumpSessionId) {
      if (event.data.lactationPlan === true) v1ShowLactationPlanChat();
      else if (v1GettingStartedEntry) v1Go('intro');
      else if (wasGuideEntry || v1DeviceGuideEntry || wasDeviceGuideEntry) v1Render();
      return;
    }
    if (id !== null && (typeof id !== 'string' || !id)) return;
    v1ClearResponse();
    v1PumpSessionId = id;
    try { v1State.conversation = v1V3ProConversations.get(id) ?? (id ? JSON.parse(localStorage.getItem('cozie-pump-chat:' + id) || '[]') : (JSON.parse(localStorage.getItem('cozie-v1-design') || '{}').conversation || [])); }
    catch { v1State.conversation = []; }
    v1State.chatDraft = ''; v1State.diaryReply = null;
    if (event.data.lactationPlan === true) v1ShowLactationPlanChat();
    else v1Go(v1GettingStartedEntry ? 'intro' : 'chat');
    return;
  }
  if (event.data?.type === 'cozie-pump-pain-demo') {
    if (v1PumpPainContext?.id !== event.data.id) return;
    v1CloseSkills?.({restoreFocus:false});
    v1ClearResponse();
    const draft = v1State.chatDraft;
    const playback = ++v1PumpPainPlayback;
    v1Go('chat');
    const input = v1Canvas.querySelector('.v1-composer-entry');
    const active = () => playback === v1PumpPainPlayback && v1PumpPainContext?.id === event.data.id;
    v1TypeSample(input,v1PumpPainPrompt,{
      characterDelay:48,
      update:() => input.dispatchEvent(new Event('input')),
      active,
      done:() => setTimeout(() => {
        if (!input.isConnected || !active()) return;
        v1PumpPainAutoSend = {draft, playback};
        v1Canvas.querySelector('.v1-send').click();
      },260 * v1PumpPainPlaybackPace),
    });
    return;
  }
  if (event.data === 'cozie-stop-pump-pain-demo') {
    v1StopPumpPainPlayback();
    if (v1Response?.pumpPain || v1StoppedResponse?.pumpPain) {
      v1ClearResponse();
      v1Render();
    }
    return;
  }
  if (event.data?.type === 'cozie-pump-pain-applied') {
    const flow = v1PendingPainTurn;
    if (!flow || flow.id !== event.data.id || flow.speed !== event.data.speed) return;
    v1PendingPainTurn = undefined;
    flow.confirmed = true;
    flow.declined = false;
    flow.levels = event.data.levels;
    if (v1PumpPainContext?.id === flow.id) v1PumpPainContext.speed = flow.speed;
    v1Save();
    v1Render();
    return;
  }
  if (event.data === 'cozie-lactation-plan-start') return v1OpenSkill('Lactation Plan');
  if (event.data?.type === 'cozie-pump-alert') return v1OpenPumpAlert(event.data.alert);
  if (event.data !== 'cozie-sheet-focus-last') return;
  const root = v1Host.hidden ? document : v1Canvas;
  const controls = [...root.querySelectorAll('button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]')];
  controls.filter(element => element.getClientRects().length && !element.closest('[inert]')).at(-1)?.focus();
});
const v1HealthNames = ['Sleep','Heart rate','Weight'];
const v1SleepQuestion = 'Bonnie woke up 4 times last night. Is something wrong?';
const v1ReportFields = [['Weight','4.8 kg'],['Length','55 cm'],['Head size','38 cm'],['Vaccines','Recorded at this visit']];
const v1DataSources = {
  care: { title:'Care log', summary:'Bonnie woke up four times and fed twice last night.', metrics:[['Wake-ups','4'],['Feeds','2'],['First feed','1:10 AM']], prompt:'What does Bonnie’s Care log show about last night?' },
  monitor: { title:'Baby Monitor', summary:'The room was warmer than Bonnie’s usual setting.', metrics:[['Last night','76°F'],['Usual','72°F'],['Difference','4°F']], prompt:'What does the Baby Monitor show about Bonnie’s sleep?' },
  health: { title:'Apple Health', summary:'See the sleep and recovery data Clare chose to connect.', prompt:'What does Apple Health show about my sleep and recovery?' },
  report: { title:'Health reports', summary:'Review the example fields from Bonnie’s checkup report.', metrics:v1ReportFields, prompt:'What does Bonnie’s checkup report say?' },
};
function v1SourceConnected(key) {
  if (key === 'health') return v1State.healthConnected;
  if (key === 'report') return Boolean(v1State.reportReady);
  return v1State[key];
}
function v1Element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function v1OpenAnswerMemory() {
  v1State.memoryFromAnswer = true;
  v1Go('mom');
}
function v1MemoryAction(label, action) {
  const button = v1Element('button',label,'v1-memory-action');
  button.type = 'button';
  button.onclick = action;
  return button;
}
function v1LeaveMemory() {
  v1State.memoryFromAnswer = false;
  v1Go('personal');
}
function v1HealthMetrics() {
  return [['Weekly sleep','5h 10m'],['Resting heart rate','64 bpm'],['Weight','61 kg']].filter((_, index) => v1State.health[index]);
}
function v1OpenHealth(returnTo = '') {
  v1State.healthReturn = returnTo;
  v1State.healthDraft = [...v1State.health];
  v1Go('health');
}
function v1OpenReport(returnTo = '') {
  v1State.reportOnly = true;
  v1State.reportReturn = returnTo;
  v1Go('checkup');
}
function v1AskFromGuide(key) {
  v1Save();
  v1State.question = v1DataSources[key].prompt;
  v1State.questionSource = key;
  if (v1MaybeWelcome('personal')) return;
  v1Ask(v1DataSources[key].prompt,key);
}
function v1AfterCheckup() {
  if (v1State.healthConnected && !v1State.reportOnly) {
    v1State.checkupFollowUp = false;
    if (v1MaybeWelcome('checkup')) return;
    return v1Render();
  }
  const returnTo = v1State.reportReturn;
  if (returnTo) {
    v1State.reportReturn = null;
    v1State.reportOnly = false;
    return v1Go(returnTo);
  }
  v1Go('chat');
}
function v1CheckupPicker() {
  const fromGuide = v1State.reportReturn === 'intro';
  const afterHealth = v1State.healthConnected && !v1State.reportOnly;
  v1OpenFile(files => {
    const file = files[0];
    const isPdf = file.type === 'application/pdf' || (!file.type && /\.pdf$/i.test(file.name));
    const isPhoto = ['image/jpeg','image/png'].includes(file.type) || (!file.type && /\.(jpe?g|png)$/i.test(file.name));
    if (!isPdf && (fromGuide || !isPhoto)) return v1Toast(fromGuide ? 'Choose a PDF.' : 'Choose a PDF, JPG or PNG.');
    v1State.reportReady = true;
    v1Save();
    if (afterHealth) {
      v1State.checkupFollowUp = file.name;
      return v1Render();
    }
    const body = v1Element('div');
    body.append(v1Element('p',file.name),v1Element('p','Example fields from a checkup report · not a diagnosis.'));
    for (const [name,value] of v1ReportFields) body.append(v1Element('p',name + ' · ' + value));
    body.append(v1Buttons([['Continue',() => {
      if (!fromGuide) return v1AfterCheckup();
      v1State.reportReturn = null;
      v1State.reportOnly = false;
      v1AskFromGuide('report');
    },true]]));
    v1Dialog('Checkup report',body);
  },false,fromGuide ? 'application/pdf,.pdf' : 'image/*,.pdf');
}
function v1Guide() {
  if (v1GettingStartedEntry) {
    const greeting = [...v1Canvas.querySelectorAll('[data-name="Content"] p')]
      .find(paragraph => paragraph.textContent.endsWith('right here.'));
    if (greeting) {
      const tip = greeting.cloneNode(false);
      tip.removeAttribute('data-node-id');
      tip.textContent = 'Tap Feature guide in the skills below to open the Getting Started Guide.';
      greeting.after(tip);
    }
  }
  const actions = [
    [2594,2598,2599,'Apple Health · Sleep, resting heart rate, weight',() => v1OpenHealth('intro')],
    [2601,2605,2606,'Pediatrician’s PDF · Growth and vaccines',() => v1OpenReport('intro')],
    [2608,2612,2613,'Care log · Feeding and sleep records',() => v1Go('care')],
  ];
  for (const [row,title,detail,description,open] of actions) {
    v1Put(detail,description);
    const label = v1Node(detail);
    label.id = 'cozie-guide-data-' + detail;
    v1Bind(row,v1Node(title).textContent,open);
    v1Node(row).setAttribute('aria-describedby',label.id);
  }
  v1Bind(2615,'Just chat for now',() => v1Go('chat'));
}
function v1CarePermission() {
  v1Node(2648).dataset.name = 'Card/Permission · Care log';
  v1Put(2645,'Track Bonnie’s feeds & sleep');
  v1Put(2647,'I can summarize Bonnie’s routine using the feeding and sleep entries in your Care log.');
  v1Put(2651,'📄');
  v1Put(2653,'Care log');
  v1Put(2654,'Read only · Bonnie’s records');
  v1Put(2657,'Feeding');
  v1Put(2658,'Feed times and frequency');
  v1Put(2663,'Sleep');
  v1Put(2664,'Sleep times and wake-ups');
  for (const id of [2659,2665,2667]) v1Node(id).remove();
  v1Bind(2676,'Allow Care log access',() => {
    v1State.care = true;
    v1AskFromGuide('care');
  });
  v1Bind(2678,'Not now',() => v1Go('intro'));
}
function v1Health(scene) {
  if (scene === 'health') {
    const draft = v1State.healthDraft ??= [...v1State.health];
    const enabled = v1Node(2659)?.querySelector('img')?.src;
    const disabled = v1Node(2671)?.querySelector('img')?.src;
    [2659,2665,2671].forEach((id,index) => {
      const target = v1Node(id);
      const toggle = target?.querySelector('img');
      if (!toggle) return;
      toggle.src = draft[index] ? enabled : disabled;
      v1Clickable(target,v1HealthNames[index],() => { draft[index] = !draft[index]; v1Render(); });
      target.setAttribute('role','switch');
      target.setAttribute('aria-checked',String(draft[index]));
    });
    v1Bind(2676,'Allow',() => {
      const types = v1HealthNames.filter((_, index) => draft[index]);
      if (!types.length) return v1Toast('Choose at least one data type.');
      const body = v1Element('div');
      body.append(v1Element('p','Simulated Apple Health authorization. Read-only access for ' + types.join(', ') + '.'),v1Buttons([
        ['Confirm access',() => {
          const returnTo = v1State.healthReturn;
          v1State.healthConnected = true;
          v1State.health = [...draft];
          v1State.healthDraft = null;
          v1State.healthReturn = null;
          v1State.reportOnly = false;
          v1State.reportReturn = null;
          v1Save();
          v1Go(returnTo && returnTo !== 'intro' ? returnTo : 'checkup');
        },true],
      ]));
      v1Dialog('Apple Health access',body);
    });
    v1Bind(2678,'Not now',() => {
      const returnTo = v1State.healthReturn;
      v1State.healthDraft = null;
      v1State.healthReturn = null;
      if (returnTo) return v1Go(returnTo);
      v1Go('chat');
    });
  }
  if (scene === 'checkup') {
    const reportOnly = v1State.reportOnly || !v1State.healthConnected;
    const selected = v1HealthNames.filter((_,i) => v1State.health[i]);
    if (reportOnly) {
      v1Put(2692,'Read Bonnie’s checkup report');
      v1Node(2695).parentElement.hidden = true;
      v1Put(2698,'Upload Bonnie’s latest checkup and I’ll summarize her growth measurements and recorded vaccines.');
      if (v1State.reportReturn === 'intro') {
        v1Put(2705,'PDF from her pediatrician');
        v1Put(2708,'Choose Bonnie’s checkup PDF');
        v1Put(2709,'PDF');
      }
    } else {
      v1Put(2695,'Apple Health connected · ' + selected.join(', '));
      const followUp = v1State.checkupFollowUp;
      if (!v1State.health[0] || followUp != null) {
        const insight = v1State.health[0] ? 'You’ve averaged 5h 10m of sleep this week — that’s a lot to carry.' :
          v1State.health[1] ? 'Your recorded resting heart rate is 64 bpm.' : 'Your latest recorded weight is 61 kg.';
        v1Put(2698,followUp == null ? insight + ' Want me to keep an eye on Bonnie’s growth too? Upload her latest checkup and I’ll read it for you.' : insight);
      }
      if (followUp === false) v1Node(2699).hidden = true;
      if (followUp) {
        const card = v1Node(2699);
        const fields = v1Element('dl');
        fields.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;font-size:14px';
        for (const [label,value] of v1ReportFields) {
          const field = v1Element('div');
          field.append(v1Element('dt',label),v1Element('dd',value));
          fields.append(field);
        }
        card.replaceChildren(v1Element('strong','Bonnie’s checkup report'),v1Element('p',followUp),fields,
          v1Element('small','Example report summary · not a diagnosis.'));
      }
    }
    v1Bind(2696,'Edit data permissions',() => v1OpenHealth('checkup'));
    v1Bind(2708,'Select checkup report',v1CheckupPicker,1);
    v1Bind(2723,'Upload PDF',v1CheckupPicker,1);
    v1Bind(2725,'Later',v1AfterCheckup,1);
    if (v1State.walkthrough === 'data' && !v1State.checkupFollowUp) {
      const sample = v1ConversationButton('Use sample checkup PDF',() => {
        v1State.reportReady = true;
        v1State.checkupFollowUp = 'Bonnie_6_week_checkup.pdf';
        v1Save();
        v1Render();
      },'v1-progress-retry');
      sample.style.cssText = 'position:absolute;left:16px;top:682px;min-height:36px';
      v1Canvas.firstElementChild.append(sample);
    }
  }
}
function v1Ask(question, source) {
  const guide = ['care','health','report','monitor'].includes(source) && v1SourceConnected(source);
  const text = guide ? 'I can help you check what was recorded. Here’s what I can see:' :
    !source ? 'That sounds like a long night. Here’s what I can see:' :
    'I hear you. There’s no connected data relevant to this question yet.';
  v1Generate({ question, steps:['Thinking…','Preparing your reply…'], text, done:() => {
    v1State.question = question;
    v1State.questionSource = source;
    v1Go('personal');
  } });
}
function v1Answer() {
  v1AnswerQuickActions();
  const question = v1State.question || v1SleepQuestion;
  const focus = v1State.questionSource;
  const isSleepQuestion = !focus || (focus === 'care' && question === v1SleepQuestion);
  const sleepMetrics = v1HealthMetrics();
  v1Put(2299,question);
  const sender = v1Node(2299) || v1Node(2298)?.querySelector('p');
  const userBubble = v1Node(2298);
  if (sender) {
    sender.textContent = question;
    sender.style.whiteSpace = 'normal';
  }
  if (userBubble) userBubble.style.maxWidth = '100%';

  const sources = isSleepQuestion ? ['care','monitor','health'].filter(key =>
    v1SourceConnected(key) && (key !== 'health' || v1State.health[0])) :
    [focus].filter(key => Object.hasOwn(v1DataSources,key) && v1SourceConnected(key));
  const values = {
    care:'4 wake-ups · 2 feeds (1:10, 4:30)',
    monitor:'Room 76°F, warmer than her usual 72°F',
    health:isSleepQuestion ? 'Your sleep: 4h 50m' : sleepMetrics.map(([name,value]) => name + ': ' + value).join(' · '),
    report:v1ReportFields.map(([name,value]) => name + ': ' + value).join(' · '),
  };
  const rows = [[2307,2308,2309],[2310,2311,2312],[2313,2314,2315]];
  rows.forEach(([row,label,value],index) => {
    const key = sources[index];
    if (!key) { v1Node(row).hidden = true; return; }
    v1Put(label,v1DataSources[key].title);
    v1Put(value,values[key]);
  });
  if (!sources.length) {
    v1Node(2301).hidden = true;
    v1Put(2300,focus === 'general' ? 'I can help you review care records, connected device data, or Bonnie’s checkup report.' : 'I hear you. There’s no connected data relevant to this question yet.');
    v1Put(2316,focus === 'general' ? 'You can ask about a source or share more details here.' : 'I can’t tell what happened from the information available. You can share more details here.');
  } else if (isSleepQuestion) {
    if (sources.includes('monitor')) {
      v1Put(2316,'The room was warmer than usual. That’s one detail to check. I can’t tell what caused the wake-ups from these records. If you’re worried about Bonnie, contact her pediatrician.');
    } else {
      v1Put(2316,'These records show part of the night. I can’t tell what caused the wake-ups from this data. If you’re worried about Bonnie, contact her pediatrician.');
    }
  } else {
    v1Put(2300,'I can help you check what was recorded. Here’s what I can see:');
    if (focus === 'care') v1Put(2300,'Bonnie’s Care log shows four wake-ups and two feeds last night. Her feeds were at 1:10 AM and 4:30 AM.');
    if (focus === 'health' && v1State.health[0]) v1Put(2300,'Your Apple Health sleep records show an average of 5 hours and 10 minutes this week.');
    v1Put(2306,'Based on your data · ' + (focus === 'report' ? 'checkup' : 'recent records'));
    v1Put(2316,focus === 'report' ? 'These are example fields from the report. Ask Bonnie’s pediatrician about what the measurements mean.' :
      'This is a summary of the available records. I can’t determine the cause of a change from these records alone.');
  }
  v1Put(2320,'Data used · ' + sources.length);
  v1Bind(2320,'Data used · ' + sources.length,v1OpenAnswerMemory,1);
  if (!sources.length) v1Node(2320).parentElement.hidden = true;
  const source = [...v1Canvas.querySelectorAll('p')].find(node => node.textContent.trim().startsWith('Sources'));
  if (source) {
    const hasSleepReference = isSleepQuestion && sources.includes('monitor');
    source.parentElement.hidden = !hasSleepReference;
    if (hasSleepReference) v1SetPdfLink(source,sourcePdfs.sleep,'Sources ↗');
  }
}

const v1MemoryPeople = {
  mom: {
    name:'Clare', summary:2526, tabs:[2517,2520], toggle:2511, back:2503, see:2572,
    options:[[2529,'All'],[2531,'Recovery'],[2533,'Feeding'],[2535,'Work'],[2537,'Preferences']],
    rows:[[2541,2546,'Work'],[2549,2554,'Feeding'],[2557,2562,'Recovery'],[2565,2570,'Preferences']],
    extra:[
      ['mom-recovery','6 weeks postpartum','Recovery','From profile'],
      ['mom-feed','Pumping during the workday','Feeding','From chat · Nov 18'],
      ['mom-work','Preparing for the first week back','Work','From chat · Nov 18'],
    ],
  },
  baby: {
    name:'Bonnie', summary:2795, tabs:[2786,2789], toggle:2780, back:2772, see:2841,
    options:[[2798,'All'],[2800,'Sleep'],[2802,'Feeding'],[2804,'Growth'],[2806,'Milestones']],
    rows:[[2810,2815,'Sleep'],[2818,2823,'Sleep'],[2826,2831,'Feeding'],[2834,2839,'Milestones']],
    extra:[['baby-growth','6 weeks old and in a growth spurt','Growth','From profile']],
  },
};
function v1MemoryMenu(entry, refresh) {
  const [id,text] = entry;
  const body = v1Element('div');
  body.append(v1Element('p',text),v1Buttons([
    ['Edit',() => v1Edit('Edit memory',text,value => {
      v1State.notes[id] = value; v1Save(); refresh();
    },true),true],
    ['Forget',() => {
      const confirmation = v1Element('div');
      confirmation.append(v1Element('p','Remove this item from what Cozie remembers?'),v1Buttons([
        ['Forget memory',() => { v1State.forgotten[id] = true; delete v1State.notes[id]; v1Save(); refresh(); }],
      ]));
      v1Dialog('Forget this memory?',confirmation);
    }],
  ]));
  v1Dialog('Memory entry',body);
}
function v1Memory(scene) {
  const person = v1MemoryPeople[scene];
  const entries = person.rows.map(([id,edit,category]) => {
    const item = v1Node(id)?.closest('[data-name="Memory item"]');
    const source = [...(item?.querySelectorAll('p') || [])].find(p => p.textContent.trim().startsWith('From '));
    return [id,v1Node(id)?.textContent.trim() || '',category,source?.textContent.trim(),edit,item];
  }).concat(person.extra).map(([id,value,...rest]) => [id,v1State.notes[id] || value,...rest]);
  const active = entries.filter(([id]) => !v1State.forgotten[id]);
  const target = v1Node(person.toggle);
  if (target) {
    const isOn = v1State.memory;
    if (!isOn) {
      const knob = v1Element('span');
      target.replaceChildren(knob);
      target.style.cssText = 'width:44px;height:26px;border-radius:20px;background:#e2dfe0;padding:2px';
      knob.style.cssText = 'display:block;width:22px;height:22px;border-radius:50%;background:white';
    }
    v1Clickable(target,'Use memory',() => { v1State.memory = !isOn; v1Save(); v1Render(); v1Node(person.toggle)?.focus(); });
    target.setAttribute('role','switch');
    target.setAttribute('aria-checked',String(isOn));
  }
  v1Bind(person.tabs[0],'Clare · Mom',() => v1Go('mom'),1);
  v1Bind(person.tabs[1],'Bonnie · Baby',() => v1Go('baby'),1);
  v1Bind(person.back,'Back to conversation',v1LeaveMemory);
  if (entries.some(([id]) => v1State.notes[id] || v1State.forgotten[id])) {
    v1Put(person.summary,active.slice(0,4).map(([,value]) => value.replace(/[.!?]$/,'') + '.').join(' ') || 'No saved memories.');
  }
  for (const entry of entries) {
    const [id,value,,,edit,item] = entry;
    if (!item) continue;
    if (v1State.forgotten[id]) { item.hidden = true; continue; }
    v1Put(id,value);
    v1Bind(edit,'Manage memory: ' + value,() => v1MemoryMenu(entry,v1Render));
  }
  const list = category => {
    const content = v1Element('div');
    const matches = active.filter(([, ,tag]) => category === 'All' || tag === category);
    if (!matches.length) content.append(v1Element('p','No saved memories in this category.'));
    for (const entry of matches) {
      const [,value,tag,source] = entry;
      const line = v1Element('p');
      line.append(v1Element('strong',value),v1Element('br'),v1Element('small',[tag,source].filter(Boolean).join(' · ')));
      content.append(line,v1MemoryAction('Manage',() => v1MemoryMenu(entry,v1Render)));
      if (tag === 'Milestones') content.append(v1MemoryAction('View in My Diary',() => v1Go('diary')));
    }
    v1Dialog(category + ' · ' + person.name,content);
  };
  for (const [id,category] of person.options) {
    const count = active.filter(([, ,tag]) => category === 'All' || tag === category).length;
    v1Put(id,category + ' ' + count);
    v1Bind(id,category,() => list(category),1);
  }
  v1Put(person.see,'See all ' + active.length + ' about ' + person.name + ' ›');
  v1Bind(person.see,'See all memory entries',() => list('All'));
}

// Refresh the walkthrough from Home. Explicit scenario links still open their requested screen.
if (history.state?.cozieViewSwitch) {
  history.replaceState(null, '');
} else if (!v1InSheet && location.hash && location.hash !== '#device' &&
    !v1FullscreenChatScenes.has(location.hash.replace(/^#v1\//, '')) &&
    performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  history.replaceState(null,'',location.pathname + location.search);
}
v1Render();
