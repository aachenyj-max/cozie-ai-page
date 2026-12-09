(() => {
  const shell = document.querySelector('#air2-phone-shell');
  const demo = document.querySelector('#demo');
  const layer = document.createElement('div');
  layer.className = 'cozie-sheet-layer';
  layer.inert = true;
  layer.innerHTML = `
    <div class="cozie-sheet-scrim" aria-hidden="true"></div>
    <section id="cozie-sheet" class="cozie-sheet" role="dialog" aria-modal="true" aria-label="Cozie AI">
      <div class="cozie-sheet-grip" aria-hidden="true"></div>
      <button type="button" class="cozie-sheet-expand" aria-label="Expand conversation" aria-pressed="false">⛶</button>
      <button type="button" class="cozie-sheet-close" aria-label="Close Cozie AI"><img src="./assets/cozie-sheet-close.svg" alt=""></button>
      <iframe class="cozie-sheet-frame" title="Cozie AI conversation"></iframe>
      <span tabindex="0" class="cozie-sheet-focus-end"></span>
    </section>`;
  shell.append(layer);

  const scrim = layer.querySelector('.cozie-sheet-scrim');
  const sheet = layer.querySelector('.cozie-sheet');
  const close = layer.querySelector('.cozie-sheet-close');
  const grip = layer.querySelector('.cozie-sheet-grip');
  const frame = layer.querySelector('iframe');
  const frameUrl = new URL(location.href);
  frameUrl.searchParams.set('cozie', 'sheet');
  frameUrl.hash = 'v1/intro';
  const frameOrigin = frameUrl.protocol === 'file:' ? '*' : frameUrl.origin;

  let opener;
  let drag;
  let dockPress;
  let ignoreDockClick = false;
  let background = [];
  let frameReady = false;
  let pendingAlert;
  let pendingSession;
  let hasPendingSession = false;

  function sendAlert() {
    if (!frameReady || !pendingAlert || layer.inert) return;
    frame.contentWindow.postMessage({type:'cozie-pump-alert', alert:pendingAlert}, frameOrigin);
    pendingAlert = null;
  }

  frame.addEventListener('load', () => {
    frameReady = true;
    sendSession();
    sendAlert();
  });
  frame.src = frameUrl.href;

  function sendSession() {
    if (!frameReady || !hasPendingSession || layer.inert) return;
    frame.contentWindow.postMessage({type:'cozie-pump-session', id:pendingSession}, frameOrigin);
    pendingSession = null;
    hasPendingSession = false;
  }

  function openSheet(button) {
    if (layer.classList.contains('is-open')) return;
    opener = button;
    shell.classList.toggle('cozie-sheet-fullscreen', button.classList.contains('cozie-dock-entry'));
    background = [...shell.children, ...document.querySelectorAll('.cozie-scenarios, .demo-trigger-root')]
      .filter(element => element !== layer && !element.inert);
    for (const element of background) element.inert = true;
    layer.inert = false;
    layer.classList.add('is-open');
    shell.classList.add('cozie-sheet-open');
    close.focus({ preventScroll: true });
    pendingSession = button.classList.contains('cozie-control-entry') && state.running ? (state.air2ActiveSessionId || null) : null;
    hasPendingSession = true;
    sendSession();
    if (button.dataset.pumpControlAlert) pendingAlert = window.PumpControlAlerts?.take(button.dataset.pumpControlAlert);
    sendAlert();
  }

  layer.querySelector('.cozie-sheet-expand').addEventListener('click', function () {
    const expanded = shell.classList.toggle('cozie-sheet-fullscreen');
    this.setAttribute('aria-pressed', String(expanded));
    this.setAttribute('aria-label', expanded ? 'Collapse conversation' : 'Expand conversation');
  });

  function closeSheet() {
    if (!layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open');
    shell.classList.remove('cozie-sheet-open');
    layer.inert = true;
    for (const element of background) element.inert = false;
    const target = opener.isConnected ? opener : demo.querySelector('[data-cozie-sheet]');
    target?.focus({ preventScroll: true });
  }

  demo.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreDockClick = false;
    const button = event.target.closest('.cozie-dock-entry[data-cozie-sheet]');
    if (!button) return;
    dockPress = { button, id: event.pointerId, x: event.clientX, y: event.clientY };
    button.setPointerCapture(event.pointerId);
  });
  demo.addEventListener('pointerup', event => {
    if (event.pointerId !== dockPress?.id) return;
    const { button, x, y } = dockPress;
    dockPress = undefined;
    const rise = y - event.clientY;
    const sideways = Math.abs(event.clientX - x);
    ignoreDockClick = Math.hypot(rise, sideways) > 12;
    if (rise >= 30 && rise > sideways) openSheet(button);
  });
  demo.addEventListener('lostpointercapture', event => {
    if (event.pointerId === dockPress?.id) dockPress = undefined;
  });
  demo.addEventListener('click', event => {
    const button = event.target.closest('[data-cozie-sheet]');
    if (!button) return;
    if (button.classList.contains('cozie-dock-entry') && event.detail && ignoreDockClick) return;
    openSheet(button);
  });
  close.addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);
  layer.querySelector('.cozie-sheet-focus-end').addEventListener('focus', () => close.focus());
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSheet();
    if (event.key === 'Tab' && event.shiftKey && document.activeElement === close) {
      event.preventDefault();
      frame.contentWindow.focus();
      frame.contentWindow.postMessage('cozie-sheet-focus-last', '*');
    }
  });
  window.addEventListener('message', event => {
    if (event.source === frame.contentWindow && event.data === 'cozie-sheet-close') closeSheet();
  });

  grip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, y: event.clientY, time: event.timeStamp };
    grip.setPointerCapture(drag.id);
    layer.classList.add('is-dragging');
  });
  grip.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const distance = Math.max(0, event.clientY - drag.y);
    sheet.style.setProperty('--cozie-drag', distance + 'px');
    layer.style.setProperty('--cozie-scrim', String(.24 * Math.max(0, 1 - distance / sheet.offsetHeight)));
  });
  function endDrag(event) {
    if (event.pointerId !== drag?.id) return;
    const distance = event.clientY - drag.y;
    const quickSwipe = distance > 34 && distance / (event.timeStamp - drag.time) > .65;
    drag = null;
    layer.classList.remove('is-dragging');
    if (event.type === 'pointerup' && (distance > 88 || quickSwipe)) closeSheet();
    sheet.style.removeProperty('--cozie-drag');
    layer.style.removeProperty('--cozie-scrim');
  }
  grip.addEventListener('pointerup', endDrag);
  grip.addEventListener('pointercancel', endDrag);
  grip.addEventListener('lostpointercapture', endDrag);
})();
