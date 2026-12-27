/* ===== Your goal =====
   Flowfit suggests a goal and works out the target; you accept it or change it. Nothing changes a goal by itself.
   S.goal  = {k, set, kg0, end, kg?, lift?, paused?}   k: muscle | strength | both | cut | recomp (the same words training uses)
             kg = the weight to reach (kg), lift = {n, w0, w} for a strength goal, end = the date, paused = the day it was paused
   S.goals = goals that ended, oldest first: the same, plus {over, how: 'done' | 'changed' | 'stopped', sum}
   Everything on the card is worked out here from what was logged. The AI only puts it in words, when asked. */
const GOALS={muscle:['Build muscle','Gain slowly while your lifts go up'],strength:['Get stronger','Lift more on your main exercise'],both:['Muscle and strength','Gain slowly and lift heavier'],
  cut:['Lose fat','Lose slowly and keep your strength'],recomp:['Lean and fit','Same weight, more muscle']};
const goalKg=()=>{const b=bodyTrend();return b?b.avg7:null};
const goalUp=k=>k==='muscle'||k==='both';
const bmiOf=kg=>{const h=(+S.profile.height||0)/100;return h>1&&kg?kg/h/h:null};
const goalMinor=()=>+S.profile.age>0&&+S.profile.age<18;
/* what we'd suggest to someone who hasn't said: from weight and height only */
function goalPick(){const t=(S.profile.train||{}).goal;if(GOALS[t])return t;const b=bmiOf(goalKg());return b==null||b<25?'muscle':b<28?'recomp':'cut'}
/* the weight a goal can safely reach in so many weeks: [suggested, least, most], in kg. Gaining 0.35% a week (0.6% at most), losing 0.5% (1% at most), never under a healthy weight */
function goalKgPlan(k,wk){const kg=goalKg();if(!kg||goalMinor())return null;const h=(+S.profile.height||0)/100,low=h>1?18.5*h*h:kg*.85;
  if(goalUp(k))return [kg*(1+.0035*wk),kg+.5,kg*(1+.006*wk)];
  if(k==='cut'){if(kg-1<low)return null;return [Math.max(low,kg*(1-.005*wk)),Math.max(low,kg*(1-.01*wk)),kg-.5]}
  return null}
const half=kg=>fromDisp(Math.round(toDisp(kg)*2)/2);
/* a strength goal: the first main lift with some history, a few real steps up from what you lift now */
function goalLift(wk){const n=mainLifts().find(x=>!isTime(x)&&liftSessions(x).length>=2&&liftSessions(x).at(-1).w>0);if(!n)return null;
  const w0=liftSessions(n).at(-1).w,cur=r1(toDisp(w0)),k=Math.max(1,Math.round(wk/4*({new:1,mid:.75,adv:.5}[(S.profile.train||{}).exp]||.75)));let w=stepFrom(n,cur,1,1);
  for(let i=1;i<k;i++){const x=stepFrom(n,w,1,1);if(x>cur*1.25)break;w=x}return {n,w0,w:fromDisp(w)}}
function goalMake(k,wk=12,kg=null){const p=goalKgPlan(k,wk),g={k,set:todayISO(),kg0:goalKg(),end:addDays(todayISO(),wk*7)};if(p)g.kg=kg==null?half(p[0]):kg;if(k==='strength'){const l=goalLift(wk);if(l)g.lift=l}return g}
function goalStart(g){goalOver('changed');S.goal=g;goalSync()}
/* training, food and the coach read the goal from the profile */
function goalSync(){const g=S.goal,t=S.profile.train||(S.profile.train={exp:'new',where:'gym'});if(!g)return;t.goal=g.k;t.target={date:g.end,text:goalTo(g),set:g.set};save()}
function goalOver(how){const g=S.goal;if(!g)return null;const o={...g,over:todayISO(),how,sum:goalSum(g)};delete o.paused;/* a goal changed the same day, before any workout, was only a try */if(how!=='changed'||o.sum.n||diffDays(g.set,o.over)>2)(S.goals||(S.goals=[])).push(o);S.goal=null;if(S.profile.train)delete S.profile.train.target;if(C().goalWhy)delete C().goalWhy;return o}
/* a goal set before this page existed carries over */
function goalOld(){if(S.goal||S.goalSeen)return;S.goalSeen=1;const t=S.profile.train,x=t&&t.target;if(!x||!x.date||x.date<todayISO()||!GOALS[t.goal])return;
  const set=x.set&&x.set<=todayISO()?x.set:todayISO(),w=[...S.profile.weights].sort((a,b)=>Math.abs(diffDays(a.date,set))-Math.abs(diffDays(b.date,set)))[0];S.goal={k:t.goal,set,kg0:w?w.kg:null,end:x.date,...(x.text?{say:x.text}:{})}}
