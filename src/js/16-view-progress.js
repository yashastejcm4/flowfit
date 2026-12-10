/* ---------- views: progress (plain language) ---------- */
function viewProgress(){
  if(!['strength','overview','history'].includes(ui.ptab)) ui.ptab='strength';
  const tabs=[['strength','Strength'],['overview',coachReady()?'Coach':'Goal'],['history','History']];
  const h=`<div class="page-head"><div><h1>Progress</h1><p>${ui.ptab==='strength'?'Are you getting stronger?':ui.ptab==='overview'?(coachReady()?'What your coach sees':'Your goal, weight and food'):'Every workout you’ve done'}</p></div>${topActs(coachReady()?`<button class="icon-round tap ask-c" data-a="openChat" aria-label="Ask the coach">${aiMark(22)}</button>`:'')}</div>
   <div class="tabs3" role="tablist">${tabs.map(([k,l])=>`<button class="tap" role="tab" aria-selected="${ui.ptab===k}" data-a="ptab" data-v="${k}">${l}</button>`).join('')}</div>`;
  return h+({strength:pStrength,overview:pOverview,history:pHistory}[ui.ptab])();
}
/* ---- Strength: muscles this week, are lifts going up, new bests ---- */
const STATUS_TXT={progressing:'Going up',stalled:'Stuck',dropping:'Slipping',new:'New'};
function weekDone(){const d={};VGROUPS.forEach(m=>d[m]=doneThisWeek(m));return d}
function muscleLevel(m,d){const t=volTarget(m)||1,n=d[m]||0;return !n?0:n<t*0.5?1:n<t?2:3}
function liftChange(n){const L=liftSessions(n);if(L.length<2)return null;const last=L.at(-1),base=L.filter(x=>diffDays(x.date,last.date)>=21).at(-1)||L[0];if(base===last||!base.e)return null;return {pct:Math.round((last.e-base.e)/base.e*100),since:base.date}}
function pStrength(){
  let h=muscleCard();
  const names=strengthNames().filter(n=>liftSessions(n).length);
  if(!names.length) return h+`<section class="card empty"><h3>No lifts yet</h3><p>Finish a workout and each lift shows here with whether it’s going up.</p></section>`;
  const cnt={progressing:0,stalled:0,dropping:0,new:0}; names.forEach(n=>cnt[liftStatus(n).key]++);
  const parts=[cnt.progressing&&`<b class="c-lime">${cnt.progressing} going up</b>`,cnt.stalled&&`${cnt.stalled} stuck`,cnt.dropping&&`<b class="c-danger">${cnt.dropping} slipping</b>`,cnt.new&&`${cnt.new} new`].filter(Boolean);
  h+=`<div class="sec"><h2>Your lifts</h2></div><p class="lead">${parts.join(' · ')}</p>${tiredNote(phaseNow())}
   <section class="grp lifts">${names.map(n=>{const st=liftStatus(n),l=st.L.at(-1),c=liftChange(n);
    return `<div class="li lift">${mediaThumb(n,'sm')}<button class="lgo tap" data-a="openLift" data-n="${esc(n)}"><div class="lt"><b>${esc(n)}</b><span class="tn">${fmtW(l.w)} ${U()} × ${l.r}${c?` · <em class="${c.pct>0?'up':c.pct<0&&st.key==='dropping'?'down':''}">${c.pct>0?'+':''}${c.pct}%</em> in ${Math.max(1,Math.round(diffDays(c.since,todayISO())/7))} wk`:''}</span></div>${spark(st.L.slice(-8).map(x=>x.e))}${st.key==='new'?(st.L.length<2?'<span class="pill st-new">New</span>':''):`<span class="pill st-${st.key}">${STATUS_TXT[st.key]}</span>`}</button></div>`}).join('')}</section>`;
  const prs=prList().filter(p=>diffDays(p.date,todayISO())<=30).reverse().slice(0,6);
  if(prs.length) h+=`<div class="sec"><h2>New bests</h2><span class="sm muted">last 30 days</span></div><div class="pr-strip">${prs.map(p=>`<button class="pr tap" data-a="openLift" data-n="${esc(p.name)}"><span class="c-lime">${I('trophy',16)}</span><b class="tn">${fmtW(p.w)} ${U()}</b><span>${esc(p.name)}</span><span class="faint">${fmtD(p.date)}</span></button>`).join('')}</div>`;
  return h;
}
/* ---- Coach: goal on one line, report in three lines; the rest in a sheet ---- */
function goalLine(){
  const g=(S.profile.train||{}).target; if(!g||!g.date) return '';
  const t=todayISO(), left=diffDays(t,g.date); if(left<-14) return '';
  const from=g.set&&g.set<g.date?g.set:t, span=Math.max(1,diffDays(from,g.date)), plan=Math.max(1,Math.round(span/7*S.profile.freq));
  const done=S.sessions.filter(s=>s.date>=from&&s.date<=g.date).length, due=Math.round(plan*clamp(diffDays(from,t)/span,0,1)), on=done>=due;
  return `<section class="card goal"><div class="card-top"><h3>${esc(g.text||'Your goal')}</h3><span class="sm muted tn">${left>1?`${left} days left`:left===1?'1 day left':left===0?'Today':fmtD(g.date)}</span></div>
   <div class="row spread"><span class="tn"><b>${done}</b> <span class="muted">of ${plan} workouts</span></span><span class="sm ${on?'c-lime':'muted'}">${left<0?'Goal date passed':on?'On track':`${Math.max(1,Math.round((plan-done)/Math.max(1,left/7)*10)/10)} a week to make it`}</span></div>
   <span class="wk-bar" style="display:block"><i style="width:${Math.min(100,Math.round(done/plan*100))}%"></i></span></section>`;
}
function pOverview(){return goalLine()+(coachReady()?reportCard():'')+nutriCard()+(coachReady()?'':`<button class="link tap coach-on" data-a="openSettings" data-d="coach">${aiMark(16)} Turn on the AI coach for reports after every workout</button>`)}
function latestSession(){return sorted().at(-1)}
function reportFor(){const r=C().report,l=latestSession();return r&&l&&r.sid===l.id?r:null}
function reportWhen(l){return `${WD[parseISO(l.date).getDay()].slice(0,1)+WD[parseISO(l.date).getDay()].slice(1).toLowerCase()} · ${esc(l.dayName)}`}
function reportCard(){
  const c=C(), l=latestSession();
  if(!c.on||!getKey()) return `<section class="card coach-cta"><div class="row"><span class="aim-badge">${aiMark(30)}</span><div class="grow"><b>Your coach report</b><div class="sm muted">After every workout, your coach tells you what improved and what to do next. Add your Groq or Claude key to turn it on.</div></div></div><button class="btn btn-primary btn-sm tap" data-a="coachSetup">Set up Coach</button></section>`;
  if(!l) return `<section class="card"><div class="card-top"><h3>Coach report</h3></div><p class="muted" style="margin:0">Finish your first workout and your coach writes your report here.</p></section>`;
  const r=reportFor(); let body;
  if(ui.busy.report) body=`<span class="sm muted">Your coach is reviewing ${esc(l.dayName)}…</span>${skel(3)}`;
  else if(r){
    const ln=(cls,lab,txt)=>txt?`<li><i class="d ${cls}"></i><div><span class="k">${lab}</span><span>${esc(txt)}</span></div></li>`:'';
    const nx=r.nextWeek[0];
    body=`<h2 class="rep-h">${esc(r.headline)}</h2>
     <ul class="rep3">${ln('ok','Went well',r.wins[0]&&r.wins[0].text)}${ln('warn','Watch',r.watch[0]&&r.watch[0].text)}${ln('next','Next time',nx&&nx.title)}</ul>
     <button class="btn btn-ghost btn-sm btn-block tap" data-a="openReport">Full report</button>`;
  } else body=`<span class="sm muted">Your coach hasn’t reviewed ${esc(l.dayName)} yet.</span><button class="btn btn-primary btn-block tap" data-a="runReport" ${offBtn()}>${online()?'Get my report':'Offline'}</button>`;
  return `<section class="card"><div class="card-top"><h3>Coach report</h3><span class="sm muted">${reportWhen(l)}</span></div>${body}${errLine('report')}</section>`;
}
function reportFull(){
  const r=reportFor(), l=latestSession(); if(!r||!l) return !coachReady()?`<p class="muted" style="margin:0">Your coach writes a report after each workout once Coach is set up.</p><button class="btn btn-primary btn-block tap" data-a="coachSetup">Set up Coach</button>`:!l?'<p class="muted" style="margin:0">Your first report appears after you save a workout.</p>':`<p class="muted" style="margin:0">No report for your last workout yet.</p><button class="btn btn-primary btn-block tap" data-a="runReport" ${offBtn()}>Write my report</button>`;
  const f=C().focus, list=(arr,cls)=>arr.map(w=>`<li><i class="d ${cls}"></i><span>${esc(w.text)}</span></li>`).join('');
  return `<h2 class="rep-h">${esc(r.headline)}</h2>${r.summary?`<p class="muted" style="margin:0;line-height:1.5">${esc(r.summary)}</p>`:''}
   ${r.wins.length?`<div class="rep-sec"><span class="lbl">Went well</span><ul class="rep3 plain">${list(r.wins,'ok')}</ul></div>`:''}
   ${r.watch.length?`<div class="rep-sec"><span class="lbl">Watch</span><ul class="rep3 plain">${list(r.watch,'warn')}</ul></div>`:''}
   ${r.nextWeek.length?`<div class="rep-sec"><span class="lbl">Next week</span>${actCards(r.nextWeek,'report')}</div>`:''}
   ${r.focus.length?`<div class="rep-sec"><span class="lbl">Pick your focus</span><div class="focus">${r.focus.map((x,i)=>`<button class="tap ${f&&f.label===x.label?'on':''}" data-a="setFocus" data-i="${i}"><b>${esc(x.label)}</b><span>${esc(x.why)}</span></button>`).join('')}</div></div>`:''}
   <div class="row spread"><span class="sm muted">After ${reportWhen(l)}</span>${(r.refreshes||0)<2?`<button class="link tap" data-a="runReport" ${offBtn()}>Rewrite</button>`:''}</div>`;
}
/* ---- History: showing up, then every workout ---- */
function pHistory(){
  const t=todayISO(), ws=weekStart(t), goal=S.profile.freq, wk=weekSessions(ws);
  const vol=wk.reduce((a,s)=>a+sessVol(s),0), prs30=prList().filter(p=>diffDays(p.date,t)<=30).length;
  let h=`<div class="stats3"><div class="stat"><div class="k">This week</div><div class="v tn">${wk.length}<small>/${goal}</small></div></div><div class="stat"><div class="k">This month</div><div class="v tn">${S.sessions.filter(x=>x.date.slice(0,7)===todayISO().slice(0,7)).length}<small> workouts</small></div></div><div class="stat"><div class="k">New bests</div><div class="v tn">${prs30}<small> / 30 d</small></div></div></div>`;
  const weeks=[...Array(8)].map((_,k)=>addDays(ws,-7*k)); let hit=0;
  const rows=weeks.map(w=>{const n=weekSessions(w).length; if(n>=goal)hit++;
    return `<div class="cw"><span>${fmtD(w)}</span>${[0,1,2,3,4,5,6].map(i=>{const d=addDays(w,i);return `<i class="${S.sessions.some(s=>s.date===d)?'on':''} ${d>t?'fut':''}"></i>`}).join('')}<span class="r ${n>=goal?'c-lime':''}">${n}/${goal}</span></div>`}).join('');
  h+=`<section class="card"><div class="card-top"><h3>Showing up</h3><span class="sm muted">${hit} of 8 weeks on target</span></div><div class="cw head"><span></span>${['M','T','W','T','F','S','S'].map(x=>`<b>${x}</b>`).join('')}<span></span></div><div class="consist">${rows}</div></section>`;
  const ss=sorted().slice().reverse(), groups=[];
  ss.forEach(s=>{const w=weekStart(s.date);let g=groups.at(-1);if(!g||g.w!==w){g={w,list:[]};groups.push(g)}g.list.push(s)});
  h+=groups.length?groups.map(g=>`<div class="sec"><h2>Week of ${fmtD(g.w)}</h2><span class="sm muted tn">${g.list.length} workout${g.list.length>1?'s':''}</span></div><section class="grp">${g.list.map(s=>LINK2('openDay',s.date,esc(s.dayName),`${WD[parseISO(s.date).getDay()].slice(0,1)+WD[parseISO(s.date).getDay()].slice(1,3).toLowerCase()} ${fmtD(s.date)} · ${sessSets(s)} set${sessSets(s)===1?'':'s'} · ${Math.max(1,Math.round((s.end-s.start)/60000))} min`)).join('')}</section>`).join(''):`<section class="card empty"><h3>No workouts yet</h3><p>Saved workouts show up here, grouped by week.</p></section>`;
  return h;
}
const LINK2=(a,d,title,sub)=>`<button class="li tap" data-a="${a}" data-d="${d}"><div class="lt"><b>${title}</b><span>${sub}</span></div><span class="lv">${I('chevR',16)}</span></button>`;
