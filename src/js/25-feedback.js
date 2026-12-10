/* ---------- feedback ---------- */
let toastT;
function toast(msg,undo,label){
  const el=$('#toast');clearTimeout(toastT);
  toastPos(el);requestAnimationFrame(()=>requestAnimationFrame(()=>toastPos(el)));setTimeout(()=>toastPos(el),450);
  el.innerHTML=`<div class="toast"><span>${esc(msg)}</span>${undo?`<button id="undoBtn">${esc(label||'Undo')}</button>`:''}</div>`;
  if(undo) $('#undoBtn').onclick=()=>{buzz(10);undo();el.innerHTML=''};
  toastT=setTimeout(()=>el.innerHTML='',undo?5000:2200);
}
const buzz=p=>{try{if(window.__buzz)return window.__buzz(p);navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let wake=null;
async function wakeOn(){try{wake=await navigator.wakeLock?.request('screen')}catch(e){}}
function wakeOff(){try{wake&&wake.release()}catch(e){}wake=null}
function bump(id){const el=document.getElementById(id);if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}


/* sit just above whatever is at the bottom (tab bar, workout panel, timer chip); with a panel open, go to the top */
function toastPos(el){const nv=document.querySelector('.navbar'),dk=document.querySelector('#dock'),wd=dk&&dk.firstElementChild,wr=wd&&wd.offsetHeight?{height:wd.offsetHeight,top:innerHeight-parseFloat(getComputedStyle(dk).bottom)-wd.offsetHeight}:null,top=Math.min(nv?nv.getBoundingClientRect().top:innerHeight-90,wr&&wr.height?wr.top:1e9);el.classList.toggle('top',!!ui.sheet);el.style.setProperty('--toast-b',Math.max(16,Math.round(innerHeight-top+10))+'px')}
