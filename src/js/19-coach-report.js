/* ---------- coach report after each workout ---------- */
SCH.report={type:'object',additionalProperties:false,required:['headline','summary','wins','watch','nextWeek','focusOptions'],properties:{headline:{type:'string'},summary:{type:'string'},
  wins:{type:'array',items:{type:'object',additionalProperties:false,required:['exercise','text'],properties:{exercise:nul('string'),text:{type:'string'}}}},
  watch:{type:'array',items:{type:'object',additionalProperties:false,required:['text'],properties:{text:{type:'string'}}}},
  nextWeek:{type:'array',items:actItem},
  focusOptions:{type:'array',items:{type:'object',additionalProperties:false,required:['label','why'],properties:{label:{type:'string'},why:{type:'string'}}}}}};
/* ---- the report talks to you about one workout, the way a personal coach would ----
   The app works out what changed in each exercise. The AI only says it. If it slips into gym-report language, the app's own words are used. */
const repName=()=>(S.profile.name||'').trim().split(/\s+/)[0];
const repSet=(n,x)=>isTime(n)?`${x.r} seconds`:x.w>0?`${fmtW(x.w)} ${U()} for ${x.r} reps`:`${x.r} reps`;
/* each exercise of a workout against the last time you did it: d = 'up' | 'down' | 'same' | 'first' */
function repFacts(l){return l.exercises.map(e=>{const L=liftSessions(e.name),i=L.findIndex(x=>x.sid===l.id);if(i<0)return null;const a=L[i],b=L[i-1],n=e.name;
  if(!b)return {n,d:'first',a,txt:`${n}: ${repSet(n,a)}. First time in the log.`};
  const w=a.w-b.w,r=a.r-b.r,d=Math.abs(w)<.01?(r>0?'up':r<0?'down':'same'):a.e>b.e*1.003?'up':a.e<b.e*.97?'down':'same';
  const what=Math.abs(w)<.01?(r?`${Math.abs(r)} ${r>0?'more':'fewer'} ${isTime(n)?'seconds':'reps'} with the same weight`:'exactly the same'):`${fmtW(Math.abs(w))} ${U()} ${w>0?'heavier':'lighter'}`;
  return {n,d,a,b,g:(a.e-b.e)/(b.e||1),txt:`${n}: today ${repSet(n,a)}. Last time, on ${fmtD(b.date)}, ${repSet(n,b)}. That is ${what}.`}}).filter(Boolean)}
/* the same thing in the app's own words */
function repOwn(l){const F=repFacts(l),up=F.filter(f=>f.d==='up').sort((a,b)=>b.g-a.g),dn=F.filter(f=>f.d==='down').sort((a,b)=>a.g-b.g),nm=repName(),you=nm?`, ${nm}`:'',T=n=>isTime(n)?'seconds':'reps';
  const one=f=>Math.abs(f.a.w-f.b.w)<.01?`You did ${f.a.r} ${T(f.n)} on ${f.n}. Last time it was ${f.b.r}, so that’s real progress.`:`You moved up to ${fmtW(f.a.w)} ${U()} on ${f.n}. That’s heavier than last time.`;
  const low=f=>Math.abs(f.a.w-f.b.w)<.01?`${f.n} was harder today, ${f.a.r} ${T(f.n)} instead of ${f.b.r}. One tired day is normal, so don’t worry about it.`:`You went lighter on ${f.n} today. That’s fine, one easy day doesn’t cost you anything.`;
  const pe=up[0]&&planEx(up[0].n),hi=pe?pe.repsHi||pe.reps:12,nx=up[0]&&!isTime(up[0].n)?(up[0].a.r>=hi?`Next time, try a little more weight on ${up[0].n}.`:`Next time, keep the same weight on ${up[0].n} and go for ${up[0].a.r+1}.`):dn[0]?`Next time, start ${dn[0].n} fresh and take your full rest.`:'Next time, try for one more rep on your first exercise.';
  const head=!F.some(f=>f.b)?`Good start${you}`:up.length>dn.length?`Good workout${you}`:dn.length>up.length?`A tired day, and that’s okay${you}`:`Solid work${you}`;
  const mid=[up[0]&&one(up[0]),up.length>1&&`${up[1].n} went up too.`,dn[0]&&low(dn[0]),!up.length&&!dn.length&&(F.some(f=>f.b)?'You matched last time on everything. That’s how you hold your strength.':'Now I know where you’re starting from, so next time I can tell you what changed.')].filter(Boolean).slice(0,3);
  return {headline:head,summary:[...mid,nx].join(' '),wins:up.slice(0,3).map(f=>({exercise:f.n,text:one(f)})),watch:dn.slice(0,1).map(f=>({text:low(f)}))}}
