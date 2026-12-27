/* ---------- views: progress (plain language) ---------- */
function viewProgress(){
  if(!['strength','overview','history'].includes(ui.ptab)) ui.ptab='strength';
  const tabs=[['strength','Strength'],['overview','Goal'],['history','History']];
  const h=`<div class="page-head"><div><h1>Progress</h1></div>${topActs(coachReady()?`<button class="icon-round tap ask-c" data-a="openChat" aria-label="Ask the coach">${aiMark(22)}</button>`:'')}</div>
   <div class="tabs3" role="tablist">${tabs.map(([k,l])=>`<button class="tap" role="tab" aria-selected="${ui.ptab===k}" data-a="ptab" data-v="${k}">${l}</button>`).join('')}</div>`;
  return h+({strength:pStrength,overview:pOverview,history:pHistory}[ui.ptab])();
}
/* ---- Strength: muscles this week, are lifts going up, new bests ---- */
const LPC=(m,k)=>{const x=String(m).match(/[+−-]\d+%/);return x?x[0]:STATUS_TXT[k]};
const STATUS_TXT={progressing:'Getting stronger',stalled:'Stuck',dropping:'Slipping',new:'New'};
function weekDone(){const d={};VGROUPS.forEach(m=>d[m]=doneThisWeek(m));return d}
function muscleLevel(m,d){const t=volTarget(m)||1,n=d[m]||0;return !n?0:n<t*0.5?1:n<t?2:3}
function liftChange(n){const L=liftSessions(n);if(L.length<2)return null;const last=L.at(-1),base=L.filter(x=>diffDays(x.date,last.date)>=21).at(-1)||L[0];if(base===last||!base.e)return null;return {pct:Math.round((last.e-base.e)/base.e*100),since:base.date}}
function pStrength(){
  const all=strengthNames().filter(n=>liftSessions(n).length), foc=ui.bmFoc, names=foc?all.filter(n=>liftSessions(n).at(-1).muscle===foc):all;
  /* one plain line first: only lifts with three workouts or more count */
  const mv=liftMoves(addDays(todayISO(),-28)), tot=mv.up.length+mv.flat.length+mv.down.length;
  const say=!tot?['Your strength trend','Shows here after 3 workouts of the same lift']:mv.up.length>tot/2?['You’re getting stronger',`${mv.up.length} of ${tot} lifts are going up`]:mv.down.length>mv.up.length?['Your lifts dipped a little',`${mv.down.length} of ${tot} lifts are down. Rest and food help most`]:['You’re holding steady',mv.up.length?`${mv.up.length} of ${tot} lifts are going up`:'No new bests lately. One more rep is enough'];
  let h=`<div class="sline"><h2>${say[0]}</h2><p>${say[1]}</p></div>`+muscleCard();
  if(!all.length) return h+`<section class="card empty"><h3>No lifts yet</h3><p>Finish a workout and each lift shows here with whether it’s going up.</p></section>`;
  h+=`<div class="sec"><h2>${foc?`${foc} lifts`:'Your lifts'}</h2>${foc?'<button class="link tap" data-a="bmAll">Show all</button>':''}</div>${tiredNote(phaseNow())}${names.length?'':`<p class="sm muted" style="margin:0">Nothing logged for ${foc.toLowerCase()} yet.</p>`}
   ${names.length?`<section class="grp lifts">${(ui.allLifts?names:names.slice(0,5)).map(n=>{const st=liftStatus(n),l=st.L.at(-1),c=liftChange(n);
    const more=st.key==='stalled'?' · no new best in 3 workouts':c?` · <em class="${c.pct>0?'up':c.pct<0&&st.key==='dropping'?'down':''}">${c.pct>0?'+':''}${c.pct}%</em> in ${Math.max(1,Math.round(diffDays(c.since,todayISO())/7))} wk`:'';
    return `<div class="li lift">${mediaThumb(n,'sm')}<button class="lgo tap" data-a="openLift" data-n="${esc(n)}"><div class="lt"><b>${esc(n)}</b><span class="tn">${setTxt(n,l.w,l.r)}</span></div>${spark(st.L.slice(-8).map(x=>x.e))}<span class="lst ${st.key}">${LPC(more,st.key)}</span></button></div>`}).join('')}</section>`:''}${names.length>5?`<button class="btn btn-ghost btn-block tap" data-a="allLifts">${ui.allLifts?'Show less':`Show all ${names.length}`}</button>`:''}`;
  const mine=new Set(names),prs=prList().filter(p=>(!foc||mine.has(p.name))&&diffDays(p.date,todayISO())<=30).reverse().slice(0,6);
  if(prs.length) h+=`<div class="sec"><h2>New bests</h2><span class="sm muted">last 30 days</span></div><div class="pr-strip">${prs.map(p=>`<button class="pr tap" data-a="openLift" data-n="${esc(p.name)}"><span class="c-lime">${I('trophy',16)}</span><b class="tn">${fmtW(p.w)} ${U()}</b><span>${esc(p.name)}</span><span class="faint">${fmtD(p.date)}</span></button>`).join('')}</div>`;
  return h;
}
/* ---- Goal: the goal and where it stands, then weight, protein and the coach's report ---- */
function pOverview(){return goalCard()+weightCard()+nutriCard()+(coachReady()?reportCard():'')+(coachReady()||!noAI()?'':`<button class="card coach-card tap" data-a="openTier">${aiMark(26)}<span class="grow"><b>Flowfit Plus</b><span>${tierNow()==='plus'?'You picked Plus. AI isn’t on yet.':'AI food photos and an AI coach, ₹99 a month.'}</span></span>${I('chevR',16)}</button>`)}
/* body weight over the last 12 weeks */
function weightCard(){const from=addDays(todayISO(),-84),L=[...S.profile.weights].filter(w=>w.date>=from).sort((a,b)=>a.date<b.date?-1:1);if(!L.length)return '';
  const last=L.at(-1),d=toDisp(last.kg)-toDisp(L[0].kg),ch=Math.abs(d)<.05?'No change':`${d>0?'Up':'Down'} ${fmtW(Math.abs(last.kg-L[0].kg))} ${U()}`;
  return `<section class="card wcard"><div class="card-top"><h3>Body weight</h3><button class="link tap" data-a="nav" data-v="profile">Log weight</button></div>
   <div class="big"><span class="v">${fmtW(last.kg)}</span><span class="u">${U()}${L.length>1?` · ${ch} since ${fmtD(L[0].date)}`:''}</span></div>
   ${L.length>1?lineChart(L.map(x=>({y:toDisp(x.kg)})),{h:104,label:'Body weight over time'})+`<div class="chart-axis"><span>${fmtD(L[0].date)}</span><span>${fmtD(last.date)}</span></div>`:'<p class="sm muted" style="margin:0">Log it once a week and your trend shows here.</p>'}</section>`}
