/* ---------- Food: any day (strip and month), typing with the built-in list, recent foods, photos kept while offline ---------- */
const fdDay=()=>ui.foodDay||todayISO();
const fdIsToday=()=>fdDay()===todayISO();
/* a food added to a past day gets that day's date and the clock time it is now */
const fdWhen=()=>{if(fdIsToday())return Date.now();const d=parseISO(fdDay()),n=new Date();d.setHours(n.getHours(),n.getMinutes(),n.getSeconds());return d.getTime()};
/* protein per day, for the rings */
function fdProt(){const m={};foodS().items.forEach(x=>{m[x.date]=(m[x.date]||0)+(+x.p||0)});return m}
const fdRing=(p,g)=>`style="--p:${g>0?Math.min(100,Math.round(p/g*100)):0}"`;
function fdStrip(){const t=todayISO(),sel=fdDay(),ws=weekStart(sel),P=fdProt(),G=foodS().goals.p;
  return `<div class="week fdwk" id="fdWeek">${[0,1,2,3,4,5,6].map(k=>{const d=addDays(ws,k),dt=parseISO(d),p=P[d]||0,fut=d>t;
    return `<button class="day tap ${d===sel?'sel':''} ${d===t?'today':''} ${p?'has':''}" data-a="foodDay" data-d="${d}" ${fut?'disabled':''} aria-pressed="${d===sel}" aria-label="${fmtD(d)}${p?`, ${fnum(p)} g protein`:', nothing logged'}">${WD[dt.getDay()][0]+WD[dt.getDay()].slice(1).toLowerCase()}<b ${fdRing(p,G)}>${dt.getDate()}</b></button>`}).join('')}</div>`}
Object.assign(SHEETS,{foodcal(){const m=ui.fdMonth||fdDay().slice(0,7),[y,mo]=m.split('-').map(Number),first=new Date(y,mo-1,1),start=new Date(first);start.setDate(1-((first.getDay()+6)%7));
  const P=fdProt(),G=foodS().goals.p,t=todayISO(),D=Object.keys(P).filter(d=>d.startsWith(m)&&P[d]>0),avg=D.length?Math.round(D.reduce((a,d)=>a+P[d],0)/D.length):0;let cells='';
  for(let i=0;i<42;i++){const d=new Date(start);d.setDate(start.getDate()+i);const s=iso(d),p=P[s]||0;if(i>=35&&d.getMonth()!==mo-1&&i%7===0)break;
    cells+=`<button class="tap fdm ${p?'has':''} ${s===t?'today':''} ${s===fdDay()?'on':''} ${d.getMonth()!==mo-1?'out':''}" data-a="foodDay" data-d="${s}" ${s>t?'disabled':''} aria-label="${fmtD(s)}${p?`, ${fnum(p)} g protein`:''}"><b ${fdRing(p,G)}>${d.getDate()}</b></button>`}
  return sheetHead(D.length?`${D.length} day${D.length===1?'':'s'} logged · about ${avg} g protein a day`:'Nothing logged this month',`${MONTHS[mo-1]} ${y}`)+`<div class="sheet-body">
   <div class="row spread"><button class="sq tap" data-a="fdMonth" data-d="-1" aria-label="Previous month">${I('chevL')}</button><button class="link tap" data-a="foodDay" data-d="${t}">Today</button><button class="sq tap" data-a="fdMonth" data-d="1" aria-label="Next month" ${m>=t.slice(0,7)?'disabled':''}>${I('chevR')}</button></div>
   <div class="month fdmonth">${['M','T','W','T','F','S','S'].map(x=>`<span class="h">${x}</span>`).join('')}${cells}</div>
   <p class="sm muted" style="margin:0">The ring fills up as you get closer to your protein goal. Tap a day to see it or add to it.</p></div>`}});

/* ---- typing ---- */
const fdRow=(a,o,t,s,r)=>`<button class="fdr tap" data-a="${a}" ${o}><span class="fdr-t"><b>${esc(t)}</b><span>${s}</span></span><i aria-hidden="true">${I(r||'plus',16)}</i></button>`;
/* foods logged before, newest first, one of each; then the ones you saved yourself */
function fdRecents(){const seen=new Set(),out=[];const L=foodS().items;for(let i=L.length-1;i>=0&&out.length<6;i--){const x=L[i],k=fdKey(x.name);if(x.src==='shake'||seen.has(k)||!x.kcal&&!x.p)continue;seen.add(k);out.push(x)}
  return {items:out,mine:mineList().filter(m=>!seen.has(fdKey(m.name))).slice(0,4)}}
