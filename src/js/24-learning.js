/* ======== learning data: every decision made twice (app vs AI), what you did, and how it went ======== */
function ev(type,detail){try{if(!Array.isArray(S.events))S.events=[];S.events.push({at:Date.now(),date:todayISO(),type,detail:String(detail||'').slice(0,500),build:myBuild()||''});if(S.events.length>3000)S.events.splice(0,S.events.length-3000)}catch(e){}}
window.addEventListener('error',e=>{ev('js-error',`${e.message||''} @${(e.filename||'').split('/').pop()}:${e.lineno||''}`);try{save()}catch(_){}});
window.addEventListener('unhandledrejection',e=>{ev('js-error',`promise: ${String(e.reason&&e.reason.message||e.reason).slice(0,300)}`)});
function DEC(){if(!Array.isArray(S.decisions))S.decisions=[];return S.decisions}
const decFind=(e,j,a=S.active)=>{return DEC().find(d=>d.key===(a&&a.started)&&d.eid===e.id&&d.j===j)};
function decLog(e,j){try{
  const a=S.active, s=e.sets[j], nx=e.sets.findIndex((x,k)=>k>j&&!x.done&&!x.drop), g=e.sug&&e.sug.src!=='ai'&&e.sug.from===j?e.sug:null, ph=phaseNow();
  const tr=traineeFor(e.name), fa=fatigueFor(e.name), lo=e.tg&&e.tg.lo||s.r0||s.r, extrasSoFar=e.sets.filter((x,k)=>k<=j&&x.bonus).length;
  let app=nx<0?{action:'done',why:'Planned sets finished',code:'enough_for_today'}:{action:'continue',w:r1(toDisp(g?g.w:e.sets[nx].w)),r:g&&g.reps?g.r:e.sets[nx].r,why:g?g.why:'Keep the plan',code:appCode(g,s)};
  /* learned: if you usually do one more set here (or keep going after "stop"), the trainee suggests it too */
  if(nx<0&&tr&&(tr.extra>=0.5||tr.pushOn)&&extrasSoFar<2&&!s.pain&&!(s.read&&(s.read.drop||0)>=3)&&s.r>=lo-1)
    app={action:'extra',w:r1(toDisp(s.w)),r:Math.max(lo,s.r-Math.round(fa?fa.avg:1)),why:'You usually do one more set here',code:'usual_extra_set'};
  if(g&&g.w!=null&&nx>=0&&!g.reps)app.r=e.sets[nx].r;
  if(app.w!=null){const same=Math.abs(fromDisp(app.w)-s.w)<0.01,base=same?s.r:repsAt(r1(toDisp(s.w)),s.r,app.w);
    if(base!=null&&isFinite(base))app.pred=Math.max(1,Math.round(base-(fa?fa.avg:1)-(s.read&&s.read.shortRest?1:0)+(tr&&tr.bias||0)))}
  app.conf=confidence(e,j);
  const prevD=decFind(e,j);if(prevD)DEC().splice(DEC().indexOf(prevD),1); /* re-ticking a set replaces its row (same ID, so the sheet updates it) */
  DEC().push({id:prevD?prevD.id:uid(),key:a.started,at:Date.now(),date:todayISO(),eid:e.id,ex:e.name,j,setNo:e.sets.slice(0,j+1).filter(x=>!x.drop).length,
    sit:{read:s.read?s.read.text:'',w:r1(toDisp(s.w)),r:s.r,tr:s.r0||null,rir:s.rir!=null?s.rir:null,strain:s.strain!=null?s.strain:null,rest:s.sig&&s.sig.restTakenSec,setSec:s.sig&&s.sig.setSec,min:s.sig&&s.sig.minutesIntoWorkout,ready:a.ready||'',block:ph.label,sleep:a.check&&a.check.sleep||'',energy:a.check&&a.check.energy||''},
    app});
  if(DEC().length>4000)DEC().splice(0,DEC().length-4000);
}catch(err){ev('js-error','decLog: '+err.message)}}
function decApp(e,j,app){const d=decFind(e,j);if(d)d.app=app}
/* the built-in coach's reason, as the same codes the AI uses */
function appCode(g,s){if(!g)return s&&s.read&&s.read.away?'distracted_rest':'on_track';const w=String(g.why||'');
  if(/pain/i.test(w))return 'pain';if(/short rest/i.test(w))return 'short_rest';if(/struggle/i.test(w))return 'struggling';
  if(g.dir==='up')return /easy/i.test(w)?'felt_easy':'reps_above_range';
  if(g.dir==='down')return /drop/i.test(w)?'big_rep_drop':/hard/i.test(w)?'felt_hard':'reps_below_range';
  return /inside your/i.test(w)?'on_track':/easy|beat/i.test(w)?'reps_above_range':'on_track'}
