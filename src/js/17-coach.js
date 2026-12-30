/* ---------- AI coach: every question goes to our server, which asks Claude (29f-account.js) ---------- */
const HAIKU='claude-haiku-5-5';   /* the only model, in both apps */
const inFrame=(()=>{try{return window.top!==window.self}catch(e){return true}})();
function C(){if(!S.coach)S.coach={on:true,body:true,hidePrompt:false,checkin:null,fixes:{},targets:null,review:null,chat:[]};
  delete S.coach.model;delete S.coach.fastDef;return S.coach}
const coachReady=()=>C().on&&aiOn();
const online=()=>!DT.off&&navigator.onLine!==false;
class CoachErr extends Error{constructor(code,msg,extra){super(msg);this.code=code;Object.assign(this,extra||{})}}
let qChain=Promise.resolve();
function queued(fn){const p=qChain.then(fn,fn);qChain=p.catch(()=>{});return p}
/* kind = what it is for (17-coach, 18-trainer, 29a-food): the server counts it towards that limit */
async function aiAsk(kind,body,{signal,stream}={}){
  if(!aiOn())throw new CoachErr('nokey',aiOffTxt());
  if(DT.fail||TRIAL)throw new CoachErr('server','The AI didn’t answer. Try again in a minute.');
  try{return await api('/ai',{body,headers:{'X-AI':kind},signal,res:stream?'stream':true,ms:stream?60000:40000})}
  catch(e){if(e.code==='plan'){ACC.ai=false;accFresh(true)}throw new CoachErr(({day:'rate',month:'rate',cap:'rate',ai:'server',slow:'rate'})[e.code]||e.code,e.message,{limit:e.code})}
}
const model=()=>HAIKU;
/* Claude Messages API: system prompt goes top-level, consecutive same-role turns are merged */
function toClaude(messages){
  const system=messages.filter(m=>m.role==='system').map(m=>m.content).join('\n\n'), out=[];
  messages.filter(m=>m.role!=='system').forEach(m=>{const r=m.role==='assistant'?'assistant':'user';
    if(out.length&&out.at(-1).role===r)out.at(-1).content+='\n\n'+m.content;else out.push({role:r,content:String(m.content)})});
  if(!out.length||out[0].role!=='user')out.unshift({role:'user',content:'Go ahead.'});
  return {system,messages:out};
}
const deltaText=j=>j.type==='content_block_delta'&&j.delta?.type==='text_delta'?j.delta.text:'';
/* every Coach question and answer is kept (and exported with backups) */
function clog(o){if(!Array.isArray(S.coachLog))S.coachLog=[];S.coachLog.push({at:Date.now(),date:todayISO(),provider:'Claude',model:model(),...o});if(S.coachLog.length>400)S.coachLog.splice(0,S.coachLog.length-400);save()}
const askText=messages=>{const u=[...messages].reverse().find(m=>m.role==='user');return u?String(u.content).split('\n\nDATA:')[0].slice(0,1200):''};
/* does a Coach message mention only the weight the app is using? */
/* record whether the app actually used the last Coach answer of this kind */
function markUsed(kind,v){if(String(v).startsWith('no'))ev('ai-rejected',`${kind}: ${v}`);const L=S.coachLog||[];for(let i=L.length-1;i>=0&&i>=L.length-6;i--)if(L[i].kind===kind&&L[i].used==null){L[i].used=v;save();return}}
const errObj=e=>({code:e&&e.code||'other',msg:e&&e.message||String(e),detail:e&&e.detail||null});
function coachJSON(name,schema,messages,{effort='medium',temp=0.4}={}){
  return queued(async()=>{
    let lastErr=null;
    for(let attempt=0;attempt<2;attempt++){
      try{
        let out;
        /* the tool is offered and the prompt says to call it. If a model answers in plain text, the JSON in it is used. */
        const cm=toClaude(messages);cm.system=(cm.system?cm.system+'\n\n':'')+`Always give your answer by calling the "${name}" tool, exactly once, with every required field. Do not answer in plain text.`;
        const {res}=await aiAsk(name,Object.assign(cm,{max_tokens:2500,tools:[{name,description:'Return the answer. Always call this.',input_schema:schema}]}));
        const j=await res.json(), t=(j.content||[]).find(b=>b.type==='tool_use'&&b.name===name);
        if(t) out=t.input;
        else{const txt=(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join(''),m=txt.match(/\{[\s\S]*\}/);if(!m)throw new SyntaxError('no tool output');out=JSON.parse(m[0])}
        clog({kind:name,ask:askText(messages),answer:JSON.parse(JSON.stringify(out)),attempt:attempt+1});
        return out;
      }catch(e){
        lastErr=e;
        if(e instanceof SyntaxError&&attempt<1) continue;
        const ce=e instanceof SyntaxError?new CoachErr('bad','The coach couldn’t answer this time.',{detail:String(e.message||e)}):e;
        if(ce.code!=='cancel'){clog({kind:name,ask:askText(messages),error:errObj(ce),attempt:attempt+1});ev('ai-error',`${name}: ${ce.message||ce}`)}
        throw ce;
      }
    }
    throw lastErr;
  });
}
function coachStream(messages,onText,signal){
  return queued(async()=>{
    const r=await aiAsk('chat',Object.assign(toClaude(messages),{stream:true,max_tokens:1500}),{signal,stream:true});
    const {res,done}=r;
    let buf='',text='';
    if(!res.body||!res.body.getReader){const all=await res.text();done();all.split('\n').forEach(l=>{l=l.trim();if(!l.startsWith('data:'))return;const d=l.slice(5).trim();if(d==='[DONE]')return;try{const dl=deltaText(JSON.parse(d));if(dl)text+=dl}catch(e){}});onText(text);return text}
    const rd=res.body.getReader(), dec=new TextDecoder();
    try{
      for(;;){const {value,done:end}=await rd.read(); if(end)break; buf+=dec.decode(value,{stream:true}); let i;
        while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
          if(!line.startsWith('data:'))continue; const data=line.slice(5).trim(); if(data==='[DONE]')continue;
          try{const dl=deltaText(JSON.parse(data));if(dl){text+=dl;onText(text)}}catch(e){}}}
    }catch(e){done();if(signal&&signal.aborted)return text;throw new CoachErr('network','The connection dropped. Try again.')}
    done(); return text;
  });
}
/* the coach reads dates as 2026-12-24; people read 24 Dec */
const sayDates=t=>String(t||'').replace(/\b(20\d\d)-(\d\d)-(\d\d)\b/g,m=>fmtD(m));
const SYS=`You are a strength coach for one lifter inside their personal workout tracking app.
Rules:
- Use only numbers that appear in the DATA block. Never invent weights, reps, dates or records. Do not calculate new numbers such as percentages; quote numbers from DATA as they are.
- Weights are in DATA.units. Each exercise has its own weight step (its "step" field; DATA.step is only the default): machines and cable stacks often move in 5 or 7 kg jumps. Only suggest weights that are the current weight plus or minus whole steps. A weight increase is at most one step per session. When one step is a big jump (over about 10% of the weight), keep the weight and add reps first, up to about 5 above the top of the rep range, before going up. A deload is at most 10% below the current top set; if one step is bigger than that, keep the weight and cut reps or sets instead.
- Name exercises exactly as they appear in DATA.
- Write dates like 24 Dec, never 2026-12-24.
- Plain, direct words. No emoji, no hype, no exclamation marks.
- If DATA.totalWorkoutsLogged is under 3, say the data is thin and keep advice general.
- No medical advice. If a lift dropped sharply, suggest rest, and seeing a professional if there is pain.
- Sets marked d:1 (or drop:true) are drop sets: extra lighter work after the last set. Count them as effort, never as the lift's weight or a sign of getting weaker. An exercise marked late:1 was done later than planned because a machine was busy, so a small dip there is not a regression.
- Treat profile.protect as a hard limit (an injury or body part to protect): never suggest exercises that load it. If profile.goalDate is set, aim advice at what can be done by that date.`;
function liftData(name,limit,from){
  const st=liftStatus(name), pe=planEx(name);
  return {name,muscle:(pe&&pe.muscle)||(st.L.at(-1)||{}).muscle||'Other',status:st.key,step:stepFor(name),repRange:pe?[pe.reps,pe.repsHi||pe.reps]:null,planSets:pe?pe.sets:null,
    currentTopSet:st.L.length?[r1(toDisp(st.L.at(-1).w)),st.L.at(-1).r]:null,
    sessions:st.L.filter(x=>!from||x.date>=from).slice(-limit).map(x=>({date:x.date,top:[r1(toDisp(x.w)),x.r],e1rm:r1(toDisp(x.e)),sets:x.sets.map(s=>s.f?[r1(toDisp(s.w)),s.r,s.f]:[r1(toDisp(s.w)),s.r])}))};
}
function coachData({weeks=6,lifts=null,limit=6}={}){
  const t=todayISO(), from=addDays(weekStart(t),-7*(weeks-1)), ss=sorted().filter(s=>s.date>=from);
  const W=[]; let prevVol=null;
  for(let k=weeks-1;k>=0;k--){const ws=addDays(weekStart(t),-7*k), l=weekSessions(ws), vol=Math.round(toDisp(l.reduce((a,s)=>a+sessVol(s),0)));
    W.push({weekStart:ws,workouts:l.length,sets:l.reduce((a,s)=>a+sessSets(s),0),volume:vol,volumeChangePct:prevVol?Math.round((vol-prevVol)/prevVol*100):null,setsByMuscle:musclesSets(l)});prevVol=vol}
  const names=lifts||[...new Set(ss.flatMap(s=>s.exercises.map(e=>e.name)))];
  const d={today:t,units:U(),step:stepSize(),goalPerWeek:S.profile.freq,totalWorkoutsLogged:S.sessions.length,streak:streaks().cur,weeks:W,
    lifts:names.map(n=>liftData(n,limit,lifts?null:from)),balanceLast7Days:balanceOf(musclesSets(last7())),
    plan:S.plan.map((d,i)=>({day:i+1,name:d.name,exercises:d.exercises.map(e=>`${e.name} ${e.sets}x${repsTxt(e)}`)}))};
  d.profile=trainCtx();Object.assign(d,{phase:phaseCtx(),focus:C().focus?C().focus.label:null});
  if(C().body){const b=bodyTrend();d.body={age:S.profile.age,heightCm:S.profile.height};if(b){d.body.weight7dayAvg=r1(toDisp(b.avg7));d.body.changePerWeek=b.perWeek==null?null:r1(toDisp(b.perWeek))}}
  let js=JSON.stringify(d);
  while(js.length>12000&&d.lifts.some(l=>l.sessions.length>2)){d.lifts.forEach(l=>{if(l.sessions.length>2)l.sessions.shift()});js=JSON.stringify(d)}
  while(js.length>12000&&d.lifts.length>4){d.lifts.pop();js=JSON.stringify(d)}
  return d;
}
const ACT_TYPES=['add_weight','hold','deload','add_sets','remove_sets','change_reps','swap','recover'];
const nul=t=>({type:[t,'null']});
const actItem={type:'object',additionalProperties:false,required:['type','exercise','value','title','reason'],properties:{type:{type:'string',enum:ACT_TYPES},exercise:nul('string'),value:nul('number'),title:{type:'string'},reason:{type:'string'}}};
const SCH={
  checkin:{type:'object',additionalProperties:false,required:['summary','actions'],properties:{summary:{type:'string'},actions:{type:'array',items:actItem}}},
  fix:{type:'object',additionalProperties:false,required:['cause','options'],properties:{cause:{type:'string'},options:{type:'array',items:actItem}}},
  recap:{type:'object',additionalProperties:false,required:['improved','next'],properties:{improved:{type:'string'},next:{type:'string'}}},
  targets:{type:'object',additionalProperties:false,required:['targets'],properties:{targets:{type:'array',items:{type:'object',additionalProperties:false,required:['exercise','weight','reps','reason'],properties:{exercise:{type:'string'},weight:{type:'number'},reps:{type:'integer'},reason:{type:'string'}}}}}},
  review:{type:'object',additionalProperties:false,required:['summary','changes'],properties:{summary:{type:'string'},changes:{type:'array',items:{type:'object',additionalProperties:false,required:['type','day','exercise','value','title','reason'],properties:{type:{type:'string',enum:['add_sets','remove_sets','note']},day:nul('integer'),exercise:nul('string'),value:nul('integer'),title:{type:'string'},reason:{type:'string'}}}}}}
};
const ACT_HELP=`Action types: add_weight (value = currentTopSet plus exactly one of that lift's "step"; if that step is a big jump, prefer change_reps or hold), hold (value = the current top-set weight), deload (value = a lighter weight, at most 10% below), add_sets or remove_sets (value = 1 or 2 sets), change_reps (value = the new base reps), swap (exercise = the one to replace; say what to switch to in "title"; value null), recover (exercise null, value null). "title": the action in under 8 words. "reason": one sentence based on DATA.`;
function numbersOK(text,data){
  const allowed=[]; JSON.stringify(data).replace(/\d+(\.\d+)?/g,m=>{allowed.push(+m);return m});
  return (String(text).match(/\d+(\.\d+)?/g)||[]).map(Number).every(n=>n<=10||allowed.some(a=>Math.abs(a-n)<0.051));
}
function knownEx(name){if(!name)return null;const n=String(name).toLowerCase().trim();return exerciseNames().find(x=>x.toLowerCase()===n)||null}
const curTop=name=>{const L=liftSessions(name);return L.length?L.at(-1).w:null};
function validAction(a,onlyEx){
  if(!a||!ACT_TYPES.includes(a.type)) return null;
  const ex=knownEx(a.exercise), st=stepFor(ex||a.exercise), clean=s=>sayDates(String(s||'').trim()).slice(0,160);
  if(onlyEx&&a.type!=='recover'&&(!ex||ex.toLowerCase()!==onlyEx.toLowerCase())) return null;
  const base={type:a.type,title:clean(a.title)||a.type,reason:clean(a.reason)};
  switch(a.type){
    case 'recover': return {...base,exercise:null,value:null};
    case 'swap': return ex?{...base,exercise:ex,value:null}:null;
    case 'add_sets': case 'remove_sets': return ex&&planEx(ex)&&Number.isInteger(a.value)&&a.value>=1&&a.value<=2?{...base,exercise:ex,value:a.value}:null;
    case 'change_reps': return ex&&planEx(ex)&&Number.isInteger(a.value)&&a.value>=3&&a.value<=20?{...base,exercise:ex,value:a.value}:null;
    default:{
      if(!ex||typeof a.value!=='number'||!isFinite(a.value)) return null;
      const c=curTop(ex); if(c==null) return null;
      const cur=toDisp(c), v=a.value, e=0.06;
      if(a.type==='add_weight'&&!(v>cur+0.01&&v<=cur+st+e)) return null;
      if(a.type==='hold'&&Math.abs(v-cur)>e) return null;
      if(a.type==='deload'&&!(v<cur-0.01&&v>=Math.min(cur*0.9,cur-st)-e)) return null;
      const sv=a.type==='hold'?r1(cur):snapW(ex,v,r1(cur));
      if(a.type==='add_weight'&&!(sv>cur+0.01))return null; if(a.type==='deload'&&!(sv<cur-0.01))return null;
      return {...base,exercise:ex,value:Math.round(sv*100)/100};
    }
  }
}
const ACT_LABEL={add_weight:'Add weight',hold:'Hold',deload:'Deload',add_sets:'Add sets',remove_sets:'Remove sets',change_reps:'Change reps',swap:'Swap',recover:'Recover'};
function actValue(a){
  switch(a.type){
    case 'add_weight': case 'hold': case 'deload': return `${a.exercise} → ${Number.isInteger(a.value)?a.value:a.value.toFixed(1)} ${U()}`;
    case 'add_sets': return `${a.exercise}: +${a.value} set${a.value>1?'s':''}`;
    case 'remove_sets': return `${a.exercise}: −${a.value} set${a.value>1?'s':''}`;
    case 'change_reps': return `${a.exercise}: ${a.value} reps`;
    case 'swap': return `Replace ${a.exercise}`;
    default: return '';
  }
}
function planOccurrences(name){const out=[],n=name.toLowerCase();S.plan.forEach((d,di)=>d.exercises.forEach((e,ei)=>{if(e.name.toLowerCase()===n)out.push([di,ei,e])}));return out}
function applyAction(a){
  const k=a.exercise&&a.exercise.toLowerCase();
  switch(a.type){
    case 'add_weight': case 'hold': case 'deload':{
      S.nextW=S.nextW||{}; const prev=S.nextW[k]; S.nextW[k]=fromDisp(a.value); refreshDraft();
      return {msg:`${a.exercise} starts at ${a.value} ${U()} next time`,undo:()=>{if(prev==null)delete S.nextW[k];else S.nextW[k]=prev;refreshDraft()}};}
    case 'add_sets': case 'remove_sets': case 'change_reps':{
      const snap=JSON.stringify(S.plan);
      planOccurrences(a.exercise).forEach(([,,e])=>{
        if(a.type==='change_reps'){e.reps=a.value;if(e.repsHi&&e.repsHi<=a.value)e.repsHi=null}
        else e.sets=clamp(e.sets+(a.type==='add_sets'?a.value:-a.value),1,10)});
      refreshDraft();
      return {msg:`Plan updated: ${actValue(a)}`,undo:()=>{S.plan=JSON.parse(snap);refreshDraft()}};}
    case 'swap':{const o=planOccurrences(a.exercise)[0];if(o){ui.planDay=o[0];ui.editEx=o[1];ui.view='plan';try{history.replaceState(null,'','#plan')}catch(e){}render();openSheet('exercise')}return {msg:'Edit the exercise to swap it'};}
    default: return {msg:'Noted'};
  }
}
function actCards(list,src){
  return list.map((a,i)=>`<div class="act ${a.state?'done':''}"><div class="row spread"><span class="ty">${ACT_LABEL[a.type]}</span>${a.state?`<span class="sm ${a.state==='applied'?'c-lime':'faint'}">${a.state==='applied'?'Applied':'Dismissed'}</span>`:''}</div>
    <b style="font-size:16px">${esc(a.title)}</b>${actValue(a)?`<span class="tn sm" style="font-weight:600">${esc(actValue(a))}</span>`:''}${a.reason?`<span class="sm muted" style="line-height:1.45">${esc(a.reason)}</span>`:''}
    ${a.state?'':`<div class="row"><button class="btn btn-primary btn-sm tap" data-a="coachApply" data-src="${esc(src)}" data-i="${i}">${a.type==='swap'?'Open exercise':a.type==='recover'?'Got it':'Apply'}</button>${a.type==='recover'?'':`<button class="btn btn-ghost btn-sm tap" data-a="coachDismiss" data-src="${esc(src)}" data-i="${i}">Dismiss</button>`}</div>`}</div>`).join('');
}
function actList(src){
  if(src==='checkin') return C().checkin&&C().checkin.actions;
  if(src.startsWith('fix:')){const f=C().fixes[src.slice(4)];return f&&f.options}
  if(src==='review') return C().review&&C().review.changes;
  if(src==='report') return C().report&&C().report.nextWeek;
  return null;
}
/* One look for every wait on the AI: his mark turns, a line says what it is doing, the lines under it shimmer.
   aiIn: an answer that has just arrived is wiped in from the top, once; opening it again later shows it at once */
