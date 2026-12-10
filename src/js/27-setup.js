/* ================= first-run setup ================= */
/* Only on a fresh install (no plan, no workouts, no saved name). Resumes at the same step; every step but the name can be skipped. */
const OB_STEPS=['about','bmi','freq','pick','day','done'];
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
const OB_PLANS=d=>d<=1?[['Full body',['fullA']]]:d===2?[['Full body',['fullA','fullB']],['Upper / Lower',['upper','lower']]]
  :d===3?[['Push / Pull / Legs',['push','pull','legs']],['Full body',['fullA','fullB']],['Upper body only',['chestTri','backBi','shArms']]]
  :d===4?[['Upper / Lower',['upper','lower']],['Push / Pull / Legs',['push','pull','legs']],['Body-part split',['chestTri','backBi','shArms','legs']]]
  :[['Push / Pull / Legs',['push','pull','legs']],['Upper body only',['chestTri','backBi','shArms']],['Body-part split',['chestTri','backBi','shArms','legs']]];
const obExCount=ks=>ks.reduce((t,k)=>t+OBX[k][1].length,0);
function obActive(){
  if(S.ob) return true;
  if(S.setupDone) return false;
  if(!S.plan.length&&!S.sessions.length&&!S.profile.name&&!S.active){S.ob={step:'about'};return true}
  S.setupDone=true; return false;
}
const obUnit=()=>S.ob.wu||S.settings.unit||'kg';
const obHU=()=>S.ob.hu||'cm';
function obHasBody(){return S.ob.kg>0&&S.ob.cm>0}
function obDots(){const st=S.ob.step,list=OB_STEPS.filter(k=>k!=='bmi'||obHasBody()),i=list.indexOf(st);
  return `<div class="ob-dots" aria-label="Step ${i+1} of ${list.length}">${list.map((k,j)=>`<i class="${j<i?'past':j===i?'on':''}"></i>`).join('')}</div>`}
