/* ---------- domain ---------- */
const sorted=()=>[...S.sessions].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(a.end||0)-(b.end||0));
const dayMuscles=d=>[...new Set(d.exercises.map(e=>e.muscle))];
const daySets=d=>d.exercises.reduce((a,e)=>a+(+e.sets||0),0);
/* the same estimate everywhere: each set is about its rest + 40 s, to the nearest 5 min. Today's workout uses today's sets */
const secMins=sec=>Math.max(5,Math.round(sec/300)*5);
const dayMins=d=>{const a=S.active;if(a&&!a.started&&a.dayId===d.id)return secMins(a.exercises.filter(e=>!e.skipped).reduce((t,e)=>t+e.sets.length*((e.rest||S.settings.rest||90)+40),0));return secMins(d.exercises.reduce((a,e)=>a+e.sets*(40+(e.rest||S.settings.rest||90)),0))};
/* minutes really spent training. Sets know how long you rested before them, so a long break (phone left, a call) counts as 6 min at most */
function sessMins(s){const raw=Math.max(1,Math.round((s.end-s.start)/60000)),r=s.exercises.flatMap(e=>e.sets).map(x=>x.sig&&x.sig.restTakenSec);
  const known=r.filter(v=>v!=null);if(r.length<3||known.length<r.length*.7)return raw;
  return Math.min(raw,Math.max(1,Math.round((known.reduce((t,v)=>t+Math.min(v,360),0)+(r.length-known.length)*90)/60)))}
const repsTxt=e=>`${e.reps}${e.repsHi?'–'+e.repsHi:''}`;
const sessVol=s=>s.exercises.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+x.w*x.r,0),0);
const sessSets=s=>s.exercises.reduce((a,e)=>a+e.sets.filter(x=>!x.d&&!x.drop).length,0);
/* drop sets (marked d / drop) are extra work: they never count as your weight for progression */
const mainSets=sets=>sets.filter(x=>!x.d&&!x.drop);
const COMPOUND_RX=/press|row|pulldown|pull-down|pull-?up|chin|dip|squat|deadlift|lunge|bench/i;
const e1rm=(w,r)=>w*(1+r/30);
const curWeight=()=>{const w=[...S.profile.weights].sort((a,b)=>a.date<b.date?-1:1);return w.length?w[w.length-1].kg:null};

const hasEx=d=>!!d&&d.exercises.length>0;
function nextDayAfter(id){const n=S.plan.length;if(!n)return null;const i=S.plan.findIndex(d=>d.id===id);for(let k=1;k<=n;k++){const d=S.plan[((i+k)%n+n)%n];if(hasEx(d))return d.id}return null}
/* Two ways to train: on fixed weekdays (the others are rest days), or in order: Day 1, 2, 3, repeat, and you rest whenever you like */
/* people from before this choice existed keep what they had: the next workout in order, any day */
const schedFixed=()=>S.profile.sched==='days';
const restToday=()=>schedFixed()&&isRestWD(new Date().getDay())&&!(S.override&&S.override.date===todayISO());
/* on fixed days: the last training day before today that went by without a workout (looks back to the last workout, a week at most) */
function missedDay(){if(!schedFixed()||!S.sessions.length&&!S.profile.since)return null;const t=todayISO();for(let k=1;k<=6;k++){const d=addDays(t,-k);if(S.sessions.some(s=>s.date===d))return null;if(S.profile.since&&d<S.profile.since)return null;if(!isRestWD(parseISO(d).getDay()))return d}return null}
function plannedDayId(){
  if(!S.plan.length) return null;
  const t=todayISO();
  if(S.override&&S.override.date===t){const o=S.plan.find(d=>d.id===S.override.dayId);if(hasEx(o))return o.id}
  const all=sorted(), last=all[all.length-1];
  const od=overdueDay();if(od)return od.id;
  return nextDayAfter(last?last.dayId:null);
}
/* a plan day that keeps getting skipped (not done for 7+ days while others were) goes first */
function overdueDay(){const t=todayISO(),all=sorted();if(all.length<3)return null;
  const days=S.plan.filter(hasEx);if(days.length<2)return null;
  const lastOf=id=>{for(let i=all.length-1;i>=0;i--)if(all[i].dayId===id)return all[i].date;return null};
  let best=null,bestGap=0;
  for(const d of days){const ld=lastOf(d.id);if(!ld||diffDays(ld,t)>30)continue;const gap=diffDays(ld,t);if(gap>=7&&gap>bestGap){best=d;bestGap=gap}}
  if(!best)return null;best._gap=bestGap;best._never=!lastOf(best.id);return best}
const upcomingId=()=>S.active?nextDayAfter(S.active.dayId):plannedDayId();
/* Which weekdays are rest days for a given number of workouts a week (0 = Sunday). Spread so training days don't bunch up. */
const REST_WD={7:[],6:[0],5:[6,0],4:[3,6,0],3:[2,4,6,0],2:[2,3,5,6,0],1:[2,3,4,5,6,0]};
/* the days picked in setup count, until the number of workouts a week is changed */
const isRestWD=wd=>!schedFixed()?false:Array.isArray(S.profile.days)&&S.profile.days.length===S.profile.freq?!S.profile.days.includes(wd):(REST_WD[clamp(S.profile.freq||S.plan.length||3,1,7)]||[]).includes(wd);
/* What a future date will hold if you keep training on your planned days: the rotation continues from your next workout.
   Skipping a day just pushes everything along, because the projection always starts from today. */
function projectDay(target){
  const t=todayISO(); if(target<=t||!S.plan.some(hasEx))return null;
  const doneToday=S.sessions.some(x=>x.date===t)||!!S.active;
  let id=upcomingId(), d=parseISO(t);
  if(doneToday||isRestWD(d.getDay())){} else id=nextDayAfter(id);   /* today's slot takes the upcoming workout */
  for(let k=1;k<=400;k++){d.setDate(d.getDate()+1);const di=iso(d);
    if(isRestWD(d.getDay())){if(di===target){return {rest:true,nextId:id}}continue}
    if(di===target)return {rest:false,id};
    id=nextDayAfter(id)}
  return null}