/* words a coach wouldn't say out loud */
const REP_JARGON=/\b(top sets?|estimated|e?1 ?rm|max of|volume|tonnage|sessions? up|up on|regress\w*|plateau\w*|deload\w*|rir|rpe|hypertrophy|stimulus|metrics?|data|kg ?[x×]|\d+ ?[x×] ?\d+)\b|20\d\d-\d\d/i;
function runReport(){return runCoach('report',async()=>{
  const l=latestSession(); if(!l) return;
  const own=repOwn(l),F=repFacts(l),data=coachData({weeks:4,limit:4,lifts:l.exercises.map(e=>e.name)});data.name=repName()||null;data.thisWorkout={day:l.dayName,date:fmtD(l.date),minutes:sessMins(l),whatChanged:F.map(f=>f.txt)};data.currentFocus=C().focus?C().focus.label:null;
  const out=await coachJSON('report',SCH.report,ask(`You are this person's personal coach, standing next to them right after the workout in DATA.thisWorkout. Talk TO them, out loud, as "you". They know nothing about gym words.
Talk only about the exercises in DATA.thisWorkout.whatChanged. Never mention an exercise or a workout from another day.
Voice: short everyday sentences, warm and honest, like a friend who trains you. Say what happened, then what it means for them. Always name the exercise. At most two numbers in a sentence. If something went down, say it kindly with a likely everyday reason, and what to do.
Never write: top set, estimated max, session, volume, progression, stimulus, data, dates like 2026-12-24, or "12.5 kg x 8".
BAD headline: "Back session up on pulldowns and curls". GOOD headline: "Good back day${repName()?', '+repName():''}".
BAD: "Top set went from 12.5 kg for 4 reps to 12.5 kg for 8 reps, a new best estimated max." GOOD: "You got 8 reps on Preacher Curl today. Last time you stopped at 4 with the same weight, so your arms are getting stronger."
BAD: "Pec Deck Fly dropped from 15 to 8 reps. Check sleep and rest before pushing that lift." GOOD: "Cable Row felt heavy today, and you got 8 reps instead of 12. You were probably tired from the pulldowns. Rest a bit longer before it next time."
"headline": 2 to 6 words, a full thought a person would say. "summary": 3 or 4 sentences: the best thing they did, one thing to look at if there is one, and exactly what to do next time. "wins": 1 to 3 things, each one or two spoken sentences. "watch": 0 or 1, spoken the same way, only if something went down in this workout. "nextWeek": up to 3 actions, with "title" and "reason" in the same voice. ${ACT_HELP} "focusOptions": exactly 3 choices for next week, "label" under 4 plain words, "why" one short spoken sentence.`,data));
  const ok=t=>typeof t==='string'&&t.trim()&&numbersOK(t,data)&&!REP_JARGON.test(t),cut=(t,n)=>sayDates(t.trim()).slice(0,n);
  /* a line about something that wasn't in this workout is dropped */
  const mine=new Set(l.exercises.map(e=>e.name.toLowerCase())),other=exerciseNames().filter(n=>!mine.has(n.toLowerCase())&&![...mine].some(m=>m.includes(n.toLowerCase()))),here=t=>!other.some(n=>t.toLowerCase().includes(n.toLowerCase()));
  let wins=(out.wins||[]).filter(w=>ok(w.text)&&here(w.text)).slice(0,3).map(w=>({exercise:knownEx(w.exercise),text:cut(w.text,220)}));if(!wins.length)wins=own.wins;
  let watch=(out.watch||[]).filter(w=>ok(w.text)&&here(w.text)).slice(0,1).map(w=>({text:cut(w.text,220)}));if(!watch.length&&(out.watch||[]).length)watch=own.watch;
  const nextWeek=(out.nextWeek||[]).map(a=>validAction(a)).filter(Boolean).slice(0,3);
  const focus=(out.focusOptions||[]).filter(f=>typeof f.label==='string'&&f.label.trim()&&ok(f.why)).slice(0,3).map(f=>({label:f.label.trim().slice(0,30),why:f.why.trim().slice(0,110)}));
  const prevR=C().report;
  C().report={v:2,sid:l.id,made:Date.now(),headline:ok(out.headline)&&here(out.headline)?cut(out.headline,60).replace(/\.$/,''):own.headline,summary:ok(out.summary)&&here(out.summary)?cut(out.summary,480):own.summary,wins,watch,nextWeek,focus,refreshes:prevR&&prevR.v===2&&prevR.sid===l.id?(prevR.refreshes||0)+1:0};
})}
const RUNNERS={checkin:runCheckin,targets:runTargets,review:runReview,report:runReport,goal:()=>runGoalWhy()};
function runByKey(k){if(RUNNERS[k])return RUNNERS[k]();if(k.startsWith('why:')){const e=S.active&&S.active.exercises.find(x=>x.name===k.slice(4));return e&&runWhy(e)}if(k.startsWith('fix:'))return runFix(k.slice(4));if(k.startsWith('recap:'))return runRecap(k.slice(6))}
function clearCoachAnswers(){const c=C();c.checkin=null;c.fixes={};c.why={};c.targets=null;c.review=null;S.sessions.forEach(s=>delete s.recap)}
function scrollChat(){const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight}

const strengthNames=()=>{const m=mainLifts();return [...m,...exerciseNames().filter(n=>!m.some(x=>x.toLowerCase()===n.toLowerCase()))]};

