/* ---- Plan: press and hold an exercise, then drag it to a new place ---- */
let DR=null;
function drRows(){return [...document.querySelectorAll('.exlist .exr')]}
/* press and hold lifts the row; it then follows the finger, the others slide out of its way, and the list scrolls near the edges */
function drArm(row,x,y){DR={row,y0:y,x0:x,sy0:scrollY,on:false,cy:y,t:setTimeout(()=>{if(!DR)return;
  const rows=drRows(),i=rows.indexOf(row);DR.rows=rows;DR.i=i;DR.to=i;DR.on=true;
  DR.mids=rows.map(r=>{const b=r.getBoundingClientRect();return b.top+scrollY+b.height/2});DR.h=row.getBoundingClientRect().height+1;
  row.classList.add('dragging');rows.forEach(r=>r!==row&&r.classList.add('shifting'));document.body.classList.add('drag-on');buzz(20);drPaint();drLoop()},320)}}
function drPaint(){const d=DR;if(!d||!d.on)return;
  const dy=(d.cy+scrollY)-(d.y0+d.sy0), c=d.mids[d.i]+dy;
  d.row.style.transform=`translate3d(0,${dy.toFixed(1)}px,0) scale(1.03)`;
  let to=d.i;d.mids.forEach((m,k)=>{if(k<d.i&&c<m)to=Math.min(to,k);if(k>d.i&&c>m)to=Math.max(to,k)});
  if(to!==d.to){d.to=to;buzz(6)}
  d.rows.forEach((r,k)=>{if(k===d.i)return;const sh=k>d.i&&k<=to?-d.h:k<d.i&&k>=to?d.h:0;r.style.transform=sh?`translate3d(0,${sh}px,0)`:''})}
function drLoop(){if(!DR||!DR.on)return;const y=DR.cy,edge=110,bottom=innerHeight-150;
  let v=0;if(y<edge)v=-Math.ceil((edge-y)/9);else if(y>bottom)v=Math.ceil((y-bottom)/9);
  if(v){const before=scrollY;scrollBy(0,v);if(scrollY!==before)drPaint()}
  DR.raf=requestAnimationFrame(drLoop)}
function drMove(x,y){if(!DR)return false;
  if(!DR.on){if(Math.abs(y-DR.y0)>8||Math.abs(x-DR.x0)>8){clearTimeout(DR.t);DR=null}return false}
  DR.cy=y;if(!DR.pr)DR.pr=requestAnimationFrame(()=>{if(DR){DR.pr=0;drPaint()}});return true}
function drStartOk(t){if(ui.view!=='plan'||ui.sheet||!t.closest||t.closest('.more'))return null;return t.closest('.exlist .exr')}
document.addEventListener('touchstart',e=>{if(e.touches.length!==1){if(DR){clearTimeout(DR.t);if(!DR.on)DR=null}return}
  const row=drStartOk(e.target);if(!row)return;const p=e.touches[0];drArm(row,p.clientX,p.clientY)},{passive:true});
/* only the plan's own list may hold the page still (see 32-events.js) */
function drWatch(){document.querySelectorAll('#main [data-v="plan"] .exlist').forEach(l=>{if(l._tm)return;l._tm=1;l.addEventListener('touchmove',drTouch,{passive:false})})}
function drTouch(e){if(!DR)return;const p=e.touches[0];if(drMove(p.clientX,p.clientY)||(DR&&DR.on))e.preventDefault()}
document.addEventListener('touchend',()=>drEnd());document.addEventListener('touchcancel',()=>drEnd());
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button>0)return;const row=drStartOk(e.target);if(row)drArm(row,e.clientX,e.clientY)});
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')drMove(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')drEnd()});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.exlist .exr'))e.preventDefault()});
function drEnd(){if(!DR)return;clearTimeout(DR.t);cancelAnimationFrame(DR.raf);cancelAnimationFrame(DR.pr);const d=DR;DR=null;if(!d.on)return;
  document.body.classList.remove('drag-on');window.__drDropped=Date.now();S.seenDrag=true;
  /* settle the lifted row into its new slot, then commit the new order */
  const slot=d.mids[d.to]-d.mids[d.i];d.row.style.transition='transform .18s var(--ease)';d.row.style.transform=`translate3d(0,${slot}px,0)`;
  setTimeout(()=>{d.rows.forEach(r=>{r.style.transition='';r.style.transform='';r.classList.remove('shifting','dragging')});
    if(d.to!==d.i){const ex=S.plan[ui.planDay].exercises,[m]=ex.splice(d.i,1);ex.splice(d.to,0,m);refreshDraft();buzz(12);render()}},180)}
