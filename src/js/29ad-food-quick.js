/* ---------- Food shortcuts: six slots under Take a photo, 3 across and 2 down. One tap logs a food, Edit (or holding one) moves and resizes them ----------
   S.food.quick = [{id,name,ic,u,b,q,st, kcal,p,c,f,g, x,y,w,h}]: the numbers are for b units, one tap logs q units (100 g → 150 g). t: a shorter name for the tile.
   x,y = its slot (0-2, 0-1), w,h = how many slots it takes. */
const FQ_MAX=6;
/* the protein shake from before shortcuts existed becomes the first one */
function fqList(){const F=foodS();if(!F.quick){F.quick=[];if(shakeSet()){const s=F.shake;F.quick.push({id:'shake',name:s.name,t:'Shake',ic:'cup',u:'scoop',b:1,q:+s.scoops||1,st:.5,kcal:+s.kcal||0,p:+s.p||0,c:+s.c||0,f:+s.f||0,g:+s.g||0})}}return F.quick}
const fqGet=id=>fqList().find(x=>x.id===id);
const fqN=(x,k)=>(+x[k]||0)*x.q/x.b;
const fqAmt=x=>/^(g|ml)$/.test(x.u)?`${Math.round(x.q)} ${x.u}`:`${fdQty(x.q)} ${x.u}${x.q>1?x.u==='glass'?'es':/^(tbsp|tsp)$/.test(x.u)?'':'s':''}`;
/* the picture that fits the name */
const FQ_IC=[['cup',/shake|whey|protein powder|plant protein|soy protein|pea protein|yeast protein|mass gainer/],['paneer',/paneer|tofu|cheese/],['curd',/curd|yog|dahi|raita|skyr/],['banana',/banana/],['milk',/milk|lassi|juice|coffee|\btea\b|chai|chaas|smoothie|drink/],['oats',/\boats?\b|muesli|cereal|granola|poha|upma/],['roti',/roti|chapat|phulka|paratha|parotta|naan|dosa|thepla/]];
const fqIcon=n=>{n=String(n||'').toLowerCase();const m=FQ_IC.find(([,re])=>re.test(n));return m?m[0]:'food'};

/* ---- the six slots ---- */
const fqCells=q=>{const o=[];for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)o.push(y*3+x);return o};
const fqIn=q=>Number.isInteger(q.x)&&Number.isInteger(q.y)&&q.w>=1&&q.h>=1&&q.x>=0&&q.y>=0&&q.x+q.w<=3&&q.y+q.h<=2;
/* foods from before slots existed, or anything that overlaps, get a place: the first one is two wide while there's room */
function fqLay(){const L=fqList(),used=new Set(),bad=[];L.forEach(f=>{if(fqIn(f)&&!fqCells(f).some(c=>used.has(c)))fqCells(f).forEach(c=>used.add(c));else bad.push(f)});if(!bad.length)return L;
  const fresh=bad.length===L.length&&L.length<FQ_MAX;bad.forEach((f,i)=>{const w=fresh&&!i?2:1;for(let k=0;k<6;k++){const q={x:k%3,y:k>2?1:0,w,h:1};if(!fqIn(q)||fqCells(q).some(c=>used.has(c)))continue;fqCells(q).forEach(c=>used.add(c));Object.assign(f,q);return}
    /* no slot left: the biggest food gives one back */
    const big=L.filter(o=>o!==f&&fqIn(o)&&o.w*o.h>1).sort((m,n)=>n.w*n.h-m.w*m.h)[0];if(big){if(big.w>1)big.w--;else big.h--;const u2=new Set(L.filter(o=>o!==f&&fqIn(o)).flatMap(fqCells));for(let k=0;k<6;k++)if(!u2.has(k)){Object.assign(f,{x:k%3,y:k>2?1:0,w:1,h:1});break}used.clear();L.filter(fqIn).forEach(o=>fqCells(o).forEach(c=>used.add(c)))}});return L}
