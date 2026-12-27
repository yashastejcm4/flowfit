/* ---------- units ---------- */
const LB=2.20462;
const U=()=>S.settings.unit;
const toDisp=kg=>U()==='lb'?kg*LB:kg;
const fromDisp=v=>U()==='lb'?v/LB:v;
const r1=v=>Math.round(v*10)/10;
const fmtW=kg=>{const v=r1(toDisp(kg));return Number.isInteger(v)?String(v):v.toFixed(1)};
const fmtVol=kg=>{const v=toDisp(kg);return v>=10000?(v/1000).toFixed(1)+'k':Math.round(v).toLocaleString()};
const stepSize=()=>U()==='lb'?5:2.5;
/* weight jumps per exercise: a cable stack or machine often moves in 5 or 7 kg steps, not 2.5 */
const MACHINE_RX=/machine|cable|pulldown|pull-down|pushdown|push-down|pec deck|smith|leg press|extension|stack/i;
const DB_RX=/dumbbell|\bdb\b|hammer|lateral raise|concentration|kickback/i;
function incs(){if(!S.inc)S.inc={};return S.inc}
const incKey=n=>String(n||'').toLowerCase().trim();
/* which machine you're on for an exercise (A/B/C), when the gym has more than one */
const curMach=name=>(S.mach&&S.mach[incKey(name)])||'';
const stepKey=name=>incKey(name)+(curMach(name)?'#'+curMach(name):'');
const hasInc=name=>incs()[stepKey(name)]!=null;
const incDefaultKg=name=>MACHINE_RX.test(name||'')&&!DB_RX.test(name||'')?5:2.5;
/* ---- the real weights of a machine or a dumbbell rack, learned from the sets you finish (this workout counts at once) ----
   29, 36, 43 → 7 kg apart. 10, 15, 20 → 5 kg apart. The widest step that explains what you lift wins; a weight used once, long ago or
   by mistake, doesn't spoil it. Recent workouts count more, so a new gym is picked up after a few visits.
   Gives {step, rungs}: rungs are the weights you've really used that sit on it, lightest first. */
let _lsKey='',_ls={};
function learnedLadder(name){
  const a=S.active, key=S.sessions.length+':'+(a?a.exercises.reduce((n,e)=>n+e.sets.filter(x=>x.done).length,0):0)+':'+U();
  if(key!==_lsKey){_lsKey=key;_ls={}}
  const k=stepKey(name), base=incKey(name), m=curMach(name); if(k in _ls) return _ls[k];
  const days=[],add=(e,done)=>{if(incKey(e.name)!==base||m&&(e.machine||'')!==m)return;const c={};e.sets.forEach(x=>{if(x.w>0&&!x.d&&!x.drop&&(!done||x.done)){const w=Math.round(toDisp(x.w)*4)/4;c[w]=(c[w]||0)+1}});if(Object.keys(c).length)days.push(c)};
  sorted().forEach(s=>s.exercises.forEach(e=>add(e))); if(a)a.exercises.forEach(e=>add(e,true));
  const sup={},seen={};days.reverse().forEach((c,i)=>{for(const w in c){sup[w]=(sup[w]||0)+c[w]*Math.pow(.5,i/10);seen[w]=(seen[w]||0)+1}});
  const v=Object.keys(sup).map(Number).sort((x,y)=>x-y),all=v.reduce((t,w)=>t+sup[w],0),mach=MACHINE_RX.test(name||'')&&!DB_RX.test(name||''),min=toDisp(mach?2:1)-.06;
  /* a weight may be left out only if it is rare and from a single workout */
  const rare=w=>seen[w]===1&&sup[w]<all*.12;let best=null;
  const ds=[...new Set(v.flatMap((x,i)=>v.slice(i+1).map(y=>r1(y-x))))].filter(d=>d>=min&&d<=toDisp(20)).sort((x,y)=>y-x);
  for(const d of ds){for(const b of v){if(rare(b)&&v.length>2)continue;const on=v.filter(w=>{const q=(w-b)/d;return Math.abs(q-Math.round(q))<.15});if(on.length>1&&v.every(w=>on.includes(w)||rare(w))){/* two weights on the same rung (29 and a stray 30): the one you use */best={step:d,rungs:on.filter(w=>on.every(o=>o===w||Math.abs(o-w)>d*.5||sup[o]<sup[w]))};break}}if(best)break}
  return _ls[k]=best;
}
const learnedStep=name=>(learnedLadder(name)||{}).step||null;
/* the learned weight closest to w: the point its steps are counted from (29, 36, 43 aren't multiples of 7) */
const rungNear=(name,w)=>{const L=hasInc(name)?null:learnedLadder(name);return L?L.rungs.reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)?b:a):0};
const customStep=name=>hasInc(name)||!!learnedStep(name);
/* step for this exercise, in display units: what you set > what the app learned > a sensible default */
function stepFor(name){const v=incs()[stepKey(name)];if(v!=null)return r1(toDisp(v));const l=learnedStep(name);if(l)return l;return U()==='lb'?incDefaultKg(name)*2:incDefaultKg(name)}
/* move a weight (display units) by k steps. A step you set adds on top of the current weight. A learned one goes to the next weight you've used,
   or one step on. Not learned yet: a stack that isn't on round numbers (29) still moves a whole step (34), the rest snaps to clean numbers */
