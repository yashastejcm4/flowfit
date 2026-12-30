/* ===== Settings =====
   A short list on Profile; every row opens its own full page with a back arrow. Pages sit above the tabs and below the pop-up sheets,
   so a row can still open a sheet and you come back to the page. What a row does is the same act.* as before.
   Developer (29q-dev.js) is a page of its own, only in Flowfit Dev. */
const stL=(a,t,s,o={})=>`<button class="st-r tap${o.red?' red':''}" data-a="${a}"${o.d?` data-d="${o.d}"`:''}${o.k?` data-k="${esc(o.k)}"`:''}>${o.ic?`<span class="st-i">${I(o.ic,24)}</span>`:''}<span class="st-t"><b>${t}</b>${s?`<span>${s}</span>`:''}</span>${o.red?'':I('chevR',16)}</button>`;
const stR=(t,s,r)=>`<div class="st-r"><span class="st-t"><b>${t}</b>${s?`<span>${s}</span>`:''}</span>${r||''}</div>`;
const stSw=(a,on,t,s,k)=>stR(t,s,`<button class="st-sw tap" role="switch" aria-checked="${!!on}" aria-label="${t}" data-a="${a}"${k?` data-k="${k}"`:''}></button>`);
const stB=(a,t,s,v,k,x='')=>stR(t,s,`<button class="st-b tap" data-a="${a}"${k?` data-k="${esc(k)}"`:''} ${x}>${v}</button>`);
const stSeg=(t,s,L,at)=>stR(t,s,`<div class="st-seg" role="group" aria-label="${t}">${L.map(([v,l,on])=>`<button class="tap" aria-pressed="${!!on}" ${at(v)}>${l}</button>`).join('')}</div>`);
const stStep=(t,s,v,less,more)=>stR(t,s,`<div class="st-st"><button class="tap" ${less} aria-label="Less">${I('minus',16)}</button><b>${v}</b><button class="tap" ${more} aria-label="More">${I('plus',16)}</button></div>`);
const stChips=(t,s,L,at,cls='')=>`<div class="st-r col">${t?`<span class="st-t"><b>${t}</b>${s?`<span>${s}</span>`:''}</span>`:''}<div class="st-ch ${cls}">${L.map(([v,l,on,say])=>`<button class="tap" ${on==null?'':`aria-pressed="${!!on}"`}${say?` aria-label="${say}"`:''} ${at(v)}>${l}</button>`).join('')}</div></div>`;
/* a group: small title, card, and a note under it if it needs one */
const stG=(t,rows,n)=>{const r=rows.filter(Boolean).join('');return r?`<section class="st-g">${t?`<h2>${t}</h2>`:''}<div class="st-c">${r}</div>${n?`<p>${n}</p>`:''}</section>`:''};
const stUnitW=()=>U()==='lb'?'pounds':'kilograms';
const stDays=()=>schedFixed()?schedTxt():`Any ${S.profile.freq||3} days a week`;
const stBlock=ph=>ph.key==='block'?`week ${ph.wk} of ${ph.len}`:ph.key==='deload'?'easy week':'steady';
const stSaved=()=>!accOn()||!saveOn()?'Saved on this phone only':ACC.newer?'Choose which data to keep':ACC.bkErr?'Not saved online yet':ACC.saved?`Saved online ${ago(ACC.saved)}`:'Saving online';
const stTheme=()=>({auto:'Same as phone',dark:'Dark',light:'Light'})[S.settings.theme]||'Dark';

