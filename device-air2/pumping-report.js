/* The V2 report uses the current demo's clock and measured milk totals. */
(function () {
  'use strict';
  const root = document.getElementById('demo');
  const names = {stimulation:'Stimulation', expression:'Expression', mixed:'Mixed'};
  const methods = {auto:'Auto Switch', manual:'Manual', preset:'Program'};
  const sides = ['l','r'];
  const singleSide = r => r.pumpedSides.length === 1 ? r.pumpedSides[0] : null;
  const reportSides = r => singleSide(r) ? r.pumpedSides : sides;
  const colors = {l:'#97002d', r:'#f2a9bb'};
  const sideLabel = k => k === 'l' ? 'Left' : 'Right';
  const amount = n => Number(n).toFixed(2);
  const clock = n => time(Math.floor(Math.max(0, n)));
  const sparkle = '<img class="report-ai-sparkle" src="./assets/report-sparkle-figma.svg" alt="">';
  const info = (label, description) => `<details class="report-heading-info"><summary aria-label="About ${label}"><img src="./assets/report-info-figma.svg" alt=""></summary><div role="note">${description}</div></details>`;
  const rhythmHoldMs = 2000;
  let trace, pending, report, overlay, edit = false, exporting = false;
  let rhythmHold;

  function readings(s) {
    return {l:Math.max(0, Number(s.milkL)||0), r:Math.max(0, Number(s.milkR)||0)};
  }
  function stageAt(s, t, milk) {
    return {
      mode:names[s.mode] ? s.mode : 'stimulation',
      method:s.selectedProgram ? 'preset' : s.auto ? 'auto' : 'manual',
      program:s.selectedProgram || '', index:s.selectedProgram ? s.rhythmIndex : null, start:t, duration:0, l:0, r:0,
      baseline:{...milk}, levels:{l:s.levelL,r:s.levelR}, speed:s.speed
    };
  }
  function start(s) {
    pending = null;
    const milk = readings(s);
    const model = window.Air2PumpModels.current();
    trace = {
      startedAt:Date.now(), model:model.name, supportsPrograms:model.programs===true, elapsed:0, milk,
      samples:[{t:0,l:0,r:0}], segments:[], events:[], activeEvent:null,
      pumpedSides:new Set(),
      current:stageAt(s, 0, milk)
    };
  }
  function sample(s, measured = false, sampleTime = s.timer) {
    if (!s.running || s.modal === 'fit') return;
    if (!trace || s.timer < trace.elapsed) start(s);
    if (!s.paused) {
      for (const side of sides) {
        if (trace.model === 'M5 Smart' ? window.M5Control.sideActive(side) : !s.stoppedSides?.[side]) {
          trace.pumpedSides.add(side);
        }
      }
    }
    const t = Math.max(0, Number(sampleTime)||0);
    const milk = readings(s);
    if (measured && t > trace.elapsed) {
      const d = t-trace.elapsed;
      const point = {t,l:Math.max(0,milk.l-trace.milk.l)*60/d,r:Math.max(0,milk.r-trace.milk.r)*60/d};
      trace.samples.push(point);
      trace.elapsed=t;
      trace.milk=milk;
      if (trace.activeEvent) for (const k of sides) {
        if (point[k] > trace.activeEvent[k].peak) trace.activeEvent[k]={peakAt:t,peak:point[k]};
      }
    }
    const current=trace.current;
    current.duration=t-current.start;
    for (const k of sides) current[k]=Math.max(0,milk[k]-current.baseline[k]);
    const next=stageAt(s,t,milk);
    if (next.mode !== current.mode || next.method !== current.method || next.program !== current.program || next.index !== current.index) {
      if (current.duration) trace.segments.push(current);
      trace.current=next;
    } else {
      current.levels=next.levels;
      current.speed=next.speed;
    }
  }
  function letdown(s) {
    sample(s, true);
    if (!trace || trace.activeEvent) return;
    const event={
      start:Math.max(0, Number(s.timer)||0), baseline:readings(s),
      l:{peakAt:null,peak:0}, r:{peakAt:null,peak:0}
    };
    trace.activeEvent=event;
    trace.events.push(event);
  }
  function endLetdown(s, reason) {
    const event=trace?.activeEvent;
    if (!event) return;
    sample(s, true);
    event.end=Math.max(event.start,Number(s.timer)||0);
    event.endMilk=readings(s);
    event.reason=reason;
    trace.activeEvent=null;
  }
  function eventSummary(event, elapsed, milk) {
    const end=event.end??elapsed;
    const duration=Math.max(0,end-event.start);
    const endMilk=event.endMilk??milk;
    return {
      start:event.start, end, reason:event.reason??'session',
      sides:Object.fromEntries(sides.map(k=>{
        const volume=Math.max(0,endMilk[k]-event.baseline[k]);
        return [k,{...event[k],volume,average:duration?volume*60/duration:null,
          peak:duration?event[k].peak:null}];
      }))
    };
  }
  function snapshot() {
    const milk=readings(state);
    const pumpedSides=[...trace.pumpedSides];
    if (pumpedSides.length===1) milk[pumpedSides[0]==='l'?'r':'l']=0;
    const elapsed=Math.max(trace.elapsed, Number(state.timer)||0);
    const segments=[...trace.segments];
    if (trace.current) {
      const current={...trace.current, duration:elapsed-trace.current.start};
      for (const k of sides) current[k]=Math.max(0, milk[k]-current.baseline[k]);
      if (current.duration) segments.push(current);
    }
    const letdowns=trace.events.map(event=>eventSummary(event,elapsed,milk));
    const metrics=Object.fromEntries(sides.map(k=>[k,{
      volume:milk[k], peak:trace.samples.reduce((max,p)=>Math.max(max,p[k]),0)
    }]));
    return {startedAt:trace.startedAt, model:trace.model, supportsPrograms:trace.supportsPrograms, elapsed, duration:elapsed, segments, samples:trace.samples,
      sides:metrics, pumpedSides, letdowns, original:milk, valid:milk.l+milk.r>0 || elapsed>300};
  }
  function total(r) { return r.sides.l.volume+r.sides.r.volume; }
  function percentage(r, k) {
    if (!total(r)) return null;
    const left=Math.round(r.sides.l.volume/total(r)*100);
    return k==='l' ? left : 100-left;
  }
  const chartPadding={l:34,r:12,t:18,b:26};
  const eventStatus=event=>event.reason==='session'?'Session ended':event.reason==='phase'?'Phase changed':'';
  const eventRange=event=>clock(event.start)+'–'+clock(event.end);
  function svgChart(r, width=336, plotHeight=172) {
    const pad=chartPadding, end=Math.max(1,r.elapsed);
    const visibleSides=reportSides(r);
    const max=Math.ceil(Math.max(.1,...visibleSides.map(k=>r.sides[k].peak))*10)/10;
    const x=t=>pad.l+t/end*(width-pad.l-pad.r);
    const y=v=>plotHeight-pad.b-v/max*(plotHeight-pad.t-pad.b);
    const plot=[0,.5,1].map(f=>`<line x1="${pad.l}" y1="${y(max*f)}" x2="${width-pad.r}" y2="${y(max*f)}" stroke="#eae2df" stroke-dasharray="3 4"/>
      <text x="${pad.l-7}" y="${y(max*f)+3}" text-anchor="end">${amount(max*f)}</text>`).join('');
    const curves=visibleSides.map(k=>{
      const points=r.samples.map((p,i)=>`${i?'L':'M'}${x(p.t).toFixed(2)},${y(p[k]).toFixed(2)}`).join(' ');
      const peaks=r.letdowns.map(event=>event.sides[k]).filter(e=>e.peak>0).map(e=>`<line x1="${x(e.peakAt)}" y1="${y(e.peak)}" x2="${x(e.peakAt)}" y2="${y(0)}" stroke="${colors[k]}" opacity=".45" stroke-dasharray="3 3"/>
        <circle cx="${x(e.peakAt)}" cy="${y(e.peak)}" r="3" fill="${colors[k]}" stroke="white"/>`).join('');
      return `<path d="${points}" fill="none" stroke="${colors[k]}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${peaks}`;
    }).join('');
    const axis=[0,.25,.5,.75,1].map(f=>`<text x="${x(end*f)}" y="${plotHeight-9}" text-anchor="${f===0?'start':f===1?'end':'middle'}">${clock(r.elapsed*f)}</text>`).join('');
    const height=plotHeight;
    const markup=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" fill="#96838a" font-family="Arial,sans-serif" font-size="9" role="img" aria-label="${visibleSides.map(sideLabel).join(' and ')} milk flow in ounces per minute"><text x="${pad.l}" y="10">oz/min</text>${plot}${curves}${axis}</svg>`;
    return {markup,height,plotHeight};
  }

  function summary(r) {
    return `<section class="report-total-card">
      <div class="report-muted">Total milk</div>
      <div class="report-total-row"><strong>${amount(total(r))} <small>oz</small></strong>
        <button type="button" data-report="edit" class="report-edit-button" aria-label="Edit session"><img src="./assets/figma-review-r2/lactation-edit.svg" alt=""></button></div>
      <div class="report-duration">Session duration <b>${clock(r.duration)}</b></div>
      <div class="report-sides">${reportSides(r).map(k=>{
        const share=percentage(r,k);
        return `<div class="report-side ${k}">
          <div class="report-side-ring" style="--share:${share??0}">
            <span class="report-side-center">
              <span aria-label="${sideLabel(k)}">${k.toUpperCase()}</span><small>${share===null?'—':share+'%'}</small></span>
          </div>
          <strong>${amount(r.sides[k].volume)} <small>oz</small></strong>
        </div>`;
      }).join('')}</div>
    </section>`;
  }
  const eventRows=[
    ['Average flow','oz/min','average'], ['Peak flow','oz/min','peak'], ['Milk','oz','volume']
  ];
  function eventValue(event, side, key) {
    const value=event.sides[side][key];
    return value===null?'—':amount(value);
  }
  function letdownDetails(r) {
    if (!r.letdowns.length) return '<p class="report-no-letdowns">No let-downs recorded</p>';
    return r.letdowns.map((event,index)=>`<details class="report-letdown" aria-label="Let-down ${index+1}">
      <summary><span class="report-letdown-number">${index+1}</span><h3>Let-down ${index+1} <span>${eventRange(event)}</span></h3>
        ${eventStatus(event)?'<small>'+eventStatus(event)+'</small>':''}<span class="report-letdown-chevron" aria-hidden="true"></span></summary>
      <table><thead><tr><td></td>${reportSides(r).map(k=>`<th scope="col">${sideLabel(k)}</th>`).join('')}</tr></thead>
        <tbody>${eventRows.map(([label,unit,key])=>`<tr><th scope="row">${label} <small>${unit}</small></th>
          ${reportSides(r).map(k=>`<td>${eventValue(event,k,key)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </details>`).join('');
  }
  function stages(r) {
    const visibleSides=reportSides(r);
    const programButton=r.supportsPrograms ? `<button type="button" class="report-save-program" data-report="rhythm"
      title="Hold for two seconds" aria-description="Hold the button for two seconds to save this session as a program."
      style="--hold-time:${rhythmHoldMs}ms" ${r.saved||!r.segments.length?'disabled':''}><span>${r.saved?'Saved':'Save as Customize'}</span></button>` : '';
    return `<section class="report-section">
      <div class="report-section-title report-stages-title"><div class="report-heading-label">${sparkle}<h2>Session stages</h2></div>${programButton}${info("session stages", "The stages show the modes, levels and duration used during this session.")}</div>
      <div class="report-stages-track">${r.segments.map(s=>`<i class="${s.mode}" style="flex:${s.duration}"></i>`).join('')}</div>
      <div class="report-stage report-stage-head${r.model==='M5 Smart'?' report-stage-no-milk':''}"><span>Mode / method</span><span>Level</span><span>Duration</span>${r.model==='M5 Smart'?'':'<span>Milk · oz</span>'}</div>
      ${r.segments.map(s=>`<div class="report-stage${r.model==='M5 Smart'?' report-stage-no-milk':''}"><div><b><i class="${s.mode}"></i>${names[s.mode]}</b><small>${methods[s.method]} · ${clock(s.start)}</small></div>
        <div class="report-stage-levels">${visibleSides.map(k=>`<span>${k.toUpperCase()} ${s.levels[k]}</span>`).join('')}</div><b>${clock(s.duration)}</b>${r.model==='M5 Smart'?'':'<b>'+amount(visibleSides.reduce((sum,k)=>sum+s[k],0))+'</b>'}</div>`).join('')||'<p class="report-muted">No pumping time recorded.</p>'}
      ${r.edited && r.model!=='M5 Smart'?'<p class="report-muted">The curve and stage milk reflect the original measurements.</p>':''}
    </section>`;
  }
  function reportDate(r) {
    return new Date(r.startedAt).toLocaleString('en-US', {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  }
  function durationWheel(name, max, value, unit) {
    const selected = Math.min(max, value);
    return `<div class="report-edit-wheel-column">
      <input type="hidden" name="${name}" value="${selected}">
      <div class="report-edit-wheel" data-wheel="${name}" role="spinbutton" tabindex="0"
        aria-label="${name}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${selected}">
        ${Array.from({length:max+1}, (_, i) =>
          `<div class="report-edit-option" data-value="${i}" aria-hidden="true">${String(i).padStart(2,'0')}</div>`
        ).join('')}
      </div>
      <span class="report-edit-wheel-unit" aria-hidden="true">${unit}</span>
    </div>`;
  }
  function editForm(r) {
    const capacity = window.air2CapacityOz().toFixed(2);
    const duration = Math.max(0, Math.floor(r.duration));
    return `<div class="report-edit-backdrop">
      <section class="report-edit-sheet" role="dialog" aria-modal="true" aria-labelledby="report-edit-title">
        <header><h2 id="report-edit-title">Edit session</h2>
          <button type="button" class="report-edit-close" data-report="cancel" aria-label="Close editor">×</button>
        </header>
        <form>
          <div class="report-edit-fields">${reportSides(r).map(k=>`<label>${sideLabel(k)}
            <span class="report-edit-amount"><input type="number" inputmode="decimal" name="${k}"
              min="0" max="${capacity}" step="0.01" required value="${amount(r.sides[k].volume)}"><small>oz</small></span>
          </label>`).join('')}</div>
          <div class="report-edit-duration" role="group" aria-labelledby="report-edit-duration-title">
            <span id="report-edit-duration-title">Session duration</span>
            <div class="report-edit-wheels">
              ${durationWheel('minutes',999,Math.floor(duration/60),'min')}
              ${durationWheel('seconds',59,duration%60,'sec')}
            </div>
          </div>
          <button type="submit" class="report-edit-apply">Apply changes</button>
          <button type="button" class="report-edit-cancel" data-report="cancel">Cancel</button>
        </form>
      </section></div>`;
  }
  function bindDurationWheels(form) {
    const apply = form.querySelector('.report-edit-apply');
    const sync = Array.from(form.querySelectorAll('[data-wheel]'), wheel => {
      const input = form.elements[wheel.dataset.wheel];
      const row = wheel.firstElementChild.offsetHeight;
      const max = wheel.children.length - 1;
      let selected;
      function update() {
        const value = Math.min(max, Math.max(0, Math.round(wheel.scrollTop/row)));
        selected?.classList.remove('selected');
        selected = wheel.children[value];
        selected.classList.add('selected');
        wheel.setAttribute('aria-valuenow', value);
        input.value = value;
        apply.disabled = Number(form.elements.minutes.value)*60 + Number(form.elements.seconds.value) === 0;
      }
      wheel.scrollTop = Number(input.value)*row;
      update();
      wheel.addEventListener('scroll', update, {passive:true});
      wheel.addEventListener('click', e => {
        const option = e.target.closest('[data-value]');
        if (option) {
          wheel.scrollTop = Number(option.dataset.value)*row;
          update();
        }
      });
      wheel.addEventListener('keydown', e => {
        const current = Number(input.value);
        const values = {ArrowUp:current-1, ArrowDown:current+1, Home:0, End:max};
        if (!Object.hasOwn(values,e.key)) return;
        e.preventDefault();
        wheel.scrollTop = Math.min(max, Math.max(0, values[e.key]))*row;
        update();
      });
      return update;
    });
    form.addEventListener('submit', () => sync.forEach(update => update()));
  }
  function openEditor() {
    edit=true;
    overlay.querySelector('.air2-report').inert=true;
    overlay.insertAdjacentHTML('beforeend',editForm(report));
    const sheet = overlay.querySelector('.report-edit-sheet');
    bindDurationWheels(sheet.querySelector('form'));
    const close = sheet.querySelector('.report-edit-close');
    const cancel = sheet.querySelector('.report-edit-cancel');
    sheet.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const edge = e.shiftKey ? close : cancel;
      if (e.target !== edge) return;
      e.preventDefault();
      (e.shiftKey ? cancel : close).focus();
    });
    close.focus({preventScroll:true});
  }
  function closeEditor() {
    edit=false;
    overlay.querySelector('.report-edit-backdrop').remove();
    overlay.querySelector('.air2-report').inert=false;
  }
  function render() {
    const previous=overlay.querySelector('.report-scroll')?.scrollTop||0;
    const r=report;
    const date=reportDate(r);
    const chart=r.model==='M5 Smart' ? null : svgChart(r);
    overlay.innerHTML=`<section class="air2-report" role="dialog" aria-modal="true" aria-label="Pumping report">
      <header class="report-header"><button type="button" data-report="done" aria-label="Close report"><img src="./assets/pdcp-report-close-glyph.svg" alt=""></button>
      <span>${date}</span><button type="button" data-report="export" aria-label="Export report image">↗</button></header>
      <div class="report-scroll">${r.valid?'':'<p class="report-muted">No milk was recorded and pumping lasted 5 minutes or less.</p>'}
        <section class="report-entry r47-log" aria-label="Log pumping amount"><h2>Log Pumping Amount</h2>
          ${window.air2LogAmounts(state.milkL || 0, state.milkR || 0, false, singleSide(r))}
          <button type="button" class="report-entry-duration" data-report="edit" aria-label="Edit session duration"><span>Duration</span><b>${clock(r.duration)} ›</b></button>
        </section>
        ${chart ? `<section class="report-section"><div class="report-section-title report-pattern-title"><div class="report-heading-label"><img class="report-heading-icon" src="./assets/report-pattern-figma.svg" alt=""><h2>Pumping pattern</h2></div>${info("pumping pattern", "The chart shows milk flow during this session.")}</div>
          <div class="report-pattern-card">
            <div class="report-chart">${chart.markup}<span class="report-legend">${reportSides(r).map(k=>`<i class="report-dot ${k}"></i>${k.toUpperCase()}`).join(' ')}</span><div class="report-chart-line" hidden style="top:${chartPadding.t/chart.height*100}%;height:${(chart.plotHeight-chartPadding.b-chartPadding.t)/chart.height*100}%"></div><div class="report-chart-tip" role="status" hidden></div></div>
            <details class="report-letdowns"><summary><span>Let-downs</span><span class="report-letdowns-action">Details <i class="report-letdown-chevron" aria-hidden="true"></i></span></summary><div class="report-letdowns-content">${letdownDetails(r)}</div></details>
          </div>
        </section>` : ''}${stages(r)}
        <div class="report-actions"><button type="button" data-report="done" class="report-primary">Done</button></div>
      </div><div class="report-message" role="status"></div></section>`;
    overlay.querySelector('.report-scroll').scrollTop=previous;
    if (chart) bindChart();
  }

  function bindChart() {
    const chart=overlay.querySelector('.report-chart'), svg=chart.querySelector('svg');
    const line=chart.querySelector('.report-chart-line'), tip=chart.querySelector('.report-chart-tip');
    let pointer;
    function show(e) {
      const box=svg.getBoundingClientRect();
      const f=Math.min(1,Math.max(0,((e.clientX-box.left)/box.width*336-34)/290));
      const elapsed=f*report.elapsed;
      const samples=report.samples;
      const index=samples.findIndex(point=>point.t>=elapsed);
      const next=samples[index<0?samples.length-1:index];
      const previous=samples[Math.max(0,index<0?samples.length-1:index-1)];
      const ratio=next.t===previous.t?0:(elapsed-previous.t)/(next.t-previous.t);
      const flow=k=>previous[k]+(next[k]-previous[k])*ratio;
      const left=(34+290*f)/336*100;
      line.style.left=left+'%'; tip.style.left=Math.max(22,Math.min(78,left))+'%';
      tip.innerHTML=`<b>${clock(elapsed)}</b><span>${reportSides(report).map(k=>k.toUpperCase()+' '+amount(flow(k))).join(' · ')} oz/min</span>`;
      line.hidden=tip.hidden=false;
    }
    svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointer=e.pointerId;svg.setPointerCapture(pointer);show(e);});
    svg.addEventListener('pointermove',e=>{if(e.pointerId===pointer)show(e);});
    for (const event of ['pointerup','pointercancel','lostpointercapture']) svg.addEventListener(event,()=>{pointer=null;tip.hidden=line.hidden=true;});
  }

  function rhythmPhases() {
    return report.segments.map(s=>({name:names[s.mode], kind:{stimulation:'stim',expression:'expr',mixed:'mix'}[s.mode],
      duration:clock(s.duration), seconds:s.duration, suction:String(s.levels.l), speed:String(s.speed), levels:{...s.levels}}));
  }
  function saveRhythm() {
    if (!report?.supportsPrograms || report.saved || !report.segments.length || !Array.isArray(state.rrCreatedRecords)) return;
    const records=state.rrCreatedRecords;
    let index=1;
    while (records.some(r=>r.name==='My rhythm '+index)) index++;
    const phases=rhythmPhases();
    records.unshift({id:'report-rhythm-'+report.startedAt,name:'My rhythm '+index,duration:clock(report.elapsed),
      description:'Recorded from a pumping session',source:'',parts:phases.map(p=>[p.kind,p.seconds]),phases});
    report.saved=true;
    const button=overlay.querySelector('[data-report="rhythm"]');
    button.firstElementChild.textContent='Saved';
    button.disabled=true;
  }

  function cancelRhythmHold() {
    if (!rhythmHold) return;
    clearTimeout(rhythmHold.timer);
    rhythmHold.button.classList.remove('is-holding');
    rhythmHold=null;
  }

  function beginRhythmHold(button, input) {
    if (!button || button.disabled || rhythmHold) return false;
    button.classList.add('is-holding');
    const timer=setTimeout(()=>{
      cancelRhythmHold();
      saveRhythm();
    },rhythmHoldMs);
    rhythmHold={button,input,timer};
    return true;
  }

  function done() {
    cancelRhythmHold();
    const milk=readings(state);
    for (const k of reportSides(report)) report.sides[k].volume=milk[k];
    report.valid=total(report)>0 || report.duration>300;
    if (report.valid) {
      state.rrConclusionPhases=rhythmPhases();
      state.rrConclusionDuration=clock(report.duration);
      state.hasLogged=true;
      state.lastSessionL=milk.l; state.lastSessionR=milk.r;
      state.lastSessionTotal=Math.round((milk.l+milk.r)*100)/100;
      if (!Array.isArray(state.air2SessionHistory)) state.air2SessionHistory=[];
      const id=state.air2ActiveSessionId || ('session-'+Date.now());
      let record=state.air2SessionHistory.find(item=>item.id===id);
      if (!record) { record={id,recordedAt:Date.now()}; state.air2SessionHistory.push(record); }
      Object.assign(record,{left:milk.l,right:milk.r,total:state.lastSessionTotal,duration:report.duration,pumpedSides:report.pumpedSides});
      state.air2ActiveSessionId=id;
    }
    const destination=state.logOriginPage || 'home';
    state.logOriginPage=null; state.modal=null; state.page=destination;
    state.running=false; state.paused=false;
    report=trace=pending=null; edit=false;
    overlay.remove(); overlay=null;
    for(const child of root.children) child.inert=false;
    v4View();
  }

  async function exportImage() {
    if (exporting) return;
    exporting=true;
    const r=report;
    try {
      const chart=r.model==='M5 Smart' ? null : svgChart(r,728,256);
      const chartTop=360;
      const detailsTop=chart ? chartTop+chart.height+30 : 0;
      const stagesTop=chart ? detailsTop+Math.max(54,r.letdowns.length*158)+36 : 333;
      const canvas=document.createElement('canvas');
      canvas.width=840;
      canvas.height=stagesTop+85+50*r.segments.length;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#f9f7f5';ctx.fillRect(0,0,canvas.width,canvas.height);
      function text(value,x,y,size=24,color='#240f1b') {
        ctx.fillStyle=color;ctx.font=size+'px Arial';ctx.fillText(value,x,y);
      }
      text((r.model || 'Air 2')+' · Pumping report',56,65,36);
      text(new Date(r.startedAt).toLocaleString(),56,106,20,'#68525d');
      text(amount(total(r))+' oz',56,180,56,'#97002d');
      text('Session duration '+clock(r.duration),56,225);
      const visibleSides=reportSides(r);
      for (const [i,k] of visibleSides.entries()) {
        const x=56+i*370;
        text(sideLabel(k)+' · '+amount(r.sides[k].volume)+' oz',x,280,26,colors[k]);
      }
      if (chart) {
      text('Pumping pattern',56,333,28);
      const url=URL.createObjectURL(new Blob([chart.markup],{type:'image/svg+xml;charset=utf-8'}));
      try {
        const img=new Image();
        await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});
        ctx.drawImage(img,56,chartTop,728,chart.height);
      } finally { URL.revokeObjectURL(url); }
      if (!r.letdowns.length) text('No let-downs recorded',56,detailsTop+18,21,'#68525d');
      r.letdowns.forEach((event,i)=>{
        const y=detailsTop+i*158;
        const status=eventStatus(event);
        text('Let-down '+(i+1)+' · '+eventRange(event)+(status?' · '+status:''),56,y+22,24);
        visibleSides.forEach((k,j)=>text(sideLabel(k),440+j*183,y+48,19,k==='l'?colors.l:'#845066'));
        eventRows.forEach(([label,unit,key],j)=>{
          const row=y+74+j*24;
          text(label+' · '+unit,56,row,19,'#68525d');
          visibleSides.forEach((k,column)=>text(eventValue(event,k,key),440+column*183,row,20));
        });
      });
      }
      text('Session stages',56,stagesTop,28);
      r.segments.forEach((s,i)=>{
        const levels=visibleSides.map(k=>k.toUpperCase()+' '+s.levels[k]).join(' / ');
        const milk=visibleSides.reduce((sum,k)=>sum+s[k],0);
        text(names[s.mode]+' · '+methods[s.method]+' · '+levels+' · '+clock(s.duration)+(r.model==='M5 Smart'?'':' · '+amount(milk)+' oz'),56,stagesTop+45+i*50,20);
      });
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if (!blob) throw new Error('PNG unavailable');
      const download=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=download;a.download='Air2-session-'+new Date(r.startedAt).toISOString().slice(0,10)+'.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(download),1000);
    } catch (_) {
      const status=overlay?.querySelector('.report-message');
      if(status)status.textContent='Image export is unavailable.';
    } finally { exporting=false; }
  }
  function attach() {
    for(const child of root.children) child.inert=true;
    root.append(overlay);
  }
  function show(session) {
    report=session;
    state.air2AutoSubmitPending=false;
    overlay=document.createElement('div');overlay.className='air2-report-overlay';
    const holdButton=event=>event.target.closest('[data-report="rhythm"]');
    overlay.addEventListener('pointerdown',event=>{
      if (!event.isPrimary || event.button!==0) return;
      const button=holdButton(event);
      if (beginRhythmHold(button,event.pointerId)) button.setPointerCapture(event.pointerId);
    });
    overlay.addEventListener('pointermove',event=>{
      if (rhythmHold?.input!==event.pointerId) return;
      const bounds=rhythmHold.button.getBoundingClientRect();
      if (event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom) cancelRhythmHold();
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) overlay.addEventListener(type,event=>{
      if (rhythmHold?.input===event.pointerId) cancelRhythmHold();
    });
    overlay.addEventListener('contextmenu',event=>{if(holdButton(event))event.preventDefault();});
    overlay.addEventListener('focusout',event=>{if(event.target===rhythmHold?.button)cancelRhythmHold();});
    overlay.addEventListener('keyup',event=>{if(event.key===rhythmHold?.input)cancelRhythmHold();});
    overlay.addEventListener('click',e=>{
      const action=e.target.closest('[data-report]')?.dataset.report;
      if(action==='done') done();
      if(action==='export') exportImage();
      if(action==='edit') openEditor();
      if(action==='cancel') {closeEditor();overlay.querySelector('[data-report="edit"]').focus();}
    });
    overlay.addEventListener('submit',e=>{
      e.preventDefault();
      const data=new FormData(e.target);
      const duration=Number(data.get('minutes'))*60+Number(data.get('seconds'));
      if (!duration) return;
      for(const k of reportSides(report)) { report.sides[k].volume=Number(data.get(k)); state[k==='l'?'milkL':'milkR']=report.sides[k].volume; }
      report.duration=duration;
      report.valid=total(report)>0 || duration>300;
      report.edited=duration!==report.elapsed || sides.some(k=>report.sides[k].volume!==report.original[k]);
      closeEditor();render();overlay.querySelector('[data-report="edit"]').focus();
    });
    overlay.addEventListener('keydown',e=>{
      const button=holdButton(e);
      if(button && (e.key===' ' || e.key==='Enter')){
        e.preventDefault();
        if(!e.repeat)beginRhythmHold(button,e.key);
        return;
      }
      if(e.key!=='Escape')return;
      e.stopPropagation();
      if(edit){closeEditor();overlay.querySelector('[data-report="edit"]').focus();}else done();
    });
    render();attach();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      overlay.querySelector('.air2-report').animate(
        [{transform:'translateY(100%)'},{transform:'translateY(0)'}],
        {duration:300,easing:'ease-out'}
      );
    }
    overlay.querySelector('.report-header [data-report="done"]').focus({preventScroll:true});
  }
  document.addEventListener('air2-amount-change', () => {
    if (!report || !overlay) return;
    const milk=readings(state);
    for (const k of reportSides(report)) report.sides[k].volume=milk[k];
    report.valid=total(report)>0 || report.duration>300;
    const card=overlay.querySelector('.report-total-card');
    if (card) card.outerHTML=summary(report);
  });
  function pendingLog() {
    if (pending) return {date:reportDate(pending),duration:pending.duration,
      singleSide:singleSide(pending)};
  }
  window.addEventListener('change',e=>{
    if (pending && e.target.matches('#demo [data-session-log-duration]')) {
      pending.duration=Number(e.target.value);
    }
  },true);
  window.addEventListener('click',e=>{
    const button=e.target.closest('#demo > .v4-overlay > .r47-log [data-v4]');
    if (!button || !pending || state.modal!=='log') return;
    if (button.dataset.v4==='control') {
      state.milkL=pending.original.l;
      state.milkR=pending.original.r;
      state.air2AutoSubmitPending=false;
      pending=trace=null;
      return;
    }
    if (button.dataset.v4!=='save') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const milk=readings(state);
    for (const k of reportSides(pending)) pending.sides[k].volume=milk[k];
    pending.edited=pending.duration!==pending.elapsed || reportSides(pending).some(k=>milk[k]!==pending.original[k]);
    pending.valid=total(pending)>0 || pending.elapsed>300;
    const session=pending;
    pending=null;
    show(session);
  },true);
  new MutationObserver(()=>{
    if(state.running) sample(state);
    if(state.modal==='log' && !pending && !report) {
      if (!trace) {
        start(state);
        trace.pumpedSides=new Set(['l','r']);
        trace.elapsed=state.logOriginPage ? 1200 : Math.max(0,Number(state.timer)||0);
        if (state.logOriginPage) { trace.current=null; trace.supportsPrograms=false; }
      }
      const session=snapshot();
      show(session);
    }
    else if(report && overlay && !overlay.isConnected) attach();
  }).observe(root,{childList:true,subtree:true});
  function applyRhythmStage(s) {
    const phase=s.reportRhythmStages?.[s.rhythmIndex];
    if(!phase || !s.selectedProgram)return;
    s.levelL=phase.levels.l;
    s.levelR=phase.levels.r;
    s.speed=Number(phase.speed);
  }
  function live(s) {
    const latest = trace?.samples[trace.samples.length - 1];
    return {
      leftFlow: s.running && !s.paused && !s.stoppedSides?.l ? s.demoBowlFlow?.l ?? latest?.l ?? 0 : 0,
      rightFlow: s.running && !s.paused && !s.stoppedSides?.r ? s.demoBowlFlow?.r ?? latest?.r ?? 0 : 0,
      letdowns: s.running ? trace?.events.length || 0 : 0
    };
  }
  window.Air2Report={start,sample,letdown,endLetdown,applyRhythmStage,live,pendingLog};
}());
