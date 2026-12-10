(() => {
  const view = document.querySelector('#prototype-device-view');
  const demo = view.querySelector('#demo');
  const phone = view.querySelector('#air2-phone-shell');
  const layer = phone.querySelector('.cozie-sheet-layer');

  const assets = './device-air2/assets/';
  const tabAssets = assets + 'figma-device-r3/nav-v4-';
  const tabs = [
    ['Home', [[tabAssets + 'home-outline.svg'], [tabAssets + 'home-smile.svg', 'home-smile'], ['./assets/v1/973b9021dc204deb1917a275.svg', 'selected-icon']]],
    ['Device', [['./assets/v1/81629c95a8a3d1693c9caee7.svg'], ['./assets/v1/f6c5a7b9d7fc46710f3637e1.svg'], [tabAssets + 'device.svg', 'selected-icon']]],
    ['Community', [[tabAssets + 'community-planet.svg'], [tabAssets + 'community-ring.svg']]],
    ['Me', [[tabAssets + 'me-head.svg', 'me-head'], [tabAssets + 'me-body.svg', 'me-body']]]
  ];
  const shell = document.createElement('div');
  shell.className = 'prototype-tab-shell';
  shell.innerHTML = CozieStatusBar.markup() + `
    <div class="prototype-dock">
      <nav aria-label="Main navigation">${tabs.map(([name, icons], index) => `
        <button type="button" ${index > 1 ? 'disabled' : ''}>
          <span class="prototype-tab-icon">${icons.map(([src, className = '']) =>
            `<img class="${className}" src="${src}" alt="">`
          ).join('')}</span>
          ${name}
        </button>
      `).join('')}</nav>
      <button type="button" class="prototype-rabbit" aria-label="Open Cozie AI" aria-haspopup="dialog">
        <img src="${assets}cozie-ip-rabbit.svg?v=blush-1" alt="">
      </button>
    </div>
    <span class="prototype-home-indicator" aria-hidden="true"></span>`;

  const [home, device] = shell.querySelectorAll('nav button');
  const rabbit = shell.querySelector('.prototype-rabbit');
  let returnToRabbit = false;

  function showTab() {
    const isDevice = location.hash === '#device';
    const isHome = !location.hash || location.hash === '#v1/nudge';
    const assistant = phone.dataset.deviceAssistant;
    const discoveryOpen = isHome && assistant === 'discovery';
    const selectionOpen = isDevice && assistant === 'selection';
    document.documentElement.classList.toggle('prototype-show-device', isDevice);
    document.documentElement.classList.toggle('prototype-home-discovery', discoveryOpen);
    document.querySelector('#app').inert = isDevice || discoveryOpen;
    document.querySelector('#cozie-v1').inert = isDevice || discoveryOpen;
    shell.querySelector('.prototype-dock').inert = discoveryOpen;
    view.inert = !isDevice;
    const isDeviceLanding = isDevice && (assistant ? assistant === 'list' : demo.firstElementChild?.matches('.d4-device'));
    const sheetClosed = !layer.classList.contains('is-open') && getComputedStyle(layer).visibility === 'hidden';
    shell.classList.toggle('is-device-selection', selectionOpen);
    shell.hidden = !(isHome || ((isDeviceLanding || selectionOpen) && sheetClosed));
    if (isDeviceLanding && sheetClosed && returnToRabbit) {
      returnToRabbit = false;
      requestAnimationFrame(() => {
        if (!shell.hidden) rabbit.focus({ preventScroll: true });
      });
    }
    for (const [button, selected] of [[home, isHome], [device, isDevice]]) {
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
  }

  home.addEventListener('click', () => {
    if (location.hash === '#device') location.hash = 'v1/nudge';
  });
  device.addEventListener('click', () => {
    if (location.hash !== '#device') location.hash = 'device';
  });

  function openCozie() {
    if (location.hash === '#device') {
      returnToRabbit = true;
      if (phone.dataset.deviceAssistant === 'list') {
        window.dispatchEvent(new CustomEvent('device-assistant-open-cozie', { detail: rabbit }));
      } else {
        demo.querySelector('.d4-device .cozie-dock-entry')?.click();
      }
    } else {
      window.dispatchEvent(new Event('cozie-prototype-open-dock'));
    }
  }
  let press;
  let ignoreClick = false;
  rabbit.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    ignoreClick = false;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY };
    rabbit.setPointerCapture(event.pointerId);
  });
  rabbit.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    const rise = press.y - event.clientY;
    const sideways = Math.abs(press.x - event.clientX);
    press = undefined;
    ignoreClick = Math.hypot(rise, sideways) > 12;
    if (rise >= 30 && rise > sideways) openCozie();
  });
  rabbit.addEventListener('lostpointercapture', () => { press = undefined; });
  rabbit.addEventListener('click', event => {
    if (!event.detail || !ignoreClick) openCozie();
  });

  window.addEventListener('hashchange', showTab);
  window.addEventListener('device-assistant-view-change', showTab);
  new MutationObserver(showTab).observe(demo, { childList: true });
  new MutationObserver(showTab).observe(layer, { attributes: true, attributeFilter: ['class'] });
  layer.addEventListener('transitionend', showTab);
  document.body.append(shell);
  showTab();
})();