/* the list on Profile */
function setList(){const ph=phaseNow(),r=S.settings.remind,G=foodS().goals,ready=updReady();
  return `<div class="st-home"><h2 class="st-h">Settings</h2>
   ${stG('Training',[stL('setGo','Workouts',esc(`${stDays()}, ${stBlock(ph)}`),{d:'work',ic:'dumbbell'}),stL('setGo','Food',esc(`${fnum(G.kcal)} kcal and ${fnum(G.p)} g protein a day`),{d:'food',ic:'food'}),stL('setGo','Coach',C().on&&aiOn()?'AI coach is on':'Built-in coach',{d:'coach',ic:'coach'})])}
   ${stG('App',[stL('setGo','Look and units',`${stTheme()}, ${stUnitW()}`,{d:'look',ic:'phone'}),isNative()?stL('setGo','Reminders',r&&r.on?esc(`${remFmt(r.time)} on workout days`):'Off',{d:'rem',ic:'clock'}):'',stL('setGo','Help and about',ready?'A new version is ready':'Tutorial, version and privacy',{d:'help',ic:'chat'})])}
   ${stG('You',[stL('openAccount','Account',accOn()?ACC.plan==='plus'?'Plus':'Free plan':'Not signed in',{ic:'user'}),stL('setGo','Backup',esc(stSaved()),{d:'back',ic:'data'})])}
   ${DEV?stG('Only in Flowfit Dev',[stL('setGo','Developer',dtOn()?`${dtOn()} test${dtOn()>1?'s':''} turned on`:'People, tests and checks',{d:'dev',ic:'keyboard'})]):''}</div>`}

