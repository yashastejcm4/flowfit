/* ---------- feedback ---------- */
let toastT;
function toastBye(){const el=$('#toast'),t=el.firstElementChild;if(!t)return;clearTimeout(toastT);t.classList.add('bye');toastT=setTimeout(()=>{if(t.parentNode)t.remove()},210)}
function toast(msg,undo,label){
  const el=$('#toast');clearTimeout(toastT);
  toastPos(el);requestAnimationFrame(()=>requestAnimationFrame(()=>toastPos(el)));setTimeout(()=>toastPos(el),450);
  el.innerHTML=`<div class="toast"><span>${esc(msg)}</span>${undo?`<button id="undoBtn">${esc(label||'Undo')}</button>`:''}</div>`;
  if(undo) $('#undoBtn').onclick=()=>{buzz(10);undo();toastBye()};
  toastT=setTimeout(toastBye,undo?5000:2200);
}
const buzz=p=>{try{if(window.__buzz)return window.__buzz(p);navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let wake=null;
async function wakeOn(){try{wake=await navigator.wakeLock?.request('screen')}catch(e){}}
function wakeOff(){try{wake&&wake.release()}catch(e){}wake=null}
/* a number that changed: the new one rolls in from below when it went up, from above when it went down */
function bump(id,dir=1){const el=document.getElementById(id);if(!el||!MO.on())return;el.animate([{opacity:.15,translate:`0 ${dir>0?11:-11}px`},{opacity:1,translate:'0 0'}],{duration:240,easing:MO.ease})}


/* sit just above whatever is at the bottom (tab bar, workout panel, timer chip); with a panel open, go to the top */
function toastPos(el){const nv=document.querySelector('.navbar'),dk=document.querySelector('#dock'),wd=dk&&dk.firstElementChild,wr=wd&&wd.offsetHeight?{height:wd.offsetHeight,top:innerHeight-parseFloat(getComputedStyle(dk).bottom)-wd.offsetHeight}:null,top=Math.min(nv?nv.getBoundingClientRect().top:innerHeight-90,wr&&wr.height?wr.top:1e9);el.classList.toggle('top',!!ui.sheet);el.style.setProperty('--toast-b',Math.max(16,Math.round(innerHeight-top+10))+'px')}
