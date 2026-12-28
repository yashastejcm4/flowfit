/* ---------- sheets ---------- */
const sheetHead=(eye,title,back)=>`<div class="sheet-head"><div class="sheet-grab"></div>${back?`<button class="sq tap" data-a="${back}" aria-label="Back">${I('chevL')}</button>`:''}<div class="t">${/^(Exercise|Settings|About you|Training|Profile|Food|Plan|Coach|Progress|Workout)$/.test(eye)?'':`<span>${eye}</span>`}<h2>${title}</h2></div><button class="sq tap" data-a="closeSheet" aria-label="Close">${I('x',18)}</button></div>`;
const SHEETS={
  settings(){const t={train:'Training',food:'Food',coach:'Coach',app:'App',data:'Data'}[ui.setSec]||'Settings';return sheetHead('Settings',t)+`<div class="sheet-body set-sheet">${profSettings(ui.setSec)}</div>`},
  editsess(){
    const E=ui.editSess, s=E&&S.sessions.find(x=>x.id===E.id); if(!s) return sheetHead('Workout','Not found')+'<div class="sheet-body"></div>';
    return sheetHead(`${WD_LONG[parseISO(s.date).getDay()].slice(0,3)} ${fmtD(s.date)}`,`Edit ${esc(s.dayName)}`)+`<div class="sheet-body">
     ${E.ex.map((e,i)=>`<section class="es-ex"><div class="row spread"><b>${esc(e.name)}</b><button class="link plain tap" data-a="esRmEx" data-i="${i}">Remove</button></div>
      <div class="es-sets">${e.sets.map((x,j)=>`<div class="es-row${x.d?' dropw':''}"><span class="es-n">${x.d?'Drop':`Set ${j+1-e.sets.slice(0,j).filter(y=>y.d).length}`}</span>
        ${isTime(e.name)?'':`<label class="es-f"><input class="tn" type="text" inputmode="decimal" data-num="dec" data-es="w" data-i="${i}" data-j="${j}" value="${fmtW(toDisp(x.w))}" aria-label="Weight"><span>${U()}</span></label><span class="es-x">×</span>`}
        <label class="es-f"><input class="tn" type="text" inputmode="numeric" data-num="int" data-es="r" data-i="${i}" data-j="${j}" value="${x.r}" aria-label="${isTime(e.name)?'Seconds':'Reps'}"><span>${isTime(e.name)?'seconds':'reps'}</span></label>
        <button class="sq sm tap" data-a="esRm" data-i="${i}" data-j="${j}" aria-label="Remove set">${I('x',16)}</button></div>`).join('')}</div>
      <button class="link tap" data-a="esAdd" data-i="${i}">${I('plus',15)} Add set</button></section>`).join('')||'<p class="muted">No exercises left. Save to delete this workout, or close to keep it.</p>'}
     <button class="btn btn-ghost btn-block tap" data-a="openEsAdd">${I('plus',18)} Add exercise</button>
     <button class="btn btn-primary btn-block tap" data-a="esSave">${I('check',18)} Save changes</button></div>`;
  },
  exmenu(){
    const d=S.plan[ui.planDay], i=ui.exMenu, e=d&&d.exercises[i]; if(!e) return sheetHead('Exercise','')+'<div class="sheet-body"></div>';
    const row=(k,icon,label,dd,dis)=>`<button class="li tap" data-a="exDo" data-k="${k}" data-i="${i}"${dd!=null?` data-d="${dd}"`:''} ${dis?'disabled':''}><span class="mi">${I(icon,20)}</span><div class="lt"><b>${label}</b></div></button>`;
    return sheetHead(esc(e.muscle),esc(e.name))+`<div class="sheet-body"><section class="grp flat">
     ${row('editEx','pencil','Edit sets, reps and rest')}
     ${row('starEx','star',e.star?'Remove from main lifts':'Mark as main lift')}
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
     <p class="muted" style="margin:0;line-height:1.5">${!t?'Not in your plan this week.':left?`${left} more set${left>1?'s':''} this week to reach your goal.`:'Target hit for this week.'} ${ds==null?'Not trained yet.':ds===0?'Trained today.':`Last trained ${ds} day${ds>1?'s':''} ago.`}</p>
     ${Object.keys(ex).length?`<section class="grp flat">${Object.entries(ex).map(([n,k])=>`<button class="li tap" data-a="openLift" data-n="${esc(n)}"><div class="lt"><b>${esc(n)}</b></div><span class="lv tn">${k} set${k>1?'s':''}${I('chevR',16)}</span></button>`).join('')}</section>`:''}
     ${(ps=>ps.length>1?`<h4 class="pt-h">Parts of this muscle</h4><div class="mts" style="--n:${ps.length===4?4:3}">${ps.map(([k,x])=>`<button class="mt tap" data-a="partSheet" data-p="${k}"><span class="mt-pic"><img src="${musPic(PART_PIC[k])}" alt=""></span><span class="mt-n">${x[0]}</span></button>`).join('')}</div>`:'')(Object.entries(PARTS).filter(([,x])=>x[1]===m))}
     ${c&&c.why?`<p class="faint sm" style="margin:0;line-height:1.5">Why ${t} sets: ${esc(c.why)}</p>`:`<p class="faint sm" style="margin:0;line-height:1.5">${t&&t<10?`${t} sets is a good start. As you get used to training, most people build up to 10 to 20 a week for each muscle.`:'Most people need 10 to 20 hard sets a week for each muscle.'}</p>`}</div>`;
  },
  part(){
    const part=ui.mapPart,[label,g]=PARTS[part]||[part,''],st=partStats(part),lv=recLevel(g),rm=(recModel()||{})[g],R=rm&&rm.R!=null?Math.round(rm.R*100):null,lc=label.toLowerCase();
    const ago=d=>{const n=diffDays(d,todayISO());return n<=0?'today':n===1?'yesterday':`${n} days ago`};
    const mx=Math.max(1,...st.weeks),wl=['This week','Last week','2 wk ago','3 wk ago'];
    const bars=[3,2,1,0].map(i=>`<div class="pw"><div class="pw-v tn">${Math.round(st.weeks[i]*10)/10||''}</div><div class="pw-b"><i style="height:${Math.round(st.weeks[i]/mx*100)}%"${i===0?' class="now"':''}></i></div><div class="pw-l">${wl[i]}</div></div>`).join('');
    const rows=st.list.map(o=>`<button class="li tap" data-a="openLift" data-n="${esc(o.name)}"><div class="lt"><b>${esc(o.name)}</b><span class="faint sm">${o.sets} set${o.sets>1?'s':''}${o.best&&+o.best.w?` · best ${fmtW(o.best.w)} ${U()} × ${o.best.r}`:o.best?` · best ${o.best.r} reps`:''} · ${ago(o.last)}</span></div><span class="lv"><span class="tk${o.role==='main'?' up':''}">${o.role==='main'?'Main':'Helps'}</span>${I('chevR',16)}</span></button>`).join('');
    const have=new Set(st.list.map(o=>o.name.toLowerCase())),picks=(PART_PICKS[part]||[]).filter(n=>!have.has(n.toLowerCase()));
    return sheetHead(g===label?'Muscle':esc(g),esc(label))+`<div class="sheet-body">
     <div class="pt-rec"><span class="mr-dot r${lv}"></span><div><b>${esc(recText(g))}</b>${R!=null&&lv>=0?`<span class="muted"> · ${R}% recovered</span>`:''}
       <div class="muted sm">${st.last?`Last worked ${ago(st.last.date)} with ${esc(st.last.name)}.`:`Nothing has worked your ${esc(lc)} in the last 4 weeks.`}</div></div></div>
     <div class="stats3"><div class="stat"><div class="k">Main sets</div><div class="v tn">${st.wk.main}<small> this week</small></div></div><div class="stat"><div class="k">Helping sets</div><div class="v tn">${st.wk.help}</div></div><div class="stat"><div class="k">Exercises</div><div class="v tn">${st.list.length}<small> in 4 weeks</small></div></div></div>
     <div class="pweeks" role="img" aria-label="Sets for ${esc(lc)}, last 4 weeks">${bars}</div>
     ${rows?`<h4 class="pt-h">What worked your ${esc(lc)}</h4><section class="grp flat">${rows}</section>`:''}
     ${picks.length?`<h4 class="pt-h">${rows?'Also good for':'Good picks for'} your ${esc(lc)}</h4><div class="pt-picks">${picks.map(n=>`<button class="pt-pick tap" data-a="openMedia" data-n="${esc(n)}">${I('dumbbell',15)}<span>${esc(n)}</span></button>`).join('')}</div>`:''}
     <p class="faint sm" style="margin:0;line-height:1.5"><b>Main</b>: your ${esc(lc)} doing the main work. <b>Helping</b>: your ${esc(lc)} only assisting. That counts as half a set.</p></div>`;
  },
  lift(){
    /* sets in a row with the same weight read as one: 5 kg · 11, 11, 10 */
    const grp=L=>{const o=[];L.forEach(s=>{const g=o.at(-1);if(g&&Math.abs(g.w-s.w)<0.01)g.r.push(s.r);else o.push({w:s.w,r:[s.r]})});return o.map(g=>`<span class="sgr">${g.w>0?`${fmtW(g.w)} ${U()} · `:''}${g.r.join(', ')}${g.w>0?'':isTime(ui.progEx)?' s':' reps'}</span>`).join('')};
    const n=ui.progEx, st=liftStatus(n); if(!st.L.length) return sheetHead('Lift',esc(n))+'<div class="sheet-body"><p class="muted">Not done yet.</p></div>';
    const from=rangeFrom(), L=st.L.filter(x=>x.date>=from), last=st.L.at(-1), first=L[0], best=st.L.reduce((a,x)=>x.e>a.e?x:a);
    const ch=first&&L.length>1?last.e-first.e:null;
    const line=!(last.w>0)?(ch>0?`<b>${ch} ${isTime(n)?'seconds':'reps'} more</b> than on ${fmtD(first.date)}.`:''):st.key==='new'?`Done ${st.L.length} time${st.L.length>1?'s':''}. A few more and the trend shows.`:ch!=null?(ch>0.05?`About <b>${fmtW(ch)} ${U()} stronger</b> than on ${fmtD(first.date)}.`:ch<-0.05?`About <b>${fmtW(-ch)} ${U()} weaker</b> than on ${fmtD(first.date)}. A lighter week can help.`:`About the same as on ${fmtD(first.date)}.`):'';
    return sheetHead(STATUS_TXT[st.key],esc(n))+`<div class="sheet-body">
     <div class="stats3"><div class="stat"><div class="k">Last time</div><div class="v tn">${last.w>0?`${fmtW(last.w)}<small> ${U()} × ${last.r}</small>`:`${last.r}<small>${isTime(n)?' s':' reps'}</small>`}</div></div><div class="stat"><div class="k">Best set</div><div class="v tn">${best.w>0?`${fmtW(best.w)}<small> ${U()} × ${best.r}</small>`:`${best.r}<small>${isTime(n)?' s':' reps'}</small>`}</div></div><div class="stat"><div class="k">Workouts</div><div class="v tn">${st.L.length}</div></div></div>
     ${line?`<p style="margin:0;line-height:1.5">${line}</p>`:''}
     <div class="range" role="group" aria-label="Time range">${Object.keys(RANGES).map(k=>`<button class="tap" aria-pressed="${ui.range===k}" data-a="prange" data-v="${k}">${k==='all'?'All':k.toUpperCase()}</button>`).join('')}</div>
     ${L.length>1?lineChart(L.map(x=>({y:x.w>0?toDisp(x.e):x.e,pr:x.pr})),{label:`${n} strength over time`})+`<div class="chart-axis"><span>${fmtD(L[0].date)}</span><span>○ new best</span><span>${fmtD(L.at(-1).date)}</span></div>`:''}
     ${fixBlock(n,st)}
     <div><span class="lbl">Past workouts</span><section class="grp flat">${[...L].reverse().slice(0,12).map(x=>`<button class="li tap" data-a="openDay" data-d="${x.date}"><div class="lt"><b>${fmtD(x.date)}${x.pr?' <span class="badge">Best</span>':''}</b><span class="tn sgrs">${grp(x.sets)}</span></div><span class="lv">${I('chevR',16)}</span></button>`).join('')}</section></div></div>`;
  },
  report(){return sheetHead('Coach','Your last workout')+`<div class="sheet-body">${reportFull()}</div>`},
  planset(){
    const p=prog(), ph=phaseNow();
    return sheetHead('Training','Weekly plan')+`<div class="sheet-body">
     <div class="plan-now"><b>${ph.key==='block'?`Week ${ph.wk} of ${ph.len}`:ph.key==='deload'?'Lighter week':'Steady'}</b>
      <span>${ph.key==='deload'?'Less weight and fewer sets so your body recovers. Next week you start fresh.':ph.key==='steady'?'Stop each set when you could do 1 or 2 more reps.':`Stop each set when you could do about ${ph.rir} more rep${ph.rir===1?'':'s'}.`}</span></div>
     <div><div class="flabel">How should training get harder?</div><div class="optgrid col">
      <button class="opt2 tap ${p.mode==='block'?'on':''}" data-a="progMode" data-v="block"><b>Build up (recommended)</b><span>Harder each week, then one lighter week</span></button>
      <button class="opt2 tap ${p.mode==='steady'?'on':''}" data-a="progMode" data-v="steady"><b>Steady</b><span>Same effort every week</span></button></div></div>
     <section class="grp flat">
      ${p.mode==='block'?LI('Weeks before a lighter week','',`<div class="seg" role="group" aria-label="Weeks before a lighter week">${[4,5,6].map(n=>`<button class="tap" aria-pressed="${p.len===n}" data-a="progLenSet" data-v="${n}">${n}</button>`).join('')}</div>`):''}
      ${LI('Go all out with free weights','Do every rep you can on the last set. Leaving this off is safer. Machines always do this.',SWITCH('progFailFree',p.failureFree,'Go all out with free weights'))}
     </section>
     ${p.mode==='block'?`<div class="row wrap" style="gap:8px">${ph.key!=='deload'?`<button class="btn btn-ghost btn-sm tap" data-a="progEasy">Take a lighter week now</button>`:''}<button class="btn btn-ghost btn-sm tap" data-a="progRestart">Restart from week 1</button></div>`:''}</div>`;
  },
  coachset(){
    const c=C();
    return sheetHead('Coach','AI coach')+`<div class="sheet-body">
     <section class="grp flat">${LI('AI coach',c.on?'Suggests weight and reps for every set':'Off. The built-in coach handles your sets.',SWITCH('coachToggle',c.on,'AI coach on or off'))}
      ${c.on?LI('Use my body weight','For food and progress advice',SWITCH('coachBody',c.body,'Use my body weight')):''}
      </section></div>`;
  },
  dataset(){
    const hasDemo=S.sessions.some(s=>s.demo)||S.profile.weights.some(x=>x.demo);
    return sheetHead('Data','Backup and restore')+`<div class="sheet-body">
     <p class="muted" style="margin:0;line-height:1.5">${saveOn()?'Your data is saved on this phone and online.':'Your data is saved on this phone only. If you lose the phone, a backup file brings it back.'} A backup file has your plan, every set, your weigh-ins and coach answers.</p>
     <section class="grp flat">
      ${LINK('saveBackupFile','Save backup file','')}
      ${LINK('copyBackup','Copy as text','')}
      ${LINK('openRestore','Restore from a backup','')}
      ${hasDemo?LINK('clearDemo','Remove sample data',''):!DEV?'':LINK('loadDemo','Try sample data','6 weeks of made-up workouts. Remove any time.')}
     </section>
     ${ui.resetArm?`<p class="err">This deletes your plan, every workout and all weigh-ins. It can’t be undone. Type DELETE to confirm.</p><input id="resetTxt" class="field" autocomplete="off" autocapitalize="characters" placeholder="DELETE" aria-label="Type DELETE to confirm"><div class="row"><button class="btn btn-sm grow tap" id="resetGo" style="background:var(--danger);color:#fff" data-a="reset" disabled>Delete everything</button><button class="btn btn-ghost btn-sm grow tap" data-a="resetCancel">Cancel</button></div>`:`<div><button class="link danger tap" data-a="resetArm">Reset all data</button></div>`}</div>`;
  },
  import(){
    if(ui.imp==='paste') return sheetHead('Import plan','Paste your plan','impMenu')+`<div class="sheet-body">
      <textarea id="impText" class="field" placeholder="${esc(EXAMPLE)}" aria-label="Workout plan text">${esc(ui.importText)}</textarea>
      ${ui.impErr?`<p class="err">${esc(ui.impErr)}</p>`:''}
      <div class="row"><button class="btn btn-ghost tap" data-a="impExample">Use example</button><button class="btn btn-primary grow tap" id="parseBtn" data-a="impParse" ${ui.importText.trim()?'':'disabled'}>Read plan</button></div>
      <p class="faint" style="margin:0;line-height:1.6;font-size:14px">One exercise per line, like “Bench Press 4x8” or “Plank 3 x 30 sec”. Put the day on its own line, like “Day 1”, “Push” or “Monday”.</p></div>`;
    if(ui.imp==='preview'){const p=ui.parsed;return sheetHead('Import plan',`Found ${p.length} day${p.length>1?'s':''}`,'impPaste')+`<div class="sheet-body">
      ${p.map((d,i)=>`<div class="pv"><div class="row spread"><b style="font-size:16px">${esc(d.name)}</b><span class="badge">Day ${i+1}</span></div><ul>${d.exercises.map(e=>`<li style="display:flex;align-items:center;gap:8px">${mdot(e.muscle)}${esc(e.name)}<span class="faint" style="margin-left:auto;text-align:right;flex:none">${srTxt(e)}${e.guess?' <em class="imp-g">guess</em>':''}</span></li>`).join('')}</ul></div>`).join('')}
      ${p.some(d=>d.exercises.some(e=>e.guess))?'<p class="sm muted" style="margin:0">“Guess” means the numbers weren’t in your text. You can change them on the Plan tab.</p>':''}
      ${(p.left||[]).length?`<div class="imp-left" role="alert"><b>${p.left.length} line${p.left.length>1?'s':''} couldn’t be read</b><span>${p.left.slice(0,5).map(l=>`“${esc(l.slice(0,60))}”`).join('<br>')}${p.left.length>5?`<br>and ${p.left.length-5} more`:''}</span><button class="link tap" data-a="impPaste">Fix the text</button></div>`:''}
      <button class="btn btn-primary btn-block tap" data-a="impApply" data-m="replace">${S.plan.length?'Replace my plan':'Use this plan'}</button>
      ${S.plan.length?`<button class="btn btn-ghost btn-block tap" data-a="impApply" data-m="append">Add as extra days</button>`:''}</div>`}
    return sheetHead('Import plan','Import a plan')+`<div class="sheet-body">
      <button class="opt tap" data-a="impPaste"><span class="ic">${I('clip',24)}</span><div><b>Paste a plan</b><span>Copy it from your notes or a message.</span></div></button>
      <button class="opt tap" data-a="impUpload"><span class="ic">${I('upload',24)}</span><div><b>Upload a file</b><span>A text file (.txt or .md).</span></div></button>
      <div class="foot-note">Your plan is saved on this phone</div></div>`;
  },
  exercise(){
    const isNew=ui.editEx==null, d=S.plan[ui.planDay];
    const e=isNew?{name:'',muscle:'Chest',sets:3,reps:10,rest:S.settings.rest}:d.exercises[ui.editEx];
    return sheetHead(`Day ${ui.planDay+1} · ${esc(d.name)}`,isNew?'Add exercise':'Edit exercise')+`<div class="sheet-body">
     <div><label class="flabel" for="exName">Exercise name</label><div class="srch">${I('search',18)}<input id="exName" class="field" value="${esc(e.name)}" autocomplete="off" autocapitalize="words" placeholder="Search or type a name"></div><div id="exSug" class="exsug">${isNew?exSugHTML(''):''}</div></div>
     <div><label class="flabel" for="exMuscle">Muscle group</label><select id="exMuscle" class="field" onchange="this.dataset.touched=1">${MUSCLES.map(m=>`<option ${m===e.muscle?'selected':''}>${m}</option>`).join('')}</select></div>
     <div class="form-grid"><div><label class="flabel" for="exSets">Sets</label><input id="exSets" class="field tn" inputmode="numeric" pattern="[0-9]*" data-num="int" value="${e.sets}"></div><div><label class="flabel" for="exReps" id="exRepsL">${isTime(e.name)?'Seconds':'Reps'}</label><input id="exReps" class="field tn" inputmode="tel" value="${repsTxt(e)}"></div><div><label class="flabel" for="exRest">Rest (sec)</label><input id="exRest" class="field tn" inputmode="numeric" pattern="[0-9]*" data-num="int" value="${e.rest||S.settings.rest}"></div></div>
     <div id="exIncW" ${isTime(e.name)?'hidden':''}><label class="flabel" for="exInc">Weight goes up by (${U()})</label><input id="exInc" class="field tn" inputmode="decimal" data-num="dec" value="${e.name?stepFor(e.name):''}" placeholder="${U()==='lb'?'5':'2.5'} dumbbells · 5 machines"><div class="faint" style="font-size:13px;margin-top:6px">The smallest jump your machine or dumbbells allow.</div></div>
     <p class="err" id="exErr" hidden></p>
     <button class="btn btn-primary btn-block tap" data-a="saveEx">${isNew?'Add to Day '+(ui.planDay+1):'Save changes'}</button>
     ${isNew?'':`<button class="btn btn-ghost btn-block tap" data-a="delEx" data-i="${ui.editEx}">Delete exercise</button>`}</div>`;
  },
  day(){
    const d=S.plan[ui.planDay];
    return sheetHead(`Day ${ui.planDay+1}`,'Edit day')+`<div class="sheet-body">
     <div><label class="flabel" for="dayName">Day name</label><input id="dayName" class="field" value="${esc(d.name)}"><p class="sm muted" style="margin:6px 0 0">${d.auto&&!d.customName?'Named from its exercises. Type a name to keep your own.':'You named this day.'}</p></div>
     ${d.auto&&!d.customName?'':`<button class="btn btn-ghost btn-block tap" data-a="dayAuto">Name it for me</button>`}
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
      cells+=`<button class="tap ${has.has(s)?'has':planned(s)?'pl':''} ${s===t?'today':''} ${d.getMonth()!==mo-1?'out':''}" data-a="calPick" data-d="${s}" aria-label="${fmtD(s)}">${d.getDate()}</button>`}
    const cnt=S.sessions.filter(s=>s.date.startsWith(m)).length;
    return sheetHead(cnt?`${cnt} workout${cnt===1?'':'s'} this month`:'No workouts this month',`${MONTHS[mo-1]} ${y}`)+`<div class="sheet-body">
     <div class="row spread"><button class="sq tap" data-a="calMove" data-d="-1" aria-label="Previous month">${I('chevL')}</button><button class="link tap" data-a="calPick" data-d="${t}">Today</button><button class="sq tap" data-a="calMove" data-d="1" aria-label="Next month">${I('chevR')}</button></div>
     <div class="month">${['M','T','W','T','F','S','S'].map(x=>`<span class="h">${x}</span>`).join('')}${cells}</div>
     <div class="cal-key sm muted"><span><i class="k1"></i>Done</span>${schedFixed()?'<span><i class="k2"></i>Training day</span>':''}</div></div>`;
  },
  profile(){
    const p=S.profile;
    return sheetHead('Profile','Edit details')+`<div class="sheet-body">
     <div><label class="flabel" for="pName">Name</label><input id="pName" class="field" value="${esc(p.name)}"></div>
     <div class="form-grid" style="grid-template-columns:1fr 1fr"><div><label class="flabel" for="pH">Height (cm)</label><input id="pH" class="field tn" inputmode="numeric" value="${p.height}"></div><div><label class="flabel" for="pA">Age (optional)</label><input id="pA" class="field tn" inputmode="numeric" value="${p.age||''}" placeholder="—"></div></div>
     <p class="err" id="pErr" hidden></p><button class="btn btn-primary btn-block tap" data-a="saveProfile">Save</button></div>`;
  },
  tier(){const t=tierNow();return sheetHead('Flowfit','Free or Plus',ui.tierBack)+`<div class="sheet-body">${tierCards(t,'pickTier')}<p class="tr-note">${aiOn()?'Plus is on. AI and online saving are ready.':t==='plus'?TIER_SAY.plus:'Free has no AI, and your data stays on this phone only.'}</p></div>`},
  chat(){
    const c=C(), msgs=c.chat, lift=mainLifts().find(n=>liftStatus(n).key==='stalled');
    const sugg=[lift?`Why is my ${lift} stuck?`:'What should I focus on this week?','Is my plan balanced?','Should I train 4 days a week?'];
    if(!coachReady()) return sheetHead('Coach','Ask the coach')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">${noAI()?esc(aiOffTxt()):'The AI coach is off. Turn it on in Settings › Coach.'}</p>${noAI()?'<button class="btn btn-primary btn-block tap" data-a="openTier">See Plus</button>':''}</div>`;
    return sheetHead('Coach','Ask the coach')+`<div class="sheet-body">
     <div class="msgs" id="msgs">${msgs.length?msgs.map((m,i)=>`${m.role==='user'&&m.at&&iso(new Date(m.at))!==todayISO()&&(!msgs[i-2]||!msgs[i-2].at||iso(new Date(msgs[i-2].at))!==iso(new Date(m.at)))?`<div class="msg-day">${fmtD(iso(new Date(m.at)))} · with your numbers from that day</div>`:''}<div class="msg ${m.role==='user'?'me':'ai'} ${m.err?'bad':''}" ${m.pending?'id="msg-live"':''}>${m.pending&&!m.content?aiMark(24,'think'):m.role==='user'||m.err||m.pending?esc(m.content):mdLite(m.content)}${m.err&&i===msgs.length-1&&!ui.busy.chat?` <button class="link tap" data-a="chatRetry">Try again</button>`:''}</div>`).join('')
       :`<div class="empty-chat"><span class="sm muted">The coach can see your last 6 weeks.</span>${sugg.map(q=>`<button class="chip tap" data-a="chatSuggest" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`}</div>
     <div class="chatbar"><input id="chatIn" class="field grow" placeholder="${online()?'Ask a question':'Offline'}" autocomplete="off" ${online()?'':'disabled'}>${ui.busy.chat?`<button class="sq tap" data-a="chatStop" aria-label="Stop">${I('x',18)}</button>`:`<button class="btn btn-primary tap" style="width:54px;padding:0" data-a="chatSend" aria-label="Send" ${online()?'':'disabled'}>${I('send',18)}</button>`}</div>
     ${msgs.length&&!ui.busy.chat?`<div><button class="link plain tap" data-a="chatClear">Clear chat</button></div>`:''}</div>`;
  },
  review(){
    const r=C().review, valid=r&&r.sig===planSig();
    let b;
    if(ui.busy.review) b=aiWait(4,'Checking your plan against the last 4 weeks');
    else if(valid) b=`<div class="ai-res${aiIn('review')}">${r.summary?`<div class="why-ai">${aiMark(18)}<p class="coach-sum">${esc(r.summary)}</p></div>`:''}${r.changes.length?actCards(r.changes.map(x=>x.type==='note'?{...x,type:'recover',exercise:null,value:null,state:x.state}:{...x}),'review'):'<span class="sm muted">No changes suggested.</span>'}<div class="row spread"><span class="meta">${madeAt(r.made)}</span><button class="link tap" data-a="runReview" ${offBtn()}>Run again</button></div></div>`;
    else b=`<span class="sm muted">The coach compares your days with the sets each muscle actually got in the last 4 weeks.</span><button class="btn btn-primary btn-block tap" data-a="runReview" ${offBtn()}>${online()?'Review my plan':'Offline'}</button>`;
    return sheetHead('Coach','Plan review')+`<div class="sheet-body">${b}${errLine('review')}</div>`;
  },
  media(){return mediaSheet()},
  credits(){const R=LIB?LIB.list.filter(r=>r.src==='r').length:0;return sheetHead('App','Credits')+`<div class="sheet-body">
    <section class="grp">
     ${LI('Exercise animations','Made by Flowfit in 3D. The body is adapted from human-muscle-rig 1.2.0 by Robin Neubauer, which is adapted from BodyParts3D, © The Database Center for Life Science · CC BY 4.0 · posed, relit and coloured by Flowfit')}
     ${LI('RepDB','Steps and tips for most exercises, and pictures for the ones we haven’t animated · Exercise data by RepDB (repdb.co) · '+(R?`${R} saved on this phone`:'downloads the first time you’re online'))}
     ${LI('free-exercise-db','Steps, and photos for exercises we haven’t animated · public domain (Unlicense) · built into the app')}
     ${LI('YouTube','Videos are YouTube Shorts from YouTube’s own search, played muted in YouTube’s player. Spelling help uses YouTube’s search suggestions.')}
     ${LI('Capacitor','Runs the Android app · MIT licence · © Drifty Co.')}
     ${LI('Inter and Sora','Fonts · SIL Open Font License 1.1 · © The Inter Project Authors, © The Sora Project Authors')}
     ${LINK('openLicences','Full licence texts','The complete wording of each licence above')}
    </section>
    </div>`},
  licences(){return sheetHead('Credits','Licences')+`<div class="sheet-body"><pre class="lic">${esc(ui.lic||'Loading…')}</pre></div>`},
  swap(){
    const a=S.active, e=a&&a.exercises[ui.swapI]; if(!e) return sheetHead('Swap','Exercise')+'<div class="sheet-body"></div>';
    const {own,lib}=swapOptions(e), sel=ui.swapSel;
    const mv=moveOf(e.name),opt=n=>pickRow(n,{a:'swapSel',on:sel===n,sub:moveOf(n)===mv?'Same movement':''}),q=(ui.pickQ||'').trim();
    return sheetHead(esc(e.name),'Swap exercise')+`<div class="sheet-body">
     ${pickSearch('Search any exercise')}
     ${q?`<div class="pk-list">${pickHits(q).map(opt).join('')||pickNone(q)}</div>`:`${own.length?`<div class="flabel">From your plan</div><div class="pk-list">${own.map(opt).join('')}</div>`:''}
     ${lib.length?`<div class="flabel">${own.length?'More':'Good swaps for your'} ${esc(e.muscle.toLowerCase())}${own.length?' exercises':''}</div><div class="pk-list">${lib.map(opt).join('')}</div>`:guidesOn()&&online()&&!LIB?skel(3):!own.length?`<p class="muted" style="margin:0">${online()?'No alternatives found.':'Go online to see more exercises.'}</p>`:''}`}
     ${sel?`<div class="row pk-foot"><button class="btn btn-primary grow tap" data-a="swapDo" data-v="today">Just today</button><button class="btn btn-ghost grow tap" data-a="swapDo" data-v="plan">Replace in plan</button></div>`:''}</div>`;
  },
  /* add an exercise to the workout you're in */
  addtoday(){const a=S.active,q=(ui.pickQ||'').trim(),sel=ui.addSel,d=a&&S.plan.find(x=>x.id===a.dayId);if(!a)return sheetHead('Today','Add exercise')+'<div class="sheet-body"></div>';
    const opt=n=>pickRow(n,{a:'addSel',on:sel===n,has:a.exercises.some(e=>!e.skipped&&mkey(e.name)===mkey(n))}),S0=addIdeas();
    return sheetHead('Today’s workout','Add exercise')+`<div class="sheet-body">
     ${pickSearch('Search any exercise')}
     ${q?`<div class="pk-list">${pickHits(q).map(opt).join('')||pickNone(q)}</div>`:S0.map(([t,L])=>`<div class="flabel">${esc(t)}</div><div class="pk-list">${L.map(opt).join('')}</div>`).join('')||skel(4)}
     ${sel?`<div class="row pk-foot"><button class="btn btn-primary grow tap" data-a="addToday" data-v="today">Just today</button>${d?`<button class="btn btn-ghost grow tap" data-a="addToday" data-v="plan">Every time</button>`:''}</div>`:''}</div>`;
  },
  setup(){
    const t=ui.setup||{}, p=prog(), grp=(k,label,opts)=>`<div><div class="flabel">${label}</div><div class="optgrid">${opts.map(([v,l,sub])=>`<button class="opt2 tap ${t[k]===v?'on':''}" data-a="setupPick" data-k="${k}" data-v="${v}"><b>${l}</b>${sub?`<span>${sub}</span>`:''}</button>`).join('')}</div></div>`;
    return sheetHead(S.profile.train?'Training':'About you',S.profile.train?'Your profile':'Set up your coaching')+`<div class="sheet-body">
     ${grp('exp','How long have you been lifting?',[['new','Just starting'],['mid','6+ months'],['adv','2+ years']])}
     ${grp('goal','What’s your main goal?',[['muscle','Build muscle'],['strength','Get stronger'],['both','Both'],['cut','Lose fat, keep strength'],['recomp','Lean and fit','Build muscle, lose belly fat']])}
     ${grp('where','Where do you train?',[['gym','Full gym'],['machines','Mostly machines'],['home','Home, dumbbells'],['body','Home, no equipment']])}
     ${grp('mins','How long is a workout?',[['45','45 min'],['60','60 min'],['90','90 min']])}
     <details class="moreq"><summary class="tap"><span><b>More options</b><span>Goal date, effort, injuries, focus muscles</span></span>${I('chevD',18)}</summary><div class="moreq-in">
     <div class="form-grid" style="grid-template-columns:1fr 1.4fr"><div><label class="flabel" for="setupGoalDate">Goal date</label><input id="setupGoalDate" class="field tn" type="date" value="${esc(t.goalDate||'')}"></div><div><label class="flabel" for="setupGoalText">What’s the goal?</label><input id="setupGoalText" class="field" maxlength="80" placeholder="e.g. Look fit in a t-shirt" value="${esc(t.goalText||'')}"></div></div>
     ${grp('effort','How hard do you train now?',[['easy','Stop well before it gets hard'],['close','Go close to my limit'],['failure','Until I can’t do another rep']])}
     <div><label class="flabel" for="setupProtect">Anything to protect? (optional)</label><input id="setupProtect" class="field" maxlength="120" placeholder="e.g. left shoulder, no overhead pressing" value="${esc(t.protect||'')}"></div>
     ${grp('mode','How should training get harder?',[['block','Build up (recommended)','Harder each week, then one lighter week'],['steady','Keep it the same','Same effort every week']])}
     <div><div class="flabel">Muscles to grow most (up to 2, optional)</div><div class="mchips">${VGROUPS.map(m=>`<button class="chip tap" aria-pressed="${(t.prio||[]).includes(m)}" data-a="setupPrio" data-m="${m}">${m}</button>`).join('')}</div></div>
     </div></details><button class="btn btn-primary btn-block tap" data-a="setupSave">Save</button>
     <button class="link plain tap" data-a="setupLater">${S.profile.train?'Cancel':'Later'}</button></div>`;
  },
  coachlog(){
    const L=(S.coachLog||[]).slice().reverse().slice(0,150);
    const KIND={chat:'You asked',checkin:'Weekly check-in',fix:'Fix for a lift',recap:'Workout recap',targets:'Today’s targets',review:'Split review',why:'Why this target',session:'Session plan',trainer:'Set decision',report:'Coach report'};
    const flat=v=>typeof v==='string'||typeof v==='number'?String(v):Array.isArray(v)?v.map(flat).filter(Boolean).join('\n'):v&&typeof v==='object'?Object.entries(v).filter(([k])=>!['effort','rest'].includes(k)).map(([,x])=>flat(x)).filter(Boolean).join(' · '):'';
    const when=x=>{const d=new Date(x.at);return `${x.date?fmtD(x.date):''} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
    return sheetHead('Coach','Coach messages')+`<div class="sheet-body">
     <p class="muted" style="margin:0;line-height:1.5">Everything you asked the coach and everything it answered, newest first. It’s all included when you save a backup.</p>
     ${L.length?L.map(x=>`<div class="act"><div class="row spread"><span class="ty">${esc(KIND[x.kind]||x.kind)}</span><span class="sm faint tn">${esc(when(x))}</span></div>
       ${x.kind==='chat'?`<b style="font-size:16px">${esc(x.ask)}</b>`:''}
       ${x.error?`<span class="sm c-danger" style="line-height:1.45">${esc(x.error.msg)}${x.error.detail&&!String(x.error.msg).includes(String(x.error.detail).slice(0,40))?` (${esc(String(x.error.detail).slice(0,200))})`:''}</span>`:`<span class="sm" style="white-space:pre-wrap;line-height:1.5">${esc(flat(x.answer).slice(0,1500))}</span>`}</div>`).join(''):`<p class="muted" style="margin:0">Nothing yet. Ask the coach something and it shows up here.</p>`}</div>`},
  inc(){const n=ui.incName||'', cur=stepFor(n), u=U(), opts=u==='lb'?[2.5,5,10,15,20]:[1,1.25,2,2.5,4.5,5,7,10];
    return sheetHead(esc(n),'Weight steps')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">How much this machine goes up each time.</p>
     ${learnedStep(n)?`<p class="sm" style="margin:0;line-height:1.5"><span class="c-lime">Learned from your workouts: ${learnedStep(n)} ${u}.</span> ${learnedLadder(n).rungs.slice(-4).map(w=>fmtW(fromDisp(w))).join(', ')} ${u}.</p>`:`<p class="sm muted" style="margin:0;line-height:1.5">Lift two different weights here and the app learns this by itself.</p>`}
     ${ui.incI!=null&&S.active&&S.active.exercises[ui.incI]&&!S.active.exercises[ui.incI].sets.some(x=>x.done)?`<div><span class="flabel">Does your gym have more than one of these?</span><div class="seg" role="group" aria-label="Which machine">${['','A','B','C'].map(v=>`<button class="tap" aria-pressed="${(S.active.exercises[ui.incI].machine||'')===v}" data-a="setMach" data-i="${ui.incI}" data-v="${v}">${v||'Usual'}</button>`).join('')}</div><div class="faint" style="font-size:13px;margin-top:6px">Each one keeps its own weights.</div></div>`:''}
     <div class="mchips">${opts.map(v=>`<button class="chip tap" aria-pressed="${Math.abs(v-cur)<0.01}" data-a="incPick" data-v="${v}">${v} ${u}</button>`).join('')}</div>
     <div><label class="flabel" for="incIn">Other (${u})</label><div class="row"><input id="incIn" class="field grow tn" type="text" inputmode="decimal" data-num="dec" enterkeyhint="done" autocomplete="off" value="${cur}"><button class="btn btn-primary tap" style="flex:none" data-a="incSave">Save</button></div></div>
     ${hasInc(n)?`<div><button class="link plain tap" data-a="incReset">${learnedStep(n)?`Use what the app learned (${learnedStep(n)} ${u})`:`Use the default (${U()==='lb'?incDefaultKg(n)*2:incDefaultKg(n)} ${u})`}</button></div>`:''}</div>`},
  backup(){return sheetHead('Backup','Copy this text')+`<div class="sheet-body"><p class="muted" style="margin:0">Your browser blocked automatic copying. Select all of the text below and copy it somewhere safe.</p><textarea id="bkText" class="field" readonly>${esc(backupText())}</textarea></div>`},
  restore(){return sheetHead('Backup','Restore data')+`<div class="sheet-body"><button class="btn btn-ghost btn-block tap" data-a="pickBackup">${I('upload',17)} Choose a backup file</button><label class="flabel" for="rsText">Or paste a backup</label><textarea id="rsText" class="field" placeholder="{&quot;v&quot;:1,…}"></textarea><p class="err" id="rsErr" hidden></p><p class="muted" style="margin:0">This replaces everything in the app now.</p><button class="btn btn-primary btn-block tap" data-a="restore">Replace with backup</button></div>`}
};
