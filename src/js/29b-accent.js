/* ---------- Accent colour: 5 presets + a colour wheel, applied app-wide through CSS variables ---------- */
const ACCENTS=[['Lime','#dcf25b'],['Sky','#7dd3fc'],['Orange','#fb923c'],['Pink','#f9a8d4'],['Violet','#c4b5fd']];
const ACC_DEF='#dcf25b';
const accNow=()=>(S.settings&&S.settings.accent)||ACC_DEF;
const hexRgb=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const rgbHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
function lum(a){const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const [r,g,b]=a.map(f);return .2126*r+.7152*g+.0722*b}
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5),f(3),f(1)].map(x=>x*255)}
function rgb2hsv([r,g,b]){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;
  if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return [h,M?d/M:0,M]}
function applyAccent(){
  let st=document.getElementById('accentCss');const c=accNow();
  if(c===ACC_DEF){if(st)st.remove();return}
  if(!st){st=document.createElement('style');st.id='accentCss';document.head.appendChild(st)}
  const rgb=hexRgb(c),ink=contrast(rgb,[15,15,15])>=contrast(rgb,[255,255,255])?'#0f0f0f':'#ffffff';
  /* on light backgrounds, darken the colour until text in it reads well on white */
  let dk=rgb.slice();for(let i=0;i<20&&contrast(dk,[255,255,255])<4.5;i++)dk=dk.map(v=>v*.9);
  const L=`--accent-fg:${rgbHex(dk)};--accent-soft:rgba(${rgb},.2);--accent-line:rgba(${dk},.55)`;
  st.textContent=`:root:root:root{--accent:${c};--lime:${c};--accent-ink:${ink};--accent-fg:${c};--accent-soft:rgba(${rgb},.12);--accent-line:rgba(${rgb},.5)}
:root:root:root[data-theme="light"]{${L}}
@media (prefers-color-scheme: light){:root:root:root:not([data-theme="dark"]){${L}}}`;
}
function setAccent(c,keep){S.settings.accent=c;applyAccent();accSync();if(keep)save()}
/* update the open sheet in place while dragging, without a full render */
function accSync(){const c=accNow(),k=$('#accKnob'),w=$('#accWheel');
  document.querySelectorAll('.acc-pre button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
  const sw=$('#accHex');if(sw)sw.textContent=c.toUpperCase();
  if(k&&w){const [h,s]=rgb2hsv(hexRgb(c)),a=h*Math.PI/180,R=w.clientWidth/2;k.style.transform=`translate(${Math.sin(a)*s*R}px,${-Math.cos(a)*s*R}px)`;k.style.background=c}
  const d=$('#accDot');if(d)d.style.background=c}

SHEETS.accent=function(){const c=accNow();
  return sheetHead('App','Accent colour','accBack')+`<div class="sheet-body acc-body">
    <div class="acc-wheel" id="accWheel" role="slider" aria-label="Pick any colour" tabindex="0"><i class="acc-knob" id="accKnob" style="background:${c}"></i></div>
    <p class="acc-hex"><span>Selected</span><b id="accHex">${c.toUpperCase()}</b></p>
    <div class="acc-pre" role="group" aria-label="Preset colours">${ACCENTS.map(([n,h])=>`<button class="tap" data-a="accPick" data-c="${h}" aria-pressed="${h===c}" aria-label="${n}" style="--c:${h}"><i></i><span>${n}</span></button>`).join('')}</div>
    <button class="btn btn-primary btn-block tap" data-a="accBack">Done</button></div>`};

Object.assign(act,{
  openAccent(){buzz(8);openSheet('accent');setTimeout(accSync,30)},
  accBack(){ui.setSec='app';openSheet('settings')},
  accPick(d){buzz(8);setAccent(d.c,true)},
});
/* drag on the wheel: angle = hue, distance from centre = how strong the colour is */
(()=>{let drag=null;
  const pick=e=>{const w=$('#accWheel');if(!w)return;const r=w.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const s=Math.min(1,Math.hypot(x,y)/(r.width/2)),h=(Math.atan2(x,-y)*180/Math.PI+360)%360;setAccent(rgbHex(hsv2rgb(h,s,1)),false)};
  document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#accWheel')){drag=e.pointerId;e.preventDefault();pick(e)}});
  document.addEventListener('pointermove',e=>{if(drag===e.pointerId){e.preventDefault();pick(e)}},{passive:false});
  const end=e=>{if(drag===e.pointerId){drag=null;buzz(6);save()}};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
})();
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
/* ---------- Streak: the profile button opens into a fire pill now and then ---------- */
const STREAK_MILES=[3,7,14,21,30,50,75,100];
function streakPeek(n,ms,from){if(!n)return;clearTimeout(streakPeek.t);clearTimeout(streakPeek.t2);
  ui.streakShow={n:from!=null?from:n,until:Date.now()+ms};
  const paint=()=>document.querySelectorAll('.me-btn').forEach(b=>{b.classList.add('st-on');const x=b.querySelector('.me-st b');if(x)x.textContent=ui.streakShow.n});
  paint();
  if(from!=null&&from!==n)streakPeek.t2=setTimeout(()=>{if(!ui.streakShow)return;ui.streakShow.n=n;document.querySelectorAll('.me-st b').forEach(x=>{x.textContent=n;x.classList.remove('bump');void x.offsetWidth;x.classList.add('bump')});buzz(12)},900);
  streakPeek.t=setTimeout(()=>{ui.streakShow=null;document.querySelectorAll('.me-btn').forEach(b=>b.classList.remove('st-on'))},ms)}
Object.assign(act,{meTap(d){if(ui.streakShow&&Date.now()<ui.streakShow.until){const s=streaks();buzz(6);toast(`${s.cur} workout${s.cur===1?'':'s'} in a row · best ${s.best}`);return}act.nav({v:'profile'})}});
/* first open of the day */
setTimeout(()=>{const t=todayISO(),s=streaks();if(!s.cur||S.streakSeen===t||S.ob)return;S.streakSeen=t;save();streakPeek(s.cur,STREAK_MILES.includes(s.cur)?5000:3200)},1100);
