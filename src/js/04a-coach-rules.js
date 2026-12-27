/* ======== what the built-in coach knows about weights and reps, from your own logs ========
   Dec 2026 study of about 300 logged sets: people stop at their target, not at their limit, so textbook formulas guess far too few
   reps at a heavier weight (3 guessed, 11 done). Your own history comes first here, then a gentle rule of thumb. */
/* every weight (display units) you've used on this exercise, lightest first */
function usedWeights(name){const k=incKey(name),m=curMach(name),ws=new Set(),add=e=>{if(incKey(e.name)===k&&(!m||(e.machine||'')===m))e.sets.forEach(x=>{if(x.w>0&&x.done!==false)ws.add(r1(toDisp(x.w)))})};
  S.sessions.forEach(s=>s.exercises.forEach(add));if(S.active)S.active.exercises.forEach(add);return [...ws].sort((a,b)=>a-b)}
/* the next weight up or down that is really there: weights you've used on this machine beat a guessed 5 kg grid (29 goes to 34, not 30) */
function realStep(name,cur,dir){
  const own=customStep(name),st=stepFor(name),grid=Math.abs(cur/st-Math.round(cur/st))<0.01,v=own||grid?stepFrom(name,cur,dir):Math.max(0,r1(cur+dir*st)); /* 18, 23, 29: stacks that don't sit on round numbers still move by about one step */
  if(own||!MACHINE_RX.test(name||'')||DB_RX.test(name||''))return v;
  const gap=Math.max(toDisp(1.2),cur*0.1),L=usedWeights(name).filter(u=>dir>0?u>=cur+gap&&u<=cur*1.4:u<=cur-gap&&u>=cur*0.7);
  return L.length?(dir>0?L[0]:L.at(-1)):v}
/* the reps you last got at this weight: today first, then the last 60 days */
function repsSeen(name,wD){const hit=x=>x.w>0&&!x.d&&!x.drop&&Math.abs(toDisp(x.w)-wD)<0.3,k=incKey(name);
  const e=S.active&&S.active.exercises.find(x=>incKey(x.name)===k),t=e?e.sets.filter(x=>x.done&&hit(x)).at(-1):null;if(t)return {r:t.r,days:0};
  for(const x of liftSessions(name).reverse()){const d=diffDays(x.date,todayISO());if(d>60)break;const z=x.sets.filter(hit).at(-1);if(z)return {r:z.r,days:d}}
  return null}
const repsLost=pct=>clamp(Math.ceil(pct*8-1e-9),1,5);
/* reps to expect at a new weight after a set you just did */
function expectReps(name,curD,r,newD,hard){
  if(!(curD>0)||!(newD>0)||Math.abs(newD-curD)<0.05)return r;
  const seen=repsSeen(name,newD),up=newD>curD,pct=Math.abs(newD-curD)/curD;
  if(seen&&seen.days<=21)return up?Math.min(seen.r,r):Math.max(seen.r,r);
  if(!up)return r+clamp(Math.round(pct*12),1,5);
  const easy=r-repsLost(pct);return Math.max(1,hard?Math.min(easy,Math.round(repsAt(curD,r,newD))):easy)}
/* an earned step up: two good sets in a row at the top of your range, with room left. Offered once per weight: if you stay, it stops asking.
   (A whole workout like that already raises the next workout's target, see targetCore.) */
