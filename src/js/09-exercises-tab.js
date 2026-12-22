/* ---- Exercises tab: browse and search the whole library; tap one for pictures, steps, tips and reels ---- */
const LIBB={};
function libBrowse(mus){const key=(mus||'all')+':'+LIB.list.length;if(LIBB[key])return LIBB[key];
  const seen=new Set(),out=[];LIB.list.filter(r=>!r.hide&&(!mus||(r.g||G_OF[r.mus])===mus)).sort((a,b)=>(b.pop||0)-(a.pop||0)||b.imgs.length-a.imgs.length||a.name.length-b.name.length||a.name.localeCompare(b.name)).forEach(r=>{if(seen.has(r.k))return;seen.add(r.k);out.push(r)});
  return LIBB[key]=out}
/* today's workout: its exercises and their muscle groups, most used first (empty on a rest day) */
function todayMus(){const t=todayISO();let exs=null,name='';
  if(S.active&&S.active.date===t&&S.active.started){exs=S.active.exercises.filter(e=>!e.skipped);name=S.active.dayName}
  if(!exs){const done=S.sessions.filter(x=>!x.demo&&x.date===t).pop();if(done){exs=done.exercises;name=done.dayName}}
  if(!exs){const ov=S.override&&S.override.date===t;if(ov||!isRestWD(new Date().getDay())){const d=S.plan.find(x=>x.id===plannedDayId());if(d&&hasEx(d)){exs=d.exercises;name=d.name}}}
  if(!exs||!exs.length)return {groups:[],keys:new Set(),names:[],day:''};
  const n={};exs.forEach(e=>{const g=groupOf(e.name,e.muscle);if(g!=='Full body')n[g]=(n[g]||0)+1});
  return {groups:Object.keys(n).sort((a,b)=>n[b]-n[a]),keys:new Set(exs.map(e=>mkey(e.name))),names:exs.map(e=>e.name),day:name||''}}
function libCard(r,tk){const pic=r.imgs[0];
  return `<button class="xcard tap" data-a="libOpen" data-k="${esc(r.k)}"><span class="xc-pic${pic?'':' nopic'}">${pic?`<img class="xm" src="${esc(pic)}" alt="" loading="lazy">`:gPic(r.g)?`<img class="xc-mus" src="${gPic(r.g)}" alt="" loading="lazy">`:I('dumbbell',26)}</span>${tk&&tk.has(mkey(r.name))?`<span class="xc-tick" aria-label="In today’s workout">${I('check',13)}</span>`:''}<span class="xc-t"><b>${esc(r.name)}</b><span>${esc(r.g||r.mus)}${r.eq?' · '+esc(r.eq):''}</span></span></button>`}
function ownCard(nm,tk){const r=LIB.by['c:'+mkey(nm)];if(r)return libCard(r,tk);const md=mediaFor(nm),pe=planEx(nm),pic=md&&md.x.imgs[0],g=groupOf(nm,pe&&pe.muscle);
  return `<button class="xcard tap" data-a="openMedia" data-n="${esc(nm)}"><span class="xc-pic${pic?'':' nopic'}">${pic?`<img class="xm" src="${esc(pic)}" alt="" loading="lazy">`:gPic(g)?`<img class="xc-mus" src="${gPic(g)}" alt="" loading="lazy">`:I('dumbbell',26)}</span>${tk&&tk.has(mkey(nm))?`<span class="xc-tick" aria-label="In today’s workout">${I('check',13)}</span>`:''}<span class="xc-t"><b>${esc(nm)}</b><span>${esc(g)}</span></span></button>`}
const libRow=r=>libCard(r,todayMus().keys);
/* the row of muscle pictures: All, then today's muscles, then the rest */
function musRowHTML(){const T=todayMus(),sel=ui.libMus||null,order=[...T.groups,...MGROUPS.map(x=>x[0]).filter(g=>!T.groups.includes(g))];
  const b=(g,inner,today)=>`<button class="mus tap${today?' today':''}" role="tab" aria-selected="${sel===g}" data-a="libMus" data-v="${g||''}"><span class="mus-pic">${inner}${today?'<i class="mus-t">Today</i>':''}</span><span class="mus-n">${g||'All'}</span></button>`;
  return `<div class="mus-row" role="tablist" aria-label="Muscles">${b(null,`<span class="mus-all">${I('grid',22)}</span>`)}${order.map(g=>b(g,gPic(g)?`<img src="${gPic(g)}" alt="" loading="lazy">`:`<span class="mus-all">${I('bolt',22)}</span>`,T.groups.includes(g))).join('')}</div>`}