function obTop(back,skip){return `<div class="ob-top">${back?`<button class="ob-ic tap" data-a="obBack" aria-label="Back">${I('chevL',22)}</button>`:'<span class="ob-ic"></span>'}${obDots()}${skip?`<button class="ob-skip tap" data-a="obSkip">Skip</button>`:'<span class="ob-ic"></span>'}</div>`}
function obBMI(){const m=S.ob.cm/100;return S.ob.kg/(m*m)}
function obScreen(){
  const o=S.ob, st=o.step;
  if(st==='about'){const wu=obUnit(),hu=obHU(),kgV=o.kg?(wu==='lb'?Math.round(o.kg/0.45359237*10)/10:Math.round(o.kg*10)/10):'';
    const ft=o.cm?Math.floor(o.cm/2.54/12):'',inch=o.cm?Math.round(o.cm/2.54-Math.floor(o.cm/2.54/12)*12):'';
    return obTop(false,false)+`<div class="ob-body"><h1 class="ob-h">About you</h1><p class="ob-p">Your name is all we need. The rest helps the coach.</p>
      <label class="ob-l" for="obName">Name</label><input id="obName" class="field ob-f" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" value="${esc(o.name||'')}" placeholder="Your name">
      <div class="ob-row"><label class="ob-l" for="obW">Weight</label><div class="ob-seg" role="group" aria-label="Weight unit">${['kg','lb'].map(u=>`<button class="tap" aria-pressed="${wu===u}" data-a="obWU" data-v="${u}">${u}</button>`).join('')}</div></div>
      <input id="obW" class="field ob-f" inputmode="decimal" data-num="dec" enterkeyhint="next" value="${kgV}" placeholder="${wu==='lb'?'165':'75'}">
      <div class="ob-row"><label class="ob-l" for="${hu==='cm'?'obH':'obFt'}">Height</label><div class="ob-seg" role="group" aria-label="Height unit">${[['cm','cm'],['ft','ft-in']].map(([u,l])=>`<button class="tap" aria-pressed="${hu===u}" data-a="obHU" data-v="${u}">${l}</button>`).join('')}</div></div>
      ${hu==='cm'?`<input id="obH" class="field ob-f" inputmode="numeric" data-num="int" enterkeyhint="done" value="${o.cm?Math.round(o.cm):''}" placeholder="175">`
        :`<div class="ob-2"><div class="ob-u"><input id="obFt" class="field ob-f" inputmode="numeric" data-num="int" value="${ft}" placeholder="5"><span>ft</span></div><div class="ob-u"><input id="obIn" class="field ob-f" inputmode="numeric" data-num="int" value="${inch}" placeholder="9"><span>in</span></div></div>`}
      </div><div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext" id="obNextBtn" ${o.name&&o.name.trim()?'':'disabled'}>Next</button></div>`}
  if(st==='bmi'){const b=obBMI(),v=Math.round(b*10)/10,cat=b<18.5?'Underweight':b<25?'Normal':b<30?'Overweight':'Obese',pos=Math.max(2,Math.min(98,(b-15)/(40-15)*100));
    return obTop(true,true)+`<div class="ob-body"><h1 class="ob-h">Your BMI</h1>
      <div class="ob-bmi"><span class="ob-big tn">${v.toFixed(1)}</span><span class="ob-cat">${cat}</span></div>
      <div class="ob-bar" role="img" aria-label="BMI ${v.toFixed(1)}, ${cat}"><i style="flex:${18.5-15}"></i><i style="flex:${25-18.5}"></i><i style="flex:5"></i><i style="flex:10"></i><b style="left:${pos}%"></b></div>
      <div class="ob-ticks"><span>Under</span><span>Normal</span><span>Over</span><span>Obese</span></div>
      <p class="ob-p">BMI is a rough guide. If you lift, muscle can push it up.</p></div>
      <div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext">Next</button></div>`}
  if(st==='freq'){const d=o.days||0;
    return obTop(true,true)+`<div class="ob-body"><h1 class="ob-h">How many days a week do you train?</h1>
      <div class="ob-chips" role="group" aria-label="Days per week">${[1,2,3,4,5,6,7].map(n=>`<button class="ob-chip tap" aria-pressed="${d===n}" data-a="obDays" data-v="${n}">${n}</button>`).join('')}</div>
      <p class="ob-p" style="margin-top:14px">${d?`${d} day${d>1?'s':''} a week. Next, pick a ready plan or build your own.`:'You can change this any time.'}</p>
      <button class="link tap ob-imp" data-a="obImport">I already have a plan → Import</button></div>
      <div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext" ${d?'':'disabled'}>Next</button></div>`}
  if(st==='pick'){const P=OB_PLANS(o.days||3);
    return obTop(true,false)+`<div class="ob-body"><h1 class="ob-h">Pick a plan</h1><p class="ob-p">Sets, reps and weights are filled in for you. You can change anything later on the Plan tab.</p>
      <div class="ob-plans">${P.map(([name,ks],n)=>`<button class="ob-plan tap" data-a="obPlan" data-n="${n}"><span class="ob-pl-t"><b>${esc(name)}</b><small>${ks.length} workout${ks.length>1?'s':''} · ${obExCount(ks)} exercises</small></span><span class="ob-pl-d">${ks.map(k=>esc(OBX[k][0])).join(' → ')}</span></button>`).join('')}</div>
      <button class="link tap ob-own" data-a="obOwn">Build my own instead</button></div>`}
  if(st==='day'){const i=o.day||0,d=S.plan[i];if(!d){o.step='done';return obScreen()}const last=i>=S.plan.length-1;
    const q=ui.obQ||'',res=q.trim()&&LIB?searchLib(q,{limit:8}).res:[];
    return obTop(true,true)+`<div class="ob-body"><div class="ob-daydots">${S.plan.map((x,j)=>`<i class="${j===i?'on':j<i?'past':''}"></i>`).join('')}</div>
      <div class="ob-dayhead">${o.rename?`<input id="obDayName" class="field ob-f" value="${esc(d.name)}" enterkeyhint="done"><button class="btn btn-sm btn-primary tap" data-a="obRenameSave">Save</button><button class="btn btn-sm btn-ghost tap" data-a="obRenameAuto">Auto</button>`
        :`<h1 class="ob-h ob-dn" data-n="${esc(d.name)}">${esc(d.name)}</h1><button class="ob-ic tap" data-a="obRename" aria-label="Rename this day">${I('pencil',18)}</button>`}</div>
      <p class="ob-p">Day ${i+1} of ${S.plan.length}. Add the exercises you do on this day. Sets and reps can be changed later on the Plan tab.</p>
      <div class="ob-search">${I('search',18)}<input id="obQ" class="field ob-f" placeholder="Search exercises" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></div>
      <div class="ob-res" id="obRes">${obResHTML(q,res)}</div>
      <div class="ob-list" id="obList">${d.exercises.map((e,j)=>`<div class="ob-item" data-j="${j}"><span class="ob-grip" aria-hidden="true">${I('menu',18)}</span><div class="grow"><b>${esc(e.name)}</b><span>${mdot(e.muscle)}${esc(e.muscle)}</span></div><button class="ob-x tap" data-a="obRm" data-j="${j}" aria-label="Remove ${esc(e.name)}">${I('x',18)}</button></div>`).join('')||'<p class="ob-empty">No exercises yet. You can leave a day empty and fill it in later.</p>'}</div></div>
      <div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obNext">${last?'Finish':'Next day →'}</button></div>`}
  /* done */
  const n=S.plan.reduce((a,d)=>a+d.exercises.length,0),dpw=S.profile.freq||S.plan.length;
  return obTop(true,false)+`<div class="ob-body ob-doneb"><div class="ob-mark">${logoMark(64)}</div><h1 class="ob-h">You're set${S.profile.name?', '+esc(S.profile.name.split(' ')[0]):''}</h1>
    ${S.plan.length&&!n?'<p class="ob-sum">Your days have no exercises yet. Add them on the Plan tab, or go back and pick a ready plan.</p>':S.plan.length?`<p class="ob-sum">${S.plan.length}-day plan · ${dpw} day${dpw>1?'s':''} a week · ${n} exercise${n===1?'':'s'}</p><div class="ob-names">${S.plan.map(d=>`<span>${esc(d.name)}</span>`).join('<i>·</i>')}</div>`:'<p class="ob-sum">No plan yet. You can build one on the Plan tab any time.</p>'}</div>
    <div class="ob-foot"><button class="btn btn-primary btn-block ob-next tap" data-a="obFinish">${n?`Start ${esc((S.plan.find(hasEx)||S.plan[0]).name)}`:'Go to Home'}</button></div>`;
}
function obResHTML(q,res){if(!q.trim())return '';if(!LIB)return '<p class="ob-empty">Loading the exercise library…</p>';
  if(!res.length)return `<button class="ob-r tap" data-a="obAdd" data-n="${esc(q.trim())}" data-m="${esc(guessMus(q)||'Other')}"><b>Add “${esc(q.trim())}”</b><span>Not in the library · ${esc(guessMus(q)||'Other')}</span>${I('plus',18)}</button>`;
  return res.map(({r})=>`<button class="ob-r tap" data-a="obAdd" data-n="${esc(r.name)}" data-m="${esc(r.mus==='Other'?(guessMus(r.name)||'Other'):r.mus)}"><b>${esc(r.name)}</b><span>${esc(r.mus)}${r.eq?' · '+esc(r.eq):''}</span>${I('plus',18)}</button>`).join('')}
