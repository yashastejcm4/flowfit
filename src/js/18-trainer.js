/* ---------- AI trainer: plans the session and decides every set ---------- */
const TRAINER=`\nSignals per set (measured by the app): restTakenSec vs restPlannedSec, restOverrunSec (late start), offAppSec (seconds outside the app during that rest, usually on their phone), inAppTaps, userWeightChange (they changed the suggested weight themselves), strain 0-100 (app estimate: under 30 easy, 30-55 working, 55-78 hard, 78+ struggling), pctOfBest (this set vs their best ever on this lift). setSec and secPerRep: how long the set took and seconds per rep (compare with earlier sets: much slower means grinding). appReading: the app's own interpretation of the set (long rest while away from the app = probably talking or on the phone; feel vs numbers mismatch; pain). whyChanged: why the lifter changed the suggested weight. pain: true means never add weight to this exercise today. Before deciding, write "read": one or two plain sentences on WHY this set went the way it did, using these numbers (rest, time away, pace, reps vs target, feel). A long rest caused mostly by phone time is distraction, not fatigue: keep the plan and, if it keeps happening, gently ask them to keep rest on time. A long rest with little phone time, rising strain, or falling reps means real fatigue: hold or reduce. Session signals show how the whole workout is going.\nYou are standing next to the lifter as their personal trainer during this workout. Decide every set: weight, reps, reps in reserve ("effort", 0 = failure) and rest in seconds. Talk like a calm, experienced trainer: short, direct, encouraging, specific. Effort feel: easy ≈ 3+ reps left, good ≈ 2, hard ≈ 0-1. Respect the phase guidance, the lifter's profile, today's feeling and their chosen focus. Only use effort 0 when failureAllowed is true. Never more than one weight step up from the last set and never more than 15% down. For a first-time exercise pick a conservative starting weight from the profile and similar lifts, then adjust from how the set went.
Rules, in this order: 1) Pain: "done", or one weight step lighter. 2) Reps inside the rep range: keep the weight. 3) One weight step up when reps are 2+ above the top of the range, or it felt easy at or above the top, or two sets in a row reached the top (12 is enough when the range goes higher) with strain 55 or less and not hard. Lifters stop at their target, not at their limit, so do not call a step too big just because a rep formula says so: on a big step expect about 2 to 3 reps fewer, or DATA.exercise.lastRepsAtNextWeight when it is given, and allow up to 2 reps under the range. If they failed there in the last two weeks, stay. DATA.exercise.nextWeightUp and nextWeightDown are the only weights you can move to. 4) Reps below the bottom of the range: one step down, but if one step is more than a quarter of the weight, keep the weight and expect the reps they just did. After reps fell and strain is 80 or more, the set was too hard: go lighter or stop, never call that distracted_rest. 5) Predict reps from today's sets and DATA.exercise.habits.repDropPerSet (usually they repeat the reps they just did; subtract only when this is 2 or more). 6) DATA.exercise.coachNotes are learned from what this lifter actually did after earlier suggestions: follow them (for example, if they usually do more reps than you predict, predict more). Choose "extra" only when the notes show real extra sets, or reps reached the target with strain 55 or less and the muscle is behind this week. 7) Same situation, same answer: be consistent.
DATA.today[].yourGuess = what YOU predicted for that set before it happened (null if you made no guess), and missedBy = reps done minus your guess. If you were off on recent sets, shift this prediction by the same amount; never repeat a guess that just missed by 2 or more. "rest": always inside DATA.exercise.restTargetSec (min to max), usually its "best"; restTakenSec includes phone time, so never copy a long rest.
"reason": the one main reason for your decision, as a code: on_track (in range, keep going), reps_above_range, reps_below_range, big_rep_drop, felt_easy, felt_hard, struggling, distracted_rest, short_rest, pain, first_time, usual_extra_set (they usually do one more), enough_for_today, habit (following coachNotes).`;
const REASONS=['on_track','reps_above_range','reps_below_range','big_rep_drop','felt_easy','felt_hard','struggling','distracted_rest','short_rest','pain','first_time','usual_extra_set','enough_for_today','habit'];
function sessionSignals(){
  const a=S.active; if(!a) return null;
  const done=a.exercises.flatMap(e=>e.sets.filter(x=>x.done)), st=done.map(x=>x.strain).filter(v=>v!=null);
  const prev=sorted().filter(x=>x.dayId===a.dayId).at(-1);
  const vol=done.reduce((t,x)=>t+x.w*x.r,0);
  const offs=done.map(x=>x.sig&&x.sig.offAppSec||0), rests=done.map(x=>x.sig&&x.sig.restTakenSec).filter(v=>v!=null);
  return {minutesIn:a.started?Math.round((Date.now()-a.started)/60000):0,setsDone:done.length,avgStrain:st.length?Math.round(st.reduce((t,v)=>t+v,0)/st.length):null,
    lastThreeStrain:st.slice(-3),volumeSoFar:Math.round(toDisp(vol)),lastTimeTotalVolume:prev?Math.round(toDisp(sessVol(prev))):null,
    avgRestSec:rests.length?Math.round(rests.reduce((t,v)=>t+v,0)/rests.length):null,phoneSecThisSession:offs.reduce((t,v)=>t+v,0),hour:new Date().getHours(),
    daysSinceThisDay:prev?diffDays(prev.date,todayISO()):null};
}

