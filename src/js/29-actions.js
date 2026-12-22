/* ---------- actions ---------- */
const act={
  homeName(){const v=(($('#homeName')||{}).value||'').trim();if(!v){const i=$('#homeName');if(i)i.focus();return}S.profile.name=v;S.nameAsked=true;render();toast(`Nice to meet you, ${v.split(' ')[0]}`)},
  trackToggle(){S.settings.share=!trackOn();buzz(8);render();toast(trackOn()?'Sharing is on. Thank you':'Sharing is off');if(trackOn())syncSoon(2000)},
  homeNameSkip(){S.nameAsked=true;render()},
  devTap(){const t=Date.now();ui.devT=(ui.devT||[]).filter(x=>t-x<3000);ui.devT.push(t);if(ui.devT.length<7)return;ui.devT=[];
    S.settings.dev=!S.settings.dev;save();render();toast(S.settings.dev?'Developer options on':'Developer options off');buzz(20)},
  splashSlowToggle(){S.settings.splashSlow=!S.settings.splashSlow;save();render();buzz(8);playSplash()},
  nav(d){if(d.v!=='food'&&ui.camStream){camStop();ui.food={mode:null}}if(ui.view===d.v){window.scrollTo({top:0,behavior:'smooth'});return}ui.view=d.v;updateNav();ui.dockOpen=false;ui.finish=null;ui.confirm=null;ui.resetArm=false;try{history.replaceState(null,'','#'+d.v)}catch(e){}
    /* paint the tab highlight on this frame, build the screen on the next, so the tap answers instantly */
    cancelAnimationFrame(act.navRaf);ui.homeList=false;act.navRaf=requestAnimationFrame(()=>{act.navRaf=requestAnimationFrame(()=>{window.scrollTo(0,0);render()})})},
  sel(d){ui.sel=d.d;ui.confirm=null;render()},
  openCal(){ui.calMonth=ui.sel.slice(0,7);openSheet('calendar')},
  calMove(d){const [y,m]=ui.calMonth.split('-').map(Number);ui.calMonth=iso(new Date(y,m-1+(+d.d),1)).slice(0,7);renderSheet()},
  calPick(d){ui.sel=d.d;closeSheet();render()},
  dockToggle(){if(ui.sel!==todayISO()){ui.sel=todayISO();ui.dockOpen=false;render();window.scrollTo({top:0,behavior:'smooth'});return}setDock(!(ui.dockOpen||ui.finish))},
  heroEx(d){ui.homeList=true;if(d.id)ui.openEx=d.id;buzz(6);render();window.scrollTo(0,0)},
  heroBack(){ui.homeList=false;ui.openEx=null;render();window.scrollTo(0,0)},
  openChange(){ui.dockOpen=false;renderDock();openSheet('change')},
  pickDay(d){if(S.active&&S.active.started){closeSheet();return}ui.finish=null;S.override={date:todayISO(),dayId:d.id};S.active=buildDraft(d.id);ui.curSet={};closeSheet();render();toast('Today’s workout changed')},
  another(){if(S.active)return;const id=plannedDayId();if(!id){toast('Add exercises to your plan first');return}S.active=buildDraft(id);ui.curSet={};render();window.scrollTo({top:0,behavior:'smooth'})},
  start(d){if(S.active.started)return;let r=d&&d.r;if(r==='auto')r=applyChecks(chk());if(!r||!READY[r]){ui.finish='ready';ui.dockOpen=true;buzz(10);renderDock();return}d={r};applyReady(r);ui.sel=todayISO();S.active.started=Date.now();ui.finish=null;if(aiMode())setTimeout(online()?runSessionPlan:applyPre,0);ui.dockOpen=false;wakeOn();buzz([15,40,25]);render();toast({fresh:'Fresh: go for the top of your rep ranges',normal:'Workout started. Let’s go!',tired:'Taking it easier: 5% lighter today'}[d.r])},
  finish(){ui.finish='confirm';buzz(10);renderDock()},
  keepGoing(){ui.finish=null;ui.dockOpen=false;renderDock()},
  askDiscard(){ui.finish='discard';renderDock()},
  /* bring a saved workout back so you can keep logging or fix a set (same ID, so the sheet row is updated, not duplicated) */
  reopen(d){const r=S.reopen;if(!r||r.sid!==d.id)return;if(S.active&&S.active.started){toast('Finish or discard the current workout first');return}
    S.sessions=S.sessions.filter(x=>x.id!==d.id);S.active={...r.a,sid:d.id};S.reopen=null;ev('reopen',S.active.dayName);Object.assign(ui,{finish:null,dockOpen:false,curSet:{},restEnd:0,sel:todayISO(),view:'workout'});try{history.replaceState(null,'','#workout')}catch(e){}wakeOn();buzz(15);render();toast('Workout reopened')},
  discard(){S.active=null;ui.curSet={};ui.feel=null;if(ui.aiPend){clearTimeout(ui.aiPend.t);ui.aiPend=null}ui.aiQ=[];ui.finish=null;ui.dockOpen=false;ui.restEnd=0;wakeOff();render();toast('Workout discarded')},
  saveWorkout(){const st0=streaks().cur;ui.curSet={};ui.feel=null;aiFlush();const snap=JSON.parse(JSON.stringify(S.active)),s=commit(S.active);if(s)setTimeout(()=>runRecoveryAI(s),1500);if(s)S.reopen={sid:s.id,date:s.date,a:snap};S.active=null;S.override=null;ui.finish=null;ui.dockOpen=false;ui.restEnd=0;wakeOff();buzz([30,60,30,60,60]);render();window.scrollTo({top:0,behavior:'smooth'});const grew=s&&streaks().cur>st0;if(grew)setTimeout(()=>openStreak({from:st0,finish:true}),420);if(s){const say=()=>toast(`Saved · ${sessSets(s)} sets${sessVol(s)>0?` · ${fmtVol(sessVol(s))} ${U()} lifted`:''}`,()=>act.reopen({id:s.id}));if(grew)ui.stkAfter=say;else say();if(coachReady()){if(online()){/* the recap is now built from your logs, no Coach call needed */if(aiMode())setTimeout(planAhead,4000)}else{pend('recap:'+s.id);if(aiMode())pend('ahead')}}}},
  stepW(d){const e=S.active.exercises[d.i],c=curIdx(e),s=e.sets[c];const v=stepFrom(e.name,r1(toDisp(s.w)),+d.d>0?1:-1);setW(e,c,fromDisp(v));bump('sw-'+e.id,+d.d)},
  stepR(d){const e=S.active.exercises[d.i],c=curIdx(e),s=e.sets[c];if(s.pr==null&&!s.done)s.pr=s.r;s.r=clamp(s.r+(+d.d),1,100);if(!s.done)s.edited=true;propR(e,c);render();bump('sr-'+e.id,+d.d)},
  pickSet(d){const e=S.active.exercises[d.i];ui.curSet[e.id]=+d.j;render()},
  tick(d){const a=S.active,e=a.exercises[d.i],s=e&&e.sets[d.j];if(!s)return;s.done=!s.done;if(!s.done)ev('untick',`${e.name} set ${+d.j+1}`);
    if(s.done){if(!a.started){a.ready=a.ready||'normal';a.started=Date.now();ui.sel=todayISO();ui.finish=null;wakeOn()}a.lastAt=Date.now();s.doneAt=Date.now();decFill(e,+d.j);if(!s.drop){if(!s.r0&&e.tg){s.r0=e.tg.r;if(e.tg.kind==='ai')s.r0src='ai'}recordSignals(e,+d.j);adjustNext(e,+d.j);decLog(e,+d.j);ui.feel={eid:e.id,j:+d.j};queueAiSet(e,+d.j)}
      const all=e.sets.every(x=>x.done), every=a.exercises.filter(x=>!x.skipped).every(x=>x.sets.every(y=>y.done));
      buzz(every?[30,60,30,60,60]:all?[20,50,40]:20);
      const nx=e.sets.findIndex(x=>!x.done);if(nx>=0)ui.curSet[e.id]=nx;else{delete ui.curSet[e.id];ui.openEx=null;a.lastDone=e.id;setTimeout(()=>{const f=focusId(),el=f&&f!==e.id&&document.getElementById('ex-'+f);if(!el)return;const r=el.getBoundingClientRect();if(r.top<0||r.top>innerHeight*0.55)el.scrollIntoView({behavior:'smooth',block:'start'})},300)}
      if(every){ui.restEnd=0;setTimeout(()=>toast('All sets done. Tap Finish to save'),150)}
      else{ui.restTotal=(e.rest||S.settings.rest)*1000;ui.restEnd=Date.now()+ui.restTotal;a.restOver=ui.restEnd;if(S.active.win)S.active.win.plan=ui.restTotal;if(all)setTimeout(()=>toast(`${e.name} done`),150)}}
    else{buzz(8);ui.restEnd=0;delete s.feel;delete s.strain;if(e.sug&&e.sug.from>=+d.j)delete e.sug;if(ui.feel&&ui.feel.eid===e.id)ui.feel=null}
    render()},
  addDrop(d){const e=S.active.exercises[+d.i];if(!e)return;ev('drop-set',e.name);let at=-1;e.sets.forEach((x,k)=>{if(x.done)at=k});const l=e.sets[at];if(!l)return;
    const cur=r1(toDisp(l.w)),st=stepFor(e.name),k=Math.max(1,Math.round(cur*0.25/st)),w=customStep(e.name)?r1(cur-k*st):stepFrom(e.name,cur,-k);
    if(!(w>0)){toast('Already at the lightest weight');return}
    e.sets.splice(at+1,0,{w:fromDisp(w),r:Math.max(4,Math.round(l.r*0.75)),rir:0,drop:true,done:false});ui.curSet[e.id]=at+1;ui.openEx=e.id;ui.restEnd=0;buzz(15);render()},
  later(d){ui.woMenu=null;const a=S.active,i=+d.i,j=nextOpenAfter(i);if(!j)return;ev('later',a.exercises[i].name);const [e]=a.exercises.splice(i,1);e.later=true;
    a.exercises.splice(j,0,e);ui.openEx=null;
    const lp=latePenalty();if(e.tg&&e.tg.kind!=='new'&&lp>0){const r=Math.max(1,e.tg.r-lp);e.tg={...e.tg,r,why:e.tg.why+`. Doing it later today, so ${lp} rep${lp>1?'s':''} fewer is fine`};e.sets.forEach(x=>{if(!x.done&&!x.drop){x.r=r;x.r0=r}})}buzz(15);toast(`${e.name} moved after ${a.exercises[j-1].name}`);render()},
  setMach(d){const a=S.active,e=a&&a.exercises[+d.i];if(!e||e.sets.some(x=>x.done))return;if(!S.mach)S.mach={};
    if(d.v)S.mach[incKey(e.name)]=d.v;else delete S.mach[incKey(e.name)];e.machine=d.v||'';_lsKey='';
    const pe=planEx(e.name)||{reps:e.tg?e.tg.lo:10,repsHi:e.tg?e.tg.hi:12,sets:e.sets.length,muscle:e.muscle};const tg=targetFor({...pe,name:e.name});e.tg=tg;delete e.sug;delete e.tgApp;
    e.sets.forEach(x=>{x.w=tg.w;x.r=tg.r;delete x.r0;delete x.r0src;delete x.edited});ev('machine',`${e.name}: ${d.v||'usual'}`);buzz(10);render();
    closeSheet();toast(d.v?`${e.name}: machine ${d.v}. Targets use its own history`:`${e.name}: usual machine`)},
  addSet(d){const e=S.active.exercises[d.i],l=e.sets.filter(x=>!x.drop).at(-1)||e.sets.at(-1);e.sets.push({w:l.w,r:l.r,done:false});ui.curSet[e.id]=e.sets.length-1;render()},
  woMenu(d){const e=S.active.exercises[+d.i];if(!e)return;buzz(6);ui.woMenu=ui.woMenu===e.id?null:e.id;render()},
  /* minus takes the drop set you picked; otherwise the last set still to do */
  rmSet(d){const e=S.active.exercises[d.i],k=rmTarget(e);if(k<0)return;const x=e.sets[k];e.sets.splice(k,1);delete ui.curSet[e.id];buzz(8);
    if(e.sug&&e.sug.from>=k){if(e.sug.from===k)delete e.sug;else e.sug.from--}
    if(ui.feel&&ui.feel.eid===e.id){if(ui.feel.j===k)ui.feel=null;else if(ui.feel.j>k)ui.feel.j--}
    render();if(x.drop&&x.done)toast('Drop set removed',()=>{const a=S.active;if(!a||!a.exercises.includes(e))return;e.sets.splice(k,0,x);render()})},
  skip(d){ui.woMenu=null;const e=S.active.exercises[d.i];e.skipped=!e.skipped;ev(e.skipped?'skip':'unskip',e.name);render()},
  restAdd(){if(ui.restEnd<=Date.now())return;ui.restEnd+=15000;ui.restTotal+=15000;renderDock()},
  restSkip(){ui.restEnd=0;if(S.active)S.active.restOver=Date.now();ev('rest-skip','');renderDock()},
  askDel(d){ui.confirm='del:'+d.id;render()},
  cancelConfirm(){ui.confirm=null;render()},
  delSession(d){(S.deleted||(S.deleted=[])).push({id:d.id,at:Date.now()});const snap=JSON.stringify(S.sessions),fresh=()=>{if(S.active&&!S.active.started)S.active=null};S.sessions=S.sessions.filter(s=>s.id!==d.id);ui.confirm=null;fresh();render();toast('Workout deleted',()=>{S.sessions=JSON.parse(snap);S.deleted=(S.deleted||[]).filter(x=>x.id!==d.id);fresh();render()})},
  planDay(d){ui.planDay=+d.i;render()},
  addDay(){S.plan.push({id:uid(),name:`Day ${S.plan.length+1}`,auto:true,exercises:[]});ui.planDay=S.plan.length-1;render();openSheet('day')},
  editDay(){openSheet('day')},
  saveDay(){const v=$('#dayName').value.trim(),d=S.plan[ui.planDay];if(v&&v!==d.name){d.name=v;d.customName=true;d.auto=false}refreshDraft();closeSheet();render()},
  dayAuto(){const d=S.plan[ui.planDay];d.customName=false;d.auto=true;autoNameDays();refreshDraft();closeSheet();render();toast(`Named “${d.name}” from its exercises`)},
  askDayDel(){ui.confirm='dayDel';renderSheet()},
  cancelConfirmSheet(){ui.confirm=null;renderSheet()},
  delDay(){const snap=JSON.stringify(S.plan),nm=S.plan[ui.planDay].name;S.plan.splice(ui.planDay,1);ui.planDay=Math.max(0,ui.planDay-1);refreshDraft();closeSheet();render();toast(`Deleted ${nm}`,()=>{S.plan=JSON.parse(snap);refreshDraft();render()})},
  addEx(){ui.editEx=null;openSheet('exercise')},
  openInc(d){ui.incName=d.n;ui.incI=d.i!=null?+d.i:null;openSheet('inc')},
  incPick(d){setInc(ui.incName,+d.v)},
  incSave(){const v=parseFloat((($('#incIn')||{}).value||'').replace(',','.'));if(!(v>0&&v<=50)){toast('Enter a number, like 5 or 7');buzz([10,40,10]);return}setInc(ui.incName,v)},
  incReset(){delete incs()[stepKey(ui.incName)];refreshDraft();closeSheet();render();toast('Back to the default step')},
  editEx(d){ui.editEx=+d.i;openSheet('exercise')},
  saveEx(){
    const name=$('#exName').value.trim(), sets=parseInt($('#exSets').value,10), rm=$('#exReps').value.match(/(\d+)(?:\s*[-–]\s*(\d+))?/), rest=parseInt($('#exRest').value,10), err=$('#exErr');
    if(!name){err.textContent='Give the exercise a name.';err.hidden=false;$('#exName').focus();buzz([10,40,10]);return}
    if(!(sets>=1&&sets<=10)){err.textContent='Sets should be a number from 1 to 10.';err.hidden=false;buzz([10,40,10]);return}
    if(!rm){err.textContent='Reps should be a number, like 10 or 8-12.';err.hidden=false;buzz([10,40,10]);return}
    const reps=clamp(+rm[1],1,100), hi=rm[2]&&+rm[2]>reps?Math.min(+rm[2],100):null;
    const obj={name,muscle:$('#exMuscle').value,sets,reps,repsHi:hi,rest:clamp(rest||S.settings.rest,10,600)};
    const d=S.plan[ui.planDay], isNew=ui.editEx==null;
    const iv=parseFloat(($('#exInc')&&$('#exInc').value||'').replace(',','.'));
    if(iv>0&&iv<=50&&(hasInc(name)||Math.abs(iv-stepFor(name))>0.01))incs()[stepKey(name)]=fromDisp(iv);
    /* best order: big multi-joint lifts first while you're fresh, then single-muscle work */
    if(isNew){const ne={id:uid(),...obj},fi=COMPOUND_RX.test(name)?d.exercises.findIndex(x=>!COMPOUND_RX.test(x.name)):-1;if(fi>=0)d.exercises.splice(fi,0,ne);else d.exercises.push(ne)} else Object.assign(d.exercises[ui.editEx],obj);
    refreshDraft();closeSheet();render();buzz(15);toast(isNew?`Added ${name}`:'Saved');
  },
  mvEx(d){const ex=S.plan[ui.planDay].exercises,i=+d.i,j=i+(+d.d);if(j<0||j>=ex.length)return;[ex[i],ex[j]]=[ex[j],ex[i]];refreshDraft();render()},
  dupEx(d){const ex=S.plan[ui.planDay].exercises,i=+d.i;ex.splice(i+1,0,{...ex[i],id:uid()});refreshDraft();render()},
  delEx(d){const snap=JSON.stringify(S.plan),ex=S.plan[ui.planDay].exercises,nm=ex[+d.i].name;ex.splice(+d.i,1);refreshDraft();if(ui.sheet)closeSheet();render();toast(`Removed ${nm}`,()=>{S.plan=JSON.parse(snap);refreshDraft();render()})},
  openImport(){ui.imp='menu';ui.impErr='';openSheet('import')},
  impMenu(){ui.imp='menu';renderSheet()},
  impPaste(){ui.imp='paste';ui.impErr='';renderSheet();setTimeout(()=>$('#impText')?.focus(),60)},
  impUpload(){$('#fileIn').value='';$('#fileIn').click()},
  impExample(){ui.importText=EXAMPLE;ui.impErr='';renderSheet();const t=$('#impText');if(t)t.value=EXAMPLE},
  impParse(){const days=parsePlan(ui.importText);if(!days.length){ui.impErr='No exercises found. Put one exercise per line with its sets and reps, like “Bench Press | 4 sets | 8 reps”.';buzz([10,40,10]);renderSheet();return}ui.parsed=days;ui.imp='preview';buzz(15);renderSheet()},
  impApply(d){
    const snap=JSON.stringify(S.plan);
    const days=ui.parsed.map(x=>{const nm=String(x.name||'').trim(),auto=!nm||/^day\s*\d+$/i.test(nm);return {id:uid(),name:nm||'Day',auto,exercises:x.exercises.map(e=>({id:uid(),...e}))}});
    if(d.m==='replace'){S.plan=days;S.override=null;ui.planDay=0}else{ui.planDay=S.plan.length;S.plan.push(...days)}
    if(S.active&&!S.active.started) S.active=null;
    refreshDraft();closeSheet();ui.parsed=null;ui.importText='';ui.view='plan';try{history.replaceState(null,'','#plan')}catch(e){}
    autoNameDays();if(S.ob){S.ob.own='import';obGo('tier');return}
    render();buzz([15,40,25]);toast(`Imported ${days.length} day${days.length>1?'s':''}`,()=>{S.plan=JSON.parse(snap);refreshDraft();render()});
  },
  
  editProfile(){openSheet('profile')},
  openTier(){buzz(6);if(ui.sheet&&ui.sheet!=='tier'){closeSheet();setTimeout(()=>openSheet('tier'),260);return}openSheet('tier')},
  pickTier(d){if(S.profile.tier===d.v)return;S.profile.tier=d.v;buzz(10);save();render();renderSheet()},
  saveProfile(){const n=$('#pName').value.trim(),h=parseInt($('#pH').value,10),a=parseInt($('#pA').value,10),err=$('#pErr');
    if(!n){err.textContent='Enter a name.';err.hidden=false;return}
    const ml=$('#pMail');if(ml&&!obMail(ml.value)){err.textContent='Check your email. It should look like name@gmail.com';err.hidden=false;return}
    if(!(h>=100&&h<=250)){err.textContent='Height should be in centimetres, between 100 and 250.';err.hidden=false;return}
    if(!(a>=10&&a<=100)){err.textContent='Age should be between 10 and 100.';err.hidden=false;return}
    Object.assign(S.profile,{name:n,height:h,age:a});if(ml)S.profile.email=ml.value.trim().toLowerCase();closeSheet();render();toast('Profile saved')},
  logWeight(){const v=parseFloat(($('#wLog').value||'').replace(',','.'));
    if(!(v>0&&v<1000)){toast(`Enter your weight in ${U()}`);buzz([10,40,10]);return}
    const kg=fromDisp(v),t=todayISO();S.profile.weights=S.profile.weights.filter(x=>x.date!==t);S.profile.weights.push({date:t,kg});render();buzz(15);toast(`Logged ${fmtW(kg)} ${U()}`)},
  setting(d){if(d.k==='unit'&&S.settings.unit!==d.v){if(S.coach)clearCoachAnswers();S.settings[d.k]=d.v;refreshDraft()}else S.settings[d.k]=d.v;render()},
  freq(d){S.profile.freq=clamp(S.profile.freq+(+d.d),1,7);render()},
  restDef(d){S.settings.rest=clamp(S.settings.rest+(+d.d),15,300);render()},
  copyBackup(){const txt=backupText();try{navigator.clipboard.writeText(txt).then(()=>toast('Backup copied'),()=>openSheet('backup'))}catch(e){openSheet('backup')}},
  saveBackupFile(){saveBackupFile()},
  updCheck(){checkUpdate(true)},
  setCoachMode(d){S.settings.coachMode=d.v;ev('coach-mode',d.v);buzz(10);save();render();toast({ai:'AI coaches every set',hybrid:'Hybrid: the app coaches, AI steps in for unusual sets',builtin:'Built-in coach: no AI during workouts'}[d.v])},
  openSheetSync(){openSheet('sheetsync')},
  async shSave(){const v=(($('#shUrl')||{}).value||'').trim();
    if(!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(v)){toast('Paste the link that starts with https://script.google.com/');buzz([10,40,10]);return}
    try{localStorage.setItem(SHK,v)}catch(e){}
    try{const r=await fetchT(v,15000);const j=await r.json();if(!j||!j.ok)throw 0;toast('Connected. Sending your data…');closeSheet();syncSheets(true,true)}
    catch(e){ui.syncErr='Saved, but the test failed. Check the link and that the script is deployed for “Anyone”.';render()}},
  shAll(){syncSheets(true,true)},
  shOff(){try{localStorage.removeItem(SHK)}catch(e){}S.sync={};ui.syncErr=null;closeSheet();render();toast('Disconnected from Google Sheets')},
  updInstall(){const u=updInfo();if(!u||!u.url)return;buzz(15);toast('Downloading. Open the file when it finishes, then tap Install');setTimeout(()=>{if(isNative())location.href=u.url;else window.open(u.url,'_blank')},400)},
  openLog(){openSheet('coachlog')},
  editSess(d){const s=S.sessions.find(x=>x.id===d.id);if(!s)return;ui.editSess={id:s.id,ex:JSON.parse(JSON.stringify(s.exercises))};buzz(6);openSheet('editsess')},
  esRm(d){const e=ui.editSess.ex[+d.i];e.sets.splice(+d.j,1);if(!e.sets.length)ui.editSess.ex.splice(+d.i,1);buzz(6);renderSheet()},
  esRmEx(d){ui.editSess.ex.splice(+d.i,1);buzz(6);renderSheet()},
  esAdd(d){const e=ui.editSess.ex[+d.i],l=e.sets.filter(x=>!x.d).at(-1)||e.sets.at(-1)||{w:0,r:10};e.sets.push({w:l.w,r:l.r});buzz(6);renderSheet()},
  esSave(){const E=ui.editSess,s=S.sessions.find(x=>x.id===E.id);if(!s)return;
    const ex=E.ex.map(e=>({...e,sets:e.sets.filter(x=>x.r>0)})).filter(e=>e.sets.length);
    if(!ex.length){S.sessions=S.sessions.filter(x=>x.id!==s.id);closeSheet();render();toast('Workout deleted');return}
    s.exercises=ex;s.edited=Date.now();delete s.recap;ev('workout-edited',`${s.dayName} ${s.date}`);ui.editSess=null;closeSheet();buzz(15);render();toast('Workout updated')},
  pickExName(d){const i=$('#exName'),m=$('#exMuscle');if(i)i.value=d.n;if(m&&d.m&&MUSCLES.includes(d.m)){m.value=d.m;m.dataset.touched=1}if(d.key&&!d.key.startsWith('x:')){wgerKeep(d.key);M()[mkey(d.n)]={key:d.key,auto:false,v:LIB_V}}const b=$('#exSug');if(b)b.innerHTML='';buzz(8);const s=$('#exSets');if(s)s.focus()},
  exMenu(d){ui.exMenu=+d.i;buzz(6);openSheet('exmenu')},
  exDo(d){const k=d.k;if(k==='editEx'){act.editEx({i:d.i});return}closeSheet();setTimeout(()=>act[k]({i:d.i,d:d.d}),180)},
  openPlanSet(){openSheet('planset')},
  openCoachSet(){openSheet('coachset')},
  openDataSet(){ui.resetArm=false;openSheet('dataset')},
  openRestore(){openSheet('restore')},
  pickBackup(){const f=$('#bkIn');if(f){f.value='';f.click()}},
  restore(){const err=$('#rsErr');try{const o=JSON.parse($('#rsText').value);if(!o||o.v!==1||!Array.isArray(o.plan)||!Array.isArray(o.sessions))throw 0;if(o.activeWorkout&&!o.active)o.active=o.activeWorkout;delete o.activeWorkout;delete o.exportedAt;delete o.exportedFrom;S=o;save();Object.assign(ui,{curSet:{},restEnd:0,finish:null,dockOpen:false,planDay:0,sel:todayISO()});closeSheet();lastView=null;render();toast('Backup restored')}catch(e){err.textContent='That doesn’t look like a Flowfit backup. Paste the full text you copied.';err.hidden=false}},
  loadDemo(){if(!loadDemo())return;lastView=null;render();toast('Sample history added')},
  clearDemo(){S.sessions=S.sessions.filter(s=>!s.demo);S.profile.weights=S.profile.weights.filter(w=>!w.demo);refreshDraft();render();toast('Sample history removed')},
  resetArm(){ui.resetArm=true;render()},
  resetCancel(){ui.resetArm=false;render()},
  reset(){if(($('#resetTxt')||{}).value?.trim().toUpperCase()!=='DELETE')return;const co=S.coach,pg=S.program;S={v:1,program:pg,profile:{...S.profile,weights:[]},settings:S.settings,plan:[],sessions:[],active:null,override:null,coach:co?{on:co.on,model:co.model,body:co.body,hidePrompt:co.hidePrompt,checkin:null,fixes:{},targets:null,review:null,chat:[]}:undefined};Object.assign(ui,{resetArm:false,curSet:{},restEnd:0,finish:null,dockOpen:false,planDay:0,sel:todayISO()});wakeOff();lastView=null;render();toast('All data cleared')},
  closeSheet(){closeSheet()},
  runReport(){runReport()},
  setFocus(d){const r=C().report,f=r&&r.focus[+d.i];if(!f)return;const cur=C().focus;C().focus=cur&&cur.label===f.label?null:{label:f.label,why:f.why,set:todayISO()};buzz(12);render();if(C().focus)toast(`Next week’s focus: ${f.label}`)},
  chkPick(d){const c=chk();if(d.m)c.sore[d.m]=d.v;else c[d.k]=d.v;buzz(6);renderDock()},
  pump(d){const a=S.active;if(!a)return;if(!a.pump)a.pump={};a.pump[d.m]=d.v;buzz(d.v==='great'?[10,30,20]:10);render()},
  openSwap(d){ui.woMenu=null;ui.swapI=+d.i;ui.swapSel=null;if(guidesOn()&&!LIB)loadLib().then(()=>renderSheet()).catch(()=>{});openSheet('swap')},
  swapSel(d){ui.swapSel=d.n;buzz(6);renderSheet()},
  swapDo(d){doSwap(d.v==='plan')},
  mapPick(d){ui.mapSel=d.m;buzz(6);openSheet('muscle')},
  bmSel(d){if(ui.bmSel===d.m)return;ui.bmSel=d.m;buzz(6);const v=BODYSIDE[d.m],n=ui.bmSide||'front';
    /* show the other side only when the picked muscle can't be seen from this one */
    if(v&&v!==n&&(!BODYF[n].m[d.m]||d.m==='Back'||d.m==='Triceps'))bodyFade(v);else render()},
  bodyTap(d,el,ev){if(ui.bmSwiped&&Date.now()-ui.bmSwiped<400)return;const r=el.getBoundingClientRect(),e=ev||window.event;if(!e||e.clientX==null)return;
    const g=bodyAt(ui.bmSide||'front',(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);if(!g||!document.querySelector(`.mrow2[data-m="${g}"]`)||ui.bmSel===g)return;ui.bmSel=g;buzz(6);render()},
  bmView(d){buzz(6);bodyTurn(d.s)},
  partSheet(d){ui.mapPart=d.p;buzz(6);openSheet('part')},
  bmMode(d){if((ui.bmMode||'week')===d.v)return;ui.bmMode=d.v;ui.bmSel=null;buzz(6);render()},
  openEx(d){const cur=isOpen({id:d.id});
    /* only the part under the top row moves: the old card's details fold away, the new card's details unfold */
    const prev=document.querySelector('#main .exc.open'), pb=prev&&prev.querySelector('.ex-body'), ghost=pb&&pb.cloneNode(true), pid=prev&&prev.id;
    const top0=(t=>t?t.getBoundingClientRect().top:0)(document.getElementById('ex-'+d.id));
    ui.openEx=cur?'__none':d.id;ui.whyOpen=null;buzz(6);render();
    /* both folds share one length and one curve, so the list never lurches */
    const ms=340,ease='cubic-bezier(.4,0,.2,1)',el=document.getElementById('ex-'+d.id),b=!cur&&el&&el.querySelector('.ex-body');
    if(!MO.on()){if(b){const r=el.getBoundingClientRect();if(r.top<70||r.top>innerHeight*.55)el.scrollIntoView({block:'start'})}return}
    if(ghost){const pc=document.getElementById(pid);if(pc&&!pc.classList.contains('open')){ghost.classList.add('ex-ghost');ghost.setAttribute('aria-hidden','true');ghost.inert=true;pc.appendChild(ghost);
      const h=ghost.getBoundingClientRect().height;ghost.animate([{height:h+'px',opacity:1},{opacity:0,offset:.7},{height:'0px',opacity:0}],{duration:ms,easing:ease,fill:'forwards'}).onfinish=()=>ghost.remove()}}
    if(!b)return;
    const h=b.getBoundingClientRect().height;b.style.overflow='hidden';
    b.animate([{height:'0px'},{height:h+'px'}],{duration:ms,easing:ease}).onfinish=()=>{b.style.overflow=''};
    const inn=b.firstElementChild;if(inn)inn.animate([{opacity:0},{opacity:1}],{duration:ms*.7,delay:ms*.3,easing:'ease-out',fill:'backwards'});
    /* the card you tapped stays under your finger, or glides up if it sat too low */
    const top1=Math.max(84,Math.min(top0,innerHeight*.32)),t0=performance.now();let stop=false;const halt=()=>{stop=true};addEventListener('touchstart',halt,{once:true,passive:true});
    const step=now=>{if(stop||!el.isConnected)return;const p=Math.min(1,Math.max(0,(now-t0)/(ms+30))),k=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,dy=el.getBoundingClientRect().top-(top0+(top1-top0)*k);if(Math.abs(dy)>.5)scrollBy(0,dy);if(p<1)requestAnimationFrame(step);else removeEventListener('touchstart',halt)};requestAnimationFrame(step)},
  toggleWhy(d){ui.whyOpen=ui.whyOpen===d.id?null:d.id;render()},
  openMedia(d){openMediaFor(d.n)},
  mTab(d,el){const v=d.v==='mus'?'mus':'how';if(ui.mTab===v)return;ui.mTab=v;buzz(6);const sh=el.closest('.sheet-body');if(!sh)return;
    const seg=sh.querySelector('.mseg');seg.dataset.t=v;seg.querySelectorAll('[role=tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.v===v)));
    sh.querySelectorAll('.mpane').forEach(p=>{const on=p.dataset.p===v;p.hidden=!on;if(on){p.classList.remove('in');void p.offsetWidth;p.classList.add('in')}})},
  libOpen(d){const r=LIB&&LIB.by[d.k];if(!r)return;ui.mTab='how';let key=r.src==='x'?null:r.src==='c'?(r.imgs.length?r.k:null):r.k;
    if(!key&&r.src!=='c'){const mt=matchName(r.name);if(mt.key&&mt.conf>=.9)key=mt.key}
    ui.mediaFor=r.name;ui.mediaPick=false;ui.mediaQ='';ui.addOpen=false;ui.mediaLib=r;ui.mediaKey=key;ui.mediaState='ready';buzz(8);openSheet('media')},
  libMus(d,el){let v=d.v||null;if((ui.libMus||null)===v){if(!v)return;v=null}buzz(8);ui.libMus=v;ui.libN=40;libSet();document.querySelectorAll('[data-a="libMus"]').forEach(b=>b.setAttribute('aria-selected',String((b.dataset.v||null)===v)));const l=$('#libList');if(l){l.classList.remove('swap');void l.offsetWidth;l.classList.add('swap')}},
  libAddToggle(d,el){ui.addOpen=!ui.addOpen;buzz(8);const w=el.closest('.addp');if(!w)return;w.classList.toggle('open',ui.addOpen);el.setAttribute('aria-expanded',ui.addOpen);w.querySelector('.addp-drop').setAttribute('aria-hidden',!ui.addOpen)},
  libAddTo(d){const L=ui.mediaLib;if(!L)return;let i=d.i==='new'?-1:+d.i;
    if(i<0){S.plan.push({id:uid(),name:`Day ${S.plan.length+1}`,auto:true,exercises:[]});i=S.plan.length-1}
    const day=S.plan[i];if(!day||day.exercises.some(e=>mkey(e.name)===mkey(L.name)))return;
    const mus=L.mus!=='Other'&&MUSCLES.includes(L.mus)?L.mus:(guessMus(L.name)||'Other');
    const ex=mkEx(L.name,mus,3,8,90,12);day.exercises.push(ex);
    {const pin=L.pk||(ui.mediaKey&&!ui.mediaKey.startsWith('c:')?ui.mediaKey:null);if(pin&&!M()[mkey(L.name)])M()[mkey(L.name)]={key:pin,auto:false,v:LIB_V}}
    ev('added-from-library',`${L.name} → Day ${i+1}`);buzz(15);save();render();
    const list=$('.addp-list');if(list)list.innerHTML=libDaysHTML(L,i);
    toast(`Added to Day ${i+1} · ${day.name}`,()=>{day.exercises=day.exercises.filter(e=>e.id!==ex.id);save();render();const l=$('.addp-list');if(l&&ui.mediaLib===L)l.innerHTML=libDaysHTML(L)})},
  libMore(){libMore()},
  libPlay(){const n=ui.libPlayN;if(!n){const q=$('#libQ');if(q)q.focus();return}ev('reel-from-search',n);openReel(n)},
  reelOpen(){openReel(ui.mediaFor)},
  reelClose(){closeReel()},
  reelMute(){const st=ui.reel;if(!st)return;st.muted=st.muted===false;if(!st.muted)st.unmuted=true;ytCmd(st.muted?'mute':'unMute');if(!st.muted)ytCmd('setVolume',[100]);const b=$('#reelVp .reel-box.cur .reel-mute');if(b){b.innerHTML=st.muted?ICO_MUTE:ICO_SOUND;b.setAttribute('aria-label',st.muted?'Unmute':'Mute')}buzz(6)},
  reelSpeed(){const st=ui.reel;if(!st)return;const R=REEL_RATES,r=R[(R.indexOf(st.rate||1)+1)%R.length];st.rate=r;ytCmd('setPlaybackRate',[r]);
    document.querySelectorAll('#reelVp .reel-box').forEach(b=>{if(!b.classList.contains('cur'))ytCmd('setPlaybackRate',[r],b);const x=b.querySelector('.reel-spd');if(x)x.textContent=reelRateTxt(st)});buzz(6)},
  sayHide(){const c=ui.coachSay,b=$('#wbub');if(!c)return;c.hid=true;if(b&&b.animate){b.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(6px) scale(.96)'}],{duration:180,easing:'ease-in',fill:'forwards'}).onfinish=()=>renderDock()}else renderDock()},
  reelCh(){if(ui.reel)ui.reel.chTap=true},
  reelVote(d){const st=ui.reel,v=curReel();if(!st||!v||st.sliding)return;const K=mkey(st.for),V=RVID()[K]||(RVID()[K]={}),m=V[v.id]||(V[v.id]={});
    if(d.v==='up'){const was=m.vote==='up';m.vote=was?null:'up';buzz(was?6:15);reelRow(st,v,{vote:was?'clear':'up'});if(!was){const R=REELS()[K];if(R)R.fav=v.id;toast('Saved as the right video for '+st.for)}save();reelChrome();return}
    /* wrong: remember it, drop it, and bring in the next best one */
    reelLearn('wrong');m.vote='down';m.s=-3;reelRow(st,v,{vote:'down'});buzz(12);save();
    const b=$('#reelVp .reel-box.cur');st.list.splice(st.i,1);if(st.i>=st.list.length)st.i=Math.max(0,st.list.length-1);
    const go=()=>{if(ui.reel!==st)return;if(!st.list.length){st.state='ready';renderReel();toast('No more videos for this one yet');return}renderReel();toast('Thanks. Showing another one')};
    if(b){const f=b.querySelector('iframe');b.style.transition='opacity .22s ease,transform .22s ease';b.style.opacity='0';b.style.transform='scale(.96)';setTimeout(()=>{if(f)f.src='about:blank';go()},220)}else go()},
  reelTap(){const st=ui.reel;if(!st||Date.now()-(st.swipedAt||0)<450)return;ytCmd(st.paused?'playVideo':'pauseVideo');st.paused=!st.paused;const b=$('#reelVp .reel-box.cur');if(b)b.classList.toggle('paused',st.paused)},
  ytKeySave(){const v=($('#ytKeyIn')||{}).value||'';try{v.trim()?localStorage.setItem('flowfit.ytkey',v.trim()):localStorage.removeItem('flowfit.ytkey')}catch(e){}for(const k in REELS())if(!REELS()[k].pin)delete REELS()[k];toast(v.trim()?'YouTube key saved':'YouTube key removed');renderSheet()},
  openCredits(){openSheet('credits')},
  mediaPick(){ui.mediaPick=true;ui.mediaQ='';renderSheet()},
  mediaBack(){ui.mediaPick=false;renderSheet()},
  mediaChoose(d){const k=mkey(ui.mediaFor);wgerKeep(d.key);M()[k]={key:d.key,auto:false,v:LIB_V};ui.mediaPick=false;buzz(12);save();rerender();openMediaFor(ui.mediaFor)},
  mediaNone(){M()[mkey(ui.mediaFor)]={key:null,auto:false,none:true,v:LIB_V};ui.mediaPick=false;save();rerender();toast('Picture removed for this exercise')},
  guidesToggle(){S.settings.guides=S.settings.guides===false;render()},
  setupOpen(){const t=S.profile.train||{},g=t.target||{};ui.setup={exp:t.exp||null,goal:t.goal||null,effort:t.effort||null,where:t.where||null,mins:t.mins?String(t.mins):null,protect:t.protect||'',goalDate:g.date||'',goalText:g.text||'',mode:prog().mode,prio:[...prog().priority]};openSheet('setup')},
  setupPick(d){grabSetup();ui.setup[d.k]=d.v;buzz(8);renderSheet()},
  setupPrio(d){grabSetup();const l=ui.setup.prio||(ui.setup.prio=[]),i=l.indexOf(d.m);if(i>=0)l.splice(i,1);else{if(l.length>=2)l.shift();l.push(d.m)}buzz(8);renderSheet()},
  setupSave(){const u=ui.setup,v=$('#setupProtect');const miss=['exp','goal','effort','where','mins'].filter(k=>!u[k]);
    if(miss.length){toast('Answer the questions above first');buzz([10,40,10]);return}
    const isNew=!S.profile.train, p=prog();
    grabSetup(); const old=S.profile.train&&S.profile.train.target;
    S.profile.train={exp:u.exp,goal:u.goal,effort:u.effort,where:u.where,mins:+u.mins,protect:(u.protect||'').trim().slice(0,120)};
    if(/^\d{4}-\d{2}-\d{2}$/.test(u.goalDate||''))S.profile.train.target={date:u.goalDate,text:(u.goalText||'').trim().slice(0,80),set:old&&old.date===u.goalDate&&old.set?old.set:todayISO()};
    if(isNew||p.mode!==(u.mode||'block')){p.mode=u.mode||'block';p.anchor=weekStart(todayISO())}
    p.priority=(u.prio||[]).slice(0,2);
    refreshDraft();closeSheet();render();toast(`Saved · ${phaseLine(phaseNow())}`)},
  setupLater(){S.profile.trainSkip=true;closeSheet()},
  progMode(d){prog().mode=d.v;if(d.v==='block')prog().anchor=weekStart(todayISO());refreshDraft();render()},
  progLenSet(d){prog().len=+d.v;refreshDraft();render()},
  progEasy(){const p=prog();p.anchor=addDays(weekStart(todayISO()),-7*p.len);refreshDraft();render();toast('Lighter week starts now')},
  progPrio(d){const l=prog().priority,i=l.indexOf(d.m);if(i>=0)l.splice(i,1);else{if(l.length>=2)l.shift();l.push(d.m)}buzz(8);refreshDraft();render()},
  nutriToggle(){S.settings.nutri=!nutriOn();render()},
  protein(){const k=todayISO(),n=S.nutri||(S.nutri={});n[k]=!n[k];buzz(n[k]?[10,30,10]:8);render()},
  progRestart(){prog().anchor=weekStart(todayISO());refreshDraft();render();toast('New block starts this week')},
  progFailFree(){prog().failureFree=!prog().failureFree;refreshDraft();render()},
  feel(d){const e=S.active.exercises[+d.i],s=e&&e.sets[+d.j];if(!s||!s.done)return;s.feel=d.v;computeStrain(e,+d.j);buzz(10);
    if(!(aiMode()&&online())&&maybeBonus(e,+d.j)){render();return}
    if(!(e.sug&&e.sug.src==='ai'))adjustNext(e,+d.j);
    if(ui.aiPend&&ui.aiPend.eid===e.id&&ui.aiPend.j===+d.j){const p=ui.aiPend;clearTimeout(p.t);ui.aiPend=null;(ui.aiQ||(ui.aiQ=[])).unshift(p);aiPump()}
    setTimeout(()=>{if(ui.feel&&ui.feel.eid===e.id&&ui.feel.j===+d.j){ui.feel=null;renderDock()}},700);render()},
  useSug(d){const e=S.active.exercises[+d.i];if(!e||!e.sug)return;const g=e.sug;ev('used-suggestion',`${e.name}: ${fmtW(g.w)} × ${g.r||''} (${g.src||'app'})`);e.sets.forEach((x,k)=>{if(!x.done&&!x.drop){x.w=g.w;if(g.reps){x.r=g.r;x.r0=g.r}if(g.src==='ai'){x.r=g.r;x.r0=g.r;if(k===e.sets.findIndex(y=>!y.done&&!y.drop))x.rir=g.rir}}});delete e.sug;buzz(15);render();bump('sw-'+e.id)},
  whyTarget(d){const e=S.active&&S.active.exercises[+d.i];if(e&&e.tg&&e.tg.kind!=='new')runWhy(e)},
  ptab(d){if(ui.ptab===d.v)return;ui.ptab=d.v;window.scrollTo(0,0);render();const s=VSEC.progress;if(s){s.classList.remove('enter');void s.offsetWidth;s.classList.add('enter');clearTimeout(render.t);render.t=setTimeout(()=>s.classList.remove('enter'),1300)}},
  prange(d){ui.range=d.v;render()},
  openLift(d){ui.progEx=d.n;buzz(6);openSheet('lift')},
  openReport(){openSheet('report')},
  openDay(d){if(ui.sheet){closeSheet();setTimeout(()=>act.openDay(d),150);return}ui.view='workout';ui.sel=d.d;try{history.replaceState(null,'','#workout')}catch(e){}render();setTimeout(()=>{const el=document.querySelector('#main .sec ~ .card[id^="s-"]');if(el)el.scrollIntoView({behavior:'smooth',block:'center'})},120)},
  coachSetup(){if(ui.sheet){closeSheet();setTimeout(()=>act.coachSetup(),150);return}ui.view='profile';try{history.replaceState(null,'','#profile')}catch(e){}if(!C().on)C().on=true;render();setTimeout(()=>{openSheet('coachset');setTimeout(()=>{const k=$('#gkey');if(k&&!k.value)k.focus()},300)},120)},
  
  
  runFix(d){runFix(d.n)},
  
  runReview(){runReview()},
  openReview(){openSheet('review');const r=C().review;if(!(r&&(r.sig===planSig()||Date.now()-(r.made||0)<3*864e5))&&!ui.busy.review&&online())runReview()},
  coachRetry(d){runByKey(d.k)},
  coachFast(d){C().model='fast';delete ui.cerr[d.k];runByKey(d.k)},
  coachApply(d){const list=actList(d.src),a=list&&list[+d.i];if(!a||a.state)return;
    let res;if(d.src==='review'){if(a.type==='note'){a.state='applied';rerender();return}
      const day=S.plan[a.day-1],e=day&&day.exercises.find(x=>x.name===a.exercise);if(!e){a.state='dismissed';rerender();toast('That exercise is no longer on this day');return}
      const snap=JSON.stringify(S.plan);e.sets=clamp(e.sets+(a.type==='add_sets'?a.value:-a.value),1,10);refreshDraft();res={msg:`Day ${a.day}: ${a.exercise} now ${e.sets} sets`,undo:()=>{S.plan=JSON.parse(snap);refreshDraft()}};C().review.sig=planSig()}
    else res=applyAction(a);
    a.state='applied';buzz(20);rerender();toast(res.msg,res.undo?()=>{res.undo();a.state=null;if(d.src==='review')C().review.sig=planSig();rerender()}:null)},
  coachDismiss(d){const list=actList(d.src),a=list&&list[+d.i];if(a&&!a.state){a.state='dismissed';rerender()}},
  starEx(d){const e=S.plan[ui.planDay].exercises[+d.i];e.star=!e.star;buzz(10);render()},
  openChat(){openSheet('chat');setTimeout(()=>{scrollChat()},120)},
  chatSuggest(d){const i=$('#chatIn');if(i){i.value=d.q;act.chatSend()}},
  chatRetry(){const m=C().chat;if(!m.length||!m.at(-1).err)return;m.pop();const u=m.length&&m.at(-1).role==='user'?m.pop():null;if(u)act.chatSuggest({q:u.content});else renderSheet()},
  chatSend(){
    const inp=$('#chatIn'),q=(inp&&inp.value||'').trim();if(!q||ui.busy.chat)return;
    if(!coachReady()){toast('Add your Groq or Claude key in Profile first');return}
    const c=C();c.chat.push({role:'user',content:q.slice(0,800),at:Date.now()});const last={role:'assistant',content:'',pending:true};c.chat.push(last);
    inp.value='';ui.busy.chat=true;ui.chatCtl=new AbortController();renderSheet();scrollChat();
    const hist=c.chat.filter(m=>!m.pending&&!m.err).slice(-10).map(({role,content})=>({role,content}));
    const msgs=[{role:'system',content:SYS+'\nAnswer the lifter in under 90 words unless they ask for more: one short sentence first, then at most 4 short bullet points starting with "- ". No headings, no tables. Use the DATA block for anything about their training.\n\nDATA:\n'+JSON.stringify(coachData())},...hist];
    const onT=t=>{last.content=t;const el=document.getElementById('msg-live');if(el){el.textContent=t;scrollChat()}}, sig=ui.chatCtl.signal;
    coachStream(msgs,onT,sig).catch(e=>{ /* one quiet retry with a smaller data block before showing an error */
        if(['cancel','auth','rate'].includes(e.code)||sig.aborted)throw e;
        const small=[{role:'system',content:msgs[0].content.split('\n\nDATA:\n')[0]+'\n\nDATA:\n'+JSON.stringify(coachData({weeks:3,limit:3}))},...hist.slice(-4)];
        return new Promise(r=>setTimeout(r,900)).then(()=>coachStream(small,onT,sig))})
      .then(t=>{last.content=t||'Stopped.';last.at=Date.now();clog({kind:'chat',ask:q,answer:last.content})})
      .catch(e=>{last.content=e.message||'Coach couldn’t answer this time.';last.err=true;last.at=Date.now();if(e.detail)last.detail=String(e.detail).slice(0,400);if(e.code!=='cancel')clog({kind:'chat',ask:q,error:errObj(e)})})
      .finally(()=>{delete last.pending;ui.busy.chat=false;ui.chatCtl=null;if(c.chat.length>200)c.chat.splice(0,c.chat.length-200);save();if(ui.sheet==='chat'){renderSheet();scrollChat()}buzz(10)});
  },
  chatStop(){if(ui.chatCtl)ui.chatCtl.abort()},
  chatClear(){C().chat=[];renderSheet()},
  coachToggle(){C().on=!C().on;render()},
  coachBody(){C().body=!C().body;render()},
  coachModel(d){C().model=d.v;render()},
  keyShow(){ui.showKey=!ui.showKey;render()},
  keySave(){const v=($('#gkey')&&$('#gkey').value||'').trim();
    if(!v){ui.keyStatus={kind:'err',msg:'Paste your Groq or Claude API key first.'};render();return}
    if(!/^gsk_[A-Za-z0-9]{20,}$/.test(v)&&!/^sk-ant-[A-Za-z0-9_-]{20,}$/.test(v)){ui.keyStatus={kind:'err',msg:'That doesn’t look like a Groq or Claude key. Groq keys start with gsk_, Claude keys with sk-ant-.'};buzz([10,40,10]);render();return}
    setKey(v);ui.keyStatus={kind:'info',msg:'Key saved. Tap Test key to check it.'};buzz(15);render();toast('Key saved')},
  async keyTest(){if(!getKey())return;ui.keyStatus={kind:'busy',msg:''};render();
    try{const {res}=await groqFetch('/models');const j=await res.json().catch(()=>({}));const ids=(j.data||[]).map(m=>m.id);
      const has=ids.includes(API().models.smart);ui.keyStatus={kind:'ok',msg:has||!ids.length?'Connected. Coach is ready.':`Connected, but ${API().models.smart} isn’t on your account. Use ${isClaude()?'Haiku':'the Fast model'}.`};buzz(20)}
    catch(e){ui.keyStatus={kind:'err',msg:e.message}}
    render()},
  askRmKey(){ui.confirm='rmkey';render()},
  rmKey(){setKey('');clearCoachAnswers();C().chat=[];ui.confirm=null;ui.keyStatus=null;render();toast('Key removed')}
};
['start','feel','useSug','setupOpen','whyTarget','finish','keepGoing','askDiscard','discard','saveWorkout','stepW','stepR','pickSet','tick','addSet','rmSet','skip','openChange'].forEach(k=>{const f=act[k];act[k]=(...a)=>{if(S.active)return f(...a)}});
function applyReady(r){
  const a=S.active; a.ready=r; if(r==='normal') return;
  const main=mainLifts().map(x=>x.toLowerCase());
  a.exercises.forEach(e=>{if(e.skipped||e.sets.some(s=>s.done)||!e.tg)return;
    if(r==='fresh'){if(e.tg.kind==='hold'&&e.tg.r<e.tg.hi){e.tg={...e.tg,r:e.tg.hi,why:`Feeling fresh: go for ${e.tg.hi} reps`};e.sets.forEach(s=>s.r=e.tg.r)}return}
    if(e.tg.w>0){const w=roundStepKg(e.tg.w*0.95,'down');e.sets.forEach(s=>s.w=w);e.tg={...e.tg,w,kind:'down',why:'Tired today: 5% lighter'}}
    if(!main.includes(e.name.toLowerCase())&&e.sets.length>=3){e.sets.pop();const n=e.sets.length;e.sets.forEach((x,j)=>{if(!x.done)x.rir=appRir(a.phase||'block',j,n,e.name,a.rirBase)})}});
}
function setDock(open){
  const was=ui.dockOpen||!!ui.finish;
  ui.dockOpen=open; if(!open) ui.finish=null;
  buzz(6); renderDock();
}
/* last set felt easy -> one more set taken to failure (max 2 extra per exercise) */
function maybeBonus(e,j){
  const a=S.active, ph=a.phase||'block';
  if(e.sets[j].feel!=='easy'||j!==e.sets.length-1||!e.sets.every(x=>x.done)) return false;
  if(ph==='deload'||a.ready==='tired'||(e.bonus||0)>=2) return false;
  const last=e.sets[j], cur=r1(toDisp(last.w)), up=last.w>0?stepFrom(e.name,cur,1):0, ok=up>0&&repsAt(cur,last.r,up)>=Math.max(5,last.r-3), w=ok?fromDisp(up):last.w, rr=ok?last.r:last.r+2;
  e.sets.push({w,r:rr,rir:failureOK(e.name)?0:1,bonus:true,done:false,r0:rr});
  decApp(e,j,{action:'extra',w:r1(toDisp(w)),r:rr,why:'Felt easy: one more set'});
  e.bonus=(e.bonus||0)+1; delete e.sug; ui.openEx=e.id; ui.feel=null;
  if(ui.finish==='confirm'){ui.finish=null;ui.dockOpen=false}
  aiFlush();
  const id=e.id; buzz(20);
  setTimeout(()=>toast(`Easy? One more set ${failureOK(e.name)?'to failure':'with 1 rep left'}`,()=>{const ex=S.active&&S.active.exercises.find(x=>x.id===id);if(ex&&ex.sets.at(-1).bonus&&!ex.sets.at(-1).done){ex.sets.pop();ex.bonus--;render()}}),260);
  return true;
}
