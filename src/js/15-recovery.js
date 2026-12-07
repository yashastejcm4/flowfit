/* ===== Recovery that learns you =====
   Each workout leaves "fatigue" on a muscle: every working set counts, weighted by how hard it felt and how heavy it was for you.
   Fatigue fades over time at a speed (tau, hours) that is learned per person and per muscle: when you come back to a muscle,
   the app compares how strong you were with how recovered it predicted you'd be, and adjusts. The AI gives its own estimate after
   each workout; the two are blended (the AI counts for less as the app learns more). */
const REC_TAU0={Chest:34,Back:34,Shoulders:28,Biceps:26,Triceps:26,Legs:42,Core:22};
const FEEL_W={easy:.7,good:.85,hard:1};
const sessEnd=s=>s.end||(Date.parse(s.date+'T19:00:00'));
function exBest(){const b={};sorted().forEach(s=>s.exercises.forEach(e=>e.sets.forEach(x=>{if(x.d||!x.w&&!x.r)return;const v=e1rm(x.w||0,x.r||0);if(v>(b[e.name]||0))b[e.name]=v})));return b}
/* how much work a session put on one muscle (≈ hard sets) */
function sessLoad(s,m,best){let L=0;s.exercises.forEach(e=>{if(e.muscle!==m)return;e.sets.forEach(x=>{if(x.d||!x.r)return;const eff=FEEL_W[x.f]||.85, rel=best[e.name]?Math.min(1.1,e1rm(x.w||0,x.r)/best[e.name]):.8;L+=eff*(.55+.45*rel)})});return L}
/* how strong you were on a muscle's exercises vs your recent level (1 = same) */
function sessPerf(s,m,prev){const qs=[];s.exercises.forEach(e=>{if(e.muscle!==m)return;const top=e.sets.filter(x=>!x.d&&x.r).map(x=>e1rm(x.w||0,x.r)).sort((a,b)=>b-a).slice(0,2);if(!top.length)return;
  const base=prev.filter(p=>p.exercises.some(z=>z.name===e.name)).slice(-3).map(p=>{const z=p.exercises.find(z=>z.name===e.name);const t=z.sets.filter(x=>!x.d&&x.r).map(x=>e1rm(x.w||0,x.r)).sort((a,b)=>b-a).slice(0,2);return t.length?t.reduce((a,b)=>a+b)/t.length:0}).filter(Boolean);
  if(!base.length)return;qs.push((top.reduce((a,b)=>a+b)/top.length)/Math.max(...base))});
  if(!qs.length)return null;qs.sort((a,b)=>a-b);return qs[Math.floor(qs.length/2)]}
