/* Air 2 log sheet: model-aware capacity and independently layered vessel fill. */
(function () {
  var MODEL_CAPACITY_ML = { 'Air 2': 180, air2: 180 };
  var ML_PER_OZ = 29.5735;

  function capacityMl() {
    var model = state.deviceModel || state.model || 'Air 2';
    return Number(state.bowlCapacityMl) || MODEL_CAPACITY_ML[model] || 180;
  }

  function capacityOz() {
    return capacityMl() / ML_PER_OZ;
  }
  window.air2CapacityOz = capacityOz;

  function asset(name) {
    return r2Asset(name);
  }

  function vesselStyles(amount) {
    var fill = Math.max(0, Math.min(100, amount / capacityOz() * 100));
    return {
      '--fill': fill.toFixed(2) + '%',
      '--fill-px': (139 * fill / 100).toFixed(2) + 'px',
      '--knob-top': ((100 - fill) * 1.49).toFixed(2) + 'px'
    };
  }

  function vessel(side, amount, reportEditor, singleSide = false) {
    var safeAmount = Math.max(0, Math.min(reportEditor ? Math.round(capacityOz() * 100) / 100 : capacityOz(), Number(amount) || 0));
    var label = side === 'l' ? 'Left' : 'Right';
    var styles = Object.entries(vesselStyles(safeAmount)).map(function (entry) { return entry.join(':'); }).join(';');
    var control = reportEditor
      ? 'type="button" data-report-milk="' + side + '" role="slider" aria-label="' + label + ' milk amount" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="' + capacityOz().toFixed(2) + '" aria-valuenow="' + safeAmount.toFixed(2) + '"'
      : 'data-r47-milk="' + side + '" aria-label="Adjust ' + label.toLowerCase() + ' amount"';
    var number = reportEditor
      ? '<label class="v4-amount-number"><input type="number" name="' + side + '" aria-label="' + label + ' milk amount in ounces" inputmode="decimal" min="0" max="' + capacityOz().toFixed(2) + '" step="0.01" required value="' + safeAmount.toFixed(2) + '"><small>oz</small></label>'
      : '<p class="v4-amount-number">' + safeAmount.toFixed(1) + '<small>oz</small></p>';
    return '<div class="v4-vessel-wrap r47-log-wrap">' +
      '<div class="r37-log-vessel r47-log-' + side + '"' + (reportEditor ? '' : ' data-r47-vessel="' + side + '"') + ' style="' + styles + '">' +
        '<img class="r37-log-base" src="' + asset(side === 'l' ? 'log-l.svg' : 'log-r.svg') + '" alt="" draggable="false">' +
        '<span class="r37-log-fill" aria-hidden="true"><img src="' + asset('log-milk.svg') + '" alt=""></span>' +
        (singleSide ? '<span class="r47-single-side-label" aria-hidden="true">' + side.toUpperCase() + '</span>' : '') +
        '<button ' + control + '>' +
          '<img src="' + asset('log-up.svg') + '" alt="">' +
          '<img src="' + asset('log-down.svg') + '" alt="">' +
        '</button>' +
      '</div>' + number + '</div>';
  }

  function measure() {
    return '<div class="r47-measure" aria-label="Pump capacity scale"><b>' + capacityOz().toFixed(1) + ' oz</b>' +
      '<span>' + '<i></i>'.repeat(10) + '</span><b>0</b></div>';
  }

  window.air2LogAmounts = function (left, right, reportEditor, singleSide) {
    var voiceIcon = reportEditor ? '' :
      '<button type="button" class="r47-voice-icon" aria-label="Voice input" title="Start voice input" aria-pressed="false">' +
      '<span class="r47-voice-art" aria-hidden="true"><span class="r47-voice-art-base"></span><span class="r47-voice-art-top"></span><span class="r47-voice-art-center"></span><span class="r47-voice-art-left"></span><span class="r47-voice-art-bottom"></span></span>' +
      '<span class="r47-voice-symbol" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">' +
      '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>' +
      '</span>' +
      '<span class="r47-voice-details" aria-hidden="true"><span class="r47-voice-bars">' +
      Array.from({length:12}, (_, index) =>
        '<i style="--bar-index:' + index + ';--bar-peak:' + (3 + Math.random() * 10).toFixed(1) +
        'px;--bar-fall:' + (3 + Math.random() * 5).toFixed(1) + 'px"></i>'
      ).join('') + '</span></span></button>' +
      '<span class="r47-voice-status" lang="zh-CN" role="status"></span>';
    if (singleSide) {
      return '<div class="r47-log-amounts r47-single-amount">' + vessel(singleSide, singleSide === 'l' ? left : right, reportEditor, true) +
        measure() + voiceIcon + '</div>';
    }
    return '<div class="r47-log-amounts">' + vessel('l', left, reportEditor) + measure() +
      vessel('r', right, reportEditor) + voiceIcon + '</div>';
  };
  window.air2PaintLogVessel = function (vessel, amount) {
    Object.entries(vesselStyles(amount)).forEach(function (entry) {
      vessel.style.setProperty(entry[0], entry[1]);
    });
  };

  function durationLabel(total) {
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ' min' + (seconds ? ' ' + seconds + ' sec' : '');
  }

  function durationPicker(total) {
    var minutes = Math.floor(total / 60);
    var wheel = function (label, unit, max, value) {
      var rows = Array.from({length:max + 1}, function (_, i) {
        return '<div class="r47-wheel-option" data-r47-value="' + i + '">' +
          String(i).padStart(2, '0') + '<small>' + unit + '</small></div>';
      });
      return '<div class="r47-wheel" data-r47-wheel="' + unit + '" tabindex="0" role="spinbutton" aria-label="' +
        label + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + value + '" aria-valuetext="' + value + ' ' + unit + '">' +
        rows.join('') + '</div>';
    };
    return '<div class="r47-duration-picker">' +
      '<button type="button" class="v4-duration" data-r47-duration-toggle aria-expanded="false" aria-controls="r47-duration-wheels">' +
      '<span>Duration</span><b><span data-r47-duration-label>' + durationLabel(total) + '</span><img src="' + asset('log-chevron.svg') + '" alt=""></b></button>' +
      '<input type="hidden" data-session-log-duration value="' + total + '">' +
      '<div class="r47-duration-wheels" id="r47-duration-wheels" hidden>' +
      wheel('Minutes', 'min', Math.max(60, minutes), minutes) + wheel('Seconds', 'sec', 59, total % 60) + '</div></div>';
  }

  function updateWheel(wheel, value) {
    var previous = Number(wheel.getAttribute('aria-valuenow'));
    wheel.children[previous].classList.remove('is-selected');
    wheel.children[value].classList.add('is-selected');
    wheel.setAttribute('aria-valuenow', value);
    wheel.setAttribute('aria-valuetext', value + ' ' + wheel.dataset.r47Wheel);
    var picker = wheel.closest('.r47-duration-picker');
    var wheels = picker.querySelectorAll('[data-r47-wheel]');
    var total = Number(wheels[0].getAttribute('aria-valuenow')) * 60 + Number(wheels[1].getAttribute('aria-valuenow'));
    var input = picker.querySelector('[data-session-log-duration]');
    if (Number(input.value) === total) return;
    input.value = total;
    picker.querySelector('[data-r47-duration-label]').textContent = durationLabel(total);
    input.dispatchEvent(new Event('change', {bubbles:true}));
  }

  function scrollWheelTo(wheel, value) {
    var rowHeight = wheel.firstElementChild.offsetHeight;
    wheel.scrollTop = value * rowHeight;
    updateWheel(wheel, value);
  }

  const SpeechRecognizer = window.SpeechRecognition || window.webkitSpeechRecognition;
  let voiceSession;

  function spokenAmounts(transcript) {
    const digits = '零一二三四五六七八九';
    const text = transcript.normalize('NFKC').replace(/\s+/g, '')
      .replace(/两/g, '二').replace(/[〇○]/g, '零');
    const amounts = {};
    const entries = text.matchAll(/([左右])(?:侧|边|边的|侧的|胸)?(?:的)?(?:奶量|乳量)?(?:是|为|有|[:：])?([0-9零一二三四五六七八九]+(?:[.点][0-9零一二三四五六七八九]+)?)(毫升|ml|盎司|oz)?(?![0-9零一二三四五六七八九十百千万点]|\.[0-9零一二三四五六七八九])/gi);
    for (const [, side, spoken, unit] of entries) {
      const number = Number(spoken.replace(/点/g, '.').replace(/[零一二三四五六七八九]/g, digit => digits.indexOf(digit)));
      const ounces = /^(毫升|ml)$/i.test(unit || '') ? number / ML_PER_OZ : number;
      amounts[side === '左' ? 'l' : 'r'] = ounces;
    }
    return amounts;
  }

  function voiceStatus(button, message) {
    button.parentElement.querySelector('.r47-voice-status').textContent = message;
  }

  function closeVoice(message = '') {
    const voice = voiceSession;
    if (!voice) return;
    voiceSession = null;
    clearTimeout(voice.timer);
    voice.button.setAttribute('aria-pressed', 'false');
    voice.button.title = 'Start voice input';
    voiceStatus(voice.button, message);
    if (!voice.ended) voice.recognition.abort();
  }

  function applyVoice(voice) {
    if (voiceSession !== voice || !voice.sheet.isConnected) return;
    const capacity = capacityOz();
    let updated = false;
    for (const [side, value] of Object.entries(spokenAmounts(voice.transcript))) {
      const vessel = voice.sheet.querySelector('.r47-log-' + side);
      if (!vessel) continue;
      if (!Number.isFinite(value) || value < 0 || value > Math.round(capacity * 10) / 10) continue;
      const amount = Math.min(capacity, Math.round(value * 10) / 10);
      state[side === 'l' ? 'milkL' : 'milkR'] = amount;
      window.air2PaintLogVessel(vessel, amount);
      vessel.parentNode.querySelector('.v4-amount-number').innerHTML = amount.toFixed(1) + '<small>oz</small>';
      updated = true;
    }
    if (updated) document.dispatchEvent(new Event('air2-amount-change'));
    closeVoice(updated ? '' : '未识别到奶量，请重试。');
  }

  function finishVoice(voice) {
    if (voice.finishing) return;
    voice.finishing = true;
    clearTimeout(voice.timer);
    voice.button.setAttribute('aria-pressed', 'false');
    if (voice.ended) {
      applyVoice(voice);
      return;
    }
    voiceStatus(voice.button, '正在应用奶量…');
    // stop() can deliver one more final result before the end event.
    voice.timer = setTimeout(() => applyVoice(voice), 1500);
    try { voice.recognition.stop(); } catch (_) { applyVoice(voice); }
  }

  function startVoice(button) {
    if (!SpeechRecognizer) {
      voiceStatus(button, '当前浏览器不支持语音识别，请拖动调整奶量。');
      return;
    }
    const recognition = new SpeechRecognizer();
    const voice = {button, sheet:button.closest('.r47-log'), recognition, transcript:''};
    voiceSession = voice;
    voiceStatus(button, '正在连接麦克风…');
    button.title = 'Stop voice input and apply';
    button.setAttribute('aria-pressed', 'true');
    recognition.lang = 'zh-CN';
    recognition.continuous = true;
    const current = () => voiceSession === voice && voice.sheet.isConnected;
    voice.timer = setTimeout(() => closeVoice('麦克风未就绪，请检查浏览器权限。'), 15000);
    recognition.onaudiostart = () => {
      if (!current() || voice.finishing) return;
      clearTimeout(voice.timer);
      voiceStatus(button, '再点一次或说「结束」');
    };
    recognition.onresult = event => {
      if (!current()) return;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) voice.transcript += ' ' + result[0].transcript;
      }
      if (/(?:结束(?:录音|录入)?|停止录音)[\s，。！？、,.!?]*$/.test(voice.transcript)) finishVoice(voice);
    };
    recognition.onend = () => {
      if (!current()) return;
      voice.ended = true;
      if (voice.finishing) applyVoice(voice);
      else if (voice.transcript.trim()) {
        clearTimeout(voice.timer);
        button.setAttribute('aria-pressed', 'false');
        button.title = 'Apply recognized amounts';
        voiceStatus(button, '录音已停止，点击应用奶量。');
      } else {
        closeVoice('未识别到奶量，请重试。');
      }
    };
    recognition.onerror = event => {
      if (!current() || event.error === 'no-speech') return;
      const messages = {
        'not-allowed':'请允许浏览器使用麦克风后重试。',
        'service-not-allowed':'当前浏览器的语音识别服务不可用。',
        'audio-capture':'未检测到可用麦克风。',
        'network':'语音识别连接失败，请重试。',
        'aborted':''
      };
      closeVoice(messages[event.error] ?? '语音识别暂不可用。');
    };
    try { recognition.start(); } catch (_) { closeVoice('语音识别暂不可用。'); }
  }

  new MutationObserver(() => {
    if (voiceSession && !voiceSession.sheet.isConnected) closeVoice();
  }).observe(document.getElementById('demo'), {childList:true, subtree:true});

  document.addEventListener('click', function (event) {
    const voiceButton = event.target.closest('.r47-voice-icon');
    if (voiceButton) {
      if (voiceSession?.button === voiceButton) finishVoice(voiceSession);
      else {
        closeVoice();
        startVoice(voiceButton);
      }
      return;
    }

    var toggle = event.target.closest('[data-r47-duration-toggle]');
    if (toggle) {
      var panel = document.getElementById(toggle.getAttribute('aria-controls'));
      var opening = panel.hidden;
      panel.hidden = !opening;
      toggle.setAttribute('aria-expanded', String(opening));
      if (opening) {
        panel.querySelectorAll('[data-r47-wheel]').forEach(function (wheel) {
          scrollWheelTo(wheel, Number(wheel.getAttribute('aria-valuenow')));
        });
        var sheet = toggle.closest('.r47-log');
        var overflow = panel.getBoundingClientRect().bottom - sheet.getBoundingClientRect().bottom;
        if (overflow > 0) sheet.scrollTop += overflow;
      }
      return;
    }
    var option = event.target.closest('.r47-wheel-option');
    if (option) scrollWheelTo(option.parentNode, Number(option.dataset.r47Value));
  });

  document.addEventListener('scroll', function (event) {
    var wheel = event.target;
    if (!wheel.matches?.('[data-r47-wheel]') || !wheel.clientHeight) return;
    var value = Math.round(wheel.scrollTop / wheel.firstElementChild.offsetHeight);
    updateWheel(wheel, Math.max(0, Math.min(wheel.children.length - 1, value)));
  }, true);

  document.addEventListener('keydown', function (event) {
    var wheel = event.target.closest('[data-r47-wheel]');
    if (!wheel) return;
    var value = Number(wheel.getAttribute('aria-valuenow'));
    var max = wheel.children.length - 1;
    switch (event.key) {
      case 'ArrowUp': value--; break;
      case 'ArrowDown': value++; break;
      case 'Home': value = 0; break;
      case 'End': value = max; break;
      default: return;
    }
    event.preventDefault();
    scrollWheelTo(wheel, Math.max(0, Math.min(max, value)));
  });

  window.v4Log = function () {
    var left = Number(state.milkL || 0);
    var right = Number(state.milkR || 0);
    var session = window.Air2Report?.pendingLog?.();
    return '<div class="v4-overlay"><section class="v4-log r2-log r47-log" role="dialog" aria-modal="true" aria-labelledby="r47-log-title">' +
      '<button class="v4-circle close" data-v4="control"><img src="' + asset('log-close.svg') + '" alt="Close"></button>' +
      '<h1 id="r47-log-title">Log Pumping Amount</h1><p class="v4-log-date">' + (session ? session.date : 'Apr 1, 9:41 AM') + '</p>' +
      window.air2LogAmounts(left, right, false, session?.singleSide) +
      (session
        ? '<div class="r47-duration-picker"><div class="v4-duration"><span>Duration</span><b>' + durationLabel(session.duration) + '</b></div></div>'
        : durationPicker(1200)) +
      '<button class="v4-start v4-save" data-v4="save">Save</button>' +
    '</section></div>';
  };

  document.addEventListener('click', function (event) {
    var control = event.target.closest('[data-r47-milk]');
    if (!control) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    /* Values are adjusted by vertical drag; a tap is inert. */
  }, true);

  /* review-state intentionally freezes v4View; repaint the open log review once. */
  if (state.reviewFrozen && state.modal === 'log') {
    root.innerHTML = v4Control() + window.v4Log();
  }
}());