function lastPerf(name,before){
  const n=name.toLowerCase(), all=sorted();
  for(let i=all.length-1;i>=0;i--){
    const s=all[i]; if(before&&s.date>=before) continue;
    const e=s.exercises.find(x=>x.name.toLowerCase()===n), ms=e?mainSets(e.sets):[];
    if(ms.length) return {w:Math.max(...ms.map(x=>x.w)),sets:ms,date:s.date};
  }
  return null;
}
function lastDone(dayId){const s=sorted().reverse().find(x=>x.dayId===dayId);return s?s.date:null}
function roundStepKg(kg,mode,name){const st=name?stepFor(name):stepSize(),b=name?rungNear(name,toDisp(kg)):0,v=(toDisp(kg)-b)/st;const n=mode==='down'?Math.floor(v+1e-9):mode==='up'?Math.ceil(v-1e-9):Math.round(v);return fromDisp(Math.max(0,b+n*st))}
/* today's target per exercise: double progression, computed on the phone */
/* ---- program: muscle-building blocks (offline coach brain) ---- */
function prog(){
  if(!S.program)S.program={mode:'block',len:5,failureFree:false,anchor:weekStart(todayISO())};
  const p=S.program; if(p.mode==='phased'){p.mode='block';p.len=5} if(!p.len)p.len=5; if(!p.anchor)p.anchor=weekStart(todayISO()); if(!p.priority)p.priority=[];
  return p;
}
function blockRir(wk,L){return Math.round(3-((wk-1)/Math.max(1,L-1))*2.5)}
function phaseNow(date){
  const p=prog(); date=date||todayISO();
  if(p.mode==='steady') return {key:'steady',label:'Steady',wk:null,len:null,rir:2};
  const L=clamp(p.len|0,3,8), cyc=L+1, raw=Math.floor(diffDays(p.anchor,weekStart(date))/7), w=((raw%cyc)+cyc)%cyc;
  if(w===L) return {key:'deload',label:'Lighter week',wk:1,len:1,rir:4};
  return {key:'block',label:`Week ${w+1} of ${L}`,wk:w+1,len:L,rir:blockRir(w+1,L)};
}
const effortText=ph=>ph.key==='deload'?'Lighter week: less weight, half the sets':ph.key==='steady'?'Stop each set when you could do 1 or 2 more reps':ph.rir>=2?`Stop each set when you could still do about ${ph.rir} more reps. Go one further on the last set`:'Stop when you could do just 1 more. On the last set, do as many as you can where it’s safe';
const phaseLine=ph=>ph.key==='block'?`${ph.label} · ${ph.rir>=3?'easy start':ph.rir===2?'getting harder':'hard week'}`:ph.label;
const FREE_LIFT=/\b(bench|squat|deadlift|overhead press|ohp|military|barbell|dumbbell|db|front squat|rdl|romanian|clean|snatch|good morning|hip thrust|lunge|press)/i;
const failureOK=name=>prog().failureFree||/machine|smith|cable|pulldown|pushdown|leg press|extension|curl|raise|fly|pec deck|crunch/i.test(name)||!FREE_LIFT.test(name);
function appRir(ph,j,n,name,base){const last=j===n-1;
  if(ph==='deload') return 4; if(ph==='steady') return last?1:2;
  const b=base==null?phaseNow().rir:base; return last?Math.max(failureOK(name)?0:1,b-1):b}
const rirText=v=>v==null?'':v===0?'all you can':`could do ${v} more`;
const FEEL_RIR={easy:3.5,good:2,hard:0.5};
/* weekly sets per muscle: start low, add when recovering, cut when not */
const VOL_START={Chest:10,Back:10,Shoulders:8,Biceps:8,Triceps:8,Legs:12,Core:6};
const VGROUPS=Object.keys(VOL_START);
function vol(){const p=prog();if(!p.vol)p.vol={...VOL_START};return p.vol}
const isPrio=m=>prog().priority.includes(m);
function volTarget(m){const v=vol()[m];if(v==null||v===0&&!weeklyPlanned(m))return null;const t=v+(isPrio(m)?3:0);return phaseNow().key==='deload'?Math.max(3,Math.round(t/2)):t}
function weeklyPlanned(m){const days=S.plan.filter(hasEx);if(!days.length)return 0;const per=S.profile.freq/days.length;return days.reduce((t,d)=>t+d.exercises.filter(e=>e.muscle===m).reduce((a,e)=>a+(+e.sets||0),0),0)*per}
function restHabit(name){const v=[];liftSessions(name).slice(-3).forEach(x=>x.sets.forEach(z=>{const t=z.sig&&z.sig.restTakenSec;if(t>20&&t<900)v.push(t)}));if(v.length<3)return null;v.sort((a,b)=>a-b);return v[Math.floor(v.length/2)]}
/* rest target per exercise type: small muscles and single-joint moves rest less, big leg lifts rest more.
   Your learned rest (the shortest rest where your reps still hold) picks the point inside the range. Raw rest taken is not used: it includes phone time. */
const ISO_RX=/raise|fly|flye|curl|extension|pushdown|push-down|kickback|shrug|calf|pec deck|face pull|crunch|plank|lateral/i;
function restRange(name,muscle){if(ISO_RX.test(name||'')||['Biceps','Triceps','Core'].includes(muscle))return [60,120];return muscle==='Legs'?[120,240]:[90,180]}
function restTarget(name,muscle){const [lo,hi]=restRange(name,muscle),l=restFor(name);return {min:lo,max:hi,best:l?clamp(l,lo,hi):Math.round((lo+hi)/2/15)*15}}
function habitsFor(name){const fa=fatigueFor(name),r=restHabit(name);return {usualSets:setsHabit(name)||null,usualRestSec:r?Math.round(r):null,repDropPerSet:fa?fa.avg:null}}
function setsHabit(name){const L=liftSessions(name).slice(-3).map(x=>x.sets.length).sort((a,b)=>a-b);return L.length>=2?L[Math.floor(L.length/2)]:0}
function setsFor(e){const t=volTarget(e.muscle),pl=weeklyPlanned(e.muscle);const base=!t||!pl?Math.max(1,e.sets):clamp(Math.round(e.sets*t/pl),Math.max(1,e.sets-(phaseNow().key==='deload'?2:1)),e.sets+1);
  /* you usually do more sets than planned: plan what you actually do (median of your last 3 times), at most 3 above the plan */
  return clamp(Math.max(base,setsHabit(e.name)),1,e.sets+3)}
/* why today has more or fewer sets than the plan, in words (empty when it's the same) */
function setsWhy(e,n){const d=n-e.sets;if(!d)return '';const k=Math.abs(d),t=`${k} set${k>1?'s':''}`,m=e.muscle.toLowerCase();
  if(phaseNow().key==='deload'&&d<0)return `${t} fewer than your plan. It’s your lighter week`;
  if(d>0)return setsHabit(e.name)>=n?`${n} sets, because that’s what you usually do`:`${t} more than your plan. Your ${m} ${/s$/.test(m)?'are':'is'} recovering well`;
  return `${t} fewer than your plan, so your ${m} can recover`}