function obReadAbout(){const o=S.ob,n=$('#obName');if(!n)return;o.name=n.value;
  const w=parseFloat(($('#obW')||{}).value);o.kg=w>0?(obUnit()==='lb'?w*0.45359237:w):0;
  if(obHU()==='cm'){const h=parseFloat(($('#obH')||{}).value);o.cm=h>0?h:0}else{const f=parseFloat(($('#obFt')||{}).value)||0,i=parseFloat(($('#obIn')||{}).value)||0;o.cm=f||i?(f*12+i)*2.54:0}
  if(o.kg&&(o.kg<25||o.kg>350))o.kg=0;if(o.cm&&(o.cm<100||o.cm>250))o.cm=0}
function obSizePlan(){const o=S.ob,w=o.workouts||0;
  while(S.plan.length<w)S.plan.push({id:uid(),name:`Day ${S.plan.length+1}`,auto:true,exercises:[]});
  while(S.plan.length>w&&!S.plan.at(-1).exercises.length)S.plan.pop();
  autoNameDays()}
function obRender(){const el=$('#ob');if(!obActive()){if(el.innerHTML){el.innerHTML='';document.body.classList.remove('ob-on')}return false}
  document.body.classList.add('ob-on');const k=S.ob.step+':'+(S.ob.day||0)+':'+(S.ob.rename?1:0);const html=`<div class="ob-wrap">${obScreen()}</div>`;
  if(el.dataset.k!==k){el.innerHTML=html;el.dataset.k=k;const w=el.firstElementChild;w.classList.add('ob-in');setTimeout(()=>w.classList.remove('ob-in'),400);
    setTimeout(()=>{const f=S.ob.step==='about'&&!S.ob.name?$('#obName'):S.ob.rename?$('#obDayName'):null;if(f)f.focus()},60)}
  else{const nm=el.querySelector('.ob-dn'),before=nm&&nm.dataset.n;patch(el,html);const nm2=el.querySelector('.ob-dn');if(nm2&&before!==nm2.dataset.n){nm2.classList.remove('swap');void nm2.offsetWidth;nm2.classList.add('swap')}}
  return true}