const fqFree=()=>{const u=new Set(fqLay().flatMap(fqCells));return [0,1,2,3,4,5].filter(c=>!u.has(c))};
/* put one food exactly where it was dragged; the others stay if they can, else move the least. null = no room */
function fqPlace(L,id,q){if(!fqIn(q))return null;const rest=L.filter(f=>f.id!==id);let best=null,bc=1e9;
  const go=(i,used,at,c)=>{if(c>=bc)return;if(i===rest.length){best=at;bc=c;return}const f=rest[i];
    for(let y=0;y+f.h<=2;y++)for(let x=0;x+f.w<=3;x++){const k=fqCells({x,y,w:f.w,h:f.h});if(k.some(n=>used.has(n)))continue;const d=Math.abs(x-f.x)+Math.abs(y-f.y);go(i+1,new Set([...used,...k]),{...at,[f.id]:{x,y}},c+(d?1+d*.1:0))}};
  go(0,new Set(fqCells(q)),{},0);return best&&L.map(f=>f.id===id?{id,...q}:{id:f.id,...best[f.id],w:f.w,h:f.h})}

/* ---- on the Food tab ---- */
const fqAt=q=>`--x:${q.x};--y:${q.y};--w:${q.w};--h:${q.h}`;
const FQ_TICK='<svg class="fq-ok" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.600 4.600L19 7.500"/></svg>';
function fqGrid(){const L=fqLay(),e=ui.fqe,free=fqFree(),rows=e||L.some(f=>f.y+f.h>1)?2:1,sel=e&&L.find(f=>f.id===e.id);
  const head=`<div class="fq-hd"><span role="status" id="fqSay">${e?ui.fqNo||(sel?'Drag the corner to resize':'Tap a food to change it'):'Quick add'}</span><button class="fq-ed tap${e?' on':''}" data-a="fqEdit">${e?'Done':'Edit'}</button></div>`;
  const tile=x=>{const p=fnum(fqN(x,'p')),k=fnum(fqN(x,'kcal')),nm=esc(x.t||x.name),on=sel===x;
    return `<div class="fq-t${x.w>1?' wd':''}${x.h>1?' tl':''}${on?' on':''}${ui.fqOk===x.id?' ok':''}" id="fq_${x.id}" data-id="${x.id}" style="${fqAt(x)}"><button class="fq-b" data-a="${e?'fqSel':'quickLog'}" data-id="${x.id}" aria-label="${esc(x.name)}, ${fqAmt(x)}, ${p} g protein. ${e?'Drag to move, or drag the corner to resize':'Tap to log, hold to change'}">${I(x.ic||'food',22)}${FQ_TICK}<span class="fq-x"><b>${nm}</b><span class="s1">${p} g</span><span class="s2">${p} g protein</span><span class="s3">${p} g protein, ${k} kcal</span></span></button>${on?`<button class="fq-gr" aria-label="Resize. Drag, or use the arrow keys"><i></i></button>`:''}</div>`};
  const blank=!L.length&&!e?`<button class="fq-none tap" data-a="fqStart">Pick foods you eat often</button>`:free.filter(c=>c<rows*3).map(c=>{const q={x:c%3,y:c>2?1:0,w:1,h:1};return e?`<button class="fq-e add tap" id="fqe_${c}" style="${fqAt(q)}" data-a="quickAdd" data-c="${c}" aria-label="Add a food to this slot">${I('plus',18)}</button>`:`<i class="fq-e" id="fqe_${c}" style="${fqAt(q)}" aria-hidden="true"></i>`}).join('');
  return `${head}<div class="fq${e?' ed':''}" id="fqG" style="--r:${rows}">${blank}${L.map(tile).join('')}</div>${sel?`<div class="fq-bar"><button class="fq-nm tap" data-a="quickNums" aria-label="Change the name or numbers of ${esc(sel.name)}"><b>${esc(sel.t||sel.name)}${I('chevR',14)}</b><span>${fqAmt(sel)}, ${fnum(fqN(sel,'p'))} g protein</span></button><button class="sq tap" data-a="quickQ" data-d="-1" aria-label="Smaller amount" ${sel.q<=sel.st?'disabled':''}>${I('minus',18)}</button><button class="sq tap" data-a="quickQ" data-d="1" aria-label="Bigger amount">${I('plus',18)}</button><button class="sq tap" data-a="quickDel" aria-label="Remove">${I('trash',18)}</button></div>`:''}`}
