/* ---------- Accent colour: Flowfit red by default, 6 presets + a colour wheel, applied app-wide through CSS variables ---------- */
const ACCENTS=[['Lime','#dcf25b'],['Red','#e4484d'],['Sky','#7dd3fc'],['Orange','#fb923c'],['Pink','#f9a8d4'],['Violet','#c4b5fd']];
const ACC_DEF='#dcf25b';
const accNow=()=>(S.settings&&S.settings.accent)||ACC_DEF;
const hexRgb=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const rgbHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
function lum(a){const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};const [r,g,b]=a.map(f);return .2126*r+.7152*g+.0722*b}
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5),f(3),f(1)].map(x=>x*255)}
function rgb2hsv([r,g,b]){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;
  if(d){h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return [h,M?d/M:0,M]}
/* our exercise renders are lit in lime. A colour matrix turns exactly that lime into the accent and leaves every grey as it is,
   so one filter does the pictures and the videos (.xm from img/ex and .xv, see 61-renders.css) */
function exTint(c){let el=document.getElementById('exTint');document.documentElement.classList.toggle('extint',c!==ACC_DEF);if(c===ACC_DEF){if(el)el.remove();return}
  const L=[.895,1,.29],a=hexRgb(c),k=Math.max(...a)||1,A=a.map(v=>v/k),W=[1,1,1],X=[L[1]-L[2],L[2]-L[0],L[0]-L[1]];
  /* columns: grey stays, lime becomes the accent, the third direction stays */
  const inv=(p,q,r)=>{const d=p[0]*(q[1]*r[2]-r[1]*q[2])-q[0]*(p[1]*r[2]-r[1]*p[2])+r[0]*(p[1]*q[2]-q[1]*p[2]);
    return [[q[1]*r[2]-r[1]*q[2],r[0]*q[2]-q[0]*r[2],q[0]*r[1]-r[0]*q[1]],[r[1]*p[2]-p[1]*r[2],p[0]*r[2]-r[0]*p[2],r[0]*p[1]-p[0]*r[1]],[p[1]*q[2]-q[1]*p[2],q[0]*p[2]-p[0]*q[2],p[0]*q[1]-q[0]*p[1]]].map(v=>v.map(x=>x/d))};
  const I3=inv(W,L,X),m=[0,1,2].map(i=>[0,1,2].map(j=>(W[i]*I3[0][j]+A[i]*I3[1][j]+X[i]*I3[2][j]).toFixed(4)).join(' ')+' 0 0').join(' ')+' 0 0 0 1 0';
  if(!el){document.body.insertAdjacentHTML('beforeend','<svg id="exTint" width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="exTintF" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix/></filter></svg>');el=document.getElementById('exTint')}
  el.querySelector('feColorMatrix').setAttribute('values',m)}
function applyAccent(){
  let st=document.getElementById('accentCss');const c=accNow();
  try{if(c===ACC_DEF)localStorage.removeItem('flowfit.accent');else localStorage.setItem('flowfit.accent',c)}catch(e){} /* the launch logo reads this before the app's data is loaded */
  exTint(c);
  if(c===ACC_DEF){if(st)st.remove();return}
  const mx=(a,b,t)=>rgbHex(hexRgb(a).map((v,i)=>v*t+hexRgb(b)[i]*(1-t))),bm=(base,hi)=>`--bm-m1a:${mx(c,base,.38)};--bm-m1b:${mx(c,base,.26)};--bm-m2a:${mx(c,base,.7)};--bm-m2b:${mx(c,base,.55)};--bm-m3a:${mx(c,hi,.86)};--bm-m3b:${rgbHex(hexRgb(c))};--bm-glow:${c}`;
  if(!st){st=document.createElement('style');st.id='accentCss';document.head.appendChild(st)}
  /* white text whenever it reads well enough for bold labels (red, blue, violet…), near-black on light colours (lime, sky…) */
  const rgb=hexRgb(c),ink=contrast(rgb,[255,255,255])>=3?'#ffffff':'#0f0f0f';
  /* on light backgrounds, darken the colour until text in it reads well on white */
  let dk=rgb.slice();for(let i=0;i<20&&contrast(dk,[255,255,255])<4.5;i++)dk=dk.map(v=>v*.9);
  const L=`${bm('#e6e6e1','#ffffff')};--good:#177a49;--accent:${c};--lime:${c};--accent-ink:${ink};--accent-fg:${rgbHex(dk)};--accent-soft:rgba(${rgb},.2);--accent-line:rgba(${dk},.55)`;
  st.textContent=`:root:root:root:root{--accent:${c};--lime:${c};--accent-ink:${ink};--good:#57d08c;${bm('#3a3b3e','#ffffff')};--accent-fg:${c};--accent-soft:rgba(${rgb},.12);--accent-line:rgba(${rgb},.5)}
:root:root:root:root[data-theme="light"]{${L}}
@media (prefers-color-scheme: light){:root:root:root:root:not([data-theme="dark"]){${L}}}`;
}
function setAccent(c,keep){S.settings.accent=c;applyAccent();accSync();musRetint();if(keep){save();if(typeof natSync==='function')natSync()}}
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
  const end=e=>{if(drag===e.pointerId){drag=null;buzz(6);save();if(typeof natSync==='function')natSync()}};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
})();