const goalTo=g=>g.lift?`${g.lift.n} ${fmtW(g.lift.w)} ${U()}`:g.kg?`${fmtW(g.kg)} ${U()}`:g.say||'';
const since=g=>S.sessions.filter(s=>s.date>=g.set);
function liftMoves(from){const o={up:[],flat:[],down:[]};strengthNames().forEach(n=>{const st=liftStatus(n),l=st.L.at(-1);if(!l||l.date<from||st.key==='new')return;o[{progressing:'up',stalled:'flat',dropping:'down'}[st.key]].push(n)});return o}
/* what happened, for a goal that ends */
function goalSum(g){const ss=since(g),kg=goalKg(),up=strengthNames().filter(n=>{const L=liftSessions(n),a=L.filter(x=>x.date>=g.set);if(!a.length)return false;const b=L.filter(x=>x.date<g.set).at(-1)||a[0];return b!==a.at(-1)&&Math.max(...a.map(x=>x.e))>b.e*1.005}).length;
  return {n:ss.length,wk:Math.max(1,Math.round(diffDays(g.set,todayISO())/7)),kg0:g.kg0||null,kg:kg||null,up}}
/* Where the goal stands. Only trends count: three weeks of training, weigh-ins over at least a week, the last three sessions of a lift.
   st: learn | on | look | paused | done.  rows: what matters for this goal.  next: the one thing to do, with a reason */
