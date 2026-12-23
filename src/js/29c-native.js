/* ---------- Android: live workout notification, widgets, workout-day reminder ---------- */
const NAT=()=>isNative()&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.FlowfitNative||null;
const LN=()=>isNative()&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.LocalNotifications||null;

/* what the notification and widgets show: the timer, the next set (and the ones after, so "Done set" can move on without the app) */
function natState(){
  const a=S.active,st=streaks().cur,started=!!(a&&a.started);
  const o={active:started,streak:st,accent:accNow()};
  if(a){const d=S.plan.find(x=>x.id===a.dayId),live=a.exercises.filter(e=>!e.skipped);
    o.today={name:a.dayName,day:S.plan.indexOf(d)+1,n:live.length,mins:d?dayMins(d):45}}
  else o.today={n:0,sub:S.plan.some(hasEx)?'Rest day':'Open Flowfit to set up your plan'};
  if(!started)return o;
  o.day=a.dayName;o.paused=!!a.pausedAt;o.started=a.pausedAt?Date.now()-wElapsed(a):a.started;o.restEnd=!a.pausedAt&&ui.restEnd>Date.now()?ui.restEnd:0;
  const plan=[];
  a.exercises.forEach(e=>{if(e.skipped)return;const real=e.sets.filter(x=>!x.drop).length;let n=0;
    e.sets.forEach((s,j)=>{if(!s.drop)n++;if(s.done)return;plan.push({eid:e.id,j,ex:e.name,set:s.drop?'Drop set':`Set ${n} of ${real}`,wv:r1(toDisp(s.w)),unit:U(),step:stepFor(e.name),drop:!!s.drop,r:s.r,rest:e.rest||S.settings.rest})})});
  /* the exercise you're on comes first */
  const f=typeof focusId==='function'&&focusId(),ord=f?[...plan.filter(p=>p.eid===f),...plan.filter(p=>p.eid!==f)]:plan;
  o.plan=ord.slice(0,30);o.cur=o.plan[0]||null;
  const c=ui.coachSay;o.note=c&&!c.hid&&Date.now()-c.t<90000?c.text:'';
  return o}
let natLast='',natT=0;
function natSync(){const n=NAT();if(!n)return;clearTimeout(natT);natT=setTimeout(()=>{
  const st=natState(),j=JSON.stringify(st);if(j===natLast)return;natLast=j;
  if(st.active&&!S.notifAsked){S.notifAsked=1;save();const l=LN();if(l)l.requestPermissions().catch(()=>{})}
  n.update({state:j}).catch(()=>{})},350)}
/* keep it in step with every redraw */
{const r0=render,d0=renderDock;render=function(){const x=r0.apply(this,arguments);natSync();return x};renderDock=function(){const x=d0.apply(this,arguments);natSync();return x}}

/* taps made on the notification or widget while the app was closed */
async function natApply(){const n=NAT();if(!n)return;
  try{const g=await n.takeLaunch();if(g&&g.go==='start'){if(ui.view!=='workout')act.nav({v:'workout'});if(S.active&&!S.active.started)setTimeout(()=>act.start({}),200)}}catch(e){}
  let q=[];try{const r=await n.takeQueue();q=JSON.parse(r.items||'[]')}catch(e){return}
  if(!q.length||!S.active)return;let rest=null;
  const exI=id=>S.active.exercises.findIndex(e=>e.id===id);
  for(const it of q){
    if(it.t==='set'){const e=S.active.exercises[exI(it.eid)];if(!e)continue;const c=e.sets.findIndex(x=>!x.done);if(c<0)continue;
      setW(e,c,fromDisp(+it.wv));e.sets[c].r=+it.r;e.sets[c].edited=true;propR(e,c);continue}
    if(it.t==='order'){const a=S.active,done=a.exercises.filter(e=>e.skipped||e.sets.every(x=>x.done)),open=it.eids.map(id=>a.exercises.find(e=>e.id===id)).filter(e=>e&&!done.includes(e));
      const rest=a.exercises.filter(e=>!done.includes(e)&&!open.includes(e));a.exercises=[...done,...open,...rest];if(it.later){const l=a.exercises.find(e=>e.id===it.later);if(l)l.later=true}continue}
    if(it.t==='done'){const i=exI(it.eid),e=S.active.exercises[i],s=e&&e.sets[it.j];if(!s||s.done)continue;
      if(it.wv!=null){s.w=fromDisp(+it.wv);s.r=+it.r}
      act.tick({i,j:it.j,force:1});s.doneAt=it.at;S.active.lastAt=it.at;rest=it.at+(e.rest||S.settings.rest)*1000;ui.feel=null}
    else if(it.t==='rest')rest=it.end}
  if(rest!=null){ui.restEnd=rest>Date.now()?rest:0;ui.restTotal=Math.max(ui.restTotal||0,ui.restEnd?ui.restEnd-Date.now():0)}
  natLast='';save();render();const nd=q.filter(x=>x.t==='done').length;toast(nd?`${nd} set${nd===1?'':'s'} logged from outside the app`:'Changes from the widget added')}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)natApply()});
