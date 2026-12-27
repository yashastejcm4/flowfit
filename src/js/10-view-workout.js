let lastTick=-1;
/* workout time without paused stretches */
const wElapsed=a=>a&&a.started?Math.max(0,(a.pausedAt||Date.now())-a.started):0;
/* the same top-right buttons on every tab: page actions as round icons, then the profile button with an accent ring */
const meBtn=()=>{const on=ui.streakShow&&Date.now()<ui.streakShow.until;
  return `<button class="icon-round tap me-btn${on?' st-on':''}" data-a="meTap" aria-label="Profile and settings"><span class="me-st" aria-hidden="true">${FLAME_SVG}<b>${on?ui.streakShow.n:''}</b></span>${S.profile.name&&S.profile.name.trim()?`<span class="me-i">${esc(S.profile.name.trim()[0].toUpperCase())}</span>`:I('user',21)}</button>`};
const topActs=(x='')=>`<div class="hello-acts">${x}${meBtn()}</div>`;
/* ---------- views: workout ---------- */
function curIdx(e){const c=ui.curSet[e.id];if(c!=null&&c<e.sets.length)return c;const u=e.sets.findIndex(s=>!s.done);return u<0?e.sets.length-1:u}
const TG_W={up:'Go up',hold:'Same as last time',down:'Go lighter',new:'First time',coach:'',ai:''};
/* reps compared with last time when the weight stays the same (0 if the weight changes or there is no last time) */
function tgReps(e){const tg=e.tg,lp=tg&&tg.kind!=='new'&&lastPerf(e.name,todayISO());return lp&&Math.abs(lp.w-tg.w)<0.01&&lp.sets.length?tg.r-Math.max(...lp.sets.map(x=>x.r)):0}
function tgWord(e){const k=e.tg.kind;if(k==='new'||k==='down')return TG_W[k];const n=tgReps(e);return n>0?isTime(e.name)?`${n} s longer`:`${n} more rep${n>1?'s':''}`:n<0&&k==='hold'?'Same weight':TG_W[k]}
/* exercises done with your own weight need no number */
const isBody=n=>{if(nameBody(n))return true;if(LOADED_RX.test(n||''))return false;const m=mediaFor(n);return !!(m&&m.x&&m.x.eqc==='bodyweight')};
const setText=(e,x)=>!x.done&&!x.drop&&!(x.w>0)?isTime(e.name)||isBody(e.name)?setTxt(e.name,0,x.r):`Add a weight × ${x.r}`:setTxt(e.name,x.w,x.r);
function targetText(e){const tg=e.tg;if(!tg)return '';const reps=tg.lo===tg.hi?`${tg.lo}`:`${tg.lo}–${tg.hi}`;return tg.w>0?setTxt(e.name,tg.w,tg.r):tg.kind==='new'?isTime(e.name)?`${reps} seconds`:isBody(e.name)?`${reps} reps`:`Pick your weight · ${reps} reps`:setTxt(e.name,0,tg.r)}
function targetLine(e,i){
  const tg=e.tg; if(!tg) return '';
  const k='why:'+e.name, w=C().why&&C().why[e.name], wv=w&&w.date===todayISO()&&Math.abs(w.w-tg.w)<0.01&&w.r===tg.r, showWhy=ui.whyOpen===e.id;
  return `<div class="tl"><button class="tchip k-${tg.kind} tap" data-a="toggleWhy" data-id="${e.id}" aria-expanded="${showWhy}"><span class="tic" aria-hidden="true">${tgMark(tgDir(e),tg.kind==='ai'||tg.kind==='coach',`t:${e.id}:${tg.kind}:${tg.w}:${tg.r}`,22)}</span><b class="tn">${targetText(e)}</b>${ui.busy.plan&&!e.sets.some(x=>x.done)?'<span class="tw c-lime">The coach is planning…</span>':tgWord(e)?`<span class="tw">${tgWord(e)}</span>`:''}<span class="chev ${showWhy?'up':''}">${I('chevD',14)}</span></button></div>
    ${showWhy?`<div class="why-pop"><span class="sm muted">${esc(tg.why)}</span>${ui.busy[k]?skel(2):wv?`<div class="why-ai">${aiMark(18)}<span>${esc(w.text)}</span></div>`:coachReady()&&tg.kind!=='new'?`<button class="link tap" data-a="whyTarget" data-i="${i}" ${offBtn()}>Ask the coach why</button>`:''}${errLine(k)}</div>`:''}`;
}
/* the exercise you're on: the one you last ticked a set on (if it has sets left), else the next unfinished one after it */
function focusId(){const a=S.active;if(!a)return null;const L=a.exercises,open=x=>!x.skipped&&x.sets.some(s=>!s.done);
  let last=null,t=0;L.forEach(e=>e.sets.forEach(s=>{if(s.done&&(s.doneAt||0)>=t){t=s.doneAt||0;last=e}}));
  if(last&&open(last))return last.id;
  const i=last?L.indexOf(last):-1,e=L.slice(i+1).find(open)||L.find(open);return e?e.id:null}
function isOpen(e){return ui.openEx?ui.openEx===e.id:e.id===focusId()}
function mdLite(t){const out=[];let ul=null;
  String(t||'').trim().split(/\n+/).forEach(line=>{const l=line.trim();if(!l)return;
    const b=l.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/), fmt=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#+\s*/,'');
    if(b){if(!ul){ul=[];out.push(ul)}ul.push(`<li>${fmt(b[1])}</li>`)}else{ul=null;out.push(`<p>${fmt(l)}</p>`)}});
  return out.map(x=>Array.isArray(x)?`<ul>${x.join('')}</ul>`:x).join('')}
function nSets(n){return `${n} set${n===1?'':'s'}`}
function dots(e){return ''}

/* which set the minus button takes away, or -1 */
function rmTarget(e){const c=ui.curSet[e.id];if(c!=null&&e.sets[c]&&e.sets[c].drop)return c;
  let k=-1,open=-1;e.sets.forEach((x,j)=>{if(x.drop){if(!x.done)open=j}else if(!x.done)k=j});
  return k>=0&&e.sets.filter(x=>!x.drop).length>1?k:open>=0?open:-1}