const fdNums=(p,k)=>`${fnum(p)} g protein · ${fnum(k)} kcal`;
function fdLiveHTML(t){t=(t||'').trim();
  if(!t){const R=fdRecents();return (R.items.length?`<div class="flabel">Eat it again</div><div class="fdr-l">${R.items.map(x=>fdRow('foodAgain',`data-id="${x.id}"`,x.name,fdNums(x.p,x.kcal))).join('')}</div>`:'')
      +(R.mine.length?`<div class="flabel">My foods</div><div class="fdr-l">${R.mine.map(m=>fdRow('foodPick',`data-n="${esc(m.name)}"`,m.name,fdNums(m.p*(m.g||100)/100,m.kcal*(m.g||100)/100))).join('')}</div>`:'')
      ||`<div class="chips mchips fdq">${['Egg','Roti','Rice','Dal','Curd','Banana','Milk','Chicken curry'].map(n=>`<button class="chip tap" data-a="foodPick" data-n="${n}">${n}</button>`).join('')}</div><p class="fd-note">Try “2 rotis and dal” or “150 g curd”. ${FOOD_LIST.length} everyday foods work without internet.</p>`}
  const R=fdLocal(t),last=fdSplit(t).at(-1)||'',b=fdBit(last),L=b.name.length>1?fdFind(b.name,6,true).filter(o=>fdKey(o.as)!==fdKey(b.name)).slice(0,4):[];
  return (R.items.length?`<div class="fdl${R.miss.length?' part':''}"><b>${esc(fdName(R))}</b><span>${fdNums(R.p,R.kcal)} · ${R.g} g</span></div>`:'')
    +(R.miss.length&&(!L.length||fdSplit(t).length>1)&&!aiOn()?`<p class="fd-note">Not in the list yet: ${esc(R.miss.join(', '))}</p>`:'')
    +(L.length?`<div class="fdr-l">${L.map(({x,as})=>fdRow('foodPick',`data-n="${esc(as)}"`,as.replace(/^./,c=>c.toUpperCase()),`${x.u==='g'?'100 g':fdAmt({u:x.u,q:1,g:x.g})+(x.u==='piece'?'':'')}${x.u==='piece'?' piece':''} · ${fdNums(x.p*x.g/100,x.k*x.g/100)}`)).join('')}</div>`:'')}
/* what the button under the box does right now */
function fdGoLabel(t){t=(t||'').trim();if(!t)return 'Add';const R=fdLocal(t);return R.full&&(R.sure||!aiOn())?'Add':aiOn()?'Work it out':'Add the numbers myself'}
let fdLiveT=0;
document.addEventListener('input',e=>{if(e.target.id!=='fd_text')return;const u=foodUi();u.text=e.target.value;clearTimeout(fdLiveT);fdLiveT=setTimeout(fdLiveDraw,50)});
function fdLiveDraw(){const l=$('#fdLive'),b=$('#fdGo'),u=foodUi();if(!l||u.mode!=='type')return;l.innerHTML=fdLiveHTML(u.text);if(b){b.textContent=fdGoLabel(u.text);b.disabled=!(u.text||'').trim()}}
/* logs it, shows the ring filling, offers undo */
function fdPut(x,msg){const k0=foodTotals(foodToday()).p,it=foodAdd(x);ui.food={mode:null};buzz(20);fdMorph(()=>render(),{to:'.fd-photo'});fdTop();fdCount(k0,180);
  toast(msg||`Added · ${it.name} · ${fnum(it.p)} g protein`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()});return it}
function fdPutLocal(R){return fdPut({name:fdName(R),g:R.g,kcal:R.kcal,p:R.p,c:R.c,f:R.f,src:'typed',parts:R.items.map(o=>({n:o.n,g:Math.round(o.g*10)/10,k:o.k,p:o.p,c:o.c,f:o.f}))})}

