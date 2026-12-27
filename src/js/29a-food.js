/* ---------- Food: today's totals, in-app camera, AI reading of the photo, quick adds ---------- */
/* S.food = {items:[{id,date,at,meal,name,g,kcal,p,c,f,src}], goals:{kcal,p,c,f}, shake:{name,g,kcal,p,c,f}} */
const FOOD_GOALS={kcal:2500,p:120,c:300,f:70};
const FOOD_SHAKE={name:'Protein shake',g:40,kcal:157,p:32,c:3,f:2};
function foodS(){if(!S.food)S.food={items:[],goals:{...FOOD_GOALS},shake:{...FOOD_SHAKE}};if(!S.food.goals)S.food.goals={...FOOD_GOALS};if(!S.food.shake)S.food.shake={...FOOD_SHAKE};return S.food}
const foodToday=()=>foodS().items.filter(x=>x.date===fdDay()); /* the day on screen */
const mealNow=()=>{const h=new Date().getHours();return h<11?'Breakfast':h<16?'Lunch':h<19?'Snack':'Dinner'};
function foodTotals(list){return list.reduce((t,x)=>({kcal:t.kcal+(+x.kcal||0),p:t.p+(+x.p||0),c:t.c+(+x.c||0),f:t.f+(+x.f||0)}),{kcal:0,p:0,c:0,f:0})}
const fnum=n=>Math.round(+n||0).toLocaleString('en-US');
function foodFix(){const F=foodS();let n=0;F.items.forEach(it=>{['p','c','f'].forEach(k=>{if(it.g&&it[k]>it.g*1.01){it[k]=Math.round(Math.max(0,(it.kcal-(k==='p'?0:it.p*4)-(k==='c'?0:it.c*4)-(k==='f'?0:it.f*9))/(k==='f'?9:4)));n++}})});if(n)save()}
function foodUi(){return ui.food||(ui.food={mode:null})}

/* ---- the camera: 1. take the photo  2. ✕ or ✓, and Tare if the plate's weight has to come off  3. it reads ----
   Everything is one row under the picture: the round button opens into the ✕ ✓ pill, and the pill turns into "Reading". */
const fdRecent=u=>(foodS().tares||[]).filter(n=>n!==u.tare).slice(0,3);
function fdCtl(u){const m=u.mode;
  if(m==='check'&&u.tareOpen)return `<div class="fd-trow"><button class="fd-tb tap" data-a="foodTareX" aria-label="No plate to take off">${I('x',18)}</button><label class="fd-tin"><span>−</span><input id="fd_tare" inputmode="numeric" data-num="int" placeholder="0" value="${u.tare||''}" enterkeyhint="done" aria-label="Weight of the empty plate, in grams"><em>g</em></label><button class="fd-tb ok tap" data-a="foodTareOk" aria-label="Take it off and read the photo">${I('check',22)}</button></div>
    ${fdRecent(u).length?`<div class="fd-trec">${fdRecent(u).map(n=>`<button class="tap" data-a="foodTareSet" data-g="${n}">${n} g</button>`).join('')}</div>`:''}`;
  if(m==='check')return `<div class="fd-shoot"><i></i><div class="fd-pill"><button class="tap" data-a="foodNo" aria-label="${u.pick?'Cancel':'Take it again'}">${I('x',24)}</button><button class="ok tap" data-a="foodOk" aria-label="Use this photo">${I('check',26)}</button></div>
    <button class="fd-side fd-tare tap" data-a="foodTare" aria-label="Take off the weight of the empty plate">${I('scale',18)}<span>Plate</span></button></div>`;
  if(m==='reading')return `<div class="fd-shoot"><i></i><div class="fd-pill busy" role="status"><i></i><span>Reading</span></div><i></i></div>`;
  return `<div class="fd-shoot"><button class="fd-side tap" data-a="foodGallery" aria-label="Pick a photo">${I('image',22)}</button><button class="fd-shutter tap" data-a="foodShoot" aria-label="Take photo"><i></i></button><i></i></div>`}
function fdCam(u){const live=u.mode==='live'||u.mode==='starting';
  return `<div class="fd-card fd-cam">${live?`<video id="foodVid" class="fd-vid${u.playing?' on':''}" playsinline muted autoplay></video><div class="fd-load" aria-live="polite"><i></i>Starting camera…</div>
      <div class="fd-guide" aria-hidden="true"><i></i><i></i><i></i><i></i></div>${flashBtn()}<button class="fd-x tap" data-a="foodClose" aria-label="Close camera">${I('x',18)}</button>`:`<img class="fd-vid" src="${u.img}" alt="Your photo">`}</div>
    <p class="fd-tip" id="fdHint">${fdTip(u)}</p>${fdCtl(u)}`}
function fdTip(u){return u.mode==='check'?(u.tareOpen?'How much does the empty plate weigh?':'Plate on the scale too? Tap Plate to leave out its weight.'):u.mode==='reading'?(u.tare?`Taking off ${u.tare} g for the plate`:'Working out what it is and how much'):camHint()}
/* back to the top once the keyboard is gone, so the picture is whole again */
const fdTop=()=>{if(scrollY>0)scrollTo({top:0,behavior:MO.on()?'smooth':'auto'})};
/* the round button opens into the pill */
function fdPop(){const p=$('.fd-pill');if(!p||!p.animate||!MO.on())return;const w=(p.offsetWidth-p.offsetHeight)/2,T={duration:300,easing:MO.ease};
  p.animate([{clipPath:`inset(0 ${w}px round 40px)`},{clipPath:'inset(0 0px round 40px)'}],T);
  p.querySelectorAll('svg').forEach((s,i)=>s.animate([{translate:`${i?-28:28}px 0`,opacity:0},{translate:'0 0',opacity:1}],T));
  const r=$('.fd-tare');if(r)r.animate([{translate:'-22px 0',opacity:0},{translate:'0 0',opacity:1}],{...T,delay:60,fill:'backwards'})}