/* a drop set takes weight off, so it needs weight to take off */
const canDrop=e=>!isTime(e.name)&&(e.sets.filter(x=>x.done).at(-1)||{}).w>0;
/* the three buttons after a set. The same row under an open set and under a finished exercise */
const feelRow=(i,j,q)=>`<div class="feelrow" role="group" aria-label="How did that set feel? Optional"><span>${q}</span>${[['easy','Easy'],['good','Good'],['hard','Hard']].map(([v,l])=>`<button class="tap" data-a="feel" data-i="${i}" data-j="${j}" data-v="${v}">${l}</button>`).join('')}</div>`;
function closedAsk(e,i,all){if(!all||e.skipped)return '';const f=ui.feel;
  if(f&&f.eid===e.id&&e.sets[f.j]&&e.sets[f.j].done&&!e.sets[f.j].feel)return `<div class="exc-ask">${feelRow(i,f.j,'How was the last set?')}</div>`;
  const a=S.active,m=pumpAsk(a,e.muscle),at=x=>Math.max(0,...x.sets.map(y=>y.doneAt||0));
  /* only right after it: once the next exercise is going, the question is gone */
  return m===e.muscle&&!a.exercises.some(x=>x!==e&&at(x)>at(e))?`<div class="exc-ask"><div class="feelrow" role="group" aria-label="${pumpQ(m)}"><span>${pumpQ(m)}</span>${PUMP_L.map(([v,l])=>`<button class="tap" data-a="pump" data-m="${m}" data-v="${v}">${l}</button>`).join('')}</div></div>`:''}
