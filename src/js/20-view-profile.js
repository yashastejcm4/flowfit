/* ---------- views: profile ---------- */
const SWITCH=(a,on,label)=>`<button class="sw tap" role="switch" aria-checked="${on}" aria-label="${label}" data-a="${a}"></button>`;
const SEG=(key,val,opts)=>`<div class="seg" role="group">${opts.map(o=>`<button class="tap" aria-pressed="${val===o}" data-a="setting" data-k="${key}" data-v="${o}">${o}</button>`).join('')}</div>`;
/* one settings row: title + optional one-line hint on the left, a control (or a chevron when the row opens something) on the right */
const LI=(title,sub,right)=>`<div class="li"><div class="lt"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div>${right||''}</div>`;
const LINK=(a,title,sub,val)=>`<button class="li tap" data-a="${a}"><div class="lt"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div><span class="lv">${val||''}${I('chevR',16)}</span></button>`;
const TRAIN_L={exp:{new:'Under 6 months',mid:'6–24 months',adv:'2+ years'},goal:{muscle:'Build muscle',strength:'Get stronger',both:'Muscle and strength',cut:'Lose fat, keep strength',recomp:'Lean and fit'},effort:{easy:'Takes it easy',close:'Close to the limit',failure:'All-out often'},where:{gym:'Full gym',machines:'Mostly machines',home:'Home, dumbbells'}};
function phaseShort(ph){return ph.key==='block'?`Week ${ph.wk} of ${ph.len} · ${ph.len-ph.wk>0?`easy week in ${ph.len-ph.wk+1} weeks`:'easy week next'}`:ph.key==='deload'?'Easy week now':'Same effort every week'}
function stepper(a,k,val,unit,step,label){return `<div class="mini-step"><button class="tap" data-a="${a}" data-d="${-step}" aria-label="Less ${label}">${I('minus',16)}</button><label class="ms-in"><input class="tn" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" data-num="int" data-c="msSet" data-k="${k}" value="${val}" aria-label="${label}"><span>${unit}</span></label><button class="tap" data-a="${a}" data-d="${step}" aria-label="More ${label}">${I('plus',16)}</button></div>`}
function viewProfile(){
  const p=S.profile, w=curWeight(), t=todayISO(), st=streaks(), tr=p.train, pg=prog(), ph=phaseNow(), c=C(), k=getKey();
  const bmi=w&&p.height?w/((p.height/100)**2):null;
  const bestVol=S.sessions.reduce((m,s)=>Math.max(m,sessVol(s)),0);
  const n30=S.sessions.filter(s=>diffDays(s.date,t)<30&&s.date<=t).length;
  const c30=Math.min(100,Math.round(n30/(p.freq*30/7)*100));
  const about=tr?[TRAIN_L.goal[tr.goal],TRAIN_L.exp[tr.exp],TRAIN_L.where[tr.where]&&`${TRAIN_L.where[tr.where]}, ${tr.mins||60} min`].filter(Boolean).join(' · '):'Answer a few questions so targets fit you';
  const coachSub=!c.on?'Off: the built-in coach runs everything':k?`Key saved · ${c.model==='fast'?'Fast':'Smart'} brain`:'Add a free Groq or Claude key';
  return `<div class="prof"><div class="avatar-l" aria-hidden="true">${(p.name||'').trim()?esc(p.name.trim().charAt(0).toUpperCase()):I('user',26)}</div><div class="grow"><div class="sm muted">Training ${p.freq} day${p.freq===1?'':'s'} a week</div><h1>${esc(p.name||'Add your name')}</h1></div><button class="icon-round tap" data-a="editProfile" aria-label="Edit profile">${I('pencil',18)}</button></div>

  <section class="card">
   <div class="body4">
    <div><div class="k">Weight</div><div class="v">${w!=null?fmtW(w):'—'}<small>${U()}</small></div></div>
    <div><div class="k">BMI</div><div class="v">${bmi?bmi.toFixed(1):'—'}</div></div>
    <div><div class="k">Height</div><div class="v">${p.height}<small>cm</small></div></div>
    <div><div class="k">Age</div><div class="v">${p.age}</div></div></div>
   <div class="row"><input id="wLog" class="field grow" inputmode="decimal" data-num="dec" enterkeyhint="done" value="${w!=null?fmtW(w):''}" aria-label="Today's weight in ${U()}"><button class="btn btn-primary tap" style="flex:none" data-a="logWeight">Log weight</button></div>
   <div class="stats3">
    <div class="stat"><div class="k">Streak</div><div class="v">${st.cur}<small> best ${st.best}</small></div></div>
    <div class="stat"><div class="k">Last 30 days</div><div class="v">${n30}<small> workouts</small></div></div>
    <div class="stat"><div class="k">Best lift</div><div class="v">${(()=>{const pr=prList()[0];return pr?`${fmtW(pr.w)}<small> ${U()}</small>`:'—'})()}</div></div></div>
  </section>

  <div class="sec"><h2>Settings</h2></div>
  <section class="grp">
   ${LINK2('openSettings','train','Training',esc([`${p.freq} days a week`,phaseShort(ph)].join(' · ')))}
   ${LINK2('openSettings','coach','Coach',esc(coachMode()!=='builtin'&&!(c.on&&k)?'Built-in coach running · AI needs a key':coachSub))}
   ${LINK2('openSettings','app','App',esc(`${S.settings.unit} · ${S.settings.theme==='auto'?'Auto':S.settings.theme==='dark'?'Dark':'Light'} theme`))}
   ${LINK2('openSettings','data','Data and backup','Google Sheets, backup, updates')}
  </section>`;
}
function profSettings(sec){
  const p=S.profile, tr=p.train, pg=prog(), ph=phaseNow(), c=C(), k=getKey();
  const about=tr?[TRAIN_L.goal[tr.goal],TRAIN_L.exp[tr.exp],TRAIN_L.where[tr.where]&&`${TRAIN_L.where[tr.where]}, ${tr.mins||60} min`].filter(Boolean).join(' · '):'Answer a few questions so targets fit you';
  const coachSub=!c.on?'Off: the built-in coach runs everything':k?`Key saved · ${c.model==='fast'?'Fast':'Smart'} brain`:'Add a free Groq or Claude key';
  const all=`  <div class="sec"><h2>Training</h2></div>
  <section class="grp">
   ${LINK('setupOpen','About you',esc(about)+(tr&&tr.protect?`<br>Protect: ${esc(tr.protect)}`:''),tr?'':'Set up')}
   ${LI('Workouts per week','Sets your weekly targets',stepper('freq','freq',p.freq,'days',1,'workouts per week'))}
   ${LINK('openPlanSet','Plan',esc(phaseShort(ph)))}
   <div class="li col"><div class="lt"><b>Muscles to grow most</b><span>${pg.priority.length?`${esc(pg.priority.join(' and '))} ${pg.priority.length>1?'go':'goes'} first and ${pg.priority.length>1?'get':'gets'} extra sets`:'Pick up to 2, or none to train evenly'}</span></div><div class="mchips">${VGROUPS.map(m=>`<button class="chip tap" aria-pressed="${pg.priority.includes(m)}" data-a="progPrio" data-m="${m}">${m}</button>`).join('')}</div></div>
   ${LI('Rest between sets','Starting point. Flowfit learns each exercise',stepper('restDef','rest',S.settings.rest,'s',15,'rest in seconds'))}
   ${LI('Food tips','Protein to eat, on Progress › Coach',SWITCH('nutriToggle',nutriOn(),'Food tips'))}
  </section>

  <div class="sec" id="coach-settings"><h2>Coach</h2></div>
  <section class="grp">
   ${devOn()?`<div class="li col"><div class="lt"><b>Who coaches your sets</b><span>Both calls are logged either way, so the built-in coach keeps learning</span></div>
    <div class="mode-opts" role="group" aria-label="Coach mode">${[['ai','AI','Every set'],['hybrid','Hybrid','AI for unusual sets'],['builtin','Built-in','No AI, offline']].map(([v,l,d])=>`<button class="tap" aria-pressed="${coachMode()===v}" data-a="setCoachMode" data-v="${v}"><b>${l}</b><span>${d}</span></button>`).join('')}</div>
    ${coachMode()!=='builtin'&&!(c.on&&k)?`<span class="sm muted">AI needs Coach on and a key. Until then the built-in coach runs everything. <button class="link tap" data-a="openCoachSet">Add a key</button></span>`:''}</div>`:''}
   ${LINK('openCoachSet','AI key and settings',esc(coachSub))}
   ${(S.coachLog||[]).length?LINK('openLog','Coach history','',`${S.coachLog.length}`):''}
  </section>

  <div class="sec"><h2>App</h2></div>
  <section class="grp">
   ${LI('Units','',SEG('unit',S.settings.unit,['kg','lb']))}
   ${LI('Appearance','',`<div class="app-look">${SEG('theme',S.settings.theme,['auto','dark','light'])}<button class="acc-dot tap" id="accDot" data-a="openAccent" aria-label="Accent colour" style="background:${accNow()}"></button></div>`)}
   ${LI('Exercise pictures','Needs internet',SWITCH('guidesToggle',guidesOn(),'Exercise pictures'))}
   ${isNative()?remRow():''}
   ${LINK('openCredits','Videos and credits','Free exercise libraries, YouTube key')}
  </section>

  <div class="sec"><h2>Data</h2></div>
  <section class="grp">
   ${LI('Share my training data','Your name, workouts, body weight and coach answers go to the Flowfit developer’s Google Sheet to improve the coach. Turn off any time.',SWITCH('trackToggle',trackOn(),'Share my training data'))}
   ${devOn()&&trackOn()?sheetLine():''}
   <div class="dev-tap" data-a="devTap">${updLine()}</div>${devOn()?'<p class="hint sm muted">Developer options are on. Tap App version 7 times to turn them off.</p>':''}
   ${LINK('openDataSet','Backup and restore','Everything except your API key')}
  </section>`;
  const parts=all.split(/(?=<div class="sec")/).filter(x=>x.trim()),i={train:0,coach:1,app:2,data:3}[sec]||0;
  return (parts[i]||'').replace(/<div class="sec"[^>]*><h2>[^<]*<\/h2><\/div>/,'');
}
