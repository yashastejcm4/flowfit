/* ---------- Workout chip and coach bubble: drag, snap, swipe away; the exercise ⋯ menu ---------- */
/* swipe the coach bubble away (sideways or down) */
(()=>{let s=null;
  document.addEventListener('touchstart',e=>{const b=e.target.closest&&e.target.closest('#wbub');s=b?{b,x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,dy:0}:null;if(b)b.style.transition='none'},{passive:true});
  document.addEventListener('touchmove',e=>{if(!s)return;s.dx=e.touches[0].clientX-s.x;s.dy=Math.max(0,e.touches[0].clientY-s.y);const d=Math.max(Math.abs(s.dx),s.dy);
    s.b.style.transform=`translate(${s.dx}px,${s.dy}px)`;s.b.style.opacity=String(Math.max(.2,1-d/160))},{passive:true});
  document.addEventListener('touchend',()=>{if(!s)return;const b=s.b,far=Math.abs(s.dx)>60||s.dy>40;s=null;
    if(far){if(ui.coachSay)ui.coachSay.hid=true;b.style.transition='transform .2s ease-in,opacity .2s ease-in';b.style.transform+=' scale(.9)';b.style.opacity='0';setTimeout(()=>renderDock(),200)}
    else{b.style.transition='transform .25s cubic-bezier(.22,1,.36,1),opacity .25s';b.style.transform='';b.style.opacity=''}},{passive:true});
})();
/* drag the workout chip anywhere; on release it glides to the nearest side. A tap still opens the details from the bottom. */
Object.assign(act,{chipTap(){if(Date.now()-(ui.chipDragAt||0)<350)return;const c=$('#wchip');if(c&&c.animate)c.animate([{transform:'none'},{transform:'scale(.92)',opacity:.6}],{duration:140,easing:'ease-out'});setTimeout(()=>act.dockToggle(),90)}});
(()=>{let d=null;const host=()=>$('#dock');
  const setD=(x,y)=>{const h=host();if(h){h.style.setProperty('--cdx',x+'px');h.style.setProperty('--cdy',y+'px')}};
  document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#wchip');if(!c)return;const r=c.getBoundingClientRect();d={id:e.pointerId,x:e.clientX,y:e.clientY,r,on:false}});
  document.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.on){if(Math.hypot(dx,dy)<8)return;d.on=true;buzz(8);const w=$('.wdock');if(w)w.classList.add('drag')}
    e.preventDefault();setD(dx,dy)},{passive:false});
  const up=e=>{if(!d||e.pointerId!==d.id)return;const g=d;d=null;if(!g.on)return;ui.chipDragAt=Date.now();
    const c=$('#wchip'),now=c&&c.getBoundingClientRect();if(!now){setD(0,0);return}
    const cx=now.left+now.width/2,cy=now.top+now.height/2,nv=document.querySelector('.navbar'),homeY=(nv?nv.getBoundingClientRect().top:innerHeight-100)-16-now.height/2;
    /* near the bottom middle → back to its home spot; anywhere else → the nearest side at that height */
    if(Math.abs(cx-innerWidth/2)<innerWidth*.28&&Math.abs(cy-homeY)<120)delete S.settings.chipPos;
    else S.settings.chipPos={side:cx<innerWidth/2?'l':'r',y:+(cy/innerHeight).toFixed(3)};save();
    setD(0,0);const w=$('.wdock');if(w)w.classList.remove('drag');renderDock();
    const c2=$('#wchip');if(c2&&c2.animate){const r2=c2.getBoundingClientRect();c2.animate([{transform:`translate(${now.left-r2.left}px,${now.top-r2.top}px) scale(1.06)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})}
    buzz(6)};
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  addEventListener('resize',()=>{if(S.active&&S.active.started&&ui.view==='workout')renderDock()});
})();
/* the ⋯ menu closes when you tap anywhere else */
document.addEventListener('pointerdown',e=>{if(ui.woMenu==null)return;if(e.target.closest&&e.target.closest('.exm-w'))return;ui.woMenu=null;render()},true);
/* AI changed a planned set: slide the new numbers in from the right, once */
const chgSeen=new Set();
function chgRun(){document.querySelectorAll('.wv[data-chg]').forEach(el=>{const k=el.dataset.chg;el.removeAttribute('data-chg');if(chgSeen.has(k)||!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;chgSeen.add(k);
  el.animate([{transform:'translateX(22px)',opacity:0,color:'var(--accent-fg)'},{transform:'translateX(-2px)',opacity:1,color:'var(--accent-fg)',offset:.55},{transform:'none',opacity:1,color:'var(--accent-fg)',offset:.75},{transform:'none',opacity:1}],{duration:1400,easing:'cubic-bezier(.22,1,.36,1)'})})}
/* hide the floating coach bubble while the same words are visible in the exercise card */
function bubSync(){const b=$('#wbub');if(!b)return;const n=[...document.querySelectorAll('.note')].find(x=>{const r=x.getBoundingClientRect();return r.height&&r.top>60&&r.bottom<innerHeight-150});b.classList.toggle('gone',!!n)}
addEventListener('scroll',()=>requestAnimationFrame(bubSync),{passive:true});
if(window.MutationObserver)new MutationObserver(()=>requestAnimationFrame(()=>{bubSync();if(document.querySelector('.wv[data-chg]'))chgRun()})).observe(document.documentElement,{childList:true,subtree:true});
