window.PumpControlAlerts = (() => {
  const alerts = [
    {at:20, kind:'leak', title:'Air leak detected'},
    {at:60, kind:'level', title:'Suction differs from usual'}
  ];
  const active = () => state.running;
  let current;
  let queued;
  let next = 0;
  let lastTime = -1;
  let sequence = 0;

  function raise(alert, linkedLeak = false) {
    const model = window.Air2PumpModels.current();
    let context = {kind:alert.kind, model:model.name};
    let text = 'Pause and reseat the cups. Check that they sit flush before resuming.';
    if (alert.kind === 'level') {
      // Typical level from the prototype's sample sessions.
      const usual = model.demoUsualLevel;
      const left = state.levelL;
      const right = state.levelR;
      const leftDiff = Math.abs(left - usual);
      const rightDiff = Math.abs(right - usual);
      if (Math.max(leftDiff, rightDiff) < 3) return false;
      const side = left === right ? 'both' : leftDiff >= rightDiff ? 'left' : 'right';
      const level = side === 'right' ? right : left;
      const location = side === 'both' ? 'Both sides are' : side === 'left' ? 'The left side is' : 'The right side is';
      text = `${location} at level ${level}. You usually use level ${usual} in this mode. Check what feels comfortable.`;
      context = {...context, side, level, usual};
    }
    const notice = {id:String(++sequence), title:alert.title, text, context, linkedLeak};
    if (current && alert.kind === 'level') {
      queued = notice;
      return false;
    }
    current = {...notice, since:performance.now()};
    return true;
  }

  function sync() {
    if (!active() || state.timer < lastTime) {
      const changed = Boolean(current);
      reset();
      return changed;
    }
    lastTime = state.timer;
    if (current?.linkedLeak && !hasLeakWarning()) {
      nextAlert();
      return true;
    }
    if (state.paused || state.page !== 'control' || state.modal || state.controlNotice) return false;
    const alert = alerts[next];
    if (!alert || state.timer < alert.at) return false;
    next += 1;
    return raise(alert);
  }

  function reset() {
    current = null;
    queued = null;
    next = 0;
    lastTime = -1;
  }

  function hasLeakWarning() {
    return state.controlNotice?.kind === 'leak' && state.controlNotice.phase === 'warning';
  }

  function nextAlert() {
    current = queued ? {...queued, since:performance.now()} : null;
    queued = null;
  }

  function triggerLeak(linkedLeak = false) {
    if (!active() || (state.paused && !linkedLeak)) return false;
    if (next === 0) next = 1;
    return raise(alerts[0], linkedLeak);
  }

  function take(id) {
    if (!active() || !current || current.id !== id) return null;
    const event = {id, ...current.context};
    nextAlert();
    v4View();
    return event;
  }

  const host = document.querySelector('#demo');
  host.addEventListener('click', event => {
    if (!event.target.closest('[data-pump-alert-close]') || !current) return;
    nextAlert();
    v4View();
    host.querySelector('.pump-control-header [data-cozie-sheet]')?.focus({preventScroll:true});
  });
  return {sync, reset, triggerLeak, take, current:() => active() && (!current?.linkedLeak || hasLeakWarning()) ? current : null};
})();

function pumpControlAlertMarkup(alert, chatEntry) {
  return `<div class="pump-control-alert">
    <button type="button" class="pump-alert-open" ${chatEntry} aria-label="Ask Cozie AI: ${alert.title}" aria-describedby="pump-alert-description">
      <span class="pump-alert-title"><span class="pump-alert-mark" aria-hidden="true">!</span><b>${alert.title}</b><i aria-hidden="true"></i></span>
      <span id="pump-alert-description">${alert.text}</span>
    </button>
    <button type="button" data-pump-alert-close aria-label="Dismiss notification"><img src="./assets/cozie-sheet-close.svg" alt=""></button>
  </div>`;
}

function pumpControlHeader() {
  const alert = window.PumpControlAlerts.current();
  const age = alert ? Math.max(0, performance.now() - alert.since) : 0;
  const animate = alert && age < 600;
  const chatEntry = `data-cozie-sheet aria-haspopup="dialog" aria-controls="cozie-sheet"${alert ? ` data-pump-control-alert="${alert.id}"` : ''}`;
  const actions = state.running ? `<button type="button" style="--rabbit-sweep-offset:${-(performance.now() % 3800)}ms" class="cozie-control-entry pump-control-active-rabbit ${alert ? 'pump-alert-rabbit' : 'pump-running-rabbit'}"
      ${chatEntry} aria-label="${alert ? 'Ask Cozie AI about this notification' : 'Open Cozie AI'}">
      <img src="./assets/cozie-ip-neutral.png" alt="">
    </button>` : `<div class="pump-control-header-actions">
      ${v4CozieEntry({glass:true})}
      <button type="button" aria-label="Settings">${r2IconStack('r2-settings',['control-setting-a.svg','control-setting-b.svg'])}</button>
    </div>`;
  return `<header class="v4-top pump-control-header${alert ? ' pump-control-header-alert' : ''}${animate ? ' pump-alert-entering' : ''}"${alert ? ` style="--pump-alert-age:${age}ms"` : ''}>
    ${v4Back('home')}${alert ? pumpControlAlertMarkup(alert,chatEntry) : '<h1>Pump Control</h1>'}${actions}
  </header>`;
}
