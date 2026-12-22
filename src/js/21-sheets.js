/* ---------- sheets ---------- */
const sheetHead=(eye,title,back)=>`<div class="sheet-head"><div class="sheet-grab"></div>${back?`<button class="sq tap" data-a="${back}" aria-label="Back">${I('chevL')}</button>`:''}<div class="t"><span>${eye}</span><h2>${title}</h2></div><button class="sq tap" data-a="closeSheet" aria-label="Close">${I('x',18)}</button></div>`;
const SHEETS={
  settings(){const t={train:'Training',food:'Food',coach:'Coach',app:'App',data:'Data'}[ui.setSec]||'Settings';return sheetHead('Settings',t)+`<div class="sheet-body set-sheet">${profSettings(ui.setSec)}</div>`},
  editsess(){
    const E=ui.editSess, s=E&&S.sessions.find(x=>x.id===E.id); if(!s) return sheetHead('Workout','Not found')+'<div class="sheet-body"></div>';
    return sheetHead(`${WD[parseISO(s.date).getDay()].slice(0,3)} ${fmtD(s.date)}`,`Edit ${esc(s.dayName)}`)+`<div class="sheet-body">
     ${E.ex.map((e,i)=>`<section class="es-ex"><div class="row spread"><b>${esc(e.name)}</b><button class="link plain tap" data-a="esRmEx" data-i="${i}">Remove</button></div>
      <div class="es-sets">${e.sets.map((x,j)=>`<div class="es-row${x.d?' dropw':''}"><span class="es-n">${x.d?'Drop':`Set ${j+1-e.sets.slice(0,j).filter(y=>y.d).length}`}</span>
        <label class="es-f"><input class="tn" type="text" inputmode="decimal" data-num="dec" data-es="w" data-i="${i}" data-j="${j}" value="${fmtW(toDisp(x.w))}" aria-label="Weight"><span>${U()}</span></label><span class="es-x">×</span>
        <label class="es-f"><input class="tn" type="text" inputmode="numeric" data-num="int" data-es="r" data-i="${i}" data-j="${j}" value="${x.r}" aria-label="Reps"><span>reps</span></label>
        <button class="sq sm tap" data-a="esRm" data-i="${i}" data-j="${j}" aria-label="Remove set">${I('x',16)}</button></div>`).join('')}</div>
      <button class="link tap" data-a="esAdd" data-i="${i}">${I('plus',15)} Add set</button></section>`).join('')||'<p class="muted">No exercises left. Save to delete this workout, or close to keep it.</p>'}
     <button class="btn btn-primary btn-block tap" data-a="esSave">${I('check',18)} Save changes</button></div>`;
  },
  exmenu(){
    const d=S.plan[ui.planDay], i=ui.exMenu, e=d&&d.exercises[i]; if(!e) return sheetHead('Exercise','')+'<div class="sheet-body"></div>';
    const row=(k,icon,label,dd,dis)=>`<button class="li tap" data-a="exDo" data-k="${k}" data-i="${i}"${dd!=null?` data-d="${dd}"`:''} ${dis?'disabled':''}><span class="mi">${I(icon,20)}</span><div class="lt"><b>${label}</b></div></button>`;
    return sheetHead(esc(e.muscle),esc(e.name))+`<div class="sheet-body"><section class="grp flat">
     ${row('editEx','pencil','Edit sets, reps and rest')}
     ${row('starEx','star',e.star?'Remove from main lifts':'Mark as a main lift · tracked on Progress')}
     ${row('mvEx','up','Move up',-1,i===0)}
     ${row('mvEx','down','Move down',1,i===d.exercises.length-1)}
     ${row('dupEx','copy','Duplicate')}
     </section><button class="btn btn-ghost btn-block tap c-danger" data-a="exDo" data-k="delEx" data-i="${i}">${I('trash',18)} Delete exercise</button></div>`;
  },
  muscle(){
    const m=ui.mapSel, t=volTarget(m)||0, d=doneThisWeek(m), ds=daysSince(m), ws=weekStart(todayISO()), p=prog(), c=p.volLog&&p.volLog.week===ws&&p.volLog.changes?p.volLog.changes[m]:null;
    const ex={};weekSessions(ws).forEach(s=>s.exercises.filter(e=>e.muscle===m).forEach(e=>ex[e.name]=(ex[e.name]||0)+e.sets.length));
    const left=Math.max(0,t-d);
    return sheetHead('This week',esc(m))+`<div class="sheet-body">
     <div class="big"><span class="v tn">${d}</span><span class="u">of ${t} sets</span></div>
     <span class="wk-bar" style="display:block"><i style="width:${t?Math.min(100,Math.round(d/t*100)):0}%"></i></span>
     <p class="muted" style="margin:0;line-height:1.5">${!t?'Not in your plan this week.':left?`${left} more set${left>1?'s':''} this week to hit the target.`:'Target hit for this week.'} ${ds==null?'Not trained yet.':ds===0?'Trained today.':`Last trained ${ds} day${ds>1?'s':''} ago.`}</p>
     ${Object.keys(ex).length?`<section class="grp flat">${Object.entries(ex).map(([n,k])=>`<button class="li tap" data-a="openLift" data-n="${esc(n)}"><div class="lt"><b>${esc(n)}</b></div><span class="lv tn">${k} set${k>1?'s':''}${I('chevR',16)}</span></button>`).join('')}</section>`:''}
     ${(ps=>ps.length>1?`<h4 class="pt-h">Look closer</h4><div class="mts" style="--n:${ps.length===4?4:3}">${ps.map(([k,x])=>`<button class="mt tap" data-a="partSheet" data-p="${k}"><span class="mt-pic"><img src="${musPic(PART_PIC[k])}" alt=""></span><span class="mt-n">${x[0]}</span></button>`).join('')}</div>`:'')(Object.entries(PARTS).filter(([,x])=>x[1]===m))}
     ${c&&c.why?`<p class="faint sm" style="margin:0;line-height:1.5">Why ${t} sets: ${esc(c.why)}</p>`:`<p class="faint sm" style="margin:0;line-height:1.5">Muscles grow from enough hard sets each week. Most people do well with about 10–20 a week per muscle.</p>`}</div>`;
  },
  part(){
    const part=ui.mapPart,[label,g]=PARTS[part]||[part,''],st=partStats(part),lv=recLevel(g),rm=(recModel()||{})[g],R=rm&&rm.R!=null?Math.round(rm.R*100):null,lc=label.toLowerCase();
    const ago=d=>{const n=diffDays(d,todayISO());return n<=0?'today':n===1?'yesterday':`${n} days ago`};
    const mx=Math.max(1,...st.weeks),wl=['This wk','Last wk','2 wk ago','3 wk ago'];
    const bars=[3,2,1,0].map(i=>`<div class="pw"><div class="pw-v tn">${Math.round(st.weeks[i]*10)/10||''}</div><div class="pw-b"><i style="height:${Math.round(st.weeks[i]/mx*100)}%"${i===0?' class="now"':''}></i></div><div class="pw-l">${wl[i]}</div></div>`).join('');
    const rows=st.list.map(o=>`<button class="li tap" data-a="openLift" data-n="${esc(o.name)}"><div class="lt"><b>${esc(o.name)}</b><span class="faint sm">${o.sets} set${o.sets>1?'s':''}${o.best&&+o.best.w?` · best ${fmtW(o.best.w)} ${U()} × ${o.best.r}`:o.best?` · best ${o.best.r} reps`:''} · ${ago(o.last)}</span></div><span class="lv"><span class="tk${o.role==='main'?' up':''}">${o.role==='main'?'Main':'Helps'}</span>${I('chevR',16)}</span></button>`).join('');
    const have=new Set(st.list.map(o=>o.name.toLowerCase())),picks=(PART_PICKS[part]||[]).filter(n=>!have.has(n.toLowerCase()));
    return sheetHead(g===label?'Muscle':esc(g),esc(label))+`<div class="sheet-body">
     <div class="pt-rec"><span class="mr-dot r${lv}"></span><div><b>${esc(recText(g))}</b>${R!=null&&lv>=0?`<span class="muted"> · ${R}% recovered</span>`:''}
       <div class="muted sm">${st.last?`Last worked ${ago(st.last.date)} with ${esc(st.last.name)}.`:`Nothing has worked your ${esc(lc)} in the last 4 weeks.`}</div></div></div>
     <div class="stats3"><div class="stat"><div class="k">Main sets</div><div class="v tn">${st.wk.main}<small> this wk</small></div></div><div class="stat"><div class="k">Helping sets</div><div class="v tn">${st.wk.help}</div></div><div class="stat"><div class="k">Exercises</div><div class="v tn">${st.list.length}<small> in 4 wk</small></div></div></div>
     <div class="pweeks" role="img" aria-label="Sets for ${esc(lc)}, last 4 weeks">${bars}</div>
     ${rows?`<h4 class="pt-h">What trained your ${esc(lc)}</h4><section class="grp flat">${rows}</section>`:''}
     ${picks.length?`<h4 class="pt-h">${rows?'Also good for':'Good picks for'} your ${esc(lc)}</h4><div class="pt-picks">${picks.map(n=>`<button class="pt-pick tap" data-a="openMedia" data-n="${esc(n)}">${I('dumbbell',15)}<span>${esc(n)}</span></button>`).join('')}</div>`:''}
     <p class="faint sm" style="margin:0;line-height:1.5"><b>Main</b>: your ${esc(lc)} do most of the work. <b>Helps</b>: they assist, and count as half a set in the weekly bars.</p></div>`;
  },
  lift(){
    /* sets in a row with the same weight read as one: 5 kg · 11, 11, 10 */
    const grp=L=>{const o=[];L.forEach(s=>{const g=o.at(-1);if(g&&Math.abs(g.w-s.w)<0.01)g.r.push(s.r);else o.push({w:s.w,r:[s.r]})});return o.map(g=>`<span class="sgr">${fmtW(g.w)} ${U()} · ${g.r.join(', ')}</span>`).join('')};
    const n=ui.progEx, st=liftStatus(n); if(!st.L.length) return sheetHead('Lift',esc(n))+'<div class="sheet-body"><p class="muted">Not done yet.</p></div>';
    const from=rangeFrom(), L=st.L.filter(x=>x.date>=from), last=st.L.at(-1), first=L[0], best=st.L.reduce((a,x)=>x.e>a.e?x:a);
    const ch=first&&L.length>1?last.e-first.e:null;
    const line=st.key==='new'?`Done ${st.L.length} time${st.L.length>1?'s':''}. A few more and the trend shows.`:ch!=null?(ch>0.05?`About <b>${fmtW(ch)} ${U()} stronger</b> than on ${fmtD(first.date)}.`:ch<-0.05?`About <b>${fmtW(-ch)} ${U()} weaker</b> than on ${fmtD(first.date)}. A lighter week can help.`:`About the same as on ${fmtD(first.date)}.`):'';
    return sheetHead(STATUS_TXT[st.key],esc(n))+`<div class="sheet-body">
     <div class="stats3"><div class="stat"><div class="k">Last time</div><div class="v tn">${fmtW(last.w)}<small> ${U()} × ${last.r}</small></div></div><div class="stat"><div class="k">Best set</div><div class="v tn">${fmtW(best.w)}<small> ${U()} × ${best.r}</small></div></div><div class="stat"><div class="k">Sessions</div><div class="v tn">${st.L.length}</div></div></div>
     ${line?`<p style="margin:0;line-height:1.5">${line}</p>`:''}
     <div class="range" role="group" aria-label="Time range">${Object.keys(RANGES).map(k=>`<button class="tap" aria-pressed="${ui.range===k}" data-a="prange" data-v="${k}">${k==='all'?'All':k.toUpperCase()}</button>`).join('')}</div>
     ${L.length>1?lineChart(L.map(x=>({y:toDisp(x.e),pr:x.pr})),{label:`${n} strength over time`})+`<div class="chart-axis"><span>${fmtD(L[0].date)}</span><span>○ new best</span><span>${fmtD(L.at(-1).date)}</span></div>`:''}
     ${fixBlock(n,st)}
     <div><span class="lbl">Sessions</span><section class="grp flat">${[...L].reverse().slice(0,12).map(x=>`<button class="li tap" data-a="openDay" data-d="${x.date}"><div class="lt"><b>${fmtD(x.date)}${x.pr?' <span class="badge">Best</span>':''}</b><span class="tn sgrs">${grp(x.sets)}</span></div><span class="lv">${I('chevR',16)}</span></button>`).join('')}</section></div></div>`;
  },
  report(){return sheetHead('Coach','Full report')+`<div class="sheet-body">${reportFull()}</div>`},
  planset(){
    const p=prog(), ph=phaseNow();
    return sheetHead('Training','Weekly plan')+`<div class="sheet-body">
     <div class="plan-now"><b>${ph.key==='block'?`Week ${ph.wk} of ${ph.len}`:ph.key==='deload'?'Lighter week':'Steady'}</b>
      <span>${ph.key==='deload'?'Less weight and fewer sets so your body recovers. Next week you start fresh.':ph.key==='steady'?'Stop each set when you have 1–2 reps left in you.':`Stop each set when you have about ${ph.rir} rep${ph.rir===1?'':'s'} left in you.`}</span></div>
     <div><div class="flabel">Progression</div><div class="optgrid col">
      <button class="opt2 tap ${p.mode==='block'?'on':''}" data-a="progMode" data-v="block"><b>Build up (recommended)</b><span>A little harder each week, then a lighter week</span></button>
      <button class="opt2 tap ${p.mode==='steady'?'on':''}" data-a="progMode" data-v="steady"><b>Steady</b><span>The same effort every week</span></button></div></div>
     <section class="grp flat">
      ${p.mode==='block'?LI('Weeks before a lighter week','',`<div class="seg" role="group" aria-label="Weeks before a lighter week">${[4,5,6].map(n=>`<button class="tap" aria-pressed="${p.len===n}" data-a="progLenSet" data-v="${n}">${n}</button>`).join('')}</div>`):''}
      ${LI('Last-rep sets on free weights','Off is safer. Machines and cables still go to the last rep.',SWITCH('progFailFree',p.failureFree,'Last-rep sets on free weights'))}
     </section>
     ${p.mode==='block'?`<div class="row wrap" style="gap:8px">${ph.key!=='deload'?`<button class="btn btn-ghost btn-sm tap" data-a="progEasy">Take a lighter week now</button>`:''}<button class="btn btn-ghost btn-sm tap" data-a="progRestart">Restart from week 1</button></div>`:''}</div>`;
  },
  coachset(){
    const c=C(), k=getKey(), ks=ui.keyStatus;
    return sheetHead('Coach','AI coach')+`<div class="sheet-body">
     <section class="grp flat">${LI('AI coach',c.on?(k?'Suggests weight and reps for every set':'On, but needs a key below'):'Off. The built-in coach handles your sets.',SWITCH('coachToggle',c.on,'AI coach on or off'))}</section>
     ${c.on?`<div><label class="flabel" for="gkey">AI key</label><p class="sm muted" style="margin:0 0 8px;line-height:1.5">Needs a free key from console.groq.com. It takes about 2 minutes. <a class="link" href="https://console.groq.com/keys" target="_blank" rel="noopener">How to get a key</a></p><div class="row"><input id="gkey" class="field grow" type="${ui.showKey?'text':'password'}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="gsk_… or sk-ant-…" value="${esc(k)}"><button class="sq tap" data-a="keyShow" aria-label="${ui.showKey?'Hide key':'Show key'}">${I('eye',18)}</button></div></div>
     <div class="row"><button class="btn btn-primary btn-sm grow tap" data-a="keySave">Save key</button><button class="btn btn-ghost btn-sm grow tap" data-a="keyTest" ${k&&!(ks&&ks.kind==='busy')?'':'disabled'}>${ks&&ks.kind==='busy'?'Testing…':'Test key'}</button></div>
     ${ks&&ks.msg?`<span class="sm ${ks.kind==='ok'?'c-lime':ks.kind==='err'?'c-danger':'muted'}">${esc(ks.msg)}</span>`:''}
     <section class="grp flat">
      ${isClaude()
        ?LI('Claude model','Haiku 5.5 is quick and cheap. Sonnet 5.5 thinks harder and costs about 20 times more per answer. Food photos always use Haiku.',`<div class="seg" role="group"><button class="tap" aria-pressed="${c.model==='fast'}" data-a="coachModel" data-v="fast">Haiku</button><button class="tap" aria-pressed="${c.model==='smart'}" data-a="coachModel" data-v="smart">Sonnet</button></div>`)
        :LI('Model','Fast is quick and cheap. Smart thinks harder.',`<div class="seg" role="group"><button class="tap" aria-pressed="${c.model==='smart'}" data-a="coachModel" data-v="smart">Smart</button><button class="tap" aria-pressed="${c.model==='fast'}" data-a="coachModel" data-v="fast">Fast</button></div>`)}
      ${LI('Use my body weight','For food and progress advice',SWITCH('coachBody',c.body,'Use my body weight'))}
     </section>
     ${k?(ui.confirm==='rmkey'?`<p class="err">Remove the key? Saved coach answers and the chat are cleared too.</p><div class="row"><button class="btn btn-sm tap" style="background:var(--danger);color:#fff" data-a="rmKey">Remove key</button><button class="btn btn-ghost btn-sm tap" data-a="cancelConfirm">Keep</button></div>`:`<div><button class="link danger tap" data-a="askRmKey">Remove key</button></div>`):''}
     <p class="faint" style="margin:0;font-size:12px;line-height:1.5">A Claude key from console.anthropic.com also works. Your key stays on this phone and is never included in backups.</p>`:''}</div>`;
  },
  dataset(){
    const hasDemo=S.sessions.some(s=>s.demo)||S.profile.weights.some(x=>x.demo);
    return sheetHead('Data','Backup and restore')+`<div class="sheet-body">
     <p class="muted" style="margin:0;line-height:1.5">Your data is saved on this phone. A backup has your plan, every set, your weigh-ins and coach answers. Your AI key is never included.</p>
     <section class="grp flat">
      ${LINK('saveBackupFile','Save backup file','')}
      ${LINK('copyBackup','Copy as text','')}
      ${LINK('openRestore','Restore from a backup','')}
      ${hasDemo?LINK('clearDemo','Remove sample data',''):LINK('loadDemo','Try sample data','6 weeks of made-up workouts. Remove any time.')}
     </section>
     ${ui.resetArm?`<p class="err">This deletes your plan, every workout and all weigh-ins. It can't be undone. Type DELETE to confirm.</p><input id="resetTxt" class="field" autocomplete="off" autocapitalize="characters" placeholder="DELETE" aria-label="Type DELETE to confirm"><div class="row"><button class="btn btn-sm grow tap" id="resetGo" style="background:var(--danger);color:#fff" data-a="reset" disabled>Delete everything</button><button class="btn btn-ghost btn-sm grow tap" data-a="resetCancel">Cancel</button></div>`:`<div><button class="link danger tap" data-a="resetArm">Reset all data</button></div>`}</div>`;
  },
  import(){
    if(ui.imp==='paste') return sheetHead('Import plan','Paste your plan','impMenu')+`<div class="sheet-body">
      <textarea id="impText" class="field" placeholder="${esc(EXAMPLE)}" aria-label="Workout plan text">${esc(ui.importText)}</textarea>
      ${ui.impErr?`<p class="err">${esc(ui.impErr)}</p>`:''}
      <div class="row"><button class="btn btn-ghost tap" data-a="impExample">Use example</button><button class="btn btn-primary grow tap" id="parseBtn" data-a="impParse" ${ui.importText.trim()?'':'disabled'}>Read plan</button></div>
      <p class="faint" style="margin:0;line-height:1.6;font-size:13px">One exercise per line, like “Bench Press | 4 sets | 8 reps”, “Bench Press 4x8” or “3 sets of 10”. A line starting with “Day 1” begins a new day.</p></div>`;
    if(ui.imp==='preview'){const p=ui.parsed;return sheetHead('Import plan',`Found ${p.length} day${p.length>1?'s':''}`,'impPaste')+`<div class="sheet-body">
      ${p.map((d,i)=>`<div class="pv"><div class="row spread"><b style="font-size:15px">${esc(d.name)}</b><span class="badge">Day ${i+1}</span></div><ul>${d.exercises.map(e=>`<li style="display:flex;align-items:center;gap:8px">${mdot(e.muscle)}${esc(e.name)}<span class="faint" style="margin-left:auto">${e.sets}×${repsTxt(e)}</span></li>`).join('')}</ul></div>`).join('')}
      <button class="btn btn-primary btn-block tap" data-a="impApply" data-m="replace">Replace my plan</button>
      ${S.plan.length?`<button class="btn btn-ghost btn-block tap" data-a="impApply" data-m="append">Add as extra days</button>`:''}</div>`}
    return sheetHead('Import plan','Bring in a workout')+`<div class="sheet-body">
      <button class="opt tap" data-a="impPaste"><span class="ic">${I('clip',24)}</span><div><b>Paste a plan</b><span>From your notes, a message or your coach.</span></div></button>
      <button class="opt tap" data-a="impUpload"><span class="ic">${I('upload',24)}</span><div><b>Upload a file</b><span>A .txt or .md file with your plan.</span></div></button>
      <div class="foot-note">Plans are saved on this device</div></div>`;
  },
  exercise(){
    const isNew=ui.editEx==null, d=S.plan[ui.planDay];
    const e=isNew?{name:'',muscle:'Chest',sets:3,reps:10,rest:S.settings.rest}:d.exercises[ui.editEx];
    return sheetHead(`Day ${ui.planDay+1} · ${esc(d.name)}`,isNew?'Add exercise':'Edit exercise')+`<div class="sheet-body">
     <div><label class="flabel" for="exName">Exercise name</label><div class="srch">${I('search',18)}<input id="exName" class="field" value="${esc(e.name)}" autocomplete="off" autocapitalize="words" placeholder="Search or type a name"></div><div id="exSug" class="exsug">${isNew?exSugHTML(''):''}</div></div>
     <div><label class="flabel" for="exMuscle">Muscle group</label><select id="exMuscle" class="field" onchange="this.dataset.touched=1">${MUSCLES.map(m=>`<option ${m===e.muscle?'selected':''}>${m}</option>`).join('')}</select></div>
     <div class="form-grid"><div><label class="flabel" for="exSets">Sets</label><input id="exSets" class="field tn" inputmode="numeric" pattern="[0-9]*" data-num="int" value="${e.sets}"></div><div><label class="flabel" for="exReps">Reps</label><input id="exReps" class="field tn" inputmode="tel" value="${repsTxt(e)}"></div><div><label class="flabel" for="exRest">Rest (s)</label><input id="exRest" class="field tn" inputmode="numeric" pattern="[0-9]*" data-num="int" value="${e.rest||S.settings.rest}"></div></div>
     <div><label class="flabel" for="exInc">Smallest weight step (${U()})</label><input id="exInc" class="field tn" inputmode="decimal" data-num="dec" value="${e.name?stepFor(e.name):''}" placeholder="${U()==='lb'?'5':'2.5'} dumbbells · 5 machines"><div class="faint" style="font-size:12px;margin-top:6px">How much this machine or rack goes up each time.</div></div>
     <p class="err" id="exErr" hidden></p>
     <button class="btn btn-primary btn-block tap" data-a="saveEx">${isNew?'Add to Day '+(ui.planDay+1):'Save changes'}</button>
     ${isNew?'':`<button class="btn btn-ghost btn-block tap" data-a="delEx" data-i="${ui.editEx}">Delete exercise</button>`}</div>`;
  },
  day(){
    const d=S.plan[ui.planDay];
    return sheetHead(`Day ${ui.planDay+1}`,'Edit day')+`<div class="sheet-body">
     <div><label class="flabel" for="dayName">Day name</label><input id="dayName" class="field" value="${esc(d.name)}"><p class="sm muted" style="margin:6px 0 0">${d.auto&&!d.customName?'Named from its exercises. Type a name to keep your own.':'Your own name.'}</p></div>
     ${d.auto&&!d.customName?'':`<button class="btn btn-ghost btn-block tap" data-a="dayAuto">Name it from its exercises</button>`}
     <button class="btn btn-primary btn-block tap" data-a="saveDay">Save</button>
     ${ui.confirm==='dayDel'?`<p class="err">Delete “${esc(d.name)}” and its ${d.exercises.length} exercises? Logged workouts stay in your history.</p><div class="row"><button class="btn btn-sm grow tap" style="background:var(--danger);color:#fff" data-a="delDay">Delete day</button><button class="btn btn-ghost btn-sm grow tap" data-a="cancelConfirmSheet">Keep</button></div>`
       :`<button class="btn btn-ghost btn-block tap" data-a="askDayDel">Delete this day</button>`}</div>`;
  },
  change(){
    const cur=S.active&&S.active.dayId;
    return sheetHead('Today','Change workout')+`<div class="sheet-body">${S.plan.map((d,i)=>`<button class="day-opt tap" aria-current="${d.id===cur}" data-a="pickDay" data-id="${d.id}" ${hasEx(d)?'':'disabled style="opacity:.45"'}><div><b>Day ${i+1} · ${esc(d.name)}</b><span>${hasEx(d)?`${dayMuscles(d).join(', ')} · ${daySets(d)} sets`:'No exercises yet'}</span></div><span class="${d.id===cur?'c-lime':'faint'}">${I(d.id===cur?'check':'chevR')}</span></button>`).join('')}</div>`;
  },
  calendar(){
    const m=ui.calMonth||todayISO().slice(0,7), [y,mo]=m.split('-').map(Number);
    const first=new Date(y,mo-1,1), start=new Date(first); start.setDate(1-((first.getDay()+6)%7));
    const has=new Set(S.sessions.map(s=>s.date)), t=todayISO(); let cells='';
    for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const s=iso(d);
      cells+=`<button class="tap ${has.has(s)?'has':''} ${s===t?'today':''} ${d.getMonth()!==mo-1?'out':''}" data-a="calPick" data-d="${s}" aria-label="${fmtD(s)}">${d.getDate()}</button>`}
    const cnt=S.sessions.filter(s=>s.date.startsWith(m)).length;
    return sheetHead(cnt?`${cnt} workout${cnt===1?'':'s'} this month`:'No workouts this month',`${MONTHS[mo-1]} ${y}`)+`<div class="sheet-body">
     <div class="row spread"><button class="sq tap" data-a="calMove" data-d="-1" aria-label="Previous month">${I('chevL')}</button><button class="link tap" data-a="calPick" data-d="${t}">Today</button><button class="sq tap" data-a="calMove" data-d="1" aria-label="Next month">${I('chevR')}</button></div>
     <div class="month">${['M','T','W','T','F','S','S'].map(x=>`<span class="h">${x}</span>`).join('')}${cells}</div></div>`;
  },
  profile(){
    const p=S.profile;
    return sheetHead('Profile','Edit details')+`<div class="sheet-body">
     <div><label class="flabel" for="pName">Name</label><input id="pName" class="field" value="${esc(p.name)}"></div>
     ${p.tier||p.email?`<div><label class="flabel" for="pMail">Email</label><input id="pMail" class="field" type="email" inputmode="email" autocapitalize="none" value="${esc(p.email||'')}"></div>`:''}
     <div class="form-grid" style="grid-template-columns:1fr 1fr"><div><label class="flabel" for="pH">Height (cm)</label><input id="pH" class="field tn" inputmode="numeric" value="${p.height}"></div><div><label class="flabel" for="pA">Age</label><input id="pA" class="field tn" inputmode="numeric" value="${p.age}"></div></div>
     <p class="err" id="pErr" hidden></p><button class="btn btn-primary btn-block tap" data-a="saveProfile">Save</button></div>`;
  },
  tier(){const t=S.profile.tier;return sheetHead('Flowfit','Free or Plus')+`<div class="sheet-body">${tierCards(t,'pickTier')}<p class="tr-note">${t==='plus'?getKey()?'AI is on for you.':TIER_SAY.plus:'Free has no AI. Everything else in the app is yours.'}</p></div>`},
  chat(){
    const c=C(), msgs=c.chat, lift=mainLifts().find(n=>liftStatus(n).key==='stalled');
    const sugg=[lift?`Why is my ${lift} stuck?`:'What should I focus on this week?','Is my plan balanced?','Should I train 4 days a week?'];
    if(!coachReady()&&S.profile.tier) return sheetHead('Coach','Ask Coach')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">${aiOffTxt('Asking the coach is part of Plus.','')}</p>${noAI()?'<button class="btn btn-primary btn-block tap" data-a="openTier">See Plus</button>':''}</div>`;
    if(!coachReady()) return sheetHead('Coach','Ask Coach')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">Coach answers questions about your training once it has a free Groq or Claude key. It takes about a minute to set up.</p><button class="btn btn-primary btn-block tap" data-a="coachSetup">Set up Coach</button></div>`;
    return sheetHead('Coach','Ask Coach')+`<div class="sheet-body">
     <div class="msgs" id="msgs">${msgs.length?msgs.map((m,i)=>`${m.role==='user'&&m.at&&iso(new Date(m.at))!==todayISO()&&(!msgs[i-2]||!msgs[i-2].at||iso(new Date(msgs[i-2].at))!==iso(new Date(m.at)))?`<div class="msg-day">${fmtD(iso(new Date(m.at)))} · with your numbers from that day</div>`:''}<div class="msg ${m.role==='user'?'me':'ai'} ${m.err?'bad':''}" ${m.pending?'id="msg-live"':''}>${m.pending&&!m.content?'<span class="typing"><i></i><i></i><i></i></span>':m.role==='user'||m.err||m.pending?esc(m.content):mdLite(m.content)}${m.err&&i===msgs.length-1&&!ui.busy.chat?` <button class="link tap" data-a="chatRetry">Try again</button>`:''}</div>`).join('')
       :`<div class="empty-chat"><span class="sm muted">Ask about your training. Coach sees your last 6 weeks.</span>${sugg.map(q=>`<button class="chip tap" data-a="chatSuggest" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`}</div>
     <div class="chatbar"><input id="chatIn" class="field grow" placeholder="${online()?'Ask a question':'Offline'}" autocomplete="off" ${online()?'':'disabled'}>${ui.busy.chat?`<button class="sq tap" data-a="chatStop" aria-label="Stop">${I('x',18)}</button>`:`<button class="btn btn-primary tap" style="width:54px;padding:0" data-a="chatSend" aria-label="Send" ${online()?'':'disabled'}>${I('send',18)}</button>`}</div>
     ${msgs.length&&!ui.busy.chat?`<div><button class="link plain tap" data-a="chatClear">Clear chat</button></div>`:''}</div>`;
  },
  review(){
    const r=C().review, valid=r&&r.sig===planSig();
    let b;
    if(ui.busy.review) b=`<span class="sm muted">Checking your plan against the last 4 weeks…</span>${skel(4)}`;
    else if(valid) b=`${r.summary?`<p class="coach-sum">${esc(r.summary)}</p>`:''}${r.changes.length?actCards(r.changes.map(x=>x.type==='note'?{...x,type:'recover',exercise:null,value:null,state:x.state}:{...x}),'review'):'<span class="sm muted">No changes suggested.</span>'}<div class="row spread"><span class="meta">${madeAt(r.made)}</span><button class="link tap" data-a="runReview" ${offBtn()}>Run again</button></div>`;
    else b=`<span class="sm muted">Coach compares your days with the sets each muscle actually got in the last 4 weeks.</span><button class="btn btn-primary btn-block tap" data-a="runReview" ${offBtn()}>${online()?'Review my plan':'Offline'}</button>`;
    return sheetHead('Coach','Plan review')+`<div class="sheet-body">${b}${errLine('review')}</div>`;
  },
  media(){return mediaSheet()},
  credits(){const R=repCached();return sheetHead('App','Credits')+`<div class="sheet-body">
    <section class="grp">
     ${LI('Body drawing','Muscle shapes from react-native-body-highlighter · MIT licence · © 2022 ELABBASSI Hicham · redrawn and shaded for Flowfit')}
     ${LI('RepDB','Main library: ~700 exercises with start and end pictures, steps and tips · Exercise data by RepDB (repdb.co) · '+(R?`${R.list.length} saved on this phone`:'downloads the first time you’re online'))}
     ${LI('free-exercise-db','873 exercises with start and end photos · public domain (Unlicense) · built into the app')}
     ${LI('wger','Extra exercises found online when the others don’t have it · wger.de · CC-BY-SA 4.0')}
     ${LI('YouTube','Reels are YouTube Shorts from YouTube’s own search, played muted in YouTube’s player. Spelling help uses YouTube’s search suggestions.')}
    </section>
    <label class="flabel" for="ytKeyIn">Your YouTube API key (optional)</label>
    <input id="ytKeyIn" class="field" type="password" autocomplete="off" placeholder="Only if the free search stops working" value="${esc(ytKey())}">
    <button class="btn btn-ghost btn-block tap" data-a="ytKeySave">Save key</button>
    <p class="faint" style="margin:0;font-size:12px;line-height:1.5">The key stays on this phone and is not in backups or Google Sheets. Get one free from Google Cloud → YouTube Data API v3.</p></div>`},
  swap(){
    const a=S.active, e=a&&a.exercises[ui.swapI]; if(!e) return sheetHead('Swap','Exercise')+'<div class="sheet-body"></div>';
    const {own,lib}=swapOptions(e), sel=ui.swapSel;
    const opt=n=>`<button class="day-opt tap" aria-current="${sel===n}" data-a="swapSel" data-n="${esc(n)}"><div><b>${esc(n)}</b><span>${liftSessions(n).length?`Last ${fmtW(liftSessions(n).at(-1).w)} ${U()}`:''}</span></div>${sel===n?I('check',18):''}</button>`;
    return sheetHead('Swap '+esc(e.muscle.toLowerCase()),esc(e.name))+`<div class="sheet-body">
     <p class="muted" style="margin:0">Machine taken or something hurts? Pick another ${esc(e.muscle.toLowerCase())} exercise.</p>
     ${own.length?`<div class="flabel">From your training</div>${own.map(opt).join('')}`:''}
     ${lib.length?`<div class="flabel">More ${esc(e.muscle.toLowerCase())} exercises</div>${lib.map(opt).join('')}`:guidesOn()&&online()&&!LIB?skel(3):!own.length?`<p class="muted" style="margin:0">${online()?'No alternatives found.':'Go online to see more exercises.'}</p>`:''}
     ${sel?`<div class="row"><button class="btn btn-primary grow tap" data-a="swapDo" data-v="today">Just today</button><button class="btn btn-ghost grow tap" data-a="swapDo" data-v="plan">Replace in plan</button></div>`:''}</div>`;
  },
  setup(){
    const t=ui.setup||{}, p=prog(), grp=(k,label,opts)=>`<div><div class="flabel">${label}</div><div class="optgrid">${opts.map(([v,l,sub])=>`<button class="opt2 tap ${t[k]===v?'on':''}" data-a="setupPick" data-k="${k}" data-v="${v}"><b>${l}</b>${sub?`<span>${sub}</span>`:''}</button>`).join('')}</div></div>`;
    return sheetHead('About you','Set up your coaching')+`<div class="sheet-body">
     <div class="brand-hero">${logoMark(64)}</div>
     <p class="muted" style="margin:0;line-height:1.5;text-align:center">A few answers so targets fit you. Change them any time in Profile.</p>
     ${grp('exp','How long have you been lifting?',[['new','Under 6 months'],['mid','6–24 months'],['adv','2+ years']])}
     ${grp('goal','Main goal',[['muscle','Build muscle'],['strength','Get stronger'],['both','Both'],['cut','Lose fat, keep strength'],['recomp','Lean and fit','Build muscle, lose belly fat']])}
     <div class="form-grid" style="grid-template-columns:1fr 1.4fr"><div><label class="flabel" for="setupGoalDate">Goal date</label><input id="setupGoalDate" class="field tn" type="date" value="${esc(t.goalDate||'')}"></div><div><label class="flabel" for="setupGoalText">What's the goal?</label><input id="setupGoalText" class="field" maxlength="80" placeholder="e.g. Look fit in a t-shirt" value="${esc(t.goalText||'')}"></div></div>
     ${grp('effort','How hard do you train now?',[['easy','Stop well before it gets hard'],['close','Go close to my limit'],['failure','Go to failure often']])}
     ${grp('where','Where do you train?',[['gym','Full gym'],['machines','Mostly machines'],['home','Home, dumbbells']])}
     ${grp('mins','Session length',[['45','45 min'],['60','60 min'],['90','90 min']])}
     <div><label class="flabel" for="setupProtect">Anything to protect? (optional)</label><input id="setupProtect" class="field" maxlength="120" placeholder="e.g. left shoulder, no overhead pressing" value="${esc(t.protect||'')}"></div>
     ${grp('mode','How should training progress?',[['block','Build up (recommended)','A little harder each week, then a lighter week'],['steady','Keep it the same','Same effort every week']])}
     <div><div class="flabel">Muscles to grow most (up to 2, optional)</div><div class="mchips">${VGROUPS.map(m=>`<button class="chip tap" aria-pressed="${(t.prio||[]).includes(m)}" data-a="setupPrio" data-m="${m}">${m}</button>`).join('')}</div></div>
     <button class="btn btn-primary btn-block tap" data-a="setupSave">Save</button>
     <button class="link plain tap" data-a="setupLater">${S.profile.train?'Cancel':'Later'}</button></div>`;
  },
  sheetsync(){const u=sheetUrl();
    return sheetHead('Google Sheets','Sync to your sheet')+`<div class="sheet-body">
     <p class="muted" style="margin:0;line-height:1.5">Every finished workout, every set, each target with the numbers behind it, every Coach question and answer, and your weigh-ins go to your own Google Sheet. If you’re offline it waits and sends later.</p>
     <div><label class="flabel" for="shUrl">Your sheet’s web app link</label><input id="shUrl" class="field" type="url" inputmode="url" autocomplete="off" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(u)}"></div>
     ${ui.syncErr?`<span class="sm c-danger" style="line-height:1.45">${esc(ui.syncErr)}</span>`:''}
     <div class="row" style="gap:10px;flex-wrap:wrap"><button class="btn btn-primary tap" data-a="shSave">Save and test</button>${u?`<button class="btn btn-ghost tap" data-a="shAll" ${ui.syncing?'disabled':''}>${ui.syncing?'Syncing…':'Sync everything'}</button>`:''}</div>
     ${u?`<button class="link plain tap" data-a="shOff">Disconnect</button>`:''}
     <p class="faint sm" style="margin:0;line-height:1.5">The link stays on this phone and isn’t included in backups. Your API key is never sent.</p></div>`},
  coachlog(){
    const L=(S.coachLog||[]).slice().reverse().slice(0,150);
    const KIND={chat:'You asked',checkin:'Weekly check-in',fix:'Fix for a lift',recap:'Workout recap',targets:'Today’s targets',review:'Split review',why:'Why this target',session:'Session plan',trainer:'Set decision',report:'Coach report'};
    const flat=v=>typeof v==='string'||typeof v==='number'?String(v):Array.isArray(v)?v.map(flat).filter(Boolean).join('\n'):v&&typeof v==='object'?Object.entries(v).filter(([k])=>!['effort','rest'].includes(k)).map(([,x])=>flat(x)).filter(Boolean).join(' · '):'';
    const when=x=>{const d=new Date(x.at);return `${x.date?fmtD(x.date):''} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
    return sheetHead('Coach','Coach messages')+`<div class="sheet-body">
     <p class="muted" style="margin:0;line-height:1.5">Everything you asked Coach and everything it answered, newest first. It’s all included when you save a backup.</p>
     ${L.length?L.map(x=>`<div class="act"><div class="row spread"><span class="ty">${esc(KIND[x.kind]||x.kind)}</span><span class="sm faint tn">${esc(when(x))}</span></div>
       ${x.kind==='chat'?`<b style="font-size:15px">${esc(x.ask)}</b>`:''}
       ${x.error?`<span class="sm c-danger" style="line-height:1.45">${esc(x.error.msg)}${x.error.detail&&!String(x.error.msg).includes(String(x.error.detail).slice(0,40))?` (${esc(String(x.error.detail).slice(0,200))})`:''}</span>`:`<span class="sm" style="white-space:pre-wrap;line-height:1.5">${esc(flat(x.answer).slice(0,1500))}</span>`}</div>`).join(''):`<p class="muted" style="margin:0">Nothing yet. Ask Coach something and it shows up here.</p>`}</div>`},
  inc(){const n=ui.incName||'', cur=stepFor(n), u=U(), opts=u==='lb'?[2.5,5,10,15,20]:[1,1.25,2,2.5,4.5,5,7,10];
    return sheetHead(esc(n),'Weight jump')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">How much the weight goes up by on this machine.</p>
     ${!hasInc(n)&&learnedStep(n)?`<p class="sm" style="margin:0;line-height:1.5"><span class="c-lime">Learned from your logs: ${learnedStep(n)} ${u}.</span> Pick another if that’s wrong.</p>`:''}
     ${ui.incI!=null&&S.active&&S.active.exercises[ui.incI]&&!S.active.exercises[ui.incI].sets.some(x=>x.done)?`<div><span class="flabel">More than one of this machine at your gym?</span><div class="seg" role="group" aria-label="Which machine">${['','A','B','C'].map(v=>`<button class="tap" aria-pressed="${(S.active.exercises[ui.incI].machine||'')===v}" data-a="setMach" data-i="${ui.incI}" data-v="${v}">${v||'Usual'}</button>`).join('')}</div><div class="faint" style="font-size:12px;margin-top:6px">Each machine keeps its own weights and history.</div></div>`:''}
     <div class="mchips">${opts.map(v=>`<button class="chip tap" aria-pressed="${Math.abs(v-cur)<0.01}" data-a="incPick" data-v="${v}">${v} ${u}</button>`).join('')}</div>
     <div><label class="flabel" for="incIn">Other (${u})</label><div class="row"><input id="incIn" class="field grow tn" type="text" inputmode="decimal" data-num="dec" enterkeyhint="done" autocomplete="off" value="${cur}"><button class="btn btn-primary tap" style="flex:none" data-a="incSave">Save</button></div></div>
     ${hasInc(n)?`<div><button class="link plain tap" data-a="incReset">Use the default (${U()==='lb'?incDefaultKg(n)*2:incDefaultKg(n)} ${u})</button></div>`:''}</div>`},
  backup(){return sheetHead('Backup','Copy this text')+`<div class="sheet-body"><p class="muted" style="margin:0">Your browser blocked automatic copying. Select all of the text below and copy it somewhere safe.</p><textarea id="bkText" class="field" readonly>${esc(backupText())}</textarea></div>`},
  restore(){return sheetHead('Backup','Restore data')+`<div class="sheet-body"><button class="btn btn-ghost btn-block tap" data-a="pickBackup">${I('upload',17)} Choose a backup file</button><label class="flabel" for="rsText">Or paste a backup</label><textarea id="rsText" class="field" placeholder="{&quot;v&quot;:1,…}"></textarea><p class="err" id="rsErr" hidden></p><p class="muted" style="margin:0">Restoring replaces everything currently in the app.</p><button class="btn btn-primary btn-block tap" data-a="restore">Replace with backup</button></div>`}
};
