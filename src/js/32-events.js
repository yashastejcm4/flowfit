/* ---------- events ---------- */
const TAPPABLE='.tap,.set';
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest(TAPPABLE); if(!b||b.disabled) return;
  const host=e.target.closest('.tap')||b;
  const r=host.getBoundingClientRect(), d=Math.max(r.width,r.height)*2.2, s=document.createElement('span');
  s.className='rip'; s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  host.appendChild(s); s.addEventListener('animationend',()=>s.remove()); setTimeout(()=>s.remove(),450);
  buzz(5);
},{passive:true});
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.classList.contains('xm')){t.classList.add('broken');const b=t.closest('.thumb,.xc-pic');if(b){b.classList.add('nopic');if(!b.querySelector('svg'))b.insertAdjacentHTML('beforeend',I('dumbbell',b.classList.contains('xc-pic')?36:20))}}},true);
Object.assign(act,OB_ACT);
document.addEventListener('load',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('xm')){t.classList.remove('broken');const v=t.closest('.mviewer');if(v)v.classList.add('lit')}},true);
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=act[el.dataset.a];if(f)f(el.dataset,el,e)});
document.addEventListener('change',e=>{const el=e.target.closest('[data-c]');if(el&&change[el.dataset.c])change[el.dataset.c](el.dataset,el)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(ui.qt)quoteClose();else if(ui.reel)closeReel();else if(ui.sheet)closeSheet();else if(ui.dockOpen||ui.finish){ui.dockOpen=false;ui.finish=null;renderDock()}}
  if(e.key==='Enter'&&e.target.matches('[data-c]'))e.target.blur();
  if(e.key==='Enter'&&e.target.id==='pickQ'){e.preventDefault();e.target.blur();return}
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.closest('.sheet')){const b=$('#sheetRoot .btn-primary');if(b&&!b.disabled){e.preventDefault();b.click()}}
});
document.addEventListener('input',e=>{
  const es=e.target.dataset&&e.target.dataset.es;if(es&&ui.editSess){const x=ui.editSess.ex[+e.target.dataset.i].sets[+e.target.dataset.j],v=parseFloat(e.target.value.replace(',','.'));if(es==='w')x.w=isFinite(v)?fromDisp(v):0;else x.r=isFinite(v)?Math.round(v):0}
  if(e.target.id==='exName'){const v=e.target.value,mu=$('#exMuscle'),gm=guessMus(v);const b=$('#exSug');if(b)b.innerHTML=exSugHTML(v);if(mu&&!mu.dataset.touched&&!ui.editEx){const f=b&&b.querySelector('[data-m]:not([data-m=""])');const g2=(f&&f.dataset.m!=='Other'&&f.dataset.m)||gm;if(g2&&MUSCLES.includes(g2))mu.value=g2}if(!LIB)loadLib().then(()=>{const b2=$('#exSug'),i=$('#exName');if(b2&&i)b2.innerHTML=exSugHTML(i.value)}).catch(()=>{});exSugOnline(v);exFormKind()}
  if(e.target.id==='pickQ'){ui.pickQ=e.target.value;ui.addSel=ui.swapSel=null;clearTimeout(ui.pickT);ui.pickT=setTimeout(renderSheet,70)}
  if(e.target.id==='impText'){ui.importText=e.target.value;const b=$('#parseBtn');if(b)b.disabled=!ui.importText.trim()}
  if(e.target.id==='mediaQ'&&LIB){ui.mediaQ=e.target.value;const q=ui.mediaQ.trim()||ui.mediaFor;$('#mlist').innerHTML=mlistHTML(mpickRes(q),q)}
});
document.addEventListener('input',e=>{const t=e.target,k=t.dataset&&t.dataset.num;if(!k)return;let v=t.value.replace(',','.').replace(k==='int'?/[^0-9]/g:/[^0-9.]/g,'');if(k==='dec'){const i=v.indexOf('.');if(i>=0)v=v.slice(0,i+1)+v.slice(i+1).replace(/\./g,'')}if(v!==t.value)t.value=v});
document.addEventListener('focusin',e=>{const t=e.target;if(!t.matches('input[data-num],.stp input'))return;document.body.classList.add('kb');setTimeout(()=>{try{t.select()}catch(_){}try{t.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},60);setTimeout(()=>{try{t.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}},420)});
document.addEventListener('focusout',e=>{if(e.target.matches('input[data-num],.stp input'))setTimeout(()=>{const a=document.activeElement;if(!a||!a.matches||!a.matches('input[data-num],.stp input'))document.body.classList.remove('kb')},80)});
/* swipe the day strip to change week */
/* ---- touch gestures ---- */
let G=null;
const pt=e=>e.touches?e.touches[0]||e.changedTouches[0]:e;
function scrolledInner(t,stop){for(let n=t;n&&n!==stop;n=n.parentElement){if(n.scrollHeight>n.clientHeight+2&&getComputedStyle(n).overflowY!=='visible'&&n.scrollTop>0)return true}return false}
/* reel swipe: the video slides inside the fixed frame and the next one peeks in; the page behind never scrolls */
let RY=null,RX=0,RT=0,RDY=0,RLOCK=null;
const reelCur=()=>$('#reelVp .reel-box.cur');
function reelSnap(){const b=reelCur(),p=$('#reelVp .reel-box.peek'),tr=`transform .32s ${REEL_EASE}`;
  if(b){b.style.transition=tr;b.style.transform=''}
  $('#reelVp')&&$('#reelVp').querySelectorAll('.reel-box.peek').forEach(p=>{const st=ui.reel,j=+p.dataset.j;p.style.transition=tr;p.style.transform=`translateY(${st&&j<st.i?-100:100}%)`})}
document.addEventListener('touchstart',e=>{const t=e.target;RLOCK=null;RDY=0;
  if(!ui.reel||ui.reel.sliding||!t.closest('#reelRoot .reel-vp')||t.closest('.reel-tl,.reel-mute,.reel-spd,.reel-yt,.reel-x,.reel-vote')||e.touches.length>1){RY=null;return}
  RY=e.touches[0].clientY;RX=e.touches[0].clientX;RT=Date.now();const b=reelCur();if(b)b.style.transition='none'},{passive:true});
/* Moves that may hold the page still are listened to only on the panels that need it. A page-wide listener of that kind makes
   every scroll wait for JavaScript. */
function reelMove(e){
  if(!ui.reel) return;
  if(e.target.closest&&e.target.closest('#reelRoot')&&e.cancelable) e.preventDefault();   /* keep the page still */
  if(RY==null) return; const p=e.touches[0], dy=p.clientY-RY, dx=p.clientX-RX;
  if(!RLOCK&&Math.hypot(dx,dy)>8) RLOCK=Math.abs(dy)>Math.abs(dx)?'y':'x';
  if(RLOCK!=='y') return;
  const st=ui.reel, n=st.list?st.list.length:0, ready=st.state==='ready'&&n>0, j=st.i+(dy<0?1:-1), has=ready&&j>=0&&j<n;
  RDY=dy; const b=reelCur(), d=has?dy:dy*0.28;
  if(b) b.style.transform=`translateY(${d}px)`;
  if(has){const pk=reelPeek(j,dy<0?1:-1);if(pk){pk.style.transition='none';pk.style.transform=`translateY(calc(${dy<0?100:-100}% + ${dy}px))`}}
}
function reelTouchEnd(cancel){
  if(RY==null||!ui.reel){RY=null;return}
  const st=ui.reel, dy=RDY, fast=Date.now()-RT<260&&Math.abs(dy)>28, n=st.list?st.list.length:0; RY=null;
  if(!cancel&&RLOCK==='y'&&(Math.abs(dy)>80||fast)){st.swipedAt=Date.now();
    const j=st.i+(dy<0?1:-1);
    if(st.state==='ready'&&j>=0&&j<n){reelGo(dy<0?1:-1)}
    else if(dy>0&&st.i===0){reelSnap();closeReel()}
    else reelSnap();
  } else reelSnap();
  RLOCK=null;RDY=0}
document.addEventListener('touchend',()=>reelTouchEnd(false),{passive:true});
document.addEventListener('touchcancel',()=>reelTouchEnd(true),{passive:true});
document.addEventListener('touchstart',e=>{
  if(e.touches.length>1){G=null;return}
  const p=e.touches[0], t=e.target;
  const sh=t.closest('#sheetRoot .sheet');
  if(sh&&ui.sheet){G={k:'sheet',el:sh,x0:p.clientX,y0:p.clientY,t0:Date.now(),head:!!t.closest('.sheet-head'),inner:scrolledInner(t,sh)||sh.scrollTop>0,on:false};return}
  const dk=t.closest('#dock .dock');
  if(dk){G={k:'dock',el:dk,x0:p.clientX,y0:p.clientY,t0:Date.now(),main:!!t.closest('.dock-main,.dock-grab'),inner:scrolledInner(t,dk),on:false};return}
  if(ui.view==='progress'&&!t.closest('.chips,.lc,.range,input,.tabs3,.mlist,.pr-strip,.mstage')){G={k:'ptab',x0:p.clientX,y0:p.clientY,t0:Date.now(),on:false};return}
  G=null;
},{passive:true});
const panelMove=e=>{
  if(!G) return; const p=e.touches[0], dx=p.clientX-G.x0, dy=p.clientY-G.y0;
  if(!G.on){
    if(Math.abs(dx)<8&&Math.abs(dy)<8) return;
    if(G.k==='ptab'){if(Math.abs(dx)>Math.abs(dy)*1.6)G.on=true;else{G=null;return}}
    else if(Math.abs(dx)>Math.abs(dy)){G=null;return}
    else if(G.k==='sheet'){if(dy>0&&(G.head||(!G.inner&&G.el.scrollTop<=0))){G.on=true;G.el.style.animation='none';G.el.style.transition='none';G.shade=$('#sheetRoot .shade');if(G.shade)G.shade.style.transition='none'}else{G=null;return}}
    else if(G.k==='dock'){if(G.main||(!G.inner&&dy>0))G.on=true;else{G=null;return}}
  }
  if(G.k==='sheet'){e.preventDefault();const d=dy>0?dy:dy/4,g=G;if(!g.h)g.h=g.el.offsetHeight||1;g.d=d;if(!g.raf)g.raf=requestAnimationFrame(()=>{g.raf=0;g.el.style.transform=`translate3d(0,${g.d}px,0)`;if(g.shade)g.shade.style.opacity=String(Math.max(0,1-Math.max(0,g.d)/g.h))})}
  else if(G.k==='dock'){e.preventDefault();const open=ui.dockOpen||!!ui.finish,g=G;g.d=open?clamp(dy,0,140):clamp(dy,-140,0);if(!g.raf)g.raf=requestAnimationFrame(()=>{g.raf=0;g.el.style.transition='none';g.el.style.transform=`translate3d(0,${(g.d*0.45).toFixed(1)}px,0)`})}
};
['#sheetRoot','#dock'].forEach(q=>$(q).addEventListener('touchmove',panelMove,{passive:false}));$('#main').addEventListener('touchmove',panelMove,{passive:true});
document.addEventListener('touchend',e=>{
  const g=G; G=null; if(!g||!g.on) return; if(g.raf){cancelAnimationFrame(g.raf);g.raf=0}
  const p=e.changedTouches[0], dx=p.clientX-g.x0, dy=p.clientY-g.y0, v=dy/Math.max(1,Date.now()-g.t0);
  if(g.k==='sheet'){
    const h=g.el.offsetHeight||1;
    if(dy>h*0.28||(v>0.55&&dy>40)){buzz(10);g.el.style.transition='transform .22s cubic-bezier(.3,0,.8,.15)';g.el.style.transform='translateY(100%)';if(g.shade){g.shade.style.transition='opacity .22s';g.shade.style.opacity='0'}setTimeout(()=>closeSheet(),200)}
    else{g.el.style.transition='transform .35s var(--spring)';g.el.style.transform='';if(g.shade){g.shade.style.transition='opacity .3s';g.shade.style.opacity=''}}
  } else if(g.k==='dock'){
    g.el.style.transition='transform .35s var(--spring)';g.el.style.transform='';
    const open=ui.dockOpen||!!ui.finish;
    if(!open&&(dy<-30||v<-0.4)){if(ui.sel!==todayISO()){act.dockToggle()}else setDock(true)}
    else if(open&&(dy>40||v>0.5)) setDock(false);
  } else if(g.k==='ptab'&&Math.abs(dx)>60){
    const order=['strength','overview','history'], i=order.indexOf(ui.ptab), j=clamp(i+(dx<0?1:-1),0,2);
    if(j!==i){buzz(8);act.ptab({v:order[j]})}
  }
},{passive:true});
document.addEventListener('touchcancel',()=>{if(G&&G.on&&G.el){G.el.style.transition='transform .3s var(--spring)';G.el.style.transform='';const sd=$('#sheetRoot .shade');if(sd)sd.style.opacity=''}G=null},{passive:true});
let sx=null;
document.addEventListener('touchstart',e=>{sx=e.target.closest('#week')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50){ui.sel=addDays(ui.sel,dx<0?7:-7);buzz(8);render()}},{passive:true});
$('#fileIn').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;
  const r=new FileReader();r.onload=()=>{ui.importText=String(r.result||'');const days=parsePlan(ui.importText);
    if(days.length){ui.parsed=days;ui.imp='preview';ui.impErr=''}else{ui.imp='paste';ui.impErr=`No exercises found in ${f.name}. Check the text below and fix the lines that list sets and reps.`}
    if(ui.sheet)renderSheet();else openSheet('import')};
  r.onerror=()=>{ui.impErr=`Couldn’t read ${f.name}. Try pasting its text instead.`;ui.imp='paste';renderSheet()};
  r.readAsText(f)});
