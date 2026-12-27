/* ---------- The Flowfit F ----------
   One shape on a triangular grid: 12 units wide, 12 rows, only 30° and 60° angles, one corner radius (art/brand/make_brand.py
   draws the icons from the same numbers). It takes the user's accent colour, with soft light coming in from its edges and no border.
   On the light theme it is plain black, because lime fades into white. */
const LOGO_P=[[0,0],[12,0],[10,4],[5,4],[11,8],[8,8],[6,12]];
function logoPath(P=LOGO_P,U=100,cx=700,cy=700){
  const p=P.map(([x,r])=>[cx+(x-5.9657)*U,cy+(r*.8660254-4.3471)*U]),n=p.length;let d='';
  for(let i=0;i<n;i++){
    const [px,py]=p[i],[ax,ay]=p[(i+n-1)%n],[bx,by]=p[(i+1)%n];
    let ux=ax-px,uy=ay-py,vx=bx-px,vy=by-py;const la=Math.hypot(ux,uy)||1,lb=Math.hypot(vx,vy)||1;ux/=la;uy/=la;vx/=lb;vy/=lb;
    const k=Math.tan(Math.acos(Math.max(-1,Math.min(1,ux*vx+uy*vy)))/2),t=Math.min(U/3/k,la/2,lb/2),r=(t*k).toFixed(1);
    d+=`${d?'L':'M'}${(px+ux*t).toFixed(1)} ${(py+uy*t).toFixed(1)}A${r} ${r} 0 0 ${(-ux)*vy-(-uy)*vx>0?1:0} ${(px+vx*t).toFixed(1)} ${(py+vy*t).toFixed(1)}`}
  return d+'Z'}
const LOGO_D=logoPath(),LOGO_BOX='100 100 1200 1200';
let logoN=0;
/* the F in its accent colour, a touch deeper to the lower right */
function logoFace(d=LOGO_D){const id='lf'+(++logoN);
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".8" y2="1"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs>
   <path class="lg-f" d="${d}" style="fill:var(--accent)"/><path class="lg-s" d="${d}" fill="url(#${id})"/>`}
/* the light on its edges: two blurs from the outline inwards, strongest at the top left */
function logoLight(){const id='ll'+(++logoN),fr=`M-400 -400H1800V1800H-400Z${LOGO_D}`,A='filterUnits="userSpaceOnUse" x="0" y="0" width="1400" height="1400"';
  return `<defs><clipPath id="${id}c"><path d="${LOGO_D}"/></clipPath>
    <linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="160" y1="265" x2="1000" y2="1135"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".8"/><stop offset=".75" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".62"/></linearGradient>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="1400"><rect width="1400" height="1400" fill="url(#${id}g)"/></mask>
    <filter id="${id}w" ${A}><feGaussianBlur stdDeviation="47"/></filter><filter id="${id}n" ${A}><feGaussianBlur stdDeviation="17"/></filter></defs>
   <g class="lg-l" clip-path="url(#${id}c)"><g mask="url(#${id}m)" fill="#fff" fill-rule="evenodd"><path d="${fr}" opacity=".62" transform="translate(10 13)" filter="url(#${id}w)"/><path d="${fr}" opacity=".95" transform="translate(4 5)" filter="url(#${id}n)"/></g></g>`}
const logoSvg=(size,body,c='')=>`<svg class="${c}" width="${size}" height="${size}" viewBox="${LOGO_BOX}" aria-hidden="true">${body}</svg>`;
function logoMark(size=28){return logoSvg(size,logoFace()+logoLight(),'logo')}

/* Opening animation (about 1.5 s, only when the app starts from closed). Only movement and opacity change, plus the outline in "cut".
   cut:   a plain triangle comes up, one cut opens in it and it becomes the F, then the light arrives on the edges
   light: the edges light up first in the dark, then the colour fills in
   glide: the F slides a short way up its own 60° slant and settles, then the light arrives
   Developer options › Slow-motion logo plays it 3× slower. Phones set to reduce motion get the plain logo. */
const SPLASH='cut';
const SPLASH_IN={
  cut(m,an,k){
    const from=[[0,0],[12,0],[10,4],[9.98,4.04],[8.02,7.96],[8,8],[6,12]] /* the cut slides in along row 4, the arm out along row 8 */,ps=m.querySelectorAll('.sp-f path[d]'),set=e=>{const d=logoPath(LOGO_P.map((p,i)=>p.map((v,j)=>from[i][j]+(v-from[i][j])*e)));ps.forEach(p=>p.setAttribute('d',d))};
    set(0);an(m,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],420);
    const T0=performance.now()+330*k,D=620*k,ease=x=>1-Math.pow(1-x,4);
    requestAnimationFrame(function f(t){if(!m.isConnected)return;const x=Math.max(0,Math.min(1,(t-T0)/D));set(ease(x));if(x<1)requestAnimationFrame(f)});
    an(m.querySelector('.sp-l'),[{opacity:0},{opacity:1}],520,640,'ease-out')},
  light(m,an){
    an(m,[{transform:'scale(.965)'},{transform:'none'}],1100);
    an(m.querySelector('.sp-l'),[{opacity:0},{opacity:1}],480,0,'ease-out');
    an(m.querySelector('.sp-f'),[{opacity:0},{opacity:1}],620,380,'ease-in-out')},
  glide(m,an){
    an(m,[{opacity:0,transform:'translate(-22px,38px)'},{opacity:1,offset:.4},{opacity:1,transform:'none'}],760);
    an(m.querySelector('.sp-l'),[{opacity:0},{opacity:1}],520,520,'ease-out')}
};
function playSplash(sp=$('#splash'),how=SPLASH,slow=S.settings&&S.settings.splashSlow?3:1){
  if(!sp){sp=document.createElement('div');sp.id='splash';sp.setAttribute('aria-hidden','true');document.body.appendChild(sp)}
  sp.getAnimations&&sp.getAnimations().forEach(a=>a.cancel());sp.classList.remove('out');
  sp.innerHTML=`<div class="sp-m">${logoSvg(132,logoFace(),'sp-f')}${logoSvg(132,logoLight(),'sp-l')}</div>`;
  if(!sp.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){setTimeout(()=>sp.classList.add('out'),450);setTimeout(()=>sp.remove(),850);return}
  const m=sp.firstElementChild,an=(el,kf,ms,dl=0,ez='cubic-bezier(.16,.84,.24,1)')=>el.animate(kf,{duration:ms*slow,delay:dl*slow,easing:ez,fill:'both'});
  SPLASH_IN[how](m,an,slow);
  an(sp,[{opacity:1},{opacity:0}],300,1280,'cubic-bezier(.4,0,1,1)').finished.then(()=>sp.remove()).catch(()=>{});
}