function fatigueAt(hist,t,tau){let F=0;hist.forEach(h=>{const dt=(t-h.t)/36e5;if(dt>=0&&dt<240)F+=h.L*Math.exp(-dt/tau)});return F}
const recOf=(F,typ)=>Math.max(0,Math.min(1,1-F/(1.15*typ)));
let _rec=null,_recKey='';
function recModel(){
  const hourKey=Math.floor(Date.now()/36e5), key=S.sessions.length+':'+hourKey+':'+((S.recAI||{}).sid||'');
  if(_rec&&_recKey===key) return _rec; _recKey=key;
  const all=sorted().filter(s=>!s.demo||S.sessions.every(x=>x.demo)), best=exBest(), out={}, now=Date.now();
  VGROUPS.forEach(m=>{
    let tau=REC_TAU0[m]||30, n=0; const hist=[], log=[];
    all.forEach((s,i)=>{const L=sessLoad(s,m,best);if(L<=0)return;const t=sessEnd(s);
      if(hist.length){const typ=median(hist.map(h=>h.L).slice(-6))||L, Rp=recOf(fatigueAt(hist,s.start||t,tau),typ), gap=((s.start||t)-hist.at(-1).t)/36e5;
        const q=sessPerf(s,m,all.slice(0,i));
        if(q!=null&&gap>6){const exp=1.005-0.12*(1-Rp), err=Math.max(-.1,Math.min(.1,q-exp));let w=gap<120?1:.3;if(s.readyScore!=null&&s.readyScore<55)w*=.4;
          const before=tau;tau=Math.max(12,Math.min(96,tau*Math.exp(-2.5*err*w)));n++;log.push({date:s.date,gap:Math.round(gap),pred:Math.round(Rp*100),perf:+q.toFixed(3),tau:Math.round(tau),was:Math.round(before)})}}
      hist.push({t,L,sid:s.id})});
    if(!hist.length){out[m]=null;return}
    const typ=median(hist.map(h=>h.L).slice(-6))||hist.at(-1).L, last=hist.at(-1);
    const R=recOf(fatigueAt(hist,now,tau),typ);
    let readyAt=now; for(let h=0;h<=240;h++){const t=now+h*36e5;if(recOf(fatigueAt(hist,t,tau),typ)>=.85){readyAt=t;break}}
    const ai=S.recAI&&S.recAI.sid===last.sid&&S.recAI.m&&S.recAI.m[m];
    let blended=readyAt, wAI=0;
    if(ai&&ai.h!=null){wAI=n<2?.6:n<5?.4:.25;const aiAt=last.t+ai.h*36e5;blended=Math.round((1-wAI)*readyAt+wAI*aiAt)}
    out[m]={R,tau:Math.round(tau),tau0:REC_TAU0[m],n,typ,lastLoad:last.L,lastT:last.t,readyAt:blended,appReadyAt:readyAt,ai:ai||null,wAI,log};
  });
  _rec=out; return out;
}
function median(a){if(!a.length)return 0;const b=a.slice().sort((x,y)=>x-y),k=b.length>>1;return b.length%2?b[k]:(b[k-1]+b[k])/2}
/* 0 recovering, 1 almost (ready within 12 h), 2 ready, -1 not trained yet */
function recLevel(m){const r=recModel()[m];if(!r)return -1;const h=(r.readyAt-Date.now())/36e5;return h<=0?2:h<=12?1:0}
const hrs=h=>h<1?'under an hour':h<36?`${Math.round(h)} h`:`${Math.round(h/24)} days`;
function recText(m){const r=recModel()[m],l=recLevel(m);if(l<0)return 'Not trained yet';const h=(r.readyAt-Date.now())/36e5;return l===2?'Ready':`Ready in ${hrs(h)}`}
function lastText(m){const r=recModel()[m];if(!r)return 'Not trained yet.';const d=Math.floor((Date.now()-r.lastT)/864e5),l=recLevel(m);return `Last trained ${d<=0?'today':d===1?'yesterday':d+' days ago'} · ${l===0?'still recovering':l===1?'almost recovered':'recovered'}.`}
/* the AI's own estimate after each workout (AI or Hybrid mode) */
const REC_SCH={type:'object',additionalProperties:false,required:['muscles'],properties:{muscles:{type:'array',items:{type:'object',additionalProperties:false,required:['muscle','hours','note'],properties:{muscle:{type:'string'},hours:{type:'number'},note:{type:'string'}}}}}};
async function runRecoveryAI(s){
  if(!s||!coachReady()||!online()||coachMode()==='builtin') return;
  const ms=[...new Set(s.exercises.map(e=>e.muscle))].filter(m=>VGROUPS.includes(m)); if(!ms.length) return;
  const model=recModel(), best=exBest(), hist=sorted().slice(-12);
  const data={profile:{age:S.profile.age,sex:S.profile.sex,level:S.profile.level,goal:(S.profile.train||{}).goal},today:s.date,
    muscles:ms.map(m=>({muscle:m,thisWorkout:s.exercises.filter(e=>e.muscle===m).map(e=>({name:e.name,sets:e.sets.filter(x=>!x.d).map(x=>`${x.w||0}x${x.r||0}${x.f?' '+x.f:''}`)})),
      appModel:model[m]&&{learnedRecoveryHours:Math.round(model[m].tau*1.9),typicalSetsLoad:+model[m].typ.toFixed(1),thisLoad:+sessLoad(s,m,best).toFixed(1),comebacks:model[m].log.slice(-4)},
      previous:hist.filter(x=>x.id!==s.id&&x.exercises.some(e=>e.muscle===m)).slice(-4).map(x=>({date:x.date,load:+sessLoad(x,m,best).toFixed(1),ready:x.readyScore}))}))};
  try{
    const out=await coachJSON('recovery',REC_SCH,ask(`Estimate, for each muscle trained in this workout, how many hours after this workout it will be recovered enough to train it hard again, for THIS person. Use the sets, reps, weights and how hard they felt, their past workouts, and "comebacks" (how strong they were when they came back after a gap vs what the app predicted). Typical range 24–96 h. "note": one short plain sentence, under 15 words.`,data),{effort:'low'});
    const mm={};(out.muscles||[]).forEach(x=>{if(VGROUPS.includes(x.muscle)&&x.hours>0&&x.hours<200)mm[x.muscle]={h:clamp(Math.round(x.hours),24,72),note:String(x.note||'').slice(0,120)}});
    if(Object.keys(mm).length){S.recAI={sid:s.id,at:Date.now(),m:mm};
      Object.entries(mm).forEach(([m,v])=>{const r=recModel()[m];ev('recovery',`${m}: app ${r?Math.round((r.appReadyAt-r.lastT)/36e5):'?'} h, AI ${v.h} h · learned speed ${r?r.tau:'?'} (start ${REC_TAU0[m]}) from ${r?r.n:0} comebacks`)});
      save();rerender()}
  }catch(e){}
}
function recDetail(m){
  const r=recModel()[m]; if(!r) return `<b>Not trained yet.</b> <span class="muted">It shows up here after your first workout for it.</span>`;
  const l=recLevel(m), h=(r.readyAt-Date.now())/36e5, pct=Math.round(r.R*100);
  const head=l===2?`<b>Ready to train.</b>`:`<b>${pct}% recovered</b> · ready in about ${hrs(h)}.`;
  const tip=l===0?' Train other muscles today.':l===1?' Light work is fine; it’s at its best soon.':'';
  const speed=r.n<2?`Still learning how fast your ${m.toLowerCase()} recover${m==='Back'||m==='Chest'||m==='Core'?'s':''} (${r.n} comeback${r.n===1?'':'s'} so far).`
    :(()=>{const v=['Back','Chest','Core'].includes(m)?'recovers':'recover',sp=r.tau<r.tau0*.88?'faster than average':r.tau>r.tau0*1.12?'slower than average':'at about the average pace';return `Your ${m.toLowerCase()} ${v} ${sp}, learned from ${r.n} comeback${r.n===1?'':'s'}.`})();
  const ai=r.ai?`<span class="md-ai">${aiMark(16)}AI: ready ${(()=>{const ah=(r.lastT+r.ai.h*36e5-Date.now())/36e5;return ah<=0?'now':'in ~'+hrs(ah)})()}${r.ai.note?' · '+esc(r.ai.note):''}</span>`:'';
  return `${head}<span class="muted">${tip}</span><span class="md-sub">${esc(lastText(m))} ${speed}</span>${ai}`;
}
/* Which exact muscles an exercise works: main movers (p) and helpers (s).
   Common gym moves by name first (most reliable), then the exercise library's own muscle list, then the plan's muscle group. */
