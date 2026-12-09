// The device runs in the main document so browser comments can target its controls.
// Keep legacy renderers and delegated events inside the device view.
const air2View = document.querySelector('#prototype-device-view');
const air2Root = air2View.querySelector('air2-document');
const air2Document = {
  body: air2Root.querySelector('air2-body'),
  head: air2Root.querySelector('air2-head'),
  documentElement: air2Root,
  querySelector: selector => air2Root.querySelector(selector),
  querySelectorAll: selector => air2Root.querySelectorAll(selector),
  getElementById: id => air2Root.querySelector('#' + CSS.escape(id)),
  addEventListener(type, listener, options) {
    const target = ['DOMContentLoaded', 'visibilitychange'].includes(type) ? document : air2Root;
    target.addEventListener(type, listener, options);
  },
  dispatchEvent: event => air2Root.dispatchEvent(event)
};

function installAir2Styles(css) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);

  function scopeRule(rule) {
    if (rule instanceof CSSStyleRule) {
      const selector = rule.selectorText
        .replace(/\bhtml:root\b|:root\b/g, ':scope')
        .replace(/(^|[\s,(>+~])html(?=[\s.#:[>+~),]|$)/g, '$1:where(:scope)')
        .replace(/(^|[\s,(>+~])body(?=[\s.#:[>+~),]|$)/g, '$1air2-body');
      return selector + ' {' + rule.style.cssText + '}';
    }
    if (rule instanceof CSSMediaRule || rule instanceof CSSSupportsRule) {
      const condition = rule instanceof CSSMediaRule ? '@media ' : '@supports ';
      return condition + rule.conditionText + ' {' + Array.from(rule.cssRules, scopeRule).join('\n') + '}';
    }
    return rule.cssText;
  }

  const style = document.createElement('style');
  style.textContent = '@scope (#prototype-device-view > air2-document) {\n' +
    Array.from(sheet.cssRules, scopeRule).join('\n') + '\n}';
  document.head.append(style);
}