function goalState(g){
  const t=todayISO(),from=addDays(t,-20),first=S.sessions.length?sorted()[0].date:t,start=[from,first].sort().at(-1),days=Math.max(1,diffDays(start,t)+1),f=S.profile.freq,
    got=S.sessions.filter(s=>s.date>=start).length,due=Math.max(1,Math.round(f*days/7)),wk=weekSessions(weekStart(t)).length,b=bodyTrend(),n=nutri(),mv=liftMoves(addDays(t,-28)),lifts=mv.up.length+mv.flat.length+mv.down.length,
    weighs=S.profile.weights.filter(w=>diffDays(w.date,t)<=28).length,pw=b&&weighs>=3?b.perWeek:null,rows=[],bad=[];
  const age=diffDays(g.set,t),fresh=S.sessions.length<4||days<10;
  /* training */
  const train=fresh?'none':got/due>=.7?'ok':got/due<.5?'bad':'mid';
  rows.push({k:'Workouts',v:`${wk} of ${f}`,s:'this week',c:train==='bad'?'bad':wk>=f||train==='ok'?'ok':''});if(train==='bad')bad.push('train');
  /* lifts */
  const str=!lifts?'none':mv.down.length>=2&&mv.down.length>mv.up.length?'bad':mv.up.length&&mv.up.length>=mv.down.length?'ok':'mid';
  rows.push({k:'Strength',v:str==='none'?'Not enough yet':str==='ok'?'Going up':str==='bad'?'Slipping':g.k==='cut'?'Holding':'Staying the same',s:str==='none'?'':mv.up.length?`${mv.up.length} of ${lifts} lifts`:`${lifts} lift${lifts>1?'s':''}`,c:str==='bad'?'bad':str==='ok'||g.k==='cut'&&str==='mid'?'ok':''});if(str==='bad')bad.push('str');
  /* weight, only where the goal is about it */
  let wt='none';
  if(g.k!=='strength'){const s=n&&pw!=null?n.status:null;wt=pw==null?'none':s==='ok'?'ok':s==='slow'?'mid':'bad';
    const near=pw!=null&&Math.abs(toDisp(pw))<.1;rows.push({k:'Weight',v:pw==null?'Not enough yet':near?'Steady':`${pw>0?'+':'−'}${r1(Math.abs(toDisp(pw))).toFixed(1)} ${U()}`,s:pw==null?'':near?'':'a week',c:wt==='bad'?'bad':wt==='ok'?'ok':''});if(wt==='bad')bad.push('wt')}
  /* reached? the average of the last week has to be there, not one weigh-in; a lift counts at 5 reps or more */
  const kg=b&&diffDays(S.profile.weights.map(w=>w.date).sort().at(-1),t)<=10?b.avg7:null,done=age>=1&&(g.lift?liftSessions(g.lift.n).some(x=>x.date>=g.set&&x.sets.some(y=>y.w>=g.lift.w-.01&&y.r>=5)):g.kg&&kg&&g.kg0?(g.kg>g.kg0?kg>=g.kg-.05:kg<=g.kg+.05):false);
  const st=g.paused?'paused':done?'done':fresh||(lifts===0&&pw==null)?'learn':bad.length?'look':'on';
  /* the one next step */
  const left=Math.max(0,f-wk),nx=(txt,why,a,l,d='')=>({txt,why,a,l,d});let next;
  const ratio=`You did ${got} of about ${due} planned workouts in the last ${days>=20?'3 weeks':days+' days'}.`,wtWhy=pw==null?'':`Your weight moved ${pw>0?'up':'down'} about ${r1(Math.abs(toDisp(pw))).toFixed(1)} ${U()} a week over your last ${weighs} weigh-ins.`;
  if(st==='paused')next=nx('Your goal is paused. Your workouts and food still count.','Nothing is judged while it’s paused.','goalResume','Continue');
  else if(done)next=nx('You got there. Finish this goal and pick the next one.',g.lift?`You lifted ${fmtW(g.lift.w)} ${U()} for 5 reps or more on ${g.lift.n}.`:`Your average this week is ${fmtW(kg)} ${U()}, and the goal was ${fmtW(g.kg)} ${U()}.`,'goalEnd','Finish goal');
  else if(train==='bad')next=nx('You’ve had some days off. Start again with one easy workout.',ratio,'nav','Go to today','workout');
  else if(st==='learn')next=nx(`Keep logging your workouts. I’ll have a clearer picture ${S.sessions.length<4?`after ${4-S.sessions.length} more`:'soon'}.`,'A trend needs a few workouts and a few weigh-ins. One good or bad day says very little.','nav','Go to today','workout');
  /* eating to grow under a "stay lean" goal: the goal may be out of date, so ask instead of telling him off */
  else if(g.k==='recomp'&&n&&n.status==='up'&&str==='ok')next=nx('Your weight and your lifts are both going up. Are you building muscle now?',`${wtWhy} “Lean and fit” expects your weight to stay about the same.`,'goalTry','Switch to Build muscle','muscle');
  else if(wt==='bad'&&n)next=nx(n.msg,wtWhy,'nav','Open food','food');
  else if(str==='bad')next=nx(`${mv.down[0]} is going down. Rest well and keep the weight where it is.`,`${mv.down.length} of ${lifts} lifts are below your own recent average.`,'openLift','See the lift',mv.down[0]);
  else{const late=goalLate(g,pw,kg,weighs,age);
    if(late)next=nx(`At your pace you’ll be there around ${fmtD(late)}. Move the date?`,`${wtWhy} The date now is ${fmtD(g.end)}.`,'goalMove','Move the date',late);
    else if(g.k!=='strength'&&pw==null)next=nx('Weigh yourself 2 or 3 times this week.','Without a few weigh-ins there is no weight trend to go by.','nav','Log weight','profile');
    else if(mv.flat.length&&mv.flat.length>=mv.up.length)next=nx(`${mv.flat[0]} is stuck. Try one more rep before more weight.`,'There was no better set in your last 3 workouts of it.','openLift','See the lift',mv.flat[0]);
    else if(left)next=nx(`${left} more workout${left>1?'s':''} this week keep${left>1?'':'s'} you on track.`,`${ratio}${mv.up.length?` ${mv.up.length} of ${lifts} lifts are going up.`:''}`,'nav','Go to today','workout');
    else next=nx('Week done. Rest, eat well and come back fresh.',`${ratio}${mv.up.length?` ${mv.up.length} of ${lifts} lifts are going up.`:''}`,'','')}
  return {st,rows,next,kg}}