const SETP={
  work(){const p=S.profile,tr=p.train,pg=prog(),ph=phaseNow();return ['Workouts','',
    stG('Your plan',[stL('setupOpen','Goal and experience',esc(tr?[TRAIN_L.goal[tr.goal],TRAIN_L.exp[tr.exp],TRAIN_L.where[tr.where],tr.mins&&`${tr.mins} min`].filter(Boolean).join(', '):'Tell the coach what you train for')),stL('openSched','Workout days',esc(stDays())),
      stL('openPlanSet','Weekly progress',ph.key==='steady'?'Same effort every week':ph.key==='deload'?'This is your easy week':`${ph.len} harder weeks, then 1 easy one`),
      stChips('Muscles to focus on','Pick up to 2. They get extra sets and come first.',VGROUPS.map(m=>[m,m,pg.priority.includes(m)]),m=>`data-a="progPrio" data-m="${m}"`)])
    +stG('During a workout',[stStep('Rest between sets','You can change it for each exercise',`${S.settings.rest} sec`,'data-a="restDef" data-d="-15"','data-a="restDef" data-d="15"'),stSw('guidesToggle',guidesOn(),'Exercise pictures and steps','Needs internet'),stSw('quotesToggle',quotesOn(),'Quote before a workout','One a day, when you press Start')])]},
  food(){const F=foodS(),q=fqList(),m=F.mine||[];return ['Food','',
    stG('',[stL('openFoodGoals','Daily goals',`${fnum(F.goals.kcal)} kcal, ${fnum(F.goals.p)} g protein`),stL('openQuick','One-tap foods',esc(q.length?q.slice(0,3).map(x=>x.name).join(', '):'Foods you log with one tap')),stL('openMine','My foods',m.length?`${m.length} food${m.length===1?'':'s'} you added`:'Foods you add yourself')])
    +stG('On the Goal page',[stSw('nutriToggle',nutriOn(),'Show protein','Tips on reaching your protein goal')])]},
  coach(){const c=C(),k=aiOn(),n=(S.coachLog||[]).length;return ['Coach','Your coach picks the weight and reps for your next set. The built-in coach is free and works without internet.',
    stG('',[k?stSw('coachToggle',c.on,'AI coach','Picks every set. Needs internet.'):stL('openTier','AI coach',esc(aiOffTxt())),k&&c.on?stSw('coachBody',c.body,'Use my body weight','For better food and progress advice'):'',n?stL('openLog','Past messages',`${n} message${n===1?'':'s'} from your coach`):''])]},
  look(){return ['Look and units','',
    stG('Look',[stSeg('Theme','',[['auto','Auto'],['dark','Dark'],['light','Light']].map(([v,l])=>[v,l,S.settings.theme===v]),v=>`data-a="setting" data-k="theme" data-v="${v}"`),stR('Colour','Buttons, rings and highlights',`<button class="acc-dot st-dot tap" id="accDot" data-a="openAccent" aria-label="Change colour" style="background:${accNow()}"></button>`)])
    +stG('Units',[stSeg('Weight in','',['kg','lb'].map(v=>[v,v,U()===v]),v=>`data-a="setting" data-k="unit" data-v="${v}"`)])]},
  rem(){const r=remS();return ['Reminders','',
    stG('',[stSw('remToggle',r.on,'Workout reminder','A message on the days you choose'),r.on?stR('Time','',`<input type="time" class="st-time" id="remTime" value="${r.time}" aria-label="Reminder time">`):'',
      r.on?stChips('Days','',[1,2,3,4,5,6,0].map(d=>[d,REM_WD[d][0],r.days.includes(d),REM_WD[d]]),d=>`data-a="remDay" data-d="${d}"`,'d7'):''])]},
  help(){const b=myBuild(),u=updInfo(),ready=updReady();return ['Help and about','',
    stG('Help',[stL('openTour','How Flowfit works','A short tour of the app')])
    +stG('About',[ready?stB('updInstall',`Version ${u.latest} is ready`,'It downloads, then tap Install. Your data stays.','Update'):stB('updCheck',b?`Version ${b}`:'Test copy',ui.updBusy?'Checking…':b&&u&&u.checked?'You have the newest version':'Look for a newer version','Check','',ui.updBusy?'disabled':''),stL('openPrivacy','Privacy policy','What is saved and who can see it'),stL('openCredits','Credits','Exercise libraries and licences')])]},
  acc(){if(!accOn())return ['Account','',stG('',[HASACC?stL('accIn','Sign in or create an account','Use your plan on any phone'):stR('No accounts here','This copy has no server address yet')])];
    const L=ACC.limits||{},u=ACC.used||{};return ['Account','',
    stG('',[stR(esc(ACC.name||S.profile.name||'You'),esc(ACC.email||'')),stL('openTier',ACC.plan==='plus'?'Plus':'Free plan',ACC.plan==='plus'?ACC.ai?'AI is on for you':'AI is being set up':ACC.wish==='plus'?'You asked for Plus. It isn’t on yet':'See what Plus adds'),stL('openPw','Change password','')])
    +(ACC.ai&&!ACC.admin?stG('AI left today',Object.keys(LIM_L).map(k=>{const l=L[k]||[0,0],x=u[k]||[0,0];return stR(LIM_L[k],`${Math.max(0,l[1]-x[1])} left this month`,`<b class="st-v">${Math.max(0,Math.min(l[0]-x[0],l[1]-x[1]))}</b>`)})):'')
    +(ui.outAsk&&!ui.accBusy?`<section class="st-g"><div class="st-ask"><p>${ui.outSure?'Your latest changes aren’t saved online yet, so they would be lost. ':S.active&&S.active.started?'You’re in the middle of a workout. ':''}Sign out on this phone?</p><div><button class="st-b tap" data-a="accStay">Stay signed in</button><button class="st-b red tap" data-a="accOut">Sign out</button></div></div></section>`
      :ui.outSure?`<section class="st-g"><div class="st-ask"><p>Your latest changes aren’t saved online yet, so they would be lost. Sign out anyway?</p><div><button class="st-b tap" data-a="accStay">Stay signed in</button><button class="st-b red tap" data-a="accOut">Sign out</button></div></div></section>`
      :stG('',[stL('accOut',ui.accBusy==='out'?'Signing out…':'Sign out','',{red:1})]))
    +stG('',[stL('openDel','Delete my account','',{red:1})],'Deletes your account and everything on this phone. This can’t be undone.')]},
  back(){const on=accOn()&&saveOn(),demo=S.sessions.some(s=>s.demo)||S.profile.weights.some(x=>x.demo);return ['Backup',on?'Your data is saved on this phone and online.':'Your workouts are saved on this phone only. If you lose the phone, a backup file brings everything back.',
    (on||ACC.newer?stG('Online',[ACC.newer?stB('openNewer','Another phone has newer data','Choose which one to keep','Choose'):stB('accSaveNow',ACC.bkErr?'Not saved online yet':'Saved online',esc(ACC.saved?cap1(ago(ACC.saved)):ACC.bkErr||'Not yet'),ui.accBusy==='save'?'Saving…':'Save now','',ui.accBusy?'disabled':'')]):'')
    +stG('Save a copy',[stB('saveBackupFile','Backup file','Plan, workouts, weight and food','Save'),stL('copyBackup','Copy as text','To paste it somewhere yourself')])
    +stG('Bring it back',[stL('openRestore','Restore a backup','Pick a file or paste the text')])
    +(demo?stG('',[stB('clearDemo','Sample workouts','Made-up ones, not yours','Remove')]):'')
    +(ui.resetArm?`<section class="st-g"><div class="st-ask"><p>This deletes your plan, every workout, weight and food. It can’t be undone. Type DELETE to confirm.</p><input id="resetTxt" class="field" autocomplete="off" autocapitalize="characters" placeholder="DELETE" aria-label="Type DELETE to confirm"><div><button class="st-b tap" data-a="resetCancel">Cancel</button><button class="st-b red tap" id="resetGo" data-a="reset" disabled>Delete</button></div></div></section>`
      :stG('',[stL('resetArm','Delete all my data','',{red:1})],accOn()?'Your account stays. Your plan, workouts, weight and food are deleted.':'Your plan, workouts, weight and food are deleted.'))]}
};