/* the built-in coach's words after a set: the app's own mark, plain text */
const sayNote=y=>`<div class="note ai" role="status"><span class="ai-tag" role="img" aria-label="App">${aiMark(20,'idle',true)}</span><span>${esc(y.text)}</span></div>`;
/* after the last set the card closes: the words stay under it until you start the next exercise */
function closedSay(e,all){const a=S.active;if(!all||e.skipped||!a||a.lastDone!==e.id||ui.busy['set:'+e.id]||e.coachDone)return '';const y=replyNow(e);return y&&y.fin?`<div class="exc-ask">${sayNote(y)}</div>`:''}
function exCard(e,i){
  const all=e.sets.every(x=>x.done), dn=e.sets.filter(x=>x.done), open=isOpen(e)&&!e.skipped;
  const md=mainSets(dn), top=md.length?md.reduce((a,b)=>b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a):null, nd=dn.length-md.length;
  const sub=e.skipped?'Skipped':all&&top?`${nSets(md.length)} · best ${setTxt(e.name,top.w,top.r)}${nd?` · ${nd} drop${nd>1?'s':''}`:''}`:dn.length?`${dn.length} of ${nSets(e.sets.length)} done · ${targetText(e)}`:`${e.later&&!all?'Later · ':''}${targetText(e)} · ${nSets(e.sets.length)}`;
  /* the top row is identical open or closed, so opening a card never moves its picture or name */
  const dropLink=!open&&all&&!e.skipped&&S.active.lastDone===e.id&&canDrop(e)?`<button class="link tap" style="flex:none" data-a="addDrop" data-i="${i}">${I('plus',15)} Drop</button>`:'';
  const head=`<div class="exc-row">${mediaThumb(e.name,'ext')}
      <button class="exc-main tap" data-a="openEx" data-id="${e.id}" aria-expanded="${open}"><span class="exc-n">${esc(e.name)}</span><span class="exc-s tn">${all?`<span class="c-lime">${I('check',13)}</span> `:''}${esc(sub)}</span></button>
      ${e.skipped?`<button class="link tap" data-a="skip" data-i="${i}">Undo</button>`:dropLink}</div>`;
  if(!open) return `<section class="card exc ${all?'done':''} ${e.skipped?'skipped':''}" id="ex-${e.id}">${head}${closedAsk(e,i,all)||closedSay(e,all)}</section>`;
  const lp=lastPerf(e.name,todayISO()), c=curIdx(e), s=e.sets[c];
  const nx=e.sug?e.sets.findIndex((x,k)=>k>e.sug.from&&!x.done&&!x.drop):-1;
  let note='';
  if(ui.busy['set:'+e.id]) note=`<div class="note ai">${aiTag(true)}<span class="muted">Reading that set…</span></div>`;
  else if(e.sug&&nx>=0&&e.sug.src==='ai') note=`<div class="note ai">${aiTag()}<span>${esc(ui.coachSay&&ui.coachSay.eid===e.id&&Date.now()-ui.coachSay.t<150000?ui.coachSay.text:e.sug.why)}</span></div>`;
  else if(ui.coachSay&&ui.coachSay.eid===e.id&&Date.now()-ui.coachSay.t<150000) note=`<div class="note ai"><span class="ai-tag" role="img" aria-label="${ui.coachSay.src==='app'?'App':'Coach'}">${aiMark(20,'idle',ui.coachSay.src==='app')}</span><span>${esc(ui.coachSay.text)}</span></div>`;
  else{const y=replyNow(e);if(y)note=sayNote(y)}
  const calm=!e.sets.some(x=>x.done)&&ui.curSet[e.id]==null&&!(S.active&&S.active.started&&ui.calmOff);
  return `<section class="card exc ex open ${all?'allDone':''}" id="ex-${e.id}">${head}<div class="ex-body"><div class="ex-in">
   ${lp?`<div class="ex-last">Last time ${lp.w>0?`${fmtW(lp.w)} ${U()} × `:''}${(r=>r.length>4?r.slice(0,4).join(', ')+` +${r.length-4} more`:r.join(', '))(lp.sets.map(x=>x.r))}${isTime(e.name)?' s':lp.w>0?'':' reps'}</div>`:''}
   ${e.setsWhy&&!e.sets.every(x=>x.done)?`<div class="ex-last">${esc(e.setsWhy)}</div>`:''}
   ${targetLine(e,i)}
   ${calm?'':`${s.done||c!==e.sets.findIndex(x=>!x.done)?`<div class="stp-for">Changing <b>${s.drop?'the drop set':'set '+(c+1-e.sets.slice(0,c).filter(y=>y.drop).length)}</b></div>`:''}<div class="steppers${isTime(e.name)&&!(s.w>0)?' one':''}">
    ${isTime(e.name)&&!(s.w>0)?'':`<div><div class="stp-l">${isBody(e.name)?`Added ${U()}`:perHand(e.name)?`${U()==='kg'?'Kg':'Lb'} per hand`:`Weight (${U()})`} <button class="link plain tap stp-inc" data-a="openInc" data-i="${i}" data-n="${esc(e.name)}" aria-label="Weight jump for ${esc(e.name)}: ${stepFor(e.name)} ${U()}${!hasInc(e.name)&&learnedStep(e.name)?', learned from your logs':''}. Change">${stepFor(e.name)} ${U()} steps${e.machine?` · machine ${e.machine}`:''}</button></div><div class="stp" id="sw-${e.id}"><button class="tap" data-a="stepW" data-i="${i}" data-d="-1" aria-label="Less weight">${I('minus',18)}</button><input id="w-${e.id}" type="text" inputmode="decimal" enterkeyhint="done" autocomplete="off" data-num="dec" data-c="setW" data-i="${i}" value="${toDisp(s.w).toFixed(1)}" aria-label="Weight for set ${c+1}"><button class="tap" data-a="stepW" data-i="${i}" data-d="1" aria-label="More weight">${I('plus',18)}</button></div></div>`}
    <div><div class="stp-l">${isTime(e.name)?'Seconds':'Reps'}</div><div class="stp" id="sr-${e.id}"><button class="tap" data-a="stepR" data-i="${i}" data-d="-1" aria-label="Fewer reps">${I('minus',18)}</button><input id="r-${e.id}" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" data-num="int" data-c="setR" data-i="${i}" value="${s.r}" aria-label="Reps for set ${c+1}"><button class="tap" data-a="stepR" data-i="${i}" data-d="1" aria-label="More reps">${I('plus',18)}</button></div></div>
   </div>`}
   <div class="sets">${(()=>{let k=-1;e.sets.forEach((y,q)=>{if(y.done)k=q});lastTick=k})(),''}${e.sets.map((x,j)=>`${x.drop?'<div class="dropw">':''}<div class="set ${j===c?'cur':''} ${x.done?'done':''}${x.drop?' drop':''}" data-a="pickSet" data-i="${i}" data-j="${j}">
     <span class="n">${x.drop?'Drop':x.bonus?'Extra':'Set '+(j+1-e.sets.slice(0,j).filter(y=>y.drop).length)}</span><span class="w"><span class="wv"${!x.done&&x.chgAt&&Date.now()-x.chgAt<4000?` data-chg="${e.id}:${j}:${x.chgAt}"`:''}>${setText(e,x)}</span>${x.done?(x.feel&&!(j===lastTick&&!e.sets.some(y=>y.drop&&!y.done))?` <span class="feelt">${{easy:'Easy',good:'Good',hard:'Hard'}[x.feel]}</span>`:''):x.rir!=null&&(x.w>0||x.drop||isBody(e.name))&&!isTime(e.name)?` <span class="rir ${x.rir===0?'fail':''}">${rirText(x.rir)}</span>`:''}</span>
     ${j===nx&&(Math.abs(e.sug.w-x.w)>0.01||(e.sug.src==='ai'||e.sug.reps)&&e.sug.r!==x.r)?`<button class="sug ${e.sug.src==='ai'?'ai':e.sug.dir==='same'?'up':e.sug.dir} tap" data-a="useSug" data-i="${i}" aria-label="Use ${fmtW(e.sug.w)} ${U()} × ${e.sug.r||x.r} for the remaining sets">${tgMark(e.sug.dir==='same'?'hold':e.sug.dir,e.sug.src==='ai',`s:${e.id}:${e.sug.src}:${e.sug.w}:${e.sug.r}`,16)} ${e.sug.w>0?fmtW(e.sug.w)+(e.sug.src==='ai'||e.sug.reps?` × ${e.sug.r}`:''):setTxt(e.name,0,e.sug.r||x.r)}</button>`:x.done&&j===lastTick&&!e.sets.some(y=>y.drop&&!y.done)&&canDrop(e)?`<button class="dropb tap" data-a="addDrop" data-i="${i}" aria-label="Add a drop set">Drop</button>`:'<span></span>'}
     <button class="check tap" data-a="tick" data-i="${i}" data-j="${j}" aria-pressed="${x.done}" aria-label="Mark set ${j+1} done">${I('check',18)}</button></div>${x.done&&!x.feel&&ui.feel&&ui.feel.eid===e.id&&ui.feel.j===j?feelRow(i,j,'How did it feel?'):''}${x.drop?'</div>':''}`).join('')}</div>
   ${note}
   <div class="ex-foot">${calm?'<p class="calm-hint">Tap a set to change it.</p>':(k=>{const dr=k>=0&&e.sets[k].drop;return `<button class="efb tap" data-a="rmSet" data-i="${i}" ${k<0?'disabled':''} aria-label="Remove ${dr?'drop set':'a set'}">${I('minus',16)}${dr?'Drop':'Set'}</button><button class="efb tap" data-a="addSet" data-i="${i}" aria-label="Add a set">${I('plus',16)}Set</button>`})(rmTarget(e))}<span class="grow"></span>
    <div class="exm-w"><button class="efb more tap" data-a="woMenu" data-i="${i}" aria-haspopup="menu" aria-expanded="${ui.woMenu===e.id}" aria-label="More for ${esc(e.name)}">${I('dots',18)}</button>
    ${ui.woMenu===e.id?`<div class="exmenu" role="menu">${e.sets.some(x=>x.done)?'':`<button class="tap" role="menuitem" data-a="openSwap" data-i="${i}"><span>Swap exercise</span>${I('repeat',18)}</button>`}${e.sets.some(x=>x.done)||!nextOpenAfter(i)?'':`<button class="tap" role="menuitem" data-a="later" data-i="${i}"><span>Do it later<small>Moves to the end</small></span>${I('clock',18)}</button>`}<button class="tap" role="menuitem" data-a="skip" data-i="${i}"><span>Skip exercise</span>${I('x',18)}</button></div>`:''}</div></div>
  </div></div></section>`;
}
function sessionCard(s){
  const mins=sessMins(s), conf=ui.confirm==='del:'+s.id;
  return `<section class="card" id="s-${s.id}">
   <div class="card-top"><span class="badge">Completed${s.demo?' · sample':''}</span><span class="sm muted">${fmtD(s.date)}</span></div>
   <h2 style="font-size:17px;font-weight:600">${esc(s.dayName)}</h2>
   <div class="kv-grid" style="grid-template-columns:repeat(3,1fr)">
    <div class="kv"><div class="k"><span class="c-orange">${I('layers',14)}</span>Sets</div><div class="v">${sessSets(s)}</div></div>
    <div class="kv"><div class="k"><span>${I('dumbbell',14)}</span>Exercises</div><div class="v">${s.exercises.filter(e=>e.sets.some(x=>x.done!==false)).length}</div></div>
    <div class="kv"><div class="k"><span class="c-teal">${I('clock',14)}</span>Time</div><div class="v">${mins}<small> min</small></div></div></div>
   ${recapBlock(s)}
   <details class="sum-d"><summary class="tap">All sets <span class="muted">· ${s.exercises.length} exercise${s.exercises.length===1?'':'s'}</span>${I('chevD',16)}</summary><ul class="sum-list">${s.exercises.map(e=>`<li><span style="display:flex;align-items:center;gap:8px">${mdot(e.muscle)}${esc(e.name)}</span><span class="tn">${e.sets.map(x=>x.w>0?`${fmtW(x.w)}×${x.r}`:isTime(e.name)?`${x.r}s`:String(x.r)).join('  ')}${e.sets.some(x=>x.w>0)||isTime(e.name)?'':' reps'}</span></li>`).join('')}</ul></details>
   ${conf?`<div class="row"><button class="btn btn-sm tap" style="background:var(--danger);color:#fff" data-a="delSession" data-id="${s.id}">Delete workout</button><button class="btn btn-ghost btn-sm tap" data-a="cancelConfirm">Keep</button></div>`
        :`<div class="row spread"><div class="row" style="gap:16px"><button class="link tap" data-a="editSess" data-id="${s.id}">${I('pencil',15)} Edit</button>${S.reopen&&S.reopen.sid===s.id&&s.date===todayISO()?`<button class="link tap" data-a="reopen" data-id="${s.id}">Continue workout</button>`:''}</div><button class="link plain tap" data-a="askDel" data-id="${s.id}">Delete</button></div>`}
  </section>`;
}
/* Recap in plain words: today against the last time you did this same workout (usually last week).
   Every number comes from your logs, so it is always right and needs no Coach key. */
