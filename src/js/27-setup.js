/* ================= first-run setup ================= */
/* Four screens, only on a fresh install (no plan, no workouts, no saved name): name, email and size; goal; days; Free or Plus. Resumes at the same step.
   One figure stands behind them and lights up with every answer (img/setup). */
/* ready-made plans: machine-friendly, beginner-safe, all exercises from the library; everything can be edited later */
const OBX={
  push:['Push',[['Machine Chest Press','Chest',3,8,12,120],['Incline Dumbbell Press','Chest',3,8,12,120],['Machine Shoulder Press','Shoulders',3,8,12,120],['Dumbbell Lateral Raise','Shoulders',3,12,15,75],['Tricep Pushdown','Triceps',3,10,15,75]]],
  pull:['Pull',[['Lat Pulldown','Back',3,8,12,120],['Seated Cable Row','Back',3,8,12,120],['Reverse Pec Deck','Shoulders',3,12,15,75],['Dumbbell Curl','Biceps',3,10,12,75],['Hammer Curl','Biceps',2,10,12,75]]],
  legs:['Legs',[['Leg Press','Legs',3,8,12,150],['Romanian Deadlift','Legs',3,8,12,150],['Leg Extension','Legs',3,10,15,90],['Lying Leg Curl','Legs',3,10,15,90],['Standing Calf Raise','Legs',3,12,15,60],['Cable Crunch','Core',3,12,15,60]]],
  upper:['Upper body',[['Machine Chest Press','Chest',3,8,12,120],['Lat Pulldown','Back',3,8,12,120],['Machine Shoulder Press','Shoulders',3,8,12,120],['Seated Cable Row','Back',3,8,12,120],['Dumbbell Curl','Biceps',2,10,12,75],['Tricep Pushdown','Triceps',2,10,15,75]]],
  lower:['Lower body',[['Leg Press','Legs',3,8,12,150],['Romanian Deadlift','Legs',3,8,12,150],['Leg Extension','Legs',3,10,15,90],['Lying Leg Curl','Legs',3,10,15,90],['Standing Calf Raise','Legs',3,12,15,60],['Cable Crunch','Core',3,12,15,60]]],
  fullA:['Full body A',[['Leg Press','Legs',3,8,12,150],['Machine Chest Press','Chest',3,8,12,120],['Lat Pulldown','Back',3,8,12,120],['Machine Shoulder Press','Shoulders',2,8,12,120],['Dumbbell Curl','Biceps',2,10,12,75],['Tricep Pushdown','Triceps',2,10,15,75]]],
  fullB:['Full body B',[['Romanian Deadlift','Legs',3,8,12,150],['Incline Dumbbell Press','Chest',3,8,12,120],['Seated Cable Row','Back',3,8,12,120],['Dumbbell Lateral Raise','Shoulders',3,12,15,75],['Hammer Curl','Biceps',2,10,12,75],['Cable Crunch','Core',2,12,15,60]]],
  chestTri:['Chest & Triceps',[['Machine Chest Press','Chest',4,8,12,120],['Incline Dumbbell Press','Chest',3,8,12,120],['Pec Deck','Chest',3,10,15,75],['Tricep Pushdown','Triceps',3,10,15,75],['Overhead Dumbbell Tricep Extension','Triceps',3,10,12,75]]],
  backBi:['Back & Biceps',[['Lat Pulldown','Back',4,8,12,120],['Seated Cable Row','Back',3,8,12,120],['Dumbbell Curl','Biceps',3,10,12,75],['Hammer Curl','Biceps',3,10,12,75],['Preacher Curl','Biceps',2,10,12,75]]],
  shArms:['Shoulders & Arms',[['Machine Shoulder Press','Shoulders',4,8,12,120],['Dumbbell Lateral Raise','Shoulders',4,12,15,75],['Reverse Pec Deck','Shoulders',3,12,15,75],['Hammer Curl','Biceps',2,10,12,75],['Tricep Pushdown','Triceps',2,10,15,75]]],
};
/* What the three answers change:
   days -> which plan (full body for 1 to 3 days when new, push/pull/legs or upper/lower otherwise)
   goal -> reps and rest   ·   experience -> number of sets, and simpler machines for beginners */
