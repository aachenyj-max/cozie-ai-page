(() => {
  if (parent === window) return;
  const expectedOrigin = location.protocol === 'file:' ? 'null' : location.origin;
  const postOrigin = expectedOrigin === 'null' ? '*' : expectedOrigin;
  const scenario = new URLSearchParams(location.search).get('demo');
  const homePreview = scenario === 'home-preview';
  const deviceSetup = scenario === 'device-setup';
  const pumping = scenario === 'pumping';
  const pumpingReport = scenario === 'pumping-report';
  const find = selector => document.querySelector(selector);
  let playback = 0;
  let initialized = false;
  let awaitingGuide = false;

  if (pumpingReport) {
    // Feed a scripted recognition result through the real voice entry UI.
    window.SpeechRecognition = class {
      start() { this.onaudiostart?.(); }
      stop() {
        const result = [{transcript:'左边 3.4 盎司，右边 4.4 盎司'}];
        result.isFinal = true;
        this.onresult?.({resultIndex:0, results:[result]});
        this.onend?.();
      }
      abort() {}
    };
  }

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
    .report-demo-drag {
      position:fixed; z-index:20000; top:0; left:0; width:26px; height:26px;
      margin:-13px; border:2px solid white; border-radius:50%;
      background:#9f385bcc; box-shadow:0 0 0 4px #9f385b48; pointer-events:none;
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
    if (pumpingReport) return;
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

  function tap(selector, animate = true) {
    const button = find(selector);
    if (!button) throw new Error('Missing demo control: ' + selector);
    if (animate) showTap(button);
    button.click();
  }

  function reopenFromCozie(schedule, entry, jumpToGuide = false) {
    const rabbit = find(`.pump-control-header [data-cozie-guide-notice="${entry}"]`);
    if (!rabbit) throw new Error('Cozie notice button not found');
    if (!jumpToGuide) showTap(rabbit);
    rabbit.click();
    if (!jumpToGuide) post('report-demo-step', deviceSetup ? 3 : 2);
    schedule(1250, () => {
      find('.cozie-sheet-layer.is-open .cozie-sheet-frame')?.contentWindow.postMessage({type:'report-demo-locate-guide'}, postOrigin);
    });
    schedule(jumpToGuide ? 1850 : 6100, () => camera());
    schedule(jumpToGuide ? 2350 : 6900, () => {
      const frame = find('.cozie-sheet-layer.is-open .cozie-sheet-frame');
      if (!frame) throw new Error('Cozie sheet did not open');
      awaitingGuide = true;
      frame.contentWindow.postMessage({type:'report-demo-click-guide'}, postOrigin);
      schedule(2000, () => {
        if (awaitingGuide) post('report-demo-error');
      });
    });
  }

  function playDeviceSetup(schedule, from) {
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

    if (from > 0) {
      tap('.da-discovery [data-da="connect"]', false);
      tap('[data-da="connected"]', false);
    }
    if (from > 1) {
      tap('[data-da="welcome"]', false);
      tap('.da-actions [data-da="detail"]', false);
      tap('[data-da="last"]', false);
    }
    if (from > 2) {
      tap('.da-toolbar [data-da="skip"]', false);
      schedule(500, () => reopenFromCozie(schedule, 'device', from === 4));
      return;
    }

    const offset = [0, 5200, 11400][from];
    if (from === 0) {
      zoomTap(900, '.da-discovery [data-da="connect"]', '.da-discovery', 1.14);
      schedule(3300, () => tap('[data-da="connected"]'));
    }
    if (from <= 1) {
      zoomTap(5700 - offset, '[data-da="welcome"]', '.da-quick-guide', 1.22, () => post('report-demo-step', 1));
      schedule(8350 - offset, () => tap('.da-actions [data-da="detail"]'));
      schedule(10150 - offset, () => tap('[data-da="last"]'));
    }
    zoomTap(11900 - offset, '.da-toolbar [data-da="skip"]', '.da-toolbar [data-da="skip"]', 1.25, () => {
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

  function playPumping(schedule, from) {
    function showWarning(trigger, step) {
      if (!window.Air2DemoTriggers.trigger(trigger)) {
        throw new Error('Could not play pumping trigger: ' + trigger);
      }
      post('report-demo-step', step);
    }

    function warnOverThirtyMinutes() {
      showWarning('start-over-30-minutes', 2);
      schedule(5400, () => post('report-demo-step', 3));
    }

    if (from === 0) {
      post('report-demo-step', 0);
      schedule(800, () => tap('#demo [data-v4="start"]'));
    } else {
      tap('#demo [data-v4="start"]', false);
    }
    if (from <= 1) {
      const offset = from === 1 ? 5700 : 0;
      schedule(6200 - offset, () => showWarning('start-low-battery', 1));
      schedule(11600 - offset, () => fastForwardPumpingClock(() => schedule(0, warnOverThirtyMinutes)));
      return;
    }
    state.timer = from === 3 ? 30 * 60 + 1 : 30 * 60 - 1;
    window.v4View();
    schedule(450, () => {
      if (from === 2) warnOverThirtyMinutes();
      else {
        if (!window.Air2DemoTriggers.trigger('start-over-30-minutes')) {
          throw new Error('Could not play pumping dismissal');
        }
        post('report-demo-step', 3);
        schedule(650, () => tap('[data-dismiss-pump-start-warning]'));
      }
    });
  }

  function showPumpingReport() {
    find('.report-header [data-report="done"]')?.click();
    window.Air2PumpModels.select('air-2');
    Object.assign(state, {
      page:'control', modal:null, timer:0, running:true, paused:false,
      milkL:0, milkR:0, mode:'stimulation', auto:false, selectedProgram:null,
      stoppedSides:{l:false, r:false}, controlNotice:null, levelL:2, levelR:2,
      air2ActiveSessionId:'report-demo-sample', logOriginPage:null
    });
    const report = window.Air2Report;
    const duration = 18 * 60 + 38;
    const flow = [0,.04,.92,1.20,.94,1.03,.73,.63,.56,.49,.45,.38,.34,.29,.24,.19,.15,.09,.04,.07,.16,.41,.23,.13,.39,.22,.61,.37,.15,.27,.13,.08,.05,.03,.01,0];
    const total = flow.reduce((sum, value) => sum + value, 0);
    let volume = 0;
    report.start(state);
    flow.forEach((value, index) => {
      state.timer = Math.round(index * duration / (flow.length - 1));
      volume += value;
      state.milkL = 3.4 * volume / total;
      state.milkR = 4.4 * volume / total;
      if (index === 2 || index === 21) report.letdown(state);
      report.sample(state, true);
      if (index === 7 || index === 30) report.endLetdown(state, 'phase');
      if (index === 6 || index === 23) {
        state.mode = index === 6 ? 'expression' : 'mixed';
        state.levelL = state.levelR = index === 6 ? 4 : 3;
        report.sample(state);
      }
    });
    Object.assign(state, {running:false, modal:'log'});
    window.v4View();
  }

  function playPumpingReport(schedule, from) {
    const scroll = (selector, duration = 0) => {
      const target = find(selector);
      if (!target) throw new Error('Missing pumping report section: ' + selector);
      const pane = target.closest('.report-scroll');
      const headerBottom = find('.air2-report .report-header').getBoundingClientRect().bottom;
      const start = pane.scrollTop;
      const end = Math.max(0, Math.min(pane.scrollHeight - pane.clientHeight,
        start + target.getBoundingClientRect().top - headerBottom - 14));
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!duration || reduceMotion) {
        pane.scrollTo({top:end, behavior:reduceMotion ? 'instant' : 'smooth'});
        return;
      }
      const run = playback;
      const startedAt = performance.now();
      function frame(now) {
        if (run !== playback || !pane.isConnected) return;
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        pane.scrollTop = start + (end - start) * eased;
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };
    showPumpingReport();
    const offset = [0, 2150, 5650, 9350, 14750][from];
    const step = (index, delay, action) => {
      if (index < from) return;
      schedule(delay - offset, () => {
        action?.();
        post('report-demo-step', index);
      });
    };
    step(0, 0);
    step(1, 2600, () => {
      animatePumpingAmount();
    });
    step(2, 6100, () => {
      tap('.air2-report .r47-voice-icon');
    });
    if (from <= 2) schedule(8100 - offset, () => tap('.air2-report .r47-voice-icon'));
    step(3, 9800, () => {
      scroll('.report-pattern-title', 780);
    });
    if (from <= 3) schedule(11600 - offset, () => {
      tap('.report-letdowns > summary');
      scroll('.report-letdowns');
    });
    step(4, 15200, () => {
      if (from === 4) tap('.report-letdowns > summary', false);
      scroll('.report-stages-title');
    });
  }

  function animatePumpingAmount() {
    const vessel = find('.air2-report [data-r47-vessel="l"]');
    if (!vessel) throw new Error('Missing left milk amount control');
    const setAmount = value => window.air2DragLogAmount(vessel, value);
    const target = 4.6;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAmount(target);
      return;
    }
    const run = playback;
    const startAmount = state.milkL;
    const capacity = window.air2CapacityOz();
    const handle = vessel.querySelector('[data-r47-milk]').getBoundingClientRect();
    const height = vessel.querySelector('.r37-log-base').getBoundingClientRect().height;
    const x = handle.left + handle.width / 2;
    const y = handle.top + handle.height / 2;
    const marker = document.createElement('span');
    marker.className = 'report-demo-drag';
    marker.setAttribute('aria-hidden', 'true');
    document.body.append(marker);
    const startedAt = performance.now();
    function frame(now) {
      if (run !== playback || !vessel.isConnected) {
        marker.remove();
        return;
      }
      const progress = Math.min(1, (now - startedAt) / 1050);
      const eased = progress * progress * (3 - 2 * progress);
      const delta = (target - startAmount) * eased;
      marker.style.transform = `translate3d(${x}px,${y - delta / capacity * height}px,0)`;
      setAmount(startAmount + delta);
      if (progress < 1) requestAnimationFrame(frame);
      else marker.remove();
    }
    requestAnimationFrame(frame);
  }

  function playHomePreview(schedule, from) {
    function openDevice(animate) {
      const start = find('#cozie-v1')?.shadowRoot?.querySelector('[data-home-action="reminder-0"]');
      if (!start) throw new Error('Add device reminder not found');
      if (animate) showTap(start);
      start.click();
      camera();
    }

    if (from === 0) {
      schedule(1100, () => {
        const home = find('#cozie-v1')?.shadowRoot;
        const reminders = home?.querySelector('.postpartum-reminders');
        if (!reminders) throw new Error('Reminders card not found');
        focusOn(reminders, 1.08);
        post('report-demo-step', 0);
      });
      schedule(3000, () => openDevice(true));
    } else {
      openDevice(false);
    }
    const offset = from === 1 ? 3250 : 0;
    schedule(3900 - offset, () => {
      const add = find('.d4-add');
      if (!add) throw new Error('Device menu button not found');
      focusOn(add, 1.22);
      post('report-demo-step', 1);
    });
    schedule(4550 - offset, () => tap('.d4-add'));
    schedule(5550 - offset, () => {
      tap('[data-d4-menu="add"]');
      camera();
    });
  }

  function play(from = 0) {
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
    document.querySelectorAll('.report-demo-tap, .report-demo-drag').forEach(marker => marker.remove());
    camera();
    showInitialState();
    if (pumpingReport) {
      schedule(0, () => playPumpingReport(schedule, from));
      return;
    }
    if (homePreview) {
      post('report-demo-step', -1);
      schedule(0, () => playHomePreview(schedule, from));
      return;
    }
    if (pumping) {
      schedule(0, () => playPumping(schedule, from));
      return;
    }
    if (deviceSetup) {
      if (from === 0) post('report-demo-step', 0);
      schedule(0, () => playDeviceSetup(schedule, from));
      return;
    }
    if (from >= 2) {
      requestAnimationFrame(() => schedule(0, () => {
        tap('[data-guide-skip]', false);
        schedule(500, () => reopenFromCozie(schedule, 'pump', from === 3));
      }));
      return;
    }
    if (from === 0) post('report-demo-step', 0);
    schedule(from === 1 ? 400 : 3300, () => {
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
    if (event.data?.type === 'report-demo-play') play(event.data.step);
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