/* the day the weight goal is reached at today's pace, when that is well after the date you picked. Needs three weeks and five weigh-ins */
function goalLate(g,pw,kg,weighs,age){if(!g.kg||!kg||pw==null||age<21||weighs<5)return null;const d=g.kg-kg;if(Math.sign(d)!==Math.sign(pw)||Math.abs(pw)<.05)return null;const days=Math.round(d/pw*7);if(days>365)return null;const on=addDays(todayISO(),days);return diffDays(g.end,on)>=21?on:null}
const GOAL_ST={learn:['Still learning',''],on:['On track','ok'],look:['Needs a look','bad'],paused:['Paused',''],done:['You got there','ok']};
/* start, now and target on one line. No percentage: it is only where you are */
function goalTrack(g,kg){let a,b,c;if(g.lift){a=g.lift.w0;b=g.lift.w;c=Math.max(a,...liftSessions(g.lift.n).filter(x=>x.date>=g.set).map(x=>x.w))}else if(g.kg&&g.kg0){a=g.kg0;b=g.kg;c=kg||a}else return '';
  const p=Math.max(0,Math.min(1,(c-a)/((b-a)||1)))*100;return `<div class="gtrack" role="img" aria-label="Started at ${fmtW(a)}, now ${fmtW(c)}, goal ${fmtW(b)} ${U()}"><div class="gt-l"><i style="width:${p.toFixed(1)}%"></i><b style="left:${p.toFixed(1)}%"></b></div><div class="gt-n tn"><span>${fmtW(a)}</span><span class="now" style="left:${Math.max(14,Math.min(84,p)).toFixed(1)}%">${p>10&&p<88?`${fmtW(c)} now`:''}</span><span>${fmtW(b)} ${U()}</span></div></div>`}
function goalCard(){goalOld();const g=S.goal;
  if(!g){const last=(S.goals||[]).at(-1),k=goalPick(),fin=last&&last.how==='done'&&diffDays(last.over,todayISO())<14;
    return `<section class="card gcard"><div class="gc-h"><div><h3>${fin?'What’s next?':'Set your goal'}</h3><p>${fin?`You finished “${esc(GOALS[last.k][0])}”. Pick the next one.`:'Flowfit works out a target from what it knows. You decide.'}</p></div></div>
     <button class="gs-pick tap" data-a="goalOpen"><span><span class="k">Suggested for you</span><b>${GOALS[k][0]}</b><span>${GOALS[k][1]}</span></span>${I('chevR',18)}</button></section>`}
  const x=goalState(g),[sl,sc]=GOAL_ST[x.st],to=goalTo(g),left=diffDays(todayISO(),g.end),w=C().goalWhy,open=!!ui.goalWhy,wv=w&&w.date===todayISO()&&w.k===g.k,nx=x.next;
  return `<section class="card gcard" id="goalCard"><div class="gc-h"><div><h3>${GOALS[g.k][0]}</h3><p>${[to,g.paused?'':left>=0?`by ${fmtD(g.end)}`:'the date has passed'].filter(Boolean).join(' ')}</p></div><button class="icon-round tap" data-a="goalOpen" aria-label="Edit your goal">${I('pencil',18)}</button></div>
   <span class="gst ${sc}">${sl}</span>
   ${goalTrack(g,x.kg)}
   ${g.paused?'':`<div class="grows">${x.rows.map(r=>`<div><i class="${r.c}"></i><span>${r.k}</span><b class="tn">${r.v}${r.s?` <small>${r.s}</small>`:''}</b></div>`).join('')}</div>`}
   <div class="gnext"><p>${esc(nx.txt)}</p>${open?`<div class="why-pop"><span class="sm muted">${esc(nx.why)}</span>${ui.busy.goal?aiWait(2):wv?`<div class="why-ai">${aiMark(18)}<span class="why-t${aiIn('goal')}">${esc(w.text)}</span></div>`:coachReady()&&!ui.cerr.goal?`<button class="link tap" data-a="goalAsk" ${offBtn()}>Ask the coach</button>`:''}${errLine('goal')}</div>`:''}
    <div class="gn-a">${nx.a?`<button class="btn ${x.st==='done'?'btn-primary':'btn-ghost'} btn-sm tap" data-a="${nx.a}" data-v="${esc(nx.d)}" data-n="${esc(nx.d)}" data-d="${esc(nx.d)}">${nx.l}</button>`:''}<button class="link tap" data-a="goalWhy" aria-expanded="${open}">${open?'Hide':'Why this?'}</button></div></div></section>`}
