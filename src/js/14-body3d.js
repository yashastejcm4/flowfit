/* ===== 3D body: a real 3D muscle model rendered ahead of time from 24 angles (every 15°).
   Dragging steps through the angles; letting go settles on front, side or back. Muscles are coloured on the phone
   from a muscle-group map, keeping the model's own light and shadow. Model: hpfrei/body-anatomy-3d-viewer (CC BY-SA 4.0). */
const B3={N:24,W:300,H:600,C:6,G:['base','Chest','Shoulders','Biceps','Triceps','Back','Core','Legs'],cache:new Map(),key:''};
function b3Load(){if(B3.p)return B3.p;B3.p=(async()=>{
  const ld=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
  const [a,b,v]=await Promise.all([ld('assets/body3d/body3d.webp'),ld('assets/body3d/body3d-ids.png'),fetch('assets/body3d/body3d.json').then(r=>r.json())]);B3.vec=v;
  const cv=document.createElement('canvas');cv.width=a.width;cv.height=a.height;const x=cv.getContext('2d',{willReadFrequently:true});
  x.drawImage(a,0,0);const da=x.getImageData(0,0,a.width,a.height).data;x.clearRect(0,0,a.width,a.height);x.drawImage(b,0,0);const db=x.getImageData(0,0,a.width,a.height).data;
  const n=a.width*a.height;B3.lum=new Uint8Array(n);B3.al=new Uint8Array(n);B3.ids=new Uint8Array(n);
  for(let i=0;i<n;i++){B3.lum[i]=da[i*4];B3.al[i]=da[i*4+3];B3.ids[i]=db[i*4]}
  B3.SW=a.width; /* the muscle map ships already smoothed, so the phone does no per-pixel clean-up */
  B3.ready=true;})().catch(()=>{B3.failed=true});return B3.p}