$('#bkIn').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const t=$('#rsText');if(t){t.value=String(r.result||'');toast(`Loaded ${f.name}. Tap Replace to restore.`)}};r.readAsText(f)});
window.addEventListener('online',()=>{rerender();setTimeout(flushPending,1500);syncSoon(3000)});
setTimeout(()=>{try{if(myBuild()&&S.lastBuild!==myBuild()){ev('app-updated',`build ${S.lastBuild||'?'} → ${myBuild()}`);S.lastBuild=myBuild();save()}}catch(e){}syncSoon(1000)},6000);
/* look for a new build once a day, quietly */
setTimeout(()=>{const u=updInfo();if(isNative()&&myBuild()&&online()&&(!u||Date.now()-u.checked>20*36e5))checkUpdate(false)},4000);window.addEventListener('offline',rerender);
window.addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(VIEWS.includes(v)&&v!==ui.view){ui.view=v;render()}});
document.addEventListener('visibilitychange',()=>{
  const a=S.active, live=a&&a.started, w=live&&win(), now=Date.now();
  if(document.visibilityState==='hidden'){if(w&&!w.hiddenAt)w.hiddenAt=now;saveNow();return}
  if(w&&w.hiddenAt){const away=now-w.hiddenAt;w.off+=away;w.hiddenAt=null;
    const over=ui.restEnd?now-ui.restEnd:0;
    if(over>30000&&away>20000){const e=a.exercises.find(x=>x.id===focusId()),nx=e&&e.sets.find(x=>!x.done);
      coachSay(`Back with me? Rest ran ${mmss(over)} over. ${nx?`Next: ${fmtW(nx.w)} ${U()} × ${nx.r}${nx.rir!=null?', '+rirText(nx.rir):''}.`:'Let’s keep moving.'}`,e&&e.id,'app')}}
  if(live)wakeOn();render()});