function viewFood(){if(!viewFood.ok){viewFood.ok=1;try{foodFix()}catch(e){}}
  const F=foodS(),G=F.goals,list=foodToday(),T=foodTotals(list),u=foodUi();
  const d=parseISO(fdDay()),date=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}),td=fdIsToday(),calm=!u.mode||u.mode==='type'||u.mode==='result'||u.mode==='oops';
  const totals=fdTotals(T,G);
  let card=totals,actions='';
  if(u.mode==='live'||u.mode==='starting'||u.mode==='check'||(u.mode==='reading'&&u.img))card=fdCam(u);
  else if(u.mode==='reading')card=`<div class="fd-card fd-type fd-wait"><span>Working out ${esc(u.text||'it')}…</span></div>`;
  else if(u.mode==='oops'){
    card=`<div class="fd-card fd-oops">${u.img?`<img src="${u.img}" alt="">`:''}<p>${esc(u.note)}</p></div>`;
    const b=(a,t,k)=>`<button class="btn ${k||'btn-ghost'} btn-block tap" data-a="${a}">${t}</button>`;
    actions=`<div class="fd-act">${u.img?(u.again?b('foodSame','Try again','btn-primary')+b('foodKeep','Save the photo for later'):b(u.pick?'foodCam':'foodRetake','Take a new photo','btn-primary'))+b('foodType','Type it instead')
      :b('foodTryText','Try again','btn-primary')+b('foodHand','Add the numbers myself')+b('foodClose','Cancel')}</div>`;
  }else if(u.mode==='result'){
    const r=u.res||{},inp=(k,l,suf)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="fd_${k}" inputmode="${k==='name'?'text':'decimal'}" value="${esc(r[k]==null?'':String(r[k]))}" data-k="${k}">${suf?`<em>${suf}</em>`:''}</span></label>`;
    card=`<div class="fd-card fd-res">${u.img?`<img class="fd-thumb" src="${u.img}" alt="">`:''}
      <label class="fd-f fd-name"><span>Food</span><span class="fd-in"><input id="fd_name" value="${esc(r.name||'')}" placeholder="Rice and dal" data-k="name"></span></label>
      <div class="fd-grid"><div class="fd-wide">${inp('p','Protein','g')}</div>${inp('g','Weight','g')}${inp('kcal','Calories','')}${inp('c','Carbs','g')}${inp('f','Fat','g')}</div>
      ${u.note?`<p class="fd-note">${esc(u.note)}</p>`:''}
      <button class="fd-mine tap${u.remembered?' on':''}" data-a="foodRemember">${I(u.remembered?'check':'plus',16)}<span>${u.remembered?'Saved to My foods':'Remember this food'}</span></button></div>`;
    actions=u.editId?`<div class="fd-act"><button class="btn btn-primary btn-block tap" data-a="foodSave">Save changes</button><div class="fd-act2"><button class="btn btn-ghost btn-block tap" data-a="foodClose">Cancel</button><button class="btn btn-ghost btn-block tap fd-delb" data-a="foodDel" data-id="${u.editId}">${I('trash',16)} Delete</button></div></div>`
      :`<div class="fd-act"><button class="btn btn-primary btn-block tap" data-a="foodSave">Save</button><button class="btn btn-ghost btn-block tap" data-a="${u.img?'foodRetake':'foodClose'}">${u.img?'Retake':'Cancel'}</button></div>`;
  }else if(u.mode==='type'){
    card=`<div class="fd-card fd-type"><label class="fd-f"><span>What did you eat?</span><span class="fd-in"><input id="fd_text" placeholder="2 rotis and a bowl of dal" value="${esc(u.text||'')}" enterkeyhint="done"></span></label>
      <div id="fdLive">${fdLiveHTML(u.text)}</div></div>`;
    actions=`<div class="fd-act"><button class="btn btn-primary btn-block tap" id="fdGo" data-a="foodTypeGo" ${(u.text||'').trim()?'':'disabled'}>${fdGoLabel(u.text)}</button><button class="btn btn-ghost btn-block tap" data-a="foodClose">Cancel</button></div>`;
  }
  if(!u.mode&&noAI()) actions=`<button class="btn btn-primary btn-block tap fd-photo" data-a="foodType">${I('keyboard',20)}<span>Add food</span></button>
    <div class="fd-quick two"><button class="btn btn-ghost tap" data-a="foodShake">${I('cup',18)}<span>Shake</span></button><button class="btn btn-ghost tap" data-a="openTier">${I('coach',18)}<span>Photo with Plus</span></button></div>`;
  else if(!u.mode) actions=`<button class="btn btn-primary btn-block tap fd-photo" data-a="foodCam">${I('camera',20)}<span>Take a photo</span></button>
    <div class="fd-quick"><button class="btn btn-ghost tap" data-a="foodShake">${I('cup',18)}<span>Shake</span></button><button class="btn btn-ghost tap fd-up" data-a="foodGallery">${I('upload',18)}<span>Upload</span></button><button class="btn btn-ghost tap" data-a="foodType">${I('keyboard',18)}<span>Type it</span></button></div>`;
  const wait=fdPend().filter(p=>p.date===fdDay()).map(fdPendCard).join('');
  const cards=list.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(fdCard).join('');
  return `<header class="hello"><div class="who"><h1>Food</h1><p class="muted fd-date">${esc(date)}</p></div>${topActs(`<button class="icon-round tap" data-a="openFoodCal" aria-label="Open food calendar">${I('calendar',21)}</button>`)}</header>
    ${calm?`${fdStrip()}${td?'':`<div class="row spread fd-back"><span class="sm muted">Adding to ${esc(d.toLocaleDateString('en-GB',{weekday:'long'}))}</span><button class="link tap" data-a="foodDay" data-d="${todayISO()}">Back to today</button></div>`}`:''}
    <input type="file" id="foodFile" accept="image/*" hidden>
    <div id="fdTop">${card}${actions}</div>
    <div id="fdList">${cards||wait?`<div class="flabel">${td?'Logged today':'Logged this day'}</div><div class="fdc-list">${wait}${cards}</div>`:u.mode?'':`<p class="muted fd-empty">${td?`Nothing logged yet. ${noAI()?'Tap Add food and type what you ate':'Take a photo of your plate, or type what you ate'}.`:'Nothing logged on this day. You can still add to it.'}</p>`}</div>`;
}

/* ---- today's totals: protein left in the big ring (the number that matters), calories, carbs and fat left underneath ---- */
const FDG={R:88,SW:14,A0:135,SPAN:270};
const fdgLen=()=>2*Math.PI*FDG.R*FDG.SPAN/360;
const fdgDash=(v,g)=>{const C=2*Math.PI*FDG.R,L=fdgLen(),k=Math.min(1,g?v/g:0);return `${(k*L).toFixed(1)} ${C.toFixed(1)}`};
function fdgMid(p,g){const left=Math.round(g-p);return left>0?`<b class="fdg-n">${fnum(left)}<small>g</small></b><span>protein left</span>`:`<b class="fdg-n">Done</b><span>protein goal hit · ${fnum(p)} g</span>`}
function fdTotals(T,G){
  const C=2*Math.PI*FDG.R,L=fdgLen(),rot=`rotate(${FDG.A0} 105 105)`;
  const col=(ic,lb,v,g,u)=>{const l=Math.round(g-v),over=l<0;
    return `<div class="fdg-c"><div class="fdg-v">${over?`<b class="over">${fnum(-l)}${u}</b><em>over</em>`:`<b>${fnum(l)}${u}</b><em>left</em>`}</div>
      <div class="fdg-t${over?' over':''}"><i style="width:${Math.min(100,g?v/g*100:0).toFixed(1)}%"></i></div><div class="fdg-l">${I(ic,15)}${lb}</div></div>`};
  return `<button class="fd-card fdg tap" data-a="foodGoals" aria-label="Today: ${fnum(Math.max(0,G.p-T.p))} g protein left of ${fnum(G.p)}. ${fnum(G.kcal-T.kcal)} calories, ${fnum(G.c-T.c)} g carbs, ${fnum(G.f-T.f)} g fat left. Edit goals">
    <div class="fdg-w"><svg width="210" height="186" viewBox="0 0 210 186" aria-hidden="true">
      <circle cx="105" cy="105" r="${FDG.R}" class="fdg-bg" stroke-dasharray="${L.toFixed(1)} ${C.toFixed(1)}" transform="${rot}"/>
      <circle cx="105" cy="105" r="${FDG.R}" class="fdg-arc" stroke-dasharray="${fdgDash(T.p,G.p)}" transform="${rot}"/></svg>
      <div class="fdg-mid">${I('protein',22)}${fdgMid(T.p,G.p)}</div></div>
    <div class="fdg-cols">${col('kcal','Calories',T.kcal,G.kcal,'')}${col('carbs','Carbs',T.c,G.c,' g')}${col('fat','Fat',T.f,G.f,' g')}</div></button>`}

/* ---- one logged food: photo on the left, protein first, then calories, carbs and fat in one row ---- */
const fdTime=x=>x.at?new Date(x.at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase():'';
function fdTile(x){const t=FD_TH.get(x.id);if(t)return `<img src="${t}" alt="">`;if(x.th)fdThumbLoad(x.id);
  return I(x.src==='shake'?'cup':x.src==='photo'?'image':'food',26)}
function fdCard(x){const open=ui.fdOpen===x.id;return `<div class="fdc${open?' open':''}" data-id="${x.id}">
  <button class="fdc-h" data-a="foodOpen" data-id="${x.id}" aria-expanded="${open}" aria-label="${esc(x.name)}, ${fnum(x.p)} g protein, ${fnum(x.kcal)} kcal, ${fnum(x.c)} g carbs, ${fnum(x.f)} g fat. ${open?'Close':'Open to change it'}">
  <span class="fdc-th" data-th="${x.id}">${fdTile(x)}</span>
  <span class="fdc-bd"><span class="fdc-r1"><b>${esc(x.name)}</b></span><span class="fdc-s">${fnum(x.kcal)} kcal · ${fdTime(x)}</span></span><span class="fdc-g"><b>${fnum(x.p)}<small>g</small></b><small>protein</small></span></button>${open?fdMore(x):''}</div>`}
const _old=x=>{const open=false;return `<div><button><span><span>
   <span class="fdc-m"><span>${I('kcal',14)}${fnum(x.kcal)}<em>kcal</em></span><span>${I('carbs',14)}${fnum(x.c)}<em>g</em></span><span>${I('fat',14)}${fnum(x.f)}<em>g</em></span></span></span></button>${open?fdMore(x):''}</div>`}

/* ---- a logged food opens where it is: tap the card, change what's wrong, tap it again. Every change counts at once ----
   x.parts = the ingredients the AI saw: [{n:name, g:grams, k,p,c,f per 100 g}]. x.adj = what was typed over the sum of them. */
const FDK=['kcal','p','c','f'],fdPer=(q,k)=>+q[k==='kcal'?'k':k]||0;
const fdSum=(L,k)=>L.reduce((s,q)=>s+fdPer(q,k)*q.g/100,0);
const fdStepG=g=>g<30?5:g<150?10:20;
function fdCalc(x){if(!x.parts)return;x.g=Math.round(x.parts.reduce((s,q)=>s+q.g,0));FDK.forEach(k=>{x[k]=x.g?Math.max(0,Math.round(fdSum(x.parts,k)+((x.adj||{})[k]||0))):0})}
function fdMore(x){const L=(x.parts||[]).filter(q=>q.g>0),fx=ui.fdFix&&ui.fdFix.id===x.id?ui.fdFix:null,ai=aiOn();
  const num=(k,l)=>`<label class="fdx-n"><span>${l}</span><span class="fd-in"><input inputmode="numeric" data-num="int" data-fk="${k}" data-id="${x.id}" value="${Math.round(+x[k]||0)}"></span></label>`;
  const b=(d,ic,l,off)=>`<button class="tap" data-a="foodPart" data-id="${x.id}" data-d="${d}" aria-label="${l}" ${off?'disabled':''}>${I(ic,16)}</button>`;
  return `<div class="fdx">${L.length>1?`<p class="fdx-p">${L.map(q=>esc(q.n)).join(', ')}</p>`:''}
   <div class="fdx-r"><span>Weight${x.gs?'<small>guessed from the photo</small>':''}</span><span class="fdx-st">${b(-1,'minus','Less',!x.g)}<label><input inputmode="numeric" data-num="int" data-fp="-1" data-id="${x.id}" value="${Math.round(x.g||0)}" aria-label="Weight in grams"><em>g</em></label>${b(1,'plus','More')}</span></div>
   ${ai?'':`<div class="fdx-g">${num('p','Protein')}${num('kcal','Calories')}${num('c','Carbs')}${num('f','Fat')}</div>`}
   ${fx?`<div class="fdx-f${fx.busy?' busy':''}"><input id="fdFixIn" data-id="${x.id}" placeholder="${esc(L.length>1?`No ${String(L.at(-1).n).toLowerCase()}`:'It was brown rice')}" value="${esc(fx.t||'')}" maxlength="120" enterkeyhint="done" aria-label="What is wrong?" ${fx.busy?'disabled':''}><button class="tap" data-a="foodFixGo" data-id="${x.id}" aria-label="Fix it" ${fx.busy?'disabled':''}>${fx.busy?'<i></i>':I('check',20)}</button></div>${fx.err?`<p class="fdx-e">${esc(fx.err)}</p>`:''}`:''}
   <div class="fdx-b"><button class="tap" data-a="foodDel" data-id="${x.id}">${I('trash',15)}<span>Delete</span></button>${ai&&!fx?`<button class="tap" data-a="foodFix" data-id="${x.id}">${I('pencil',15)}<span>Something wrong?</span></button>`:''}<button class="tap fdx-ok" data-a="foodOpen" data-id="${x.id}">Done</button></div></div>`}
const fdItem=id=>foodS().items.find(y=>y.id===id);
/* the card's edge moves together with the cards under it: opening uncovers the new part, closing covers it again */
function fdFlow(change){const H=new Map(),on=MO.on()&&ui.view==='food';
  if(on)document.querySelectorAll('#fdList .fdc').forEach(e=>H.set(e.dataset.id,[e.offsetHeight,e.classList.contains('open')?e.querySelector('.fdx').cloneNode(true):null]));
  const y0=scrollY;change();if(!on)return;const T={duration:340,easing:MO.ease},dy=scrollY-y0;
  /* the page got shorter and moved: everything above the cards glides along too */
  if(Math.abs(dy)>1)document.querySelectorAll('#main .vsec>header,#fdTop,#fdList>.flabel').forEach(e=>e.animate([{translate:`0 ${dy}px`},{translate:'0 0'}],T));
  document.querySelectorAll('#fdList .fdc').forEach(e=>{const h=H.get(e.dataset.id);if(!h)return;const d=e.offsetHeight-h[0];if(Math.abs(d)<24)return;
    if(d>0){e.animate([{clipPath:`inset(0 0 ${d}px 0 round 18px)`},{clipPath:'inset(0 0 0 0 round 18px)'}],T);const m=e.querySelector('.fdx');if(m)m.animate([{opacity:0},{opacity:1}],{duration:240,delay:60,easing:'ease-out',fill:'backwards'})}
    else if(h[1]){const g=document.createElement('div');g.className='fdc-ghost';g.setAttribute('aria-hidden','true');g.inert=true;g.style.height=h[0]+'px';h[1].style.marginTop=e.offsetHeight+'px';h[1].querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));g.appendChild(h[1]);e.appendChild(g);
      h[1].animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'});g.animate([{clipPath:'inset(0 0 0 0 round 18px)'},{clipPath:`inset(0 0 ${-d}px 0 round 18px)`}],{...T,fill:'forwards'}).onfinish=()=>g.remove()}})}
/* an open card that would end under the bottom bar comes up into view, never higher than its own top */
function fdSee(id){const e=document.querySelector(`#fdList .fdc[data-id="${id}"]`),n=document.querySelector('.navbar');if(!e||!n)return;const r=e.getBoundingClientRect(),low=r.bottom-(n.getBoundingClientRect().top-14),up=Math.min(low,r.top-18);if(up>4)window.scrollBy({top:up,behavior:MO.on()?'smooth':'auto'})}
let fdWas=null;
function fdShut(){const id=ui.fdOpen,w=fdWas,x=id&&fdItem(id);ui.fdOpen=null;fdWas=null;ui.fdFix=null;
  if(x&&w&&JSON.stringify(w)!==JSON.stringify(x))toast(`${x.name} updated`,()=>{const y=fdItem(id);if(!y)return;Object.keys(y).forEach(k=>{if(!(k in w))delete y[k]});Object.assign(y,JSON.parse(JSON.stringify(w)));save();render()})}
/* the weight changes: everything in the food changes with it */
function fdSetG(x,g){g=Math.max(0,Math.min(5000,Math.round(g)));const b=ui.fdBase&&ui.fdBase.id===x.id?ui.fdBase:(ui.fdBase={id:x.id,g:x.g,v:FDK.map(k=>+x[k]||0),q:(x.parts||[]).map(q=>q.g),a:{...(x.adj||{})}});
  if(b.g>0){const r=g/b.g;FDK.forEach((k,n)=>{x[k]=Math.round(b.v[n]*r)});if(x.parts){x.parts.forEach((q,n)=>{q.g=Math.round(b.q[n]*r*10)/10});x.adj={};FDK.forEach(k=>{x.adj[k]=(b.a[k]||0)*r})}}else if(g)b.g=0;
  x.g=g;if(x.gs){delete x.gs;x.fx=1}save();render()}
/* "Something wrong?": say it in your own words, the AI corrects the food and the app does the maths again */
async function fdFixAsk(x,say){const L=x.parts&&x.parts.length?x.parts:[{n:x.name,g:x.g,k:x.g?x.kcal*100/x.g:0,p:x.g?x.p*100/x.g:0,c:x.g?x.c*100/x.g:0,f:x.g?x.f*100/x.g:0}],r=n=>Math.round(n*10)/10;
  const now={name:x.name,grams:x.g,parts:L.map(q=>({name:q.n,grams:Math.round(q.g),per100:{kcal:r(q.k),protein:r(q.p),carbs:r(q.c),fat:r(q.f)}}))};
  const prompt=`A calorie tracker logged this food:\n${JSON.stringify(now)}\nThe person says what is wrong with it: ${JSON.stringify(say)}\nCorrect it. Change only what they mention and keep the rest. If they swap one food for another, keep its grams. If they remove or add something, or say it was more or less, change the grams of that part and the total. Parts' grams must add up to "grams". Values are per 100 g as eaten.\n${FOOD_PROMPT.slice(FOOD_PROMPT.indexOf('Reply with JSON only'))}`;
  const {res}=await aiAsk('food',{max_tokens:3000,effort:'medium',messages:[{role:'user',content:[{type:'text',text:prompt}]}]}),j=await res.json();return foodParse((j.content||[]).map(b=>b.text||'').join(''),0)}

/* ---- food thumbnails: a 192 px square JPEG (~10 KB) kept on this phone in its own small database,
   never in the main app data (that has a few-MB limit) and never sent anywhere. The full photo isn't kept. ---- */
const FD_TH=new Map();let fdDb=null;
function fdIdb(){return fdDb||(fdDb=new Promise((ok,no)=>{if(!window.indexedDB)return no();const r=indexedDB.open('flowfit-food',2);
  r.onupgradeneeded=()=>{const d=r.result;['th','q'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onblocked=()=>no();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))}
function fdTx(mode,fn,s='th'){return fdIdb().then(db=>new Promise((ok,no)=>{const t=db.transaction(s,mode),st=t.objectStore(s),r=fn(st);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)}))}
function fdThumbMake(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const S0=192,c=document.createElement('canvas');c.width=c.height=S0;
  const m=Math.min(im.naturalWidth,im.naturalHeight),sx=(im.naturalWidth-m)/2,sy=(im.naturalHeight-m)/2;
  c.getContext('2d').drawImage(im,sx,sy,m,m,0,0,S0,S0);ok(c.toDataURL('image/jpeg',.72))};im.onerror=no;im.src=src})}
