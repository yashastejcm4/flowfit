/* ---- Google Sheets sync: everything goes to the user's own sheet through a small Apps Script link ---- */
const SHK='flowfit.sheetUrl';
/* Flowfit's shared sheet is built in, so every phone with the app sends its data there unless tracking is turned off */
const SHEET_BUILTIN='https://script.google.com/macros/s/AKfycbwoGkkjhIZiBDef0mI6MLCeKFaQ4J-3c2PBLOKxVsEkdFSl7ibHDaiXEVosPqSVx7uV7w/exec';
const ownSheet=()=>{try{return localStorage.getItem(SHK)||''}catch(e){return ''}};
/* developer options (coach mode, own sheet link): hidden until App version is tapped 7 times */
const devOn=()=>!!(S.settings&&S.settings.dev);
/* sharing is off until you turn it on. The developer's own phone keeps what it had */
const trackOn=()=>{const g=S.settings;if(!g)return false;if(g.share===undefined)g.share=!!(typeof devOn==='function'&&devOn()&&!g.noTrack);return g.share===true};
const sheetUrl=()=>trackOn()?(ownSheet()||SHEET_BUILTIN):'';
const installId=()=>S.installId||(S.installId=uid());
const whoTag=()=>((S.profile.name||'').trim()||'Someone')+' · '+installId().slice(0,4);
function SY(){if(!S.sync||typeof S.sync!=='object')S.sync={};const y=S.sync;y.s=y.s||{};y.b=y.b||{};y.c=y.c||0;return y}
const hsh=x=>{const t=JSON.stringify(x);let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return String(h)};
const cell=v=>{if(v==null)return '';if(typeof v==='number')return isFinite(v)?Math.round(v*100)/100:'';if(typeof v==='boolean')return v?'yes':'';let t=typeof v==='string'?v:JSON.stringify(v);if(/^[=+\-@]/.test(t))t="'"+t;return t.slice(0,45000)};
const hhmm=t=>{if(!t)return '';const d=new Date(t);return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const flatTxt=v=>typeof v==='string'||typeof v==='number'?String(v):Array.isArray(v)?v.map(flatTxt).filter(Boolean).join('\n'):v&&typeof v==='object'?Object.values(v).map(flatTxt).filter(Boolean).join(' · '):'';
const SHEET_TABS={
  Workouts:['ID','Date','Week of','Day','Start','End','Minutes','Sets','Drop sets','Volume (kg)','Ready','Sleep','Energy','Joint pain','Block week','Skipped','Coach said','App build','Readiness','Coach mode'],
  Sets:['ID','Date','Week of','Day','Exercise','Muscle','Set','Weight (kg)','Reps','Target reps','Reps left (aim)','Felt','Drop set','Extra set','Strain','Rest taken (s)','Coach note','Weight step','Done at','Set time (s)','Sec per rep','Rest planned (s)','Rest over/under (s)','You changed weight','You changed reps','Off app (s)','Taps','Min into workout','App read','Why you changed it','Pain','Machine'],
  Targets:['ID','Date','Week of','Exercise','Target','Type','Why','Rule used','Last time','Rep range','Weight step','Reps before next jump','Lift status','Block week','Coach changed it from','Best set done','Hit target','App target','AI target','Hit app target','Hit AI target'],
  Coach:['ID','Date','Time','Kind','Question / task','Answer','Used by app','Error','Provider','Model','Full prompt','Raw answer'],
  Body:['ID','Date','Weight (kg)'],
  Decisions:['ID','Date','Time','Exercise','Set','Weight','Reps','Target reps','Reps left (aim)','Felt','Strain','Rest taken (s)','Set time (s)','Min into workout','Ready','Block week','App says','App weight','App reps','App why','AI says','AI weight','AI reps','AI rest (s)','AI message','You did','Your weight','Your reps','App and AI agree','App reps off by','AI reps off by','Followed app','Followed AI','App read','AI read','App predicted reps','App confidence','App reason','AI reason','AI in background'],
  Events:['ID','Date','Time','Type','Detail','App build'],
  Model:['ID','Type','Name','Sessions','First','Last','Best set','Est. max now (kg)','Est. max 4 wks ago','Change %','Change % per week','Avg reps lost per set','Median rest (s)','Median sec per rep','Weight step','Targets hit / sets per week','Avg days between','Status','Updated','Best rest (learned, s)','Confidence data'],
  Scorecard:['ID','Week of','Set decisions','AI answered','Agree %','App reps off (avg)','AI reps off (avg)','Followed app %','Followed AI %','Your edits','Coach errors','Coach answers rejected','App errors','AI not needed (app confident)','Pain flags']
};
SHEET_TABS.Insights=['ID','Exercise','Times done','Usual sets','Usual rest (s)','Reps lost per set','Best set','Set calls','App within 1 rep %','AI within 1 rep %','App reps off (avg)','AI reps off (avg)','Closer','You followed app %','You followed AI %','Updated'];
SHEET_TABS.Notes=['ID','Exercise','What the AI is told','Reps correction','Goes heavier','Goes lighter','Keeps going after stop','Extra set rate','Trainee matches AI %','Pairs','Updated'];
const PERSON_TABS=['Scorecard','Insights','Model','Notes'];
const personTab=()=>((S.profile.name||'').replace(/[^A-Za-z ]/g,'').trim().slice(0,18))||'Someone';
SHEET_TABS.Reels=['ID','Date','Time','Exercise','Exercise key','Video','Channel','Trusted coach','Place in list','Watched (s)','Length (s)','Watched %','Finished','Quick skip','Unmuted','Opened channel','Vote','Score now','Link'];
Object.values(SHEET_TABS).forEach(h=>{if(h[h.length-1]!=='User')h.push('User')});
const COACH_KIND={chat:'You asked',trainer:'Next set',session:'Workout plan',targets:'Today’s targets',report:'Coach report',recap:'Workout recap',checkin:'Weekly check-in',fix:'Fix for a lift',review:'Split review',why:'Why this target'};
const shortAsk=t=>{t=String(t||'');const m=t.match(/^(.*?[.?!])(\s|$)/);return (m?m[1]:t).slice(0,200)};
function answerTxt(kind,o){
  if(!o||typeof o!=='object')return flatTxt(o);
  const kgx=(w,r)=>`${fmtW(w)} kg × ${r}`;
  try{
    if(kind==='trainer')return `${o.decision==='done'?'Stop this exercise':o.decision==='extra'?`One more set: ${kgx(o.weight,o.reps)}`:`Next set: ${kgx(o.weight,o.reps)}`}${o.decision!=='done'?`, ${o.effort} rep${o.effort==1?'':'s'} left, rest ${o.rest}s`:''}. “${o.say||''}”`;
    if(kind==='session')return (o.exercises||[]).map(x=>`${x.exercise}: ${x.sets} × ${kgx(x.weight,x.reps)}, rest ${x.rest}s. ${x.cue||''}`).join('\n')+(o.say?`\n“${o.say}”`:'');
    if(kind==='report')return [o.headline,o.summary,...(o.wins||[]).map(w=>'Win: '+(w.text||'')),...(o.watch||[]).map(w=>'Watch: '+(w.text||'')),...(o.nextWeek||[]).map(n=>`Next week: ${n.title} (${n.exercise||'all'}${n.value!=null?', '+n.value:''}). ${n.reason||''}`)].filter(Boolean).join('\n');
    if(kind==='recap')return `Better: ${o.improved||''}\nNext: ${o.next||''}`;
    if(kind==='targets')return (o.targets||[]).map(x=>`${x.exercise}: ${kgx(x.weight,x.reps)}. ${x.reason||''}`).join('\n');
  }catch(e){}
  return flatTxt(o);
}
function sessionRows(s){
  const wk=weekStart(s.date), mins=sessMins(s), all=s.exercises.flatMap(e=>e.sets), drops=all.filter(x=>x.d).length, ck=s.check||{};
  const ph=s.phase==='deload'?'Lighter week':s.phase==='steady'?'Steady':(()=>{try{return phaseNow(s.date).label}catch(e){return s.phase||''}})();
  const W=[[s.id,s.date,wk,s.dayName,hhmm(s.start),hhmm(s.end),mins,all.length-drops,drops,Math.round(all.reduce((a,x)=>a+x.w*x.r,0)),s.ready||'',ck.sleep||'',ck.energy||'',ck.joint?'yes':'',ph,(s.skipped||[]).join(', '),s.coachSaid||'',(s.build||''),s.readyScore!=null?s.readyScore:'',s.coachMode||'']];
  const SE=[], T=[];
  s.exercises.forEach((e,ei)=>{let n=0;
    e.sets.forEach((x,j)=>{if(!x.d)n++;SE.push([`${s.id}-${ei}-${j}`,s.date,wk,s.dayName,e.name,e.muscle,x.d?`${n} drop`:n,x.w,x.r,x.tr||'',x.t!=null?x.t:'',x.f||'',!!x.d,!!x.x,x.st!=null?x.st:'',x.sig&&x.sig.restTakenSec!=null?x.sig.restTakenSec:'',x.c||'',e.step||'',...(()=>{const g=x.sig||{},v=k=>g[k]!=null?g[k]:'';return [v('doneAt'),v('setSec'),v('secPerRep'),v('restPlannedSec'),v('restOverrunSec'),g.userWeightChange||'',g.userRepChange||'',v('offAppSec'),v('inAppTaps'),v('minutesIntoWorkout'),x.rd||'',x.y?WHY_TXT[x.y]||x.y:'',x.p?'yes':'',e.machine||'']})()])});
    const tg=e.target; if(!tg)return; const c=tg.calc||{}, ms=e.sets.filter(x=>!x.d), top=ms.length?ms.reduce((a,b)=>b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a):null;
    const hit=tg.kind==='new'?'':top&&tg.r?(top.w>=tg.w-1e-9&&top.r>=tg.r?'yes':'no'):'';
    T.push([`${s.id}-${ei}`,s.date,wk,e.name,tg.kind==='new'?'Find your weight':`${fmtW(tg.w)} kg × ${tg.r}`,tg.kind,tg.why||'',c.rule||'',c.last||'',c.range||'',c.step||'',c.needBeforeJump||'',c.status||'',c.phase||'',e.appTarget?`${fmtW(e.appTarget.w)} kg × ${e.appTarget.r} (${e.appTarget.why||''})`:'',top?`${fmtW(top.w)} kg × ${top.r}`:'',hit,...(()=>{const ap=e.appTarget||tg, ai=e.appTarget?tg:null, h=t=>!t||t.kind==='new'||!top?'':(top.w>=t.w-1e-9&&top.r>=t.r?'yes':'no');return [ap.kind==='new'?'Find your weight':`${fmtW(ap.w)} kg × ${ap.r}`,ai?`${fmtW(ai.w)} kg × ${ai.r}`:'',h(ap),ai?h(ai):'']})()])});
  return {Workouts:W,Sets:SE,Targets:T};
}