/* ======== the trainee: the built-in coach learns after every workout from what you did and what the AI said ======== */
function traineeFor(name){const T=S.trainee;return T&&T.ex&&T.ex[mkey(name)]||null}
function learnTrainee(){try{
  const by={}, avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  DEC().filter(d=>d.did).forEach(d=>{const k=mkey(d.ex);(by[k]=by[k]||[]).push(d)});
  const names={};S.sessions.filter(x=>!x.demo).slice(-30).forEach(x=>x.exercises.forEach(e=>{const k=mkey(e.name);names[k]=e.name;by[k]=by[k]||[]}));
  const ex={};
  Object.entries(by).forEach(([k,D])=>{
    /* reps: how far off its rep guesses were, when you used its weight (+ = you did more than it guessed) */
    const errs=D.filter(d=>d.app&&d.app.pred!=null&&d.app.w!=null&&d.did.w!=null&&d.did.action!=='stopped'&&d.did.action!=='drop'&&Math.abs(d.did.w-d.app.w)<0.01).map(d=>d.did.r-d.app.pred);
    const bias=errs.length>=2?clamp(Math.round(avg(errs)*2)/2,-3,3):0;
    /* weight: did you go heavier or lighter than what was suggested to you (the AI's call when it answered) */
    let n=0,up=0,down=0;D.forEach(d=>{const c=d.ai&&d.ai.w!=null&&!d.ai.bg?d.ai:d.app;if(!c||c.w==null||d.did.w==null||d.did.action==='stopped'||d.did.action==='drop')return;n++;if(d.did.w>c.w+0.01)up++;else if(d.did.w<c.w-0.01)down++});
    /* stopping: when it said "stop", did you keep going? */
    const st=D.filter(d=>d.app&&d.app.action==='done'),kept=st.filter(d=>d.did.action!=='stopped').length;
    /* extra sets: how often you did more sets than planned */
    const ses=S.sessions.filter(x=>!x.demo&&x.exercises.some(e=>mkey(e.name)===k)).slice(-6),xs=ses.filter(x=>x.exercises.some(e=>mkey(e.name)===k&&e.sets.some(z=>z.x))).length;
    /* how often the AI and the trainee agreed (the trainee's goal) */
    const both=D.filter(d=>d.ai&&d.app),agree=both.filter(d=>decScore(d).agree).length;
    ex[k]={name:D[0]?D[0].ex:names[k],bias,biasN:errs.length,n,heavier:n>=3&&up/n>=0.4,lighter:n>=3&&down/n>=0.4,pushOn:st.length>=3&&kept/st.length>=0.5,stops:st.length,stopsIgnored:kept,
      extra:ses.length>=2?Math.round(xs/ses.length*100)/100:0,sessions:ses.length,matchAI:both.length?Math.round(agree/both.length*100):null,pairs:both.length};
  });
  const before=JSON.stringify(S.trainee&&S.trainee.ex||{});S.trainee={v:1,at:Date.now(),ex};
  if(before!==JSON.stringify(ex))ev('trainee-learned',Object.values(ex).filter(x=>x.bias||x.heavier||x.lighter||x.pushOn||x.extra>=0.5).map(x=>`${x.name}: ${[x.bias?`reps ${x.bias>0?'+':''}${x.bias}`:'',x.heavier?'goes heavier':'',x.lighter?'goes lighter':'',x.pushOn?'keeps going after stop':'',x.extra>=0.5?'usually one more set':''].filter(Boolean).join(', ')}`).join('; ')||'nothing new');
}catch(err){ev('js-error','learnTrainee: '+err.message)}}
/* notes the AI reads before every set, learned from what you actually did (numbers only, never made up) */
function coachNotes(name){try{
  const k=mkey(name), t=traineeFor(name), D=DEC().filter(d=>d.did&&mkey(d.ex)===k), out=[];
  if(t&&t.stops>=3&&t.pushOn)out.push(`After a "stop" they kept going ${t.stopsIgnored} of ${t.stops} times: don't stop them early unless reps drop a lot or there is pain.`);
  if(t&&t.extra>=0.5)out.push(`They did more sets than planned in ${Math.round(t.extra*t.sessions)} of their last ${t.sessions} workouts on this exercise.`);
  if(t&&t.heavier)out.push('They often chose a heavier weight than suggested: suggestions here have been too light.');
  if(t&&t.lighter)out.push('They often chose a lighter weight than suggested: suggestions here have been too heavy.');
  const ai=D.filter(d=>d.ai&&d.ai.action!=='done'&&d.ai.w!=null&&d.did.w!=null&&d.did.action!=='stopped'&&Math.abs(d.did.w-d.ai.w)<0.01).map(d=>d.did.r-d.ai.r);
  if(ai.length>=2){const b=Math.round(ai.reduce((x,y)=>x+y,0)/ai.length*2)/2;if(Math.abs(b)>=1)out.push(`At the weight you suggested they did ${Math.abs(b)} rep${Math.abs(b)===1?'':'s'} ${b>0?'more':'fewer'} than you predicted, on average (${ai.length} sets).`)}
  const L=liftSessions(name).slice(-3).flatMap(x=>x.sets.map(z=>z.r)).filter(r=>r>0).sort((a,b)=>a-b);
  if(L.length>=4)out.push(`Their recent sets here were ${L[0]}–${L[L.length-1]} reps.`);
  return out.slice(0,5);
}catch(err){return []}}
function decAi(e,j,out,say,bg,a){const d=decFind(e,j,a);if(!d)return;d.aiRead=typeof out.read==='string'?out.read.slice(0,400):'';d.ai={action:out.decision,w:out.decision==='done'?null:out.weight,r:out.decision==='done'?null:out.reps,rest:out.rest,effort:out.effort,say:say||out.say||'',code:REASONS.includes(out.reason)?out.reason:'',bg:!!bg}}
/* when a set is ticked, it's what you "did" after the previous set's decision */
function decFill(e,j){try{
  const s=e.sets[j]; let k=j-1; while(k>=0&&!e.sets[k].done)k--; if(k<0)return;
  const d=decFind(e,k); if(!d||d.did)return; d.did={action:s.drop?'drop':s.bonus?'extra':'continue',w:r1(toDisp(s.w)),r:s.r};
}catch(err){}}
function decClose(a,sess){
  DEC().forEach(d=>{if(d.key!==a.started)return;d.sid=sess.id;const e=a.exercises.find(x=>x.id===d.eid),s=e&&e.sets[d.j];if(s){d.sit.feel=s.feel||'';if(s.strain!=null)d.sit.strain=s.strain;if(s.read)d.sit.read=s.read.text}if(!d.did)d.did={action:'stopped'}});
  setTimeout(learnTrainee,50); /* after the workout is in your history */
}
/* how well did a call predict what you did? (reps off, when you used that weight) */
function insightRows(){const by={};DEC().filter(d=>d.did).forEach(d=>{(by[d.ex]=by[d.ex]||[]).push({d,sc:decScore(d)})});
  const pct=(a)=>a.length?Math.round(a.filter(Boolean).length/a.length*100):'',avg=a=>a.length?Math.round(a.reduce((x,y)=>x+y,0)/a.length*100)/100:'';
  return exerciseNames().filter(n=>liftSessions(n).length).map(n=>{const L=liftSessions(n),h=habitsFor(n),D=by[n]||[],ae=D.map(x=>x.sc.appErr).filter(x=>x!=null),ie=D.map(x=>x.sc.aiErr).filter(x=>x!=null);
    const top=L.flatMap(x=>x.sets).filter(z=>z.w>0).reduce((a,b)=>!a||b.w>a.w||b.w===a.w&&b.r>a.r?b:a,null),ma=avg(ae),mi=avg(ie);
    const fa=D.map(x=>x.sc.followedApp).filter(x=>x!=null),fi=D.map(x=>x.sc.followedAi).filter(x=>x!=null);
    return ['ins:'+mkey(n),n,L.length,h.usualSets||'',h.usualRestSec||'',h.repDropPerSet!=null?h.repDropPerSet:'',top?`${fmtW(top.w)} kg × ${top.r}`:'',D.length,pct(ae.map(x=>x<=1)),pct(ie.map(x=>x<=1)),ma,mi,
      ae.length&&ie.length?(ma<mi-0.25?'App':mi<ma-0.25?'AI':'Same'):ae.length?'App only':ie.length?'AI only':'',pct(fa),pct(fi),todayISO()]})}