function runGoalWhy(){const g=S.goal;if(!g)return;return runCoach('goal',async()=>{const x=goalState(g),data=coachData({weeks:4,limit:4});
  data.goal={name:GOALS[g.k][0],target:goalTo(g)||null,endDate:g.end,status:GOAL_ST[x.st][0],signals:x.rows.map(r=>`${r.k}: ${r.v} ${r.s}`.trim()),nextStep:x.next.txt,reason:x.next.why};
  const out=await /* 'why' is a job the server knows; it refuses names it doesn't */coachJSON('why',{type:'object',additionalProperties:false,required:['explain'],properties:{explain:{type:'string'}}},ask('Explain in 2 short, friendly sentences (under 45 words) why DATA.goal.nextStep is the right next step, using only DATA. The status, the numbers and the target are already worked out: never change them, never add a number that is not in DATA, and never claim fat or muscle change from body weight alone.',data),{effort:'low'});
  const t=typeof out.explain==='string'?out.explain.trim():'';if(!t||!numbersOK(t,data))throw new CoachErr('bad','The coach couldn’t explain this one. The reason above is how the app set it.');C().goalWhy={date:todayISO(),k:g.k,text:t.slice(0,320)}})}
/* ---- the goal sheet: pick, see the suggestion and why, change it, start. One page ---- */
const goalWks=g=>Math.max(1,Math.round(diffDays(g.set,g.end)/7));
Object.assign(SHEETS,{goal(){const d=ui.gd,cur=S.goal,same=cur&&cur.k===d.k,p=goalKgPlan(d.k,d.wk),g=d.g,ex=(S.profile.train||{}).exp,sug=goalPick();
  const facts=[goalKg()&&`${fmtW(goalKg())} ${U()}`,+S.profile.height&&`${S.profile.height} cm`,`${S.profile.freq} days a week`,ex&&TRAIN_L.exp[ex]&&TRAIN_L.exp[ex].toLowerCase()].filter(Boolean).join(', ');
  const rate=p&&g.kg&&goalKg()?Math.abs(toDisp(g.kg)-toDisp(goalKg()))/d.wk:0;
  const why=d.k==='strength'?(g.lift?`That’s ${r1(toDisp(g.lift.w)-toDisp(g.lift.w0))} ${U()} more than now, in steps your equipment really has.`:'Log a main exercise twice and a lift target shows here. Until then the goal is to see your lifts go up.')
    :d.k==='recomp'?'No target weight: the scale stays about the same while your lifts go up.'
    :goalMinor()?'No target weight while you’re under 18. The goal is to train well and see your lifts go up.'
    :!goalKg()?'Log your weight once and a target shows here.':!p?'You’re already light for your height, so there’s no weight to lose. “Lean and fit” suits you better.'
    :`About ${rate<.1?'0.1':r1(rate).toFixed(1)} ${U()} a week. ${d.k==='cut'?'Slow enough to keep your muscle.':'Slow enough that most of it isn’t fat.'}`;
  return sheetHead('Progress',cur?'Your goal':'Set your goal')+`<div class="sheet-body">
   <div class="gopts" role="radiogroup" aria-label="Goal">${Object.entries(GOALS).map(([k,[n,s]])=>`<button class="tap${k===d.k?' on':''}" role="radio" aria-checked="${k===d.k}" data-a="goalK" data-v="${k}"><span><b>${n}${k===sug&&!cur?'<em>Suggested</em>':''}</b><span>${s}</span></span>${I('check',18)}</button>`).join('')}</div>
   <div class="gsug"><div class="flabel">${same?'Your target':'Flowfit suggests'}</div>
    ${p?`<div class="gs-t"><button class="icon-round tap" data-a="goalStep" data-d="-1" aria-label="Lower">${I('minus',18)}</button><b class="tn">${fmtW(g.kg)}<small>${U()}</small></b><button class="icon-round tap" data-a="goalStep" data-d="1" aria-label="Higher">${I('plus',18)}</button></div>`
     :g.lift?`<div class="gs-t"><button class="icon-round tap" data-a="goalStep" data-d="-1" aria-label="Lower">${I('minus',18)}</button><b class="tn">${fmtW(g.lift.w)}<small>${U()}</small></b><button class="icon-round tap" data-a="goalStep" data-d="1" aria-label="Higher">${I('plus',18)}</button></div><p class="gs-n">${esc(g.lift.n)}</p>`:''}
    <div class="seg" role="group" aria-label="How long">${[8,12,16].map(w=>`<button class="tap" aria-pressed="${d.wk===w}" data-a="goalW" data-v="${w}">${w} weeks</button>`).join('')}</div>
    <p class="sm muted">${why} ${g.end?`Until ${fmtD(g.end)}.`:''}</p>${facts?`<p class="sm faint">Based on: ${esc(facts)}.</p>`:''}</div>
   <button class="btn btn-primary btn-block tap" data-a="goalSave">${!cur?'Start this goal':same?'Save':'Switch to this goal'}</button>
   ${cur?`${same?'':'<p class="sm muted" style="margin:0;text-align:center">Your goal now is kept in History.</p>'}<div class="gends"><button class="btn btn-ghost btn-block tap" data-a="${cur.paused?'goalResume':'goalPause'}">${I(cur.paused?'play':'pause',17)} ${cur.paused?'Continue':'Pause'}</button><button class="btn btn-ghost btn-block tap" data-a="goalEnd">${I('flag',17)} Finish</button></div>`:''}</div>`},
 /* how a goal went: shown when you finish one, and from History */
 goalsum(){const g=ui.gsum;if(!g)return '';const s=g.sum,past=!!g.over;return sheetHead(past?({done:'Reached',changed:'Changed',stopped:'Ended'})[g.how]:'Finish goal',GOALS[g.k][0])+`<div class="sheet-body"><p class="muted" style="margin:0">${fmtD(g.set)} to ${fmtD(g.over||todayISO())}${goalTo(g)?` · goal ${esc(goalTo(g))}`:''}</p>
   <div class="grows gall"><div><span>Workouts</span><b class="tn">${s.n}</b></div><div><span>Lifts that went up</span><b class="tn">${s.up}</b></div>${s.kg0&&s.kg?`<div><span>Weight</span><b class="tn">${fmtW(s.kg0)} → ${fmtW(s.kg)} ${U()}</b></div>`:''}</div>
   ${past?'':`<button class="btn btn-primary btn-block tap" data-a="goalEndGo">Finish this goal</button><button class="btn btn-ghost btn-block tap" data-a="closeSheet">Keep going</button>`}</div>`}});