const EXMUS=[
 [/reverse (pec ?deck|fly)|rear delt|face ?pull|bent.?over (lateral|raise)/i,['rearDelt'],['upperBack','traps']],
 [/upright row/i,['sideDelt','traps'],['frontDelt','biceps']],
 [/shrug/i,['traps'],['forearms']],
 [/pull.?down|pull.?up|chin.?up|lat pull|straight.?arm|pullover/i,['lats'],['biceps','upperBack','rearDelt']],
 [/row/i,['upperBack','lats'],['rearDelt','biceps','traps']],
 [/lateral raise|side raise|lateral delt|y.?raise/i,['sideDelt'],['traps']],
 [/front raise/i,['frontDelt'],['sideDelt']],
 [/(overhead|shoulder|military|arnold|seated dumbbell|landmine) ?press|press.*shoulder|\bohp\b/i,['frontDelt','sideDelt'],['triceps','traps']],
 [/incline.*(press|fly|push)/i,['chest','frontDelt'],['triceps']],
 [/decline.*(press|fly)/i,['chest'],['triceps']],
 [/\bdips?\b/i,['triceps','chest'],['frontDelt']],
 [/push.?down|skull|triceps|tricep|close.?grip|french press|overhead extension|kick.?back(?!.*glute)/i,['triceps'],[]],
 [/bench|chest press|push.?up|pec ?deck|\bfly\b|flyes|crossover|cable fly|chest/i,['chest'],['frontDelt','triceps']],
 [/leg curl|hamstring curl|nordic/i,['hams'],['calves']],
 [/wrist|farmer|grip|dead ?hang/i,['forearms'],['traps']],
 [/hammer curl|reverse curl/i,['biceps','forearms'],[]],
 [/curl/i,['biceps'],['forearms']],
 [/romanian|\brdl\b|stiff.?leg|good morning/i,['hams','glutes'],['lowerBack']],
 [/deadlift/i,['glutes','hams','lowerBack'],['traps','forearms','quads']],
 [/hip thrust|glute bridge|glute kick|abduct|clam/i,['glutes'],['hams']],
 [/adduct/i,['adductors'],[]],
 [/leg extension/i,['quads'],[]],
 [/squat|leg press|lunge|split|step.?up|hack|sissy/i,['quads','glutes'],['adductors','hams']],
 [/calf|calves/i,['calves'],[]],
 [/back extension|hyperextension|superman/i,['lowerBack'],['glutes','hams']],
 [/twist|wood.?chop|side bend|oblique|pallof|side plank/i,['obliques'],['abs']],
 [/crunch|sit.?up|leg raise|knee raise|plank|ab |rollout|hollow|v.?up/i,['abs'],['obliques']]];
