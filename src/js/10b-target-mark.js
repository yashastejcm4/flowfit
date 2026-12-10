/* ---------- Target mark: a star (one = app's maths, with a small one = AI) that morphs into the direction ---------- */
/* Every shape is a polygon resampled to the same number of points, so the star can flow into any arrow */
const TGM_N=48;
function tgmPoly(kind){
  const star=[[12,1.6],[14.4,9.6],[22.4,12],[14.4,14.4],[12,22.4],[9.6,14.4],[1.6,12],[9.6,9.6]];
  const arrow=[[12,3],[20.4,11.4],[15,11.4],[15,21],[12,21],[9,21],[9,11.4],[3.6,11.4]];
  const plus=[[12,3.2],[14.6,3.2],[14.6,9.4],[20.8,9.4],[20.8,14.6],[14.6,14.6],[14.6,20.8],[9.4,20.8],[9.4,14.6],[3.2,14.6],[3.2,9.4],[9.4,9.4],[9.4,3.2]];
  return kind==='star'?star:kind==='plus'?plus:arrow}
const tgmRot=(pts,deg)=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return pts.map(([x,y])=>[12+(x-12)*c-(y-12)*s,12+(x-12)*s+(y-12)*c])};
function tgmResample(pts,N){const E=pts.map((p,i)=>{const q=pts[(i+1)%pts.length];return [p,q,Math.hypot(q[0]-p[0],q[1]-p[1])]}),L=E.reduce((t,e)=>t+e[2],0);
  let k=E.map(e=>Math.max(1,Math.round(e[2]/L*N)));let d=N-k.reduce((a,b)=>a+b,0);
  while(d!==0){const i=k.indexOf(d>0?Math.min(...k):Math.max(...k.filter(v=>v>1)));k[i]+=d>0?1:-1;d+=d>0?-1:1}
  const out=[];E.forEach(([p,q],i)=>{for(let j=0;j<k[i];j++){const t=j/k[i];out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return out}
const tgmD=pts=>'M'+pts.map(([x,y])=>x.toFixed(2)+' '+y.toFixed(2)).join('L')+'Z';
const TGM_ROT={up:0,hold:90,down:180,new:0};
const TGM={};
/* with the small AI star, the big shape sits a little lower-left so the two never touch */
const tgmFit=(pts,ai)=>ai?pts.map(([x,y])=>[10.4+(x-12)*.8,13.4+(y-12)*.8]):pts;
function tgmPaths(dir,ai){const id=dir+(ai?'a':'');if(TGM[id])return TGM[id];const r=TGM_ROT[dir]||0;
  /* the star starts at the point that becomes the arrow tip, so the morph flows instead of twisting */
  return TGM[id]={star:tgmD(tgmResample(tgmFit(tgmRot(tgmPoly('star'),r),ai),TGM_N)),end:tgmD(tgmResample(tgmFit(dir==='new'?tgmPoly('plus'):tgmRot(tgmPoly('arrow'),r),ai),TGM_N))}}
const TGM_MINI='M19 1.2 19.9 4.1 22.8 5 19.9 5.9 19 8.8 18.1 5.9 15.2 5 18.1 4.1Z';
const tgmSeen=new Set();
/* dir: up | hold | down | new;  ai: show the small star;  key: plays once per new target */
function tgMark(dir,ai,key,z=22){dir=dir in TGM_ROT?dir:'hold';const P=tgmPaths(dir,ai),play=!tgmSeen.has(key)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  return `<span class="tgm${ai?' ai':''}" style="--z:${z}px"${play?` data-play="${esc(key)}" data-dir="${dir}"`:''} aria-hidden="true"><svg viewBox="0 0 24 24"><path class="tgm-p" d="${play?P.star:P.end}"/>${ai?`<path class="tgm-m" d="${TGM_MINI}"/>`:''}</svg></span>`}
function tgmRun(){document.querySelectorAll('.tgm[data-play]').forEach(m=>{const key=m.dataset.play,dir=m.dataset.dir;m.removeAttribute('data-play');if(tgmSeen.has(key))return;tgmSeen.add(key);
  const p=m.querySelector('.tgm-p'),mini=m.querySelector('.tgm-m'),P=tgmPaths(dir,!!mini);if(!p||!p.animate)return;
  const OUT='cubic-bezier(.22,1,.36,1)',IO='cubic-bezier(.65,0,.35,1)';
  p.animate([{opacity:0,transform:'scale(.35) rotate(-60deg)'},{opacity:1,transform:'scale(1.06) rotate(6deg)',offset:.75},{opacity:1,transform:'none'}],{duration:420,easing:OUT,fill:'backwards'});
  try{const a=p.animate([{d:`path("${P.star}")`},{d:`path("${P.end}")`}],{duration:460,delay:640,easing:IO,fill:'forwards'});a.onfinish=()=>{p.setAttribute('d',P.end);a.cancel()}}catch(e){p.setAttribute('d',P.end)}
  p.animate([{transform:'none'},{transform:'scale(.9)'},{transform:'none'}],{duration:460,delay:640,easing:IO});
  if(mini)mini.animate([{opacity:0,transform:'scale(0)'},{opacity:1,transform:'scale(1.25)',offset:.6},{opacity:1,transform:'none'}],{duration:420,delay:140,easing:OUT,fill:'backwards'});
})}
if(window.MutationObserver)new MutationObserver(()=>{if(document.querySelector('.tgm[data-play]'))requestAnimationFrame(tgmRun)}).observe(document.documentElement,{childList:true,subtree:true});
/* which way an AI target goes, compared with last time */
function tgDir(e){const tg=e.tg;if(!tg)return 'hold';if(tg.kind==='up'||tg.kind==='hold'||tg.kind==='down'||tg.kind==='new')return tg.kind;
  const lp=lastPerf(e.name,todayISO());if(!lp)return 'new';const d=tg.w-lp.w;return d>0.01?'up':d<-0.01?'down':'hold'}