function obGo(step){S.ob.step=step;ui.obQ='';save();obRender();window.scrollTo(0,0)}
function obNextStep(){const o=S.ob,st=o.step;
  if(st==='about')return obGo(obHasBody()?'bmi':'freq');
  if(st==='bmi')return obGo('freq');
  if(st==='freq'){if(!o.days)return obGo('done');return obGo('pick')}
  if(st==='day'){if((o.day||0)<S.plan.length-1){o.day=(o.day||0)+1;return obGo('day')}return obGo('done')}}
function obPrevStep(){const o=S.ob,st=o.step;
  if(st==='bmi')return obGo('about');
  if(st==='freq')return obGo(obHasBody()?'bmi':'about');
  if(st==='pick')return obGo('freq');
  if(st==='day'){if(o.day>0){o.day--;return obGo('day')}return obGo('pick')}
  if(st==='done'){if(o.imported||!S.plan.length)return obGo('freq');if(o.tpl)return obGo('pick');o.day=S.plan.length-1;return obGo('day')}}
function obSaveAbout(){const o=S.ob;obReadAbout();S.profile.name=(o.name||'').trim();
  if(o.cm)S.profile.height=Math.round(o.cm);
  if(o.kg){S.profile.weights=[{date:todayISO(),kg:Math.round(o.kg*10)/10}]}
  S.settings.unit=obUnit()}
const OB_ACT=({
  openSettings(d){ui.setSec=d.d;buzz(6);openSheet('settings')},
  obNext(){const st=S.ob.step;if(st==='about'){obReadAbout();if(!(S.ob.name||'').trim()){$('#obName').focus();return}obSaveAbout()}buzz(8);obNextStep()},
  obBack(){if(S.ob.step==='about')return;buzz(6);if(S.ob.step==='about')obReadAbout();obPrevStep()},
  obSkip(){const st=S.ob.step;buzz(6);if(st==='freq'){S.ob.days=0;return obGo('done')}if(st==='day'){S.ob.rename=false}obNextStep()},
  obWU(d){obReadAbout();S.ob.wu=d.v;save();obRender()},
  obHU(d){obReadAbout();S.ob.hu=d.v;save();obRender()},
  obDays(d){const n=+d.v;S.ob.days=n;S.ob.workouts=Math.min(S.ob.workoutsSet?S.ob.workouts:n,n);S.profile.freq=n;buzz(6);save();obRender()},
  obPlan(d){const o=S.ob,ks=OB_PLANS(o.days||3)[+d.n][1];
    S.plan=ks.map(k=>({id:uid(),name:OBX[k][0],auto:false,customName:true,exercises:OBX[k][1].map(([n,m,s,lo,hi,r])=>mkEx(n,m,s,lo,r,hi))}));
    o.tpl=true;buzz(12);obGo('done')},
  obOwn(){const o=S.ob;o.tpl=false;if(S.plan.length&&S.plan.some(d=>d.customName&&!d.auto))S.plan=[];o.workouts=Math.min(o.days||3,4);obSizePlan();o.day=0;buzz(6);obGo('day')},
  obWorkouts(d){if(!S.ob.days)return;S.ob.workouts=Math.min(+d.v,S.ob.days);S.ob.workoutsSet=true;buzz(6);save();obRender()},
  obImport(){openImport()},
  obAdd(d){const day=S.plan[S.ob.day||0];if(!day)return;day.exercises.push({...mkEx(d.n,MUSCLES.includes(d.m)?d.m:(guessMus(d.n)||'Other'),3,8,90,12)});
    ui.obQ='';const q=$('#obQ');if(q)q.value='';autoNameDays();buzz(8);save();obRender();setTimeout(()=>{const l=$('#obList .ob-item:last-child');if(l){l.classList.add('add');l.scrollIntoView({block:'nearest',behavior:'smooth'})}},20)},
  obRm(d){const day=S.plan[S.ob.day||0];day.exercises.splice(+d.j,1);autoNameDays();buzz(6);save();obRender()},
  obRename(){S.ob.rename=true;save();obRender()},
  obRenameSave(){const v=($('#obDayName')||{}).value,d=S.plan[S.ob.day||0];if(v&&v.trim()){d.name=v.trim();d.customName=true;d.auto=false}S.ob.rename=false;autoNameDays();save();obRender()},
  obRenameAuto(){const d=S.plan[S.ob.day||0];d.customName=false;d.auto=true;S.ob.rename=false;autoNameDays();save();obRender()},
  obFinish(){S.ob=null;S.setupDone=true;ui.view='workout';ui.sel=todayISO();if(S.plan.length&&hasEx(S.plan[0])){S.override={date:todayISO(),dayId:S.plan[0].id}}else S.override=null;S.active=null;
    document.body.classList.remove('ob-on');$('#ob').innerHTML='';$('#ob').dataset.k='';lastView=null;buzz([15,40,25]);render();window.scrollTo(0,0);
    if(S.profile.name)toast(`Welcome, ${S.profile.name.split(' ')[0]}`)}
});
const openImport=()=>act.openImport();
document.addEventListener('input',e=>{if(e.target.id!=='libQ')return;ui.libQ=e.target.value;ui.libN=40;clearTimeout(ui.libT);ui.libT=setTimeout(libSet,60)});
document.addEventListener('input',e=>{if(e.target.id==='resetTxt'){const b=$('#resetGo');if(b)b.disabled=e.target.value.trim().toUpperCase()!=='DELETE'}});
document.addEventListener('input',e=>{if(!S.ob)return;const t=e.target;
  if(t.id==='obName'){S.ob.name=t.value;const b=$('#obNextBtn');if(b)b.disabled=!t.value.trim()}
  if(t.id==='obQ'){ui.obQ=t.value;const run=()=>{const r=$('#obRes');if(r)r.innerHTML=obResHTML(ui.obQ,ui.obQ.trim()&&LIB?searchLib(ui.obQ,{limit:8}).res:[])};if(!LIB)loadLib().then(run).catch(()=>{});run()}});