/* you changed the plan yourself: the coach starts from exactly those sets again */
function planEdited(ms){const v=vol();(ms&&ms.length?ms:VGROUPS).forEach(m=>{if(VGROUPS.includes(m)){const n=Math.round(weeklyPlanned(m));if(n)v[m]=n}})}
/* more or fewer training days: the week's target grows with them, so each workout keeps the sets it had */
function freqTo(n){const p=S.profile;n=clamp(n,1,7);if(n===p.freq)return;const b=VGROUPS.map(weeklyPlanned),v=vol();p.freq=n;VGROUPS.forEach((m,i)=>{const a=weeklyPlanned(m);if(v[m]&&b[i]&&a)v[m]=Math.max(1,Math.round(v[m]*a/b[i]))})}
const doneThisWeek=m=>weekSessions(weekStart(todayISO())).reduce((t,s)=>t+s.exercises.filter(e=>e.muscle===m).reduce((a,e)=>a+e.sets.length,0),0);
function recov(){if(!S.recov)S.recov=[];return S.recov}
function volTick(){
  const p=prog(), ws=weekStart(todayISO()); vol();
  if(!p.volWeek){p.volWeek=ws;return}
  if(p.volWeek===ws) return;
  const prevWs=p.volWeek, wasDeload=phaseNow(prevWs).key==='deload', nowBlockStart=phaseNow().key==='block'&&phaseNow().wk===1;
  const list=weekSessions(prevWs), changes={};
  const rep=recov().filter(r=>r.date>=prevWs&&r.date<=addDays(prevWs,6)), joint=rep.some(r=>r.joint);
  VGROUPS.forEach(m=>{
    const from=p.vol[m], trained=list.some(s=>s.exercises.some(e=>e.muscle===m)); let to=from, why='';
    if(from===0&&!trained){p.vol[m]=0;return}
    if(wasDeload||nowBlockStart){to=Math.max(VOL_START[m],Math.round(from*0.8));why='New block: back to a fresh starting point'}
    else if(!trained){why='Not trained last week'}
    else{
      const sore=rep.filter(r=>r.m===m).map(r=>r.sore), pumps=list.map(s=>s.pump&&s.pump[m]).filter(Boolean).map(v=>({low:0,good:1,great:2})[v]);
      const pump=pumps.length?pumps.reduce((a,b)=>a+b,0)/pumps.length:null;
      const slipping=[...new Set(list.flatMap(s=>s.exercises.filter(e=>e.muscle===m).map(e=>e.name)))].some(n=>liftStatus(n).key==='dropping');
      if(sore.includes('sore')||slipping){to=from-2;why=slipping?'Lifts slipped, so a little less':'Still sore when you trained it again'}
      else if(joint){why='Joint pain reported, holding steady'}
      else if(!sore.includes('abit')&&(pump==null||pump<=1)){to=from+2;why='Recovering well, room to grow'}
      else if(pump!=null&&pump>1.5){to=from+1;why='Great pump, small step up'}
      else why='Recovering just in time, holding';
    }
    to=clamp(to,4,22); if(to!==from||why) changes[m]={from,to,why}; p.vol[m]=to;
  });
  p.volLog={week:ws,changes}; p.volWeek=ws;
}
/* today's target per exercise: double progression, shaped by the block week */
/* the numbers behind a target, written out so they can be checked later (synced to Google Sheets) */
function targetFor(pe){const tg=targetCore(pe);try{tg.calc=calcFor(pe,tg)}catch(e){}return tg}
function calcFor(pe,tg){
  const name=pe.name, L=liftSessions(name), last=L.at(-1), lo=pe.reps, hi=pe.repsHi||pe.reps, u=U(), ph=phaseNow(), st=liftStatus(name);
  const src=hasInc(name)?'you set it':learnedStep(name)?'learned from your logs':'default';
  const need=last&&last.w>0?jumpNeed(name,r1(toDisp(last.w)),lo,hi):null;
  return {last:last?`${last.sets.map(x=>`${fmtW(x.w)}×${x.r}`).join(', ')} (${fmtD(last.date)})`:'none yet',
    range:`${lo}–${hi} reps`, step:`${stepFor(name)} ${u} (${src})`, needBeforeJump:need, status:st.label,
    phase:ph.key==='block'?`${ph.label}, aim ${ph.rir} reps left`:ph.label, sessions:L.length,
    rule:tg.kind==='new'?'No history: find a working weight':tg.kind==='up'?'Hit the target reps: add one step':tg.kind==='down'?'Lighter: lighter week or a dip':need&&need>hi?`Big jump: build reps to ${need} before ${realStep(name,r1(toDisp(last.w)),1)} ${u}`:'Same weight, add a rep'};
}
function lastTarget(name){const n=name.toLowerCase();for(const s of sorted().reverse()){const e=s.exercises.find(x=>x.name.toLowerCase()===n);if(e)return e.target||null}return null}
function targetCore(pe){
  const name=pe.name, lo=pe.reps, hi=Math.max(pe.repsHi||pe.reps,lo), reps=lo===hi?`${lo}`:`${lo}–${hi}`, nw=S.nextW&&S.nextW[name.toLowerCase()], phx=phaseNow(), ph=phx.key;
  if(nw!=null) return {w:nw,r:lo,lo,hi,kind:'coach',why:'Coach suggestion you applied'};
  const L=liftSessions(name);
  const tm=isTime(name),bod=isBody(name);
  if(!L.length){const w0=tm||bod?0:startKg(name);
    return {w:w0,r:lo,lo,hi,kind:'new',why:tm?`Hold it for ${reps} seconds with good form`:bod?`Your own body weight. Aim for ${reps} clean reps`:w0?`A light start for your size${perHand(name)?', one in each hand':/bench|squat|deadlift|overhead press/i.test(name)&&Math.abs(w0-20)<.01?', just the empty bar':''}. If it feels easy, tap Easy after the set and the next one goes up`:`First time: pick a weight you can lift for ${reps} reps`}}
  if(tm){const g=L.at(-1).sets.filter(x=>x.r>0),mn=Math.min(...g.map(x=>x.r)),r=ph==='deload'?lo:Math.max(lo,Math.min(mn+5,Math.max(hi,mn)));return {w:L.at(-1).w,r,lo,hi:Math.max(hi,r),kind:'hold',why:ph==='deload'?`Lighter week: ${r} seconds is enough`:r>mn?`Hold for ${r} seconds, ${r-mn} more than last time`:`Hold for ${r} seconds again. That’s the top of your range`}}
  const last=L.at(-1), st=liftStatus(name), stp=stepFor(name), u=U();
  if(ph==='deload'){const w=lighterKg(name,last.w,0.1);return w<last.w-1e-9?{w,r:lo,lo,hi,kind:'down',why:'Lighter week: about 10% less weight so you recover and grow'}:{w:last.w,r:lo,lo,hi,kind:'hold',why:`Lighter week: one step on this machine (${stp} ${u}) is too big a drop, so same weight and stop at ${lo} reps`}}
  if(st.key==='dropping'){const w=lighterKg(name,last.w,0.1);return w<last.w-1e-9?{w,r:lo,lo,hi,kind:'down',why:'About 10% lighter: your last sessions dipped, so rebuild from here'}:{w:last.w,r:lo,lo,hi,kind:'hold',why:`Your last sessions dipped. Same weight, aim for ${lo} clean reps`}}
  if(st.key==='stalled'&&L.length>=4&&!/^Stuck/.test((lastTarget(name)||{}).why||'')){const w=lighterKg(name,last.w,0.05);if(w<last.w-1e-9)return {w,r:hi,lo,hi,kind:'down',why:`Stuck for 3 sessions: about 5% lighter, go for ${hi} reps to restart progress`}}
  if(last.w===0){const r=Math.max(lo,Math.min(...last.sets.map(x=>x.r))+1);return {w:0,r,lo,hi,kind:'hold',why:`No added weight: aim for ${r} reps, one more than last time`}}
  const hard=last.sets.some(x=>x.f==='hard'), early=ph==='block'&&phx.wk===1, late=ph==='block'&&phx.rir<=1;
  const atTop=last.sets.filter(x=>x.w>=last.w-1e-9), minR=Math.min(...atTop.map(x=>x.r)), curD=r1(toDisp(last.w)), need=jumpNeed(name,curD,lo,hi), nwD=realStep(name,curD,1), dW=r1(nwD-curD), pct=Math.round(dW/curD*100);
  if(minR>=need){
    if(early&&hard) return {w:last.w,r:Math.min(need,hi),lo,hi,kind:'hold',why:'First week of the block: it felt hard, so hold this weight'};
    const nr=clamp(expectReps(name,curD,minR,nwD,hard),Math.max(1,lo-2),hi);
    return {w:fromDisp(nwD),r:nr,lo,hi,kind:'up',why:pct>15?`+${dW} ${u}, the next step here. It’s a big one, so expect about ${nr} reps and build back up`:`+${dW} ${u}: you hit ${minR} reps on every set last time`};
  }
  const climb=minR+1>=lo?clamp(minR+1,lo,need):Math.max(1,minR+1), r=late?Math.min(need,Math.max(hi,climb)):climb;
  const big=need>hi&&r>hi;
  return {w:last.w,r,lo,hi,kind:'hold',why:big?(r>=need?`Same weight, aim for ${r} reps on every set. Hit that and next time it’s +${dW} ${u}`:`Same weight, aim for ${r} reps. The next step is +${dW} ${u} (${pct}% heavier), so build to ${need} reps first`):late?`Hard week: same weight, go for ${r} reps`:`Same weight, aim for ${r} reps (last time ${last.sets.map(x=>x.r).join(', ')})`};
}
function buildDraft(dayId){
  const d=S.plan.find(x=>x.id===dayId); if(!d) return null;
  volTick();
  const phx=phaseNow(), ph=phx.key, pr=prog().priority;
  const exs=d.exercises.map((e,i)=>({e,i})).sort((a,b)=>(pr.includes(b.e.muscle)?1:0)-(pr.includes(a.e.muscle)?1:0)||a.i-b.i).map(x=>x.e);
  return {date:todayISO(),dayId,dayName:d.name,started:null,lastAt:null,ready:null,phase:ph,rirBase:phx.rir,pump:{},
    exercises:exs.map(e=>{const tg=targetFor(e), n=setsFor(e);
      const rh=restHabit(e.name),lr=restFor(e.name)||(rh?clamp(Math.round(rh/15)*15,60,240):null);
      return {id:uid(),name:e.name,muscle:e.muscle,machine:curMach(e.name),rest:lr||e.rest||S.settings.rest,restLearned:!!lr,tg,skipped:false,setsWhy:setsWhy(e,n)||undefined,
        sets:Array.from({length:n},(_,j)=>({w:tg.w,r:tg.r,rir:appRir(ph,j,n,e.name,phx.rir),done:false}))}})};
}
/* ---- food for growth ---- */
const nutriOn=()=>S.settings.nutri!==false;
function nutri(){const b=bodyTrend();if(!b)return null;const kg=b.avg7, gl=(S.profile.train||{}).goal, cut=gl==='cut', rc=gl==='recomp';
  const p=Math.round(kg*1.8),pLo=Math.round(kg*1.6),pHi=Math.round(kg*2.2), pct=b.perWeek==null?null:b.perWeek/kg*100;
  let status=null,msg;
  if(pct==null) msg='Weigh in a few times a week and your pace shows here.';
  else if(rc){status=pct>0.25?'up':pct<-0.75?'fast':'ok';msg={ok:'Weight steady or slowly dropping while you train hard: that’s how belly fat goes and muscle shows. Keep protein high.',up:'Your weight is climbing. Drop one snack a day to keep losing belly fat.',fast:'Dropping fast. Eat a little more so you keep building muscle.'}[status]}
  else if(cut){status=pct>0.1?'up':pct<-1?'fast':'ok';msg={ok:'Losing at a pace that keeps your muscle.',up:'Your weight is going up. Eat a little less to lose fat.',fast:'Losing fast. Eat a little more so you keep your muscle.'}[status]}
  else{status=pct<-0.05?'losing':pct<0.2?'slow':pct>0.6?'fast':'ok';msg={losing:'You’re losing weight. To build muscle, eat a little more, like one extra snack a day.',slow:'Gaining very slowly. A small extra snack a day helps you grow.',ok:'Gaining at a good pace for muscle.',fast:'Gaining fast, likely some extra fat. Eat a little less.'}[status]}
  return {kg,p,pLo,pHi,pct,status,msg,cut,rc,gLo:kg*0.0025,gHi:kg*0.005}}
