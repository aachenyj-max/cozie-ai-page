/* Keep the home dock in step with the controller, including quick starts. */
(function () {
  let frame;
  function paint() {
    const mode = document.querySelector('#demo .h7-home-dock .h7-dock-mode');
    if (!mode) return;
    const markup = h7DockMode();
    if (mode.renderedDockMode === markup) return;
    mode.renderedDockMode = markup;
    mode.innerHTML = markup;
  }
  new MutationObserver(() => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      paint();
    });
  }).observe(document.getElementById('demo'), {childList:true, subtree:true});
  document.addEventListener('DOMContentLoaded', paint);
  paint();
}());