function fdThumbSave(it,img){fdThumbMake(img).then(t=>{FD_TH.set(it.id,t);it.th=1;save();
  const el=document.querySelector(`[data-th="${it.id}"]`);if(el)el.innerHTML=`<img src="${t}" alt="">`;return fdTx('readwrite',st=>st.put(t,it.id))}).catch(()=>{})}
const fdThLoading=new Set();
function fdThumbLoad(id){if(fdThLoading.has(id))return;fdThLoading.add(id);
  fdTx('readonly',st=>st.get(id)).then(t=>{if(!t)return;FD_TH.set(id,t);const el=document.querySelector(`[data-th="${id}"]`);if(el)el.innerHTML=`<img src="${t}" alt="">`}).catch(()=>{}).finally(()=>fdThLoading.delete(id))}
/* thumbnails whose food was deleted (and not undone) are cleared out a while after start */
setTimeout(()=>{fdTx('readonly',st=>st.getAllKeys()).then(keys=>{const live=new Set([...foodS().items,...fdPend()].map(x=>x.id)),gone=(keys||[]).filter(k=>!live.has(k));
  if(gone.length)fdTx('readwrite',st=>{gone.forEach(k=>st.delete(k))})}).catch(()=>{})},15000);

/* ---- flash: Auto (turns the phone's light on when the room is dark), On, Off. Remembered between photos.
   Only shown on phones whose camera has a light the app can switch. ---- */
const flashMode=()=>(S.settings&&S.settings.flash)||'auto';
const FLASH_L={off:'off',on:'on',auto:'automatic'},FLASH_I={off:'flashOff',on:'flash',auto:'flashAuto'};
/* off, on, automatic: three icons side by side, one tap each */
function flashBtn(){const t=ui.torch||{},m=flashMode();if(!t.ok)return '';
  return `<div class="fd-fl" id="fdFlash" role="group" aria-label="Flash" data-m="${m}"><i></i>${['off','on','auto'].map(k=>`<button class="tap" data-a="foodFlash" data-v="${k}" aria-pressed="${m===k}" aria-label="Flash ${FLASH_L[k]}">${I(FLASH_I[k],18)}</button>`).join('')}</div>`}
function camHint(){const t=ui.torch||{};return t.dark&&!t.on?(t.ok?'It’s dark here. Turn the flash on.':'It’s dark here. Turn on a light.'):'Fit the whole plate in. Keep the scale in view if you use one.'}
function camUi(){const b=$('#fdFlash'),h=$('#fdHint'),m=flashMode();if(h&&ui.food&&ui.food.mode==='live')h.textContent=camHint();
  if(b){b.dataset.m=m;b.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===m)))}else{const x=$('.fd-cam .fd-x');if(x&&(ui.torch||{}).ok)x.insertAdjacentHTML('beforebegin',flashBtn())}}
function torchSet(on){const t=ui.torch;if(!t||!t.track||!t.ok)return;t.on=!!on;t.track.applyConstraints({advanced:[{torch:!!on}]}).catch(()=>{t.on=false;camUi()});camUi()}
function torchStart(s){torchStop();const track=s.getVideoTracks()[0];if(!track)return;
  const t=ui.torch={track,ok:false,on:false,dark:false,n:0};
  /* the light's capability shows once the camera is running */
  setTimeout(()=>{if(ui.torch!==t)return;let c={};try{c=track.getCapabilities?track.getCapabilities():{}}catch(e){}t.ok=!!c.torch;if(flashMode()==='on')torchSet(true);camUi()},300);
  /* Auto: look at a tiny copy of the picture twice a second; if it stays dark, switch the light on and leave it on */
  const cv=document.createElement('canvas');cv.width=32;cv.height=24;const x=cv.getContext('2d',{willReadFrequently:true});
  t.timer=setInterval(()=>{const v=$('#foodVid');if(!v||!v.videoWidth||t.on)return;
    try{x.drawImage(v,0,0,32,24);const d=x.getImageData(0,0,32,24).data;let L=0;for(let i=0;i<d.length;i+=4)L+=.2126*d[i]+.7152*d[i+1]+.0722*d[i+2];L/=d.length/4;
      t.n=L<55?t.n+1:0;const dark=t.n>=2;if(dark!==t.dark){t.dark=dark;if(dark&&flashMode()==='auto'&&t.ok)torchSet(true);else camUi()}}catch(e){}},500)}