const LIBMUS=[[/lat/,'lats'],[/middle back|rhomboid|teres|infraspinatus|upper back/,'upperBack'],[/lower back|erector/,'lowerBack'],[/trap/,'traps'],[/chest|pector/,'chest'],
 [/front delt|anterior delt/,'frontDelt'],[/lateral delt|side delt|medial delt/,'sideDelt'],[/rear delt|posterior delt/,'rearDelt'],[/shoulder|delt/,'sideDelt'],[/bicep|brachialis/,'biceps'],[/tricep/,'triceps'],
 [/forearm|brachioradialis|wrist/,'forearms'],[/oblique/,'obliques'],[/serratus/,'serratus'],[/abdominal|\babs\b|rectus abdominis|core/,'abs'],[/glute|abductor|hip/,'glutes'],[/quad/,'quads'],
 [/hamstring/,'hams'],[/adductor/,'adductors'],[/calf|calves|gastrocnemius|soleus/,'calves'],[/tibialis|shin/,'shins']];
const GROUPMUS={Chest:[['chest'],['frontDelt','triceps']],Back:[['lats','upperBack'],['biceps','rearDelt']],Shoulders:[['frontDelt','sideDelt'],['triceps']],Biceps:[['biceps'],['forearms']],Triceps:[['triceps'],[]],Core:[['abs'],['obliques']],Legs:[['quads','glutes'],['hams']]};
const PARTS={chest:['Chest','Chest'],frontDelt:['Front delts','Shoulders'],sideDelt:['Side delts','Shoulders'],rearDelt:['Rear delts','Shoulders'],biceps:['Biceps','Biceps'],forearms:['Forearms','Biceps'],triceps:['Triceps','Triceps'],
 traps:['Traps','Back'],lats:['Lats','Back'],upperBack:['Upper back','Back'],lowerBack:['Lower back','Back'],abs:['Abs','Core'],obliques:['Obliques','Core'],serratus:['Serratus','Core'],
 glutes:['Glutes','Legs'],quads:['Quads','Legs'],adductors:['Adductors','Legs'],hams:['Hamstrings','Legs'],calves:['Calves','Legs'],shins:['Shins','Legs']};
/* a few proven picks per muscle, for "try next" */
const PART_PICKS={chest:['Bench Press','Incline Dumbbell Press','Cable Fly'],frontDelt:['Overhead Press','Front Raise','Incline Dumbbell Press'],sideDelt:['Lateral Raise','Cable Lateral Raise','Upright Row'],
 rearDelt:['Face Pull','Reverse Pec Deck','Rear Delt Row'],biceps:['Dumbbell Curl','Incline Dumbbell Curl','Hammer Curl'],forearms:['Hammer Curl','Wrist Curl','Farmer Carry'],triceps:['Triceps Pushdown','Overhead Triceps Extension','Close-Grip Bench Press'],
 traps:['Shrug','Face Pull','Farmer Carry'],lats:['Lat Pulldown','Pull-Up','Straight-Arm Pulldown'],upperBack:['Seated Cable Row','Chest-Supported Row','Face Pull'],lowerBack:['Back Extension','Romanian Deadlift','Bird Dog'],
 abs:['Cable Crunch','Hanging Leg Raise','Plank'],obliques:['Pallof Press','Cable Woodchop','Side Plank'],serratus:['Push-Up Plus','Incline Bench Press','Cable Crunch'],
 glutes:['Hip Thrust','Romanian Deadlift','Bulgarian Split Squat'],quads:['Squat','Leg Press','Leg Extension'],adductors:['Adductor Machine','Sumo Squat','Copenhagen Plank'],
 hams:['Romanian Deadlift','Seated Leg Curl','Nordic Curl'],calves:['Standing Calf Raise','Seated Calf Raise','Leg Press Calf Raise'],shins:['Tibialis Raise','Walking','Toe Raise']};