function planCheck(name,w,r,ref){
  if(typeof w!=='number'||!isFinite(w)||w<0||!Number.isInteger(r)||r<1||r>30) return false;
  const pe=planEx(name), st=stepFor(name), lo=pe?Math.max(1,pe.reps-4):1, hi=pe?(pe.repsHi||pe.reps)+5:30; if(r<lo||r>hi) return false;
  if(ref==null){const bw=bodyTrend();const cap=bw?toDisp(bw.avg7)*2.5:300;return w<=cap}
  return w>=Math.min(ref*0.85,ref-st,realStep(name,ref,-1))-0.06&&w<=Math.max(ref+st,realStep(name,ref,1))+0.06;
}
function sessCtx(){const a=S.active,b=bodyTrend();return {units:U(),step:stepSize(),profile:trainCtx(),bodyweight:b?r1(toDisp(b.avg7)):null,...phaseCtx(),feelingToday:a&&a.ready||'normal',focus:C().focus?C().focus.label:null}}
function planData(ex){return {...sessCtx(),exercises:ex.map(e=>{const L=liftSessions(e.name);return {name:e.name,muscle:e.muscle,step:stepFor(e.name),plannedSets:e.sets.length,repRange:e.tg?[e.tg.lo,e.tg.hi]:null,appWeight:e.tg&&!L.length?null:r1(toDisp((e.tgApp||e.tg).w)),appReps:e.tg?e.tg.r:null,habits:habitsNoRest(e.name),restTargetSec:restTarget(e.name,e.muscle),failureAllowed:failureOK(e.name),firstTime:!L.length,history:L.slice(-4).map(x=>({date:x.date,sets:x.sets.map(s=>s.f?[r1(toDisp(s.w)),s.r,s.f]:[r1(toDisp(s.w)),s.r])}))}})}}
const SCH_SESSION={type:'object',additionalProperties:false,required:['exercises','say'],properties:{say:{type:'string'},exercises:{type:'array',items:{type:'object',additionalProperties:false,required:['exercise','sets','weight','reps','effort','rest','cue'],properties:{exercise:{type:'string'},sets:{type:'integer'},weight:{type:'number'},reps:{type:'integer'},effort:{type:'array',items:{type:'integer'}},rest:{type:'integer'},cue:{type:'string'}}}}}};
const planMsgs=(data,ahead)=>[{role:'system',content:SYS+TRAINER},{role:'user',content:`${ahead?'Plan the lifter\'s NEXT session ahead of time (it will be used if they are offline).':'Plan today\'s session.'} For every exercise in DATA.exercises: number of working "sets" (plannedSets ±1), first-set "weight" (DATA.units), "reps", "effort" per set (array, one per set), "rest" seconds between sets (30-300), and "cue" = one coaching tip for this exercise under 14 words. "say" = what you tell the lifter as they start, under 25 words.\n\nDATA:\n`+JSON.stringify(data)}];
function applyPlan(a,out,data){
  const ex=a.exercises.filter(e=>!e.skipped); let n=0;
  (out.exercises||[]).forEach(p=>{
    const e=ex.find(x=>x.name.toLowerCase()===String(p.exercise||'').toLowerCase()); if(!e||e.sets.some(x=>x.done)) return;
    const L=liftSessions(e.name), ref=L.length?r1(toDisp(L.at(-1).w)):null;
    if(ref==null) return; /* first time: Coach can't know the weight, so you find it */
    if(typeof p.weight==='number'&&isFinite(p.weight))p.weight=snapW(e.name,p.weight,ref);
    /* the app's weight is the anchor: Coach may move it by one step, never more */
    {const appW=r1(toDisp((e.tgApp||e.tg).w)),st=stepFor(e.name);if(typeof p.weight!=='number'||!isFinite(p.weight)||Math.abs(p.weight-appW)>st+0.06)p.weight=typeof p.weight==='number'&&p.weight>appW?appW+st:typeof p.weight==='number'&&p.weight<appW?Math.max(0,appW-st):appW;p.weight=snapW(e.name,p.weight,appW)}
    if(!planCheck(e.name,p.weight,p.reps,ref)) return;
    const want=clamp(Number.isInteger(p.sets)?p.sets:e.sets.length,Math.max(1,e.sets.length-1),e.sets.length+1);
    while(e.sets.length<want) e.sets.push({w:e.sets.at(-1).w,r:e.sets.at(-1).r,rir:2,done:false});
    while(e.sets.length>want&&!e.sets.at(-1).done) e.sets.pop();
    const w=fromDisp(p.weight), rirs=Array.isArray(p.effort)?p.effort:[], joint=a.check&&a.check.joint;
    e.sets.forEach((x,k)=>{if(x.done||x.edited)return;if(Math.abs(x.w-w)>.01||x.r!==p.reps)x.chgAt=Date.now();x.w=w;x.r=p.reps;x.r0=p.reps;x.r0src='ai';const v=rirs[k];if(Number.isInteger(v)&&v>=0&&v<=5&&(v>0||failureOK(e.name)&&!joint))x.rir=v});
    if(Number.isInteger(p.rest)){const rt=restTarget(e.name,e.muscle);e.rest=clamp(p.rest,rt.min,rt.max)}
    e.tgApp=e.tgApp||e.tg; e.tg={...e.tg,w,r:p.reps,kind:'ai',why:typeof p.cue==='string'&&numbersOK(p.cue,data)?p.cue.trim().slice(0,140):'Planned by your coach'};
    n++});
  return n;
}
function runSessionPlan(){
  const a=S.active; if(!a) return;
  const ex=a.exercises.filter(e=>!e.skipped);
  if(!ex.length) return;
  return runCoach('plan',async()=>{
    const data=planData(ex);
    const out=await coachJSON('session',SCH_SESSION,planMsgs(data,false));
    if(S.active!==a) return;
    const used=applyPlan(a,out,data); markUsed('session',used?`yes: ${used} exercise${used>1?'s':''}`:'no: outside the safe range');
    if(!used) throw new CoachErr('bad','The coach couldn’t plan today. Using the app’s targets.');
    if(typeof out.say==='string'&&out.say.trim()&&numbersOK(out.say,data)){a.say=out.say.trim().slice(0,200);coachSay(out.say.trim(),null)}
  });
}
/* plan the next session right after saving, so Coach still works offline */
async function planAhead(){
  if(!coachReady()||!online()||!aiMode()) return;
  const last=sorted().at(-1), nd=last&&nextDayAfter(last.dayId); if(!nd) return;
  const d=buildDraft(nd); if(!d) return;
  try{const data=planData(d.exercises);const out=await coachJSON('session',SCH_SESSION,planMsgs(data,true),{effort:'low'});
    if(out&&Array.isArray(out.exercises)){C().pre={dayId:nd,made:Date.now(),out,data};save()}}catch(e){}
}
function applyPre(){
  const a=S.active, p=C().pre; if(!a||!p) return;
  if(p.dayId!==a.dayId||Date.now()-p.made>10*864e5){return}
  const n=applyPlan(a,p.out,p.data); C().pre=null;
  if(n){render();coachSay('Offline: using the plan I made for you after your last workout.',null)}
}
/* coach work that waits for a connection */
function pend(k){const c=C();if(!c.pending)c.pending=[];if(!c.pending.includes(k))c.pending.push(k);save()}
function flushPending(){const c=C();if(!online()||!coachReady()||!c.pending||!c.pending.length)return;const l=c.pending.splice(0);save();l.forEach((k,i)=>setTimeout(()=>k==='ahead'?planAhead():runByKey(k),i*1500))}
function coachSay(text,eid,src='ai'){ui.coachSay={text:text.slice(0,200),eid,src,t:Date.now()};buzz(8);if(ui.view==='workout')requestAnimationFrame(()=>renderDock())}
/* The AI answers every set. Answers you can still use are shown; the rest (an earlier set you ticked together with
   later ones, or Hybrid mode when the app is sure) are asked in the background and only logged, so the built-in
   coach can be compared with the AI on every set. Asks run one at a time, so nothing is dropped. */