function torchStop(){const t=ui.torch;if(t&&t.timer)clearInterval(t.timer);ui.torch=null}
/* ---- camera inside the card (no camera app) ---- */
function camStop(){torchStop();const s=ui.camStream;ui.camStream=null;if(s)s.getTracks().forEach(t=>t.stop())}
async function camStart(from){
  const u=foodUi();u.mode='starting';u.playing=0;fdMorph(()=>render(),{from});
  try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('no camera');
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:1280}},audio:false});
    if(foodUi().mode!=='starting'||ui.view!=='food'){s.getTracks().forEach(t=>t.stop());return}
    ui.camStream=s;u.mode='live';torchStart(s);render();
    const v=$('#foodVid');if(v){v.onplaying=()=>{u.playing=1;v.classList.add('on')};v.srcObject=s;v.play().catch(()=>{})}
  }catch(e){u.mode=null;fdMorph(()=>render(),{to:'.fd-photo'});toast('Camera not available. Pick a photo instead.');setTimeout(()=>{const f=$('#foodFile');f&&f.click()},250)}
}
/* a photo as a JPEG data URL, longest side ≤ 1024 px (enough for the AI, small to send) */
function shrinkImg(src,w,h){const k=Math.min(1,1024/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
/* the photo is taken (or picked): it stays on screen until ✓ */
function foodShot(img,pick){const u=foodUi(),live=u.mode==='live',fromHome=!u.mode;camStop();u.img=img;u.pick=pick?1:0;u.tareOpen=false;u.mode='check';if(live)render();else fdMorph(()=>render(),fromHome?{from:'.fd-up'}:{});
  const c=$('.fd-cam');if(live&&c&&c.animate&&!fdReduce()){const f=document.createElement('i');f.className='fd-flash';c.appendChild(f);f.animate([{opacity:.75},{opacity:0}],{duration:320,easing:'ease-out'}).onfinish=()=>f.remove()}
  fdPop()}

/* ---- AI: photo or text → food and numbers ---- */
const FOOD_PROMPT=`You log food for a calorie tracker. Look at the photo.
1. If a kitchen scale display is visible, read the exact number on it: that is the food weight in grams (assume the scale was zeroed for any bowl or plate). If there is no scale, estimate the weight of the food you can SEE: how much of the plate it covers and how high it is piled. Compare it with things whose size you know: steel thali 28-30 cm across, dinner plate 25-27 cm, small bowl (katori) 150 ml, roti 16-18 cm and 35-40 g, idli 40 g, tablespoon 15 ml, a hand, a phone, a spoon. Judge this plate; don't just give a standard serving. Photos make big or deep portions look smaller than they are, and protein foods (chicken, egg, fish, paneer, dal, soya) are the ones most often guessed too low, so look at their size and depth with care.
2. Name the food simply (Indian dishes are common: roti, dal, rice, sabzi, paneer and so on). If several foods share the plate, name them together, e.g. "Rice and dal".
3. Break the food into the ingredients you can actually see, and estimate how many grams of the total weight each one is. Their grams must add up to the total weight.
   Water-heavy parts (onion, tomato, cucumber, carrot, chutney, curd, gravy, dal water, cooked rice) are heavy but low in calories; dry parts (puffed rice, sev, nuts, fried bits, oil, sugar) are light but dense. Weigh them honestly.
   Never use the numbers for a dry packet mix or uncooked food for a dish that has been made up with fresh vegetables, water, milk or gravy (bhel, chaat, salad, curry, pongal, upma and so on).
   Oil and ghee soak in and can't be seen. If a food is normally cooked with them (sabzi, dal tadka, paratha, fried food), count the usual home amount in that part's fat.
   If a food comes in pieces (roti, idli, egg, vada), count them and put the number in "count"; otherwise "count" is 0.
4. For each part, give typical nutrition PER 100 g of that part as it is in the dish (cooked), from standard food tables. A single plain food is one part.
Reply with JSON only:
{"name":string,"grams":number,"typical":number,"scale":boolean,"mixed":boolean,"sure":boolean,"parts":[{"name":string,"count":number,"grams":number,"per100":{"kcal":number,"protein":number,"carbs":number,"fat":number}}],"issue":""|"no_food"|"too_dark"|"blurry"|"scale_unreadable","note":string}
typical = grams of a normal home serving of this food, whatever the photo shows; scale = you read the grams from a scale display; mixed = more than one food on the plate; sure = you are confident about both the food and the weight; note = one short sentence on what you saw.
Your whole reply must be that one JSON object: start with { and end with }. No other text, no code fences.`;
const FOOD_ISSUE={no_food:'No food found in the photo. Try again with the food in the middle.',too_dark:'Too dark to read. Turn on a light and retake.',blurry:'The photo is blurry. Hold still and retake.',scale_unreadable:'Couldn’t read the scale. Make sure the display is in the photo.'};
/* ---- how heavy is it, without a scale ----
   Research (Dec 2026): one photo alone is off by about 15-35%. Two things beat it: a normal serving of that food, and best of all
   the person's own weighed plates. So the AI's look at the photo is mixed with those, and every plate weighed on a scale makes
   the next photo without one better. Mixed as ratios, so "half" and "double" pull equally. */
const fdNm=s=>String(s||'').toLowerCase().replace(/[^a-z\u0900-\u0cff]+/g,' ').trim();
function fdUsual(name){const k=fdNm(name),L=foodS().items.filter(x=>(x.sc||x.fx)&&x.g>0&&fdNm(x.name)===k).slice(-12).map(x=>x.g).sort((a,b)=>a-b);return L.length?{n:L.length,g:L[L.length>>1]}:null}
function fdWeigh(seen,typical,own){if(!(seen>0))return 0;const o=own&&own.g>0,b=o?own.g:typical>0?typical:0;if(!b)return seen;const w=o?Math.min(.7,own.n/(own.n+1.5)):.35;return Math.round(Math.exp((1-w)*Math.log(seen)+w*Math.log(b)))}
function fdOwnNote(){const c={};foodS().items.forEach(x=>{if(x.sc||x.fx)c[x.name]=(c[x.name]||0)+1});const L=Object.keys(c).sort((a,b)=>c[b]-c[a]).slice(0,20);
  return L.length?`\nMeals this person often eats: ${L.map(n=>`"${n}"`).join(', ')}. If this is the same dish as one of them, use exactly that name.`:''}
/* ---- plain foods the app knows by itself, per 100 g as eaten: [kcal, protein, carbs, fat, grams of one piece].
   Only foods whose numbers hardly change from kitchen to kitchen. Gravies, sabzis and snacks stay with the AI. Standard food-table values. */
const FD_TAB=[
 [/^(white |basmati |sona masoori )?rice$/,130,2.7,28,.3],[/^brown rice$/,123,2.7,25.6,1],[/^(roti|chapati|chapathi|phulka)s?$/,260,8.6,50,2.5,38],[/^(rice )?idl(i|y|is|ies)$/,137,4.6,28,.4,40],
 [/^(curd|dahi|yogh?urt)$/,61,3.5,4.7,3.3],[/^milk$/,62,3.2,4.8,3.3],[/^(chicken )?eggs?$/,155,12.6,1.1,10.6,50],[/^egg whites?$/,52,10.9,.7,.2,33],[/^paneer( cubes)?$/,290,18.5,4,22],
 [/^(grilled )?chicken breast$/,165,31,0,3.6],[/^(chickpeas?|chana|kabuli chana)$/,164,8.9,27.4,2.6],[/^soya? chunks?$/,115,17,11,.2],[/^(moong |mung )?(bean )?sprouts$/,30,3,6,.2],[/^potato(es)?$/,87,1.9,20,.1],[/^(white )?bread( slices?)?$/,265,9,49,3.2,28],
 [/^bananas?$/,89,1.1,22.8,.3,110],[/^apples?$/,52,.3,13.8,.2],[/^cucumbers?$/,15,.7,3.6,.1],[/^onions?$/,40,1.1,9.3,.1],[/^tomato(es)?$/,18,.9,3.9,.2],[/^carrots?$/,41,.9,9.6,.2],
 [/^(puffed rice|murmura|mandakki)$/,390,7,88,.8],[/^(roasted )?peanuts?$/,567,25.8,16,49],[/^(roasted )?almonds?$/,579,21,21.6,50,1.2],[/^(cooking |vegetable |sunflower )?oil$/,884,0,0,100],[/^ghee$/,880,0,0,99.5],[/^butter$/,717,.9,.1,81],[/^sugar$/,387,0,100,0]];
function fdTab(n){const k=fdNm(n).replace(/\b(cooked|steamed|boiled|plain|fresh|sliced|chopped|diced|grated|hard|whole|homemade)\b/g,'').replace(/ +/g,' ').trim();return FD_TAB.find(x=>x[0].test(k))||null}
/* one part of the plate, checked: known plain foods get their real numbers, and calories must agree with protein, carbs and fat.
   Without a scale, counted pieces are pulled halfway to what one piece normally weighs. */
function fdPart(q,scale){const T=fdTab(q.n),c=Math.round(+q.count||0);if(T){q.p={kcal:T[1],protein:T[2],carbs:T[3],fat:T[4]};if(!scale&&c>0&&c<=12&&T[5]&&q.g>0)q.g=Math.sqrt(q.g*c*T[5])}
  else{const v=k=>Math.max(0,+q.p[k]||0),m=4*v('protein')+4*v('carbs')+9*v('fat'),k=v('kcal');if(m>0&&!/beer|wine|whisk|rum|vodka|gin\b|liquor/i.test(q.n)&&(k<m*.75||k>m*1.25))q.p={...q.p,kcal:Math.round(m)}}return q}
/* the app does the maths: grams × per-100 g values, so the numbers always add up */
function foodParse(t,tare,pic){const txt=String(t||''),m=txt.match(/\{[\s\S]*\}/);if(!m)throw new Error('no JSON: '+txt.replace(/\s+/g,' ').slice(0,140));let j;try{j=JSON.parse(m[0])}catch(e){throw new Error('bad JSON: '+m[0].slice(0,140))}
  const said=Math.max(0,Math.round(+j.grams||0)),scale=!!j.scale;
  /* parts: each ingredient with its own grams and per-100 g values. Their grams are rescaled to the real weight,
     so a watery dish (bhel, chaat, curry) is never priced as if it were all dry mix */
  const P0=(Array.isArray(j.parts)?j.parts:[]).map(x=>({n:String((x&&x.name)||'').slice(0,40),g:Math.max(0,+(x&&x.grams)||0),count:x&&x.count,p:(x&&x.per100)||{}})).filter(x=>x.g>0),g0=P0.reduce((s,x)=>s+x.g,0),parts=P0.map(x=>fdPart(x,scale||!pic)),pg=parts.reduce((s,x)=>s+x.g,0);
  const seen=pic&&!scale&&g0>0?Math.round(said*pg/g0):said,raw=pic&&!scale?fdWeigh(seen,+j.typical||0,fdUsual(j.name)):seen;tare=Math.max(0,Math.round(+tare||0));
  /* tare only applies to a scale reading; an estimated weight is already the food alone */
  const useT=tare>0&&scale,bad=useT&&raw-tare<=0,g=useT&&!bad?raw-tare:raw;
  const mm=j.mine&&mineList().find(x=>!x.nog&&x.name.toLowerCase()===String(j.mine).toLowerCase()),useM=mm&&!j.mixed;
  const P=useM?{kcal:mm.kcal,protein:mm.p,carbs:mm.c,fat:mm.f}
    :pg>0?Object.fromEntries(['kcal','protein','carbs','fat'].map(k=>[k,parts.reduce((s,x)=>s+Math.max(0,+x.p[k]||0)*x.g,0)/pg]))
    :(j.per100||{}),per=k=>Math.max(0,+P[k]||0),tot=k=>Math.round(per(k)*g/100);
  const legacy=!j.per100&&!pg&&!useM,n=k=>Math.max(0,Math.round((+j[k]||0)*(raw?g/raw:1)));
  const res={name:String(j.name||'').slice(0,60),g,kcal:legacy?n('kcal'):tot('kcal'),p:legacy?n('protein'):tot('protein'),c:legacy?n('carbs'):tot('carbs'),f:legacy?n('fat'):tot('fat'),meal:mealNow()};
  if(pg>0&&!useM&&g>0)res.parts=parts.map(x=>({n:x.n||'Food',g:Math.round(x.g*g/pg),k:Math.max(0,+x.p.kcal||0),p:Math.max(0,+x.p.protein||0),c:Math.max(0,+x.p.carbs||0),f:Math.max(0,+x.p.fat||0)}));
  const issue=FOOD_ISSUE[j.issue]||'';
  const w=bad?`Check the plate’s weight: the scale reads ${raw} g but the plate is ${tare} g.`:useT?`Scale ${raw} g − plate ${tare} g = ${g} g.`:scale?`Scale read: ${g} g.`:'Weight estimated, check it.'+(tare?' No scale in the photo, so the plate\'s weight wasn\'t taken off.':'');
  const how=issue?issue:w+(mm?` Used your label: ${mm.name}.`:'')+(j.mixed?' Mixed plate, so the split is a guess.':'');
  return {scale,bad,seen,res,note:(how+' '+String(j.note||'')).trim().slice(0,240),sure:!issue&&!bad&&scale&&!!j.sure&&!j.mixed&&g>0&&res.kcal>0,issue:!!issue,raw,tare:useT&&!bad?tare:0,mine:mm?mm.name:''}}
/* the person's own foods (per 100 g, from their labels) */
const mineList=()=>foodS().mine||[];
function mineSave(m){const F=foodS(),L=F.mine||(F.mine=[]),i=L.findIndex(x=>x.name.toLowerCase()===m.name.toLowerCase()),o={id:i>=0?L[i].id:uid(),...m,name:m.name.slice(0,40)};if(i>=0)L[i]=o;else L.unshift(o);save();return o}
function mineNote(){const L=mineList().filter(x=>!x.nog);if(!L.length)return '';
  return `\nThe person's own foods, from their packet labels (per 100 g as bought): ${L.slice(0,25).map(x=>`"${x.name}": ${x.kcal} kcal, ${x.p} g protein, ${x.c} g carbs, ${x.f} g fat`).join('; ')}.\nIf the food (or the main ingredient) is one of these, use these numbers instead of food tables, and put its exact name in "mine" (otherwise "mine": ""). If it is cooked with water or milk, account for that in the per-100 g values.`}
async function foodAsk(img,text,tare){
  const TN=img&&tare?`\nNote: this scale was NOT zeroed. Its reading includes a plate or bowl of about ${tare} g. Still put the raw number shown on the display in "grams"; the app takes the plate off.`:'';
  const prompt=img?FOOD_PROMPT.replace('(assume the scale was zeroed for any bowl or plate)',tare?'(the raw number on the display)':'(assume the scale was zeroed for any bowl or plate)')+TN:FOOD_PROMPT.replace(/Look at the photo\.\n1\.[^\n]*\n/,'The person describes what they ate.\n1. Use the weight they give; otherwise estimate a normal portion in grams.\n')+'\nThey ate: '+text;
  const MN=mineNote()+(img?fdOwnNote():''),promptM=mineNote()?prompt.replace('Reply with JSON only:','Reply with JSON only (add "mine":string):')+MN:prompt+MN;
  const content=img?[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:img.split(',')[1]}},{type:'text',text:promptM}]:[{type:'text',text:promptM}];
  /* Haiku only. It is the one model that got clearly better with more effort (Dec 2026 study), so photos get high */
  const {res}=await aiAsk('food',{max_tokens:6000,effort:img?'high':'medium',messages:[{role:'user',content}]});const j=await res.json();
  const txt=(j.content||[]).map(b=>b.text||'').join('');if(!txt)throw new Error('empty reply'+(j.stop_reason?` (${j.stop_reason})`:''));
  return foodParse(txt,img?tare:0,!!img);
}
async function foodRead(img,text){
  const u=foodUi();
  if(!aiOn()){u.mode='result';u.res={name:text||'',meal:mealNow()};u.note=accOn()&&ACC.wish==='plus'?'AI isn’t on for your account yet. Type the numbers for now.':'Type the numbers from the packet, or your best guess.';fdMorph(()=>render(),{flip:[['.fd-cam .fd-vid','.fd-thumb']]});return}
  const tare=img?Math.round(+u.tare||0):0;
  const hold=async()=>{if(!await fdHold(img,tare,img?'':text))return false;if(foodUi()===u){ui.food={mode:null};buzz(12);fdMorph(()=>render(),{to:'.fd-photo'});fdTop();toast(img?'No internet. Photo saved, it gets read when you’re online':'No internet. Saved, it gets worked out when you’re online')}return true};
  if(!online()&&await hold())return;
  if(tare){const F=foodS();F.tares=[tare,...(F.tares||[]).filter(n=>n!==tare)].slice(0,3);save()}
  const oops=n=>{Object.assign(u,{mode:'oops',note:n,tare:u.again?tare:0});buzz([30,60,30]);fdMorph(()=>render());fdTop()};
  try{const r=await foodAsk(img,text,tare);if(foodUi()!==u)return;
    if(r.issue||!r.res.g||!r.res.kcal){ev('food-ai',`nothing read${img?' (photo)':' (typed)'} · ${r.note.slice(0,80)}`);return oops(r.issue?r.note.split(/(?<=[.!?])\s/).slice(0,2).join(' '):'Couldn’t work that one out. Try once more.')}
    const it=foodAdd({...r.res,src:img?'photo':'typed',mine:r.mine||undefined}),k0=foodTotals(foodToday()).p-it.p;if(img){if(r.scale)it.sc=1;else{it.gs=1;it.see=r.seen}save();fdThumbSave(it,img)}
    ui.food={mode:null};buzz(20);fdMorph(()=>render(),{to:'.fd-photo'});fdCount(k0,180);
    toast(tare&&!r.tare?(r.bad?`Logged. ${tare} g is more than the scale shows, so it wasn’t taken off`:`Logged. No scale seen, so the plate’s ${tare} g wasn’t taken off`):`Logged · ${it.name}${r.tare?` · −${r.tare} g plate`:''}`,()=>{if(ui.fdOpen!==it.id)act.foodOpen({id:it.id})},'Edit');
    ev('food-ai',`${it.name} ${it.g} g ${it.kcal} kcal${img?r.scale?' (photo, scale)':` (photo, no scale, saw ${r.seen} g)`:' (typed)'}${r.tare?` (scale ${r.raw} − tare ${r.tare})`:''}`)}
  catch(e){if(foodUi()!==u)return;ev('food-ai-error',String(e&&e.message||e).slice(0,120));
    if(e&&(e.code==='offline'||e.code==='network')&&await hold())return;
    u.again=!!img;oops(e&&e.code==='offline'?'No internet. Try again when you’re online.':e&&(e.code==='rate'||e.code==='nokey')?e.message:'Couldn’t read that one. Try once more.')}
}
/* change the weight → scale the numbers with it */
function foodRescale(newG){const u=foodUi(),r=u.res;if(!r||!r.g||!newG||newG===r.g)return;const k=newG/r.g;['kcal','p','c','f'].forEach(x=>{r[x]=Math.round((+r[x]||0)*k)});if(r.parts)r.parts.forEach(q=>{q.g=Math.round(q.g*k)});r.g=newG;render()}
function foodAdd(x,undoable){const it={id:uid(),date:x.date||fdDay(),at:x.at||fdWhen(),meal:x.meal||mealNow(),name:x.name||'Food',g:+x.g||0,kcal:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0,src:x.src||'manual'};if(x.mine)it.mine=x.mine;if(x.parts&&x.parts.length){it.parts=x.parts;it.adj={};FDK.forEach(k=>{it.adj[k]=Math.round((it[k]-fdSum(it.parts,k))*10)/10})}
  foodS().items.push(it);save();return it}