/* ---------- Muscle pictures in the accent colour ----------
   Each picture ships grey (img/muscles/x.webp) with a mask of the worked muscle (img/muscles/tint/x.webp).
   We paint the masked part in the accent on a tiny canvas, keeping the shading, and cache it per colour.
   Until it's ready (a few ms) the grey picture shows, so nothing ever flashes the wrong colour. */
const MUS_T=new Map(),MUS_R=new Map();let musTAcc='';
function musT(src){const a=accNow();if(a!==musTAcc){musTAcc=a;MUS_T.clear()}
  const k=MUS_T.get(src);if(k&&k!==1)return k;if(!k){MUS_T.set(src,1);musQ=musQ.then(()=>libPause()).then(()=>musTint(src,a))}return src}
/* one picture at a time, between frames */
let musQ=Promise.resolve();
function musLoad(u){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u})}
async function musTint(src,a){try{
  const [b,m]=await Promise.all([musLoad(src),musLoad(src.replace('img/muscles/','img/muscles/tint/'))]);
  const w=b.naturalWidth,h=b.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const x=cv.getContext('2d',{willReadFrequently:true});
  x.drawImage(m,0,0,w,h);const M=x.getImageData(0,0,w,h).data;x.clearRect(0,0,w,h);
  x.drawImage(b,0,0);const D=x.getImageData(0,0,w,h),P=D.data;
  let s=0,n=0;for(let i=0;i<P.length;i+=4)if(M[i]>128&&P[i+3]){s+=P[i];n++}
  const ref=n?s/n:200,A=hexRgb(a);
  for(let i=0;i<P.length;i+=4){const wt=M[i]/255;if(!wt)continue;const k=P[i]/ref;
    for(let c=0;c<3;c++){const t=k<=1?A[c]*k:A[c]+(255-A[c])*Math.min(1,(k-1)*1.5);P[i+c]=P[i+c]*(1-wt)+t*wt}}
  x.putImageData(D,0,0);
  if(a!==musTAcc)return;const url=await new Promise(r=>cv.toBlob(b=>r(b?URL.createObjectURL(b):cv.toDataURL('image/png')),'image/png'));if(a!==musTAcc)return;MUS_T.set(src,url);MUS_R.set(url,src);
  document.querySelectorAll('img').forEach(im=>{if(im.getAttribute('src')===src||im.dataset.mo===src){im.dataset.mo=src;im.src=url}});
 }catch(e){if(a===musTAcc)MUS_T.set(src,src)}}
/* ---- pictures drawn with lime light (the Home figures): the lime part takes the accent colour, the grey stays grey ----
   A pixel is a mix of grey and lime. How much lime is in it is read from its colour, and only that share is swapped. */
const LIME_T=new Map();let limeAcc='';
function limeT(src){const a=accNow();if(a===ACC_DEF)return src;if(a!==limeAcc){limeAcc=a;LIME_T.forEach(v=>{if(v&&v!==1)URL.revokeObjectURL(v)});LIME_T.clear()}
  const k=LIME_T.get(src);if(k&&k!==1)return k;if(!k){LIME_T.set(src,1);limePaint(src,a)}return src}
async function limePaint(src,a){try{const b=await musLoad(src),w=b.naturalWidth,h=b.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);
  const D=x.getImageData(0,0,w,h),P=D.data,A=hexRgb(a),L=hexRgb(ACC_DEF),mx=Math.max(...A),lm=Math.max(...L),ln=(lm-Math.min(...L))/lm,k=Math.min(1,mx/lm),n=A.map(v=>v/mx*k);
  for(let i=0;i<P.length;i+=4){const r=P[i],g=P[i+1],q=P[i+2],v=r>g?r:g;if(v<6||q>=v)continue;const s=Math.min(1,(v-q)/v/ln);if(s<.04)continue;const u=1-s;P[i]=v*(u+s*n[0]);P[i+1]=v*(u+s*n[1]);P[i+2]=v*(u+s*n[2])}
  x.putImageData(D,0,0);const url=await new Promise(r=>cv.toBlob(z=>r(z?URL.createObjectURL(z):''),'image/webp',.9));if(!url||a!==limeAcc)return;LIME_T.set(src,url);
  document.querySelectorAll('.hero-pic img').forEach(im=>{if(im.getAttribute('src')===src||im.dataset.lime===src){im.dataset.lime=src;im._s=url;im.src=url}});for(const v in VSEC)VSEC[v]._h=null}catch(e){}}
/* after a colour change, repaint the pictures already on screen */
function musRetint(){const imgs=[...document.querySelectorAll('img')];
  imgs.forEach(im=>{const o=im.dataset.mo||MUS_R.get(im.getAttribute('src'));if(o)im.dataset.mo=o});MUS_R.clear();
  imgs.forEach(im=>{if(im.dataset.mo)musT(im.dataset.mo)})}