/* one protein target in the whole app: the one in Food */
const protGoal=()=>{const p=+foodS().goals.p;return p>0?p:null};
function nutriCtx(){if(!nutriOn())return null;const n=nutri();if(!n)return null;return {proteinGramsPerDay:protGoal()||n.p,weeklyWeightChangePct:n.pct==null?null:Math.round(n.pct*100)/100,status:n.status,proteinHitToday:!!(S.nutri&&S.nutri[todayISO()])||protToday()>=(protGoal()||n.p)}}
function nutriCard(){if(!nutriOn())return '';const n=nutri();if(!n)return '';const goal=protGoal()||n.p,had=protToday(),hit=had>=goal;
  return `<section class="card"><div class="card-top"><h3>Protein today</h3><span class="sm muted">${n.cut?'Losing fat':n.rc?'Lean and fit':'Building muscle'}</span></div>
   <div class="big"><span class="v">${fnum(had)}</span><span class="u">of ${fnum(goal)} g</span></div><span class="wk-bar" style="display:block"><i style="width:${Math.min(100,Math.round(had/goal*100))}%"></i></span><div class="sm muted">${hit?'Goal reached. ':''}${n.pLo}–${n.pHi} g a day is right for your weight</div>
   ${S.goal?'':`<p class="coach-sum" style="font-size:14px">${esc(n.msg)}</p>`}
   ${S.goal||n.cut||n.rc?'':`<div class="faint" style="font-size:13px;margin-top:-4px">A good pace is about ${fmtW(n.gLo)}–${fmtW(n.gHi)} ${U()} a week.</div>`}
   <button class="btn btn-ghost btn-block tap" data-a="nav" data-v="food">${I('food',18)} Log food</button></section>`}