function recapData(s){
  const all=sorted(), at=all.findIndex(x=>x.id===s.id), before=all.slice(0,at<0?all.length:at).filter(x=>x.date<=s.date&&x.id!==s.id);
  const same=n=>x=>x.name.toLowerCase()===n.toLowerCase();
  const prev=[...before].reverse().find(x=>x.dayId&&x.dayId===s.dayId)||null;
  const best=ms=>ms.reduce((a,b)=>b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a);
  const pl=n=>(k,w)=>`${k} ${w}${k===1?'':'s'}`;
  const rows=s.exercises.map(e=>{const ms=mainSets(e.sets);if(!ms.length)return null;const t=best(ms);
    let pe=prev&&prev.exercises.find(same(e.name));
    if(!pe||!mainSets(pe.sets).length){const p2=[...before].reverse().find(x=>x.exercises.some(y=>same(e.name)(y)&&mainSets(y.sets).length));pe=p2&&p2.exercises.find(same(e.name))}
    if(!pe)return {e,t,n:ms.length,dir:'new',say:'New, nothing to compare yet'};
    const pm=mainSets(pe.sets),pt=best(pm),dw=t.w-pt.w,dr=t.r-pt.r,ds=ms.length-pm.length,u=U();
    let dir='same',say='Same as last time';
    if(dw>0.01){dir='up';say=`${fmtW(dw)} ${u} more`}
    else if(dw<-0.01){dir='down';say=`${fmtW(-dw)} ${u} lighter`}
    else if(dr>0){dir='up';say=isTime(e.name)?`${dr} seconds longer`:pl()(dr,'more rep')}
    else if(dr<0){dir='down';say=isTime(e.name)?`${-dr} seconds shorter`:`${-dr} fewer rep${dr===-1?'':'s'}`}
    else if(ds>0){dir='up';say=ds===1?'One extra set':`${ds} extra sets`}
    else if(ds<0){dir='down';say=ds===-1?'One set fewer':`${-ds} fewer sets`}
    return {e,t,pt,n:ms.length,pn:pm.length,dir,say}}).filter(Boolean);
  const cmp=rows.filter(r=>r.dir!=='new'),up=cmp.filter(r=>r.dir==='up').length,dn=cmp.filter(r=>r.dir==='down').length;
  let head;const fresh=!cmp.length;
  if(fresh)head='First time on these, so this is your starting point. Next time you’ll see how you compare.';
  else if(up===cmp.length)head=cmp.length===1?'Better than last time.':rows.length>cmp.length?`Better than last time on all ${cmp.length} exercises you’ve done before.`:'Better than last time on every exercise.';
  else if(up)head=`Better than last time on ${up} of ${cmp.length} exercises.`;
  else if(dn===cmp.length)head='A lighter day than last time. That’s normal now and then.';
  else if(dn)head='Mostly the same as last time, a little lighter on some.';
  else head='Same as last time. Holding steady counts.';
  const sets=sessSets(s),mins=sessMins(s);
  /* a workout you cut short is no fair comparison for the whole session */
  const full=prev&&sessSets(prev)>=Math.max(4,sets*.5);
  const tot=full?{sets:sessSets(prev),mins:sessMins(prev)}:null;
  /* next time: one small target on the heaviest lift */
  let next='';const main=[...rows].sort((a,b)=>b.t.w-a.t.w)[0];
  if(main){const pe=S.plan.flatMap(d=>d.exercises).find(same(main.e.name)),hi=(pe&&(pe.repsHi||pe.reps))||12,last=mainSets(main.e.sets).at(-1);
    const nm=esc(main.e.name);
    next=!(main.t.w>0)?`On ${nm}, aim for ${isTime(main.e.name)?`${main.t.r+5} seconds`:`${main.t.r+1} reps`}.`
      :main.t.r>=hi?`Try ${fmtW(main.t.w+fromDisp(stepFor(main.e.name)))} ${U()} on ${nm}. You hit the top of your rep range.`
      :last&&last.r<main.t.r?`On ${nm}, get ${main.t.r} reps on your last set too (today ${last.r}).`
      :`On ${nm}, aim for ${main.t.r+1} reps at ${fmtW(main.t.w)} ${U()}.`}
  return {prev:full?prev:null,rows,head,sets,mins,tot,next,fresh,missed:s.missed||[]}}
