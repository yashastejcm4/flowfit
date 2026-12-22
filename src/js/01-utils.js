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