Object.assign(act,{
  goalOpen(){const c=S.goal,k=c?c.k:goalPick(),wk=c?[8,12,16].reduce((a,b)=>Math.abs(b-goalWks(c))<Math.abs(a-goalWks(c))?b:a):12;ui.gd={k,wk,g:c?JSON.parse(JSON.stringify(c)):goalMake(k,wk)};if(c&&!c.kg&&goalKgPlan(k,wk))ui.gd.g.kg=goalMake(k,wk).kg;if(c&&k==='strength'&&!c.lift){const l=goalLift(wk);if(l)ui.gd.g.lift=l}openSheet('goal')},
  goalTry(d){act.goalOpen();act.goalK({v:d.v})},
  goalK(d){const c=S.goal,x=ui.gd;if(x.k===d.v)return;x.k=d.v;x.g=c&&c.k===d.v?JSON.parse(JSON.stringify(c)):goalMake(d.v,x.wk);buzz(6);renderSheet()},
  goalW(d){const x=ui.gd;x.wk=+d.v;const n=goalMake(x.k,x.wk),c=S.goal;x.g=c&&c.k===x.k?{...c,kg:n.kg,lift:n.lift||c.lift,end:addDays(c.set,x.wk*7)<=todayISO()?n.end:addDays(c.set,x.wk*7)}:n;buzz(6);renderSheet()},
  goalStep(d){const x=ui.gd,g=x.g;if(g.lift){const c=r1(toDisp(g.lift.w)),v=stepFrom(g.lift.n,c,+d.d),w0=r1(toDisp(g.lift.w0));if(v<=w0||v>w0*1.5){buzz([10,40,10]);return}g.lift.w=fromDisp(v)}
    else{const p=goalKgPlan(x.k,x.wk);if(!p)return;const v=half(g.kg+fromDisp(.5)*+d.d);if(v<p[1]-.3||v>p[2]+.3){buzz([10,40,10]);toast(+d.d*(x.k==='cut'?-1:1)>0?'That’s as fast as is safe. Pick more weeks for more.':'That’s where you are now');return}g.kg=v}buzz(6);renderSheet()},
  goalSave(){const x=ui.gd,c=S.goal;if(c&&c.k===x.k){const p=c.paused;S.goal={...x.g};if(p)S.goal.paused=p;delete S.goal.say;goalSync()}else goalStart(x.g);ui.goalWhy=false;delete C().goalWhy;refreshDraft();closeSheet();render();buzz(20);toast(c&&c.k===x.k?'Goal saved':`Goal started · ${GOALS[x.k][0]}`)},
  goalPause(){S.goal.paused=todayISO();save();closeSheet();render();toast('Goal paused')},
  goalResume(){const g=S.goal;if(!g)return;if(g.paused){g.end=addDays(g.end,Math.max(0,diffDays(g.paused,todayISO())));delete g.paused;goalSync()}if(ui.sheet)closeSheet();render();buzz(12);toast(`Welcome back · until ${fmtD(g.end)}`)},
  goalEnd(){const g=S.goal;if(!g)return;ui.gsum={...g,sum:goalSum(g)};openSheet('goalsum')},
  goalEndGo(){const g=S.goal;if(!g)return;const won=goalState({...g,paused:null}).st==='done';goalOver(won?'done':'stopped');ui.goalWhy=false;closeSheet();render();buzz(won?[20,50,40]:12);toast(won?'Goal reached':'Goal finished. It’s kept in History.')},
  goalPast(d){const g=(S.goals||[])[+d.d];if(!g)return;ui.gsum=g;openSheet('goalsum')},
  goalMove(d){const g=S.goal,old=g.end;g.end=d.v;goalSync();render();buzz(12);toast(`New date · ${fmtD(d.v)}`,()=>{g.end=old;goalSync();render()})},
  goalWhy(){ui.goalWhy=!ui.goalWhy;buzz(6);render()},
  goalAsk(){runGoalWhy()},
  histMonth(d){const [y,m]=(ui.hMonth||todayISO().slice(0,7)).split('-').map(Number),x=new Date(y,m-1+(+d.d),1);ui.hMonth=iso(x).slice(0,7);ui.hAll=false;buzz(6);render()},
  histAll(){ui.hAll=!ui.hAll;buzz(6);render()}});