function latestSession(){return sorted().at(-1)}
function reportFor(){const r=C().report,l=latestSession();return r&&l&&r.sid===l.id?r:null}
function reportWhen(l){return `${WD[parseISO(l.date).getDay()].slice(0,1)+WD[parseISO(l.date).getDay()].slice(1).toLowerCase()} · ${esc(l.dayName)}`}
function reportCard(){
  const c=C(), l=latestSession();
  if(!c.on||!aiOn()) return '';
  if(!l) return `<section class="card"><div class="card-top"><h3>Coach report</h3></div><p class="muted" style="margin:0">Finish your first workout and your coach writes your report here.</p></section>`;
  const r=reportFor(); let body;
  if(ui.busy.report) body=aiWait(3,`Reviewing ${esc(l.dayName)}`);
  else if(r){
    const ln=(cls,lab,txt)=>txt?`<li><i class="d ${cls}"></i><div><span class="k">${lab}</span><span>${esc(txt)}</span></div></li>`:'';
    const nx=r.nextWeek[0];
    body=`<div class="ai-res${aiIn('report')}"><h2 class="rep-h">${esc(r.headline)}</h2>
     <ul class="rep3">${ln('ok','Went well',r.wins[0]&&r.wins[0].text)}${ln('warn','Watch',r.watch[0]&&r.watch[0].text)}${ln('next','Next time',nx&&nx.title)}</ul>
     <button class="btn btn-ghost btn-sm btn-block tap" data-a="openReport">Full report</button></div>`;
  } else body=`<span class="sm muted">Your coach hasn’t reviewed ${esc(l.dayName)} yet.</span><button class="btn btn-primary btn-block tap" data-a="runReport" ${offBtn()}>${online()?'Get my report':'Offline'}</button>`;
  return `<section class="card"><div class="card-top"><h3>Coach report</h3><span class="sm muted">${reportWhen(l)}</span></div>${body}${errLine('report')}</section>`;
}
function reportFull(){
  const r=reportFor(), l=latestSession(); if(!r||!l) return !coachReady()?`<p class="muted" style="margin:0">With AI on, your coach writes a report after each workout.</p>`:!l?'<p class="muted" style="margin:0">Your first report appears after you save a workout.</p>':`<p class="muted" style="margin:0">No report for your last workout yet.</p><button class="btn btn-primary btn-block tap" data-a="runReport" ${offBtn()}>Write my report</button>`;
  const f=C().focus, list=(arr,cls)=>arr.map(w=>`<li><i class="d ${cls}"></i><span>${esc(w.text)}</span></li>`).join('');
  return `<h2 class="rep-h">${esc(r.headline)}</h2>${r.summary?`<p class="muted" style="margin:0;line-height:1.5">${esc(r.summary)}</p>`:''}
   ${r.wins.length?`<div class="rep-sec"><span class="lbl">Went well</span><ul class="rep3 plain">${list(r.wins,'ok')}</ul></div>`:''}
   ${r.watch.length?`<div class="rep-sec"><span class="lbl">Watch</span><ul class="rep3 plain">${list(r.watch,'warn')}</ul></div>`:''}
   ${r.nextWeek.length?`<div class="rep-sec"><span class="lbl">Next week</span>${actCards(r.nextWeek,'report')}</div>`:''}
   ${r.focus.length?`<div class="rep-sec"><span class="lbl">Pick your focus</span><div class="focus">${r.focus.map((x,i)=>`<button class="tap ${f&&f.label===x.label?'on':''}" data-a="setFocus" data-i="${i}"><b>${esc(x.label)}</b><span>${esc(x.why)}</span></button>`).join('')}</div></div>`:''}
   <div class="row spread"><span class="sm muted">After ${reportWhen(l)}</span>${(r.refreshes||0)<2?`<button class="link tap" data-a="runReport" ${offBtn()}>Rewrite</button>`:''}</div>`;
}
/* ---- History: one month at a time ---- */
function pHistory(){
  const t=todayISO(), f=S.profile.freq, m=ui.hMonth||t.slice(0,7), [y,mo]=m.split('-').map(Number), now=m===t.slice(0,7), ss=sorted().filter(s=>s.date.startsWith(m)).reverse(), min=ss.reduce((a,s)=>a+sessMins(s),0),
    prs=prList().filter(p=>p.date.startsWith(m)).length, has=new Set(ss.map(s=>s.date)), first=new Date(y,mo-1,1), pad=(first.getDay()+6)%7, n=new Date(y,mo,0).getDate(), hm=Math.round(min/6)/10;
  let cells='<i></i>'.repeat(pad);for(let d=1;d<=n;d++){const s=`${m}-${String(d).padStart(2,'0')}`;cells+=has.has(s)?`<button class="tap on${s===t?' now':''}" data-a="openDay" data-d="${s}" aria-label="${fmtD(s)}, workout done">${d}</button>`:`<span class="${s===t?'now':''}${s>t?' fut':''}">${d}</span>`}
  let h=`<section class="card hcal"><div class="hc-h"><button class="icon-round tap" data-a="histMonth" data-d="-1" aria-label="Month before">${I('chevL',18)}</button><h3>${MONTHS[mo-1]} ${y}</h3><button class="icon-round tap" data-a="histMonth" data-d="1" aria-label="Month after" ${now?'disabled':''}>${I('chevR',18)}</button></div>
   <div class="hc-g">${['M','T','W','T','F','S','S'].map(x=>`<b>${x}</b>`).join('')}${cells}</div>
   <div class="stats3"><div class="stat"><div class="k">Workouts</div><div class="v tn">${ss.length}</div></div><div class="stat"><div class="k">Time</div><div class="v tn">${min<60?min:hm}<small> ${min<60?'min':'h'}</small></div></div><div class="stat"><div class="k">New bests</div><div class="v tn">${prs}</div></div></div></section>`;
  if(!S.sessions.length)h+=`<section class="card empty"><h3>No workouts yet</h3><p>Saved workouts show up here.</p></section>`;
  else{const L=ui.hAll?ss:ss.slice(0,5),wk=weekSessions(weekStart(t)).length;
    h+=`<div class="sec"><h2>Workouts</h2><span class="sm muted tn">${now?`${wk} of ${f} this week`:''}</span></div>${L.length?`<section class="grp">${L.map(s=>LINK2('openDay',s.date,esc(s.dayName),`${WD[parseISO(s.date).getDay()].slice(0,1)+WD[parseISO(s.date).getDay()].slice(1,3).toLowerCase()} ${fmtD(s.date)} · ${sessSets(s)} set${sessSets(s)===1?'':'s'} · ${sessMins(s)} min`)).join('')}</section>`:'<p class="sm muted" style="margin:0">No workouts this month.</p>'}${ss.length>5?`<button class="btn btn-ghost btn-block tap" data-a="histAll">${ui.hAll?'Show less':`See all ${ss.length}`}</button>`:''}`}
  const G=(S.goals||[]).map((g,i)=>[g,i]).reverse().slice(0,6);
  if(G.length)h+=`<div class="sec"><h2>Past goals</h2></div><section class="grp">${G.map(([g,i])=>LINK2('goalPast',i,GOALS[g.k][0],`${{done:'Reached',changed:'Changed',stopped:'Ended'}[g.how]} · ${fmtD(g.set)} to ${fmtD(g.over)}`)).join('')}</section>`;
  return h;
}
const LINK3=(a,d,ic,title,sub)=>`<button class="li tap" data-a="${a}" data-d="${d}"><span class="s-ic">${I(ic,20)}</span><div class="lt"><b>${title}</b><span>${sub}</span></div><span class="lv">${I('chevR',16)}</span></button>`;
const LINK2=(a,d,title,sub)=>`<button class="li tap" data-a="${a}" data-d="${d}"><div class="lt"><b>${title}</b><span>${sub}</span></div><span class="lv">${I('chevR',16)}</span></button>`;