/* ---- weekly sets, check-ins, pump ---- */

/* your answers before a workout: kept until it starts, even if you close the panel */
function chk(){const k=todayISO()+(S.active?S.active.dayId:'');if(!ui.chk||ui.chk.k!==k)ui.chk={k,sleep:'ok',energy:'ok',joint:'no',sore:{}};return ui.chk}
const todayMuscles=a=>[...new Set(a.exercises.filter(e=>!e.skipped).map(e=>e.muscle))];
const soreList=a=>todayMuscles(a).filter(m=>{const d=daysSince(m);return d!=null&&d<=6});
/* readiness 0-100 from sleep, energy, soreness, joints and your last workout */
function readiness(c,a){let s=70;const why=[];
  if(c.sleep==='bad'){s-=20;why.push('poor sleep')}else if(c.sleep==='good')s+=10;
  if(c.energy==='low'){s-=20;why.push('low energy')}else if(c.energy==='high')s+=10;
  if(a)soreList(a).forEach(m=>{const v=c.sore[m];if(v==='sore'){s-=10;why.push(m+' very sore')}else if(v==='abit')s-=4});
  if(c.joint==='yes'){s-=10;why.push('joint pain')}
  const last=sorted().at(-1); if(last){if(diffDays(last.date,todayISO())===0){s-=5;why.push('already trained today')}
    const st=last.exercises.flatMap(e=>e.sets).map(x=>x.st).filter(v=>v!=null); if(st.length&&st.reduce((x,y)=>x+y,0)/st.length>75){s-=8;why.push('last workout was very hard')}}
  return {score:clamp(s,0,100),why}}
const chkReady=(c,a)=>{const r=readiness(c,a||S.active).score;return r<55?'tired':r>=85?'fresh':'normal'};
/* does "a bit sore" take a set off this muscle? only when it was trained today or yesterday (same rule as applyChecks) */
const abitCuts=(m,a)=>{const d=daysSince(m);return d!=null&&d<=1&&a.exercises.some(e=>e.muscle===m&&!e.skipped&&e.sets.length>2)};
function chkSummary(c,a){const r=chkReady(c,a),rd=readiness(c,a),sl=soreList(a),is=v=>sl.filter(m=>c.sore[m]===v),abit=is('abit'),cut=[...is('sore'),...abit.filter(m=>abitCuts(m,a))],keep=abit.filter(m=>!abitCuts(m,a)),and=L=>L.join(' and ').toLowerCase(),up=s=>s[0].toUpperCase()+s.slice(1);
  const out=[];
  if(r==='tired')out.push(`Taking it easier${rd.why.length?` (${rd.why.join(', ')})`:''}: 5% lighter, fewer sets on the small exercises.`);
  else if(r==='fresh')out.push('Feeling great: going for the top of your rep ranges.');
  else if(!cut.length&&!keep.length&&c.joint!=='yes')out.push('Normal day: training as planned.');
  if(cut.length)out.push(`One less set on each ${and(cut)} exercise.`);
  if(keep.length)out.push(`${up(and(keep))} a bit sore: same sets, just warm up well.`);
  if(c.joint==='yes')out.push('No all-out sets today.');
  return out.join(' ')}
function applyChecks(c){
  const a=S.active, ms=todayMuscles(a), sl=soreList(a), base={date:todayISO(),sleep:c.sleep,energy:c.energy,joint:c.joint==='yes'};
  const r=recov(); (ms.length?ms:[null]).forEach(m=>r.push({...base,m,sore:m&&sl.includes(m)?c.sore[m]||'fresh':'fresh'})); if(r.length>80)r.splice(0,r.length-80);
  a.check={sleep:c.sleep,energy:c.energy,joint:c.joint==='yes',sore:{...c.sore}}; a.readyScore=readiness(c,a).score;
  a.exercises.forEach(e=>{if(e.skipped||e.sets.some(x=>x.done))return;
    if(c.sore[e.muscle]==='sore'&&sl.includes(e.muscle)&&e.sets.length>1){e.sets.pop();const n=e.sets.length;e.sets.forEach((x,j)=>x.rir=appRir(a.phase,j,n,e.name,a.rirBase))}
    else if(c.sore[e.muscle]==='abit'&&daysSince(e.muscle)!=null&&daysSince(e.muscle)<=1&&e.sets.length>2){e.sets.pop();const n=e.sets.length;e.sets.forEach((x,j)=>x.rir=appRir(a.phase,j,n,e.name,a.rirBase))}
    if(c.joint==='yes')e.sets.forEach(x=>{if(x.rir===0)x.rir=1})});
  ui.chk=null; return chkReady(c,a);
}
function pumpBar(a){
  const m=pumpAsk(a);
  if(!m) return '';
  return `<div class="feelbar"><div class="sm fb-l"><b>${esc(m)} done. ${pumpQ(m)}</b></div>
    <div class="feel3">${PUMP_L.map(([v,l])=>`<button class="tap" data-a="pump" data-m="${m}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
}
const PUMP_L=[['low','Not much'],['good','Yes'],['great','A lot']];
const pumpQ=m=>`Did you feel your ${m.toLowerCase()} working?`;
function pumpAsk(a,only){
  if(!a.started||ui.finish)return ''; if(!a.pump)a.pump={};
  if(ui.feel){const e=a.exercises.find(x=>x.id===ui.feel.eid);if(e&&e.sets.every(x=>x.done))return ''}
  return todayMuscles(a).find(m=>(!only||m===only)&&a.pump[m]==null&&a.exercises.filter(e=>!e.skipped&&e.muscle===m).every(e=>e.sets.length&&e.sets.every(x=>x.done)))||'';
}
function tiredNote(ph){if(ph.key!=='block'||ph.wk<3)return '';const n=mainLifts().filter(x=>liftStatus(x).key==='dropping').length;if(n<2)return '';
  return `<div class="phase-box"><b>Your body may need a break</b><span class="sm muted">${n} main lifts are slipping. A lighter week now usually brings them back stronger.</span><button class="btn btn-ghost btn-sm tap" style="align-self:flex-start;margin-top:6px" data-a="progEasy">Start a lighter week</button></div>`}
