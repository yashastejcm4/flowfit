/* ---- set signals: rest taken, phone time, strain ---- */
function win(){const a=S.active;if(!a)return null;if(!a.win)a.win={from:a.started||Date.now(),off:0,taps:0,hiddenAt:null,plan:null};return a.win}
const estSetSec=r=>Math.round(r*3.5+5);
function recordSignals(e,j){
  const a=S.active,s=e.sets[j],w=win(),now=Date.now(); if(!w) return;
  if(w.hiddenAt){w.off+=now-w.hiddenAt;w.hiddenAt=null}
  const gap=(now-w.from)/1000, setSec=estSetSec(s.r), first=!a.exercises.some(x=>x.sets.some(y=>y.done&&y!==s&&y.sig));
  const restTaken=Math.max(0,Math.round(gap-setSec));
  s.sig={restPlannedSec:first||!w.plan?null:Math.round(w.plan/1000),restTakenSec:first?null:restTaken,offAppSec:Math.round(w.off/1000),inAppTaps:w.taps,
    restOverrunSec:first||!w.plan?null:Math.round(restTaken-w.plan/1000),userWeightChange:s.pw!=null?r1(toDisp(s.w)-toDisp(s.pw)):0,userRepChange:s.pr!=null?s.r-s.pr:0,
    estSetSec:setSec,minutesIntoWorkout:Math.round((now-(a.started||now))/60000),hour:new Date().getHours()};
  /* real set time: from when rest ended (or was skipped) to the tick */
  const ro=a.restOver, dur=ro&&now>ro?Math.round((now-ro)/1000):null;
  if(!first&&dur!=null&&dur<=300){s.sig.setSec=dur;s.sig.secPerRep=s.r>0?Math.round(dur/s.r*10)/10:null}
  s.sig.doneAt=hhmm(now); a.restOver=null;
  const lt=a.lastTickAt; a.lastTickAt=now;
  if(!first&&((lt&&now-lt<12000)||(s.sig.restTakenSec||0)>900)){s.sig.batch=lt&&now-lt<12000?'together':'late';['restTakenSec','restOverrunSec','setSec','secPerRep','offAppSec'].forEach(k=>delete s.sig[k])}
  a.win={from:now,off:0,taps:0,hiddenAt:document.visibilityState==='hidden'?now:null,plan:null};
  computeStrain(e,j);
}
function computeStrain(e,j){
  const s=e.sets[j]; if(!s||!s.done) return;
  const goal=s.r0||e.tg&&e.tg.r||s.r, best=liftSessions(e.name).reduce((m,x)=>Math.max(m,x.e),0), now=e1rm(s.w,s.r);
  const firstSame=e.sets.find(x=>x.done&&Math.abs(x.w-s.w)<0.01);
  let k=40;
  k+=(goal-s.r)*12;
  if(s.feel==='easy')k-=22; else if(s.feel==='hard')k+=25;
  const pct=best>0&&s.w>0?Math.round(now/best*100):null;
  if(pct!=null){if(pct<90)k+=(90-pct)*1.5;else if(pct>100)k+=Math.min(15,(pct-100)*2)}
  if(firstSame&&firstSame!==s&&firstSame.r>0){const drop=(firstSame.r-s.r)/firstSame.r*100;if(drop>0)k+=drop*0.6}
  const g=s.sig||{};
  if(g.restOverrunSec>45&&g.offAppSec<g.restOverrunSec*0.5)k+=10;
  if(g.userWeightChange<0)k+=10; else if(g.userWeightChange>0)k-=8;
  if(s.rir===0)k-=10;
  s.strain=clamp(Math.round(k),0,100); s.pctBest=pct;
  try{readSet(e,j)}catch(err){ev('js-error','readSet: '+err.message)}
}
/* ---- reading a set: what the numbers say about why it went the way it did ---- */
/* your normal rest across all exercises (median), so a long-for-you rest is judged against you, not the timer */
function usualRest(){const v=[];S.sessions.slice(-12).forEach(x=>x.exercises.forEach(e=>e.sets.forEach(z=>{const t=z.sig&&z.sig.restTakenSec;if(t!=null&&t>20&&t<=900)v.push(t)})));if(v.length<8)return null;v.sort((a,b)=>a-b);return v[Math.floor(v.length/2)]}
function paceFor(name,excl){const v=[];S.sessions.forEach(x=>x.exercises.forEach(e=>{if(e.name===name)e.sets.forEach(z=>{if(z.sig&&z.sig.secPerRep)v.push(z.sig.secPerRep)})}));
  const a=S.active;if(a)a.exercises.forEach(e=>{if(e.name===name)e.sets.forEach(z=>{if(z!==excl&&z.done&&z.sig&&z.sig.secPerRep)v.push(z.sig.secPerRep)})});
  if(v.length<3)return null;v.sort((x,y)=>x-y);return v[Math.floor(v.length/2)]}