function decScore(d){
  const did=d.did||{}, sc={};
  const err=c=>c&&c.action==='continue'&&did.action&&did.w!=null&&c.w!=null&&Math.abs(did.w-c.w)<0.01?Math.abs(did.r-(c.pred!=null?c.pred:c.r)):null;
  sc.appErr=err(d.app&&{...d.app,action:d.app.action==='extra'?'continue':d.app.action}); sc.aiErr=d.ai?err({...d.ai,action:d.ai.action==='extra'?'continue':d.ai.action}):null;
  const same=(c)=>c&&(c.action==='done'?did.action==='stopped':did.action&&did.action!=='stopped'&&c.w!=null&&Math.abs(did.w-c.w)<0.01);
  sc.followedApp=d.app?!!same(d.app):null; sc.followedAi=d.ai?!!same(d.ai):null;
  sc.agree=d.ai?(d.app.action==='done')===(d.ai.action==='done')&&(d.app.action==='done'||(d.ai.w!=null&&Math.abs(d.app.w-d.ai.w)<0.01&&Math.abs(d.app.r-d.ai.r)<=1)):null;
  return sc;
}
/* your personal numbers, learned from your logs */
function modelRows(){
  const names=[...new Set(S.sessions.filter(s=>!s.demo).flatMap(s=>s.exercises.map(e=>e.name)))], t=todayISO(), rows=[];
  names.forEach(n=>{
    const L=liftSessions(n).filter(x=>x.e>0); if(!L.length)return; const last=L.at(-1), first=L[0];
    const old=[...L].reverse().find(x=>diffDays(x.date,t)>=28)||first, days=Math.max(7,diffDays(old.date,last.date));
    const ch=old.e>0?(last.e/old.e-1)*100:0;
    const drops=[], rests=[], spr=[]; let tg=0,hit=0;
    S.sessions.forEach(s=>s.exercises.filter(e=>e.name===n).forEach(e=>{const ms=e.sets.filter(x=>!x.d);
      for(let i=1;i<ms.length;i++)if(Math.abs(ms[i].w-ms[i-1].w)<0.01)drops.push(ms[i-1].r-ms[i].r);
      e.sets.forEach(x=>{if(x.sig&&x.sig.restTakenSec!=null&&x.sig.restTakenSec<900)rests.push(x.sig.restTakenSec);if(x.sig&&x.sig.secPerRep)spr.push(x.sig.secPerRep)});
      if(e.target&&e.target.kind!=='new'&&e.target.r){tg++;const top=ms.reduce((a,b)=>!a||b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a,null);if(top&&top.w>=e.target.w-1e-9&&top.r>=e.target.r)hit++}}));
    const med=a=>{if(!a.length)return '';const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)]};
    const gaps=L.slice(1).map((x,i)=>diffDays(L[i].date,x.date));
    rows.push(['ex:'+n,'Exercise',n,L.length,first.date,last.date,`${fmtW(Math.max(...L.map(x=>x.w)))} kg × ${L.reduce((m,x)=>x.w>=m.w?x:m,L[0]).r}`,Math.round(last.e*10)/10,Math.round(old.e*10)/10,Math.round(ch*10)/10,Math.round(ch/days*7*10)/10,
      drops.length?Math.round(drops.reduce((a,b)=>a+b,0)/drops.length*10)/10:'',med(rests),med(spr),`${stepFor(n)} kg (${hasInc(n)?'you set it':learnedStep(n)?'learned':'default'})`,tg?Math.round(hit/tg*100)+'%':'',gaps.length?Math.round(gaps.reduce((a,b)=>a+b,0)/gaps.length*10)/10:'',liftStatus(n).label,t,restFor(n)||'',(()=>{const f=fatigueFor(n);return `${L.length} sessions, ${f?f.n:0} set-to-set samples`})()]);
  });
  rows.push(['g:strength','You','Strength curve',S.sessions.length,'','','','','','','','','','','',`reps-vs-weight factor ${strengthK()} (textbook 30)`,'','',t,'','']);
  rows.push(['g:late','You','Doing an exercise later',S.sessions.length,'','','','','','','','','','','',`about ${latePenalty()} rep(s) fewer`,'','',t,'','']);
  VGROUPS.forEach(m=>{const ss=S.sessions.filter(s=>!s.demo&&s.exercises.some(e=>e.muscle===m)).map(s=>s.date).sort();if(!ss.length)return;
    const gaps=ss.slice(1).map((d,i)=>diffDays(ss[i],d)).filter(g=>g>0), wk=S.sessions.filter(s=>diffDays(s.date,t)<14).reduce((a,s)=>a+s.exercises.filter(e=>e.muscle===m).reduce((b,e)=>b+e.sets.filter(x=>!x.d).length,0),0)/2;
    rows.push(['mu:'+m,'Muscle',m,ss.length,ss[0],ss.at(-1),'','','','','','','','','',`target ${volTarget(m)??''} sets/wk, doing ${Math.round(wk*10)/10}`,gaps.length?Math.round(gaps.reduce((a,b)=>a+b,0)/gaps.length*10)/10:'','',t,'',''])});
  return rows;
}
function noteRows(){if(!S.trainee)learnTrainee();const ex=(S.trainee&&S.trainee.ex)||{},t=todayISO();
  return Object.values(ex).map(x=>['note:'+mkey(x.name),x.name,coachNotes(x.name).join(' ')||'(nothing learned yet)',x.bias?`${x.bias>0?'+':''}${x.bias} reps (${x.biasN} sets)`:'',x.heavier?'yes':'',x.lighter?'yes':'',x.pushOn?`yes (${x.stopsIgnored} of ${x.stops})`:'',x.sessions?`${Math.round(x.extra*100)}% of ${x.sessions} workouts`:'',x.matchAI!=null?x.matchAI:'',x.pairs,t])}