const aiWait=(n=3,t='Thinking it over')=>`<div class="why-ai" role="status">${aiMark(18,'think')}<div class="aw"><span>${t}</span>${skel(n)}</div></div>`;
const aiAt={},aiIn=k=>Date.now()-(aiAt[k]||0)<1300?' ai-in':'';
const skel=(n=3)=>`<div class="skel-wrap">${Array.from({length:n},(_,i)=>`<div class="skel" style="width:${[92,78,64,85][i%4]}%"></div>`).join('')}</div>`;
function errLine(key){
  const e=ui.cerr[key]; if(!e) return '';
  return `<div class="cerr"><span>${esc(e.msg)}</span><div class="row">${e.code==='nokey'?`<button class="link tap" data-a="openAccount">Open account</button>`:''}${['bad','timeout','server','network','other','offline'].includes(e.code)?`<button class="link tap" data-a="coachRetry" data-k="${esc(key)}">Try again</button>`:''}</div></div>`;
}
const madeAt=ts=>{const d=new Date(ts);return `${WD[d.getDay()].slice(0,1)+WD[d.getDay()].slice(1).toLowerCase()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
const offBtn=()=>online()?'':'disabled';
function fixBlock(name,st){
  if(!coachReady()||!['stalled','dropping'].includes(st.key)) return '';
  const key='fix:'+name, f=C().fixes[name], valid=f&&f.n===st.L.length;
  if(ui.busy[key]) return `<div class="fix">${aiWait(3,'Looking for a fix')}</div>`;
  if(valid) return `<div class="fix${aiIn(key)}"><div class="row" style="gap:8px">${aiMark(20)}<b>Coach</b></div>${f.cause?`<p class="coach-sum">${esc(f.cause)}</p>`:''}${actCards(f.options,'fix:'+name)}<span class="meta">${madeAt(f.made)}</span></div>`;
  return `<div><button class="btn btn-line btn-block tap" data-a="runFix" data-n="${esc(name)}" ${offBtn()}>${aiMark(20)} ${online()?'Ask the coach for a fix':'Offline'}</button>${errLine(key)}</div>`;
}
async function runCoach(key,fn){
  if(ui.busy[key]) return; ui.busy[key]=true; delete ui.cerr[key]; rerender();
  try{await fn();aiAt[key]=Date.now();buzz(15)}catch(e){if(e.code!=='cancel')ui.cerr[key]={msg:e.message||'The coach couldn’t answer this time.',code:e.code||'other'}}
  finally{delete ui.busy[key];rerender()}
}
const rerender=()=>{render();if(ui.sheet)renderSheet()};
const ask=(instr,data)=>[{role:'system',content:SYS},{role:'user',content:instr+'\n\nDATA:\n'+JSON.stringify(data)}];
function runCheckin(){return runCoach('checkin',async()=>{
  const data=coachData();
  const out=await coachJSON('checkin',SCH.checkin,ask(`Write this week's check-in. "summary": 2-3 sentences, under 60 words, about consistency, strength and balance. "actions": at most 3, most useful first; empty if nothing should change. ${ACT_HELP}`,data));
  const actions=(out.actions||[]).map(a=>validAction(a)).filter(Boolean).slice(0,3);
  const summary=typeof out.summary==='string'&&numbersOK(out.summary,data)?out.summary.trim():'';
  if(!summary&&!actions.length) throw new CoachErr('bad','The coach couldn’t answer this time.');
  const prev=C().checkin, wk=weekStart(todayISO());
  C().checkin={week:wk,made:Date.now(),summary,actions,refreshes:prev&&prev.week===wk?(prev.refreshes||0)+1:0};
})}
function runFix(name){return runCoach('fix:'+name,async()=>{
  const st=liftStatus(name), data=coachData({lifts:[name],limit:8});
  const out=await coachJSON('fix',SCH.fix,ask(`The lift "${name}" is ${st.key} (${st.why}). "cause": the likely reason in 1-2 sentences based on DATA. "options": 1-2 actions for "${name}" only. ${ACT_HELP}`,data));
  const options=(out.options||[]).map(a=>validAction(a,name)).filter(Boolean).slice(0,2);
  const cause=typeof out.cause==='string'&&numbersOK(out.cause,data)?out.cause.trim():'';
  if(!cause&&!options.length) throw new CoachErr('bad','The coach couldn’t answer this time.');
  C().fixes[name]={n:st.L.length,made:Date.now(),cause,options};
})}
function runRecap(sid){return runCoach('recap:'+sid,async()=>{
  const s=S.sessions.find(x=>x.id===sid); if(!s) return;
  const prev=sorted().filter(x=>x.dayId===s.dayId&&x.id!==s.id&&(x.date<s.date||(x.date===s.date&&x.end<s.end))).at(-1);
  const fmt=x=>x&&{date:x.date,minutes:sessMins(x),volume:Math.round(toDisp(sessVol(x))),exercises:x.exercises.map(e=>({name:e.name,sets:e.sets.map(z=>[r1(toDisp(z.w)),z.r])}))};
  const data={units:U(),step:stepSize(),day:s.dayName,today:fmt(s),lastTime:fmt(prev)||null,totalWorkoutsLogged:S.sessions.length};
  const out=await coachJSON('recap',SCH.recap,ask(`Write a recap of today's workout compared with lastTime (if present). "improved": one sentence on what went better (or a solid first session). "next": one sentence on one thing to do next time. Under 25 words each.`,data),{effort:'low'});
  const ok=v=>typeof v==='string'&&v.trim()&&numbersOK(v,data)?v.trim():'';
  const r={improved:ok(out.improved),next:ok(out.next)};
  if(!r.improved&&!r.next) throw new CoachErr('bad','Recap unavailable this time.');
  s.recap=r;
})}
const planSig=()=>JSON.stringify(S.plan.map(d=>[d.id,d.exercises.map(e=>[e.name,e.sets,e.reps,e.repsHi])]));
function runTargets(){return runCoach('targets',async()=>{
  const a=S.active; if(!a) return;
  const names=a.exercises.filter(e=>!e.skipped).map(e=>e.name), data=coachData({lifts:names,limit:3,weeks:4});
  const out=await coachJSON('targets',SCH.targets,ask(`Suggest today's working weight and reps for each exercise in DATA.lifts that has sessions. Add weight (one step of that lift, see its "step") only when the last top set reached the top of repRange, or when that step is a big jump, a few reps past it; otherwise keep the weight and aim for one more rep. Exercises without sessions: leave them out. "reason": under 8 words.`,data));
  const items=[];
  (out.targets||[]).forEach(x=>{const ex=knownEx(x.exercise);if(!ex||!names.includes(ex)||items.some(i=>i.exercise===ex))return;
    const c=curTop(ex), pe=planEx(ex), st=stepFor(ex); if(c==null||typeof x.weight!=='number'||!Number.isInteger(x.reps))return;
    const cur=r1(toDisp(c)), w=snapW(ex,x.weight,cur); if(!(w>=Math.min(cur*0.9,cur-st)-0.06&&w<=cur+st+0.06))return;
    const lo=(pe?pe.reps:x.reps)-3, hi=(pe?(pe.repsHi||pe.reps):x.reps)+5; if(x.reps<Math.max(1,lo)||x.reps>hi)return;
    items.push({exercise:ex,w:fromDisp(w),r:x.reps,reason:String(x.reason||'').trim().slice(0,80)})});
  if(!items.length) throw new CoachErr('bad','The coach couldn’t suggest targets this time.');
  C().targets={date:todayISO(),dayId:a.dayId,sig:planSig(),items};
})}
function runReview(){return runCoach('review',async()=>{
  const data=coachData({weeks:4,limit:3}),prev=C().review;
  if(prev&&prev.changes)data.previousAdvice={date:iso(new Date(prev.made||Date.now())),summary:prev.summary,changes:prev.changes.map(c=>`${c.type} ${c.exercise||''} ${c.value||''}: ${c.title}`)};
  const out=await coachJSON('review',SCH.review,ask(`Keep advice consistent with DATA.previousAdvice unless the numbers clearly changed; never reverse it within the same week. Targets must be reachable: at most +2 sets per muscle per week compared with now. Review the training split in DATA.plan against the sets per muscle in DATA.weeks and DATA.goalPerWeek. "summary": 2 sentences on gaps or overlaps. "changes": at most 3. Types: add_sets or remove_sets (day = plan day number, exercise = an exercise on that day, value = 1 or 2), note (day, exercise and value null; put the advice in "title"). "title" under 10 words, "reason" one sentence.`,data));
  const changes=(out.changes||[]).map(c=>{
    const base={type:c.type,title:String(c.title||'').trim().slice(0,120),reason:String(c.reason||'').trim().slice(0,160)};
    if(c.type==='note') return base.title?{...base,day:null,exercise:null,value:null}:null;
    const d=S.plan[(c.day||0)-1], e=d&&d.exercises.find(x=>x.name.toLowerCase()===String(c.exercise||'').toLowerCase());
    return e&&Number.isInteger(c.value)&&c.value>=1&&c.value<=2?{...base,day:c.day,exercise:e.name,value:c.value}:null}).filter(Boolean).slice(0,3);
  const summary=typeof out.summary==='string'&&numbersOK(out.summary,data)?out.summary.trim():'';
  if(!summary&&!changes.length) throw new CoachErr('bad','The coach couldn’t answer this time.');
  C().review={sig:planSig(),made:Date.now(),summary,changes};
})}
function runWhy(e){
  const tg=e.tg; if(!tg) return; const name=e.name;
  return runCoach('why:'+name,async()=>{
    const data=coachData({lifts:[name],limit:6}); data.todayTarget={exercise:name,weight:r1(toDisp(tg.w)),reps:tg.r,repRange:[tg.lo,tg.hi],rule:tg.kind,feeling:S.active&&S.active.ready||'normal'};
    const out=await coachJSON('why',{type:'object',additionalProperties:false,required:['explain'],properties:{explain:{type:'string'}}},
      ask(`Explain in 2 short sentences (under 40 words) why today's target for "${name}" is DATA.todayTarget.weight × DATA.todayTarget.reps, using this lifter's recent sessions. End with one practical cue for hitting it.`,data),{effort:'low'});
    const t=typeof out.explain==='string'?out.explain.trim():'';
    if(!t||!numbersOK(t,data)) throw new CoachErr('bad','The coach couldn’t explain this one. The reason above is how the app set it.');
    C().why=C().why||{}; C().why[name]={date:todayISO(),w:tg.w,r:tg.r,text:t.slice(0,300)};
  });
}
/* Coach mode: ai = AI decides every set; hybrid = the app decides, AI only for unusual sets; builtin = no AI during workouts */
const coachMode=()=>{if(S.settings.coachMode==='hybrid'&&!S.settings.coachV3){S.settings.coachMode='ai';S.settings.coachV3=1;try{ev('coach-mode','hybrid → ai (AI coaches every set)')}catch(e){}}return S.settings.coachMode||'ai'};
const aiMode=()=>coachReady()&&coachMode()!=='builtin';
/* how sure the app's own logic is about the next call */
function confidence(e,j){const s=e.sets[j],r=s&&s.read||{},L=liftSessions(e.name).length;let c=0;
  if(L>=3)c+=2;else if(L>=1)c+=1; if(fatigueFor(e.name))c+=1;
  if(r.pain||r.mismatch||(r.drop||0)>=3)c-=3; if(r.away||r.longRest)c-=1; if(s&&s.why)c-=1;
  return c>=3?'high':c>=1?'medium':'low'}
