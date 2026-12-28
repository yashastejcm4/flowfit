/* ---------- Food shortcuts: up to six foods under Take a photo. One tap logs one, holding it changes it ----------
   S.food.quick = [{id,name,ic,u,b,q,st, kcal,p,c,f,g}]: the numbers are for b units, one tap logs q units (100 g → 150 g). t: a shorter name for the tile. */
const FQ_MAX=6;
/* the protein shake from before shortcuts existed becomes the first one */
function fqList(){const F=foodS();if(!F.quick){F.quick=[];if(shakeSet()){const s=F.shake;F.quick.push({id:'shake',name:s.name,t:'Shake',ic:'cup',u:'scoop',b:1,q:+s.scoops||1,st:.5,kcal:+s.kcal||0,p:+s.p||0,c:+s.c||0,f:+s.f||0,g:+s.g||0})}}return F.quick}
const fqGet=id=>fqList().find(x=>x.id===id);
const fqN=(x,k)=>(+x[k]||0)*x.q/x.b;
const fqAmt=x=>/^(g|ml)$/.test(x.u)?`${Math.round(x.q)} ${x.u}`:`${fdQty(x.q)} ${x.u}${x.q>1?x.u==='glass'?'es':/^(tbsp|tsp)$/.test(x.u)?'':'s':''}`;
/* the picture that fits the name */
const FQ_IC=[['cup',/shake|whey|protein powder|plant protein|soy protein|pea protein|yeast protein|mass gainer/],['paneer',/paneer|tofu|cheese/],['curd',/curd|yog|dahi|raita|skyr/],['banana',/banana/],['milk',/milk|lassi|juice|coffee|\btea\b|chai|chaas|smoothie|drink/],['oats',/\boats?\b|muesli|cereal|granola|poha|upma/],['roti',/roti|chapat|phulka|paratha|parotta|naan|dosa|thepla/]];
const fqIcon=n=>{n=String(n||'').toLowerCase();const m=FQ_IC.find(([,re])=>re.test(n));return m?m[0]:'food'};

/* ---- on the Food tab ---- */
/* always whole rows: 1 · 2 · 3 · 2+2 · 3+2 · 3+3, counting the Add place, which goes once six are there */
function fqGrid(){const L=fqList(),n=L.length+(L.length<FQ_MAX?1:0),day=foodToday();
  return `<div class="fq" data-n="${n}">${L.map(x=>{const c=day.filter(y=>y.qk===x.id).length,p=fnum(fqN(x,'p'));
    return `<button class="fq-t tap" data-a="quickLog" data-id="${x.id}" aria-label="${esc(x.name)}, ${fqAmt(x)}, ${p} g protein${c?`, logged ${c} time${c>1?'s':''}`:''}. Tap to log, hold to change">${I(x.ic||'food',24)}<span class="fq-x"><b>${esc(x.t||x.name)}</b><span>${p} g protein</span></span>${c?`<i class="fq-c">${c}</i>`:''}</button>`}).join('')}${L.length<FQ_MAX?`<button class="fq-t fq-add tap" data-a="quickAdd">${I('plus',20)}<b>${L.length?'Add':'Add a food you eat often'}</b></button>`:''}</div>`}
const fdSide=(cls,a,ic,t)=>`<button class="btn btn-ghost fd-sd ${cls} tap" data-a="${a}">${I(ic,20)}<span>${t}</span></button>`;
function fdActions(){return noAI()
  ?`<div class="fd-row free"><button class="btn btn-primary tap fd-photo" data-a="foodType">${I('keyboard',20)}<span>Type what you ate</span></button>${fdSide('','openTier','camera','Photo')}</div>${fqGrid()}`
  :`<div class="fd-row">${fdSide('fd-tp','foodType','keyboard','Type it')}<button class="btn btn-primary tap fd-photo" data-a="foodCam">${I('camera',22)}<span>Take a photo</span></button>${fdSide('fd-up','foodGallery','upload','Upload')}</div>${fqGrid()}`}