const _exm=new Map();
function exMus(name,group){const k=name+'|'+group;if(_exm.has(k))return _exm.get(k);let r=null;
  for(const [re,p,s] of EXMUS)if(re.test(name)){r={p,s};break}
  if(r&&/press|raise|fly/i.test(name)&&r.p.includes('sideDelt')&&!/lateral|side|upright/i.test(name)&&group==='Chest')r={p:['chest'],s:['frontDelt','triceps']};
  if(!r){const md=typeof mediaFor==='function'&&mediaFor(name);if(md&&md.x.prim&&md.x.prim.length){const map=l=>[...new Set(l.map(t=>{t=String(t).toLowerCase();const h=LIBMUS.find(([re])=>re.test(t));return h&&h[1]}).filter(Boolean))];
      const p=map(md.x.prim),s=map(md.x.sec||[]).filter(x=>!p.includes(x));if(p.length)r={p,s}}}
  if(!r){const g=GROUPMUS[group];r=g?{p:g[0],s:g[1]}:{p:[],s:[]}}
  _exm.set(k,r);return r}
const setE=x=>e1rm(+x.w||0,+x.r||0);
/* everything about one exact muscle: what trained it, how much, and when */
function partStats(part){const days=28,from=addDays(todayISO(),-days+1),ws=weekStart(todayISO()),ex={},weeks=[0,0,0,0],wk={main:0,help:0};let last=null;
  sorted().forEach(se=>{if(se.date<from)return;(se.exercises||[]).forEach(e=>{const m=exMus(e.name,e.muscle),role=m.p.includes(part)?'main':m.s.includes(part)?'help':null;if(!role)return;
    const sets=(e.sets||[]).filter(x=>x.done!==false&&(+x.r||0)>0);if(!sets.length)return;
    const o=ex[e.name]||(ex[e.name]={name:e.name,role,sets:0,times:0,last:se.date,best:null});o.sets+=sets.length;o.times++;o.last=se.date;if(role==='main')o.role='main';
    sets.forEach(x=>{if(!o.best||setE(x)>setE(o.best))o.best=x});
    const w=se.date>=ws?0:Math.min(3,Math.ceil(diffDays(se.date,ws)/7));weeks[w]+=role==='main'?sets.length:sets.length/2;if(!w){if(role==='main')wk.main+=sets.length;else wk.help+=sets.length}
    if(!last||se.date>=last.date)last={date:se.date,name:e.name}})});
  const list=Object.values(ex).sort((a,b)=>(a.role===b.role?0:a.role==='main'?-1:1)||(b.last>a.last?1:b.last<a.last?-1:b.sets-a.sets));
  return {list,weeks,last,wk}}