const OB_SPLIT=(n,exp)=>n<=1?['fullA']:n===2||n===3&&exp==='new'?['fullA','fullB']:n===4?['upper','lower']:['push','pull','legs'];
const OB_ABOUT={push:'Chest, shoulders, triceps',pull:'Back, rear shoulders, biceps',legs:'Legs, calves, abs',upper:'Chest, back, shoulders, arms',lower:'Legs, calves, abs',fullA:'Every big muscle',fullB:'Every big muscle, other exercises'};
const OB_EASY={'Romanian Deadlift':'Seated Leg Curl','Incline Dumbbell Press':'Machine Chest Fly','Preacher Curl':'Machine Bicep Curl'};
function obDay(k,goal,exp){const seen=new Set();
  return {id:uid(),name:OBX[k][0],auto:false,customName:true,exercises:OBX[k][1].map(([n,m,s,lo,hi,r],i)=>{const big=r>=120;
    if(exp==='new'){if(OB_EASY[n])n=OB_EASY[n];s=Math.max(2,s-1)}else if(exp==='adv'&&i<2)s++;
    if(goal==='strength'&&big){lo=exp==='new'?6:5;hi=exp==='new'?10:8;r+=30}else if(goal==='cut')r=big?90:60;
    if(seen.has(n))return null;seen.add(n);return mkEx(n,m,s,lo,r,hi)}).filter(Boolean)}}
const obBuild=()=>OB_SPLIT(S.ob.wd.length,S.ob.exp).map(k=>obDay(k,S.ob.goal,S.ob.exp));
/* the first seven days from today: which workout falls on which day */
function obWeek(ks){const m=ks.map(()=>[]),t=new Date().getDay();let k=0;for(let i=0;i<7;i++){const wd=(t+i)%7;if(S.ob.wd.includes(wd))m[k++%ks.length].push(wd)}return m}
const OB_WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const obFood=o=>{const r5=x=>Math.round(x/5)*5,p=r5(o.kg*1.8),f=r5(o.kg*.9),kcal=Math.round(o.kg*(o.goal==='cut'?26:o.goal==='strength'?32:35)/50)*50;return {kcal,p,f,c:Math.max(50,r5((kcal-4*p-9*f)/4))}};
function obActive(){
  if(S.ob){const o=S.ob;if(!['about','goal','week','day','tier'].includes(o.step)){if(o.step==='done'&&S.plan.some(hasEx)){obDone();document.body.classList.remove('ob-on');return false}o.step=obWho()?'goal':'about'}
    if(!(o.kg>0))o.kg=70;if(!(o.cm>0))o.cm=170;return true}
  if(S.setupDone) return false;
  if(!S.plan.length&&!S.sessions.length&&!S.profile.name&&!S.active){S.ob={step:'about'};return obActive()}
  S.setupDone=true; return false;
}
const obMail=v=>/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/.test((v||'').trim());
/* name and email are both needed */
const obWho=()=>!!((S.ob.name||'').trim()&&obMail(S.ob.email));
const obUnit=()=>S.ob.wu||S.settings.unit||'kg';
const obHU=()=>S.ob.hu||'cm';
const obFirst=()=>{const n=(S.ob.name||'').trim().split(/\s+/)[0]||'';return n.length>14?'':n};
const obKg=()=>obUnit()==='lb'?Math.round(S.ob.kg/0.45359237):Math.round(S.ob.kg*10)/10;
const obCm=()=>{if(obHU()==='cm')return Math.round(S.ob.cm);const i=Math.round(S.ob.cm/2.54);return `${Math.floor(i/12)}′${i%12}″`};
/* how lit the figure is: [half lit, fully lit]. Every answer turns the light up a little. */
function obGlow(){const o=S.ob;if(o.step==='about')return [((o.name||'').trim()?.15:0)+(obMail(o.email)?.15:0),0];
  if(o.step==='goal')return [.3+(o.goal?.35:0)+(o.exp?.35:0),0];
  if(o.step==='week')return [1,[0,.6,.8][o.wd.length]??1];return [1,1]}
