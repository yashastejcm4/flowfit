/* ---------- feedback ---------- */
let toastT;
function toastBye(){const el=$('#toast'),t=el.firstElementChild;if(!t)return;clearTimeout(toastT);t.classList.add('bye');toastT=setTimeout(()=>{if(t.parentNode)t.remove()},210)}
function toast(msg,undo,label){
  const el=$('#toast');clearTimeout(toastT);
const ok=!undo&&/^(Logged|Saved|Goals saved|Profile saved|Shake saved|Key saved|Backup saved|Workout updated|Added to)|\bsaved\b|\bupdated$/i.test(msg)&&!/couldn/i.test(msg);
  el.innerHTML=`<div class="toast">${ok?'<svg class="tdraw" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path pathLength="1" d="m5.5 12.6 4.3 4.3 8.9-9.4"/></svg>':''}<span>${esc(msg)}</span>${undo?`<button id="undoBtn">${esc(label||'Undo')}</button>`:''}</div>`;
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