SHEETS.foodGoals=function(){const G=foodS().goals,sh=foodS().shake,f=(id,l,v,s)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="${id}" inputmode="decimal" value="${v}"><em>${s}</em></span></label>`;
  return sheetHead('Food','Daily goals',ui.setBack?'shakeBack':undefined)+`<div class="sheet-body"><div class="fd-grid">${f('fg_kcal','Calories',G.kcal,'kcal')}${f('fg_p','Protein',G.p,'g')}${f('fg_c','Carbs',G.c,'g')}${f('fg_f','Fat',G.f,'g')}</div>
    <button class="btn btn-primary btn-block tap" data-a="foodGoalsSave">Save</button></div>`};

Object.assign(act,{
  foodCam(){buzz(10);ui.food={mode:null};camStart('.fd-photo');fdTop()},
  foodClose(){camStop();ui.food={mode:null};fdMorph(()=>render(),{to:'.fd-photo'})},
  foodRetake(){const t=ui.food&&ui.food.tare;ui.food={mode:null,tare:t||0};camStart()},
  foodNo(){const u=foodUi();buzz(6);u.pick?act.foodClose():act.foodRetake()},
  foodOk(){const u=foodUi();if(u.mode!=='check'||!u.img)return;buzz(12);u.tareOpen=false;u.mode='reading';render();fdTop();foodRead(u.img)},
  foodTare(){const u=foodUi();u.tareOpen=true;buzz(6);render();const r=$('.fd-trow');if(r&&r.animate&&MO.on())r.animate([{clipPath:'inset(0 0 0 60% round 40px)',opacity:.3},{clipPath:'inset(0 0 0 0% round 40px)',opacity:1}],{duration:280,easing:MO.ease});const i=$('#fd_tare');i&&i.focus({preventScroll:true})},
  foodTareX(){const u=foodUi();u.tareOpen=false;u.tare=0;buzz(6);render();fdTop();fdPop()},
  foodTareSet(d){const u=foodUi();u.tare=+d.g||0;act.foodOk()},
  foodTareOk(){const u=foodUi(),i=$('#fd_tare');u.tare=Math.max(0,Math.min(5000,Math.round(parseFloat(i&&i.value)||0)));if(!u.tare){i&&i.focus();return}if(i)i.blur();act.foodOk()},
  foodFlash(d){const n=FLASH_L[d.v]?d.v:'auto';S.settings.flash=n;save();buzz(8);const t=ui.torch||{};torchSet(n==='on'||(n==='auto'&&!!t.dark));camUi()},
  foodShoot(){const v=$('#foodVid');if(!v||!v.videoWidth)return;buzz(15);foodShot(shrinkImg(v,v.videoWidth,v.videoHeight))},
  foodGallery(){const f=$('#foodFile');if(f){f.value='';f.click()}},
  foodType(){ui.food={mode:'type',text:''};fdMorph(()=>render(),{from:'.fd-quick .btn:last-child'});setTimeout(()=>{const i=$('#fd_text');i&&i.focus()},60)},
  foodTryText(){const t=foodUi().text||'';ui.food={mode:'reading',text:t,img:null};render();foodRead(null,t)},
  foodTypeGo(){const t=(($('#fd_text')||{}).value||'').trim();if(!t){toast('Type what you ate');return}const R=fdLocal(t),i=$('#fd_text');if(i)i.blur();
    if(R.full&&(R.sure||!aiOn())){fdPutLocal(R);return}
    if(!aiOn()){foodUi().text=t;foodForm(t,R);return}
    ui.food={mode:'reading',text:t,img:null};fdMorph(()=>render());foodRead(null,t)},
  foodSave(){const u=foodUi(),g=id=>(($('#'+id)||{}).value||'').trim(),n=id=>Math.max(0,Math.round(parseFloat(g(id))||0));
    const x={name:g('fd_name')||'Food',g:n('fd_g'),kcal:n('fd_kcal'),p:n('fd_p'),c:n('fd_c'),f:n('fd_f'),meal:mealNow(),src:u.img?'photo':u.text?'typed':'manual'};
    if(!x.kcal&&!x.p){toast('Add at least the calories');return}
    /* catch typos: protein, carbs or fat can't weigh more than the food itself, and the calories have to roughly add up */
    const macroK=x.p*4+x.c*4+x.f*9;
    if(x.g&&(x.p>x.g||x.c>x.g||x.f>x.g)){toast('Protein, carbs or fat is more than the food’s weight. Check the numbers.');return}
    if(x.kcal&&macroK>x.kcal*1.5+40){toast(`Those macros add up to about ${fnum(macroK)} kcal, not ${fnum(x.kcal)}. Check the numbers.`);return}
    if(u.editId){const F=foodS(),it=F.items.find(y=>y.id===u.editId);if(it){const old={...it};Object.assign(it,{name:x.name,g:x.g,kcal:x.kcal,p:x.p,c:x.c,f:x.f});save();ui.food={mode:null};buzz(12);fdMorph(()=>render());toast(`${x.name} updated`,()=>{Object.assign(it,old);save();render()})}return}
    const k0=foodTotals(foodToday()).p,it=foodAdd({...x,mine:u.mine||undefined,parts:u.res&&u.res.parts&&Math.abs(u.res.g-x.g)<2?u.res.parts:undefined});if(u.img)fdThumbSave(it,u.img);ui.food={mode:null};buzz(20);fdMorph(()=>render(),{to:'.fd-photo'});fdCount(k0,180);toast(`${x.name} saved`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()})},
  foodShake(){if(!shakeSet()){ui.shakeNew=1;ui.shakeRead=null;buzz(8);openSheet('shake');return}const s=foodS().shake,n=+s.scoops||1,k0=foodTotals(foodToday()).p,it=foodAdd({name:s.name+(n===1?'':` · ${n} scoops`),g:Math.round((s.g||0)*n),kcal:Math.round(s.kcal*n),p:Math.round(s.p*n),c:Math.round(s.c*n),f:Math.round(s.f*n),src:'shake'});buzz(15);render();fdCount(k0,0);toast(`Logged · ${it.name} · ${it.p} g protein`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()})},
  foodDel(d){const F=foodS(),x=F.items.find(y=>y.id===d.id);if(!x)return;F.items=F.items.filter(y=>y.id!==d.id);if(ui.fdOpen===d.id){ui.fdOpen=null;fdWas=null}save();if(ui.food&&ui.food.editId===d.id){ui.food={mode:null};fdMorph(()=>render())}else render();toast(`${x.name} deleted`,()=>{F.items.push(x);save();render()})},
  foodOpen(d){const x=fdItem(d.id);if(!x)return;buzz(6);const a=document.activeElement;if(a&&a.blur&&a.closest&&a.closest('.fdx'))a.blur();
    fdFlow(()=>{const was=ui.fdOpen;if(was)fdShut();ui.fdBase=null;if(was!==d.id){ui.fdOpen=d.id;fdWas=JSON.parse(JSON.stringify(x))}render()});if(ui.fdOpen)setTimeout(()=>fdSee(ui.fdOpen),30)},
  foodPart(d){const x=fdItem(d.id);if(!x)return;const g=x.g||0,s=fdStepG(+d.d<0?g-1:g);buzz(6);fdSetG(x,+d.d<0?Math.ceil(g/s-1)*s:Math.floor(g/s+1)*s)},
  foodFix(d){ui.fdFix={id:d.id};buzz(6);fdFlow(()=>render());setTimeout(()=>fdSee(d.id),40);setTimeout(()=>{const i=$('#fdFixIn');i&&i.focus()},60)},
  async foodFixGo(d){const x=fdItem(d.id),f=ui.fdFix,i=$('#fdFixIn'),t=(i&&i.value||'').trim();if(!x||!f||f.busy)return;if(!t){i&&i.focus();return}
    Object.assign(f,{t,busy:1,err:''});if(i)i.blur();render();
    try{const r=await fdFixAsk(x,t);if(!fdItem(x.id))return;if(r.issue||!r.res.g)throw new Error('no fix');const k0=foodTotals(foodToday()).p,same=Math.abs(r.res.g-x.g)<2;
      x.name=r.res.name||x.name;x.parts=r.res.parts||undefined;x.adj={};x.g=r.res.g;FDK.forEach(k=>{x[k]=r.res[k]});if(!same&&x.gs){delete x.gs;x.fx=1}ui.fdBase=null;ui.fdFix=null;save();buzz(20);fdFlow(()=>render());fdCount(k0,0);ev('food-fix',`${t.slice(0,60)} → ${x.name} ${x.g} g ${x.kcal} kcal`)}
    catch(e){if(ui.fdFix===f){f.busy=0;f.err=e&&(e.code==='rate'||e.code==='nokey')?e.message:e&&e.code==='offline'?'No internet right now.':'That didn’t work. Try other words.';render();setTimeout(()=>fdSee(x.id),40)}}},
  foodEdit(d){const x=foodS().items.find(y=>y.id===d.id);if(!x)return;ui.food={mode:'result',editId:x.id,res:{name:x.name,g:x.g,kcal:x.kcal,p:x.p,c:x.c,f:x.f,meal:x.meal},note:x.g?'Change the weight and everything else follows.':''};buzz(6);fdMorph(()=>render());scrollTo({top:0,behavior:'smooth'})},
  foodRemember(){const u=foodUi(),g=id=>(($('#'+id)||{}).value||'').trim(),n=id=>Math.max(0,parseFloat(g(id))||0),w=n('fd_g'),name=g('fd_name');
    if(!name){toast('Give the food a name first');return}if(!n('fd_kcal')&&!n('fd_p')){toast('Add the protein or calories first');return}
    /* no weight given: the numbers are for one serving, not for 100 g. Photos must not use them as a label */
    const g0=w||100,k=100/g0;mineSave({name,g:g0,...(w?{}:{nog:1}),kcal:Math.round(n('fd_kcal')*k),p:Math.round(n('fd_p')*k*10)/10,c:Math.round(n('fd_c')*k*10)/10,f:Math.round(n('fd_f')*k*10)/10});u.remembered=1;buzz(10);
    const b=$('.fd-mine');if(b){b.classList.add('on');b.innerHTML=I('check',16)+'<span>Saved to My foods</span>'}toast(`Saved. Next time just type “${name}”`)},
  foodGoals(){ui.setBack=0;openSheet('foodGoals')},
  foodGoalsSave(){const n=id=>Math.max(0,Math.round(parseFloat((($('#'+id)||{}).value||''))||0)),F=foodS();
    F.goals={kcal:n('fg_kcal')||FOOD_GOALS.kcal,p:n('fg_p'),c:n('fg_c'),f:n('fg_f')};save();if(ui.setBack){ui.setBack=0;ui.setSec='food';openSheet('settings')}else closeSheet();render();toast('Goals saved')},
});
/* gallery picks and weight edits */
document.addEventListener('change',e=>{
  const t=e.target;
  if(t&&t.id==='foodFile'&&t.files&&t.files[0]){const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>foodShot(shrinkImg(im,im.naturalWidth,im.naturalHeight),1);im.src=fr.result};fr.readAsDataURL(t.files[0])}
  if(t&&t.dataset&&t.dataset.id&&(t.dataset.fp!=null||t.dataset.fk)){const x=fdItem(t.dataset.id);if(x){if(t.dataset.fp!=null)fdSetG(x,+t.value||0);
    else{const k=t.dataset.fk;x[k]=Math.max(0,Math.round(+t.value||0));ui.fdBase=null;if(x.parts){x.adj=x.adj||{};x.adj[k]=x[k]-fdSum(x.parts,k)}save();render()}}}
  if(t&&t.id==='fd_g'){foodRescale(Math.round(parseFloat(t.value)||0))}
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const t=e.target;if(t.id==='fd_tare'){e.preventDefault();act.foodTareOk()}else if(t.id==='fdFixIn'){e.preventDefault();act.foodFixGo({id:t.dataset.id})}});
/* the camera never stays on in the background */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ui.camStream){camStop();if(ui.food&&ui.food.mode==='live'){ui.food={mode:null};render()}}});

/* ---- motion: the top area (totals, Take a photo, Shake / Type it) morphs into the camera and back ----
   from: a button in the old layout the new panel grows out of; to: a button in the new layout the old panel shrinks into;
   flip: [old selector, new selector] pairs that move into their new place. The meals list below glides. */
const FD_EASE='cubic-bezier(.22,1,.36,1)';
const fdReduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function fdMorph(change,o={}){
  const top=$('#fdTop');
  if(!top||!top.animate||fdReduce()||ui.view!=='food'){change();return}
  const D=420,r0=top.getBoundingClientRect(),l=$('#fdList'),l0=l?l.getBoundingClientRect().top:0;
  const s0=o.from&&$(o.from)?$(o.from).getBoundingClientRect():null;
  const flips=(o.flip||[]).map(([a,b])=>[$(a)&&$(a).getBoundingClientRect(),b]);
  const g=top.cloneNode(true);g.removeAttribute('id');g.classList.add('fd-ghost');g.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  g.querySelectorAll('video').forEach(v=>v.removeAttribute('autoplay'));
  Object.assign(g.style,{left:r0.left+'px',top:r0.top+'px',width:r0.width+'px',height:r0.height+'px',zIndex:s0?'0':'6'});
  document.body.appendChild(g);
  change();
  const t=$('#fdTop');if(!t){g.remove();return}
  const r1=t.getBoundingClientRect(),ins=(a,b,rad)=>`inset(${a.top-b.top}px ${b.right-a.right}px ${b.bottom-a.bottom}px ${a.left-b.left}px round ${rad}px)`;
  const s1=o.to&&$(o.to)?$(o.to).getBoundingClientRect():null;
  if(s0){   /* grow: the new panel opens out of the button, over the old content */
    t.animate([{clipPath:ins(s0,r1,16)},{clipPath:'inset(0px 0px 0px 0px round 22px)'}],{duration:D,easing:FD_EASE});
    g.animate([{opacity:1},{opacity:0}],{duration:D*.9,easing:'ease-in',fill:'forwards'});
  }else if(s1){   /* shrink: the old panel folds back into the button */
    g.animate([{clipPath:'inset(0px 0px 0px 0px round 22px)',opacity:1},{clipPath:ins(s1,r0,16),opacity:0}],{duration:D,easing:FD_EASE,fill:'forwards'});
    t.animate([{opacity:0,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:D*.75,delay:D*.2,easing:FD_EASE,fill:'backwards'});
  }else{   /* same place, new content: a quick cross-fade */
    g.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'});
  }
  flips.forEach(([a,sel])=>{const e=$(sel);if(!a||!e)return;const c=e.getBoundingClientRect();if(!c.width||!c.height)return;
    e.style.transformOrigin='0 0';e.animate([{transform:`translate(${a.left-c.left}px,${a.top-c.top}px) scale(${a.width/c.width},${a.height/c.height})`,borderRadius:'0px'},{transform:'none'}],{duration:D,easing:FD_EASE})});
  const l1=$('#fdList');if(l1){const d=l0-l1.getBoundingClientRect().top;if(Math.abs(d)>1)l1.animate([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:D,easing:FD_EASE})}
  setTimeout(()=>g.remove(),D+40);
}
/* the calorie ring and number count up to the new total */
function fdCount(from,delay){
  const arc=$('.fdg-arc');if(!arc||fdReduce())return;
  const G=foodS().goals.p||1,to=foodTotals(foodToday()).p;if(to===from)return;
  if(arc.animate)arc.animate([{strokeDasharray:fdgDash(from,G)},{strokeDasharray:fdgDash(to,G)}],{duration:700,delay,easing:FD_EASE,fill:'backwards'});
  if(to>=G)return;const t0=performance.now()+delay;
  const step=now=>{const k=Math.max(0,Math.min(1,(now-t0)/700)),e=1-Math.pow(1-k,3),m=$('.fdg-n');if(!m)return;
    m.innerHTML=`${fnum(G-(from+(to-from)*e))}<small>g</small>`;if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step)}


/* ---------- Settings › Food: goals, your protein shake (with label reading), ask-before-saving ---------- */
const SCOOPS=[.5,1,1.5,2];
function shakeSub(){const s=foodS().shake;if(!shakeSet())return 'Not set up yet';return `${s.name} · ${fnum(s.p*(s.scoops||1))} g protein`}
SHEETS.shake=function(){const nw=!shakeSet(),s=nw?{name:'',p:'',kcal:'',c:'',f:'',g:'',...(ui.shakeRead&&ui.shakeRead.v||{})}:foodS().shake,u=ui.shakeRead||{},f=(id,l,v,x)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="${id}" inputmode="decimal" value="${v}"><em>${x}</em></span></label>`;
  return sheetHead('Food',nw?'Set up your shake':'Your protein shake',ui.shakeNew?undefined:'shakeBack')+`<div class="sheet-body">
   ${nw?'<p class="muted" style="margin:0 0 12px;line-height:1.5">Do this once. After that, one tap on Shake logs it.</p>':''}
   <button class="btn btn-line btn-block tap sh-read" data-a="shakeLabel" ${u.busy?'disabled':''}>${I('camera',18)} ${u.busy?'Reading the label…':`Read it from the label${aiOn()?'':' · Plus'}`}</button>
   <p class="sm muted" style="margin:8px 2px 14px;line-height:1.5">${u.note?esc(u.note):aiOn()?'Take or pick photos of the nutrition table on your tub. You can add several photos if the label is spread out.':'Or copy the numbers for one scoop from the tub.'}</p>
   <label class="fd-f"><span>Name</span><span class="fd-in"><input id="sh_name" value="${esc(s.name)}" placeholder="Whey, soya, plant protein…" maxlength="40"></span></label>
   <div class="flabel">Per scoop</div>
   <div class="fd-grid">${f('sh_p','Protein',s.p,'g')}${f('sh_kcal','Calories',s.kcal,'kcal')}${f('sh_c','Carbs',s.c,'g')}${f('sh_f','Fat',s.f,'g')}${f('sh_g','Scoop size',s.g||'','g')}</div>
   <div class="flabel">Usual scoops</div>
   <div class="seg seg-full" role="group" aria-label="Usual scoops">${SCOOPS.map(n=>`<button class="tap" aria-pressed="${(s.scoops||1)===n}" data-a="shakeScoops" data-n="${n}">${n===.5?'½':n}</button>`).join('')}</div>
   <p class="sm muted" style="margin:10px 2px 16px">One tap on Shake logs this much.</p>
   <button class="btn btn-primary btn-block tap" data-a="shakeSave">${ui.shakeNew?'Save and log one':'Save'}</button>
   <input type="file" id="shakeFiles" accept="image/*" multiple hidden></div>`};