/* ---- no internet: the photo (or the words) waits on the phone and is read later, for the day and time it was taken ---- */
const fdPend=()=>foodS().pend||(foodS().pend=[]);
async function fdHold(img,tare,text){const p={id:uid(),date:fdDay(),at:fdWhen(),tare:tare||0};if(text)p.text=text;
  if(img){try{await fdTx('readwrite',st=>st.put(img,p.id),'q')}catch(e){return false}p.img=1;fdThumbMake(img).then(t=>{FD_TH.set(p.id,t);const el=document.querySelector(`[data-th="${p.id}"]`);if(el)el.innerHTML=`<img src="${t}" alt="">`;return fdTx('readwrite',st=>st.put(t,p.id))}).catch(()=>{})}
  fdPend().push(p);save();ev('food-held',img?'photo':'typed');return true}
function fdPendDrop(id){const F=foodS();F.pend=fdPend().filter(p=>p.id!==id);save();fdTx('readwrite',st=>st.delete(id),'q').catch(()=>{})}
let fdPendBusy=null;
async function fdPendRun(id){if(fdPendBusy||!online()||!aiOn())return;const L=fdPend().filter(p=>id?p.id===id:!p.err);let n=0,last=null;
  for(const p of L){if(!fdPend().includes(p))continue;fdPendBusy=p.id;delete p.err;if(ui.view==='food')render();
    try{const img=p.img?await fdTx('readonly',st=>st.get(p.id),'q'):null;if(p.img&&!img){p.err='The photo is gone. Type it instead';continue}
      const r=await foodAsk(img,p.text||'',p.tare);if(!fdPend().includes(p))continue;
      if(r.issue||!r.res.g||!r.res.kcal){p.err=r.issue?r.note.split(/(?<=[.!?])\s/)[0]:'Couldn’t work this one out';continue}
      const it=foodAdd({...r.res,src:img?'photo':'typed',mine:r.mine||undefined,date:p.date,at:p.at});if(img){if(r.scale)it.sc=1;else{it.gs=1;it.see=r.seen}fdThumbSave(it,img)}fdPendDrop(p.id);n++;last=it}
    catch(e){if(['offline','network','timeout','server'].includes(e&&e.code))break;p.err=e&&e.code==='rate'?e.message:'Couldn’t read this one'}
    finally{fdPendBusy=null}}
  save();if(n||L.length)render();if(n)toast(n===1?`Read your saved ${last.src==='photo'?'photo':'note'} · ${last.name}`:`Read ${n} saved photos`)}
function fdPendCard(p){const busy=fdPendBusy===p.id,t=FD_TH.get(p.id);if(!t&&p.img)fdThumbLoad(p.id);
  return `<div class="fdc fdc-w" data-id="${p.id}"><div class="fdc-h"><span class="fdc-th" data-th="${p.id}">${t?`<img src="${t}" alt="">`:I(p.img?'image':'food',26)}</span>
   <span class="fdc-bd"><span class="fdc-r1"><b>${esc(p.text||'Food photo')}</b><time>${fdTime(p)}</time></span>
    <span class="fdw-s">${busy?'<i class="fdw-sp"></i>Reading it now':p.err?esc(p.err):online()?'Saved. Waiting to be read':'Saved. It gets read when you’re online'}</span>
    <span class="fdw-b">${busy?'':`${p.err||online()?`<button class="tap" data-a="pendTry" data-id="${p.id}">${p.err?'Try again':'Read it now'}</button>`:''}${p.err?`<button class="tap" data-a="pendType" data-id="${p.id}">Type it</button>`:''}<button class="tap" data-a="pendDel" data-id="${p.id}">Delete</button>`}</span></span></div></div>`}
addEventListener('online',()=>setTimeout(()=>fdPendRun(),1800));setTimeout(()=>fdPendRun(),5000);

/* a shake you've set up yourself (or have been logging already) */
const shakeSet=()=>{const F=foodS(),s=F.shake;return !!(s.set||s.scoops||s.name!==FOOD_SHAKE.name||s.p!==FOOD_SHAKE.p||s.kcal!==FOOD_SHAKE.kcal||F.items.some(x=>x.src==='shake'))};
const protToday=()=>Math.round(foodS().items.filter(x=>x.date===todayISO()).reduce((t,x)=>t+(+x.p||0),0));