/* R49: direct pointer drag keeps the handle at the true milk surface. */
(function () {
  var drag;
  function cap() { return typeof window.air2CapacityOz === "function" ? window.air2CapacityOz() : 180 / 29.5735; }
  function clamp(value) { return Math.round(Math.max(0, Math.min(cap(), value)) * 10) / 10; }
  function sync(vessel, amount) {
    window.air2PaintLogVessel(vessel, amount);
    var label = vessel.parentNode.querySelector(".v4-amount-number");
    if (label) label.innerHTML = amount.toFixed(1) + "<small>oz</small>";
  }
  document.addEventListener("pointerdown", function (event) {
    var vessel = event.target.closest("[data-r47-vessel]");
    if (drag || event.button !== 0 || !vessel) return;
    event.preventDefault(); event.stopImmediatePropagation();
    var key = vessel.dataset.r47Vessel === "l" ? "milkL" : "milkR";
    drag = { vessel, key, id: event.pointerId, y: event.clientY, start: Number(state[key]) || 0,
      range: vessel.querySelector(".r37-log-base").getBoundingClientRect().height || 149 };
    vessel.setPointerCapture(event.pointerId);
  }, true);
  document.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    event.preventDefault();
    if (event.clientY === drag.y && state[drag.key] === drag.start) return;
    var amount = clamp(drag.start - (event.clientY - drag.y) / drag.range * cap());
    if (state[drag.key] === amount) return;
    state[drag.key] = amount;
    sync(drag.vessel, amount);
    document.dispatchEvent(new Event("air2-amount-change"));
  }, true);
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    document.addEventListener(type, function (event) {
      if (drag && event.pointerId === drag.id) drag = null;
    }, true);
  }
}());