/* ---- the pages: a stack, the top one is painted again after every change ---- */
const setBox=()=>{let b=$('#setp');if(!b){b=document.createElement('div');b.id='setp';document.body.appendChild(b)}return b};
function setHTML(k){const [t,i,h]=SETP[k]();return `<header class="st-top"><button class="st-x tap" data-a="setBack" aria-label="Back">${MD_BACK}</button><h1>${t}</h1></header>${i?`<p class="st-in">${i}</p>`:''}${h}`}
function setPaint(){const L=ui.setp;if(!L||!L.length)return;const b=setBox().lastElementChild;if(!b)return;const h=setHTML(L.at(-1));if(b._h!==h){patch(b,h);b._h=h}}
function setGo(k,o={}){const L=ui.setp||(ui.setp=[]);if(!SETP[k]||L.at(-1)===k)return;ui.resetArm=false;L.push(k);const e=document.createElement('div');e.className='st-p';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.innerHTML=e._h=setHTML(k);
  setBox().appendChild(e);document.documentElement.classList.add('setp-on');statusBar();ovOpen();if(!o.still&&MO.on())e.animate([{opacity:0,transform:'translate3d(28px,0,0)'},{opacity:1,transform:'none'}],{duration:260,easing:MO.ios})}
function setBack(fromPop){const L=ui.setp;if(!L||!L.length)return;L.pop();const A=[...setBox().children].filter(x=>!x._out),e=A.pop();ui.resetArm=false;ui.outAsk=0;ui.outSure=false;
  if(!L.length)document.documentElement.classList.remove('setp-on');else{const u=A.at(-1);if(u){const h=setHTML(L.at(-1));if(u._h!==h){patch(u,h);u._h=h}}}
  statusBar();if(!fromPop)ovClosed();if(!e)return;e._out=1;e.style.pointerEvents='none';if(MO.on())e.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translate3d(28px,0,0)'}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>e.remove();else e.remove()}
/* all pages away at once: before a test, or when the account changes */
function setShut(){const n=(ui.setp||[]).length;ui.setp=[];const b=$('#setp');if(b)b.innerHTML='';document.documentElement.classList.remove('setp-on');if(n){navDepth=Math.max(0,navDepth-n);ignorePop++;try{history.go(-n)}catch(e){ignorePop--}}}
Object.assign(act,{setGo(d){buzz(6);setGo(d.d)},setBack(){buzz(6);setBack()}});
{const r0=render,s0=renderSheet;render=function(){const x=r0.apply(this,arguments);if(S.ob&&ui.setp&&ui.setp.length)setShut();setPaint();return x};renderSheet=function(){const x=s0.apply(this,arguments);setPaint();return x}}
