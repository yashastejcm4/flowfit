/* ---------- views: plan ---------- */
/* "3 sets · 8–12 reps", "3 sets · 30–60 s" */
const srTxt=e=>`${nSets(e.sets)} · ${repsTxt(e)} ${isTime(e.name)?'s':'reps'}`;
function viewPlan(){
  ui.planDay=clamp(ui.planDay,0,Math.max(0,S.plan.length-1));
  let h=`<div class="page-head"><div><h1>Your plan</h1><p>${S.plan.length} day${S.plan.length===1?'':'s'} · ${esc(schedTxt())}</p></div>${topActs(`<button class="icon-round tap" data-a="openImport" aria-label="Import a plan">${I('clip',21)}</button>`)}</div>
   <div class="chips" role="tablist"><button class="chip round tap" data-a="addDay" aria-label="Add day">${I('plus',18)}</button>${S.plan.map((d,i)=>`<button class="chip tap" role="tab" aria-selected="${i===ui.planDay}" data-a="planDay" data-i="${i}">Day ${i+1}</button>`).join('')}</div>`;
  if(!S.plan.length) return h+`<section class="card empty"><span class="badge">Empty plan</span><h3>Build your training week</h3><p>Import a plan you already have, or add days one at a time. Each finished workout moves you to the next day.</p><div class="row wrap"><button class="btn btn-primary btn-sm tap" data-a="openImport">Import plan</button><button class="btn btn-ghost btn-sm tap" data-a="addDay">Add a day</button></div></section>`;
  const d=S.plan[ui.planDay];
  const todayId=S.active?S.active.dayId:plannedDayId();
  h+=`<section class="card"><div class="card-top"><div class="row" style="gap:8px"><span class="badge solid">Day ${ui.planDay+1}</span>${d.id===todayId?`<span class="badge">${S.active?'Today':'Next'}</span>`:''}</div><button class="icon-round tap" style="width:40px;height:40px;background:var(--surface-2)" data-a="editDay" aria-label="Edit day">${I('pencil',16)}</button></div>
    <h2 style="font-size:22px;font-weight:600;margin-top:-4px">${esc(d.name)}</h2>
    ${d.exercises.length?`<div class="kv-grid" style="grid-template-columns:repeat(3,1fr)"><div class="kv"><div class="k"><span class="c-orange">${I('dumbbell',14)}</span>Exercises</div><div class="v">${d.exercises.length}</div></div><div class="kv"><div class="k"><span class="c-lime">${I('layers',14)}</span>Sets</div><div class="v">${daySets(d)}</div></div><div class="kv"><div class="k"><span class="c-teal">${I('clock',14)}</span>Time</div><div class="v">${dayMins(d)}<small> min</small></div></div></div>
    <div class="row wrap" style="gap:14px">${dayMuscles(d).map(m=>`<span class="sm" style="display:flex;align-items:center;gap:6px">${mdot(m)}${m}</span>`).join('')}</div>`:'<p class="muted" style="margin:0">No exercises yet. Tap Add exercise below.</p>'}</section>`;
  if(d.exercises.length>1&&!S.seenDrag) h+=`<p class="hint">Press and hold an exercise to drag it into a new order.</p>`;
  h+=`<section class="grp exlist">${d.exercises.map((e,i)=>`<div class="li exr" id="pe-${e.id}">${mediaThumb(e.name,'pthumb')}<button class="lt tap" data-a="editEx" data-i="${i}" aria-label="Edit ${esc(e.name)}"><b class="exn"><i>${esc(e.name)}</i>${e.star?I('star',13):''}</b><span>${mdot(e.muscle)}${esc(e.muscle)} · ${srTxt(e)}</span></button><button class="more tap" data-a="exMenu" data-i="${i}" aria-label="More for ${esc(e.name)}">${I('dots',20)}</button></div>`).join('')}</section>`;
  h+=`<button class="btn btn-ghost btn-block tap add-ex" data-a="addEx">${I('plus',20)} Add exercise</button>`;
  if(coachReady()&&S.plan.some(hasEx)) h+=`<button class="btn btn-line btn-block tap" data-a="openReview">${aiMark(20)} Review my plan</button>`;
  return h;
}