const fdSide=(cls,a,ic,t)=>`<button class="btn btn-ghost fd-sd ${cls} tap" data-a="${a}">${I(ic,20)}<span>${t}</span></button>`;
function fdActions(){return noAI()
  ?`<div class="fd-row free"><button class="btn btn-primary tap fd-photo" data-a="foodType">${I('keyboard',20)}<span>Type what you ate</span></button>${fdSide('','openTier','camera','Photo')}</div>${fqGrid()}`
  :`<div class="fd-row">${fdSide('fd-tp','foodType','keyboard','Type it')}<button class="btn btn-primary tap fd-photo" data-a="foodCam">${I('camera',22)}<span>Take a photo</span></button>${fdSide('fd-up','foodGallery','upload','Upload')}</div>${fqGrid()}`}
const fqOpenEdit=id=>{ui.fqe={id:id||''};ui.fqId=id;ui.fqNo='';ui.fqBack=0};

/* ---- fingers: hold a food to edit; in Edit, drag it to move and drag its corner to resize ---- */
let fqT=0,fqXY=null,fqHeld=0,fqZ=null;
const fqOff=()=>{clearTimeout(fqT);fqXY=null};
const fqHold=id=>{fqOff();fqHeld=Date.now();buzz(15);fqOpenEdit(id);render()};
const fqTile=id=>document.getElementById('fq_'+id),fqSay=t=>{ui.fqNo=t;const s=$('#fqSay');if(s&&s.textContent!==(t||'Drag the corner to resize'))s.textContent=t||'Drag the corner to resize'};
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#fqG .fq-b,#fqG .fq-gr');fqOff();if(!b||e.button)return;const t=b.closest('.fq-t'),id=t.dataset.id;
  if(!ui.fqe){fqXY=[e.clientX,e.clientY];fqT=setTimeout(()=>fqHold(id),460);return}
  if(fqZ)return;const f=fqGet(id);if(!f)return;const G=$('#fqG').getBoundingClientRect(),cw=(G.width-16)/3;try{b.setPointerCapture(e.pointerId)}catch(_){}
  fqZ={id,p:e.pointerId,t,size:b.classList.contains('fq-gr'),sx:e.clientX,sy:e.clientY,cw,q:{x:f.x,y:f.y,w:f.w,h:f.h},base:fqList().map(o=>({id:o.id,x:o.x,y:o.y,w:o.w,h:o.h})),m:null}},{passive:true});
document.addEventListener('pointermove',e=>{if(fqXY&&Math.hypot(e.clientX-fqXY[0],e.clientY-fqXY[1])>10)fqOff();const z=fqZ;if(!z||e.pointerId!==z.p)return;
  const dx=e.clientX-z.sx,dy=e.clientY-z.sy;if(!z.on&&Math.hypot(dx,dy)<6)return;const SX=z.cw+8,SY=58,q=z.q,s=z.t.style;
  if(!z.on){z.on=1;if(!ui.fqe||ui.fqe.id!==z.id){ui.fqe={id:z.id};ui.fqId=z.id;document.querySelectorAll('.fq-t.on').forEach(t=>t.classList.remove('on'));z.t.classList.add('on')}z.t.classList.add('drag')}
  let t;if(z.size){const W=clamp(q.w*SX-8+dx,z.cw*.8,(3-q.x)*SX-8),H=clamp(q.h*SY-8+dy,40,(2-q.y)*SY-8);t={...q,w:clamp(Math.round((W+8)/SX),1,3-q.x),h:clamp(Math.round((H+8)/SY),1,2-q.y)};s.width=W+'px';s.height=H+'px'}
  else{const l=clamp(q.x*SX+dx,0,(3-q.w)*SX),o=clamp(q.y*SY+dy,0,(2-q.h)*SY);t={...q,x:Math.round(l/SX),y:Math.round(o/SY)};s.left=l+'px';s.top=o+'px'}
  const k=[t.x,t.y,t.w,t.h].join();if(k===z.k)return;z.k=k;const m=fqPlace(z.base,z.id,t);if(!m){fqSay('No room for that. Remove a food first');return}
  fqSay('');if(z.m)buzz(5);z.m=m;m.forEach(o=>{const el=fqTile(o.id);if(!el)return;['x','y','w','h'].forEach(k=>el.style.setProperty('--'+k,o[k]));el.classList.toggle('wd',o.w>1);el.classList.toggle('tl',o.h>1)});
  const u=new Set(m.flatMap(fqCells));document.querySelectorAll('#fqG .fq-e').forEach(b=>b.classList.toggle('off',u.has(+b.dataset.c)))},{passive:true});
