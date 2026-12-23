/* ---------- when you train: fixed weekdays (the rest are rest days), or in order with no fixed days ---------- */
const WD_LONG=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const schedDays=()=>{const p=S.profile;if(Array.isArray(p.days)&&p.days.length)return p.days;const r=REST_WD[clamp(p.freq||3,1,7)]||[];return [1,2,3,4,5,6,0].filter(d=>!r.includes(d))};
const schedTxt=()=>schedFixed()?schedDays().length===7?'Every day':[...schedDays()].sort((a,b)=>(a+6)%7-(b+6)%7).map(d=>WD_LONG[d].slice(0,3)).join(', '):`In order, about ${S.profile.freq} a week`;
const SCHED_OPT=[['days','Fixed days','The other days are rest days'],['order','In order','Day 1, 2, 3, then again. Rest any day you like']];
const schedPick=(cur,a)=>`<div class="optgrid col">${SCHED_OPT.map(([v,l,s])=>`<button class="opt2 tap ${cur===v?'on':''}" data-a="${a}" data-v="${v}" aria-pressed="${cur===v}"><b>${l}</b><span>${s}</span></button>`).join('')}</div>`;
Object.assign(SHEETS,{schedule(){const fx=schedFixed(),D=schedDays();
  return sheetHead('Training','Your training days','schedBack')+`<div class="sheet-body">${schedPick(fx?'days':'order','schedMode')}
   ${fx?`<div><div class="flabel">Which days?</div><div class="wdp" role="group" aria-label="Training days">${[1,2,3,4,5,6,0].map(w=>`<button class="tap" aria-pressed="${D.includes(w)}" data-a="schedDay" data-v="${w}" aria-label="${WD_LONG[w]}">${WD_LONG[w].slice(0,3)}</button>`).join('')}</div></div>
     <p class="sm muted" style="margin:0">${D.length} day${D.length===1?'':'s'} a week. Miss one and it simply waits for you: nothing in your plan is skipped.</p>`
   :`<section class="grp flat">${LI('Workouts a week','Used for your streak and weekly targets',stepper('freq','freq',S.profile.freq,'',1,'workouts per week'))}</section>
     <p class="sm muted" style="margin:0">Home always shows the next workout in your plan. A day you don’t train counts as rest.</p>`}</div>`}});
/* today's unstarted workout follows the new days straight away */
function schedApply(){const p=S.profile;if(schedFixed()){p.days=[...schedDays()];freqTo(p.days.length)}
  if(S.active&&!S.active.started&&!S.active.sid)S.active=null;if(S.override&&S.override.date===todayISO()&&!S.active)S.override=null;save();render();if(ui.sheet==='schedule')renderSheet();if(typeof remSync==='function')try{remSync()}catch(e){}}
Object.assign(act,{
  openSched(){buzz(6);openSheet('schedule')},
  schedBack(){ui.setSec='train';openSheet('settings')},
  schedMode(d){if(d.v===(schedFixed()?'days':'order'))return;buzz(8);if(d.v==='days'&&!(S.profile.days||[]).length)S.profile.days=[...schedDays()];S.profile.sched=d.v;if(!S.profile.since)S.profile.since=todayISO();schedApply()},
  schedDay(d){const v=+d.v,D=[...schedDays()],i=D.indexOf(v);if(i>=0){if(D.length===1){toast('Keep at least one day');return}D.splice(i,1)}else D.push(v);buzz(6);S.profile.days=D;freqTo(D.length);S.profile.sched='days';if(!S.profile.since)S.profile.since=todayISO();schedApply()},
  /* a rest day, but you want to train */
  trainToday(){const id=plannedDayId();if(!id){toast('Add exercises to your plan first');return}S.override={date:todayISO(),dayId:id};S.active=buildDraft(id);ui.curSet={};ui.sel=todayISO();buzz(12);render()},
});
/* Home on a rest day */
function restHome(){const t=todayISO(),id=plannedDayId(),nd=S.plan.find(d=>d.id===id),ms=missedDay();let when='';
  for(let k=1;k<=7;k++){const d=addDays(t,k);if(!isRestWD(parseISO(d).getDay())){when=k===1?'tomorrow':'on '+WD_LONG[parseISO(d).getDay()];break}}
  const go=nd?`<div class="hero-go hero-rest"><button class="btn btn-ghost tap" data-a="trainToday">${ms?`Do ${WD_LONG[parseISO(ms).getDay()]}’s workout today`:'Train today anyway'}</button></div>`:'';
  return heroPlain('rest-day','Rest day',nd?ms?`You missed ${WD_LONG[parseISO(ms).getDay()]}. ${esc(nd.name)} is waiting for you`:`Muscles grow while you rest. ${esc(nd.name)} is ${when}`:'Muscles grow while you rest',quoteRest(t)+go)}