document.addEventListener('keydown',e=>{if(!S.ob||e.key!=='Enter')return;const t=e.target;if(t.id==='obDayName'){e.preventDefault();act.obRenameSave()}else if(t.id==='obName'||t.id==='obW'||t.id==='obH'||t.id==='obIn'){e.preventDefault();const n=t.id==='obName'?$('#obW'):t.id==='obW'?($('#obH')||$('#obFt')):null;if(n)n.focus();else{t.blur();act.obNext()}}});
/* drag to reorder exercises while building a day */
let OD=null;
document.addEventListener('pointerdown',e=>{const g=e.target.closest&&e.target.closest('.ob-item .ob-grip');if(!g)return;const it=g.closest('.ob-item'),list=it.parentElement;e.preventDefault();
  OD={it,list,y0:e.clientY,from:+it.dataset.j,h:it.offsetHeight+8,items:[...list.querySelectorAll('.ob-item')]};it.classList.add('drag');try{g.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{if(!OD)return;const dy=e.clientY-OD.y0;OD.it.style.transform=`translateY(${dy}px)`;const to=Math.max(0,Math.min(OD.items.length-1,OD.from+Math.round(dy/OD.h)));
  OD.items.forEach((x,k)=>{if(x===OD.it)return;let s=0;if(OD.from<to&&k>OD.from&&k<=to)s=-OD.h;if(OD.from>to&&k<OD.from&&k>=to)s=OD.h;x.style.transform=s?`translateY(${s}px)`:''});OD.to=to});
document.addEventListener('pointerup',()=>{if(!OD)return;const o=OD;OD=null;o.items.forEach(x=>{x.style.transform='';x.classList.remove('drag')});
  if(o.to!=null&&o.to!==o.from){const day=S.plan[S.ob.day||0],[m]=day.exercises.splice(o.from,1);day.exercises.splice(o.to,0,m);autoNameDays();buzz(6);save();obRender()}});
document.addEventListener('pointercancel',()=>{if(!OD)return;OD.items.forEach(x=>{x.style.transform='';x.classList.remove('drag')});OD=null});

