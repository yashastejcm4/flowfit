/* ---------- utils ---------- */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const todayISO=()=>iso(new Date());
const parseISO=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parseISO(s);d.setDate(d.getDate()+n);return iso(d)};
const diffDays=(a,b)=>Math.round((parseISO(b)-parseISO(a))/864e5);
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const fmtD=s=>{const d=parseISO(s);return `${d.getDate()} ${MON[d.getMonth()]}`};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const weekStart=s=>{const d=parseISO(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)};
const mmss=ms=>{const t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`};
const MUSCLES=['Chest','Back','Shoulders','Biceps','Triceps','Legs','Core','Other'];
const MCOL={Chest:'orange',Back:'teal',Shoulders:'lime',Biceps:'violet',Triceps:'pink',Legs:'yellow',Core:'teal',Other:'violet'};
const mdot=m=>`<span class="dot" style="background:var(--${MCOL[m]==='lime'?'accent':'c-'+(MCOL[m]||'violet')})"></span>`;

const ICONS={
 menu:'<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>', pause:'<rect x="7" y="5" width="3.2" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="5" width="3.2" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
 play:'<path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.2-6.4a1 1 0 0 0 0-1.8L9.5 4.7A1 1 0 0 0 8 5.6z" fill="currentColor" stroke="none"/>',
 repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
 dots:'<circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
 bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
 coach:'<path d="M12 3.5 13.6 8a1 1 0 0 0 .6.6l4.3 1.4-4.3 1.4a1 1 0 0 0-.6.6L12 16.5 10.4 12a1 1 0 0 0-.6-.6L5.5 10l4.3-1.4a1 1 0 0 0 .6-.6z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
};
/* brand mark: the Flowfit F, drawn in the user's accent colour (red by default) with depth, centred in a square box */
const LOGO_T='M380 297 L768 297 Q792 297 775 314 L649 440 Q632 457 608 457 L486 457 C392 457 316 540 262 664 Q242 694 238 656 C248 470 282 300 380 297 Z',LOGO_B='M484 567 L666 567 Q690 567 673 584 L547 710 Q530 727 506 727 L324 727 Q300 727 317 710 L443 584 Q460 567 484 567 Z',LOGO_D=LOGO_T+' '+LOGO_B;
let logoN=0;
function logoMark(size=28){
  const id='lg'+(++logoN),A='style="fill:var(--accent)"';
  return `<svg class="logo" width="${size}" height="${size}" viewBox="193 192 640 640" aria-hidden="true"><defs>
   <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
   <clipPath id="${id}c"><path d="${LOGO_D}"/></clipPath>
   <filter id="${id}f" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#000" flood-opacity=".45"/></filter></defs>
   <g filter="url(#${id}f)"><path d="${LOGO_D}" transform="translate(0 14)" ${A}/><path d="${LOGO_D}" transform="translate(0 14)" fill="rgba(0,0,0,.42)"/><path d="${LOGO_D}" ${A}/><path d="${LOGO_D}" fill="url(#${id}g)"/></g>
   <path d="${LOGO_D}" transform="translate(0 8)" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="9" clip-path="url(#${id}c)"/>
   <path d="${LOGO_D}" transform="translate(0 -8)" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="9" clip-path="url(#${id}c)"/></svg>`;
}
/* Opening. The logo is on screen from the first instant (Android's launch screen, then the same logo in the page), so the
   animation is only the way out: one light shine crosses the F while it lifts and fades into the app, under half a second.
   It starts when Home is ready behind it. The app never waits for it.
   Developer options › Slow-motion logo plays it 3× slower. Phones set to reduce motion get a plain fade. */
function playSplash(){
  let sp=$('#splash');
  if(!sp){sp=document.createElement('div');sp.id='splash';sp.setAttribute('aria-hidden','true');sp.style.setProperty('--accent',accNow());sp.innerHTML=logoMark(120);document.body.appendChild(sp)}
  if(sp.dataset.on)return;sp.dataset.on=1;
  const m=sp.querySelector('svg'),end=()=>sp.remove();if(!m||!sp.animate){end();return}
  const k=S.settings&&S.settings.splashSlow?3:1,calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(end,1200*k); /* never leave it on top, even if the phone skips the animation */
  if(calm){sp.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=end;return}
  const c=m.querySelector('clipPath');
  if(c){m.insertAdjacentHTML('beforeend',`<g clip-path="url(#${c.id})"><rect x="-300" y="150" width="150" height="800" fill="#fff" opacity="0"/></g>`);
    m.lastElementChild.firstElementChild.animate([{opacity:0,transform:'skewX(-35deg) translateX(0)'},{opacity:.4,offset:.3},{opacity:.4,offset:.7},{opacity:0,transform:'skewX(-35deg) translateX(1150px)'}],{duration:380*k,easing:'ease-in-out',fill:'both'})}
  const y='translateY(var(--sy,0px))',o={duration:220*k,delay:230*k,easing:'cubic-bezier(.4,0,1,1)',fill:'both'};
  m.animate([{transform:y},{transform:y+' scale(1.06)'}],o);sp.animate([{opacity:1},{opacity:0}],o).onfinish=end;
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
const I=(n,s=20)=>`<svg class="i${typeof ICONF!=='undefined'&&ICONF.has(n)?' f ic-'+n:''}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICONS[n]||''}</svg>`;