const fqDrop=e=>{fqOff();const z=fqZ;if(!z||e.pointerId!==z.p)return;fqZ=null;if(!z.on)return;fqHeld=Date.now()-600;ui.fqNo='';z.t.classList.remove('drag');['left','top','width','height'].forEach(k=>z.t.style.removeProperty(k));
  if(z.m)z.m.forEach(o=>{const f=fqGet(o.id);if(f)Object.assign(f,{x:o.x,y:o.y,w:o.w,h:o.h})});save();/* one frame later, so it glides from the finger into its slot */requestAnimationFrame(()=>render())};
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,fqDrop,{passive:true}));
document.addEventListener('contextmenu',e=>{const t=e.target.closest&&e.target.closest('.fq-t[data-id]');if(!t)return;e.preventDefault();if(!ui.fqe&&Date.now()-fqHeld>900)fqHold(t.dataset.id)});
document.addEventListener('keydown',e=>{if(!e.target.classList||!e.target.classList.contains('fq-gr'))return;const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(!d)return;e.preventDefault();
  const id=e.target.closest('.fq-t').dataset.id,f=fqGet(id),m=fqPlace(fqList(),id,{x:f.x,y:f.y,w:f.w+d[0],h:f.h+d[1]});if(!m){fqSay('No room for that. Remove a food first');return}ui.fqNo='';m.forEach(o=>Object.assign(fqGet(o.id),{x:o.x,y:o.y,w:o.w,h:o.h}));save();render();const g=$('#fq_'+id+' .fq-gr');g&&g.focus()});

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
function fqPut(x){const L=fqLay(),F=fqFree(),c=F.includes(ui.fqCell)?ui.fqCell:F[0];if(L.length>=FQ_MAX){toast(`You have ${FQ_MAX} already. Remove one first.`);return}if(c==null){toast('No empty slot. Make a food smaller first.');return}
  L.push({x:c%3,y:c>2?1:0,w:1,h:1,id:'q'+uid(),name:x.name.slice(0,40),ic:fqIcon(x.name),u:x.u||'serving',b:x.b||1,q:x.q||1,st:x.st||.5,kcal:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0,g:+x.g||0});save();buzz(12);ui.fqNew=null;
  ui.fqCell=null;if(ui.fqBack)openSheet('quickList');else closeSheet();render();const t=fqTile(L[L.length-1].id);if(t&&MO.on())t.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:260,easing:MO.ease});ev('shortcut-add',x.name)}