function readSet(e,j){
  const s=e.sets[j]; if(!s||!s.done||s.drop)return; const g=s.sig||{}, tags=[], R={};
  const plan=g.restPlannedSec, took=g.restTakenSec, off=g.offAppSec||0, usual=usualRest();
  if(g.batch){R.batch=true;tags.push(g.batch==='together'?'Ticked together with other sets, so rest and timing were not used':'Ticked long after the set, so rest and timing were not used')}
  if(took!=null&&plan){
    if(took>Math.max(plan*1.5,usual?usual*1.5:0)&&took-plan>45){R.longRest=true;
      if(off>=took*0.6&&off>40){R.away=true;tags.push(`Rested ${took}s (planned ${plan}s), off the app for ${off}s: probably talking, on your phone or waiting for a machine`)}
      else if((g.inAppTaps||0)>=12){R.inApp=true;tags.push(`Rested ${took}s (planned ${plan}s) while using the app a lot`)}
      else tags.push(`Rested ${took}s (planned ${plan}s) with the app open: likely tired or waiting for a machine`)}
    else if(took<plan*0.6){R.shortRest=true;tags.push(`Rested only ${took}s of ${plan}s`)}}
  const pace=paceFor(e.name,s);
  if(g.secPerRep&&pace){const q=g.secPerRep/pace;R.pace=Math.round(q*100);
    if(q>1.35)tags.push(`Slower than usual: ${g.secPerRep}s per rep vs your ${pace}s (grinding, or a pause before starting)`);
    else if(q<0.7)tags.push(`Much faster than usual: ${g.secPerRep}s per rep vs your ${pace}s, keep control`)}
  const prev=e.sets.slice(0,j).filter(x=>x.done&&!x.drop&&Math.abs(x.w-s.w)<0.01).at(-1), drop=prev?prev.r-s.r:0; R.drop=drop;
  if(drop>=3)tags.push(`Lost ${drop} reps from the last set`);
  if(s.feel==='easy'&&(drop>=2||(R.pace||0)>130)){R.mismatch='harder than felt';tags.push(`You said Easy, but ${drop>=2?`reps fell by ${drop}`:'your pace slowed'}: it may be harder than it feels`)}
  if(s.feel==='hard'&&drop<=0&&(R.pace==null||R.pace<=110)&&s.r>=(s.r0||0)){R.mismatch='easier than felt';tags.push('You said Hard, but reps and pace held: you may have more in reserve')}
  if(s.pain){R.pain=true;tags.push('Pain on this set')}
  const cw=g.userWeightChange||0, cr=g.userRepChange||0;
  if(cw)tags.push(`You went ${cw<0?'lighter':'heavier'} than suggested by ${Math.abs(cw)} ${U()}`);else if(cr)tags.push(`You did ${cr<0?'fewer':'more'} reps than suggested (${cr>0?'+':''}${cr})`);
  R.text=tags.join('. ')||'Normal set'; s.read=R;
}
const WHY=[['heavy','Too heavy'],['light','Too light'],['taken','Machine taken'],['other','Other machine'],['pain','Pain'],['felt','Felt like it']], WHY_TXT=Object.fromEntries(WHY);

function setW(e,c,kg){if(!e.sets[c].edited&&e.sets[c].pw==null)e.sets[c].pw=e.sets[c].w;e.sets[c].w=kg;e.sets[c].edited=true;if(!e.sets[c].drop&&!e.sets[c].done)for(let j=c+1;j<e.sets.length;j++)if(!e.sets[j].done&&!e.sets[j].drop)e.sets[j].w=kg;render()}
function propR(e,c){if(e.sets[c].drop||e.sets[c].done)return;for(let j=c+1;j<e.sets.length;j++)if(!e.sets[j].done&&!e.sets[j].drop)e.sets[j].r=e.sets[c].r}
const change={
  msSet(d,el){const v=parseInt(el.value,10);if(v>0){if(d.k==='freq'){freqTo(v);refreshDraft()}else if(d.k==='rest')S.settings.rest=clamp(Math.round(v/5)*5,15,300);else if(d.k==='len'){prog().len=clamp(v,3,8);refreshDraft()}}render()},
  setW(d,el){const e=S.active.exercises[d.i],c=curIdx(e),v=parseFloat(el.value.replace(',','.'));if(!(v>=0)){el.value=toDisp(e.sets[c].w).toFixed(1);return}
    const was=e.sets[c].w,kg=fromDisp(v);if(kg>W_MAX){el.value=toDisp(was).toFixed(1);toast(`${v} ${U()} looks too heavy. Check the number`);buzz([10,40,10]);return}
    if(was>0&&kg>was*2.5&&kg-was>30)toast(`${fmtW(kg)} ${U()}? That’s a lot more than ${fmtW(was)}`,()=>{setW(e,c,was)});
    setW(e,c,fromDisp(v))},
  setR(d,el){const e=S.active.exercises[d.i],c=curIdx(e),v=parseInt(el.value,10);if(!(v>=1))el.value=e.sets[c].r;else{if(e.sets[c].pr==null&&!e.sets[c].done)e.sets[c].pr=e.sets[c].r;e.sets[c].r=clamp(v,1,isTime(e.name)?900:100);if(!e.sets[c].done)e.sets[c].edited=true;propR(e,c)}render()}
};