/* tiles glide to their new places when one is added or removed */
function fqFlow(change){const at=()=>new Map([...document.querySelectorAll('.fq-t')].map(e=>[e.dataset.id||'+',[e,e.getBoundingClientRect()]])),a=at();change();if(!MO.on())return;
  at().forEach(([e,r],k)=>{const o=a.get(k);if(!o){e.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:260,easing:MO.ease});return}
    const x=o[1].left-r.left,y=o[1].top-r.top;if(Math.abs(x)+Math.abs(y)>1)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:320,easing:MO.ease})})}
/* press and hold opens it; moving the finger (scrolling) cancels */
let fqT=0,fqXY=null,fqHeld=0;
const fqOff=()=>{clearTimeout(fqT);fqXY=null};
const fqHold=id=>{fqOff();fqHeld=Date.now();buzz(15);ui.fqBack=0;act.quickEdit({id})};
document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.fq-t[data-id]');fqOff();if(!t||e.button)return;fqXY=[e.clientX,e.clientY];fqT=setTimeout(()=>fqHold(t.dataset.id),460)},{passive:true});
document.addEventListener('pointermove',e=>{if(fqXY&&Math.hypot(e.clientX-fqXY[0],e.clientY-fqXY[1])>10)fqOff()},{passive:true});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,fqOff,{passive:true}));
document.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest('.fq-t[data-id]');if(!t)return;e.preventDefault();if(Date.now()-fqHeld>900&&ui.sheet!=='quickEdit')fqHold(t.dataset.id)});

/* ---- finding a food to add ---- */
function fqFrom({x,as}){const name=as.replace(/^./,c=>c.toUpperCase());if(x.u==='piece'&&(x.g<5||/paneer$|^tofu/i.test(x.n))){const q=x.g<5?30:100;return {name,u:'g',b:100,q,st:10,kcal:x.k,p:x.p,c:x.c,f:x.f,g:100}} /* cubes and nuts are weighed, not counted */
  if(x.u==='g')return {name,u:'g',b:100,q:100,st:10,kcal:x.k,p:x.p,c:x.c,f:x.f,g:100};
  const k=(x.g||100)/100;return {name,u:x.u||'serving',b:1,q:1,st:.5,kcal:x.k*k,p:x.p*k,c:x.c*k,f:x.f*k,g:x.g||0}}
const fqKey=n=>fdKey(String(n).split(' · ')[0]);
/* what you log most (last two months), then everyday foods */
function fqOften(has){const m=new Map(),from=Date.now()-60*864e5;foodS().items.forEach(x=>{if(x.qk||x.src==='shake'||!x.kcal&&!x.p||(x.at||0)<from)return;const k=fqKey(x.name);if(has.has(k))return;const o=m.get(k)||{n:0};o.n++;o.x=x;m.set(k,o)});
  return [...m.values()].sort((a,b)=>b.n-a.n||b.x.at-a.x.at).slice(0,6).map(({x})=>({name:x.name,...(x.g?{u:'g',b:x.g,q:x.g,st:10}:{u:'serving',b:1,q:1,st:.5}),kcal:x.kcal,p:x.p,c:x.c,f:x.f,g:x.g||0}))}
const FQ_EVERY=['Paneer','Curd','Milk','Whey protein','Banana','Dry oats','Roti','Peanuts'];
function fqFind(q){q=(q||'').trim();const has=new Set(fqList().map(x=>fqKey(x.name)));
  if(!q){const a=fqOften(has),seen=new Set([...has,...a.map(x=>fqKey(x.name))]);return [['You eat these often',a],['Everyday foods',FQ_EVERY.filter(n=>!seen.has(fdKey(n))).map(n=>fdFind(n,1)[0]).filter(Boolean).map(fqFrom).slice(0,a.length>3?3:6)]]}
  const out=[];if(/\d/.test(q)||fdSplit(q).length>1){const R=fdLocal(q);if(R.full)out.push({name:fdName(R),u:'serving',b:1,q:1,st:.5,kcal:R.kcal,p:R.p,c:R.c,f:R.f,g:R.g})}
  return [['',out.concat(fdFind(q,6,true).map(fqFrom))]]}