Object.assign(act,{
  fqEdit(){buzz(6);if(ui.fqe)ui.fqe=null;else fqOpenEdit('');ui.fqNo='';render()},fqSel(d){if(Date.now()-fqHeld<900)return;buzz(4);ui.fqe={id:d.id};ui.fqId=d.id;ui.fqNo='';render()},
  fqStart(){fqOpenEdit('');render();act.quickAdd({c:0})},
  quickLog(d){if(Date.now()-fqHeld<900)return;const x=fqGet(d.id);if(!x)return;const k0=foodTotals(foodToday()).p,plain=x.q===x.b||/^(g|ml)$/.test(x.u);
    const it=foodAdd({name:x.name+(plain?'':` · ${fqAmt(x)}`),g:Math.round(fqN(x,'g')),kcal:Math.round(fqN(x,'kcal')),p:Math.round(fqN(x,'p')),c:Math.round(fqN(x,'c')),f:Math.round(fqN(x,'f')),src:x.ic==='cup'?'shake':'typed'});it.qk=x.id;save();buzz(15);ui.fqOk=x.id;clearTimeout(fqGrid.t);fqGrid.t=setTimeout(()=>{ui.fqOk='';const t=fqTile(x.id);if(t)t.classList.remove('ok')},1100);render();fdCount(k0,0);
    toast(`Logged · ${it.name} · ${it.p} g protein`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()})},
  quickAdd(d){ui.fqBack=0;ui.fqCell=d&&d.c!=null?+d.c:null;ui.fqQ='';buzz(8);openSheet('quickAdd')},quickAddFrom(){ui.fqBack=1;ui.fqCell=null;ui.fqQ='';openSheet('quickAdd')},quickAddBack(){openSheet('quickAdd')},
  quickPick(d){const x=(ui.fqRows||[])[+d.i];if(x)fqPut(x)},
  quickOwn(){const q=(ui.fqQ||'').trim();ui.fqNew={name:q.replace(/^./,c=>c.toUpperCase())};ui.fqRead=null;openSheet('quickOwn')},
  quickNums(){const x=fqGet(ui.fqId);if(!x)return;if(!ui.sheet)ui.fqBack=0;ui.fqNew={...x};ui.fqRead=null;openSheet('quickOwn')},quickOwnBack(){if(ui.fqBack)openSheet('quickEdit');else closeSheet()},
  quickOwnSave(){const x=fqForm();if(!x.name){toast('Give it a name first');return}if(!x.p&&!x.kcal){toast('Add at least the protein or calories');return}
    const k=x.p*4+x.c*4+x.f*9;if(x.kcal&&k>x.kcal*1.5+40){toast(`Those numbers add up to about ${fnum(k)} kcal, not ${fnum(x.kcal)}. Check them.`);return}
    if(x.g&&Math.max(x.p,x.c,x.f)>x.g){toast('Protein, carbs or fat is more than the food’s weight. Check the numbers.');return}
    if(!x.kcal)x.kcal=Math.round(k);
    if(x.id){const o=fqGet(x.id);if(o){if(x.name!==o.name)delete o.t;Object.assign(o,{name:x.name,ic:fqIcon(x.name)==='food'&&o.ic==='cup'?'cup':fqIcon(x.name),kcal:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0,g:+x.g||0});save()}ui.fqNew=null;if(ui.fqBack)openSheet('quickEdit');else closeSheet();render();return}
    fqPut(x)},
  quickLabel(){if(!aiOn()){act.openTier();return}ui.fqNew=fqForm();const f=$('#fqFiles');if(f){f.value='';f.click()}},
  quickEdit(d){ui.fqId=d.id;openSheet('quickEdit')},quickOpen(d){ui.fqBack=1;ui.fqId=d.d;openSheet('quickEdit')},
  quickQ(d){const x=fqGet(ui.fqId);if(!x)return;x.q=Math.max(x.st,Math.round((x.q+d.d*x.st)*100)/100);buzz(6);save();if(ui.sheet)renderSheet();render()},
  quickDone(){ui.fqBack?act.openQuick():closeSheet()},
  quickDel(){const L=fqList(),i=L.findIndex(x=>x.id===ui.fqId);if(i<0)return;const [x]=L.splice(i,1);save();buzz(10);if(ui.fqe)ui.fqe={id:''};if(ui.sheet){if(ui.fqBack)act.openQuick();else closeSheet()}render();toast(`${x.name} removed from shortcuts`,()=>{const l=fqList();if(l.length<FQ_MAX)l.splice(i,0,x);save();render();if(ui.sheet==='quickList')renderSheet()})},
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
/* leaving the Food tab ends Edit */
{const r0=render;render=function(){if(ui.fqe&&ui.view!=='food')ui.fqe=null;return r0.apply(this,arguments)}}

/* ---------- Tap the card: the whole day on one page. It grows out of the card and goes back into it ---------- */
function fdDetail(){const G=foodS().goals,L=foodToday(),T=foodTotals(L),td=fdDay()===todayISO(),left=Math.round(G.p-T.p),done=left<=0,C=2*Math.PI*50,k=clamp(G.p?T.p/G.p:0,0,1);
  const row=(n,v,g,u)=>{const l=Math.round(g-v);return `<div class="fx-r"><p><span>${n}</span><span><b>${fnum(Math.abs(l))}${u}</b> ${l<0?'over':'left'}</span></p><i><i style="width:${Math.min(100,g?v/g*100:0).toFixed(1)}%"></i></i><p class="s"><span>${fnum(v)}${u} eaten</span><span>Goal ${fnum(g)}${u}</span></p></div>`};
  const by=new Map();L.forEach(x=>{const n=String(x.name).split(' · ')[0],k=n.toLowerCase(),o=by.get(k)||{n,p:0,c:0};o.p+=+x.p||0;o.c++;by.set(k,o)});const S0=[...by.values()].filter(o=>Math.round(o.p)>0).sort((a,b)=>b.p-a.p);
  return `<div class="fx-in"><div class="fx-h"><h2>${td?'Today':esc(parseISO(fdDay()).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'}))}</h2><button class="fx-x tap" data-a="mdClose" aria-label="Close">${I('x',18)}</button></div>
   <div class="fx-p"><div><b class="l">Protein</b><strong>${fnum(done?T.p:left)}<small>${done?'g eaten':'g left'}</small></strong><span>${done?`Goal ${fnum(G.p)} g${left<0?`, ${fnum(-left)} g over`:', done'}`:`${fnum(T.p)} g eaten of ${fnum(G.p)} g`}</span></div>
    <span class="fx-c"><svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="50" class="a"/>${T.p>0?`<circle cx="56" cy="56" r="50" class="b" stroke-dasharray="${(k*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 56 56)"/>`:''}</svg><b>${done?`<svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 12.500l4.300 4.300 8.700-9.300"/></svg>`:fdgPct(T.p,G.p)}</b></span></div>
   <div class="fx-m">${row('Calories',T.kcal,G.kcal,'')}${row('Carbs',T.c,G.c,' g')}${row('Fat',T.f,G.f,' g')}</div>
   ${S0.length?`<b class="l">Where your protein came from</b><div class="fx-s">${S0.map(o=>`<p><span>${esc(o.n)}${o.c>1?`<em>x${o.c}</em>`:''}</span><b>${fnum(o.p)} g</b></p>`).join('')}</div>`:''}</div><div class="fx-b"><button class="btn btn-ghost btn-block tap" data-a="fdGoals">Change goals</button></div>`}
Object.assign(act,{
  fdOpen(d,el){if(ui.mdl&&ui.mdl.length)return;buzz(6);const c=el&&el.getBoundingClientRect?el.getBoundingClientRect():null,r=mdLayer('fx','The day in detail',fdDetail());
    const from=()=>{const b=($('.fdg')||el).getBoundingClientRect();return `inset(${Math.max(0,b.top).toFixed(0)}px ${Math.max(0,innerWidth-b.right).toFixed(0)}px ${Math.max(0,innerHeight-b.bottom).toFixed(0)}px ${Math.max(0,b.left).toFixed(0)}px round 24px)`};
    if(c&&MO.on()){r.animate([{clipPath:from()},{clipPath:'inset(0px 0px 0px 0px round 0px)'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});r.querySelector('.fx-in').animate([{opacity:0},{opacity:1}],{duration:300,delay:90,fill:'backwards'});
      r.bye=()=>r.animate([{clipPath:'inset(0px 0px 0px 0px round 0px)',opacity:1},{clipPath:from(),opacity:1,offset:.8},{clipPath:from(),opacity:0}],{duration:260,easing:'cubic-bezier(.3,.7,.2,1)',fill:'forwards'})}},
  fdGoals(){mdClose();setTimeout(()=>act.foodGoals(),290)}
});