const goodTop=hi=>Math.min(hi,12);
function earnedStep(e,j){
  const s=e.sets[j],tg=e.tg,a=S.active;if(!tg||!s||!(s.w>0)||isTime(e.name))return null;
  if(a&&(a.ready==='tired'||a.phase==='deload'||a.check&&a.check.joint)||e.sets.some(x=>x.pain))return null;
  const lo=tg.lo||s.r,hi=Math.max(tg.hi||lo,lo),top=Math.max(lo,goodTop(hi)),cur=r1(toDisp(s.w));
  const ok=x=>x.r>=top&&(x.strain!=null?x.strain:x.st||0)<=55&&(x.feel||x.f)!=='hard';
  if(!ok(s)||s.read&&s.read.mismatch==='harder than felt')return null;
  if(e.offer&&e.offer.from<j&&Math.abs(e.offer.w-s.w)<0.01)return null;
  const prev=e.sets.slice(0,j).filter(x=>x.done&&!x.drop&&Math.abs(x.w-s.w)<0.01).at(-1);
  const nw=realStep(e.name,cur,1);if(!(nw>cur)||nw>cur*1.4+0.05)return null;
  const r=expectReps(e.name,cur,s.r,nw);if(r<Math.max(1,lo-2))return null;
  return {w:nw,r:clamp(r,Math.max(1,lo-2),hi),now:!!(prev&&ok(prev))}}

/* ---- what the coach says after every set: the call, then the one reason that matters most ----
   Plain words, about a dozen of them, built only from numbers the app measured. */
const pickLine=(L,n)=>L[Math.abs(n)%L.length];
function coachReply(e,j){
  const s=e.sets[j],tg=e.tg||{},a=S.active;if(!s||!s.done||s.drop)return null;
  const nx=e.sets.findIndex((x,k)=>k>j&&!x.done&&!x.drop),fin=nx<0,g=e.sug&&e.sug.src!=='ai'&&e.sug.from===j?e.sug:null;
  const w=fin?s.w:g?g.w:e.sets[nx].w,r=fin?s.r:g&&g.reps?g.r:e.sets[nx].r,time=isTime(e.name),wt=v=>`${fmtW(v)} ${U()}`;
  const lo=tg.lo||s.r,hi=Math.max(tg.hi||lo,lo),rng=lo===hi?`${lo}`:`${lo}–${hi}`,k=s.strain==null?40:s.strain,rd=s.read||{},code=g?g.code:'';
  const mine=e.sets.slice(0,j).filter(x=>x.done&&!x.drop),prev=mine.filter(x=>Math.abs(x.w-s.w)<0.01).at(-1),drop=prev?prev.r-s.r:0;
  const L=liftSessions(e.name),best=Math.max(0,...L.flatMap(x=>x.sets.map(z=>z.w)),...mine.map(x=>x.w)),n=s.r,u=time?'seconds':'reps';
  let why='';
  if(s.pain)why=fin||!(w>0)?'That one hurt, so leave it there today.':'That one hurt, so go lighter. Stop if it still hurts.';
  else if(!fin&&code==='earned_step')why=`${prev&&prev.r===n?`${n} reps twice`:'Two strong sets'} with room left. You’ve earned the next step.`;
  else if(!fin&&code==='first_time')why='That was light for you. This should suit you better.';
  else if(!fin&&g&&g.dir==='up')why=time?'That was easy, so hold a little longer.':'That looked easy, so take one step up.';
  else if(!fin&&g&&g.dir==='down')why=time?'That was hard, so a little shorter is fine.':code==='struggling'?`${wt(s.w)} was a fight. Lighter keeps your reps clean.`:code==='big_rep_drop'?'Your reps usually fall fast here, so go one step lighter.':`${n} ${u} is under your ${rng}. Lighter gets you back in.`;
  else if(!fin&&code==='short_rest')why='A short rest cost you reps. Take the full rest now.';
  else if(!time&&L.length&&s.w>best+0.01&&n>=Math.max(1,lo-2))why=pickLine(['Heaviest you’ve gone here. Nice work.','A new top weight for you here.'],j);
  else if(fin){
    const main=e.sets.filter(x=>x.done&&!x.drop),same=main.every(x=>Math.abs(x.w-s.w)<0.01);
    if(k>=80)why='You gave that everything. Good place to stop.';
    else if(!time&&s.w>0&&same&&main.length>1&&a&&a.phase!=='deload'&&Math.min(...main.map(x=>x.r))>=jumpNeed(e.name,r1(toDisp(s.w)),lo,hi))why='Every set at the top of your range. Next time you go up.';
    else if(offerOne(e,j,lo))why=`One more if you’ve got it. Your ${e.muscle.toLowerCase()} ${/s$/.test(e.muscle)?'are':'is'} short on sets this week.`;
    else if(drop>=3)why=`${drop} ${u} fewer on the last one, so stopping here is right.`;
    else if(prev&&drop<=0)why=pickLine([`Your ${u} held to the end.`,'Steady all the way through.'],main.length);
    else if(n<lo)why=`Last set was ${n}. Next time, build towards ${lo}.`;
    else why='Good work here.'}
  else if(k>=80)why='That took a lot out of you. Rest fully before the next.';
  else if(code==='heavier_today')why='Heavier than before, so a few less reps is fine.';
  else if(drop>=3)why=`${drop} ${u} fewer than your last set. Take your full rest.`;
  else if(rd.away&&rd.longRest)why=drop>0?`Long break, and ${drop} fewer. Try to start on time.`:prev?'Long break, but you held your reps.':'Long break before that one. Try to start on time.';
  else if(n<lo)why=`${n} ${u}. Stay here and build to ${lo}.`;
  else if(g&&g.earn)why=`${n} reps. Do that again and ${wt(g.earn)} is next.`;
  else if(prev&&drop<=0)why=pickLine([`${n} again. Your ${u} are holding.`,'Same again, still steady.'],j);
  else if(n>=hi)why=`${n} ${u}, top of your range.`;
  else why=pickLine([`${n} ${u}, right in your range.`,`${n} ${u}. That’s the right weight.`],j);
  return {from:j,w,r,fin,text:`${fin?'All sets done':`Next: ${s.w>0||w>0?`${wt(w)} × ${r}`:time?`${r} seconds`:`${r} reps`}`}. ${why}`,why}}