function libListHTML(){
  if(!LIB) return `<p class="muted" style="margin:8px 4px">${libFail&&Date.now()-libFail<60000?'Couldn’t load the exercise library.':'Loading exercises…'}</p>`;
  const q=(ui.libQ||'').trim(), mus=ui.libMus||null, n=ui.libN||LIB_N;
  if(q){const s=searchLib(q,{prefix:true,limit:60,min:.5,mus});
    if(!s.res.length) return `<p class="muted" style="margin:8px 4px">No exercise matches “${esc(q)}”.</p>`;
    const T=todayMus();return `${s.fixed?`<div class="sug-fix">Showing results for <b>${esc(s.fixed)}</b></div>`:''}<section class="xgrid">${s.res.map(x=>libCard(x.r,T.keys)).join('')}</section>`}
  let h='';const T=todayMus();
  if(!mus&&T.groups.length){
    /* today first: what's in today's workout, then the best picks for today's muscles */
    const inW=T.names.slice(0,6), more=[];T.groups.forEach(g=>libBrowse(g).slice(0,4).forEach(r=>{if(!T.keys.has(mkey(r.name))&&!more.includes(r))more.push(r)}));
    const pick=inW.map(nm=>ownCard(nm,T.keys)).concat(more.slice(0,Math.max(2,8-inW.length)).map(r=>libCard(r,T.keys)));
    h+=`<div class="flabel">For today · ${T.day?esc(T.day):T.groups.slice(0,3).map(esc).join(' & ')}</div><section class="xgrid">${pick.join('')}</section><div class="flabel">All exercises</div>`;
  }else if(!mus){const own=exerciseNames().slice(0,4);if(own.length)h+=`<div class="flabel">Your exercises</div><section class="xgrid">${own.map(nm=>ownCard(nm,T.keys)).join('')}</section><div class="flabel">All exercises</div>`}
  const all=libBrowse(mus);
  return h+`<section class="xgrid lib-all">${all.slice(0,n).map(r=>libCard(r,T.keys)).join('')}</section>${all.length>n?'<div id="libSent" class="lib-sent" aria-hidden="true"><i></i><i></i><i></i></div>':''}`;
}
/* rows are added a few screens at a time. Coming back to the tab starts at the top again, so the extra rows are dropped
   and the kept screen is reused as it is, with nothing to compare */
const LIB_N=24;
function libTrim(sec){const n=ui.libN||LIB_N;if(n<=LIB_N||!sec)return;ui.libN=LIB_N;const l=sec.querySelector('.lib-all');if(!l||!sec.querySelector('#libSent')){sec._h=null;return}while(l.children.length>LIB_N)l.lastElementChild.remove()}
/* load the next rows when the end of the list comes near */
function libMore(){if(!LIB||(ui.libQ||'').trim())return;const all=libBrowse(ui.libMus||null),n=ui.libN||LIB_N,sec=$('#libList .lib-all');if(!sec||n>=all.length)return;
  sec.insertAdjacentHTML('beforeend',all.slice(n,n+LIB_N).map(libRow).join(''));ui.libN=n+LIB_N;if(ui.libN>=all.length){const t=$('#libSent');if(t)t.remove()}}
function libObserve(){const t=$('#libSent');if(libObserve.t===t)return;if(libObserve.o)libObserve.o.disconnect();libObserve.t=t;if(!t||!('IntersectionObserver' in window))return;
  libObserve.o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))requestAnimationFrame(()=>{libMore();libObserve.t=null;libObserve()})},{rootMargin:'0px 0px 700px 0px'});libObserve.o.observe(t)}
function libSet(){const l=$('#libList');if(l)l.innerHTML=libListHTML();libObserve();libPlaySync();const h=$('.vsec[data-v="library"] .page-head p');if(h&&LIB)h.textContent=libBrowse(null).length.toLocaleString()+' exercises · tap one to see how';const v=VSEC.library;if(v&&l)v._h=viewLibrary() /* the kept screen already shows this */}
/* when what you typed is clearly one exercise, the search icon turns into a play button for its form reel */
const SRCH_PLAY=`<button class="srch-play tap" data-a="libPlay" aria-label="Play a form video" tabindex="-1"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle class="sp-c"/><path class="sp-h" d="M16.2 16.2 20.5 20.5" pathLength="1"/><path class="sp-t" d="M10.3 8.6v6.8l5.6-3.4z"/></svg></button>`;
function libPlayFor(q){q=String(q||'').trim();if(!LIB||q.length<3)return null;const s=searchLib(q,{prefix:true,limit:1,min:.5}),t=s.res[0];if(!t)return null;
  const words=xnorm(q).length;if(t.sc>=1.2)return t.r.name;if(words>=2&&t.sc>=.75)return s.fixed||q.replace(/\b\w/g,c=>c.toUpperCase());return null}
