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
const fmtD=s=>{const d=parseISO(s);return `${MON[d.getMonth()]} ${d.getDate()}`};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const weekStart=s=>{const d=parseISO(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return iso(d)};
const mmss=ms=>{const t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`};
const MUSCLES=['Chest','Back','Shoulders','Biceps','Triceps','Legs','Core','Other'];
const MCOL={Chest:'orange',Back:'teal',Shoulders:'lime',Biceps:'violet',Triceps:'pink',Legs:'yellow',Core:'teal',Other:'violet'};
const mdot=m=>`<span class="dot" style="background:var(--${MCOL[m]==='lime'?'accent':'c-'+(MCOL[m]||'violet')})"></span>`;

const ICONS={
 home:'<path d="M4 10.2c0-.6.3-1.2.8-1.6l6-4.6a2 2 0 0 1 2.4 0l6 4.6c.5.4.8 1 .8 1.6V19a2 2 0 0 1-2 2h-3v-5.5a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1V21H6a2 2 0 0 1-2-2z"/>',
 dumbbell:'<rect x="2.5" y="9" width="3" height="6" rx="1.2"/><rect x="5.5" y="6.5" width="3.5" height="11" rx="1.4"/><rect x="15" y="6.5" width="3.5" height="11" rx="1.4"/><rect x="18.5" y="9" width="3" height="6" rx="1.2"/><path d="M9 12h6"/>',
 grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
 plan:'<rect x="3.5" y="4.5" width="17" height="16" rx="4"/><path d="M8 2.8v3.4M16 2.8v3.4M3.5 9.5h17"/><path d="M7.5 13.5h.01M12 13.5h.01M16.5 13.5h.01M7.5 17h.01M12 17h.01"/>',
 chart:'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M8.5 16v-3.5M12 16V8M15.5 16v-5.5"/>',
 user:'<circle cx="12" cy="8" r="3.8"/><path d="M5 19.2c0-2.6 3.1-4.2 7-4.2s7 1.6 7 4.2c0 .9-.7 1.3-1.6 1.3H6.6c-.9 0-1.6-.4-1.6-1.3z"/>',
 calendar:'<rect x="3.5" y="4.5" width="17" height="16" rx="4"/><path d="M8 2.8v3.4M16 2.8v3.4M3.5 9.5h17"/>',
 flame:'<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-2.4 1.2-4.2 2.7-5.6.4-.4 1 0 1 .5 0 1.2.6 2.2 1.6 2.6C9.8 8.5 11 5.6 13.8 3.4c.4-.3 1 0 1 .5.1 2.6 1.4 4.3 2.7 5.8 1 1.2 1.5 2.7 1.5 4.6 0 3.9-3.1 6.7-7 6.7z"/>',
 trophy:'<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
 up:'<path d="m6 15 6-6 6 6"/>', down:'<path d="m6 9 6 6 6-6"/>',
 copy:'<rect x="8" y="8" width="14" height="14" rx="3"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
 trash:'<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
 download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><path d="M12 15V3"/>',
 upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><path d="M12 3v12"/>',
 clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>', menu:'<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>', chevR:'<path d="m9 18 6-6-6-6"/>', chevL:'<path d="m15 18-6-6 6-6"/>', chevD:'<path d="m6 9 6 6 6-6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 camera:'<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.4-2h5.8l1.4 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.4"/>', image:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 4.5-4.5 3 3 2-2L19 17"/>', cup:'<path d="M6.5 7h11l-1.3 11.2a2 2 0 0 1-2 1.8H9.8a2 2 0 0 1-2-1.8z"/><path d="M6 7h12M9.5 7l1-3h3"/>', pause:'<rect x="7" y="5" width="3.2" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="5" width="3.2" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
 play:'<path d="M8 5.6v12.8a1 1 0 0 0 1.5.9l10.2-6.4a1 1 0 0 0 0-1.8L9.5 4.7A1 1 0 0 0 8 5.6z" fill="currentColor" stroke="none"/>',
 dots:'<circle cx="5.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>', minus:'<path d="M5 12h14"/>', check:'<path d="M20 6 9 17l-5-5"/>',
 repeat:'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
 scale:'<path d="M6.5 3h11A3.5 3.5 0 0 1 21 6.5v11a3.5 3.5 0 0 1-3.5 3.5h-11A3.5 3.5 0 0 1 3 17.5v-11A3.5 3.5 0 0 1 6.5 3Z"/><path d="M8 9a5 5 0 0 1 8 0l-3 3"/>',
 pencil:'<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
 dots:'<circle cx="5.5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
 clock:'<circle cx="12" cy="12.5" r="8.5"/><path d="M12 8.5v4.2l2.6 1.6"/>',
 flag:'<path d="M4 22V4a1 1 0 0 1 1-1h12l-2 4 2 4H5"/>',
 layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
 heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 ruler:'<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2M11.5 9.5l2-2M8.5 6.5l2-2M17.5 15.5l2-2"/>',
 cake:'<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20M7 8v3M12 8v3M17 8v3"/>',
 bolt:'<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
 activity:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
 coach:'<path d="M12 3.5 13.6 8a1 1 0 0 0 .6.6l4.3 1.4-4.3 1.4a1 1 0 0 0-.6.6L12 16.5 10.4 12a1 1 0 0 0-.6-.6L5.5 10l4.3-1.4a1 1 0 0 0 .6-.6z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 chat:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
 send:'<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4z"/>'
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
/* Opening animation: the two bars glide in along the logo's 45° slant with a faint speed trail, their depth settles under them,
   one light shine crosses the F, then it lifts and fades into the app (~1.4 s, only when the app starts from closed).
   Developer options › Slow-motion logo plays it 3× slower. Phones set to reduce motion get the plain logo. */
function playSplash(){
  let sp=$('#splash');
  if(!sp){sp=document.createElement('div');sp.id='splash';sp.setAttribute('aria-hidden','true');document.body.appendChild(sp)}
  sp.getAnimations&&sp.getAnimations().forEach(a=>a.cancel());sp.classList.remove('out');
  if(!sp.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){
    sp.innerHTML=logoMark(120);setTimeout(()=>sp.classList.add('out'),450);setTimeout(()=>sp.remove(),850);return}
  const k=S.settings&&S.settings.splashSlow?3:1,EZ='cubic-bezier(.16,.84,.24,1)',A='style="fill:var(--accent)"';
  const bar=(d,c)=>`<g class="${c}"><path class="tr1" d="${d}" ${A} opacity="0"/><path class="tr2" d="${d}" ${A} opacity="0"/>
    <g class="core"><g class="dep"><path d="${d}" ${A}/><path d="${d}" fill="rgba(0,0,0,.42)"/></g><path d="${d}" ${A}/><path d="${d}" fill="url(#spg)"/></g></g>`;
  sp.innerHTML=`<svg width="120" height="120" viewBox="193 192 640 640" style="overflow:visible"><defs>
    <linearGradient id="spg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <clipPath id="spc"><path d="${LOGO_D}"/></clipPath></defs>
    <g class="spw">${bar(LOGO_T,'bt')}${bar(LOGO_B,'bb')}<g clip-path="url(#spc)"><rect class="sh" x="-300" y="150" width="140" height="800" fill="#fff" opacity="0"/></g></g></svg>`;
  const q=s=>sp.querySelector(s),an=(el,kf,ms,dl=0,ez=EZ)=>el.animate(kf,{duration:ms*k,delay:dl*k,easing:ez,fill:'both'});
  const from='translate(-150px,150px)';
  const glide=(g,dl)=>{
    an(g.querySelector('.core'),[{opacity:0,transform:from},{opacity:1,offset:.35},{opacity:1,transform:'none'}],750,dl);
    an(g.querySelector('.tr1'),[{opacity:0,transform:from},{opacity:.22,offset:.3},{opacity:0,transform:'translate(-14px,14px)'}],760,dl+40);
    an(g.querySelector('.tr2'),[{opacity:0,transform:from},{opacity:.12,offset:.3},{opacity:0,transform:'translate(-34px,34px)'}],780,dl+80);
    an(g.querySelector('.dep'),[{transform:'none'},{transform:'none',offset:.55},{transform:'translate(0,14px)'}],900,dl)};
  glide(q('.bt'),0);glide(q('.bb'),110);
  an(q('.sh'),[{opacity:0,transform:'skewX(-35deg) translateX(0)'},{opacity:.3,offset:.3},{opacity:.3,offset:.7},{opacity:0,transform:'skewX(-35deg) translateX(1150px)'}],650,720,'ease-in-out');
  const w=q('.spw');w.style.transformOrigin='512px 512px';w.style.transformBox='view-box';
  an(w,[{transform:'scale(1)'},{transform:'scale(1.06)'}],300,1120,'cubic-bezier(.4,0,1,1)');
  an(sp,[{opacity:1},{opacity:0}],300,1120,'cubic-bezier(.4,0,1,1)').finished.then(()=>sp.remove()).catch(()=>{});
}
const I=(n,s=20)=>`<svg class="i${typeof ICONF!=='undefined'&&ICONF.has(n)?' f ic-'+n:''}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICONS[n]||''}</svg>`;