function cssRGB(v){const t=getComputedStyle(document.documentElement).getPropertyValue(v).trim();const m=t.match(/^#([0-9a-f]{6})$/i);
  if(m){const n=parseInt(m[1],16);return [n>>16&255,n>>8&255,n&255]}const r=t.match(/\d+(\.\d+)?/g);return r?r.slice(0,3).map(Number):[128,128,128]}
/* colours for this moment: one per group (from the card's level → gradient), plus the body */
function b3Style(fill,sel){const mix=(id)=>{const m={bmM0:['--bm-m0a','--bm-m0b'],bmM1:['--bm-m1a','--bm-m1b'],bmM2:['--bm-m2a','--bm-m2b'],bmM3:['--bm-m3a','--bm-m3b'],bmR0:['--bm-r0a','--bm-r0b'],bmR1:['--bm-r1a','--bm-r1b']}[id]||['--bm-m0a','--bm-m0b'];
    const a=cssRGB(m[0]),b=cssRGB(m[1]);return a.map((v,i)=>Math.round(v*.6+b[i]*.4))};
  const col=B3.G.map(g=>g==='base'?null:mix(fill(g))), body=(()=>{const a=cssRGB('--bm-body-a'),b=cssRGB('--bm-body-b');return a.map((v,i)=>Math.round(v*.55+b[i]*.45))})();
  const light=document.documentElement.dataset.theme==='light'||(!document.documentElement.dataset.theme||document.documentElement.dataset.theme==='auto')&&matchMedia('(prefers-color-scheme: light)').matches;
  return {col,body,sel:sel?B3.G.indexOf(sel):-1,part:ui.bmPart||null,light,key:JSON.stringify([col,body,sel,ui.bmPart||null,light])}}
function b3Frame(f,st){
  if(B3.key!==st.key){B3.cache.clear();B3.key=st.key}
  if(B3.cache.has(f))return B3.cache.get(f);
  const {W,H,C,SW}=B3,ox=(f%C)*W,oy=Math.floor(f/C)*H,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const x=cv.getContext('2d'),im=x.createImageData(W,H),o=im.data,ids=B3.ids,lum=B3.lum,al=B3.al,sel=st.sel,gain=st.light?1.12:1.5;
  for(let y=0;y<H;y++){let si=(oy+y)*SW+ox,di=y*W*4;for(let xx=0;xx<W;xx++,si++,di+=4){const a=al[si];if(!a)continue;const g=ids[si];
    const c=g>0&&g<8?st.col[g]:st.body;let k=lum[si]/255*gain;
    if(sel>0){if(g===sel)k*=st.light?.80:1.12;else if(g>0&&g<8)k*=st.light?.72:.7}
    o[di]=Math.min(255,c[0]*k);o[di+1]=Math.min(255,c[1]*k);o[di+2]=Math.min(255,c[2]*k);o[di+3]=a}}
  x.putImageData(im,0,0);B3.cache.set(f,cv);return cv}
const B3SNAP={front:0,side:4,back:12},B3SN=[0,4,12,20];
const b3Mod=f=>((f%24)+24)%24;
/* nearest resting angle to a frame (keeps the turn count, so turning stays continuous) */
function b3Snap(f){let best=0,bd=1e9;const base=Math.floor(f/24)*24;for(const k of [-24,0,24])for(const s of B3SN){const c=base+k+s,d=Math.abs(c-f);if(d<bd){bd=d;best=c}}return best}
function b3Next(f,dir){const c=b3Snap(f),i=B3SN.indexOf(b3Mod(c)),j=(i+dir+4)%4;let d=B3SN[j]-B3SN[i];if(dir>0&&d<=0)d+=24;if(dir<0&&d>=0)d-=24;return c+d}
function b3Side(f){const i=B3SN.indexOf(b3Mod(b3Snap(f)));return i===0?'front':i===2?'back':'side'}
function b3Draw(f){const cv=$('#b3cv');if(!cv||!B3.ready||!B3.st)return;const i=((Math.round(f)%B3.N)+B3.N)%B3.N;
  const st=$('.mstage');if(st&&!st.classList.contains('moving'))st.classList.add('moving');
  const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.drawImage(b3Frame(i,B3.st),0,0,cv.width,cv.height);
  /* motion blur: a soft sideways smear that follows how fast the body is turning */
  const now=performance.now(),dt=Math.max(8,now-(B3.lt||now-16)),sp=Math.abs(f-(B3.lf==null?f:B3.lf))/dt*1000;B3.lt=now;B3.lf=f;
  B3.bl=(B3.bl||0)*.6+Math.min(3.2,sp*.09)*.4;const g=$('#b3blurG');
  if(g){if(B3.bl>.25){g.setAttribute('stdDeviation',B3.bl.toFixed(2)+' 0');cv.style.filter='url(#b3blur)'}else cv.style.filter='none'}
  const tk=b3Snap(f);if(B3.tk!=null&&tk!==B3.tk&&BMT)buzz(4);B3.tk=tk;
  const sd=b3Side(f);document.querySelectorAll('.mside span').forEach(e=>e.classList.toggle('on',e.dataset.s===sd))}
/* at rest: the sharp traced drawing of front / side / back / other side, each muscle its own shape with a border */
const b3Sub=()=>B3.sub||(B3.sub=Object.fromEntries((B3.vec.sub||[]).map(([n,l,g])=>[n,{l,g}])));
function b3Svg(vi,st){const V=B3.vec.views[vi],S=b3Sub(),lift=st.light?1:1.45,rgb=(c,k=1)=>`rgb(${c.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')})`,edge=cssRGB('--bm-edge');
  const sel=st.sel>0?B3.G[st.sel]:null,part=st.part&&S[st.part]&&S[st.part].g===sel?st.part:null,isSel=p=>part?p.n===part:S[p.n]&&S[p.n].g===sel;
  /* trained muscles sit a touch muted in the body; the picked one is lit up and glows. The neck is never coloured. */
  const fillOf=p=>{const g=S[p.n]&&S[p.n].g,gi=B3.G.indexOf(g);if(gi<1||p.n==='neck'&&!isSel(p))return rgb(st.body,lift);const c=st.col[gi];return isSel(p)?rgb(c,1.22):rgb(c,sel?.74:.86)};
  const parts=V.parts.map(p=>`<path d="${p.d}" fill="${fillOf(p)}" fill-rule="evenodd" stroke="rgba(0,0,0,0)" stroke-width="9" class="b3p" data-a="bmPart" data-p="${p.n}"/>`).join('');
  const lines=V.parts.map(p=>`<path d="${p.d}"/>`).join(''),hp=sel?V.parts.filter(isSel):[],gc=sel?rgb(st.col[B3.G.indexOf(sel)],1.3):'';
  return `<svg class="b3svg" viewBox="0 0 600 1200" aria-hidden="true"><defs><clipPath id="b3clip"><path d="${V.sil}"/></clipPath>
      <filter id="b3glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs>
    <path d="${V.sil}" fill="${rgb(st.body,lift)}"/>${parts}
    ${hp.length?`<g class="b3glow" pointer-events="none" filter="url(#b3glow)" opacity="${st.light?.5:.85}" fill="${gc}">${hp.map(p=>`<path d="${p.d}" fill-rule="evenodd"/>`).join('')}</g>`:''}
    <image href="assets/body3d/shade${vi}.webp" width="600" height="1200" clip-path="url(#b3clip)" class="b3shade"/>
    <path d="${V.fine}" fill="none" stroke="${st.light?'rgba(40,40,40,.28)':'rgba(0,0,0,.42)'}" stroke-width=".8" stroke-linecap="round" pointer-events="none"/>
    <g fill="none" stroke="${rgb(edge)}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" pointer-events="none" opacity=".8">${lines}<path d="${V.sil}"/></g>
    ${hp.length?`<g class="b3glow" fill="none" stroke="${gc}" stroke-width="1.8" stroke-linejoin="round" opacity=".9" pointer-events="none">${hp.map(p=>`<path d="${p.d}"/>`).join('')}</g>`:''}</svg>`}
function b3Rest(){const st=$('.mstage'),box=$('.b3vec');if(!st||!box||!B3.ready||!B3.st)return;const f=Math.round(ui.b3f||0);
  const vi=B3SN.indexOf(b3Mod(f));if(vi<0){b3Draw(f);return}const k=vi+'|'+B3.st.key;
  if(box.dataset.k!==k){box.innerHTML=b3Svg(vi,B3.st);box.dataset.k=k}
  st.classList.remove('moving');B3.bl=0;B3.lf=null;const cv=$('#b3cv');if(cv)cv.style.filter='none';const sd=b3Side(f);document.querySelectorAll('.mside span').forEach(e=>e.classList.toggle('on',e.dataset.s===sd))}
function b3Go(to){let from=ui.b3f||0;let d=((to-from)%B3.N+B3.N)%B3.N;if(d>B3.N/2)d-=B3.N;const target=from+d;cancelAnimationFrame(B3.raf);
  if(!d||matchMedia('(prefers-reduced-motion: reduce)').matches){ui.b3f=target;b3Rest();return}
  const t0=performance.now(),dur=Math.min(700,260+Math.abs(d)*38),ease=t=>1-Math.pow(1-t,3);
  const step=now=>{const p=Math.min(1,(now-t0)/dur);ui.b3f=from+d*ease(p);b3Draw(ui.b3f);if(p<1)B3.raf=requestAnimationFrame(step);else{ui.b3f=target;b3Rest()}};B3.raf=requestAnimationFrame(step)}
/* glide from the current angle to a resting one, starting at the finger's speed and easing out */
function b3Glide(to,vf){const from=ui.b3f||0,d=to-from;cancelAnimationFrame(B3.raf);
  if(Math.abs(d)<.01||matchMedia('(prefers-reduced-motion: reduce)').matches){ui.b3f=to;b3Rest();return}
  let dur=Math.abs(vf)>.002&&Math.sign(vf)===Math.sign(d)?3*Math.abs(d)/Math.abs(vf):300+Math.abs(d)*40;dur=Math.max(320,Math.min(1100,dur));
  const t0=performance.now(),ease=t=>1-Math.pow(1-t,3);
  const step=now=>{const p=Math.min(1,(now-t0)/dur);ui.b3f=from+d*ease(p);b3Draw(ui.b3f);if(p<1)B3.raf=requestAnimationFrame(step);else{ui.b3f=to;b3Rest();buzz(6)}};B3.raf=requestAnimationFrame(step)}
function flipTo(side){b3Go(B3SNAP[side]!=null?B3SNAP[side]:0)}
const B3ZOOM={Chest:[.32,1.42],Shoulders:[.3,1.42],Biceps:[.34,1.36],Triceps:[.34,1.36],Back:[.35,1.36],Core:[.43,1.4],Legs:[.7,1.32]};
function b3ZoomCss(g){const z=g&&B3ZOOM[g];if(!z)return 'none';const [cy,sc]=z;return `translate3d(0,${(-(cy-.5)*sc*100).toFixed(2)}%,0) scale(${sc})`}
function b3Focus(){const el=$('.b3zoom'),st=$('.mstage');if(!el)return;const t=b3ZoomCss(ui.bmZoom);
  if(B3.zoomCur!==t){requestAnimationFrame(()=>{el.style.transform=t});B3.zoomCur=t}st&&st.classList.toggle('zoomed',t!=='none')}
function b3Mount(fill,sel){b3Focus();const cv=$('#b3cv');if(!cv)return;const go=()=>{if(!$('#b3cv'))return;B3.st=b3Style(fill,sel);
    const c=$('#b3cv');const r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);c.width=Math.round(r.width*dpr)||B3.W;c.height=Math.round(r.width*2*dpr)||B3.H;
    $('.mstage').classList.add('ok');ui.b3f=b3Snap(ui.b3f||0);b3Rest()};
  if(B3.ready)go();else b3Load().then(()=>{if(B3.ready)go();else render()})}