function queueAiSet(e,j){
  if(!aiMode()||!online()) return;
  const bg=coachMode()==='hybrid'&&confidence(e,j)!=='low';
  if(bg)ev('ai-background',`${e.name} set ${j+1}: app confident, AI asked in the background`);
  const q=ui.aiQ||(ui.aiQ=[]);
  aiFlush();
  ui.aiPend={eid:e.id,j,bg,a:S.active,t:setTimeout(()=>{const p=ui.aiPend;if(!p)return;ui.aiPend=null;q.push(p);aiPump()},5000)};
  aiPump();
}
/* a waiting ask is moved to the background queue (another set was ticked, or the workout was saved) */
function aiFlush(){if(!ui.aiPend)return;clearTimeout(ui.aiPend.t);const p=ui.aiPend;ui.aiPend=null;(ui.aiQ||(ui.aiQ=[])).push({...p,bg:true});aiPump()}
function aiPump(){
  if(ui.aiBusy) return; const q=ui.aiQ||[]; if(!q.length) return;
  const it=q.shift(), a=it.a||S.active, e=a&&a.exercises.find(x=>x.id===it.eid); if(!e){aiPump();return}
  ui.aiBusy=true;
  Promise.resolve().then(()=>runNextSet(e,it.j,{bg:it.bg||S.active!==a,a,again:it.again})).catch(()=>{}).finally(()=>{ui.aiBusy=false;setTimeout(aiPump,1200)});
}
const nextWeights=(name,cur)=>{if(!(cur>0))return {step:stepFor(name)};const up=realStep(name,cur,1),x=repsSeen(name,up);return {nextWeightUp:up,nextWeightDown:realStep(name,cur,-1),...(x&&x.days<=21?{lastRepsAtNextWeight:x.r}:{})}};
const habitsNoRest=name=>{const h=habitsFor(name);delete h.usualRestSec;return h};
/* what the AI guessed for set k (its answer after the set before), so it can see its own misses */
function aiGuessFor(e,k,a){let p=k-1;while(p>=0&&!e.sets[p].done)p--;if(p<0)return null;const d=decFind(e,p,a);return d&&d.ai&&d.ai.action!=='done'&&d.ai.r!=null?{weight:d.ai.w,reps:d.ai.r}:null}
function runNextSet(e,j,opt={}){
  const a=opt.a||S.active; if(!a||!aiMode()) return;
  const s=e.sets[j]; if(!s||!s.done) return;
  /* background ask: a later set is already done, so the AI sees only what was known after this set and its answer is only logged */
  const bg=!!opt.bg||S.active!==a||e.sets.some((x,k)=>k>j&&x.done&&!x.drop);
  const remaining=bg?e.sets.filter((x,k)=>k>j&&!x.drop&&!x.bonus).length:e.sets.filter((x,k)=>k>j&&!x.done).length, extras=e.sets.filter((x,k)=>x.bonus&&(!bg||k<=j)).length;
  if(!bg&&remaining===0&&e.coachDone) return; /* Coach already said that's enough */
  const snap=`${s.w}|${s.r}|${s.feel||''}`, t0=s.doneAt||Date.now(), key='set:'+e.id;
  /* one answer per set: asking again for the same set (same weight, reps and feel) reuses it */
  const ask1=`${j}|${snap}|${e.sets.length}`;if(e.aiAsked===ask1)return;e.aiAsked=ask1;
  if(!bg){ui.busy[key]=true; rerender()}
  const L=liftSessions(e.name).filter(x=>S.active===a||x.date!==a.date);
  const data={...sessCtx(),exercise:{name:e.name,muscle:e.muscle,...nextWeights(e.name,r1(toDisp(s.w))),failureAllowed:failureOK(e.name),repRange:e.tg?[e.tg.lo,e.tg.hi]:null,plannedSetsLeft:remaining,extraSetsSoFar:extras,firstTime:!L.length,habits:habitsNoRest(e.name),restTargetSec:restTarget(e.name,e.muscle),coachNotes:coachNotes(e.name)},
    today:e.sets.map((x,k)=>[x,k]).filter(([x,k])=>x.done&&(!bg||k<=j)).map(([x,k],i)=>{const g=aiGuessFor(e,k,a);return {set:i+1,yourGuess:g,missedBy:g&&Math.abs(g.weight-r1(toDisp(x.w)))<0.01?x.r-g.reps:null,weight:r1(toDisp(x.w)),reps:x.r,targetReps:x.r0||null,plannedEffort:x.rir,feel:x.feel||null,strain:x.strain??null,pctOfBest:x.pctBest??null,appReading:x.read?x.read.text:null,pain:!!x.pain,whyChanged:x.why?WHY_TXT[x.why]:null,...(x.sig||{})}}),
    session:sessionSignals(),
    history:L.slice(-5).map(x=>({date:x.date,sets:x.sets.map(z=>z.f?[r1(toDisp(z.w)),z.r,z.f]:[r1(toDisp(z.w)),z.r])}))};
  const lastG=aiGuessFor(e,j,a), lo=e.tg&&e.tg.lo, hi=e.tg&&e.tg.hi;
  /* think harder only where it matters: extra-set calls, reps outside the range (weight change), or a guess that just missed by 2+ */
  const hardCall=remaining===0||(lo!=null&&(s.r<lo||s.r>hi))||(lastG&&Math.abs(s.r-lastG.reps)>=2);
  const instr=remaining>0
    ?`Set ${j+1} of "${e.name}" is done. Decide: "continue" with the next set (weight, reps, effort, rest), or "done" to stop this exercise now if more sets would not help (e.g. form breaking down, big rep drop). "say" = what you tell the lifter now, under 22 words, mention the next weight and reps if continuing.`
    :`That was the last planned set of "${e.name}". DATA.exercise.habits says how many sets they usually do and how many reps they usually lose per set; don't stop them before their usual number of sets unless there is pain or a big rep drop. Decide: "extra" for one more set if they clearly have more in the tank and it helps their goal (extraSetsSoFar must stay under 2), otherwise "done". If "extra", give weight, reps, effort and rest. "say" = what you tell the lifter now, under 22 words.`;
  return coachJSON('trainer',{type:'object',additionalProperties:false,required:['decision','weight','reps','effort','rest','say','read','reason'],properties:{read:{type:'string'},decision:{type:'string',enum:['continue','extra','done']},weight:{type:'number'},reps:{type:'integer'},effort:{type:'integer'},rest:{type:'integer'},say:{type:'string'},reason:{type:'string',enum:REASONS}}},
    [{role:'system',content:SYS+TRAINER},{role:'user',content:instr+'\n\nDATA:\n'+JSON.stringify(data)}],{effort:hardCall?'medium':'low',temp:0.2})
  .then(out=>{
    if((!bg&&S.active!==a)||!s.done||`${s.w}|${s.r}|${s.feel||''}`!==snap) return;
    {const cur=r1(toDisp(s.w)),st=stepFor(e.name);if(typeof out.weight==='number'&&isFinite(out.weight)){/* stay, or one real step: whichever is nearest to what it asked for */const up=realStep(e.name,cur,1),dn=realStep(e.name,cur,-1),q=out.weight;out.weight=q>=cur+Math.min(st,up-cur)*0.5?up:q<=cur-Math.min(st,cur-dn)*0.5?dn:cur}}
    /* the words are built from the numbers, so they can never disagree; Coach's own words are kept only as a short cue without numbers */
    const cue=typeof out.say==='string'?out.say.replace(/[“”"]/g,'').split(/(?<=[.!?])\s+/).filter(x=>!/\d/.test(x)).join(' ').trim().slice(0,90):'';
    const rt=restTarget(e.name,e.muscle),rs=Number.isInteger(out.rest)?clamp(out.rest,rt.min,rt.max):null;
    let say=out.decision==='done'?(cue||''):`${out.decision==='extra'?'One more set':'Next set'}: ${fmtW(out.weight)} ${U()} × ${out.reps}${rs?`, rest ${rs>=120?`${Math.round(rs/30)/2} min`:rs+' s'}`:''}.${cue?' '+cue:''}`;
    if(!bg&&say)s.say=say.slice(0,200);
    decAi(e,j,out,say,bg,a);
    if(bg) return; /* logged for learning only */
    const ok=planCheck(e.name,out.weight,out.reps,r1(toDisp(s.w)))&&Number.isInteger(out.effort)&&out.effort>=0&&out.effort<=5&&(out.effort>0||failureOK(e.name));
    const rest=rs;
    const setRest=()=>{if(rest){e.rest=rest;const end=t0+rest*1000;if(end>Date.now()&&ui.restEnd){ui.restTotal=rest*1000;ui.restEnd=end;if(S.active.win)S.active.win.plan=rest*1000}}};
    if(out.decision==='done'&&remaining>0&&s.r>=Math.max(1,((e.tg&&e.tg.lo)||s.r0||s.r)-1)&&!(s.read&&(s.read.pain||(s.read.drop||0)>=3))&&(s.strain==null||s.strain<85)){
      markUsed('trainer','no: stopped the exercise too early (set was on target)');return}
    if(out.decision==='done'){
      /* Coach only recommends: your sets stay, nothing closes. You decide. */
      e.coachDone=true; markUsed('trainer','yes: recommended stopping (sets kept)');
      const left=e.sets.filter((x,k)=>k>j&&!x.done).length;
      coachSay(`${left?`That’s enough ${e.name} for today. `:''}${say||`Good work on ${e.name}.`}`,null); rerender(); return;
    }
    if(!ok){markUsed('trainer',`no: ${fmtW(out.weight)} ${U()} × ${out.reps} is outside the safe range`);if(remaining===0&&!e.sets.some((x,k)=>k>j))maybeBonus(e,j);return}
    markUsed('trainer','yes');
    const w=fromDisp(out.weight);
    if(out.decision==='extra'){
      if(remaining>0||extras>=2) return;
      e.sets.push({w,r:out.reps,r0:out.reps,r0src:'ai',rir:out.effort,bonus:true,done:false});e.bonus=extras+1;ui.openEx=e.id;
      if(ui.finish==='confirm'){ui.finish=null;ui.dockOpen=false}
      setRest(); coachSay(say||`One more: ${fmtW(w)} ${U()} × ${out.reps}.`,e.id); return;
    }
    const nn=e.sets.findIndex((x,k)=>k>j&&!x.done); if(nn<0) return;
    const nxt=e.sets[nn], fresh=Date.now()-t0<25000&&!nxt.edited;
    e.sug={w,r:out.reps,rir:out.effort,src:'ai',from:j,why:say||'Based on that set',dir:w>s.w+1e-9?'up':w<s.w-1e-9?'down':'same',applied:fresh};
    if(fresh){e.sets.forEach((x,k)=>{if(k>=nn&&!x.done&&!x.edited){if(Math.abs(x.w-w)>.01||x.r!==out.reps)x.chgAt=Date.now();x.w=w;x.r=out.reps;x.r0=out.reps;x.r0src='ai'}});nxt.rir=out.effort}
    setRest(); if(say) coachSay(say,e.id);
  })
  .catch(err=>{
    /* a background ask that failed on the way is tried once more, so fewer sets end up without an AI answer to compare */
    if(bg){if(!opt.again&&err instanceof CoachErr&&/^(network|time|timeout|busy)$/.test(err.code))setTimeout(()=>{e.aiAsked=null;(ui.aiQ||(ui.aiQ=[])).push({eid:e.id,j,bg:true,a,again:true});aiPump()},20000);else ev('ai-missed',`${e.name} set ${j+1}`);return}
    if(S.active===a&&remaining===0)maybeBonus(e,j);ui.cerr['set']={msg:'The coach couldn’t answer for that set. Using the app’s suggestion.',code:'soft'};setTimeout(()=>{delete ui.cerr.set;rerender()},4000)})
  .finally(()=>{if(!bg){delete ui.busy[key];rerender()}});
}
