/* ---------- The Flowfit F ----------
   One shape on a triangular grid: 12 units wide, 12 rows, only 30° and 60° angles, one corner radius. It is never shown from the front:
   logoView looks at it from the same place as the 3D logo's camera (turned 30°, 10° from below; art/brand/3d), so 2D and 3D match.
   art/brand/make_brand.py draws the notification icon and the flat marks from the same numbers.
   It takes the user's accent colour, with soft light coming in from its edges and no border.
   On the light theme it is plain black, because lime fades into white. */
const LOGO_P=[[0,0],[12,0],[10,4],[5,4],[11,8],[8,8],[6,12]];
/* a point of the flat shape (x in units, y in rows) to where the camera sees it, in units from the logo's balance point */
function logoView([x,r]){const X=x-5.966,h=4.347-r*.8660254,Y=X*-.5,f=42.5/(42.5+Y*.9848078+h*.1736482)*LOGO_Z;
  return [X*.8660254*f-LOGO_C[0],-(h*.9848078-Y*.1736482)*f-LOGO_C[1]]}
const LOGO_Z=1.0300,LOGO_C=[0.3038,-0.0293]; /* sized to look as big as the front-facing F did */
function logoPath(P=LOGO_P,U=100,cx=700,cy=700){
  const H=.8660254,p=P.map(([x,r])=>[x,r*H]),n=p.length,at=(x,y)=>{const v=logoView([x,y/H]);return (cx+v[0]*U).toFixed(1)+' '+(cy+v[1]*U).toFixed(1)};let d='';
  for(let i=0;i<n;i++){
    const [px,py]=p[i],[ax,ay]=p[(i+n-1)%n],[bx,by]=p[(i+1)%n];
    let ux=ax-px,uy=ay-py,vx=bx-px,vy=by-py;const la=Math.hypot(ux,uy)||1,lb=Math.hypot(vx,vy)||1;ux/=la;uy/=la;vx/=lb;vy/=lb;
    const h=Math.acos(Math.max(-1,Math.min(1,ux*vx+uy*vy)))/2,k=Math.tan(h),t=Math.min(1/3/k,la/2,lb/2),q=t-4/3*Math.tan((Math.PI-2*h)/4)*t*k; /* a round corner as one curve */
    d+=`${d?'L':'M'}${at(px+ux*t,py+uy*t)}C${at(px+ux*q,py+uy*q)} ${at(px+vx*q,py+vy*q)} ${at(px+vx*t,py+vy*t)}`}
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

/* Opening, "Cut": a plain triangle, one cut opens in it and it becomes the F, light arrives on the edges, and it lifts away.
   The triangle is on screen from the first instant: Android's launch screen shows it (scripts/splash-icon.mjs), then the page does
   (written into index.html by the build), so there is never a black screen. The cut plays when Home is ready behind it, about half a second.
   Developer options › Slow-motion logo plays it 3× slower. Phones set to reduce motion get a plain fade. */
const CUT_0=[[0,0],[12,0],[10,4],[9.98,4.04],[8.02,7.96],[8,8],[6,12]]; /* the cut slides in along row 4, the arm out along row 8 */
const cutPath=e=>logoPath(LOGO_P.map((p,i)=>p.map((v,j)=>CUT_0[i][j]+(v-CUT_0[i][j])*e)));
const launchMark=(size=132)=>logoSvg(size,logoFace(cutPath(0)),'sp-f');
function playSplash(){
  let sp=$('#splash');
  if(!sp){sp=document.createElement('div');sp.id='splash';sp.setAttribute('aria-hidden','true');sp.style.setProperty('--accent',accNow());sp.innerHTML=launchMark();document.body.appendChild(sp)}
  if(sp.dataset.on)return;sp.dataset.on=1;
  const f=sp.querySelector('.sp-f'),end=()=>sp.remove();if(!f||!sp.animate){end();return}
  const k=S.settings&&S.settings.splashSlow?3:1;
  setTimeout(end,1300*k); /* never leave it on top, even if the phone skips the animation */
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){sp.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=end;return}
  sp.insertAdjacentHTML('beforeend',logoSvg(132,logoLight(),'sp-l'));
  const l=sp.querySelector('.sp-l'),ps=f.querySelectorAll('path[d]'),T0=performance.now(),D=320*k;
  (function cut(t){if(!f.isConnected)return;const x=Math.max(0,Math.min(1,(t-T0)/D)),d=cutPath(1-Math.pow(1-x,3));ps.forEach(p=>p.setAttribute('d',d));if(x<1)requestAnimationFrame(cut)})(T0);
  l.animate([{opacity:0},{opacity:1}],{duration:200*k,delay:160*k,easing:'ease-out',fill:'both'});
  sp.animate([{opacity:1},{opacity:0}],{duration:200*k,delay:380*k,easing:'cubic-bezier(.4,0,1,1)',fill:'both'}).onfinish=end;
}
/* Home is drawn: hand over from Android's launch screen to the same logo in the page, then open */
async function openApp(){
  if(!$('#splash'))return;
  const P=isNative()&&window.Capacitor.Plugins||{},wait=ms=>new Promise(r=>setTimeout(r,ms));
  if(P.SplashScreen){
    /* the page is a little lower than the whole screen (status bar), so move the logo to where Android drew it */
    try{const n=P.FlowfitNative,r=n&&n.place&&await Promise.race([n.place(),wait(250)]);if(r&&Math.abs(r.dy)<80)$('#splash').style.setProperty('--sy',r.dy+'px')}catch(e){}
    try{P.SplashScreen.hide().catch(()=>{})}catch(e){}await wait(130)}
  await Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),wait(300)]);
  playSplash();
}
