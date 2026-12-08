(() => {
  if (window.parent === window || new URLSearchParams(location.search).get('cozie') !== '1') return;
  const demo = document.querySelector('#demo');
  const style = document.createElement('style');
  style.textContent = `
    #demo .d4-device .d4-nav,
    body:has(#demo > .d4-device) .demo-trigger-root { display: none !important; }
  `;
  document.head.append(style);

  let hostCanOpenAI = false;
  demo.addEventListener('click',event => {
    const entry = event.target.closest('.cozie-control-entry');
    if (!hostCanOpenAI || !entry || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.parent.postMessage({ type:'cozie:air2-open-ai', source:location.href }, '*');
  });

  let onDeviceList;
  function notifyParent(force = false) {
    const visible = Boolean(demo.querySelector(':scope > .d4-device')) &&
      !demo.querySelector(':scope > :not(.d4-device)');
    if (!force && visible === onDeviceList) return;
    onDeviceList = visible;
    window.parent.postMessage({ type:'cozie:air2-device-list', visible, source:location.href }, '*');
  }
  window.addEventListener('message',event => {
    if (event.source !== window.parent || event.data?.type !== 'cozie:air2-request-state') return;
    hostCanOpenAI = event.data.canOpenAI === true;
    notifyParent(true);
  });
  new MutationObserver(() => notifyParent()).observe(demo,{ childList:true });
  notifyParent();
})();