function scoreRows(){
  const by={}; DEC().filter(d=>d.did).forEach(d=>{const w=weekStart(d.date);(by[w]=by[w]||[]).push(d)});
  const evs=S.events||[];
  return Object.keys(by).sort().map(w=>{const L=by[w].map(d=>({d,sc:decScore(d)}));
    const pct=(f)=>{const v=L.map(f).filter(x=>x!=null);return v.length?Math.round(v.filter(Boolean).length/v.length*100):''};
    const avg=(f)=>{const v=L.map(f).filter(x=>x!=null);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length*100)/100:''};
    const inWk=x=>weekStart(x.date)===w;
    const sets=S.sessions.filter(s=>weekStart(s.date)===w).flatMap(s=>s.exercises.flatMap(e=>e.sets)), ov=sets.filter(x=>x.sig&&((x.sig.userWeightChange||0)!==0||(x.sig.userRepChange||0)!==0)).length;
    return ['wk:'+w,w,L.length,L.filter(x=>x.d.ai).length,pct(x=>x.sc.agree),avg(x=>x.sc.appErr),avg(x=>x.sc.aiErr),pct(x=>x.sc.followedApp),pct(x=>x.sc.followedAi),ov,evs.filter(x=>inWk(x)&&x.type==='ai-error').length,evs.filter(x=>inWk(x)&&x.type==='ai-rejected').length,evs.filter(x=>inWk(x)&&x.type==='js-error').length,evs.filter(x=>inWk(x)&&x.type==='ai-not-needed').length,evs.filter(x=>inWk(x)&&x.type==='pain').length]});
}
function decRow(d){const sc=decScore(d),a=d.app||{},ai=d.ai||{},did=d.did||{},s=d.sit||{};
  const say=c=>!c||!c.action?'':c.action==='done'?'Stop':c.action==='extra'?'Extra set':c.action==='continue'?'Next set':c.action;
  return [d.id,d.date,hhmm(d.at),d.ex,d.setNo,s.w,s.r,s.tr||'',s.rir!=null?s.rir:'',s.feel||'',s.strain!=null?s.strain:'',s.rest!=null?s.rest:'',s.setSec!=null?s.setSec:'',s.min!=null?s.min:'',s.ready||'',s.block||'',
    say(a),a.w!=null?a.w:'',a.r!=null?a.r:'',a.why||'',say(ai),ai.w!=null?ai.w:'',ai.r!=null?ai.r:'',ai.rest!=null?ai.rest:'',ai.say||'',
    did.action==='stopped'?'Stopped':did.action==='drop'?'Drop set':did.action==='extra'?'Extra set':did.action?'Next set':'',did.w!=null?did.w:'',did.r!=null?did.r:'',sc.agree==null?'':sc.agree?'yes':'no',sc.appErr!=null?sc.appErr:'',sc.aiErr!=null?sc.aiErr:'',sc.followedApp==null?'':sc.followedApp?'yes':'no',sc.followedAi==null?'':sc.followedAi?'yes':'no',s.read||'',d.aiRead||'',a.pred!=null?a.pred:'',a.conf||'',a.code||'',ai.code||'',d.ai?(ai.bg?'yes':'no'):'']}