/* which muscle group is under a point on the canvas */

let BMT=null;
document.addEventListener('touchstart',e=>{const f=e.target.closest&&e.target.closest('.mstage');if(!f||e.touches.length>1||!B3.ready){BMT=null;return}cancelAnimationFrame(B3.raf);
  BMT={x:e.touches[0].clientX,y:e.touches[0].clientY,f:ui.b3f||0,w:f.offsetWidth||180,lock:null,moved:false,t:performance.now(),hist:[]}},{passive:true});
document.addEventListener('touchmove',e=>{if(!BMT)return;const t=e.touches[0],dx=t.clientX-BMT.x,dy=t.clientY-BMT.y;
  if(!BMT.lock&&Math.hypot(dx,dy)>8)BMT.lock=Math.abs(dx)>Math.abs(dy)?'x':'y';if(BMT.lock!=='x')return;
  if(e.cancelable)e.preventDefault();BMT.moved=true;ui.b3f=BMT.f-dx/BMT.w*12;const now=performance.now();BMT.hist.push([now,ui.b3f]);while(BMT.hist.length>2&&now-BMT.hist[0][0]>90)BMT.hist.shift();b3Draw(ui.b3f)},{passive:false});
document.addEventListener('touchend',e=>{if(!BMT)return;const b=BMT;BMT=null;const p=e.changedTouches[0]||{};
  if(!b.moved)return;
  ui.bmSwiped=Date.now();const h=b.hist,now=performance.now(),cur=ui.b3f||0;
  /* speed of the last ~90 ms, in frames per ms; projected like a scroll that coasts to a stop */
  let vf=0;if(h.length>1&&now-h[h.length-1][0]<80){const a=h[0],z=h[h.length-1];vf=(z[1]-a[1])/Math.max(8,z[0]-a[0])}
  let to=b3Snap(cur+vf*330);if(Math.abs(vf)>.012&&to===b3Snap(b.f))to=b3Next(b.f,vf>0?1:-1);
  b3Glide(to,vf)},{passive:true});
document.addEventListener('touchcancel',()=>{if(BMT){BMT=null;b3Go(b3Snap(ui.b3f||0))}},{passive:true});
/* tapping the body away from a muscle eases back out to the full body */
document.addEventListener('click',e=>{const st=e.target.closest&&e.target.closest('.mstage');if(!st||!ui.bmZoom||e.target.closest('.b3p,.b3out'))return;if(ui.bmSwiped&&Date.now()-ui.bmSwiped<400)return;act.bmZoomOut()});
const MSIDE={Chest:'front',Biceps:'front',Core:'front',Back:'back',Triceps:'back'};
