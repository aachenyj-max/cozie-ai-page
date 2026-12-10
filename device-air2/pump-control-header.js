function pumpControlNotice() {
  const notice = state.controlNotice;
  if (notice?.kind === 'pumping-start') return state.running && !state.modal ? notice : null;
  if (notice?.kind === 'start-warning') return !state.modal ? notice : null;
  return notice?.kind === 'guide-skip' || notice?.kind === 'start-blocked' ? notice : null;
}

function pumpControlHeader() {
  const notice = pumpControlNotice();
  const startWarning = notice?.kind === 'start-warning';
  const guideNotice = notice?.kind === 'guide-skip';
  const pumpingStart = notice?.kind === 'pumping-start';
  const deviceGuide = guideNotice && notice.entry === 'device';
  const age = notice ? Math.max(0, Date.now() - (notice.startedAt ?? notice.id)) : 0;
  const animate = notice && age < 600;
  const exitAge = Date.now() - (state.guideNoticeEndedAt || 0);
  const guideExit = !notice && exitAge < 380;
  const chatEntry = `data-cozie-sheet aria-haspopup="dialog" aria-controls="cozie-sheet"`;
  const actions = notice ? `<button type="button" class="cozie-control-entry pump-control-active-rabbit pump-alert-rabbit"
      ${chatEntry}${pumpingStart || startWarning ? ' data-pump-start-notice' : ''}${guideNotice ? ` data-cozie-guide-notice="${deviceGuide ? 'device' : 'pump'}"` : ' aria-describedby="pump-reminder-copy"'} aria-label="${guideNotice ? 'Open Cozie AI and find the Getting Started Guide' : 'Open Cozie AI'}">
      <img src="${deviceGuide || startWarning ? './assets/device-assistant/reminder-rabbit.png' : './assets/cozie-ip-neutral.png'}" alt="">
    </button>` : `<div class="pump-control-header-actions">
      ${v4CozieEntry({glass:true})}
      <button type="button" aria-label="Settings"><img class="pump-header-settings-icon" src="./assets/pump-header-settings.svg" alt=""></button>
    </div>`;
  const layout = startWarning ? ' pump-control-header-start-warning' : guideNotice ? ' pump-control-header-guide-notice' : notice ? ' pump-control-header-start-notice' : state.running && !state.paused ? ' pump-control-header-running' : '';
  const title = startWarning ? `<div class="pump-start-warning" data-variant="${notice.variant}">
    <img src="./assets/pump-start-warning.svg" alt="" width="14" height="14">
    <p id="pump-reminder-copy" role="status">${notice.text}</p>
    <button type="button" data-dismiss-pump-start-warning aria-label="Dismiss pumping warning">
      <img src="./assets/pump-start-warning-close.svg" alt="" width="18" height="18">
    </button>
  </div>` : '<h1>Pump Control</h1>';
  return `<header class="v4-top pump-control-header${layout}${animate ? ' pump-alert-entering' : ''}${guideExit ? ' pump-guide-exiting' : ''}"${notice ? ` style="--pump-alert-age:${age}ms"` : guideExit ? ` style="--pump-guide-exit-age:${exitAge}ms"` : ''}>
    ${v4Back('home')}${title}${actions}
  </header>`;
}

document.querySelector('#demo').addEventListener('click', event => {
  if (!event.target.closest('[data-dismiss-pump-start-warning]') || state.controlNotice?.kind !== 'start-warning') return;
  state.controlNotice = null;
  v4View();
  document.querySelector('#demo .pump-control-header [data-cozie-sheet]')?.focus({preventScroll:true});
});