function libPlaySync(){const w=$('#libSrch');if(!w)return;const n=libPlayFor(ui.libQ);ui.libPlayN=n;w.classList.toggle('ready',!!n);const b=w.querySelector('.srch-play');if(b){b.tabIndex=n?0:-1;b.setAttribute('aria-label',n?`Play a form video: ${n}`:'Search')}}
function viewLibrary(){
  if(!LIB&&!libP&&Date.now()-libFail>=60000) loadLib().then(()=>{if(ui.view==='library'){if($('#libList'))libSet();else render()}}).catch(()=>{libFail=Date.now();if(ui.view==='library')render()});
  const total=LIB?libBrowse(null).length:0;
  return `<div class="page-head"><div><h1>Exercises</h1><p>${total?'Tap any exercise to see how it’s done':'Every exercise, with steps and videos'}</p></div>${topActs()}</div>
    <div class="srch${libPlayFor(ui.libQ)?' ready':''}" id="libSrch">${SRCH_PLAY}<input id="libQ" class="field" type="search" placeholder="Search exercises" value="${esc(ui.libQ||'')}" autocomplete="off" enterkeyhint="search" aria-label="Search exercises"></div>
    ${musRowHTML()}
    <div id="libList">${libListHTML()}</div>`;
}
function libDaysHTML(L,just){const k=mkey(L.name);
  return S.plan.map((d,i)=>{const has=d.exercises.some(e=>mkey(e.name)===k);
    return `<button class="li tap addp-row${has?' has':''}${just===i?' just':''}" data-a="libAddTo" data-i="${i}" ${has?'disabled':''}><div class="lt"><b>Day ${i+1} · ${esc(d.name)}</b><span>${has?'Added':d.exercises.length+' exercise'+(d.exercises.length===1?'':'s')}</span></div><span class="addp-ic">${has?I('check',18):I('plus',18)}</span></button>`}).join('')+
    `<button class="li tap addp-row" data-a="libAddTo" data-i="new"><div class="lt"><b>New day</b><span>Day ${S.plan.length+1}</span></div><span class="addp-ic">${I('plus',18)}</span></button>`}
function libAddHTML(L){const o=!!ui.addOpen;
  return `<div class="addp${o?' open':''}"><button class="btn btn-primary btn-block tap addp-btn" data-a="libAddToggle" aria-expanded="${o}"><span class="addp-l a">${I('plus',20)} Add to plan</span><span class="addp-l c">${I('x',20)} Close</span></button>
    <div class="addp-drop" aria-hidden="${!o}"><div class="addp-in"><div class="flabel">Add to which day?</div><div class="grp flat addp-list">${libDaysHTML(L)}</div></div></div></div>`}
function mpickRes(q){
  if(!LIB) return []; const s=searchLib(q,{prefix:true,limit:24,min:.3,media:true}).res.map(x=>x.r);
  const w=(WG_RES.get(String(q).toLowerCase().trim())||[]).map(fromWger).filter(r=>!s.some(x=>x.tk.str===r.tk.str));
  return s.concat(w).slice(0,28);
}
function mlistHTML(res,q){
  if(!res.length) return `<span class="muted">No exercises match.</span>`;
  return res.map(x=>`<button class="mrow tap" data-a="mediaChoose" data-key="${esc(x.k)}">${x.imgs[0]?`<img class="xm" src="${esc(x.imgs[0])}" alt="" loading="lazy">`:'<span class="mph"></span>'}<span><b>${q?hl(x.name,q):esc(x.name)}</b><span class="sm muted">${esc(x.mus)}${x.eq?' · '+esc(x.eq):''}</span></span></button>`).join('');
}
/* keep a wger exercise you picked, so it works offline later */
function wgerKeep(key){if(!key||!key.startsWith('w:')||LIB&&LIB.by[key]&&S.wgerLib&&S.wgerLib[key.slice(2)])return;const id=key.slice(2);
  let w=null;for(const l of WG_RES.values()){w=l.find(x=>x.id===id);if(w)break} if(!w&&exSugState.extra)w=exSugState.extra.find(x=>x.id===id); if(!w)return;
  S.wgerLib=S.wgerLib||{};S.wgerLib[id]=w;libAdd(fromWger(w))}
async function openMediaFor(name){
  ui.mTab='how'; ui.mediaFor=name; ui.mediaPick=false; ui.mediaQ=''; ui.mediaLib=null; ui.mediaKey=null;
  ui.mediaState=LIB?'ready':'loading'; openSheet('media');
  try{await loadLib();ui.mediaState='ready';await ensureMatches([name])}catch(e){ui.mediaState='error'}
  if(ui.sheet==='media'&&ui.mediaFor===name){renderSheet();reelWarm(name)}
  const m=M()[mkey(name)], x=m&&m.key&&LIB&&LIB.by[m.key];
  if(x&&x.src==='w'&&!x.steps.length&&S.wgerLib&&S.wgerLib[x.k.slice(2)]){const w=S.wgerLib[x.k.slice(2)];await wgerSteps(w);const r=fromWger(w);LIB.list[LIB.list.indexOf(x)]=r;LIB.by[r.k]=r;save();if(ui.sheet==='media'&&ui.mediaFor===name)renderSheet()}
}