function fqListHTML(q){const G=fqFind(q);ui.fqRows=G.flatMap(g=>g[1]);let i=0;
  const h=G.filter(g=>g[1].length).map(([t,L])=>`${t?`<div class="flabel">${t}</div>`:''}<div class="fdr-l fq-l">${L.map(x=>`<button class="fdr tap" data-a="quickPick" data-i="${i++}"><span class="fq-i">${I(fqIcon(x.name),24)}</span><span class="fdr-t"><b>${esc(x.name)}</b><span>${fqAmt(x)} · ${fdNums(fqN(x,'p'),fqN(x,'kcal'))}</span></span><i aria-hidden="true">${I('plus',16)}</i></button>`).join('')}</div>`).join('');
  return h||`<p class="muted" style="margin:4px 0;line-height:1.5">“${esc(q.trim())}” isn’t in the list. Tap Make your own and add its numbers.</p>`}
document.addEventListener('input',e=>{if(e.target.id!=='fqQ')return;ui.fqQ=e.target.value;const l=$('#fqL');if(l)l.innerHTML=fqListHTML(ui.fqQ)});

const fqForm=()=>{const v=id=>(($('#'+id)||{}).value||''),n=id=>{const s=v(id).replace(',','.').trim();return s===''?'':Math.max(0,Math.round((parseFloat(s)||0)*10)/10)};return {...(ui.fqNew||{}),name:v('fq_name').trim(),p:n('fq_p'),kcal:n('fq_kcal'),c:n('fq_c'),f:n('fq_f')}};
Object.assign(SHEETS,{
  quickAdd(){return sheetHead('Food','Add a shortcut',ui.fqBack?'openQuick':undefined)+`<div class="sheet-body"><div class="srch">${I('search',18)}<input id="fqQ" class="field" type="search" value="${esc(ui.fqQ||'')}" placeholder="Search a food" autocomplete="off" enterkeyhint="search" aria-label="Search a food"></div>
    <div id="fqL">${fqListHTML(ui.fqQ||'')}</div><button class="btn btn-ghost btn-block tap" data-a="quickOwn">${I('pencil',18)} Make your own</button></div>`},
  quickOwn(){const x=ui.fqNew||{},u=ui.fqRead||{},f=(k,l,s)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="fq_${k}" inputmode="decimal" value="${x[k]==null?'':Math.round(x[k]*10)/10}" placeholder="0"><em>${s}</em></span></label>`;
    return sheetHead('Food',x.id?'Change the numbers':'Make your own',x.id?'quickOwnBack':'quickAddBack')+`<div class="sheet-body">
     <button class="btn btn-line btn-block tap" data-a="quickLabel" ${u.busy?'disabled':''}>${u.busy?aiMark(18,'think'):I('camera',18)} ${u.busy?'Reading the label':`Read the packet label${aiOn()?'':' · Plus'}`}</button>
     ${u.note?`<p class="sm muted" style="margin:8px 2px 0;line-height:1.5">${esc(u.note)}</p>`:''}
     <label class="fd-f" style="margin-top:14px"><span>Name</span><span class="fd-in"><input id="fq_name" value="${esc(x.name||'')}" placeholder="Protein bar" maxlength="40"></span></label>
     <div class="flabel">For ${x.b&&x.u?fqAmt({...x,q:x.b}):'one serving'}</div>
     <div class="fd-grid">${f('p','Protein','g')}${f('kcal','Calories','kcal')}${f('c','Carbs','g')}${f('f','Fat','g')}</div>
     <button class="btn btn-primary btn-block tap" data-a="quickOwnSave" style="margin-top:16px">${x.id?'Save':'Add shortcut'}</button>
     <input type="file" id="fqFiles" accept="image/*" multiple hidden></div>`},
  quickEdit(){const x=fqGet(ui.fqId);if(!x)return sheetHead('Food','Shortcut')+'<div class="sheet-body"></div>';
    return sheetHead('Shortcut',esc(x.name),ui.fqBack?'openQuick':undefined)+`<div class="sheet-body"><div><div class="flabel">One tap logs</div>
     <div class="fq-st"><button class="sq tap" data-a="quickQ" data-d="-1" aria-label="Less" ${x.q<=x.st?'disabled':''}>${I('minus',20)}</button><span aria-live="polite"><b>${fqAmt(x)}</b><em>${fdNums(fqN(x,'p'),fqN(x,'kcal'))}</em></span><button class="sq tap" data-a="quickQ" data-d="1" aria-label="More">${I('plus',20)}</button></div></div>
     <button class="btn btn-ghost btn-block tap" data-a="quickNums">${I('pencil',18)} Change the name or numbers</button>
     <div class="row"><button class="btn btn-ghost grow tap" data-a="quickDel">Remove</button><button class="btn btn-primary grow tap" data-a="quickDone">Done</button></div></div>`},
  quickList(){const L=fqList();return sheetHead('Food','Food shortcuts','shakeBack')+`<div class="sheet-body"><p class="sm muted" style="margin:0 2px;line-height:1.5">Up to ${FQ_MAX} foods on the Food tab. One tap logs one.</p>
     ${L.length?`<section class="grp">${L.map(x=>LINK2('quickOpen',x.id,esc(x.name),`${fqAmt(x)} · ${fdNums(fqN(x,'p'),fqN(x,'kcal'))}`)).join('')}</section>`:''}
     ${L.length<FQ_MAX?`<button class="btn btn-line btn-block tap" data-a="quickAddFrom">${I('plus',18)} Add a shortcut</button>`:''}</div>`}
});
const fqSub=()=>{const L=fqList();return L.length?`${L.length} of ${FQ_MAX} · ${L.slice(0,2).map(x=>x.name).join(', ')}`:'Foods you log with one tap'};
function fqPut(x){const L=fqList();if(L.length>=FQ_MAX){toast(`You have ${FQ_MAX} already. Hold one to remove it.`);return}
  L.push({id:'q'+uid(),name:x.name.slice(0,40),ic:fqIcon(x.name),u:x.u||'serving',b:x.b||1,q:x.q||1,st:x.st||.5,kcal:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0,g:+x.g||0});save();buzz(12);ui.fqNew=null;
  if(ui.fqBack)openSheet('quickList');else closeSheet();fqFlow(()=>render());ev('shortcut-add',x.name)}
Object.assign(act,{
  quickLog(d){if(Date.now()-fqHeld<900)return;const x=fqGet(d.id);if(!x)return;const k0=foodTotals(foodToday()).p,plain=x.q===x.b||/^(g|ml)$/.test(x.u);
    const it=foodAdd({name:x.name+(plain?'':` · ${fqAmt(x)}`),g:Math.round(fqN(x,'g')),kcal:Math.round(fqN(x,'kcal')),p:Math.round(fqN(x,'p')),c:Math.round(fqN(x,'c')),f:Math.round(fqN(x,'f')),src:x.ic==='cup'?'shake':'typed'});it.qk=x.id;save();buzz(15);render();fdCount(k0,0);
    toast(`Logged · ${it.name} · ${it.p} g protein`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()})},
  quickAdd(){ui.fqBack=0;ui.fqQ='';buzz(8);openSheet('quickAdd')},quickAddFrom(){ui.fqBack=1;ui.fqQ='';openSheet('quickAdd')},quickAddBack(){openSheet('quickAdd')},
  quickPick(d){const x=(ui.fqRows||[])[+d.i];if(x)fqPut(x)},
  quickOwn(){const q=(ui.fqQ||'').trim();ui.fqNew={name:q.replace(/^./,c=>c.toUpperCase())};ui.fqRead=null;openSheet('quickOwn')},
  quickNums(){const x=fqGet(ui.fqId);if(!x)return;ui.fqNew={...x};ui.fqRead=null;openSheet('quickOwn')},quickOwnBack(){openSheet('quickEdit')},
  quickOwnSave(){const x=fqForm();if(!x.name){toast('Give it a name first');return}if(!x.p&&!x.kcal){toast('Add at least the protein or calories');return}
    const k=x.p*4+x.c*4+x.f*9;if(x.kcal&&k>x.kcal*1.5+40){toast(`Those numbers add up to about ${fnum(k)} kcal, not ${fnum(x.kcal)}. Check them.`);return}
    if(x.g&&Math.max(x.p,x.c,x.f)>x.g){toast('Protein, carbs or fat is more than the food’s weight. Check the numbers.');return}
    if(!x.kcal)x.kcal=Math.round(k);
    if(x.id){const o=fqGet(x.id);if(o){if(x.name!==o.name)delete o.t;Object.assign(o,{name:x.name,ic:fqIcon(x.name)==='food'&&o.ic==='cup'?'cup':fqIcon(x.name),kcal:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0,g:+x.g||0});save()}ui.fqNew=null;openSheet('quickEdit');render();return}
    fqPut(x)},
  quickLabel(){if(!aiOn()){act.openTier();return}ui.fqNew=fqForm();const f=$('#fqFiles');if(f){f.value='';f.click()}},
  quickEdit(d){ui.fqId=d.id;openSheet('quickEdit')},quickOpen(d){ui.fqBack=1;ui.fqId=d.d;openSheet('quickEdit')},
  quickQ(d){const x=fqGet(ui.fqId);if(!x)return;x.q=Math.max(x.st,Math.round((x.q+d.d*x.st)*100)/100);buzz(6);save();renderSheet();render()},
  quickDone(){ui.fqBack?act.openQuick():closeSheet()},
  quickDel(){const L=fqList(),i=L.findIndex(x=>x.id===ui.fqId);if(i<0)return;const [x]=L.splice(i,1);save();buzz(10);if(ui.fqBack)act.openQuick();else closeSheet();fqFlow(()=>render());toast(`${x.name} removed from shortcuts`,()=>{const l=fqList();if(l.length<FQ_MAX)l.splice(i,0,x);save();fqFlow(()=>render());if(ui.sheet==='quickList')renderSheet()})},
  openQuick(){ui.fqBack=1;openSheet('quickList')},
});
async function fqLabel(imgs){ui.fqRead={busy:1};renderSheet();const own=ui.fqNew;
  try{const j=await labelAsk(imgs,LABEL_PROMPT),n=k=>Math.max(0,Math.round((+j[k]||0)*10)/10);if(ui.fqNew!==own)return;if(!n('protein')&&!n('kcal'))throw new Error('empty label');
    const same=own.id&&/^(g|ml)$/.test(own.u),k=same&&+j.servingG?own.b/j.servingG:1;
    ui.fqNew={...own,name:own.name||String(j.name||'').slice(0,40),p:n('protein')*k,kcal:n('kcal')*k,c:n('carbs')*k,f:n('fat')*k,g:same?own.b:Math.round(+j.servingG||0),...(own.id?{}:{u:fqIcon(own.name||j.name)==='cup'?'scoop':'serving',b:1,q:1,st:.5})};
    ui.fqRead={note:`Filled in from the label. ${String(j.note||'').slice(0,120)} Check the numbers.`};ev('shortcut-label',ui.fqNew.name)}
  catch(e){if(ui.fqNew!==own)return;ui.fqRead={note:e&&(e.code==='rate'||e.code==='nokey')?e.message:e&&e.code==='offline'?'No internet right now. Type the numbers instead.':'Couldn’t read the label. Try a closer, brighter photo of the nutrition table, or type the numbers.'};ev('shortcut-label-error',String(e&&e.message||e).slice(0,120))}
  if(ui.sheet==='quickOwn'){const b=$('#sheetRoot .sheet');if(b)b.innerHTML=SHEETS.quickOwn()}}
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='fqFiles'||!t.files||!t.files.length)return;
  Promise.all([...t.files].slice(0,4).map(f=>new Promise(ok=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>ok(shrinkImg(im,im.naturalWidth,im.naturalHeight));im.onerror=()=>ok(null);im.src=fr.result};fr.readAsDataURL(f)}))).then(a=>{a=a.filter(Boolean);if(a.length)fqLabel(a)})});