function recapBlock(s){
  const R=recapData(s);if(!R.rows.length)return '';
  const ic={up:'↑',down:'↓',same:'=',new:'•'};
  const since=R.prev?`vs ${esc(R.prev.dayName||'last time')}, ${fmtD(R.prev.date)}`:'';
  return `<div class="fix recap2"><div class="row" style="gap:8px"><b>Recap</b>${since?`<span class="sm muted rc-since">${since}</span>`:''}</div>
    <p class="rc-head">${esc(R.head)}</p>
    <ul class="rc-list">${R.rows.map(r=>`<li class="rc-${r.dir}"><span class="rc-ic" aria-hidden="true">${ic[r.dir]}</span><span class="rc-t"><b>${esc(r.e.name)}</b><span class="rc-s">${setTxt(r.e.name,r.t.w,r.t.r)}${r.pt?` <span class="muted">(last time ${r.pt.w>0?`${fmtW(r.pt.w)} × ${r.pt.r}`:setTxt(r.e.name,0,r.pt.r)})</span>`:''}</span>${R.fresh?'':`<span class="rc-say">${esc(r.dir==='new'?'First time':r.say)}</span>`}</span></li>`).join('')}</ul>
    ${R.missed.length?`<p class="sm muted">Not done: ${esc(R.missed.join(', '))}</p>`:''}
    <p class="sm muted">${nSets(R.sets)} in ${R.mins} min${R.tot?` · last time ${nSets(R.tot.sets)} in ${R.tot.mins} min`:''}</p>
    ${R.next?`<p class="rc-next"><b>Next time:</b> ${R.next}</p>`:''}</div>`;
}
/* a training day still to come (fixed days only; in order, any day can be one) */
const planned=d=>schedFixed()&&d>=todayISO()&&S.plan.some(hasEx)&&!isRestWD(parseISO(d).getDay());
function weekStrip(){
  const t=todayISO(), ws=weekStart(ui.sel);
  return `<div class="week" id="week">${[0,1,2,3,4,5,6].map(k=>{const d=addDays(ws,k),dt=parseISO(d),has=S.sessions.some(s=>s.date===d),pl=!has&&planned(d);
    return `<button class="day tap ${pl?'pl':''} ${d===ui.sel?'sel':''} ${d===t?'today':''} ${has?'done':''}" data-a="sel" data-d="${d}" aria-label="${fmtD(d)}${has?', workout done':pl?', training day':''}" aria-pressed="${d===ui.sel}">${WD[dt.getDay()][0]+WD[dt.getDay()].slice(1).toLowerCase()}<b>${dt.getDate()}</b></button>`}).join('')}</div>`;
}
function viewWorkout(){
  const t=todayISO(), sel=ui.sel, sd=parseISO(sel), hr=new Date().getHours();
  const greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const first=(S.profile.name||'').trim().split(/\s+/)[0];
  let h=`<header class="hello"><div class="who"><h1>${first?'Hi '+esc(first):greet}</h1></div>${topActs(`${coachReady()?`<button class="icon-round tap ask-c" data-a="openChat" aria-label="Ask the coach">${aiMark(22)}</button>`:''}<button class="icon-round tap" data-a="openCal" aria-label="Open calendar">${I('calendar',21)}</button>`)}</header>
   <div class="row spread mon-r"><span class="sm muted">${MONTHS[sd.getMonth()]} ${sd.getFullYear()}</span>${sel!==t?`<button class="link tap" data-a="sel" data-d="${t}">Back to today</button>`:''}</div>
   ${weekStrip()}`;
  if(!S.profile.name&&!S.nameAsked)h+=`<section class="card name-ask"><label for="homeName">What should we call you?</label><div class="row"><input id="homeName" class="field" maxlength="24" autocomplete="given-name" placeholder="Your name"><button class="btn btn-primary btn-sm tap" data-a="homeName">Save</button></div><button class="name-x tap" data-a="homeNameSkip" aria-label="Not now">${I('x',16)}</button></section>`;
  const done=S.sessions.filter(s=>s.date===sel);
  if(!S.plan.length&&!done.length&&sel===t){
    return h+`<section class="card empty"><div class="brand-hero sm">${logoMark(48)}</div><span class="badge">No plan yet</span><h3>Set up your plan</h3><p>Paste your plan or build your days by hand. Today’s workout shows up here once you have one.</p><div class="row wrap"><button class="btn btn-primary btn-sm tap" data-a="openImport">${I('download',18)} Import plan</button><button class="btn btn-ghost btn-sm tap" data-a="nav" data-v="plan">Build by hand</button></div></section>`;
  }
  if(sel===t&&S.active){
    const a=S.active, live=a.exercises.filter(e=>!e.skipped);
    {const od=!a.started&&overdueDay();if(od&&od.id===a.dayId)h+=`<p class="od-note">${I('flag',16)}<span>${esc(od.name)} comes first today. ${od._never?'It hasn’t been done yet.':`Last done ${od._gap} days ago.`}</span></p>`}
    if(heroOn())h+=heroHome(a);else{
    if(!a.started)h+=`<button class="link tap home-back" data-a="heroBack">${I('chevL',16)} Overview</button>`;
    h+=`<div class="sec"><h2>Today’s exercises</h2><span class="sm muted">${live.length} exercise${live.length===1?'':'s'}${a.exercises.length>live.length?` · ${a.exercises.length-live.length} skipped`:''}</span></div>`;
    h+=a.exercises.map(exCard).join('');
    h+=`<button class="btn btn-ghost btn-block tap add-ex" data-a="openAddToday">${I('plus',20)} Add exercise</button>`;
    }
    /* every set ticked: finish right here, one tap */
    if(a.started&&live.length&&live.every(e=>e.sets.every(x=>x.done))){const n=a.exercises.reduce((t,e)=>t+e.sets.filter(x=>x.done).length,0);
      h+=`<section class="card fin-card"><b>All sets done</b><span class="sm muted">${n} sets · ${Math.max(1,Math.round(wElapsed(a)/60000))} min</span><button class="btn btn-primary btn-block tap" data-a="saveWorkout">${I('check',18)} Finish and save</button></section>`}
  }
  if(done.length) h+=`<div class="sec done-h"><h2>${sel===t?'Done today':'Logged'}</h2></div>`+done.map(sessionCard).join('');
  if(sel===t&&!S.active&&done.length) h+=`<button class="btn btn-line btn-block tap" data-a="another">${I('plus',18)} Start another workout</button>`;
  if(!done.length&&!(sel===t&&S.active)){
    if(sel<t) h+=heroPlain('rest-day','Rest day','Nothing logged on this day',quoteRest(sel));
    else if(sel>t){const pj=projectDay(sel),nd=pj&&S.plan.find(d=>d.id===(pj.rest?pj.nextId:pj.id)),wd=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][sd.getDay()];
      if(!nd)h+=`<section class="card empty"><span class="badge">Planned</span><h3>Nothing planned</h3><p>Add exercises to your plan to see what comes next.</p></section>`;
      else if(pj.rest)h+=heroPlain('rest-day','Rest day',`Next up: ${esc(nd.name)}`,quoteRest(sel));
      else h+=heroPlain(heroPic(nd.exercises),esc(nd.name),schedFixed()?`Planned for ${wd}`:'Up next, if you train every day',heroRows(nd.exercises,false))}
    else if(S.plan.some(hasEx)&&restToday()) h+=restHome();
    else if(S.plan.length) h+=`<section class="card empty"><span class="badge">Nothing to train</span><h3>Your days have no exercises yet</h3><p>Add exercises to at least one day and today’s workout will show up here.</p><div><button class="btn btn-primary btn-sm tap" data-a="nav" data-v="plan">Open plan</button></div></section>`;
  }
  return h;
}
/* AI mark: a solid 3D spark (stacked layers give it thickness) that sways at rest and spins in 3D while the coach thinks */
const aiSpark=(cx,cy,R,k=.17,lean=-.14)=>{const c=R*k,P=(x,y)=>`${(cx+x+(-y)*lean).toFixed(2)} ${(cy+y).toFixed(2)}`;
  return `M${P(0,-R)}C${P(c,-c)} ${P(c,-c)} ${P(R,0)}C${P(c,c)} ${P(c,c)} ${P(0,R)}C${P(-c,c)} ${P(-c,c)} ${P(-R,0)}C${P(-c,-c)} ${P(-c,-c)} ${P(0,-R)}Z`};