document.addEventListener('pointerdown',()=>{const a=S.active;if(a&&a.started&&(ui.view!=='workout'||ui.sheet)){const w=win();if(w)w.taps++}},{passive:true,capture:true});

/* ticker */
setInterval(()=>{
  if(todayISO()!==ui.today){if(ui.sel===ui.today)ui.sel=todayISO();ui.today=todayISO();ui.curSet={};render();return}
  const a=S.active;navLive();
  if(a&&a.started){const t=mmss(wElapsed(a));document.querySelectorAll('[data-tick="el"],[data-tick="el2"]').forEach(n=>n.textContent=t)}
  if(ui.restEnd){const left=ui.restEnd-Date.now();
    if(left<=0){ui.restEnd=0;buzz([80,60,80]);navLive();if(ui.view==='workout')renderDock();toast('Rest over. Next set!');return}
    document.querySelectorAll('[data-tick="rest"]').forEach(r=>r.textContent=mmss(left));
    document.querySelectorAll('[data-tick="ring"]').forEach(c=>{const C=2*Math.PI*(+c.getAttribute('r')||19);c.setAttribute('stroke-dashoffset',(C*(1-left/ui.restTotal)).toFixed(1))})}
},1000);

if($('#splash'))playSplash();
restBack();buildNav(); render();
if(!tourSeen()&&!(S.active&&S.active.started))tourOpen(true);
addEventListener('resize',()=>requestAnimationFrame(()=>{padForDock();updateNav()}));
if(!TOUR&&!S.ob&&!S.profile.train&&!S.profile.trainSkip)setTimeout(()=>act.setupOpen(),600);
