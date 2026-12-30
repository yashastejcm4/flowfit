/* ---------- utils ---------- */
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/* Flowfit Dev can pretend it is another day */
let DAY_X=0;
const todayISO=()=>iso(DAY_X?new Date(Date.now()+DAY_X*864e5):new Date());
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

/* filled by 26c-icon-set.js: every icon is Flowfit's own drawing, no icon library */
const ICONS={},ICONF=new Set();
/* the AI icon is the 3D blades themselves (01f-ai-mark.js), so it turns in 3D when tapped */
const I=(n,s=20)=>n==='smart'?aiMark(s,'idle',true):n==='coach'?aiMark(s).replace('class="aim"','class="aim ic"'):`<svg class="i${typeof ICONF!=='undefined'&&ICONF.has(n)?' f ic-'+n:''}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${ICONS[n]||''}</svg>`;

