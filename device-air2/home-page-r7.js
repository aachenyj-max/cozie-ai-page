/* Home-empty reviewed directly against Figma nodes 7:9786, 13:10845, 7:9876 and 13:10849. */
function h7Asset(name) { return `./assets/figma-home-r7/${name}`; }
function h7ReviewedAsset(name) { return `./assets/figma-device-r3/${name}`; }

function h7Battery(side, value) {
  const level = Math.max(0, Math.min(100, Number(value) || 0));
  return `<span class="h7-battery r49-battery"><b>${side}</b><i style="--battery-level:${level}"><span class="r49-battery-track"><span class="r49-battery-fill"></span></span><img class="r49-battery-shell" src="./assets/figma-r49/battery-shell.svg" alt=""><strong class="r49-battery-label">${level}</strong></i></span>`;
}

function h7DockMode() {
  const program = state.selectedProgram;
  const active = !!state.running;
  const playing = active && !state.paused;
  const modeNames = {stimulation: 'Stimulation', expression: 'Expression', mixed: 'Mixed'};
  const auto = air2AutoSwitchEnabled();
  const title = program || (auto ? 'Auto Switch' : modeNames[state.mode] || 'Stimulation');
  const safeTitle = String(title).replace(/[&<>]/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[char]);
  const elapsed = time(state.timer || 0);
  const timer = program ? air2ProgramClock(state) : (active ? elapsed : '');
  const icon = program || auto || window.Air2PumpModels.current().singleBattery ? '' : `<img src="${h7Asset('dock-heart.svg')}" alt="">`;
  const action = active ? 'pause' : 'start';
  const actionLabel = playing ? 'Pause pumping' : active ? 'Resume pumping' : 'Start pumping';
  const actionIcon = playing ? r2Asset('pause.svg') : h7Asset('dock-play.svg');
  return `<span class="r37-dock-label">${icon}<b>${safeTitle}</b><em>${timer}</em></span><button data-v4="${action}" aria-label="${actionLabel}"><img src="${actionIcon}" alt=""></button>`;
}

function h7Dock() {
  const model = window.Air2PumpModels.current();
  const pumps = model.image || h7Asset('dock-pumps-13-10849.png');
  const artwork = model.singleBattery ? `<img class="h7-dock-console" src="${pumps}" alt="">` :
    `<span class="h7-pump-pair${model.image ? ' h7-model-pair' : ''}"><i><img src="${pumps}" alt=""></i><i><img src="${pumps}" alt=""></i></span>`;
  const charge = model.singleBattery ? h7Battery('', model.battery.left) :
    h7Battery('L', model.battery.left) + h7Battery('R', model.battery.right);
  return `<section class="v4-home-dock h7-home-dock${model.singleBattery ? ' h7-v3-pro-dock' : ''}">
    <div class="h7-dock-device">${artwork}<div class="h7-dock-copy">${window.Air2PumpModels.picker()}<small>${charge}</small></div>
    <button class="h7-dock-chevron" data-v4="control" aria-label="Open pump control"><img src="${h7Asset('dock-chevron.svg')}" alt=""></button></div>
    <img class="h7-dock-divider" src="${h7Asset('dock-divider.svg')}" alt="">
    <div class="h7-dock-mode">${h7DockMode()}</div>
  </section>`;
}

v4Home = function () {
  const data = state.hasLogged || !state.reviewFrozen;
  const running = state.running && !state.paused;
  const trend = data ? r2TrendResult() : r2EmptyTrend();
  const lactation = data ? r2LactationResult() : `<img class="mother" src="./assets/figma-v2/home-group-b.svg" alt=""><div class="v4-lactation-record">No breast feeding record available</div><button class="v4-record-pill">Record</button>`;
  const records = state.r2RecordsOpen ? `<div class="r2-records"><button data-r2="close-records">×</button><h2>Pumping Records</h2><p>Apr 1 · 14.2 oz · 20 min</p><p>Mar 31 · 12.6 oz · 18 min</p></div>` : '';
  return `<section class="v4 v4-home h7-home ${data ? 'r2-home-result' : 'r2-home-empty'}">${v4Status()}<header class="v4-top">${v4Back('device')}<h1>Breast Pump</h1>${v4CozieEntry({ glass: true })}</header><main class="v4-home-cards"><section class="v4-home-card v4-trend"><div class="v4-card-title"><button class="r2-title-link" data-r2="records"><span><img src="${r2Asset('trend-icon.svg')}" alt="">Pumping Trend</span></button><button class="h7-trend-open" data-r2="records" aria-label="Open pumping trend"><img src="${h7ReviewedAsset('home-empty-trend-chevron.svg')}" alt=""></button></div>${trend}</section><section class="v4-home-card v4-lactation"><div class="v4-card-title"><button class="r2-title-link" data-r2="records"><span><img class="h7-lactation-star" src="${r2Asset('lactation-icon.svg')}?v=2" alt="">Lactation</span></button><button class="v4-add h7-add-plan"><img src="${h7ReviewedAsset('home-empty-add-plus.svg')}" alt="">Add Plan</button></div>${data ? '' : '<small>Free AI-based plan from data and needs.</small>'}${lactation}</section></main>${h7Dock(running)}${records}</section>`;
};