function muscleCard(){
  const done=weekDone(), used=VGROUPS.filter(m=>weeklyPlanned(m)>0||done[m]), mode=ui.bmMode||'week';
  if(!used.length) return `<section class="card empty"><h3>Muscles</h3><p>Add exercises to your plan and each muscle shows here with how much it got this week.</p></section>`;
  const t=m=>volTarget(m)||0, ratio=m=>t(m)?done[m]/t(m):1;
  const order=mode==='week'?used.slice().sort((a,b)=>ratio(a)-ratio(b)):used.slice().sort((a,b)=>recLevel(b)-recLevel(a)||ratio(a)-ratio(b));
  let sel=ui.bmSel&&used.includes(ui.bmSel)?ui.bmSel:order[0];
  if(ui.b3f==null)ui.b3f=MSIDE[sel]==='back'?12:0;
  const side=b3Side(ui.b3f);
  const wk=m=>{const l=muscleLevel(m,done);return 'bmM'+l};
  const rc=m=>{const l=recLevel(m);return l<0?'bmM0':l===0?'bmR0':l===1?'bmR1':'bmM3'};
  const fill=g=>!used.includes(g)?'bmM0':mode==='week'?wk(g):rc(g);
  const glowOn=g=>used.includes(g)&&(mode==='week'?muscleLevel(g,done)>=3:recLevel(g)===2);
  const legend=mode==='week'?[['bmM0','Not yet'],['bmM1','Started'],['bmM2','Almost'],['bmM3','Done']]:[['bmR0','Recovering'],['bmR1','Almost'],['bmM3','Ready'],['bmM0','Not trained']];
  const row=m=>{const tt=t(m),d=done[m]||0,pct=tt?Math.min(100,Math.round(d/tt*100)):0,l=mode==='week'?muscleLevel(m,done):recLevel(m);
    const right=mode==='week'?`<span class="tn">${d}<span class="faint">/${tt}</span></span>`:`<span class="mr-dot r${l}"></span>`;
    const bar=mode==='week'?`<span class="mr-bar"><i class="l${l}" style="width:${pct}%"></i></span>`:`<span class="mr-sub">${esc(recText(m))}</span>`;
    return `<button class="mrow2 tap${m===sel?' on':''}" data-a="bmSel" data-m="${m}" aria-pressed="${m===sel}"><span class="mr-n">${m}</span>${right}${bar}</button>`};
  const tt=t(sel), d=done[sel]||0, left=Math.max(0,tt-d);
  const detail=mode==='week'
    ?`${!tt?'Not in your plan this week.':left?`<b>${left} more set${left>1?'s':''}</b> to hit this week’s target.`:'<b>Target hit</b> for this week.'} <span class="muted">${esc(lastText(sel))}</span>`
    :recDetail(sel);
  const pl=ui.bmPart&&B3.vec&&b3Sub()[ui.bmPart]&&b3Sub()[ui.bmPart].g===sel&&b3Sub()[ui.bmPart].l!==sel?b3Sub()[ui.bmPart].l:'';
  queueMicrotask(()=>b3Mount(fill,sel));
  return `<section class="card mcard">
   <div class="card-top"><h3>Muscles</h3><div class="seg2" role="tablist">${[['week','This week'],['rec','Recovery']].map(([k,l])=>`<button class="tap" role="tab" aria-selected="${mode===k}" data-a="bmMode" data-v="${k}">${l}</button>`).join('')}</div></div>
   <div class="mgrid">
    <div class="mfig"><div class="mstage${B3.ready?' ok':''}">${B3.failed?bodyMap(fill,side==='back'?'back':'front',sel,glowOn):`<div class="b3clip"><div class="b3zoom" style="transform:${B3.zoomCur||'none'}"><div class="b3vec" role="img" aria-label="Body: swipe to turn, tap a muscle"></div><canvas id="b3cv" aria-hidden="true"></canvas></div></div><button class="b3out tap" data-a="bmZoomOut" aria-label="Show full body"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg></button><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="b3blur" x="-10%" y="0" width="120%" height="100%"><feGaussianBlur id="b3blurG" stdDeviation="0 0"/></filter></svg><div class="b3load"></div>`}<div class="mfloor"></div></div>
      <div class="mside" role="tablist">${[['front','Front'],['side','Side'],['back','Back']].map(([k,l])=>`<span class="tap${side===k?' on':''}" data-a="bmView" data-s="${k}" role="tab">${l}</span>`).join('')}</div></div>
    <div class="mrows">${order.map(row).join('')}</div>
   </div>
   <div class="mdetail"><div class="md-t"><b class="md-n">${pl?esc(pl)+` <span class="md-g">${sel}</span>`:sel}</b>${mode==='week'&&tt?`<span class="tn muted">${d} of ${tt} sets</span>`:''}</div><p>${detail}</p>
    ${pl||ui.bmPart&&b3Sub()[ui.bmPart]&&b3Sub()[ui.bmPart].g===sel?(()=>{const ps=partStats(ui.bmPart),top=ps.list.filter(o=>o.role==='main').slice(0,2).map(o=>esc(o.name));
      return `${top.length?`<p class="md-by">Worked by ${top.join(', ')}${ps.list.length>top.length?` +${ps.list.length-top.length} more`:''}</p>`:''}<button class="link tap" data-a="partSheet" data-p="${ui.bmPart}">What trained your ${esc((PARTS[ui.bmPart]||[ui.bmPart])[0].toLowerCase())} ${I('chevR',14)}</button>`})()
      :`<button class="link tap" data-a="mapPick" data-m="${sel}">Exercises this week ${I('chevR',14)}</button>`}</div>
   <div class="mlegend">${legend.map(([id,l])=>`<span><i class="lgd ${id}"></i>${l}</span>`).join('')}</div>
  </section>`;
}