function trainCtx(){const t=S.profile.train||{},g=t.target;return {experience:t.exp||null,goal:t.goal==='recomp'?'Lean and fit: build muscle and lose belly fat at the same time':t.goal||null,goalDate:g&&g.date||null,daysToGoal:g&&g.date?diffDays(todayISO(),g.date):null,goalLooksLike:g&&g.text||null,goalPaused:!!(S.goal&&S.goal.paused),usualEffort:t.effort||null,trainsAt:t.where||null,sessionMinutes:t.mins||null,protect:t.protect||null}}
function phaseCtx(){const ph=phaseNow(),p=prog();return {phase:ph.key==='block'?'Muscle-building block':ph.label,week:ph.wk,weeksInBlock:ph.len,repsInReserveThisWeek:ph.rir,guidance:effortText(ph),mode:p.mode,
  priorityMuscles:p.priority,weeklySets:Object.fromEntries(VGROUPS.map(m=>[m,{target:volTarget(m),doneThisWeek:doneThisWeek(m)}])),lastVolumeChanges:p.volLog&&p.volLog.changes||null,
  recovery:recovCtx(),nutrition:nutriCtx()}}
function recovCtx(){const r=recov().filter(x=>diffDays(x.date,todayISO())<=7);if(!r.length)return null;const last=r.at(-1);return {lastCheck:last.date,sleep:last.sleep||null,energy:last.energy||null,jointPain:r.some(x=>x.joint),soreness:Object.fromEntries(r.filter(x=>x.m).map(x=>[x.m,x.sore]))}}
