(() => {
  const links = [...document.querySelectorAll('.timeline a')];
  const stages = links.map(link => document.querySelector(link.hash));
  let selectedAnchor = links.findIndex(link => link.hash === location.hash);

  window.addEventListener('hashchange', () => {
    selectedAnchor = links.findIndex(link => link.hash === location.hash);
    updateTimeline();
  });
  for (const type of ['wheel','touchmove','keydown']) {
    window.addEventListener(type, () => { selectedAnchor = -1; }, {passive:true});
  }

  function updateTimeline() {
    const marker = Math.min(270, innerHeight * .38);
    let current = 0;
    stages.forEach((stage, index) => {
      if (stage.getBoundingClientRect().top <= marker) current = index;
    });
    const atEnd = window.scrollY > 0 && Math.ceil(window.scrollY + innerHeight) >= document.documentElement.scrollHeight;
    if (atEnd) {
      const target = stages[selectedAnchor]?.getBoundingClientRect();
      current = target && target.top >= 0 && target.top < innerHeight ? selectedAnchor : stages.length - 1;
    }
    links.forEach((link, index) => {
      stages[index].classList.toggle('is-current', index === current);
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  window.addEventListener('scroll', updateTimeline, {passive:true});
  window.addEventListener('resize', updateTimeline);
  updateTimeline();
  document.querySelectorAll('.demo').forEach(setupDemo);
})();

function setupDemo(demo) {
  const frame = demo.querySelector('iframe');
  const phone = frame.parentElement;
  const steps = [...demo.querySelectorAll('.demo-steps li')];
  const status = demo.querySelector('.demo-status');
  const replayDelay = Number(demo.dataset.replayDelay ?? 2400);
  const origin = location.protocol === 'file:' ? '*' : location.origin;
  let visible = false;
  let ready = false;
  let playing = false;
  let nextCycle;

  new ResizeObserver(() => phone.style.setProperty('--phone-scale', phone.clientWidth / 402)).observe(phone);
  function send(type) {
    frame.contentWindow.postMessage({type}, origin);
  }

  function setCamera({x = 0, y = 0, zoom = 1} = {}) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) zoom = 1;
    frame.style.setProperty('--camera-zoom', zoom);
    frame.style.setProperty('--camera-x', (1 - zoom) * x + 'px');
    frame.style.setProperty('--camera-y', (1 - zoom) * y + 'px');
  }

  function stop() {
    setCamera();
    clearTimeout(nextCycle);
    if (playing) send('report-demo-stop');
    playing = false;
  }

  function start() {
    if (!ready || playing) return;
    playing = true;
    status.hidden = true;
    send('report-demo-play');
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .4;
    if (!visible) stop();
    else start();
  }, {threshold:.4}).observe(phone);

  function showStep(index) {
    steps.forEach((step, i) => {
      if (i === index) step.setAttribute('aria-current', 'step');
      else step.removeAttribute('aria-current');
    });
  }

  frame.addEventListener('load', () => send('report-demo-init'));
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== (origin === '*' ? 'null' : origin)) return;
    const {type, step, camera} = event.data || {};
    if (type === 'report-demo-camera' && playing) setCamera(camera);
    if (type === 'report-demo-ready') {
      ready = true;
      if (visible) start();
    }
    if (type === 'report-demo-step') {
      showStep(step);
      if (step === steps.length - 1 && playing) {
        nextCycle = setTimeout(() => {
          if (visible && playing) send('report-demo-play');
          else stop();
        }, replayDelay);
      }
    }
    if (type === 'report-demo-error') {
      stop();
      status.hidden = false;
      status.textContent = '演示未能继续，请刷新页面。';
    }
  });

  // Also initialize if a cached iframe finished loading before the listener.
  send('report-demo-init');
}
