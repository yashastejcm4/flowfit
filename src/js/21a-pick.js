/* ---------- picking an exercise: one list with pictures and search, used to add, to swap and to fix a saved workout ---------- */
const pickRow=(n,o)=>{const L=liftSessions(n),l=L.at(-1),sub=[o.has?'Already in this workout':'',l&&!o.has?`Last ${setTxt(n,l.w,l.r)}`:'',o.sub||''].filter(Boolean).slice(0,2).join(' · ')||pickSub(n);
  return `<div class="pk-row${o.on?' on':''}">${pickPic(n)}<button class="pk-m tap" data-a="${o.a}" data-n="${esc(n)}" aria-pressed="${!!o.on}" ${o.has?'disabled':''}><b>${esc(n)}</b><span>${esc(sub)}</span></button><i class="pk-c" aria-hidden="true">${o.on?I('check',16):o.has?'':I('plus',16)}</i></div>`};
const pickRec=n=>{if(!LIB)return null;const k=mkey(n);if(!pickRec.m||pickRec.l!==LIB.list){pickRec.l=LIB.list;pickRec.m=new Map();LIB.list.forEach(r=>{const q=mkey(r.name);const o=pickRec.m.get(q);if(!o||!o.imgs.length||r.vid&&!o.vid)pickRec.m.set(q,r)})}return pickRec.m.get(k)||null};
function pickPic(n){const m=mediaFor(n),r=pickRec(n),p=m&&m.x.imgs[0]||r&&r.imgs[0],g=gPic(groupOf(n,pickMus(n)));return `<span class="pk-p">${p?`<img class="xm" src="${esc(p)}" alt="" loading="lazy">`:g?`<img src="${g}" alt="" loading="lazy">`:I('dumbbell',20)}</span>`}
const pickMus=n=>{const r=pickRec(n),p=planEx(n);if(p)return p.muscle;if(r&&MUSCLES.includes(r.mus)&&r.mus!=='Other')return r.mus;return guessMus(n)||'Other'};
const pickSub=n=>{const r=pickRec(n);return [pickMus(n),r&&r.eq].filter(Boolean).join(' · ')};
const pickSearch=ph=>`<div class="srch">${I('search',18)}<input id="pickQ" class="field" type="search" value="${esc(ui.pickQ||'')}" placeholder="${ph}" autocomplete="off" enterkeyhint="search" aria-label="${ph}"></div>`;
function pickHits(q){const own=exerciseNames().filter(n=>n.toLowerCase().includes(q.toLowerCase())).slice(0,3),seen=new Set(own.map(mkey)),lib=LIB?searchLib(q,{prefix:true,limit:14,min:.5}).res.map(x=>x.r.name).filter(n=>!seen.has(mkey(n))):[];return [...own,...lib].slice(0,14)}
const pickNone=q=>LIB?`<button class="pk-row tap pk-own" data-a="${ui.sheet==='swap'?'swapSel':ui.sheet==='esadd'?'esAddDo':'addSel'}" data-n="${esc(q.replace(/^./,c=>c.toUpperCase()))}"><span class="pk-p">${I('dumbbell',20)}</span><span class="pk-m"><b>Use “${esc(q)}”</b><span>Not in the library. It works the same</span></span></button>`:`<p class="muted" style="margin:0">Loading exercises…</p>`;
/* ideas for what to add: today's muscles first, then small muscles this week still needs, then what you've done before */
function addIdeas(){const a=S.active,have=new Set(a.exercises.filter(e=>!e.skipped).map(e=>mkey(e.name))),out=[],used=new Set(),eq=EQUIP2[(S.profile.train||{}).where||'gym'];
  const take=(L,n)=>L.filter(x=>!have.has(mkey(x))&&!used.has(mkey(x))).slice(0,n).map(x=>{used.add(mkey(x));return x});
  const own=take(exerciseNames(),5);if(own.length)out.push(['From your plan',own]);
  if(LIB){const pop=m=>LIB.list.filter(r=>!r.hide&&r.mus===m&&r.imgs.length&&(!eq||eq.includes(r.eqc))&&!/expert|advanced/.test(r.lvl||'')).sort((x,y)=>(y.pop||0)-(x.pop||0)).map(r=>r.name);
    todayMuscles(a).slice(0,3).forEach(m=>{const L=take(pop(m),4);if(L.length)out.push([m,L])});
    if(!a.exercises.some(e=>e.muscle==='Core')){const L=take(pop('Core'),4);if(L.length)out.push(['Core',L])}}
  return out}
Object.assign(SHEETS,{
  esadd(){const q=(ui.pickQ||'').trim(),opt=n=>pickRow(n,{a:'esAddDo',has:ui.editSess.ex.some(e=>mkey(e.name)===mkey(n))});
    return sheetHead('Edit workout','Add exercise','esAddBack')+`<div class="sheet-body">${pickSearch('Search any exercise')}<div class="pk-list">${(q?pickHits(q):exerciseNames().filter(n=>!ui.editSess.ex.some(e=>mkey(e.name)===mkey(n))).slice(0,12)).map(opt).join('')||(q?pickNone(q):'')}</div></div>`}});