const LABEL_PROMPT=`These photos show the nutrition label of a protein powder (several photos may show parts of the same label). Read the values PER SERVING / PER SCOOP (not per 100 g). If only per 100 g is shown, convert using the serving size.
Reply with JSON only, starting with { and ending with }:
{"name":string,"servingG":number,"kcal":number,"protein":number,"carbs":number,"fat":number,"note":string}
name = brand and product, short. note = one short sentence, e.g. "Per 33 g scoop from the table."`;
async function shakeRead(imgs){
  if(!aiOn()){act.openTier();return}
  ui.shakeRead={busy:1};renderSheet();
  try{let txt;
    txt=await labelTxt(imgs,LABEL_PROMPT);
    const m=String(txt||'').match(/\{[\s\S]*\}/);if(!m)throw new Error('no JSON: '+String(txt||'').slice(0,100));const j=JSON.parse(m[0]),n=k=>Math.max(0,Math.round((+j[k]||0)*10)/10);
    const s=shakeSet()?foodS().shake:{};if(j.name)s.name=String(j.name).slice(0,40);s.p=n('protein');s.kcal=Math.round(n('kcal'));s.c=n('carbs');s.f=n('fat');if(j.servingG)s.g=Math.round(+j.servingG);save();
    ui.shakeRead={v:s,note:`Filled in from the label. ${String(j.note||'').slice(0,120)} Check the numbers, then Save.`};ev('shake-label',`${s.name}: ${s.p} g protein, ${s.kcal} kcal per scoop`)}
  catch(e){ui.shakeRead={note:'Couldn’t read the label. Try a closer, brighter photo of the nutrition table, or type the numbers.'};ev('shake-label-error',String(e&&e.message||e).slice(0,120))}
  renderSheet()}
