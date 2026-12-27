/* ================= auto day names ================= */
/* Days are named from the muscles of their exercises unless renamed by hand (customName). */
const NAME_GROUP={chest:'Chest',lats:'Back',upperBack:'Back',traps:'Back',lowerBack:'Back',frontDelt:'Shoulders',sideDelt:'Shoulders',rearDelt:'RearDelts',biceps:'Biceps',forearms:'Biceps',triceps:'Triceps',
  abs:'Abs',obliques:'Abs',serratus:'Abs',quads:'Quads',adductors:'Quads',hams:'Hamstrings',glutes:'Glutes',calves:'Calves',shins:'Calves'};
const LEGS_G=['Quads','Hamstrings','Glutes','Calves'],UPPER_G=['Chest','Back','Shoulders','RearDelts','Biceps','Triceps'];
const G_LABEL={Chest:'Chest',Back:'Back',Shoulders:'Shoulders',RearDelts:'Shoulders',Biceps:'Biceps',Triceps:'Triceps',Abs:'Abs',Quads:'Legs',Hamstrings:'Legs',Glutes:'Glutes',Calves:'Calves'};
function exNameGroup(e){const m=exMus(e.name,e.muscle),p=(m.p||[])[0];if(p&&NAME_GROUP[p])return NAME_GROUP[p];
  return {Chest:'Chest',Back:'Back',Shoulders:'Shoulders',Biceps:'Biceps',Triceps:'Triceps',Legs:'Quads',Core:'Abs'}[e.muscle]||null}
function comboName(gs){const set=new Set(gs),has=g=>set.has(g),only=a=>gs.every(g=>a.includes(g)),n=gs.length;
  if(!n)return null;
  const legs=gs.filter(g=>LEGS_G.includes(g)),upper=gs.filter(g=>UPPER_G.includes(g));
  if(n===1){const g=gs[0];return {Biceps:'Arms',Triceps:'Arms',Quads:'Legs',Hamstrings:'Legs',RearDelts:'Shoulders'}[g]||G_LABEL[g]}
  if(legs.length&&upper.length&&legs.length+upper.length>=3)return 'Full Body';
  if(only(['Biceps','Triceps']))return 'Arms';
  if(only(['Shoulders','Biceps','Triceps'])&&has('Shoulders'))return 'Shoulders & Arms';
  if(only(['Chest','Shoulders','Triceps'])&&has('Chest')&&has('Shoulders')&&has('Triceps'))return 'Push';
  if(only(['Back','Biceps','RearDelts'])&&has('Back')&&has('RearDelts'))return 'Pull';
  if(only(['Back','Biceps']))return 'Back & Biceps';
  if(only(['Chest','Triceps']))return 'Chest & Triceps';
  if(only(LEGS_G)&&legs.length>=2)return 'Legs';
  if(only([...LEGS_G,'Abs'])&&has('Abs')&&legs.length>=1)return 'Lower Body';
  if(!legs.length&&has('Chest')&&has('Back')&&upper.length>=3)return 'Upper Body';
  if(only(['Chest','Back']))return 'Chest & Back';
  if(legs.length&&!upper.filter(g=>g!=='Shoulders'&&g!=='RearDelts').length&&(has('Shoulders')||has('RearDelts'))&&!has('Abs'))return 'Legs & Shoulders';
  return null}
function dayAutoName(d,i){const cnt=new Map();(d.exercises||[]).forEach(e=>{const g=exNameGroup(e);if(g)cnt.set(g,(cnt.get(g)||0)+1)});
  if(!cnt.size)return `Day ${i+1}`;
  let gs=[...cnt.keys()].sort((a,b)=>cnt.get(b)-cnt.get(a));       /* Map keeps add order, so ties stay in add order */
  const total=(d.exercises||[]).length;
  if(total>=4&&(!comboName(gs)||comboName(gs)==='Full Body')){const small=gs.filter(g=>cnt.get(g)===1);for(const g of small){const rest=gs.filter(x=>x!==g);if(rest.length&&comboName(rest)){gs=rest;break}}}
  const c=comboName(gs);if(c)return c;
  const a=G_LABEL[gs[0]],b=G_LABEL[gs.find(g=>G_LABEL[g]!==a)]||null;return b?`${a} & ${b}`:a}
function autoNameDays(){const auto=S.plan.map((d,i)=>d.auto&&!d.customName?dayAutoName(d,i):null);
  const groups={};auto.forEach((n,i)=>{if(n)(groups[n]=groups[n]||[]).push(i)});
  for(const [n,idx] of Object.entries(groups)){const clash=idx.length>1||S.plan.some((d,j)=>!auto[j]&&d.name===n);idx.forEach((i,k)=>{S.plan[i].name=clash&&!/^Day \d+$/.test(n)?`${n} ${String.fromCharCode(65+k)}`:n})}}

