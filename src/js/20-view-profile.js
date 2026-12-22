/* ---------- views: profile ---------- */
const SWITCH=(a,on,label)=>`<button class="sw tap" role="switch" aria-checked="${on}" aria-label="${label}" data-a="${a}"></button>`;
const SEG=(key,val,opts)=>`<div class="seg" role="group">${opts.map(o=>`<button class="tap" aria-pressed="${val===o}" data-a="setting" data-k="${key}" data-v="${o}">${o}</button>`).join('')}</div>`;
/* one settings row: title + optional one-line hint on the left, a control (or a chevron when the row opens something) on the right */
const LI=(title,sub,right)=>`<div class="li"><div class="lt"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div>${right||''}</div>`;
const LINK=(a,title,sub,val)=>`<button class="li tap" data-a="${a}"><div class="lt"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div><span class="lv">${val||''}${I('chevR',16)}</span></button>`;
const TRAIN_L={exp:{new:'Under 6 months',mid:'6–24 months',adv:'2+ years'},goal:{muscle:'Build muscle',strength:'Get stronger',both:'Muscle and strength',cut:'Lose fat, keep strength',recomp:'Lean and fit'},effort:{easy:'Takes it easy',close:'Close to the limit',failure:'All-out often'},where:{gym:'Full gym',machines:'Mostly machines',home:'Home, dumbbells'}};
function phaseShort(ph){return ph.key==='block'?`Week ${ph.wk} of ${ph.len} · ${ph.len-ph.wk>0?`lighter week in ${ph.len-ph.wk+1} weeks`:'lighter week next'}`:ph.key==='deload'?'Lighter week now':'Steady, same effort every week'}
function stepper(a,k,val,unit,step,label){return `<div class="mini-step"><button class="tap" data-a="${a}" data-d="${-step}" aria-label="Less ${label}">${I('minus',16)}</button><label class="ms-in"><input class="tn" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" data-num="int" data-c="msSet" data-k="${k}" value="${val}" aria-label="${label}"><span>${unit}</span></label><button class="tap" data-a="${a}" data-d="${step}" aria-label="More ${label}">${I('plus',16)}</button></div>`}
function viewProfile(){
  const p=S.profile, w=curWeight(), t=todayISO(), st=streaks(), tr=p.train, pg=prog(), ph=phaseNow(), c=C(), k=aiOn();
  const bmi=w&&p.height?w/((p.height/100)**2):null;
  const bestVol=S.sessions.reduce((m,s)=>Math.max(m,sessVol(s)),0);
  const n30=S.sessions.filter(s=>diffDays(s.date,t)<30&&s.date<=t).length;
  const c30=Math.min(100,Math.round(n30/(p.freq*30/7)*100));
  const about=tr?[TRAIN_L.goal[tr.goal],TRAIN_L.exp[tr.exp],TRAIN_L.where[tr.where]&&`${TRAIN_L.where[tr.where]}, ${tr.mins||60} min`].filter(Boolean).join(' · '):'Goal, experience and where you train';
  const coachSub=!c.on?'Off':k?(useSonnet()?'On · Sonnet':'On'):aiOffTxt();
  return `<div class="prof"><div class="avatar-l" aria-hidden="true">${(p.name||'').trim()?esc(p.name.trim().charAt(0).toUpperCase()):I('user',26)}</div><div class="grow"><div class="sm muted">Training ${p.freq} day${p.freq===1?'':'s'} a week</div><h1>${esc(p.name||'Add your name')}</h1></div><button class="icon-round tap" data-a="editProfile" aria-label="Edit profile">${I('pencil',18)}</button></div>

  <section class="card">
   <div class="body4">
    <div><div class="k">Weight</div><div class="v">${w!=null?fmtW(w):'—'}<small>${U()}</small></div></div>
    <div><div class="k">BMI</div><div class="v">${bmi?bmi.toFixed(1):'—'}</div></div>
    <div><div class="k">Height</div><div class="v">${p.height}<small>cm</small></div></div>
    <div><div class="k">Age</div><div class="v">${p.age}</div></div></div>
   <label class="flabel wl" for="wLog">Today’s weight (${U()})</label><div class="row"><input id="wLog" class="field grow" inputmode="decimal" data-num="dec" enterkeyhint="done" value="${w!=null?fmtW(w):''}"><button class="btn btn-primary tap" style="flex:none" data-a="logWeight">Log weight</button></div>
   <div class="stats3">
    <div class="stat tap" role="button" tabindex="0" data-a="streakOpen" aria-label="Open streak"><div class="k">Streak</div><div class="v">${st.cur}<small> best ${st.best}</small></div></div>
    <div class="stat"><div class="k">Last 30 days</div><div class="v">${n30}<small> done</small></div></div>
    <div class="stat"><div class="k">Heaviest lift</div><div class="v">${(()=>{const w=Math.max(0,...S.sessions.flatMap(s=>s.exercises.flatMap(e=>e.sets.map(x=>x.w||0))));return w?`${fmtW(w)}<small> ${U()}</small>`:'—'})()}</div></div></div>
  </section>

  <div class="sec"><h2>Settings</h2></div>
  <section class="grp">
   ${LINK3('openAccount','','user','Account',esc(accOn()?`${ACC.plan==='plus'?'Plus':'Free'} · ${ACC.newer?'choose which data to keep':!saveOn()?'saved on this phone only':ACC.bkErr?'not saved online yet':ACC.saved?'saved online '+ago(ACC.saved):'saving online'}`:'Not signed in'))}
   ${LINK3('openSettings','train','dumbbell','Training',esc([`${p.freq} days a week`,ph.key==='block'?`Week ${ph.wk} of ${ph.len}`:ph.key==='deload'?'Lighter week':'Steady'].join(' · ')))}
   ${LINK3('openSettings','food','food','Food',esc(`${fnum(foodS().goals.kcal)} kcal a day · shake ${fnum(foodS().shake.p)} g protein`))}
   ${LINK3('openSettings','coach','coach','Coach',c.on&&k?'AI coach on':'Built-in coach')}
   ${LINK3('openSettings','app','phone','App',esc([S.settings.unit,S.settings.theme==='auto'?'Auto theme':S.settings.theme==='dark'?'Dark':'Light',isNative()&&S.settings.remind&&S.settings.remind.on?'Reminder '+remFmt(S.settings.remind.time):''].filter(Boolean).join(' · ')))}
   ${LINK3('openSettings','data','data','Data','Backup, restore, updates')}
  </section>`;
}
function profSettings(sec){
  const p=S.profile, tr=p.train, pg=prog(), ph=phaseNow(), c=C(), k=aiOn();
  const about=tr?[TRAIN_L.goal[tr.goal],TRAIN_L.exp[tr.exp],TRAIN_L.where[tr.where]&&`${TRAIN_L.where[tr.where]}, ${tr.mins||60} min`].filter(Boolean).join(' · '):'Goal, experience and where you train';
  const coachSub=!c.on?'Off':k?(useSonnet()?'On · Sonnet':'On'):aiOffTxt();
  const all=`  <div class="sec"><h2>Training</h2></div>
  <section class="grp">
   ${LINK('setupOpen','Your profile',esc(about)+(tr&&tr.protect?`<br>Protect: ${esc(tr.protect)}`:''),tr?'':'Set up')}
   ${LI('Days a week','How often you train',stepper('freq','freq',p.freq,'days',1,'workouts per week'))}
   ${LINK('openPlanSet','Weekly plan',esc(phaseShort(ph)))}
   <div class="li col"><div class="lt"><b>Focus muscles</b><span>${pg.priority.length?`${esc(pg.priority.join(' and '))} ${pg.priority.length>1?'get':'gets'} extra sets and ${pg.priority.length>1?'come':'comes'} first`:'Pick up to 2 to train more'}</span></div><div class="mchips">${VGROUPS.map(m=>`<button class="chip tap" aria-pressed="${pg.priority.includes(m)}" data-a="progPrio" data-m="${m}">${m}</button>`).join('')}</div></div>
   ${LI('Rest timer','For exercises without their own rest',stepper('restDef','rest',S.settings.rest,'s',15,'rest in seconds'))}
   ${LI('Protein goal','Show it on the Goal tab',SWITCH('nutriToggle',nutriOn(),'Protein tips'))}
  </section>

  <div class="sec"><h2>Food</h2></div>
  <section class="grp">
   ${LINK('openFoodGoals','Daily goals',esc(`${fnum(foodS().goals.kcal)} kcal · ${fnum(foodS().goals.p)} g protein`))}
   ${LINK('openShake','Your protein shake',esc(shakeSub()))}
   ${LINK('openMine','My foods',esc((foodS().mine||[]).length?`${(foodS().mine||[]).length} saved · ${foodS().mine.slice(0,2).map(x=>x.name).join(', ')}`:'Foods you eat often, with their own numbers'))}
   ${LI('Always ask before saving','Off: a clear photo of your scale saves in one tap',SWITCH('foodAskToggle',!!foodS().askFirst,'Always ask before saving'))}
  </section>
  <div class="sec" id="coach-settings"><h2>Coach</h2></div>
  <p class="set-intro">The built-in coach is free and works offline.${noAI()?' Plus adds AI.':''}</p>
  <section class="grp">
   ${devOn()?`<div class="li col"><div class="lt"><b>Who coaches your sets</b><span>Both calls are logged either way, so the built-in coach keeps learning</span></div>
    <div class="mode-opts" role="group" aria-label="Coach mode">${[['ai','AI','Every set'],['hybrid','Hybrid','AI for unusual sets'],['builtin','Built-in','No AI, offline']].map(([v,l,d])=>`<button class="tap" aria-pressed="${coachMode()===v}" data-a="setCoachMode" data-v="${v}"><b>${l}</b><span>${d}</span></button>`).join('')}</div>
    ${coachMode()!=='builtin'&&!(c.on&&k)?`<span class="sm muted">This needs Plus and the AI coach turned on. Until then the built-in coach runs everything.</span>`:''}</div>`:''}
   ${noAI()?LINK('openTier','AI coach',esc(aiOffTxt())):LINK('openCoachSet','AI coach',esc(coachSub))}
   ${(S.coachLog||[]).length?LINK('openLog','Coach messages','',`${S.coachLog.length}`):''}
  </section>

  <div class="sec"><h2>App</h2></div>
  <section class="grp">
   ${LI('Units','',SEG('unit',S.settings.unit,['kg','lb']))}
   ${LI('Theme','',SEG('theme',S.settings.theme,['auto','dark','light']))}
   ${LI('Accent colour','',`<button class="acc-dot tap" id="accDot" data-a="openAccent" aria-label="Change accent colour" style="background:${accNow()}"></button>`)}
   ${LI('Quote of the day','Shows once when you start a workout',SWITCH('quotesToggle',quotesOn(),'Quote of the day'))}
   ${devOn()&&quotesOn()?LINK('quoteNext','Show the next quote','To check how they look'):''}
   ${LI('Exercise guides','Pictures and steps. Uses internet.',SWITCH('guidesToggle',guidesOn(),'Exercise guides'))}
   ${isNative()?remRow():''}
   ${LINK('openCredits','Credits','Exercise libraries and licences')}
  </section>

  <div class="sec"><h2>Data</h2></div>
  <section class="grp">
   ${devOn()?LI('Slow-motion logo','Plays the opening animation 3× slower',SWITCH('splashSlowToggle',!!S.settings.splashSlow,'Slow-motion logo')):''}
   ${DEV?`<div class="dev-tap" data-a="devTap">${updLine()}</div>`:updLine()}${devOn()?'<p class="hint sm muted">Developer options are on. Tap App version 7 times to turn them off.</p>':''}
   ${LINK('openDataSet','Backup and restore','Save or bring back all your data')}
  </section>`;
  const parts=all.split(/(?=<div class="sec")/).filter(x=>x.trim()),i={train:0,food:1,coach:2,app:3,data:4}[sec]||0;
  return (parts[i]||'').replace(/<div class="sec"[^>]*><h2>[^<]*<\/h2><\/div>/,'');
}
