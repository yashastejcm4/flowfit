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
/* learn a machine's weight step from the weights you've logged on it (e.g. 25, 32, 39 → 7 kg) */
let _lsKey='',_ls={};
function learnedStep(name){
  const a=S.active, key=S.sessions.length+':'+(a?a.exercises.reduce((n,e)=>n+e.sets.filter(x=>x.done).length,0):0)+':'+U();
  if(key!==_lsKey){_lsKey=key;_ls={}}
  const k=stepKey(name), base=incKey(name), m=curMach(name); if(k in _ls) return _ls[k];
  const ws=new Set(), add=sets=>sets.forEach(x=>{if(x.w>0&&!x.d&&!x.drop)ws.add(Math.round(toDisp(x.w)*4)/4)}), onM=e=>!m||(e.machine||'')===m;
  S.sessions.forEach(s=>s.exercises.forEach(e=>{if(incKey(e.name)===base&&onM(e))add(e.sets)}));
  if(a)a.exercises.forEach(e=>{if(incKey(e.name)===base&&onM(e))add(e.sets.filter(x=>x.done))});
  const v=[...ws].sort((x,y)=>x-y), diffs=v.slice(1).map((x,i)=>r1(x-v[i])).filter(d=>d>0);
  let out=null;
  if(diffs.length){const d=Math.min(...diffs);if(d>=toDisp(MACHINE_RX.test(name||'')&&!DB_RX.test(name||'')?2:1)-0.06&&d<=20&&diffs.every(x=>Math.abs(x/d-Math.round(x/d))<0.15))out=d}
  return _ls[k]=out;
}
const customStep=name=>hasInc(name)||!!learnedStep(name);
/* step for this exercise, in display units: what you set > what the app learned > a sensible default */
function stepFor(name){const v=incs()[stepKey(name)];if(v!=null)return r1(toDisp(v));const l=learnedStep(name);if(l)return l;return U()==='lb'?incDefaultKg(name)*2:incDefaultKg(name)}
/* move a weight (display units) by k steps. A set jump (e.g. 7 kg) adds on top of the current weight; the default snaps to clean numbers */
function stepFrom(name,cur,dir,k=1){const st=stepFor(name);if(customStep(name))return Math.max(0,r1(cur+dir*st*k));const v=cur/st,n=dir>0?Math.floor(v+1e-9)+k:Math.ceil(v-1e-9)-k;return Math.max(0,r1(n*st))}
/* put any weight (display units) on this exercise's real weight steps */
function snapW(name,w,ref){const st=stepFor(name);if(!(st>0)||!isFinite(w)||!customStep(name))return w;const base=customStep(name)&&ref!=null?ref:0;return Math.max(0,r1(base+Math.round((w-base)/st)*st))}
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

