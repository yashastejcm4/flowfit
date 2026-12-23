/* ---------- progress engine (all numbers computed here) ---------- */
const PUSH=['Chest','Shoulders','Triceps'], PULL=['Back','Biceps'];
function liftSessions(name){
  const n=(name||'').toLowerCase(), m=curMach(name), any=m&&S.sessions.some(s=>s.exercises.some(x=>x.name.toLowerCase()===n&&(x.machine||'')===m)), out=[];
  for(const s of sorted()){const e=s.exercises.find(x=>x.name.toLowerCase()===n&&(!any||(x.machine||'')===m));if(!e)continue;const ms=mainSets(e.sets);if(!ms.length)continue;
    const top=ms.reduce((a,b)=>b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a);
    out.push({date:s.date,w:top.w,r:top.r,e:top.w>0?e1rm(top.w,top.r):top.r,sets:ms,sid:s.id,muscle:e.muscle,late:!!e.late})}
  let best=-1; out.forEach(p=>{p.pr=best>=0&&p.e>best+1e-9;best=Math.max(best,p.e)});
  return out;
}
function liftStatus(name){
  const L=liftSessions(name), n=L.length;
  if(n<3) return {key:'new',label:'New',why:`Status shows after 3 sessions (${n} so far)`,L};
  const e=L.map(x=>x.e), last=e[n-1], prev=e.slice(Math.max(0,n-4),n-1), avg=prev.reduce((a,b)=>a+b,0)/prev.length;
  if(last<avg*0.95&&!L[n-1].late) return {key:'dropping',label:'Dropping',why:`Last session ${Math.round((1-last/avg)*100)}% below your recent average`,L};
  const before=n>=4?Math.max(...e.slice(0,n-3)):e[0], recent=Math.max(...e.slice(n-3));
  if(recent>before*1.005) return {key:'progressing',label:'Progressing',why:`Estimated max up ${fmtW(recent-before)} ${U()} on your earlier best`,L};
  return {key:'stalled',label:'Stalled',why:'No better set in your last 3 sessions',L};
}
function mainLifts(){
  const starred=[],firsts=[];
  S.plan.forEach(d=>{d.exercises.forEach(e=>{if(e.star)starred.push(e.name)});const f=d.exercises[0];if(f)firsts.push(f.name)});
  const list=starred.length?starred:firsts, seen=new Set();
  return list.filter(n=>{const k=n.toLowerCase();if(seen.has(k))return false;seen.add(k);return true});
}
const last7=()=>{const t=todayISO(),f=addDays(t,-6);return S.sessions.filter(s=>s.date>=f&&s.date<=t)};
const weekSessions=ws=>{const we=addDays(ws,6);return S.sessions.filter(s=>s.date>=ws&&s.date<=we)};
function musclesSets(list){const m={};list.forEach(s=>s.exercises.forEach(e=>m[e.muscle]=(m[e.muscle]||0)+e.sets.length));return m}
function balanceOf(m){const g=k=>k.reduce((a,x)=>a+(m[x]||0),0);return {push:g(PUSH),pull:g(PULL),legs:m.Legs||0,core:m.Core||0}}
function daysSince(muscle){const s=sorted().reverse().find(x=>x.exercises.some(e=>e.muscle===muscle));return s?diffDays(s.date,todayISO()):null}
function bodyTrend(){
  const w=[...S.profile.weights].sort((a,b)=>a.date<b.date?-1:1); if(!w.length) return null;
  const t=todayISO(), last7=w.filter(x=>diffDays(x.date,t)<7), base=last7.length?last7:[w.at(-1)];
  const avg7=base.reduce((a,x)=>a+x.kg,0)/base.length;
  const r=w.filter(x=>diffDays(x.date,t)<=28); let perWeek=null;
  if(r.length>=2&&diffDays(r[0].date,r.at(-1).date)>=7){
    const xs=r.map(x=>diffDays(r[0].date,x.date)), ys=r.map(x=>x.kg), mx=xs.reduce((a,b)=>a+b,0)/xs.length, my=ys.reduce((a,b)=>a+b,0)/ys.length;
    const num=xs.reduce((a,x,i)=>a+(x-mx)*(ys[i]-my),0), den=xs.reduce((a,x)=>a+(x-mx)**2,0); if(den>0) perWeek=num/den*7;
  }
  const series=w.map(x=>{const win=w.filter(y=>y.date<=x.date&&diffDays(y.date,x.date)<7);return {date:x.date,raw:x.kg,avg:win.reduce((a,y)=>a+y.kg,0)/win.length}});
  return {avg7,perWeek,series};
}
const RANGES={'4w':['4 weeks',27],'3m':['3 months',90],'all':['All time',null]};
const rangeFrom=()=>{const d=RANGES[ui.range][1];return d==null?'0000-00-00':addDays(todayISO(),-d)};