const SYNC_V=6; /* bump when sheet columns change: everything is re-sent once */
function pendingRows(all){
  const y=SY(); all=all||y.v!==SYNC_V; y.d=y.d||{}; y.e=y.e||0; const out={Workouts:[],Sets:[],Targets:[],Coach:[],Body:[],Decisions:[],Events:[],Model:[],Scorecard:[],Insights:[],Notes:[]}, mark={s:{},b:{},c:y.c,d:{},e:y.e,m:null,sc:null};
  S.sessions.filter(s=>!s.demo).forEach(s=>{const h=hsh(s);if(!all&&y.s[s.id]===h)return;const r=sessionRows(s);Object.keys(r).forEach(k=>out[k].push(...r[k]));mark.s[s.id]=h});
  (S.coachLog||[]).forEach(x=>{if(!all&&x.at<=y.c)return;const d=new Date(x.at);
    out.Coach.push([`${x.at}-${x.kind}`,x.date||todayISO(),hhmm(x.at),COACH_KIND[x.kind]||x.kind,x.kind==='chat'?x.ask||'':shortAsk(x.ask),x.error?'':answerTxt(x.kind,x.answer),x.used||'',x.error?`${x.error.msg||''}${x.error.detail?' | '+x.error.detail:''}`:'',x.provider||'',x.model||'',x.kind==='chat'?'':x.ask||'',x.answer&&typeof x.answer==='object'?x.answer:'']);mark.c=Math.max(mark.c,x.at)});
  (S.profile.weights||[]).filter(w=>!w.demo).forEach(w=>{if(!all&&y.b[w.date]===w.kg)return;out.Body.push([w.date,w.date,w.kg]);mark.b[w.date]=w.kg});
  DEC().filter(d=>d.did).forEach(d=>{const r=decRow(d),h=hsh(r);if(!all&&y.d[d.id]===h)return;out.Decisions.push(r);mark.d[d.id]=h});
  (S.deleted||[]).forEach(x=>{if(!all&&x.at<=(y.del||0))return;if(S.sessions.some(s=>s.id===x.id))return;out.Workouts.push([x.id,'','','(deleted in the app)']);mark.del=Math.max(mark.del||0,x.at)});
  out.Reels=[];(S.reelLog||[]).forEach(x=>{if(!all&&x.at<=(y.r||0))return;out.Reels.push(x.row);mark.r=Math.max(mark.r||0,x.at)});
  (S.events||[]).forEach(x=>{if(!all&&x.at<=y.e)return;out.Events.push([`${x.at}-${x.type}`,x.date,hhmm(x.at),x.type,x.detail,x.build]);mark.e=Math.max(mark.e,x.at)});
  const n0=Object.values(out).reduce((a,r)=>a+r.length,0);
  /* learned numbers and the scorecard are recomputed; send only when something else changed or they did */
  const M=modelRows(), SC=scoreRows(), IN=insightRows(), NO=noteRows(), mh=hsh(M.map(r=>r.slice(0,-1))), sh=hsh(SC), ih=hsh(IN.map(r=>r.slice(0,-1))), nh=hsh(NO.map(r=>r.slice(0,-1)));
  out.Notes=[];if(all||n0||y.no!==nh){out.Notes=NO;mark.no=nh}
  out.Insights=[];if(all||n0||y.ins!==ih){out.Insights=IN;mark.ins=ih}
  if(all||n0||y.m!==mh){out.Model=M;mark.m=mh} if(all||n0||y.sc!==sh){out.Scorecard=SC;mark.sc=sh}
  const n=Object.values(out).reduce((a,r)=>a+r.length,0);
  return {out,mark,n:n0||((y.m!==mh||y.sc!==sh||y.ins!==ih||y.no!==nh)?out.Model.length+out.Scorecard.length+out.Insights.length+out.Notes.length:0)};
}
let syncTimer=null;
function syncSoon(ms=4000){if(!sheetUrl())return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>syncSheets(false),ms)}
async function syncSheets(all,manual){
  const url=sheetUrl(); if(!url){if(manual)toast('Add your Google Sheets link first');return}
  if(ui.syncing)return; if(!online()){if(manual)toast('Offline. It syncs when you’re back online');return}
  const {out,mark,n}=pendingRows(all); if(!n){if(manual)toast('Everything is already in your sheet');ui.syncErr=null;return}
  ui.syncing=true; if(manual)render();
  try{
    const mine=!!ownSheet(), who=whoTag(), pre=mine?'':installId().slice(0,6)+':';
    const tabs=Object.keys(out).filter(k=>out[k].length).map(k=>{const H=SHEET_TABS[k],W=H.length-1;return {name:PERSON_TABS.includes(k)?`${k} ${personTab()}`:k,header:H,rows:out[k].map(r=>{const a=r.map(cell).slice(0,W);while(a.length<W)a.push('');a[0]=pre+a[0];a.push(who);return a})}});
    const res=await fetchT(url,30000,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({app:'Flowfit',build:myBuild(),sentAt:new Date().toISOString(),tabs})});
    const j=await res.json(); if(!j||!j.ok)throw new Error(j&&j.error||'The sheet didn’t accept the data');
    const y=SY(); Object.assign(y.s,mark.s); Object.assign(y.b,mark.b); y.d=y.d||{}; Object.assign(y.d,mark.d); y.c=Math.max(y.c,mark.c); y.e=Math.max(y.e||0,mark.e); if(mark.r)y.r=Math.max(y.r||0,mark.r); if(mark.del)y.del=Math.max(y.del||0,mark.del); if(mark.ins)y.ins=mark.ins; if(mark.no)y.no=mark.no; if(mark.m)y.m=mark.m; if(mark.sc)y.sc=mark.sc; y.last=Date.now(); y.v=SYNC_V; ui.syncErr=null; save();
    if(manual)toast(`Sent ${n} row${n>1?'s':''} to Google Sheets`);
  }catch(e){ui.syncErr=String(e&&e.message||e).slice(0,160);if(manual)toast('Couldn’t reach your sheet. Check the link');}
  finally{ui.syncing=false;render()}
}
function sheetLine(){
  const u=sheetUrl(), y=SY(), p=u?pendingRows(false).n:0;
  const sub=!u?'Send every workout, set, target and Coach answer to your own sheet':ui.syncing?'Syncing…':ui.syncErr?`Last try failed: ${ui.syncErr}`:p?`${p} row${p>1?'s':''} waiting${y.last?` · last sync ${fmtD(iso(new Date(y.last)))} ${hhmm(y.last)}`:''}`:y.last?`All synced · ${fmtD(iso(new Date(y.last)))} ${hhmm(y.last)}`:'Connected';
  return LINK('openSheetSync','Google Sheets',esc(sub),u?'':'Connect');
}
function setInc(name,v){incs()[stepKey(name)]=fromDisp(v);refreshDraft();closeSheet();render();buzz(15);toast(`${name}: goes up in ${v} ${U()} steps`)}
function openSheet(name){
  const was=!!ui.sheet,prev=ui.sheet; ui.sheet=name; const r=$('#sheetRoot'); r.classList.remove('closing');
  if(!was){ovOpen();const old=$('#sheetRoot .sheet'),sd=$('#sheetRoot .shade');if(old){old.style.transform='';old.style.transition=''}if(sd){sd.style.opacity='';sd.style.transition=''}}
  if(was){const sh=$('#sheetRoot .sheet'),h0=sh.offsetHeight;patch(sh,SHEETS[name]());
    /* one pop-up turning into another: a taller one keeps rising, the new content slides in */
    if(prev!==name&&MO.on()){const up=sh.offsetHeight-h0;if(up>4)sh.animate([{translate:`0 ${up}px`},{translate:'0 0'}],{duration:380,easing:MO.ios});sh.querySelectorAll('.sheet-body').forEach(b=>moIn(b,24,0))}}else renderSheet();
  setTimeout(()=>{const f=$('#sheetRoot input:not([readonly]):not([type=hidden]), #sheetRoot textarea:not([readonly])');if(f&&['exercise','day','profile','restore'].includes(name))f.focus();if(name==='backup'){const b=$('#bkText');b&&b.select()}},80);
}
function renderSheet(){
  const r=$('#sheetRoot');
  if(!ui.sheet){r.innerHTML='';return}
  const sh=$('#sheetRoot .sheet');
  if(sh) patch(sh,SHEETS[ui.sheet]());
  else r.innerHTML=`<div class="shade" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true">${SHEETS[ui.sheet]()}</div>`;
}
function closeSheet(o){
  if(!ui.sheet) return; ui.sheet=null; ui.confirm=null;
  if(!(o&&o.fromPop)) ovClosed();
  const r=$('#sheetRoot'); r.classList.add('closing');
  setTimeout(()=>{if(!ui.sheet){r.innerHTML='';r.classList.remove('closing')}},285);
}