/* ---- swap an exercise ---- */

const EQUIP2={home:['dumbbell','bodyweight','band','kettlebell'],body:['bodyweight'],machines:['machine','cable','dumbbell','bodyweight','ezbar','barbell'],gym:null};

/* what kind of movement it is, so a press is swapped for a press and a row for a row */
const MOVES=[['fly',/fly|flye|pec deck|crossover/i],['vpress',/shoulder press|overhead press|military|ohp|arnold|pike push/i],['tri',/tricep|push-?down|skull|kickback|french press|close.?grip|\bdips?\b/i],['hpress',/bench press|chest press|push-?\s?up|floor press|(incline|decline|flat).*(press|bench)|bench/i],
 ['rear',/rear delt|reverse (fly|pec)|face pull/i],['lat',/lateral|side raise/i],['front',/front raise/i],['shrug',/shrug/i],['vpull',/pull-?\s?down|pull-?\s?up|chin-?\s?up|pullover/i],['row',/\brows?\b/i],['legcurl',/(leg|hamstring|nordic).*curl/i],['curl',/curl/i],
 ['legext',/leg extension/i],['hinge',/deadlift|rdl|good morning|hip thrust|glute bridge|back extension|hyperext/i],['calf',/calf/i],['squat',/squat|leg press|lunge|step-?\s?up|hack/i],['core',/crunch|plank|sit-?\s?up|leg raise|knee raise|twist|hollow|bug|ab /i]];