setTimeout(natApply,600);

/* finishing: swap the live notification for a short summary */
{const sv=act.saveWorkout;act.saveWorkout=function(){const a=S.active,n=NAT();
  let dn=a?a.exercises.filter(e=>!e.skipped).reduce((k,e)=>k+e.sets.filter(s=>s.done).length,0):0,mins=a&&a.started?Math.max(1,Math.round((Date.now()-a.started)/60000)):0,name=a&&a.dayName;
  const r=sv.apply(this,arguments);
  {const l=latestSession();if(l&&l.date===todayISO())mins=sessMins(l)}
  if(n&&dn){n.summary({title:`${name||'Workout'} saved`,text:`${dn} set${dn===1?'':'s'} · ${mins} min`}).catch(()=>{});natLast=''}
  return r}}

/* ---- workout-day reminder (Settings › App) ---- */
const REM_WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function remDefault(){const D=S.profile.days;if(Array.isArray(D)&&D.length&&D.length===+S.profile.freq)return [...D].sort();const f=+S.profile.freq||3;return f>=6?[1,2,3,4,5,6]:f===5?[1,2,3,4,5]:f===4?[1,2,4,5]:f===2?[1,4]:[1,3,5]}
function remS(){const r=S.settings.remind||(S.settings.remind={on:false,time:'18:00',days:remDefault()});return r}
async function remSchedule(){const l=LN();if(!l)return;const r=remS(),ids=[0,1,2,3,4,5,6].map(d=>8100+d);
  try{await l.cancel({notifications:ids.map(id=>({id}))})}catch(e){}
  if(!r.on)return;const [h,m]=r.time.split(':').map(Number);
  try{const p=await l.requestPermissions();if(p&&p.display&&p.display!=='granted'){toast('Turn on notifications for Flowfit in Android settings');return}}catch(e){}
  const next=S.active&&!S.active.started?S.active.dayName:'';
  try{await l.schedule({notifications:r.days.map(d=>({id:8100+d,title:'Training today',body:next?`Up next: ${next}`:'Open Flowfit when you get to the gym',schedule:{on:{weekday:d+1,hour:h,minute:m},allowWhileIdle:true},smallIcon:'ic_stat_flowfit',iconColor:accNow().toUpperCase()}))})}catch(e){}}
function remSync(){const r=S.settings.remind;if(!r)return;r.days=schedFixed()?[...schedDays()].sort():remDefault();save();if(r.on)remSchedule()}
const remFmt=t=>{const [h,m]=t.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`};
const remRow=()=>{const r=remS();return `${LI('Workout reminder',r.on?`${remFmt(r.time)} · ${r.days.length===7?'every day':r.days.map(d=>REM_WD[d]).join(', ')}`:'A nudge on your training days',SWITCH('remToggle',r.on,'Workout reminder'))}
  ${r.on?`<div class="li rem-edit"><input type="time" class="field rem-time" id="remTime" value="${r.time}" aria-label="Reminder time"><div class="rem-days" role="group" aria-label="Days">${[1,2,3,4,5,6,0].map(d=>`<button class="tap" aria-pressed="${r.days.includes(d)}" data-a="remDay" data-d="${d}">${REM_WD[d][0]}</button>`).join('')}</div></div>`:''}`};
Object.assign(act,{
  remToggle(){const r=remS();r.on=!r.on;save();remSchedule();render();if(ui.sheet)renderSheet()},
  remDay(d){const r=remS(),k=+d.d;r.days=r.days.includes(k)?r.days.filter(x=>x!==k):[...r.days,k].sort();if(!r.days.length)r.days=[k];save();remSchedule();if(ui.sheet)renderSheet();render()},
});
document.addEventListener('change',e=>{if(e.target&&e.target.id==='remTime'&&e.target.value){remS().time=e.target.value;save();remSchedule();if(ui.sheet)renderSheet()}});
setTimeout(()=>{if(remS().on)remSchedule()},2500);

/* pause / resume: freezes the workout timer and any rest */
function wPause(on){const a=S.active;if(!a||!a.started)return;const now=Date.now();
  if(on&&!a.pausedAt){a.pausedAt=now;if(ui.restEnd>now){a.restLeft=ui.restEnd-now;ui.restEnd=0}}
  else if(!on&&a.pausedAt){a.started+=now-a.pausedAt;delete a.pausedAt;if(a.restLeft){ui.restEnd=now+a.restLeft;delete a.restLeft}}
  save();render()}
Object.assign(act,{pauseToggle(){const a=S.active;buzz(10);wPause(!a.pausedAt);toast(a.pausedAt?'Workout paused':'Workout resumed')}});
{const t0=act.tick,f0=act.finish;act.tick=function(d){if(S.active&&S.active.pausedAt)wPause(false);return t0.apply(this,arguments)};act.finish=function(){if(S.active&&S.active.pausedAt)wPause(false);return f0.apply(this,arguments)}}