function obTop(){const i=['about','goal','week','tier'].indexOf(S.ob.step);
  return `<div class="ob-top">${i===0?'<span></span>':`<button class="ob-ic tap" data-a="obBack" aria-label="Back">${I('chevL',22)}</button>`}${i>=0?`<span class="ob-of tn">${i+1} of 4</span>`:''}</div>`}
const obStp=(k,label,id,val,unit,us,typed)=>`<div class="ob-m"><div class="ob-mh"><span>${label}</span><div class="ob-seg" role="group" aria-label="${label} unit">${us.map(([u,l])=>`<button class="tap" aria-pressed="${unit===u}" data-a="${k==='kg'?'obWU':'obHU'}" data-v="${u}">${l}</button>`).join('')}</div></div>
  <div class="ob-st"><button class="tap" data-a="obStep" data-k="${k}" data-d="-1" aria-label="Less ${label.toLowerCase()}">${I('minus',20)}</button><input id="${id}" class="tn" value="${val}" aria-label="${label}" ${typed?'inputmode="decimal" data-num="dec" enterkeyhint="done"':'readonly tabindex="-1"'}><button class="tap" data-a="obStep" data-k="${k}" data-d="1" aria-label="More ${label.toLowerCase()}">${I('plus',20)}</button></div></div>`;