Object.assign(act,{
  foodDay(d){if(d.d>todayISO())return;buzz(6);ui.foodDay=d.d===todayISO()?null:d.d;ui.fdOpen=null;fdWas=null;ui.fdFix=null;if(ui.sheet==='foodcal')closeSheet();if(ui.camStream)camStop();if(ui.food&&ui.food.mode!=='result')ui.food={mode:null};render()},
  openFoodCal(){ui.fdMonth=fdDay().slice(0,7);buzz(6);openSheet('foodcal')},
  fdMonth(d){const [y,m]=ui.fdMonth.split('-').map(Number);ui.fdMonth=iso(new Date(y,m-1+(+d.d),1)).slice(0,7);renderSheet()},
  /* a food from the list goes into the sentence, keeping the number already typed */
  foodPick(d){const u=foodUi(),i=$('#fd_text'),t=(u.text||'').trim();buzz(6);
    if(!t){const R=fdLocal(d.n);if(R.full){fdPutLocal(R);return}}
    const P=fdSplit(t),b=fdBit(P.at(-1)||''),pre=t.slice(0,t.lastIndexOf(P.at(-1)||''));u.text=pre+(b.g?`${b.g} g `:b.q!=null?`${fdQty(b.q)} ${b.u?b.u+' ':''}`:'')+d.n.toLowerCase();
    if(i){i.value=u.text;i.focus()}fdLiveDraw()},
  foodAgain(d){const x=fdItem(d.id);if(!x)return;const y=JSON.parse(JSON.stringify(x)),it=fdPut({name:y.name,g:y.g,kcal:y.kcal,p:y.p,c:y.c,f:y.f,parts:y.parts,mine:y.mine,src:y.src});
    if(x.th){it.th=1;const t=FD_TH.get(x.id);if(t)FD_TH.set(it.id,t);fdTx('readonly',st=>st.get(x.id)).then(v=>{if(!v)return;FD_TH.set(it.id,v);const el=document.querySelector(`[data-th="${it.id}"]`);if(el)el.innerHTML=`<img src="${v}" alt="">`;return fdTx('readwrite',st=>st.put(v,it.id))}).catch(()=>{});save();render()}},
  foodHand(){const u=foodUi(),R=fdLocal(u.text||'');foodForm(u.text||'',R)},
  foodSame(){const u=foodUi();if(u.img){u.mode='reading';render();foodRead(u.img)}},
  foodKeep(){const u=foodUi();if(!u.img)return;fdHold(u.img,u.tare).then(ok=>{ui.food={mode:null};fdMorph(()=>render(),{to:'.fd-photo'});toast(ok?'Photo saved. It gets read later':'Couldn’t save the photo')})},
  pendTry(d){if(!online()){toast('Still no internet');return}buzz(8);fdPendRun(d.id)},
  pendType(d){const p=fdPend().find(x=>x.id===d.id);if(!p)return;ui.foodDay=p.date===todayISO()?null:p.date;fdPendDrop(p.id);act.foodType()},
  pendDel(d){const p=fdPend().find(x=>x.id===d.id);if(!p)return;fdPendDrop(p.id);buzz(8);render();toast('Deleted')},
});
/* the form where you fill in the numbers yourself, started with whatever the list already knew */
function foodForm(t,R){const u=foodUi();u.mode='result';u.img=null;u.res=R&&R.items.length?{name:t.replace(/^./,c=>c.toUpperCase()),g:R.g,kcal:R.kcal,p:Math.round(R.p),c:R.c,f:R.f}:{name:t.replace(/^./,c=>c.toUpperCase())};
  u.note=R&&R.items.length&&R.miss.length?`${fdName(R)} is counted. Add the numbers for ${R.miss.join(', ')} on top.`:'Type the numbers from the packet, or your best guess. Protein and calories are enough.';fdMorph(()=>render());fdTop()}
/* swipe the strip to another week */
{let x0=null;document.addEventListener('touchstart',e=>{x0=e.target.closest&&e.target.closest('#fdWeek')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)<50)return;const d=addDays(fdDay(),dx<0?7:-7),t=todayISO();if(dx<0&&fdIsToday())return;act.foodDay({d:d>t?t:d})},{passive:true})}