Object.assign(act,{
  openShake(){ui.shakeNew=0;ui.shakeRead=null;openSheet('shake')},
  openFoodGoals(){ui.setBack=1;openSheet('foodGoals')},
  shakeBack(){ui.setSec='food';openSheet('settings')},
  shakeLabel(){if(!aiOn()){act.openTier();return}const f=$('#shakeFiles');if(f){f.value='';f.click()}},
  shakeScoops(d){const F=foodS();if(!shakeSet()){const g=id=>(($('#'+id)||{}).value||'');ui.shakeRead={...(ui.shakeRead||{}),v:{name:g('sh_name'),p:g('sh_p'),kcal:g('sh_kcal'),c:g('sh_c'),f:g('sh_f'),g:g('sh_g'),scoops:+d.n}};renderSheet();return}F.shake.scoops=+d.n;save();renderSheet()},
  shakeSave(){const v=id=>(($('#'+id)||{}).value||''),n=id=>Math.max(0,Math.round((parseFloat(v(id))||0)*10)/10),s=foodS().shake,sc=(ui.shakeRead&&ui.shakeRead.v||{}).scoops;if(!n('sh_p')&&!n('sh_kcal')){toast('Add at least the protein or calories');return}if(n('sh_g')&&(n('sh_p')>n('sh_g')||n('sh_c')>n('sh_g'))){toast('Protein or carbs is more than the scoop weight. Check the numbers.');return}
    s.name=v('sh_name').trim()||'Protein shake';s.p=n('sh_p');s.kcal=Math.round(n('sh_kcal'));s.c=n('sh_c');s.f=n('sh_f');s.g=Math.round(n('sh_g'));
    s.set=1;if(sc)s.scoops=sc;save();buzz(10);
    if(ui.shakeNew){ui.shakeNew=0;closeSheet();act.foodShake();return}
    toast('Shake saved');ui.setSec='food';openSheet('settings');render()},
});
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='shakeFiles'||!t.files||!t.files.length)return;
  const fs=[...t.files].slice(0,4);Promise.all(fs.map(f=>new Promise(ok=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>ok(shrinkImg(im,im.naturalWidth,im.naturalHeight));im.onerror=()=>ok(null);im.src=fr.result};fr.readAsDataURL(f)}))).then(a=>{a=a.filter(Boolean);if(a.length)shakeRead(a)})});