const AIM_CORE=aiSpark(50,50,48),AIM_MINI=aiSpark(50,50,46,.2);
/* solo = one big star: the app's own maths. The pair (big + small star) means the AI made it */
function aiMark(z=20,st='idle',solo=false){const id='aim'+z+st+(solo?'s':''),depth=Math.max(2,Math.min(18,Math.round(z/9))),dz=z*.075/depth,small=z<20||solo;
  const grad=`<linearGradient id="${id}g" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--accent) 45%,#fff)"/><stop offset=".45" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:color-mix(in srgb,var(--accent) 72%,#000)"/></linearGradient>`;
  const svg=(inner,style='',cls='')=>`<svg viewBox="0 0 100 100" class="${cls}" style="${style}" aria-hidden="true">${inner}</svg>`;
  let L='';for(let i=depth;i>=1;i--){const t=i/depth;L+=svg(`<path d="${AIM_CORE}" style="fill:color-mix(in srgb,var(--accent) ${Math.round(48+18*(1-t))}%,#000)"/>`,`transform:translateZ(${(-i*dz).toFixed(2)}px)`)}
  const back=svg(`<defs>${grad}</defs><path d="${AIM_CORE}" fill="url(#${id}g)"/>`,`transform:translateZ(${(-(depth+1)*dz).toFixed(2)}px) rotateY(180deg);filter:brightness(.85)`);
  const front=svg(`<defs>${grad}<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><path d="${AIM_CORE}"/></clipPath></defs><path d="${AIM_CORE}" fill="url(#${id}g)"/>${small?'':`<g clip-path="url(#${id}c)"><path d="${AIM_CORE}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="1.6"/><rect class="sweep" x="10" y="-10" width="30" height="120" fill="url(#${id}s)" transform="translate(-120 0)" style="mix-blend-mode:soft-light"/></g>`}`,'backface-visibility:hidden','face');
  const md=Math.max(1,Math.round(depth/2)),mdz=z*.05/md;let ML='';if(!small)for(let i=md;i>=1;i--)ML+=svg(`<path d="${AIM_MINI}" style="fill:color-mix(in srgb,var(--accent) 55%,#000)"/>`,`transform:translateZ(${(-i*mdz).toFixed(2)}px)`);
  return `<span class="aim${solo?' solo':''}" data-s="${st}" style="--z:${z}px" aria-hidden="true"><span class="halo"></span><span class="ring"></span><span class="rig">${back}${L}${front}</span>${small?'':`<span class="mini">${ML}${svg(`<defs>${grad}</defs><path d="${AIM_MINI}" fill="url(#${id}g)"/>`)}${svg(`<path d="${aiSpark(50,50,70,.1,0)}" fill="#fff"/>`,'','shine')}</span>`}</span>`}
const aiTag=(busy)=>`<span class="ai-tag${busy?' think':''}" role="img" aria-label="Coach">${aiMark(20,busy?'think':'idle')}</span>`;
function sayBubble(){const c=ui.coachSay;if(!c||Date.now()-c.t>150000)return '';if(c.eid&&S.active&&S.active.exercises.some(e=>e.id===c.eid&&isOpen(e)))return '';return `<div class="say" key="say-${c.t}">${aiTag()}<span>${esc(c.text)}</span></div>`}


/* during a workout: a small chip (timer + day) at the bottom right; the coach speaks in a bubble above it; tap the chip for everything else */
const SAY_MS=8000;
function chipSay(){const c=ui.coachSay;if(!c||c.hid||Date.now()-c.t>SAY_MS)return '';
  /* a message about an exercise is shown in that exercise's card, so nothing floats over the sets */
  if(c.eid&&S.active&&S.active.exercises.some(e=>e.id===c.eid))return '';
  clearTimeout(chipSay.t);chipSay.t=setTimeout(()=>{if(ui.coachSay===c&&ui.view==='workout')renderDock()},SAY_MS-(Date.now()-c.t)+30);
  return `<div class="wbub tap" id="wbub" data-k="${c.t}" data-a="sayHide" role="status">${aiMark(22,'idle',c.src==='app')}<span>${esc(c.text)}</span></div>`}
/* what's left: exercises and a rough time (each set ≈ its rest + 40 s) */
function leftText(a){const open=a.exercises.filter(e=>!e.skipped&&e.sets.some(x=>!x.done));if(!open.length)return 'All done';
  const sec=open.reduce((t,e)=>t+e.sets.filter(x=>!x.done).length*((e.rest||S.settings.rest||90)+40),0),m=secMins(sec);
  return `${open.length} left · ~${m} min`}
function chipDock(a,resting){
  const C=2*Math.PI*11,frac=resting?(ui.restEnd-Date.now())/ui.restTotal:0;
  const face=resting
    ?`<svg class="wc-ring" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="11" class="bg"/><circle cx="14" cy="14" r="11" class="fg" data-tick="ring" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-frac)).toFixed(1)}" transform="rotate(-90 14 14)"/></svg><span class="wc-t"><b data-tick="rest">${mmss(ui.restEnd-Date.now())}</b><small>Rest</small></span>`
    :`<i class="wc-dot" aria-hidden="true"></i><span class="wc-t"><b class="acc" data-tick="el">${mmss(wElapsed(a))}</b><small>${a.pausedAt?'Paused':a.started?leftText(a):esc(a.dayName)}</small></span>`;
  const P=chipPos(),pos=P?` free ${P.side==='l'?'side-l':'side-r'} ${P.low?'low':'high'}" style="${P.low?`bottom:${P.b}px`:`top:${P.t}px`}`:'';
  return `<div class="wdock${pos}">${chipSay()}
   <button class="wchip tap${resting?' resting':''}${a.pausedAt?' paused':''}" id="wchip" data-a="chipTap" aria-label="${resting?'Resting. ':''}Show workout details. Drag to move">${face}</button></div>`}
/* where you dragged the chip: a side and a height (as a share of the screen), kept between workouts */
function chipPos(){const p=S.settings&&S.settings.chipPos;if(!p)return null;const H=innerHeight,half=28,cy=Math.max(130,Math.min(H-150,p.y*H));
  const low=cy>H/2;return {side:p.side,low,t:Math.round(cy-half),b:Math.round(H-cy-half)}}

const READY={fresh:['Fresh','Go for the top of your rep ranges'],normal:['Normal','Train as planned'],tired:['Tired','5% lighter, one less set on small exercises']};
/* today already has a finished workout and this one hasn't been started */
const extraDraft=()=>!!S.active&&!S.active.started&&S.sessions.some(s=>s.date===todayISO());
function dockWorkout(){
  const a=S.active; if(!a) return '';
  const d=S.plan.find(x=>x.id===a.dayId), di=S.plan.indexOf(d)+1;
  const live=a.exercises.filter(e=>!e.skipped);
  const total=live.reduce((n,e)=>n+e.sets.length,0), dn=live.reduce((n,e)=>n+e.sets.filter(s=>s.done).length,0);
  const vol=live.reduce((n,e)=>n+e.sets.filter(s=>s.done).reduce((b,s)=>b+s.w*s.r,0),0);
  const open=ui.dockOpen||!!ui.finish, fb='', resting=ui.restEnd>Date.now();
  const Cc=2*Math.PI*19, frac=resting?(ui.restEnd-Date.now())/ui.restTotal:0, ld=lastDone(a.dayId);
  const muscles=[...new Set(live.map(e=>e.muscle))];
  let more;
  if(ui.finish==='ready'){const c=chk(), sl=soreList(a);
    const row=(k,label,opts,m)=>`<div class="chk-row"><span>${esc(label)}</span><div class="seg" role="group" aria-label="${esc(label)}">${opts.map(([v,l])=>`<button class="tap" aria-pressed="${(m?(c.sore[m]||'fresh'):c[k])===v}" data-a="chkPick" data-k="${k}" data-v="${v}"${m?` data-m="${m}"`:''}>${l}</button>`).join('')}</div></div>`;
    more=`<div><b style="font-size:15px">Before we start</b><div class="sm muted" style="margin-top:2px">Change anything that’s off. Targets adjust.</div></div>
     <div class="chk">${row('sleep','Sleep',[['bad','Bad'],['ok','OK'],['good','Good']])}${row('energy','Energy',[['low','Low'],['ok','OK'],['high','High']])}${sl.length?`<div class="chk-sore"><span>Anything sore?<small>Tap once for a bit, twice for very</small></span><div class="mchips">${sl.map(m=>{const v=c.sore[m]||'fresh';return `<button class="chip tap sr-${v}" aria-pressed="${v!=='fresh'}" data-a="chkPick" data-k="sore" data-m="${m}" data-v="${{fresh:'abit',abit:'sore',sore:'fresh'}[v]}">${m}${v==='abit'?' · a bit':v==='sore'?' · very':''}</button>`}).join('')}</div></div>`:''}${row('joint','Joint pain',[['no','No'],['yes','Yes']])}</div>
     <div class="sm muted">${esc(chkSummary(c,a))}</div>
     <button class="btn btn-primary btn-block tap" data-a="start" data-r="auto">Start workout ${I('chevR',18)}</button>
     <button class="link plain tap mid" data-a="keepGoing">Not yet</button>`}
  else if(ui.finish==='confirm') more=`<div class="sm muted">${dn} of ${total} sets done${(L=>L.length?`. Not done yet: ${esc(L.length>3?L.slice(0,2).join(', ')+` and ${L.length-2} more`:L.join(', '))}`:'')(live.filter(e=>!e.sets.some(x=>x.done)).map(e=>e.name))}</div>${dn?'':'<p class="err">Log at least one set to save this workout.</p>'}
     <button class="btn btn-primary btn-block tap" data-a="saveWorkout" ${dn?'':'disabled'}>${I('check',18)} Save workout</button>
     <div class="row spread"><button class="link plain tap" data-a="keepGoing">Keep going</button><button class="link danger tap" data-a="askDiscard">Discard</button></div>`;
  else if(ui.finish==='discard') more=`<p class="err">Discard this workout? ${dn} logged set${dn===1?'':'s'} will be lost.</p><div class="row"><button class="btn btn-sm grow tap" style="background:var(--danger);color:#fff" data-a="discard">Discard</button><button class="btn btn-ghost btn-sm grow tap" data-a="keepGoing">Keep going</button></div>`;
  else if(a.started) more=`<div class="stats3"><div class="stat"><div class="k">Sets</div><div class="v">${dn}/${total}</div></div><div class="stat"><div class="k">Exercises</div><div class="v">${live.filter(e=>e.sets.every(x=>x.done)).length}/${live.length}</div></div><div class="stat"><div class="k">Time</div><div class="v" data-tick="el2">${mmss(wElapsed(a))}</div></div></div>
     <div class="prog"><i style="width:${total?dn/total*100:0}%"></i></div>
`;
  else more=`<div class="row spread"><span class="sm muted">${ld?'Last done '+fmtD(ld):'First time on this day'}</span><span class="sm muted">${muscles.join(' · ')}</span></div>
     <div class="dock-sum tn">${live.length} exercise${live.length===1?'':'s'} · ${total} sets · ~${(leftText(a).match(/(\d+) min/)||[])[1]||(d?dayMins(d):'—')} min</div>
     <div class="phase-box"><b>${esc(phaseLine(phaseNow()))}</b><span class="sm muted">${esc(effortText(phaseNow()))}${aiMode()?'. The coach plans your sets when you start.':''}</span></div>
     <button class="btn btn-ghost btn-block tap" data-a="openChange">${I('repeat',18)} Change today’s workout</button>${extraDraft()?`<button class="link danger tap mid" data-a="dropDraft">Remove this workout</button>`:''}`;
  if(a.started&&!open) return chipDock(a,resting);
  if(!open&&!a.started&&(heroOn()||ui.sel!==todayISO())) return '';
  return `<div class="dock ${open?'open':''}"><div class="dock-grab" aria-hidden="true"></div>
   <div class="dock-main"><button class="info" data-a="dockToggle" aria-expanded="${open}" aria-label="${open?'Hide':'Show'} today’s workout details"><div class="row" style="gap:8px"><span class="badge solid">Day ${di||'–'}</span>${a.started?`<span class="live"><span data-tick="el">${mmss(wElapsed(a))}</span></span>`:`<span class="sm muted">${ui.sel===todayISO()?'Ready':'Today'}</span>`}<span class="chev ${open?'up':''}">${I('chevD',16)}</span></div><div class="t">${esc(a.dayName)}</div><div class="ph">${esc(phaseLine(phaseNow()))}</div></button>
    ${a.started?`<div class="fin-w"><button class="icon-round tap pz" data-a="pauseToggle" aria-label="${a.pausedAt?'Resume workout':'Pause workout'}">${I(a.pausedAt?'play':'pause',20)}</button><button class="btn btn-primary tap" data-a="finish">Finish</button></div>`:ui.finish==='ready'?'':`<button class="btn btn-primary tap" data-a="start">Start ${I('chevR',18)}</button>`}</div>
   ${resting?`<div class="rest"><div class="ring"><svg viewBox="0 0 44 44"><circle class="bg" cx="22" cy="22" r="19"/><circle class="fg" data-tick="ring" cx="22" cy="22" r="19" stroke-dasharray="${Cc.toFixed(1)}" stroke-dashoffset="${(Cc*(1-frac)).toFixed(1)}"/></svg></div><div class="grow"><div class="sm muted">Rest</div><div class="tt" data-tick="rest">${mmss(ui.restEnd-Date.now())}</div></div><button class="btn btn-ghost btn-sm tap" data-a="restAdd">+15s</button><button class="btn btn-ghost btn-sm tap" data-a="restSkip">Skip</button></div>`:''}
   ${fb||pumpBar(a)}
   ${sayBubble()}
   <div class="dock-more"><div><div class="inner">${more}</div></div></div></div>`;
}

