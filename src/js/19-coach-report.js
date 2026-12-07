/* ---------- coach report after each workout ---------- */
SCH.report={type:'object',additionalProperties:false,required:['headline','summary','wins','watch','nextWeek','focusOptions'],properties:{headline:{type:'string'},summary:{type:'string'},
  wins:{type:'array',items:{type:'object',additionalProperties:false,required:['exercise','text'],properties:{exercise:nul('string'),text:{type:'string'}}}},
  watch:{type:'array',items:{type:'object',additionalProperties:false,required:['text'],properties:{text:{type:'string'}}}},
  nextWeek:{type:'array',items:actItem},
  focusOptions:{type:'array',items:{type:'object',additionalProperties:false,required:['label','why'],properties:{label:{type:'string'},why:{type:'string'}}}}}};
function runReport(){return runCoach('report',async()=>{
  const l=latestSession(); if(!l) return;
  const prev=sorted().filter(x=>x.dayId===l.dayId&&x.id!==l.id&&(x.date<l.date||(x.date===l.date&&x.end<l.end))).at(-1);
  const fmt=x=>x&&{date:x.date,day:x.dayName,minutes:Math.max(1,Math.round((x.end-x.start)/60000)),volume:Math.round(toDisp(sessVol(x))),exercises:x.exercises.map(e=>({name:e.name,sets:e.sets.map(z=>z.f?[r1(toDisp(z.w)),z.r,z.f]:[r1(toDisp(z.w)),z.r])}))};
  const data=coachData({weeks:6,limit:5}); data.latestWorkout=fmt(l); data.previousSameDay=fmt(prev)||null; data.currentFocus=C().focus?C().focus.label:null; data.musclesLast7Days=musclesSets(last7());
  const out=await coachJSON('report',SCH.report,ask(`Write the lifter's coach report after their latest workout (DATA.latestWorkout), using the last 6 weeks for context. Write so someone with no gym knowledge understands. "headline": under 10 words. "summary": 2 short sentences. "wins": 1-3 things that improved, each naming the exercise and quoting numbers from DATA. "watch": 0-2 things to keep an eye on. "nextWeek": up to 3 actions. ${ACT_HELP} "focusOptions": exactly 3 choices for next week's focus, "label" under 4 words, "why" one short sentence.`,data));
  const ok=t=>typeof t==='string'&&t.trim()&&numbersOK(t,data);
  const wins=(out.wins||[]).filter(w=>ok(w.text)).slice(0,3).map(w=>({exercise:knownEx(w.exercise),text:w.text.trim().slice(0,160)}));
  const watch=(out.watch||[]).filter(w=>ok(w.text)).slice(0,2).map(w=>({text:w.text.trim().slice(0,160)}));
  const nextWeek=(out.nextWeek||[]).map(a=>validAction(a)).filter(Boolean).slice(0,3);
  const focus=(out.focusOptions||[]).filter(f=>typeof f.label==='string'&&f.label.trim()&&ok(f.why)).slice(0,3).map(f=>({label:f.label.trim().slice(0,30),why:f.why.trim().slice(0,110)}));
  const headline=ok(out.headline)?out.headline.trim().slice(0,80):'Your latest workout';
  if(!wins.length&&!nextWeek.length&&!ok(out.summary)) throw new CoachErr('bad','Coach couldn’t write the report this time.');
  const prevR=C().report;
  C().report={sid:l.id,made:Date.now(),headline,summary:ok(out.summary)?out.summary.trim().slice(0,300):'',wins,watch,nextWeek,focus,refreshes:prevR&&prevR.sid===l.id?(prevR.refreshes||0)+1:0};
})}
const RUNNERS={checkin:runCheckin,targets:runTargets,review:runReview,report:runReport};
function runByKey(k){if(RUNNERS[k])return RUNNERS[k]();if(k.startsWith('why:')){const e=S.active&&S.active.exercises.find(x=>x.name===k.slice(4));return e&&runWhy(e)}if(k.startsWith('fix:'))return runFix(k.slice(4));if(k.startsWith('recap:'))return runRecap(k.slice(6))}
function clearCoachAnswers(){const c=C();c.checkin=null;c.fixes={};c.why={};c.targets=null;c.review=null;S.sessions.forEach(s=>delete s.recap)}
function scrollChat(){const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight}

const strengthNames=()=>{const m=mainLifts();return [...m,...exerciseNames().filter(n=>!m.some(x=>x.toLowerCase()===n.toLowerCase()))]};