document.addEventListener('click',e=>{if(window.__drDropped&&Date.now()-window.__drDropped<400&&e.target.closest('.exlist')){e.stopPropagation();e.preventDefault()}},true);
/* ---- Android back gesture: closes the top layer first ---- */
let navDepth=0, ignorePop=0, dockTracked=false;
/* back-button stack: if a close is still unwinding, wait for it before adding the next layer */
let pendingPush=0;
function ovOpen(){if(ignorePop>0){pendingPush++;navDepth++;return}try{history.pushState({ov:1},'',location.href);navDepth++}catch(e){}}
function ovClosed(){if(navDepth>0){navDepth--;ignorePop++;try{history.back()}catch(e){ignorePop--}}}
window.addEventListener('popstate',()=>{
  if(ignorePop>0){ignorePop--;if(!ignorePop&&pendingPush>0){for(;pendingPush>0;pendingPush--)try{history.pushState({ov:1},'',location.href)}catch(e){}}return}
  if(navDepth>0){navDepth--;
    if(TOUR) TOUR.back();
    else if(ui.mdl&&ui.mdl.length) mdClose(true);
    else if(ui.qt) quoteClose(true);
    else if(ui.stk) closeStreak(true);
    else if(ui.reel) closeReel(true);
    else if(ui.sheet) closeSheet({fromPop:true});
    else if(S.ob&&S.ob.step!=='about') obPrevStep();
    else if(dockTracked){dockTracked=false;ui.dockOpen=false;ui.finish=null;renderDock()}}
});
/* full export: the whole app state, every Coach Q&A included; the sign-in is kept elsewhere and is never in here */
function backupText(){const o={...S,exportedAt:new Date().toISOString(),exportedFrom:'Flowfit'};delete o.active;if(S.active)o.activeWorkout=S.active;return JSON.stringify(o,null,1)}
const saveBackupFile=()=>fileOut(`flowfit-backup-${todayISO()}.json`,backupText());
async function fileOut(name,txt){
  try{if(window.__saveFile){await window.__saveFile(name,txt);return}}catch(e){toast('Couldn’t share the file. Copied instead.');try{await navigator.clipboard.writeText(txt)}catch(_){openSheet('backup')}return}
  try{const b=new Blob([txt],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('File saved')}catch(e){openSheet('backup')}
}
function grabSetup(){const u=ui.setup;if(!u)return;const v=(id,k)=>{const el=$('#'+id);if(el)u[k]=el.value};v('setupProtect','protect');v('setupGoalDate','goalDate');v('setupGoalText','goalText')}
/* ---- app updates: new builds are published as GitHub releases ---- */
const REPO='yashastejcm4/flowfit', UPDK='flowfit.update';
const myBuild=()=>+(window.FLOWFIT_BUILD||0);
const isNative=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const updInfo=()=>{try{return JSON.parse(localStorage.getItem(UPDK))||null}catch(e){return null}};
const updReady=()=>{const u=updInfo();return !!(u&&u.url&&myBuild()&&u.latest>myBuild())};
async function checkUpdate(manual){
  if(ui.updBusy)return; ui.updBusy=true; if(manual)render();
  try{const r=await fetchT(`https://api.github.com/repos/${REPO}/releases/${DEV?'latest':'tags/flowfit-app'}`,10000); if(!r.ok)throw 0;
    const j=await r.json(), n=parseInt(String(DEV?j.tag_name:(/build (\d+)/.exec(j.name||'')||[])[1]||'').replace(/\D/g,''),10)||0, a=(j.assets||[]).find(x=>/\.apk$/i.test(x.name));
    const u={checked:Date.now(),latest:n,url:a?a.browser_download_url:null}; try{localStorage.setItem(UPDK,JSON.stringify(u))}catch(e){}
    if(manual)toast(!myBuild()?'This is a test copy':n>myBuild()?`Version ${n} is ready to install`:'You’re on the latest version');
    else if(n>myBuild()&&myBuild())toast(`Flowfit ${n} is out. Update in Settings › Data`);
  }catch(e){if(manual)toast('Couldn’t check for updates. Check your connection.')}
  finally{ui.updBusy=false;render()}
}
function updLine(){
  const b=myBuild(), u=updInfo(), ready=updReady();
  const sub=ui.updBusy?'Checking…':ready?`Version ${u.latest} is ready. It downloads, then tap Install. Your data stays.`:b?`Version ${b}${u&&u.checked?' · up to date':''}`:'Test copy';
  return LI('App version',esc(sub),ready?`<button class="btn btn-primary btn-sm tap" style="flex:none" data-a="updInstall">Update</button>`:`<button class="btn btn-ghost btn-sm tap" style="flex:none" data-a="updCheck" ${ui.updBusy?'disabled':''}>Check</button>`);
}
/* index to move an exercise to when its machine is busy: right after the next one you haven't finished */
function nextOpenAfter(i){const a=S.active;if(!a)return 0;for(let k=i+1;k<a.exercises.length;k++){const x=a.exercises[k];if(!x.skipped&&x.sets.some(s=>!s.done))return k}return 0}
