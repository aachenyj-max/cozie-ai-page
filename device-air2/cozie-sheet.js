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
      <button type="button" class="cozie-sheet-expand" aria-label="Expand conversation" hidden><img src="./assets/cozie-sheet-figma-expand.png" alt=""></button>
      <button type="button" class="cozie-sheet-close" aria-label="Close Cozie AI"><img src="./assets/cozie-sheet-close.svg" alt=""></button>
      <iframe class="cozie-sheet-frame" title="Cozie AI conversation"></iframe>
      <span tabindex="0" class="cozie-sheet-focus-end"></span>
    </section>`;
  shell.append(layer);

  const scrim = layer.querySelector('.cozie-sheet-scrim');
  const sheet = layer.querySelector('.cozie-sheet');
  const close = layer.querySelector('.cozie-sheet-close');
  const expand = layer.querySelector('.cozie-sheet-expand');
  const closeIcon = close.querySelector('img');
  const grip = layer.querySelector('.cozie-sheet-grip');
  const frame = layer.querySelector('iframe');
  const frameUrl = new URL(location.href);
  if (frameUrl.searchParams.get('cozie') === 'report-demo') frameUrl.searchParams.set('reportDemo', '1');
  frameUrl.searchParams.set('cozie', 'sheet');
  frameUrl.hash = 'v1/intro';
  const frameOrigin = frameUrl.protocol === 'file:' ? '*' : frameUrl.origin;

  let opener;
  let drag;
  let dockPress;
  let ignoreDockClick = false;
  let background = [];
  let frameReady = false;
  let pendingSession;
  let pendingGuideEntry = '';
  let hasPendingSession = false;

  frame.addEventListener('load', () => {
    frameReady = true;
    sendSession();
  });
  frame.src = frameUrl.href;

  function sendSession() {
    if (!frameReady || !hasPendingSession || layer.inert) return;
    frame.contentWindow.postMessage({
      type:'cozie-pump-session', id:pendingSession, guideEntry:pendingGuideEntry, rabbitToolbar:sheet.classList.contains('cozie-rabbit-sheet')
    }, frameOrigin);
    pendingSession = null;
    hasPendingSession = false;
  }

  function setSheetLayout(fullscreen, compactToolbar) {
    shell.classList.toggle('cozie-sheet-fullscreen', fullscreen);
    sheet.classList.toggle('cozie-rabbit-sheet', compactToolbar);
    closeIcon.src = compactToolbar ? './assets/cozie-sheet-figma-close.svg' : './assets/cozie-sheet-close.svg';
    expand.hidden = !compactToolbar;
  }

  function openSheet(button, fullscreen = button.classList.contains('cozie-dock-entry')) {
    if (layer.classList.contains('is-open')) return;
    opener = button;
    const rabbitToolbar = button.matches('.cozie-control-entry, [data-cozie-guide-notice]');
    setSheetLayout(fullscreen, rabbitToolbar);
    background = [...shell.children, ...document.querySelectorAll('.cozie-scenarios, .demo-trigger-root')]
      .filter(element => element !== layer && !element.inert);
    for (const element of background) element.inert = true;
    layer.inert = false;
    layer.classList.add('is-open');
    shell.classList.add('cozie-sheet-open');
    if (sheet.classList.contains('cozie-sheet-history-open')) frame.focus({ preventScroll: true });
    else close.focus({ preventScroll: true });
    pendingSession = button.classList.contains('cozie-control-entry') && state.running ? (state.air2ActiveSessionId || null) : null;
    pendingGuideEntry = button.dataset.cozieGuideNotice || '';
    sheet.classList.toggle('cozie-device-guide-sheet', pendingGuideEntry === 'device');
    hasPendingSession = true;
    if (pendingGuideEntry === 'device') window.PumpBeginnerGuide.finishSkipNotice(state.controlNotice);
    if (button.hasAttribute('data-pump-start-notice') && ['pumping-start','start-warning'].includes(state.controlNotice?.kind)) {
      state.controlNotice = null;
      v4View();
    }
    sendSession();
  }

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
  window.addEventListener('device-assistant-open-cozie', event => openSheet(event.detail, true));
  expand.addEventListener('click', () => {
    if (layer.inert || expand.hidden) return;
    setSheetLayout(true, false);
    // Switch the toolbar without reopening the conversation or setting its session again.
    if (frameReady) frame.contentWindow.postMessage({type:'cozie-sheet-toolbar', compact:false}, frameOrigin);
    close.focus({preventScroll:true});
  });
  close.addEventListener('click', closeSheet);
  scrim.addEventListener('click', closeSheet);
  layer.querySelector('.cozie-sheet-focus-end').addEventListener('focus', () => {
    if (sheet.classList.contains('cozie-sheet-history-open')) frame.focus();
    else (expand.hidden ? close : expand).focus();
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSheet();
    if (event.key === 'Tab' && event.shiftKey && document.activeElement === (expand.hidden ? close : expand)) {
      event.preventDefault();
      frame.contentWindow.focus();
      frame.contentWindow.postMessage('cozie-sheet-focus-last', '*');
    }
  });
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow) return;
    if (event.data === 'cozie-sheet-close') closeSheet();
    if (event.data === 'cozie-open-getting-started-guide' && pendingGuideEntry === 'pump' && !layer.inert) {
      closeSheet();
      window.PumpBeginnerGuide.start({remindOnSkip:false});
    }
    if (event.data === 'cozie-open-device-quick-guide' && pendingGuideEntry === 'device' && !layer.inert) {
      closeSheet();
      window.dispatchEvent(new Event('device-assistant-open-quick-guide'));
    }
    if (event.data?.type === 'cozie-sheet-history') {
      sheet.classList.toggle('cozie-sheet-history-open', event.data.open === true);
    }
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
