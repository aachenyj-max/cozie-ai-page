(() => {
  if (parent === window) return;
  const expectedOrigin = location.protocol === 'file:' ? 'null' : location.origin;
  const postOrigin = expectedOrigin === 'null' ? '*' : expectedOrigin;
  const scenario = new URLSearchParams(location.search).get('demo');
  const homePreview = scenario === 'home-preview';
  const deviceSetup = scenario === 'device-setup';
  const pumping = scenario === 'pumping';
  const find = selector => document.querySelector(selector);
  let playback = 0;
  let initialized = false;
  let awaitingGuide = false;

  const style = document.createElement('style');
  style.textContent = `
    .demo-trigger-root { display:none !important; }
    #demo .beginner-guide [data-guide-next]:focus-visible { outline:none; }
    .report-demo-tap {
      position:fixed; z-index:20000; width:22px; height:22px; margin:-11px;
      border:2px solid white; border-radius:50%; background:#9f385b;
      box-shadow:0 0 0 4px #9f385b48; pointer-events:none;
      animation:report-demo-pulse 450ms ease-out both;
    }
    @keyframes report-demo-pulse {
      from { scale:.55; opacity:.9; }
      55% { scale:1.08; opacity:1; }
      to { scale:1.4; opacity:0; }
    }
    #demo .beginner-guide [data-guide-skip].report-skip-target {
      background:#fbe7ee; color:#770523; border-color:#ae5873;
      box-shadow:0 0 0 4px #ee9ca746;
    }
    #demo .beginner-guide [data-guide-skip].report-skip-pressed {
      background:#770523; color:white; transform:scale(.92);
    }
    @media (prefers-reduced-motion:no-preference) {
      #demo .beginner-guide .report-skip-target { transition:background .16s ease, transform .16s ease; }
      #demo .beginner-guide.report-guide-exit { animation:report-guide-exit .24s ease-out both; }
      #demo .v4-control.air2-warm-notice:has(.c36-guide-skip)::before {
        animation:report-reminder-in .36s ease-out both !important;
      }
      #demo .air2-warm-notice .c36-guide-skip {
        animation:report-reminder-in .32s ease-out both !important;
      }
    }
    @keyframes report-guide-exit { to { opacity:0; } }
    @keyframes report-reminder-in { from { opacity:0; } to { opacity:1; } }
    @media (prefers-reduced-motion:reduce) { .report-demo-tap { display:none; } }
  `;
  document.head.append(style);

  function post(type, step) {
    parent.postMessage({type, step}, postOrigin);
  }

  function camera(x = 0, y = 0, zoom = 1) {
    parent.postMessage({type:'report-demo-camera', camera:{x,y,zoom}}, postOrigin);
  }

  function focusOn(element, zoom) {
    const rect = element.getBoundingClientRect();
    camera(rect.left + rect.width / 2, rect.top + rect.height / 2, zoom);
  }

  function showGuide() {
    find('.cozie-sheet-layer.is-open .cozie-sheet-close')?.click();
    if (deviceSetup) window.dispatchEvent(new Event('device-assistant-demo'));
    else window.PumpBeginnerGuide.start();
  }

  function showPumpingControl() {
    Object.assign(state, {
      page:'control',
      modal:null,
      running:false,
      paused:false,
      timer:0,
      controlNotice:null
    });
    window.Air2PumpModels.select('v3-pro');
    window.v4View();
  }

  function showInitialState() {
    if (homePreview) {
      find('.da-selection-back')?.click();
      find('.d4-add[aria-expanded="true"]')?.click();
      if (location.hash !== '#v1/nudge') location.hash = 'v1/nudge';
      return;
    }
    if (pumping) showPumpingControl();
    else showGuide();
  }

  function showTap(button) {
    const rect = button.getBoundingClientRect();
    const pulse = document.createElement('span');
    pulse.className = 'report-demo-tap';
    pulse.style.left = rect.left + rect.width / 2 + 'px';
    pulse.style.top = rect.top + rect.height / 2 + 'px';
    document.body.append(pulse);
    setTimeout(() => pulse.remove(), 480);
  }

  function tap(selector) {
    const button = find(selector);
    if (!button) throw new Error('Missing demo control: ' + selector);
    showTap(button);
    button.click();
  }

  function reopenFromCozie(schedule, entry) {
    const rabbit = find(`.pump-control-header [data-cozie-guide-notice="${entry}"]`);
    if (!rabbit) throw new Error('Cozie notice button not found');
    showTap(rabbit);
    rabbit.click();
    post('report-demo-step', deviceSetup ? 3 : 2);
    schedule(1250, () => {
      find('.cozie-sheet-layer.is-open .cozie-sheet-frame')?.contentWindow.postMessage({type:'report-demo-locate-guide'}, postOrigin);
    });
    schedule(6100, () => camera());
    schedule(6900, () => {
      const frame = find('.cozie-sheet-layer.is-open .cozie-sheet-frame');
      if (!frame) throw new Error('Cozie sheet did not open');
      awaitingGuide = true;
      frame.contentWindow.postMessage({type:'report-demo-click-guide'}, postOrigin);
      schedule(2000, () => {
        if (awaitingGuide) post('report-demo-error');
      });
    });
  }

  function playDeviceSetup(schedule) {
    function zoomTap(delay, selector, target, zoom, next) {
      schedule(delay, () => {
        const element = find(target);
        if (!element) throw new Error('Missing demo focus: ' + target);
        focusOn(element, zoom);
        schedule(800, () => {
          tap(selector);
          camera();
          next?.();
        });
      });
    }

    zoomTap(900, '.da-discovery [data-da="connect"]', '.da-discovery', 1.14);
    schedule(3300, () => tap('[data-da="connected"]'));
    zoomTap(5700, '[data-da="welcome"]', '.da-quick-guide', 1.22, () => post('report-demo-step', 1));
    schedule(8350, () => tap('.da-actions [data-da="detail"]'));
    schedule(10150, () => tap('[data-da="last"]'));
    zoomTap(11900, '.da-toolbar [data-da="skip"]', '.da-toolbar [data-da="skip"]', 1.25, () => {
      post('report-demo-step', 2);
      schedule(1150, () => {
        const rabbit = find('.pump-control-header [data-cozie-guide-notice="device"]');
        if (rabbit) focusOn(rabbit, 1.22);
      });
      schedule(3200, () => camera());
      schedule(3850, () => reopenFromCozie(schedule, 'device'));
    });
  }

  function fastForwardPumpingClock(onComplete) {
    const run = playback;
    const clock = find('#demo .v3-pro-clock');
    if (!clock) throw new Error('Pumping clock not found');
    const start = performance.now();
    const duration = 10000;
    const from = state.timer;
    const target = 30 * 60 + 1;
    const clockRate = window.Air2PumpModels.current().demoClockRate;
    const normalAdvance = clockRate * (duration / 1000);
    const fastAdvance = target - from - normalAdvance;

    function tick(now) {
      if (run !== playback) return;
      const progress = Math.min(1, (now - start) / duration);
      // Ease in and out at the pump clock's usual rate.
      const eased = progress * progress * (3 - 2 * progress);
      const next = Math.floor(from + normalAdvance * progress + fastAdvance * eased);
      if (next > state.timer) {
        state.timer = next;
        clock.textContent = time(next);
      }
      if (progress < 1) requestAnimationFrame(tick);
      else onComplete();
    }

    requestAnimationFrame(tick);
  }

  function playPumping(schedule) {
    function showWarning(trigger, step) {
      if (!window.Air2DemoTriggers.trigger(trigger)) {
        throw new Error('Could not play pumping trigger: ' + trigger);
      }
      post('report-demo-step', step);
    }

    schedule(800, () => tap('#demo [data-v4="start"]'));
    schedule(6200, () => showWarning('start-low-battery', 1));
    schedule(11600, () => {
      fastForwardPumpingClock(() => schedule(0, () => {
        showWarning('start-over-30-minutes', 2);
        schedule(5400, () => post('report-demo-step', 3));
      }));
    });
  }

  function playHomePreview(schedule) {
    schedule(1100, () => {
      const home = find('#cozie-v1')?.shadowRoot;
      const reminders = home?.querySelector('.postpartum-reminders');
      if (!reminders) throw new Error('Reminders card not found');
      focusOn(reminders, 1.08);
      post('report-demo-step', 0);
    });
    schedule(3000, () => {
      const start = find('#cozie-v1')?.shadowRoot?.querySelector('[data-home-action="reminder-0"]');
      if (!start) throw new Error('Add device reminder not found');
      showTap(start);
      start.click();
      camera();
    });
    schedule(3900, () => {
      const add = find('.d4-add');
      if (!add) throw new Error('Device menu button not found');
      focusOn(add, 1.22);
    });
    schedule(4550, () => tap('.d4-add'));
    schedule(5550, () => {
      tap('[data-d4-menu="add"]');
      camera();
      post('report-demo-step', 1);
    });
  }

  function play() {
    const run = ++playback;
    awaitingGuide = false;
    const schedule = (delay, action) => setTimeout(() => {
      if (run !== playback) return;
      try { action(); } catch (error) {
        playback++;
        post('report-demo-error');
        console.error(error);
      }
    }, delay);
    camera();
    showInitialState();
    if (homePreview) {
      post('report-demo-step', -1);
      schedule(0, () => playHomePreview(schedule));
      return;
    }
    post('report-demo-step', 0);
    if (pumping) {
      playPumping(schedule);
      return;
    }
    if (deviceSetup) {
      playDeviceSetup(schedule);
      return;
    }
    schedule(3300, () => {
      const skip = find('[data-guide-skip]');
      if (!skip) throw new Error('Skip button not found');
      const guide = skip.closest('.beginner-guide');
      skip.classList.add('report-skip-target');
      post('report-demo-step', 1);
      const cardBounds = skip.closest('.beginner-guide-card').getBoundingClientRect();
      const skipBounds = skip.getBoundingClientRect();
      camera(cardBounds.left + cardBounds.width / 2, skipBounds.top + skipBounds.height / 2, 1.22);

      schedule(650, () => {
        showTap(skip);
        skip.classList.add('report-skip-pressed');
      });
      schedule(1050, () => guide.classList.add('report-guide-exit'));
      schedule(1290, () => {
        camera();
        skip.click();
        schedule(1250, () => {
          const rabbit = find('[data-cozie-guide-notice]');
          if (rabbit) focusOn(rabbit, 1.24);
        });
        schedule(3900, () => camera());
        schedule(4600, () => reopenFromCozie(schedule, 'pump'));
      });
    });
  }

  window.addEventListener('message', event => {
    if (event.origin !== expectedOrigin) return;
    const sheetFrame = find('.cozie-sheet-layer.is-open .cozie-sheet-frame');
    if (sheetFrame && event.source === sheetFrame.contentWindow && event.data?.type === 'report-demo-guide-location') {
      const rect = sheetFrame.getBoundingClientRect();
      const {x, y} = event.data;
      if (Number.isFinite(x) && Number.isFinite(y)) {
        camera(rect.left + x * rect.width * (deviceSetup ? 1 : .3), rect.top + y * rect.height, 1.42);
      }
      return;
    }
    if (event.source === find('.cozie-sheet-frame')?.contentWindow && event.data?.type === 'report-demo-guide-clicked' && awaitingGuide) {
      awaitingGuide = false;
      camera();
      post('report-demo-step', deviceSetup ? 4 : 3);
      return;
    }
    if (event.source !== parent) return;
    if (event.data?.type === 'report-demo-init') {
      if (!initialized) showInitialState();
      initialized = true;
      post('report-demo-ready');
    }
    if (event.data?.type === 'report-demo-play') play();
    if (event.data?.type === 'report-demo-stop') {
      playback++;
      awaitingGuide = false;
      if (homePreview) showInitialState();
      if (pumping) showPumpingControl();
      find('.report-guide-exit')?.classList.remove('report-guide-exit');
      find('.report-skip-target')?.classList.remove('report-skip-target', 'report-skip-pressed');
    }
  });
})();
