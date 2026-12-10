/* ---------- feedback ---------- */
let toastT;
function toast(msg,undo,label){
  const el=$('#toast');clearTimeout(toastT);
  {const nv=document.querySelector('.navbar'),wd=document.querySelector('.wdock'),wr=wd&&wd.getBoundingClientRect(),top=Math.min(nv?nv.getBoundingClientRect().top:innerHeight-90,wr&&wr.height?wr.top:1e9);el.classList.toggle('top',!!ui.sheet);el.style.setProperty('--toast-b',Math.max(16,Math.round(innerHeight-top+10))+'px')}
  el.innerHTML=`<div class="toast"><span>${esc(msg)}</span>${undo?`<button id="undoBtn">${esc(label||'Undo')}</button>`:''}</div>`;
  if(undo) $('#undoBtn').onclick=()=>{buzz(10);undo();el.innerHTML=''};
  toastT=setTimeout(()=>el.innerHTML='',undo?5000:2200);
}
const buzz=p=>{try{if(window.__buzz)return window.__buzz(p);navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let wake=null;
async function wakeOn(){try{wake=await navigator.wakeLock?.request('screen')}catch(e){}}
function wakeOff(){try{wake&&wake.release()}catch(e){}wake=null}
function bump(id){const el=document.getElementById(id);if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}