/* one more set is only ever offered in words: this muscle is short this week, this was easy enough, and no workout is left to make it up */
function offerOne(e,j,lo){try{
  const s=e.sets[j],a=S.active,t=volTarget(e.muscle);if(!t||!a||a.phase==='deload'||a.ready==='tired'||e.sets.some(x=>x.bonus)||s.r<lo||s.feel==='hard'||(s.strain==null?99:s.strain)>55)return false;
  if(weekSessions(weekStart(todayISO())).length+1<(+S.profile.freq||3))return false;
  const now=a.exercises.filter(x=>!x.skipped&&x.muscle===e.muscle),left=now.reduce((q,x)=>q+x.sets.filter(y=>!y.done&&!y.drop).length,0),did=now.reduce((q,x)=>q+x.sets.filter(y=>y.done&&!y.drop).length,0);
  if(e.oneMore!=null&&e.oneMore!==j||t-doneThisWeek(e.muscle)-did-left<2)return false;
  e.oneMore=j;return true}catch(err){return false}}
/* keep the reply on the exercise, so the card can show it */
function setReply(e,j){try{const x=coachReply(e,j);if(x)e.say=x;else delete e.say}catch(err){delete e.say;ev('js-error','coachReply: '+err.message)}}
/* same weight, other reps: just show it in the sets that are left. Only a new weight asks for a tap */
function settleReps(e){const g=e.sug;if(!g||g.src==='ai'||g.dir!=='same')return;const n=e.sets.find((x,k)=>k>g.from&&!x.done&&!x.drop);if(!n||n.edited||Math.abs(n.w-g.w)>0.01)return;
  e.sets.forEach((x,k)=>{if(k>g.from&&!x.done&&!x.drop&&!x.edited){if(x.r!==g.r)x.chgAt=Date.now();x.r=g.r}});delete e.sug}
/* still true? If you've picked another weight since, the words would no longer fit */
function replyNow(e){const y=e.say;if(!y)return null;const last=e.sets.reduce((m,x,k)=>x.done&&!x.drop?k:m,-1);if(last!==y.from)return null;
  const n=e.sets.find((x,k)=>k>y.from&&!x.done&&!x.drop);if(y.fin)return n?null:y;if(!n)return null;
  return e.sug&&e.sug.src!=='ai'||Math.abs(n.w-y.w)<0.01&&n.r===y.r?y:null}
