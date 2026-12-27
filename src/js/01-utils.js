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
 coach:'<path class="ic-bl" transform="translate(.4 .4) scale(.01526)" d="M188.9 368.6L184.7 356.7L185.8 342.3L193.4 329.1L205.4 321.0L217.7 318.6L762.3 318.6L774.6 321.0L786.6 329.1L794.2 342.3L795.3 356.7L791.1 368.6L629.6 648.3L625.6 653.9L620.4 658.6L614.2 662.2L607.5 664.3L600.8 665.0L379.2 665.0L372.5 664.3L365.8 662.2L359.6 658.6L354.4 653.9L350.4 648.3ZM1302.3 318.6L1314.6 321.0L1326.6 329.1L1334.2 342.3L1335.3 356.7L1331.1 368.6L1058.9 840.2L1050.6 849.7L1037.6 856.0L1022.4 856.0L1009.4 849.7L1001.1 840.2L839.6 560.4L836.8 554.2L835.3 547.3L835.3 540.2L836.8 533.3L839.6 527.1L950.4 335.3L954.4 329.7L959.6 325.0L965.8 321.4L972.5 319.3L979.2 318.6ZM788.9 1307.8L780.6 1317.3L767.6 1323.6L752.4 1323.6L739.4 1317.3L731.1 1307.8L458.9 836.2L454.7 824.3L455.8 809.9L463.4 796.8L475.4 788.6L487.7 786.2L810.8 786.2L817.5 786.9L824.2 789.1L830.4 792.7L835.6 797.4L839.6 802.9L895.0 898.8L950.4 994.7L953.2 1001.0L954.7 1007.8L954.7 1015.0L953.2 1021.9L950.4 1028.1Z"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'
};
/* the AI icon is the 3D blades themselves (01f-ai-mark.js), so it turns in 3D when tapped */
const I=(n,s=20)=>n==='coach'?aiMark(s).replace('class="aim"','class="aim ic"'):`<svg class="i${typeof ICONF!=='undefined'&&ICONF.has(n)?' f ic-'+n:''}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICONS[n]||''}</svg>`;