function stepFrom(name,cur,dir,k=1){const st=stepFor(name);if(hasInc(name))return Math.max(0,r1(cur+dir*st*k));
  const L=learnedLadder(name);if(L){let w=cur;for(let i=0;i<k;i++){const near=L.rungs.filter(x=>dir>0?x>w+.3*st&&x<=w+1.3*st:x<w-.3*st&&x>=w-1.3*st);w=near.length?(dir>0?near[0]:near.at(-1)):w+dir*st}return Math.max(0,r1(w))}
  const v=cur/st;if(MACHINE_RX.test(name||'')&&!DB_RX.test(name||'')&&Math.abs(v-Math.round(v))>.04)return Math.max(0,r1(cur+dir*st*k));
  const n=dir>0?Math.floor(v+1e-9)+k:Math.ceil(v-1e-9)-k;return Math.max(0,r1(n*st))}
/* put any weight (display units) on this exercise's real weight steps */
function snapW(name,w,ref){const st=stepFor(name);if(!(st>0)||!isFinite(w)||!customStep(name))return w;const base=ref!=null?ref:rungNear(name,w);return Math.max(0,r1(base+Math.round((w-base)/st)*st))}
/* about pct lighter, on real steps (kg in, kg out). If one step is already more than that, keep the weight */
function lighterKg(name,kg,pct){const st=stepFor(name),cur=r1(toDisp(kg));if(!customStep(name))return roundStepKg(kg*(1-pct),'down',name);const k=Math.round(cur*pct/st+1e-9);return fromDisp(Math.max(0,r1(cur-k*st)))}
/* reps you'd likely get at a new weight, from a set you did (Epley) */
/* your own strength curve: how reps change with weight, learned from hard sets at two weights (starts at the textbook 30) */
let _kKey=-1,_k=30;
function strengthK(){const key=S.sessions.length;if(key===_kKey)return _k;_kKey=key;const v=[];
  S.sessions.forEach(s=>s.exercises.forEach(e=>{const ms=e.sets.filter(x=>!x.d&&x.w>0&&x.r>0&&(x.f==='hard'||(x.t!=null&&x.t<=1)));
    for(let i=0;i<ms.length;i++)for(let k=i+1;k<ms.length;k++){const a=ms[i],b=ms[k];if(Math.abs(a.w-b.w)<0.01)continue;const K=(b.w*b.r-a.w*a.r)/(a.w-b.w);if(K>10&&K<80)v.push(K)}}));
  if(!v.length)return _k=30; v.sort((x,y)=>x-y); const med=v[Math.floor(v.length/2)]; return _k=Math.round((v.length*med+5*30)/(v.length+5)*10)/10}
const repsAt=(w,r,nw)=>{const K=strengthK();return nw>0?K*(w*(1+r/K)/nw-1):99};
/* reps you lose from one set to the next on this exercise (same weight), learned from your logs */
function fatigueFor(name){const v=[];S.sessions.forEach(s=>s.exercises.forEach(e=>{if(e.name!==name)return;const ms=e.sets.filter(x=>!x.d);for(let i=1;i<ms.length;i++)if(Math.abs(ms[i].w-ms[i-1].w)<0.01)v.push(ms[i-1].r-ms[i].r)}));
  return v.length>=3?{avg:Math.round(v.reduce((a,b)=>a+b,0)/v.length*10)/10,n:v.length}:null}
/* the shortest rest that keeps your reps (lose 1 or less), learned per exercise */
function restFor(name){const b={};S.sessions.forEach(s=>s.exercises.forEach(e=>{if(e.name!==name)return;const ms=e.sets.filter(x=>!x.d);
    for(let i=1;i<ms.length;i++){const g=ms[i].sig;if(!g||g.restTakenSec==null||Math.abs(ms[i].w-ms[i-1].w)>0.01)continue;const t=g.restTakenSec,k=t<=75?60:t<=105?90:t<=135?120:t<=165?150:180;(b[k]=b[k]||[]).push(ms[i-1].r-ms[i].r)}}));
  const n=Object.values(b).reduce((a,x)=>a+x.length,0); if(n<6)return null;
  for(const k of [60,90,120,150,180]){const x=b[k];if(x&&x.length>=3&&x.reduce((a,c)=>a+c,0)/x.length<=1)return k} return null}
/* how many fewer reps you get when an exercise is done later than planned */
function latePenalty(){const v=[];const ss=sorted();ss.forEach((s,i)=>s.exercises.filter(e=>e.late).forEach(e=>{const prev=[...ss.slice(0,i)].reverse().find(x=>x.exercises.some(y=>y.name===e.name&&!y.late));if(!prev)return;const pe=prev.exercises.find(y=>y.name===e.name);
  const a=e.sets.filter(x=>!x.d),b=pe.sets.filter(x=>!x.d);if(!a.length||!b.length)return;const wa=Math.max(...a.map(x=>x.w)),wb=Math.max(...b.map(x=>x.w));if(Math.abs(wa-wb)>0.01)return;v.push(Math.max(...b.map(x=>x.r))-Math.max(...a.map(x=>x.r)))}));
  return v.length>=2?clamp(Math.round(v.reduce((a,c)=>a+c,0)/v.length),0,4):1}
/* reps to reach at this weight before the next step is a sensible jump: land no lower than ~2 under the range */
function jumpNeed(name,wD,lo,hi){if(!(wD>0))return hi;const nw=realStep(name,wD,1),land=Math.max(1,lo-2),seen=repsSeen(name,nw);
  if(seen&&seen.days<=14&&seen.r<land)return hi+2; /* you tried it lately and it was too heavy: a little more first */
  return clamp(land+repsLost((nw-wD)/wD),hi,hi+5)}