const obPick=(k,label,list)=>`<div class="ob-q" id="obq-${k}">${label}</div><div class="ob-ch" role="group" aria-labelledby="obq-${k}">${list.map(([v,l])=>`<button class="tap" aria-pressed="${S.ob[k]===v}" data-a="obPick" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const OB_GOAL={muscle:'8 to 12 reps, with enough food to grow.',cut:'Keep your muscle, shorter rests, a little less food.',strength:'Heavier weights, fewer reps, longer rests.'};
const OB_EXP={new:'Fewer sets and easy machines to start.',mid:'A full plan with a normal number of sets.',adv:'Extra sets on your main lifts.'};
const obNextBtn=(label,ok)=>`<div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext" id="obNextBtn" ${ok?'':'disabled'}>${label}</button></div>`;
function obScreen(){
  const o=S.ob, st=o.step, nm=obFirst();
  if(st==='about')return obTop()+`<div class="ob-body ob-low"><h1 class="ob-h">What should we call you?</h1>
      <input id="obName" class="field ob-f" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" maxlength="30" value="${esc(o.name||'')}" placeholder="Your name" aria-label="Your name">
      <input id="obMail" class="field ob-f" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" enterkeyhint="done" maxlength="80" value="${esc(o.email||'')}" placeholder="Your email" aria-label="Your email" aria-describedby="obMailE"><p class="ob-err" id="obMailE" role="alert" ${o.email&&!obMail(o.email)&&o.mailSeen?'':'hidden'}>Check your email. It should look like name@gmail.com</p>
      <div class="ob-ms">${obStp('kg','Weight','obW',obKg(),obUnit(),[['kg','kg'],['lb','lb']],true)}${obStp('cm','Height','obH',obCm(),obHU(),[['cm','cm'],['ft','ft']],obHU()==='cm')}</div></div>`+obNextBtn('Next',obWho());
  if(st==='goal'){const say=o.exp&&o.goal?OB_EXP[o.exp]:o.goal?OB_GOAL[o.goal]:'Two taps, and your plan fits you.';
    return obTop()+`<div class="ob-body ob-low"><h1 class="ob-h">What’s your goal${nm?`, ${esc(nm)}`:''}?</h1>
      ${obPick('goal','I want to',[['muscle','Build muscle'],['cut','Lose fat'],['strength','Get stronger']])}
      ${obPick('exp','I’ve been training for',[['new','Just starting'],['mid','6+ months'],['adv','2+ years']])}
      <p class="ob-say" aria-live="polite">${say}</p></div>`+obNextBtn('Next',o.goal&&o.exp)}
  if(st==='week'){const n=o.wd.length,ks=n?OB_SPLIT(n,o.exp):[],wk=n?obWeek(ks):[],P=n?obBuild():[],mins=n?Math.round(P.reduce((t,d)=>t+dayMins(d),0)/P.length/5)*5:0;
    return obTop()+`<div class="ob-body ob-low"><h1 class="ob-h">Which days can you train?</h1>
      <div class="ob-wk" role="group" aria-label="Training days">${[1,2,3,4,5,6,0].map(w=>`<button class="tap" aria-pressed="${o.wd.includes(w)}" data-a="obWd" data-v="${w}"><span>${OB_WD[w]}</span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6.500 12.500 3.800 3.800 7.700-8.400"/></svg></i></button>`).join('')}</div>
      <div class="ob-plan3"><div class="ob-ph"><b>Your plan</b><span>${n?`${n} day${n>1?'s':''} a week · about ${mins} min`:'Pick at least one day'}</span></div>
      ${ks.map((k,i)=>`<div class="ob-pr" id="obp-${k}"><div><b>${esc(OBX[k][0])}</b><span>${OB_ABOUT[k]}</span></div><em>${[...wk[i]].sort((a,b)=>(a+6)%7-(b+6)%7).map(w=>OB_WD[w]).join(', ')}</em></div>`).join('')}</div></div>`
      +`<div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext" id="obNextBtn" ${n?'':'disabled'}>Next</button><div class="ob-alt"><button class="tap" data-a="obOwn" ${n?'':'disabled'}>Build my own</button><button class="tap" data-a="obImport">Import a plan</button></div></div>`}
  if(st==='tier')return obTop()+`<div class="ob-body ob-low"><h1 class="ob-h">Choose your Flowfit</h1>${tierCards(o.tier,'obPick')}<p class="ob-say tr-say" aria-live="polite">${TIER_SAY[o.tier]||'You can change this later in Settings.'}</p></div>`+obNextBtn(o.tier==='plus'?'Start with Plus':o.tier==='free'?'Start free':'Pick one to start',o.tier);
  if(st==='day'){const i=o.day||0,d=S.plan[i];if(!d){o.step='week';return obScreen()}const last=i>=S.plan.length-1;
    const q=ui.obQ||'',res=q.trim()&&LIB?searchLib(q,{limit:8}).res:[];
    return obTop()+`<div class="ob-body"><div class="ob-daydots">${S.plan.map((x,j)=>`<i class="${j===i?'on':j<i?'past':''}"></i>`).join('')}</div>
      <div class="ob-dayhead">${o.rename?`<input id="obDayName" class="field ob-f" value="${esc(d.name)}" enterkeyhint="done"><button class="btn btn-sm btn-primary tap" data-a="obRenameSave">Save</button><button class="btn btn-sm btn-ghost tap" data-a="obRenameAuto">Auto</button>`
        :`<h1 class="ob-h ob-dn" data-n="${esc(d.name)}">${esc(d.name)}</h1><button class="ob-ic tap" data-a="obRename" aria-label="Rename this day">${I('pencil',18)}</button>`}</div>
      <p class="ob-p">Day ${i+1} of ${S.plan.length}. Add the exercises you do on this day. Sets and reps can be changed later on the Plan tab.</p>
      <div class="ob-search">${I('search',18)}<input id="obQ" class="field ob-f" placeholder="Search exercises" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></div>
      <div class="ob-res" id="obRes">${obResHTML(q,res)}</div>
      <div class="ob-list" id="obList">${d.exercises.map((e,j)=>`<div class="ob-item" data-j="${j}"><span class="ob-grip" aria-hidden="true">${I('menu',18)}</span><div class="grow"><b>${esc(e.name)}</b><span>${mdot(e.muscle)}${esc(e.muscle)}</span></div><button class="ob-x tap" data-a="obRm" data-j="${j}" aria-label="Remove ${esc(e.name)}">${I('x',18)}</button></div>`).join('')||'<p class="ob-empty">No exercises yet. You can leave a day empty and fill it in later.</p>'}</div></div>
      <div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext">${last?'Next':'Next day'}</button></div>`}
  return '';
}
function obResHTML(q,res){if(!q.trim())return '';if(!LIB)return '<p class="ob-empty">Loading the exercise library…</p>';
  if(!res.length)return `<button class="ob-r tap" data-a="obAdd" data-n="${esc(q.trim())}" data-m="${esc(guessMus(q)||'Other')}"><b>Add “${esc(q.trim())}”</b><span>Not in the library · ${esc(guessMus(q)||'Other')}</span>${I('plus',18)}</button>`;
  return res.map(({r})=>`<button class="ob-r tap" data-a="obAdd" data-n="${esc(r.name)}" data-m="${esc(r.mus==='Other'?(guessMus(r.name)||'Other'):r.mus)}"><b>${esc(r.name)}</b><span>${esc(r.mus)}${r.eq?' · '+esc(r.eq):''}</span>${I('plus',18)}</button>`).join('')}
function obSizePlan(){const o=S.ob,w=o.workouts||0;
  while(S.plan.length<w)S.plan.push({id:uid(),name:`Day ${S.plan.length+1}`,auto:true,exercises:[]});
  while(S.plan.length>w&&!S.plan.at(-1).exercises.length)S.plan.pop();
  autoNameDays()}
function obRender(){const el=$('#ob');if(ui.obEnd)return false;if(!obActive()){if(el.innerHTML){el.innerHTML='';el.dataset.k='';document.body.classList.remove('ob-on')}return false}
  document.body.classList.add('ob-on');const k=S.ob.step+':'+(S.ob.day||0)+':'+(S.ob.rename?1:0);
  /* the figure stays in place for the whole setup; only its light changes */
  if(!el.querySelector('.ob-pic')){el.innerHTML='<div class="ob-pic" aria-hidden="true">'+[1,2,3].map(n=>`<img src="img/setup/${n}.webp" alt="" draggable="false">`).join('')+'<video src="img/setup/ready.mp4" muted playsinline preload="auto" disableremoteplayback></video></div><div class="ob-wrap"></div>'}
  const w=el.querySelector('.ob-wrap'),g=obGlow(),im=el.querySelectorAll('.ob-pic img');im[1].style.opacity=g[0];im[2].style.opacity=g[1];el.classList.toggle('ob-b',S.ob.step==='day');el.classList.toggle('ob-w',S.ob.step==='week');
  if(el.dataset.k!==k){const from=el.dataset.k;w.innerHTML=obScreen();el.dataset.k=k;if(from){w.scrollTop=0;if(MO.on())moIn(w.querySelector('.ob-body'),obRender.back?-22:22,0,300)}obRender.back=false;
    if(S.ob.rename)setTimeout(()=>{const f=$('#obDayName');if(f)f.focus()},60)}
  else{const nm=w.querySelector('.ob-dn'),before=nm&&nm.dataset.n;patch(w,obScreen());const nm2=w.querySelector('.ob-dn');if(nm2&&before!==nm2.dataset.n){nm2.classList.remove('swap');void nm2.offsetWidth;nm2.classList.add('swap')}}
  return true}
function obGo(step,back){S.ob.step=step;ui.obQ='';obRender.back=!!back;if(!back)ovOpen();save();obRender()}
function obPrevStep(){const o=S.ob,st=o.step;buzz(6);
  if(st==='tier'){if(o.own==='built')return obGo('day',true);if(o.own)S.plan=[];o.own='';return obGo('week',true)}
  if(st==='goal')return obGo('about',true);
  if(st==='week')return obGo('goal',true);
  if(st==='day'){o.rename=false;if(o.day>0){o.day--;return obGo('day',true)}S.plan=[];return obGo('week',true)}}
/* a new person has no weekday habit yet: suggest spread-out days, they can change them */
const obDays0=exp=>exp==='adv'?[1,2,4,5]:[1,3,5];
/* saves everything and opens Home. build: use the plan made from the answers (not when they built or imported their own) */
function obDone(build){const o=S.ob;if(!o)return;if(!o.wd||!o.wd.length)o.wd=obDays0(o.exp);if(build)S.plan=obBuild();
  const P=S.profile;P.name=(o.name||'').trim();if(obMail(o.email))P.email=o.email.trim().toLowerCase();if(o.tier)P.tier=o.tier;P.height=Math.round(o.cm);P.weights=[{date:todayISO(),kg:Math.round(o.kg*10)/10}];P.freq=o.wd.length;P.days=[...o.wd];
  P.train={...(P.train||{}),exp:o.exp||'new',goal:o.goal||'muscle',where:'gym',mins:60};S.settings.unit=obUnit();
  /* the coach starts from exactly this plan and adds sets later, as the body recovers well */
  if(build){const v=vol();VGROUPS.forEach(m=>{v[m]=Math.round(weeklyPlanned(m))})}
  if(o.kg)foodS().goals=obFood(o);
  S.ob=null;S.setupDone=true;ui.view='workout';ui.sel=todayISO();S.active=null;S.override=P.days.includes(new Date().getDay())&&hasEx(S.plan[0])?{date:todayISO(),dayId:S.plan[0].id}:null;
  lastView=null;saveNow();
  setTimeout(()=>{const n=navDepth;if(n>0&&!ui.sheet){navDepth=0;ignorePop++;try{history.go(-n)}catch(e){ignorePop--}}},350)}
/* The ending: the figure comes to life (a 3 s clip whose first frame is the picture already on screen), gives a thumbs up,
   the words rise in, and Home opens by itself. Home is built behind it meanwhile. A tap skips it. */
function obScene(nm){const el=$('#ob'),v=el.querySelector('video'),im=el.querySelectorAll('.ob-pic img'),T=[],at=(ms,f)=>T.push(setTimeout(f,ms));
  const d=S.plan.find(hasEx),wd=new Date().getDay(),D=S.profile.days;let k=0;while(k<7&&!D.includes((wd+k)%7))k++;
  const when=k===0?'Today':k===1?'Tomorrow':['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][(wd+k)%7];
  el.insertAdjacentHTML('beforeend',`<div class="ob-end" role="status"><div class="oe-t"><span><b>Let’s start${nm?',':''}</b></span>${nm?`<span><b class="n" style="font-size:${nm.length>9?40:52}px">${esc(nm)}</b></span>`:''}</div><i></i>${d?`<p>${when}: <b>${esc(d.name)}</b></p>`:''}</div>`);
  im[1].style.opacity=1;im[2].style.opacity=1;document.body.classList.add('ob-fin');el.classList.remove('ob-b','ob-w');el.classList.add('oe-end');buzz(12);
  let over=false,begun=false;
  const out=()=>{if(over)return;over=true;T.forEach(clearTimeout);el.removeEventListener('click',out);ui.obEnd=false;applyTheme();render();window.scrollTo(0,0);el.classList.add('oe-out');
    setTimeout(()=>{if(v)v.pause();el.innerHTML='';el.dataset.k='';el.className='';document.body.classList.remove('ob-on','ob-fin')},MO.on()?460:0)};
  const begin=live=>{if(begun)return;begun=true;if(live)el.classList.add('oe-live');const t=live?1250:350;at(t,()=>{el.classList.add('oe-on');buzz([10,60,18])});at(t+2100,out)};
  setTimeout(()=>{document.body.classList.remove('ob-on');render()},60);
  setTimeout(()=>el.addEventListener('click',out),500);
  if(!v||!MO.on())return begin(false);
  v.addEventListener('playing',()=>begin(true),{once:true});v.play().catch(()=>begin(false));setTimeout(()=>begin(false),1200)}
/* one step up or down, in the unit on screen */
function obNudge(k,d){const o=S.ob;if(!o)return;if(k==='kg'){const u=obUnit()==='lb'?0.45359237:1;o.kg=clamp((Math.round(o.kg/u)+d)*u,30,250)}
  else{const u=obHU()==='ft'?2.54:1;o.cm=clamp((Math.round(o.cm/u)+d)*u,120,230)}
  const i=$(k==='kg'?'#obW':'#obH');if(i)i.value=k==='kg'?obKg():obCm();save()}
const OB_ACT=({
  openSettings(d){ui.setSec=d.d;buzz(6);openSheet('settings')},
  obNext(){const o=S.ob,st=o.step;buzz(8);
    if(st==='about'){if(!obWho())return;return obGo('goal')}
    if(st==='goal'){if(!o.goal||!o.exp)return;if(!o.wd)o.wd=obDays0(o.exp);return obGo('week')}
    if(st==='week'){if(o.wd.length){o.own='';obGo('tier')}return}
    if(st==='tier'){if(o.tier)act.obFinish(!o.own);return}
    if((o.day||0)<S.plan.length-1){o.day=(o.day||0)+1;o.rename=false;return obGo('day')}o.own='built';obGo('tier')},
  obBack(){if(S.ob.step==='about')return;if(navDepth>0)history.back();else obPrevStep()},
  obPick(d){S.ob[d.k]=d.v;if(d.k==='exp'&&!S.ob.wdSet)S.ob.wd=null;save();obRender()},
  obStep(d){if(obHold.used){obHold.used=false;return}obNudge(d.k,+d.d)},
  obWU(d){S.ob.wu=d.v;save();obRender();$('#obW').value=obKg()},
  obHU(d){S.ob.hu=d.v;save();obRender();$('#obH').value=obCm()},
  obWd(d){const o=S.ob,v=+d.v;o.wd=o.wd.includes(v)?o.wd.filter(x=>x!==v):[...o.wd,v];o.wdSet=true;save();obRender()},
  obOwn(){const o=S.ob;S.plan=[];o.workouts=Math.min(o.wd.length,4);obSizePlan();o.day=0;buzz(6);obGo('day')},
  obImport(){openImport()},
  obAdd(d){const day=S.plan[S.ob.day||0];if(!day)return;day.exercises.push({...mkEx(d.n,MUSCLES.includes(d.m)?d.m:(guessMus(d.n)||'Other'),3,8,90,12)});
    ui.obQ='';const q=$('#obQ');if(q)q.value='';autoNameDays();buzz(8);save();obRender();setTimeout(()=>{const l=$('#obList .ob-item:last-child');if(l){l.classList.add('add');l.scrollIntoView({block:'nearest',behavior:'smooth'})}},20)},
  obRm(d){const day=S.plan[S.ob.day||0];day.exercises.splice(+d.j,1);autoNameDays();buzz(6);save();obRender()},
  obRename(){S.ob.rename=true;save();obRender()},
  obRenameSave(){const v=($('#obDayName')||{}).value,d=S.plan[S.ob.day||0];if(v&&v.trim()){d.name=v.trim();d.customName=true;d.auto=false}S.ob.rename=false;autoNameDays();save();obRender()},
  obRenameAuto(){const d=S.plan[S.ob.day||0];d.customName=false;d.auto=true;S.ob.rename=false;autoNameDays();save();obRender()},
  obFinish(build){if(ui.obEnd||!S.ob)return;const nm=obFirst();ui.obEnd=true;obDone(build===true);obScene(nm)}
});
const openImport=()=>act.openImport();
document.addEventListener('input',e=>{if(e.target.id!=='libQ')return;ui.libQ=e.target.value;ui.libN=40;clearTimeout(ui.libT);ui.libT=setTimeout(libSet,60)});
document.addEventListener('input',e=>{if(e.target.id==='resetTxt'){const b=$('#resetGo');if(b)b.disabled=e.target.value.trim().toUpperCase()!=='DELETE'}});
document.addEventListener('input',e=>{if(!S.ob)return;const t=e.target;
  if(t.id==='obName'||t.id==='obMail'){S.ob[t.id==='obName'?'name':'email']=t.value;save();const b=$('#obNextBtn');if(b)b.disabled=!obWho();if(obMail(S.ob.email))$('#obMailE').hidden=true;const p=document.querySelectorAll('.ob-pic img')[1];if(p)p.style.opacity=obGlow()[0]}
  if(t.id==='obW'){const v=parseFloat(t.value.replace(',','.'));if(v>0)S.ob.kg=clamp(obUnit()==='lb'?v*0.45359237:v,30,250)}
  if(t.id==='obH'){const v=parseFloat(t.value);if(v>0)S.ob.cm=clamp(v,120,230)}
  if(t.id==='obQ'){ui.obQ=t.value;const run=()=>{const r=$('#obRes');if(r)r.innerHTML=obResHTML(ui.obQ,ui.obQ.trim()&&LIB?searchLib(ui.obQ,{limit:8}).res:[])};if(!LIB)loadLib().then(run).catch(()=>{});run()}});
document.addEventListener('keydown',e=>{if(!S.ob||e.key!=='Enter')return;const t=e.target;if(t.id==='obDayName'){e.preventDefault();act.obRenameSave()}else if(t.id==='obName'&&!obMail(S.ob.email)){e.preventDefault();$('#obMail').focus()}else if(t.id==='obName'||t.id==='obMail'||t.id==='obW'||t.id==='obH'){e.preventDefault();t.blur()}});
document.addEventListener('focusout',e=>{if(!S.ob)return;if(e.target.id==='obMail'){S.ob.mailSeen=true;$('#obMailE').hidden=!S.ob.email||obMail(S.ob.email)}if(e.target.id==='obW')e.target.value=obKg();if(e.target.id==='obH')e.target.value=obCm();if(/^ob[WH]$/.test(e.target.id))save()});
/* hold minus or plus to keep going */
const obHold={used:false,t:0};
document.addEventListener('pointerdown',e=>{const b=S.ob&&e.target.closest('[data-a="obStep"]');obHold.used=false;clearTimeout(obHold.t);if(!b)return;let n=0;
  const go=()=>{obHold.used=true;obNudge(b.dataset.k,+b.dataset.d);if(n++%3===0)buzz(4);obHold.t=setTimeout(go,n>12?45:95)};obHold.t=setTimeout(go,420)});
['pointerup','pointercancel'].forEach(k=>document.addEventListener(k,()=>clearTimeout(obHold.t)));
/* drag to reorder exercises while building a day */
let OD=null;
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.ob-item .ob-grip');if(!g)return;const it=g.closest('.ob-item'),list=it.parentElement;e.preventDefault();
  OD={it,list,y0:e.clientY,from:+it.dataset.j,h:it.offsetHeight+8,items:[...list.querySelectorAll('.ob-item')]};it.classList.add('drag');try{g.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{if(!OD)return;const dy=e.clientY-OD.y0;OD.it.style.transform=`translateY(${dy}px)`;const to=Math.max(0,Math.min(OD.items.length-1,OD.from+Math.round(dy/OD.h)));
  OD.items.forEach((x,k)=>{if(x===OD.it)return;let s=0;if(OD.from<to&&k>OD.from&&k<=to)s=-OD.h;if(OD.from>to&&k<OD.from&&k>=to)s=OD.h;x.style.transform=s?`translateY(${s}px)`:''});OD.to=to});
document.addEventListener('pointerup',()=>{if(!OD)return;const o=OD;OD=null;o.items.forEach(x=>{x.style.transform='';x.classList.remove('drag')});
  if(o.to!=null&&o.to!==o.from){const day=S.plan[S.ob.day||0],[m]=day.exercises.splice(o.from,1);day.exercises.splice(o.to,0,m);autoNameDays();buzz(6);save();obRender()}});
document.addEventListener('pointercancel',()=>{if(!OD)return;OD.items.forEach(x=>{x.style.transform='';x.classList.remove('drag')});OD=null});