/* ---- My foods: your own packet labels, per 100 g. The AI uses these instead of food tables ---- */
const MINE_PROMPT=`These photos show the nutrition label of a food packet (several photos may show parts of the same label). Read the values PER 100 g (as sold, not prepared). If only per serving is shown, convert to per 100 g using the serving size.
Reply with JSON only, starting with { and ending with }:
{"name":string,"kcal":number,"protein":number,"carbs":number,"fat":number,"note":string}
name = short product name a person would say, e.g. "High-protein oats". note = one short sentence on what you read.`;
async function labelTxt(imgs,prompt){const content=[...imgs.map(d=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:d.split(',')[1]}})),{type:'text',text:prompt}];
  const {res}=await aiAsk('label',{max_tokens:800,messages:[{role:'user',content}]});const j=await res.json();return (j.content||[]).map(b=>b.text||'').join('')}
async function labelAsk(imgs,prompt){const txt=await labelTxt(imgs,prompt);
  const m=String(txt||'').match(/\{[\s\S]*\}/);if(!m)throw new Error('no JSON: '+String(txt||'').slice(0,100));return JSON.parse(m[0])}
const minePer=x=>`${fnum(x.p)} g protein · ${fnum(x.kcal)} kcal per ${x.nog?'serving':'100 g'}`;
SHEETS.mine=function(){const L=mineList();
  return sheetHead('Food','My foods','shakeBack')+`<div class="sheet-body">
   <p class="sm muted" style="margin:0 2px 14px;line-height:1.5">Foods you buy, with the numbers from the packet. The app uses these when you log them.</p>
   ${L.length?`<section class="grp">${L.map(x=>LINK2('mineOpen',x.id,esc(x.name),esc(minePer(x)))).join('')}</section>`:''}
   <button class="btn btn-line btn-block tap" data-a="mineOpen" style="margin-top:12px">${I('plus',18)} Add a food</button></div>`};
SHEETS.mineEdit=function(){const id=ui.mineId,x=(id&&mineList().find(y=>y.id===id))||ui.mineDraft||{},u=ui.mineRead||{},
  f=(k,l,suf)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="mf_${k}" inputmode="decimal" value="${x[k]==null?'':x[k]}"><em>${suf}</em></span></label>`;
  return sheetHead('My foods',id?x.name:'Add a food','openMine')+`<div class="sheet-body">
   <button class="btn btn-line btn-block tap" data-a="mineLabel" ${u.busy?'disabled':''}>${I('camera',18)} ${u.busy?'Reading the label…':`Read it from the label${aiOn()?'':' · Plus'}`}</button>
   <p class="sm muted" style="margin:8px 2px 14px;line-height:1.5">${u.note?esc(u.note):'Take a photo of the nutrition table on the packet. You can pick a few photos if it’s spread out.'}</p>
   <label class="fd-f"><span>Name</span><span class="fd-in"><input id="mf_name" value="${esc(x.name||'')}" placeholder="High-protein oats" maxlength="40"></span></label>
   <div class="flabel">Per ${x.nog?'serving':'100 g'}</div>
   <div class="fd-grid">${f('p','Protein','g')}${f('kcal','Calories','kcal')}${f('c','Carbs','g')}${f('f','Fat','g')}</div>
   <button class="btn btn-primary btn-block tap" data-a="mineSave" style="margin-top:16px">Save</button>
   ${id?`<button class="btn btn-ghost btn-block tap fd-delb" data-a="mineDel" style="margin-top:8px">${I('trash',16)} Delete</button>`:''}
   <input type="file" id="mineFiles" accept="image/*" multiple hidden></div>`};
async function mineRead(imgs){
  if(!aiOn()){act.openTier();return}
  ui.mineRead={busy:1};renderSheet();
  try{const j=await labelAsk(imgs,MINE_PROMPT),n=k=>Math.max(0,Math.round((+j[k]||0)*10)/10),cur=(ui.mineId&&mineList().find(y=>y.id===ui.mineId))||{};
    ui.mineDraft={name:($('#mf_name')||{}).value||String(j.name||cur.name||'').slice(0,40),kcal:Math.round(n('kcal')),p:n('protein'),c:n('carbs'),f:n('fat')};
    if(ui.mineId){const o=mineList().find(y=>y.id===ui.mineId);if(o)Object.assign(o,ui.mineDraft);save()}
    ui.mineRead={note:`Filled in from the label. ${String(j.note||'').slice(0,120)} Check the numbers, then Save.`};ev('mine-label',`${ui.mineDraft.name}: ${ui.mineDraft.p} g protein, ${ui.mineDraft.kcal} kcal per 100 g`)}
  catch(e){ui.mineRead={note:'Couldn’t read the label. Try a closer, brighter photo of the nutrition table, or type the numbers.'};ev('mine-label-error',String(e&&e.message||e).slice(0,120))}
  renderSheet()}
Object.assign(act,{
  openMine(){ui.mineRead=null;ui.mineDraft=null;openSheet('mine')},
  mineOpen(d){ui.mineId=d&&(d.d||d.id)||null;ui.mineRead=null;ui.mineDraft=null;openSheet('mineEdit')},
  mineLabel(){if(!aiOn()){act.openTier();return}const f=$('#mineFiles');if(f){f.value='';f.click()}},
  mineSave(){const v=id=>(($('#'+id)||{}).value||'').trim(),n=id=>Math.max(0,Math.round((parseFloat(v(id))||0)*10)/10),m={name:v('mf_name'),kcal:Math.round(n('mf_kcal')),p:n('mf_p'),c:n('mf_c'),f:n('mf_f')};
    if(!m.name){toast('Give it a name');return}if(!m.kcal&&!m.p){toast('Add at least the protein or calories');return}
    if(!(mineList().find(y=>y.id===ui.mineId)||{}).nog&&(m.p>100||m.c>100||m.f>100||m.p+m.c+m.f>101)){toast('Per 100 g, protein + carbs + fat can’t go over 100 g. Check the numbers.');return}
    if(ui.mineId){const L=mineList(),o=L.find(y=>y.id===ui.mineId);if(o){Object.assign(o,m);save()}}else mineSave(m);
    buzz(10);toast(`${m.name} saved`);ui.mineDraft=null;openSheet('mine');render()},
  mineDel(){const F=foodS(),o=(F.mine||[]).find(y=>y.id===ui.mineId);if(!o)return;F.mine=F.mine.filter(y=>y!==o);save();openSheet('mine');render();toast(`${o.name} deleted`,()=>{F.mine.unshift(o);save();renderSheet();render()})},
});
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='mineFiles'||!t.files||!t.files.length)return;
  const fs=[...t.files].slice(0,4);Promise.all(fs.map(f=>new Promise(ok=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>ok(shrinkImg(im,im.naturalWidth,im.naturalHeight));im.onerror=()=>ok(null);im.src=fr.result};fr.readAsDataURL(f)}))).then(a=>{a=a.filter(Boolean);if(a.length)mineRead(a)})});