const moveOf=n=>{const m=MOVES.find(([,re])=>re.test(n||''));return m?m[0]:''};
function swapOptions(e){
  const own=[...new Set([...S.plan.flatMap(d=>d.exercises.filter(x=>x.muscle===e.muscle).map(x=>x.name)),...exerciseNames().filter(n=>{const ss=liftSessions(n);return ss.length&&sorted().some(s=>s.exercises.some(x=>x.name===n&&x.muscle===e.muscle))})])].filter(n=>mkey(n)!==mkey(e.name)&&!S.active.exercises.some(x=>mkey(x.name)===mkey(n))).slice(0,4);
  let lib=[];
  if(LIB){const eq=EQUIP2[(S.profile.train||{}).where||'gym'], Q=xparse(e.name), seen=new Set([Q.str,...own.map(n=>xparse(n).str)]);
    lib=LIB.list.filter(r=>!r.hide&&r.mus===e.muscle&&(!r.cat||/strength|powerlifting/.test(r.cat))&&!/expert|advanced/.test(r.lvl)&&(!eq||eq.includes(r.eqc))&&r.imgs.length)
      .map(r=>({r,sc:Math.max(0,xscore(Q,r))*.5+(['barbell','dumbbell','machine','cable'].includes(r.eqc)?.35:0)+(r.lvl==='beginner'?.1:0)+(r.src==='r'?.1:0)-r.name.length/400}))
      .sort((a,b)=>b.sc-a.sc).filter(o=>{if(seen.has(o.r.tk.str))return false;seen.add(o.r.tk.str);return true}).slice(0,120);
    /* same movement first (a press for a press, a row for a row), then anything working the same main muscle */
    const mv=moveOf(e.name),mp=exMus(e.name,e.muscle).p,pop=(a,b)=>(b.r.pop||0)-(a.r.pop||0);
    const same=mv?lib.filter(o=>moveOf(o.r.name)===mv).sort(pop):[],near=lib.filter(o=>!same.includes(o)&&exMus(o.r.name,o.r.mus).p.some(x=>mp.includes(x)));
    lib=[...same.slice(0,8),...near.slice(0,Math.max(3,10-same.length))].map(o=>o.r.name)}
  /* your own exercises: the same movement leads there too */
  const mo=moveOf(e.name);own.sort((a,b)=>(moveOf(b)===mo?1:0)-(moveOf(a)===mo?1:0));
  return {own,lib};
}
function doSwap(inPlan){
  const a=S.active, e=a&&a.exercises[ui.swapI], n=ui.swapSel; if(!e||!n||e.sets.some(x=>x.done)) return;
  const pe=planEx(e.name)||{reps:e.tg?e.tg.lo:10,repsHi:e.tg?e.tg.hi:12,sets:e.sets.length,muscle:e.muscle}, old=e.name;
  if(inPlan){const d=S.plan.find(x=>x.id===a.dayId),x=d&&d.exercises.find(x=>mkey(x.name)===mkey(old));if(x)x.name=n}
  const tg=targetFor({...pe,name:n}); e.name=n; e.tg=tg; delete e.sug; delete e.tgApp;
  e.sets.forEach(x=>{x.w=tg.w;x.r=tg.r;delete x.r0;delete x.r0src;delete x.edited;x.rir=x.rir===0&&!failureOK(n)?1:x.rir});
  ui.openEx=e.id; closeSheet(); render(); ensureMatches([n]); buzz([10,30,10]);
  toast(inPlan?`${n} is now in your plan`:`Swapped for today: ${n}`);
}
/* reps over the goal needed before going up: fewer if you usually go heavier than suggested, more if you usually go lighter */
function upNeed(name,base){const t=traineeFor(name);return t&&t.heavier?Math.max(1,base-1):t&&t.lighter?base+1:base}
/* live adjustment (app rules): compares reps and feel with the set's goal */
function adjustNext(e,j){
  const s=e.sets[j], tg=e.tg, nx=e.sets.findIndex((x,k)=>k>j&&!x.done&&!x.drop);
  if(!tg||nx<0||!s||!s.done||tg.kind==='new'&&s.w===0&&!isTime(e.name)){delete e.sug;return}
  if(isTime(e.name)){const g=e.sets[nx].r,r=s.feel==='easy'?Math.max(g,s.r+10):s.feel==='hard'&&s.r<=g?Math.max(10,s.r-5):g;if(r!==g)e.sug={w:s.w,r,dir:r>g?'up':'down',from:j,why:r>g?'Easy, so hold the next one a little longer':'That was hard. A little shorter is fine',src:'app',reps:true};else delete e.sug;return}
  if(s.pain){const lw=realStep(e.name,r1(toDisp(s.w)),-1);e.sug={w:fromDisp(lw),r:s.r0src==='ai'?(e.tgApp||tg).r:(s.r0||tg.r),dir:'down',from:j,why:lw>0?'Pain on that set: one step lighter. Stop this exercise if it still hurts':'Pain on that set: stop this exercise if it still hurts',src:'app',code:'pain'};return}
  const rd=S.active&&S.active.ready||'normal', ph=S.active&&S.active.phase||'block', late=S.active&&S.active.rirBase!=null&&S.active.rirBase<=1, st=stepFor(e.name), cur=r1(toDisp(s.w)), own=e.tgApp||tg, goal=s.r0src==='ai'?own.r:(s.r0||own.r); /* the app judges against its OWN target, never the AI's, so the two coaches stay independent */
  const lo=tg.lo||goal, hi=Math.max(tg.hi||goal,lo), floor=Math.max(1,lo-2), want=s.rir==null?2:s.rir, felt=s.feel?FEEL_RIR[s.feel]-want:null, k=s.strain, rs=s.read||{}, easy=s.feel==='easy';
  const rng=lo===hi?`${lo}`:`${lo}–${hi}`, call=(wD,r,dir,code,why,x)=>{e.sug={w:Math.abs(wD-cur)<0.01?s.w:fromDisp(wD),r,dir,from:j,code,why,src:'app',reps:true,...(x||{})}};
  const heavier=e.sets.slice(0,j).some(x=>x.done&&!x.drop&&x.w<s.w-0.01);
  let dir=null, code='', why='';
  if(k!=null&&k>=80&&s.r<=goal&&s.r<=hi){dir='down';code='struggling';why=`That looked like a real struggle (${s.r} reps)`}
  else if(s.r<lo||(felt!=null&&felt<=-1.5&&s.r<lo+1)){
    /* you went up today: a couple of reps under the range is what a heavier weight costs */
    if(heavier&&s.r>=floor&&s.feel!=='hard'){call(cur,s.r,'same','heavier_today','Heavier than before today, so a few less reps is fine');return}
    dir='down';code=s.feel==='hard'?'felt_hard':'reps_below_range';why=`You got ${s.r} reps, below your ${rng} range`}
  if(dir==='down'){
    if(cur===0){delete e.sug;return}
    if(rs.shortRest&&e.sets.slice(0,j).some(x=>x.done)){call(cur,goal,'same','short_rest','Reps dropped after a short rest: take the full rest, same weight');return}
    const nw=realStep(e.name,cur,-1), big=(cur-nw)/cur>=0.25;
    /* small weights: one step down can be a third of the load, so keep the weight and expect the reps you really get */
    if(!(nw>0)||big&&code!=='struggling'){call(cur,s.r,'same','reps_below_range',`${why}. One step lighter would be a big drop, so stay here and build up`);return}
    call(nw,clamp(expectReps(e.name,cur,s.r,nw),floor,hi),'down',code,why);return}
  const up=cur>0&&ph!=='deload'&&rd!=='tired'?earnedStep(e,j):null;
  if(up&&up.now){e.offer={from:j,w:s.w};call(up.w,up.r,'up','earned_step',`${s.r} reps after another good set, with room left`);return}
  const above=ph!=='deload'&&s.feel!=='hard'&&(rd!=='tired'||s.r-goal>=4)&&s.r>=goal&&(rd!=='tired'&&(k!=null&&k<=25||easy)||s.r-goal>=upNeed(e.name,rd==='fresh'||late?1:2)||(felt!=null&&felt>=1.5));
  const passed=e.offer&&e.offer.from<j&&Math.abs(e.offer.w-s.w)<0.01; /* you saw the step up and stayed: don't ask again at this weight */
  if(above&&!rs.longRest&&!passed){
    if(cur===0){call(0,Math.min(s.r+(easy?2:0),hi+5),'same','reps_above_range',`${s.r} reps, so go for a little more`);return}
    let nw=realStep(e.name,cur,1);
    /* first time on this exercise: jump straight to a weight that fits the rep range, not one small step at a time */
    if(tg.kind==='new'&&easy){const can=w=>repsAt(cur,s.r+FEEL_RIR.easy,w);for(let q=stepFrom(e.name,nw,1);q<=cur*1.5+1e-6&&can(q)>=hi+want-1;q=stepFrom(e.name,q,1))nw=q;
      call(nw,clamp(expectReps(e.name,cur,s.r+2,nw),lo,hi),'up','first_time','Light for a first try: this should suit you better');return}
    const r=expectReps(e.name,cur,s.r+(easy?1:0),nw), pct=(nw-cur)/cur;
    /* a small step after one good set. A big one (over 15%) has to be earned with two, or felt easy */
    if(nw>cur&&r>=floor&&(pct<=0.15||easy&&pct<=0.4&&s.r>=Math.max(lo,goodTop(hi)))){e.offer={from:j,w:s.w};call(nw,clamp(r,floor,hi),'up',easy?'felt_easy':'reps_above_range',easy?'That felt easy':`You beat the target by ${s.r-goal} reps`);return}}
  /* one good set at the top: say what the next one earns */
  if(up){call(cur,s.r,'same','on_track',`${s.r} reps: one more like that earns ${up.w} ${U()}`,{earn:fromDisp(up.w)});return}
  const fa=fatigueFor(e.name);
  if(fa&&fa.n>=5&&fa.avg>=2&&s.r-fa.avg<lo-1&&cur>0){const nw=realStep(e.name,cur,-1);if(nw>0&&(cur-nw)/cur<0.25){call(nw,clamp(expectReps(e.name,cur,s.r,nw),floor,hi),'down','big_rep_drop',`Your reps usually drop about ${fa.avg} per set here, so one step lighter`);return}}
  const nxt=e.sets[nx];
  /* same weight again: expect the reps you just did. A set you've already changed yourself is left alone */
  if(!nxt.edited&&(Math.abs(nxt.w-s.w)>0.01||nxt.r!==s.r)){call(cur,s.r,'same','on_track',s.r<goal?`${s.r} reps is inside your ${rng} range: same weight`:'Same weight, and the reps you just did');return}
  delete e.sug;
}
function commit(a){
  const tgt=t=>t&&{w:t.w,r:t.r,kind:t.kind,why:t.why,calc:t.calc};
  const exs=a.exercises.filter(e=>!e.skipped).map(e=>{const o={name:e.name,muscle:e.muscle,sets:e.sets.filter(s=>s.done).map(s=>{const o={w:s.w,r:s.r};if(s.feel)o.f=s.feel;if(s.rir!=null)o.t=s.rir;if(s.r0)o.tr=s.r0;if(s.strain!=null)o.st=s.strain;if(s.bonus)o.x=1;if(s.drop)o.d=1;if(s.say)o.c=s.say;if(s.read&&s.read.text!=='Normal set')o.rd=s.read.text;if(s.why)o.y=s.why;if(s.pain)o.p=1;if(s.sig)o.sig=s.sig;return o})};
    if(e.tg)o.target=tgt(e.tg); if(e.tgApp)o.appTarget=tgt(e.tgApp); o.step=stepFor(e.name); if(e.late)o.late=1; if(e.machine)o.machine=e.machine; return o}).filter(e=>e.sets.length);
  if(!exs.length) return null;
  const now=Date.now(), last=a.lastAt||a.started||now;
  /* if Save was tapped long after the last set, end the workout a few minutes after that set */
  /* time actually training: long pauses (app left open, a set ticked hours early) don't count */
  const ticks=a.exercises.filter(e=>!e.skipped).flatMap(e=>e.sets.filter(x=>x.done).map(x=>x.doneAt)).filter(Boolean).sort((x,y)=>x-y);let act=ticks.length?2*60000:0;for(let i=1;i<ticks.length;i++){const g=ticks[i]-ticks[i-1];act+=g>45*60000?3*60000:g}
  const endT=a.date===todayISO()?Math.min(now,last+8*60000):last,start0=a.started||now,start=ticks.length>1&&endT-start0>act+15*60000?Math.max(start0,endT-act-5*60000):start0;
  const s={id:a.sid||uid(),date:a.date,dayId:a.dayId,dayName:a.dayName,start,end:a.date===todayISO()?Math.min(now,last+8*60000):last,exercises:exs};if(a.pump&&Object.keys(a.pump).length)s.pump={...a.pump};if(a.check)s.check=a.check;
  if(a.ready)s.ready=a.ready; if(a.readyScore!=null)s.readyScore=a.readyScore; s.coachMode=coachMode(); s.build=myBuild()||''; if(a.phase)s.phase=a.phase; if(a.say)s.coachSaid=a.say;
  const sk=a.exercises.filter(e=>e.skipped).map(e=>e.name); if(sk.length)s.skipped=sk;const ms=a.exercises.filter(e=>!e.skipped&&!e.sets.some(x=>x.done)).map(e=>e.name);if(ms.length)s.missed=ms;
  decClose(a,s);
  const piece=S.sessions.find(x=>x.date===s.date&&x.dayId===s.dayId&&!x.demo&&s.start-(x.end||x.start)<3*36e5&&s.start>=x.start);
  if(piece){s.exercises.forEach(e=>{const t=piece.exercises.find(x=>x.name===e.name);if(t)t.sets.push(...e.sets);else piece.exercises.push(e)});
    piece.end=Math.max(piece.end||0,s.end);if(piece.missed){piece.missed=piece.missed.filter(n=>!piece.exercises.some(e=>e.name===n));if(!piece.missed.length)delete piece.missed}if(s.skipped)piece.skipped=[...new Set([...(piece.skipped||[]),...s.skipped])].filter(n=>!piece.exercises.some(e=>e.name===n));
    ev('workout-saved',`${piece.dayName}: added to the earlier part, now ${sessSets(piece)} sets, ${sessMins(piece)} min`);
    if(S.nextW) exs.forEach(e=>delete S.nextW[e.name.toLowerCase()]); return piece}
  S.sessions.push(s); ev('workout-saved',`${s.dayName}: ${sessSets(s)} sets, ${sessMins(s)} min`); if(S.nextW) exs.forEach(e=>delete S.nextW[e.name.toLowerCase()]); return s;
}
function fixOldTimes(){if(S.fixT1)return;S.fixT1=1;S.sessions.forEach(s=>{const n=sessSets(s),d=(s.end-s.start)/60000;if(d>150&&n&&d>n*9){s.end=s.start+Math.round(n*6+10)*60000;s.timeFixed=1}})}
function sync(){fixOldTimes();
  const t=todayISO();
  if(S.active&&S.active.date!==t){ if(S.active.started) commit(S.active); S.active=null; }
  /* a rest day stays a rest day until you choose to train anyway */
  if(restToday()){if(S.active&&!S.active.started&&!S.active.sid)S.active=null;return}
  if(!S.active&&S.plan.length&&!S.sessions.some(s=>s.date===t)) S.active=buildDraft(plannedDayId());
}
function refreshDraft(){
  if(S.active&&!S.active.started){const id=S.active.dayId;S.active=S.plan.some(d=>d.id===id)?buildDraft(id):null}
  sync();
}
function streaks(){
  const dates=[...new Set(S.sessions.map(s=>s.date))].sort();
  let best=0,run=0,prev=null;
  /* rest days don't break it: the allowed gap follows how often you train */
  const f=+(S.profile&&S.profile.freq)||3,gap=f>=5?2:f>=3?3:f===2?4:7;
  for(const d of dates){run=(prev&&diffDays(prev,d)<=gap)?run+1:1;best=Math.max(best,run);prev=d}
  if(DT.streak!=null)return {cur:DT.streak,best:Math.max(best,DT.streak),last:DT.streak?prev||todayISO():prev,gap};
  return {cur:prev&&diffDays(prev,todayISO())<=gap?run:0,best,last:prev,gap};
}
function prList(){
  const best={},out=[];
  for(const s of sorted()) for(const e of s.exercises){
    const k=e.name.toLowerCase(), top=Math.max(...e.sets.map(x=>x.w));
    if(best[k]!==undefined&&top>best[k]) out.push({name:e.name,w:top,prev:best[k],date:s.date});
    if(best[k]===undefined||top>best[k]) best[k]=top;
  }
  return out;
}
function exerciseNames(){
  const seen=new Set(),out=[];
  for(const s of sorted().reverse()) for(const e of s.exercises){const k=e.name.toLowerCase();if(!seen.has(k)){seen.add(k);out.push(e.name)}}
  for(const d of S.plan) for(const e of d.exercises){const k=e.name.toLowerCase();if(!seen.has(k)){seen.add(k);out.push(e.name)}}
  return out;
}
function series(name){
  const n=(name||'').toLowerCase(), out=[];
  for(const s of sorted()){const e=s.exercises.find(x=>x.name.toLowerCase()===n);if(!e||!e.sets.length)continue;
    const top=e.sets.reduce((a,b)=>b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a);out.push({y:top.w,r:top.r,date:s.date})}
  return out;
}
function planEx(name){const n=name.toLowerCase();for(const d of S.plan)for(const e of d.exercises)if(e.name.toLowerCase()===n)return e;return null}