function render(){
  if(S.plan.some(d=>d.auto&&!d.customName))autoNameDays();
  sync(); applyTheme();
  if(obRender()){updateNav();return}
  if(guidesOn()&&!render.mq){render.mq=true;setTimeout(()=>{render.mq=false;const names=[...new Set([...(S.active?S.active.exercises.map(e=>e.name):[]),...S.plan.flatMap(d=>d.exercises.map(e=>e.name))])].filter(n=>{const m=M()[mkey(n)];return !LIB||needsMatch(m)});if(names.length)ensureMatches(names)},400)}
  const V={library:viewLibrary,workout:viewWorkout,plan:viewPlan,food:viewFood,progress:viewProgress,profile:viewProfile};
  /* each tab keeps its own built screen. Switching tabs swaps the kept screen in and only updates what changed,
     so pictures (exercise photos, muscles) never reload and nothing is rebuilt from scratch */
  if(ui.view==='library'&&lastView&&lastView!=='library')libTrim(VSEC.library);
  const main=$('#main'), html=V[ui.view]();
  if(lastView===null){for(const k in VSEC)delete VSEC[k]}
  let sec=VSEC[ui.view],moved=null;
  if(!sec){sec=document.createElement('section');sec.className='vsec';sec.dataset.v=ui.view;sec.innerHTML=html;sec._h=html;VSEC[ui.view]=sec}
  /* nothing changed since this screen was last drawn: skip the DOM diff entirely (the slowest part on phones) */
  else if((lastView!==ui.view||sec.parentNode!==main)&&sec._h!==html){patch(sec,html);sec._h=html}
  if(sec.parentNode!==main){
    /* put back on the page, its entry animations start by themselves; no measuring here, that would lay the screen out twice */
    sec.classList.add('enter'); main.replaceChildren(sec); slideSync(true); moEnter(sec,ui.view); if(typeof viewIn==='function')viewIn(ui.view); clearTimeout(render.t); render.t=setTimeout(()=>sec.classList.remove('enter'),1300);
  } else if(lastView===ui.view&&sec._h!==html){moved=moSnap(sec);patch(sec,html);sec._h=html}
  lastView=ui.view;
  heroShow();updateNav(); renderDock(); if(moved)moPlay(sec,moved); /* measured last, so the page is laid out once */ if(!render.look)save(); /* only looking around: nothing to write */ if(ui.view==='library')libObserve();
  if(ui.sheet&&LIVE_SHEETS.includes(ui.sheet)){const sh=$('#sheetRoot .sheet');if(sh)patch(sh,SHEETS[ui.sheet]())}
  if(ui.view==='progress'&&ui.ptab==='overview'&&coachReady()&&online()){const l=latestSession();if(l&&!reportFor()&&!ui.busy.report&&!ui.cerr.report&&ui.reportTried!==l.id){ui.reportTried=l.id;setTimeout(runReport,60)}}
}
function renderDock(){
  const dock=$('#dock'); let h='', shade=false;
  const nowOpen=ui.view==='workout'&&!!S.active&&(ui.dockOpen||!!ui.finish);
  if(nowOpen&&!dockTracked){dockTracked=true;ovOpen()} else if(!nowOpen&&dockTracked){dockTracked=false;ovClosed()}
  if(ui.view==='workout'&&S.active){h=dockWorkout();shade=ui.dockOpen||!!ui.finish}
  const kind=h?(h.startsWith('<div class="dock-btn')?'btn':'w'):'';
  if(dock.dataset.kind!==kind){const old=!h&&dock.querySelector('.dock.open'),g=old&&ui.view==='workout'&&MO.on()?old.cloneNode(true):null;dock.innerHTML=h;dock.dataset.kind=kind;
    if(g){g.classList.add('leave');g.inert=true;dock.appendChild(g);g.animate([{transform:'none'},{transform:'translateY(calc(100% + 110px))'}],{duration:280,easing:'cubic-bezier(.4,0,.8,.4)',fill:'forwards'}).onfinish=()=>g.remove()}}else if(h)patch(dock,h);
  $('#shade').classList.toggle('on',shade);
  requestAnimationFrame(padForDock);
}
/* leave room for the whole bottom panel (rest timer, Coach note…) so the last exercise can always scroll above it */
function padForDock(){heroFit();const el=$('#dock').firstElementChild, open=ui.view==='workout'&&(ui.dockOpen||!!ui.finish);
  let h=el?el.offsetHeight:0; if(open)h=Math.min(h,ui.dockPad||h); else ui.dockPad=h;
  const pb=h+130+'px',ap=$('#app');if(ap.style.paddingBottom!==pb)ap.style.paddingBottom=pb;
  const fl=$('#floor'),nv=document.querySelector('.navbar');if(fl&&nv){const top=(!open&&el&&!el.classList.contains('wdock')&&el.getBoundingClientRect().height)?el.getBoundingClientRect().top:nv.getBoundingClientRect().top;fl.style.height=Math.max(0,innerHeight-top+22)+'px'}}
if(window.ResizeObserver){const ro=new ResizeObserver(()=>padForDock());const watch=()=>{const el=$('#dock').firstElementChild;if(el&&el!==watch.el){if(watch.el)ro.unobserve(watch.el);ro.observe(el);watch.el=el}};new MutationObserver(watch).observe($('#dock'),{childList:true});watch()}

/* after the first screen shows, quietly build the other tabs in idle time so opening them later is instant */
function prebuildTabs(){const V={library:viewLibrary,plan:viewPlan,food:viewFood,progress:viewProgress,profile:viewProfile},todo=Object.keys(V).filter(v=>v!==ui.view&&!VSEC[v]);
  const step=(dl)=>{while(todo.length&&(!dl||dl.timeRemaining()>8)){const v=todo.shift();if(VSEC[v]||v===ui.view)continue;try{const h=V[v](),sec=document.createElement('section');sec.className='vsec';sec.dataset.v=v;sec.innerHTML=h;sec._h=h;VSEC[v]=sec}catch(e){}}
    if(todo.length)(window.requestIdleCallback||(f=>setTimeout(f,200)))(step,{timeout:3000})};
  (window.requestIdleCallback||(f=>setTimeout(f,800)))(step,{timeout:3000})}
setTimeout(()=>{if(typeof lastView!=='undefined'&&lastView)prebuildTabs()},1200);
setTimeout(()=>{try{heroWarm()}catch(e){}},700);
