(function () {
  if (window.Air2DemoTriggers && window.Air2DemoTriggers.version === 60) return;
  var CAP = 6.09;
  var BASE_FLOW = 0.002 * 28.3495;
  var DEMO_MILK_ACCEL = 14;
  var fitTimers = [];
  // Air 2 V2.0 sensor profile. Scale its two envelopes to the demo bowl capacity.
  var FLOW_TRACE = [[0,0],[40,0],[60,2],[85,20],[110,26],[135,30],[160,24],
    [190,26],[225,22],[265,25],[300,19],[340,17],[380,16],[410,15],
    [445,13],[480,10],[520,8],[560,6],[600,3],[640,1.2],
    [680,2],[710,9],[730,6],[760,3],[790,9],[810,5],[840,15],
    [865,10],[890,5],[920,8],[950,4],[990,2],[1040,1],[1120,.2],[1200,0]];
  var DEEP_EXPRESSION_SECONDS = 180;
  var NATURAL_LETDOWNS = [[60,545],[600,945]];
  var fullAt = {l:1100,r:1113};
  var demoFlow = {};
  for (var side of ['l','r']) {
    var trace = Array.from({length:fullAt[side]}, (_, i) => profileFlow(side,i+1));
    var scale = (CAP+1e-9)/trace.reduce((sum, value) => sum+value,0);
    demoFlow[side] = trace.map(value => value*scale);
  }

  function profileFlow(side, second) {
    var elapsed=Math.max(0,second-(side==='r'?5:0));
    var x=elapsed<=60 ? elapsed : elapsed<=240 ? 60+(elapsed-60)*350/180
      : elapsed<=540 ? 410+(elapsed-240)*210/300 : elapsed+80;
    var i=1;
    while(i<FLOW_TRACE.length-1 && x>FLOW_TRACE[i][0])i++;
    var [a,b]=[FLOW_TRACE[i-1],FLOW_TRACE[i]];
    var u=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])));
    var value=a[1]+(b[1]-a[1])*u*u*(3-2*u);
    return Math.min(30,value*(1+.025*Math.sin(x*.47)*Math.sin(x*.19))*(side==='r'?.98+.008*Math.sin(x/53):1));
  }

  function advanceAutoFlow(s) {
    var from=s.demoLetdownSampleAt||0;
    var progress=s.demoFlowElapsed||0;
    var flow=s.demoBowlFlow||(s.demoBowlFlow={l:0,r:0});
    for (var t=from+1;t<=s.timer;t++) {
      for (var side of ['l','r']) {
        var key=side==='l'?'milkL':'milkR';
        var added=s.stoppedSides?.[side] ? 0 : Math.min(CAP-s[key],demoFlow[side][progress]??.001);
        added=Math.max(0,added);
        s[key]+=added;
        flow[side]=added*60;
      }
      progress++;
      window.Air2Report?.sample(s,true,t);
      if(s.milkL>=CAP && s.milkR>=CAP)break;
    }
    s.demoFlowElapsed=progress;
  }

  var triggers = [
    ['angle-error','Wearing angle incorrect',true,'air-leak'],
    ['full-left','Left bowl full',false,'volume'],
    ['full-right','Right bowl full',false,'volume'],
    ['fit-ok','Wearing OK',true,'air-leak'],
    ['minor-leak','Minor leak',false,'air-leak'],
    ['letdown-start','Let-down starts',true,'letdown'],
    ['letdown-end','Let-down ends',true,'letdown'],
    ['low-battery','Low battery',false,'battery'],
    ['critical-battery','Critical low battery',true,'battery']
  ];
  function st(){ return (typeof state !== 'undefined') ? state : (window.state || null); }
  function clearFit(){ for(var i=0;i<fitTimers.length;i++) clearTimeout(fitTimers[i]); fitTimers=[]; }
  function patchNotice(){
    var n=st()?.controlNotice;
    var screen=document.querySelector('#demo .v4-control');
    if(!screen)return;
    var box=screen.querySelector('.c36-notice');
    var p=screen.querySelector('.c36-critical-battery p')||box?.querySelector('p');
    if(n&&p&&p.textContent!==(n.text||''))p.textContent=n.text||'';
    screen.classList.toggle('has-c36-notice',!!n);
    screen.classList.toggle('air2-warm-notice',!!n?.backdrop);
    if(box){
      box.classList.remove('air2-warm-copy');
      if(n&&box.dataset.notice!==String(n.id))box.dataset.notice=String(n.id);
    }
  }
  function paint(){ if(typeof window.v4View==='function') window.v4View(); else if(typeof window.view==='function') window.view(); patchNotice(); sync(); }
  function notify(s, kind, text, persistent, backdrop) {
    var warm = !!backdrop || ['auto', 'ending', 'suggestion', 'critical-battery'].includes(kind) || text.length > 44;
    var now = Date.now();
    var notice = {kind:kind, text:text, id:now, startedAt:now, duration:5000, persistent:!!persistent, backdrop:warm};
    advanceDemoClock();
    s.controlNotice = notice;
    if (persistent) return;
    setTimeout(function () {
      if (s.controlNotice !== notice) return;
      advanceDemoClock();
      s.controlNotice = null;
      paint();
    }, notice.duration);
  }
  function detectsLetdown(s) {
    return !!(s.auto && !s.selectedProgram && window.Air2PumpModels.supportsAutoSwitch());
  }
  function isActive(s){ return !!(s && s.running && !s.modal); }
  function ignored(s,id){ s.lastIgnoredTrigger=id+' requires active pumping'; sync(); return false; }
  function beginSession(s){ window.PumpControlAlerts?.reset(); s.page='control'; s.modal=null; s.running=true; s.paused=false; s.timer=0; s.milkL=0; s.milkR=0; if(s.auto||s.selectedProgram) s.mode='stimulation'; s.letdownPhase='baseline'; s.deepExpressionStartedAt=null; s.endingPending=false; s.stoppedSides={l:false,r:false};  s.flowRate=BASE_FLOW; s.flowKind='low'; s.air2LastPhysicsAt=Date.now(); s.air2SessionEnded=false; s.controlNotice=null; window.Air2Report?.start(s); if(window.air2DemoRun) window.air2DemoRun={prompted:false,autoMoved:false,finishing:false,lastMilkTick:0}; }
  function nextPhase(s) {
    var plan=air2RhythmPlan(s);
    if (plan.index >= plan.sequence.length - 1) return;
    s.rhythmIndex=plan.index+1;
    s.rhythmStageStartedAt=s.timer;
    s.mode=plan.sequence[s.rhythmIndex];
  }
  function resetBasePlan(s){ s.mode='stimulation'; s.selectedProgram=null; s.reportRhythmStages=null; s.rhythmIndex=0; s.rhythmSequence=['stimulation','expression','stimulation','expression']; s.letdownPhase='baseline'; s.letdownEventAt=null; s.letdownStableSince=null; s.noMilkSince=null; s.letdownSuggestionShown=false; s.manualEndSuggestionShown=false; s.flowRate=BASE_FLOW; s.flowKind='low'; }
  function captureSession(s){ var total,id,existing,record; if(s.microLeakDuringSession) s.air2SessionSummaryKind='minor-leak'; else if(!s.air2SessionSummaryKind) s.air2SessionSummaryKind='stable'; s.hasLogged=true; s.lastSessionL=Number(s.milkL)||0; s.lastSessionR=Number(s.milkR)||0; total=Math.round((s.lastSessionL+s.lastSessionR)*100)/100; s.lastSessionTotal=total; if(!Array.isArray(s.air2SessionHistory)) s.air2SessionHistory=[]; id=s.air2ActiveSessionId||('session-'+Date.now()); record={id:id,left:s.lastSessionL,right:s.lastSessionR,total:total}; existing=s.air2SessionHistory.find?s.air2SessionHistory.find(function(item){return item.id===id;}):null; if(existing){ existing.left=record.left; existing.right=record.right; existing.total=record.total; } else { record.recordedAt=Date.now(); s.air2SessionHistory.push(record); } s.air2ActiveSessionId=id; }
  function prepareSummaryLog(s){ s.air2AutoSubmitPending=true; s.air2AutoSubmitCancelled=false; s.microLeakDuringSession=false; }
  function settle(s){ captureSession(s); prepareSummaryLog(s); resetBasePlan(s); s.running=false; s.paused=false; s.modal='log'; s.air2SessionEnded=true; }
  function finishWithNotice(s,text) {
    if(s.endingPending)return;
    s.endingPending=true;s.paused=true;
    notify(s,'complete',text,false);
    var id=s.air2ActiveSessionId;
    setTimeout(function(){
      if(s.air2ActiveSessionId!==id||!s.endingPending)return;
      s.endingPending=false;s.controlNotice=null;settle(s);paint();
    },5000);
  }
  function stopFullBowl(s, side, triggered=false) {
    var stopped=s.stoppedSides||(s.stoppedSides={l:false,r:false});
    if(stopped[side])return false;
    s[side==='l'?'milkL':'milkR']=CAP;
    stopped[side]=true;
    (s.bowlStoppedAt||(s.bowlStoppedAt={}))[side]=performance.now();
    if(s.demoBowlFlow)s.demoBowlFlow[side]=0;
    if(stopped.l&&stopped.r) {
      finishWithNotice(s,'Both bowls are full. Pumping has finished.');
    } else {
      var label=side==='l'?'Left':'Right';
      var other=side==='l'?'r':'l';
      var continues=!window.M5Control?.active() || window.M5Control.sideActive(other);
      var text=triggered && continues
        ? label+' bowl is full. This side has stopped; the other side continues.'
        : label+' bowl full. This side has stopped.';
      notify(s,'complete',text,false);
    }
    return true;
  }
  function flowNow(s) {
    if(!s || !detectsLetdown(s))return BASE_FLOW;
    return Math.max(s.demoBowlFlow?.l||0,s.demoBowlFlow?.r||0)*28.3495/60;
  }
  function isDeepExpression(s) {
    return s.running && detectsLetdown(s) && s.mode === 'expression' &&
      s.letdownPhase === 'active' && s.deepExpressionStartedAt != null &&
      s.timer - s.deepExpressionStartedAt < DEEP_EXPRESSION_SECONDS;
  }
  window.addEventListener('click', function(event) {
    if (event.target.closest('#demo [data-v4="mode"], #demo [data-v4="manual"]')) {
      st().deepExpressionStartedAt = null;
    }
  }, true);
  function startLetdown(s) {
    if((s.demoLetdownRound||0)>=NATURAL_LETDOWNS.length || s.letdownPhase==='active')return false;
    if(s.letdownPhase==='ended' && s.controlNotice?.kind==='ending')return false;
    s.demoLetdownRound=(s.demoLetdownRound||0)+1;
    s.letdownPhase='active';
    s.mode='expression';
    if (s.demoLetdownRound === 1) s.deepExpressionStartedAt = s.timer;
    notify(s,'auto','Let-down detected. Switched to Expression mode.',false);
    window.Air2Report?.letdown(s);
    return true;
  }
  function finishLetdown(s) {
    if(s.letdownPhase!=='active')return false;
    s.letdownPhase='ended';
    s.deepExpressionStartedAt=null;
    s.mode='stimulation';
    notify(s,'ending','Let-down has ended. Switched back to Stimulation mode.',false);
    window.Air2Report?.endLetdown(s,'detected');
    return true;
  }
  function physics(){ var s=st(), now=Date.now(); if(!s||!s.running||s.paused||s.endingPending) return;
    var autoLetdown = detectsLetdown(s);
    s.stoppedSides=s.stoppedSides||{l:false,r:false};
    if(autoLetdown){
      advanceAutoFlow(s);
      var round=s.demoLetdownRound||0;
      var elapsedInDemo=s.demoFlowElapsed;
      if(s.letdownPhase==='active' && elapsedInDemo>=NATURAL_LETDOWNS[round-1]?.[1])finishLetdown(s);
      else if(elapsedInDemo>=NATURAL_LETDOWNS[round]?.[0])startLetdown(s);
    } else {
      s.demoBowlFlow=null;
      var elapsed=Math.max(.25,Math.min(2,(now-(s.air2LastPhysicsAt||now))/1000));
      var add=(BASE_FLOW/28.3495)*elapsed*DEMO_MILK_ACCEL;
      if(!window.M5Control?.active() && !s.stoppedSides.l)s.milkL=Math.min(CAP,Math.round(((Number(s.milkL)||0)+add*.98)*1000)/1000);
      if(!window.M5Control?.active() && !s.stoppedSides.r)s.milkR=Math.min(CAP,Math.round(((Number(s.milkR)||0)+add*1.02)*1000)/1000);
      window.Air2Report?.sample(s,true);
    }
    s.demoLetdownSampleAt=s.timer;
    s.air2LastPhysicsAt=now;
    var flow=flowNow(s);
    s.flowRate=Math.round(flow*1000)/1000;
    s.flowKind=flow<=0?'none':(flow<.003*28.3495?'low':(flow<.005*28.3495?'medium':'high'));
    var plan = s.selectedProgram && !window.Air2PumpModels.supportsAutoSwitch() ? air2RhythmPlan(s) : null;
    var savedStages = s.selectedProgram && s.reportRhythmStages;
    var stageSeconds = savedStages?.[s.rhythmIndex]?.seconds || plan?.durations[plan.index];
    if (stageSeconds && s.timer - s.rhythmStageStartedAt >= stageSeconds) {
      if (s.rhythmIndex === (savedStages?.length || plan.sequence.length) - 1) {
        settle(s);
        return;
      }
      nextPhase(s);
      window.Air2Report?.applyRhythmStage(s);
    }
    ['l','r'].forEach(function(side){
      var key=side==='l'?'milkL':'milkR';
      if(s[key]>=CAP)stopFullBowl(s,side);
    });
  }
  function install(){
    window.v4RunFit = v4RunFit = function(){ var s=st(); if(!s) return; clearFit(); s.fitAdjust=false; beginSession(s); paint(); };
    window.air2FlowAt=function(){ return flowNow(st()); };
    window.air2PaintRun=physics;
  }
  function fitOk(){ var s=st(); if(!s) return false; if(s.modal==='fit'){ clearFit(); s.fitAdjust=false; s.fitStage=3; paint(); fitTimers.push(setTimeout(function(){s.fitStage=4;paint();},650)); fitTimers.push(setTimeout(function(){s.fitStage=5;paint();},1300)); fitTimers.push(setTimeout(function(){s.fitStage=6;paint();},1900)); fitTimers.push(setTimeout(function(){beginSession(s);paint();},2500)); return true; } if(s.paused&&(s.severeLeak||s.leakAdjusting)){ s.severeLeak=false; s.leakAdjusting=false; s.leakSide=null; s.paused=false; s.air2LastPhysicsAt=Date.now(); s.controlNotice=null; paint(); setTimeout(function(){ var c=st(); if(!c) return; c.controlNotice={kind:'leak',phase:'recovered',text:'Suction pressure normal',id:Date.now()}; paint(); },160); setTimeout(function(){ var c=st(); if(c&&c.controlNotice&&c.controlNotice.kind==='leak'&&c.controlNotice.phase==='recovered'){ c.controlNotice={kind:'leak',phase:'closing-recovered',text:'Suction pressure normal',id:c.controlNotice.id}; paint(); } },2960); setTimeout(function(){ var c=st(); if(c&&c.controlNotice&&c.controlNotice.kind==='leak'){ c.controlNotice=null; paint(); } },3320); return true; } return false; }
  function criticalBattery() {
    var s=st(); if(!s)return false;
    window.Air2PumpModels.setBattery(3, 2);
    if(!s.running){notify(s,'critical-battery','Battery too low to start. Please charge.',false);paint();return true;}
    s.air2ShutdownAfterSave=true;s.air2CriticalBatteryActive=true;s.paused=true;
    notify(s,'critical-battery','Battery is too low. Pumping has stopped. Your session will be recorded in 5 seconds.',false);
    var id=s.air2ActiveSessionId;
    setTimeout(function(){
      if(s.air2ActiveSessionId!==id||!s.air2CriticalBatteryActive)return;
      s.air2CriticalBatteryActive=false;s.controlNotice=null;settle(s);paint();
    },5000);
    paint();return true;
  }

  function trigger(id){ var s=st(); if(!s) return false; s.lastIgnoredTrigger=''; if((id==='letdown-start'||id==='letdown-end')&&!detectsLetdown(s))return false; if(id==='fit-ok') return fitOk(); if(id==='low-battery'&&!isActive(s)){window.Air2PumpModels.setBattery(12, 10);notify(s,'low-battery','Low battery. Please charge.',false);paint();return true;} if(id==='critical-battery')return criticalBattery(); if(!isActive(s)||s.endingPending) return ignored(s,id); if((id==='letdown-start'||id==='letdown-end'||id==='full-left'||id==='full-right')&&s.paused) return ignored(s,id); if(id==='letdown-start'){ if(!startLetdown(s))return false; paint(); return true; } if(id==='letdown-end'){
      if(!finishLetdown(s))return false;
      paint();return true;
    } if(id==='angle-error'||id==='air-leak'){
      if(window.Air2PumpModels.current().name==='V3 Pro'){
        if(!window.PumpControlAlerts?.triggerLeak()) return false;
        paint(); return true;
      }
      s.paused=true; s.severeLeak=true; s.leakSide='r'; s.leakAdjusting=true; s.flowRate=0; s.flowKind='paused'; s.controlNotice={kind:'leak',phase:'warning',text:'Check wearing angle',id:Date.now()}; window.PumpControlAlerts?.triggerLeak(true); paint(); return true; } if(id==='full-left'||id==='full-right'){
      if(!stopFullBowl(s,id==='full-left'?'l':'r',true))return false;
      paint();return true;
    } if(id==='low-battery'){ window.Air2PumpModels.setBattery(12, 10); notify(s,'low-battery','Low battery. Charge after this session.',false); paint(); return true; } if(id==='critical-battery') return criticalBattery(); if(id==='minor-leak'){ s.microLeakDuringSession=true; return true; } return false; }
  document.addEventListener('click',function(e){
    var s=st(), target=e.target.closest&&e.target.closest('#demo [data-v4="pause"],#demo [data-v4="start"],#demo [data-ri="slider"],#demo [data-v4="finish"]');
    if(!s||!target)return;
    if(s.endingPending||s.air2CriticalBatteryActive||((s.leakAdjusting||s.severeLeak)&&s.paused&&target.matches('[data-v4="pause"],[data-ri="slider"]'))){
      e.preventDefault();e.stopImmediatePropagation();return;
    }
    if(target.matches('[data-v4="start"]')&&Math.min(...Object.values(window.Air2PumpModels.current().battery))<=3){
      e.preventDefault();e.stopImmediatePropagation();
      s.page='control';notify(s,'low-battery','Battery too low to start. Please charge.',false);paint();
    }
    else if(target.matches('[data-v4="start"]')){
      s.letdownPhase='baseline';
      s.demoLetdownRound=0;
      s.demoFlowElapsed=0;
      s.demoBowlFlow=null;
      s.demoLetdownSampleAt=0;
      if(window.M5Control?.active()){
        e.preventDefault();e.stopImmediatePropagation();
        s.auto=false;window.M5Control.reset();beginSession(s);paint();
      }
    }
  },true);
  document.addEventListener('pointerdown',function(e){ var finish=e.target.closest&&e.target.closest('#demo [data-v4="finish"],#demo [data-action="finish"]'), s=st(); if(!finish||!s) return; if(s.microLeakDuringSession) s.air2SessionSummaryKind='minor-leak'; else s.air2SessionSummaryKind='stable'; s.air2ShowSessionSummary=true; },true);
  document.addEventListener('click',function(e){ var done=e.target.closest&&e.target.closest('#demo [data-air2-logged-done]'), s=st(); if(!done||!s) return; e.preventDefault(); e.stopImmediatePropagation(); s.air2ShowLoggedSummary=false; var offline=!!s.air2ShutdownAfterSave; s.modal=null; s.running=false; s.paused=false; s.controlNotice=null; if(offline){ s.page='control'; s.air2Offline=true; } else { s.page='home'; } paint(); },true);
  document.addEventListener('click',function(e){ var guide=e.target.closest&&e.target.closest('#demo [data-air2-wear-guide]'); if(!guide) return; e.preventDefault(); e.stopImmediatePropagation(); var card=guide.closest('.air2-logged-summary'); if(card) card.classList.add('is-guide-open'); },true);
  var air2GuideSwipe=null; document.addEventListener('pointerdown',function(e){ var card=e.target.closest&&e.target.closest('#demo .air2-logged-summary'); if(!card) return; air2GuideSwipe={id:e.pointerId,x:e.clientX,card:card}; },true); document.addEventListener('pointerup',function(e){ if(!air2GuideSwipe||e.pointerId!==air2GuideSwipe.id) return; var dx=e.clientX-air2GuideSwipe.x, card=air2GuideSwipe.card; if(dx<-28) card.classList.add('is-guide-open'); if(dx>28) card.classList.remove('is-guide-open'); air2GuideSwipe=null; },true); document.addEventListener('pointercancel',function(){ air2GuideSwipe=null; },true);
  document.addEventListener('click',function(e){ var save=e.target.closest&&e.target.closest('#demo [data-v4="save"]'), s=st(); if(!save||!s) return; captureSession(s); resetBasePlan(s); if(s.air2SessionSummaryKind==='minor-leak'||s.air2ShutdownAfterSave){ e.preventDefault(); e.stopImmediatePropagation(); s.hasLogged=true; s.modal='logged'; s.air2ShowLoggedSummary=true; s.running=false; s.paused=false; s.controlNotice=null; paint(); } },true);
  document.addEventListener('click',function(e){ var save=e.target.closest&&e.target.closest('#demo [data-v4="save"]'), s=st(); if(!save||!s||!s.air2ShutdownAfterSave) return; e.preventDefault(); e.stopImmediatePropagation(); captureSession(s); resetBasePlan(s); s.hasLogged=true; s.modal=null; s.page='control'; s.running=false; s.paused=false; s.controlNotice=null; s.air2Offline=true; paint(); },true);

  document.addEventListener('click',function(e){ var exit=e.target.closest&&e.target.closest('[data-air2-offline-exit]'), s=st(); if(!exit||!s) return; e.preventDefault(); e.stopImmediatePropagation(); s.air2Offline=false; s.air2ShutdownAfterSave=false; s.air2CriticalBatteryActive=false; s.controlNotice=null; s.modal=null; s.page='home'; s.running=false; s.paused=false; paint(); },true);

  function wrapLogged(){ if(window.__air2LoggedSummaryWrapped||typeof window.v4Logged!=='function') return; var old=window.v4Logged; window.v4Logged=v4Logged=function(){ var html=old.apply(this,arguments), s=st(), copy, summary; if(!s||!s.air2ShowLoggedSummary) return html; copy=s.air2SessionSummaryKind==='minor-leak'?'A slight air leak was detected during this session. Air 2 compensated automatically.':'Air 2 stayed stable throughout this session.'; summary='<div class="air2-logged-summary"><div class="air2-logged-summary-main"><b>Session summary</b><p>'+copy+'</p><button type="button" data-air2-wear-guide>How to get the best fit?</button></div><div class="air2-logged-guide"><b>Wear guide</b><p>Swipe through the fit guide here. This is the last page.</p></div></div><button class="air2-logged-done" type="button" data-air2-logged-done>Got it</button>'; return html.replace('v4-logged','v4-logged air2-abnormal-logged').replace('<i class="v4-home-indicator"></i>',summary+'<i class="v4-home-indicator"></i>'); }; window.__air2LoggedSummaryWrapped=true; }


  function wrapView(){
    if(window.__air2TriggerViewWrapped||typeof window.v4View!=='function')return;
    var old=window.v4View;
    window.v4View=v4View=function(){
      old.apply(this,arguments);
      patchNotice();
      sync();
      var root=document.getElementById('demo');
      if(st()?.air2Offline && root)root.insertAdjacentHTML('beforeend','<div class="air2-offline-screen" role="status"><button class="air2-offline-exit" type="button" data-air2-offline-exit>×</button><div><b>Device Offline</b><span><i></i>Reconnecting</span></div></div>');
    };
    window.__air2TriggerViewWrapped=true;
  }
  function sync() {
    var hint = document.querySelector('[data-demo-trigger-state]');
    var s = st();
    if (!hint || !s) return;
    var auto = window.Air2PumpModels.supportsAutoSwitch() && !s.selectedProgram &&
      (s.running ? detectsLetdown(s) : air2AutoSwitchEnabled());
    hint.hidden = !auto;
    document.querySelector('[data-trigger-group="letdown"]').hidden = !auto;
    var message = !isActive(s) ? 'Start pumping to simulate a let-down.'
      : s.paused ? 'Resume pumping to simulate a let-down.'
      : 'Auto Switch will switch to Expression.';
    if (hint.textContent !== message) hint.textContent = message;
  }
  function mount(){
    if(document.querySelector('.demo-trigger-root')) return;
    var host=document.createElement('aside'), html, i;
    function group(title,key){
      var out='<section class="demo-trigger-group" data-trigger-group="'+key+'"><h3>'+title+'</h3><div class="demo-trigger-grid">';
      for(i=0;i<triggers.length;i++){
        if(triggers[i][3]!==key) continue;
        out+='<button class="demo-trigger-action '+(triggers[i][2]?'is-primary':'')+'" type="button" data-demo-trigger="'+triggers[i][0]+'"><b>'+triggers[i][1]+'</b></button>';
      }
      return out+'</div></section>';
    }
    host.className='demo-trigger-root';
    html='<button class="demo-trigger-toggle" type="button" aria-expanded="false"><span>Triggers</span></button><section class="demo-trigger-panel" role="dialog"><header class="demo-trigger-head"><div><h2 class="demo-trigger-title">Event Triggers</h2></div><button class="demo-trigger-close" type="button">×</button></header><div class="demo-trigger-content">';
    html+='<p class="demo-trigger-hint" data-demo-trigger-state role="status"></p>';
    html+=group('Let-down','letdown');
    html+=group('Air leak','air-leak');
    html+=group('Bowl capacity','volume');
    html+=group('Battery','battery');
    html+='</div></section>';
    host.innerHTML=html;
    document.body.appendChild(host);
    var t=host.querySelector('.demo-trigger-toggle'), x=host.querySelector('.demo-trigger-close');
    function open(v){host.classList.toggle('is-open',v);t.setAttribute('aria-expanded',v?'true':'false');sync();}
    var drag=null, dragged=false;
    function place(x,y){ var w=host.offsetWidth||92, h=host.offsetHeight||48; x=Math.max(8,Math.min(window.innerWidth-w-8,x)); y=Math.max(8,Math.min(window.innerHeight-h-8,y)); host.style.left=x+'px'; host.style.top=y+'px'; host.style.right='auto'; host.style.bottom='auto'; }
    function dragStart(e){ if(e.button!=null&&e.button!==0) return; var r=host.getBoundingClientRect(); drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top}; dragged=false; t.setPointerCapture&&t.setPointerCapture(e.pointerId); }
    function dragMove(e){ if(!drag||e.pointerId!==drag.id) return; var dx=e.clientX-drag.x, dy=e.clientY-drag.y; if(Math.abs(dx)+Math.abs(dy)>4) dragged=true; if(dragged){ e.preventDefault(); place(drag.left+dx,drag.top+dy); } }
    function dragEnd(e){ if(drag&&e.pointerId===drag.id){ drag=null; setTimeout(function(){dragged=false;},0); } }
    t.addEventListener('pointerdown',dragStart);
    t.addEventListener('pointermove',dragMove);
    t.addEventListener('pointerup',dragEnd);
    t.addEventListener('pointercancel',dragEnd);
    t.addEventListener('click',function(e){e.preventDefault(); if(dragged) return; open(!host.classList.contains('is-open'));});
    x.addEventListener('click',function(e){e.preventDefault();open(false);});
    host.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-demo-trigger]'); if(!b) return; e.preventDefault(); if(trigger(b.getAttribute('data-demo-trigger'))) open(false);});
    sync();
  }
  function boot(){ install(); wrapLogged(); wrapView(); mount(); window.Air2DemoTriggers={version:60,trigger:trigger,isDeepExpression:isDeepExpression,list:function(){return triggers;},sync:sync}; }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot(); setTimeout(boot,700); setTimeout(boot,1800);
}());
