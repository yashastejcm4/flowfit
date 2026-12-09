/* ---------- Food: today's totals, in-app camera, AI reading of the photo, quick adds ---------- */
/* S.food = {items:[{id,date,at,meal,name,g,kcal,p,c,f,src}], goals:{kcal,p,c,f}, shake:{name,g,kcal,p,c,f}} */
const FOOD_GOALS={kcal:2500,p:120,c:300,f:70};
const FOOD_SHAKE={name:'Protein shake',g:40,kcal:157,p:32,c:3,f:2};
const VISION_MODEL='meta-llama/llama-4-scout-17b-16e-instruct';   /* Groq's vision model; change here if Groq renames it */
function foodS(){if(!S.food)S.food={items:[],goals:{...FOOD_GOALS},shake:{...FOOD_SHAKE}};if(!S.food.goals)S.food.goals={...FOOD_GOALS};if(!S.food.shake)S.food.shake={...FOOD_SHAKE};return S.food}
const foodToday=()=>foodS().items.filter(x=>x.date===todayISO());
const mealNow=()=>{const h=new Date().getHours();return h<11?'Breakfast':h<16?'Lunch':h<19?'Snack':'Dinner'};
function foodTotals(list){return list.reduce((t,x)=>({kcal:t.kcal+(+x.kcal||0),p:t.p+(+x.p||0),c:t.c+(+x.c||0),f:t.f+(+x.f||0)}),{kcal:0,p:0,c:0,f:0})}
const fnum=n=>Math.round(+n||0).toLocaleString('en-US');
function foodUi(){return ui.food||(ui.food={mode:null})}

function viewFood(){
  const F=foodS(),G=F.goals,list=foodToday(),T=foodTotals(list),u=foodUi();
  const d=new Date(),date=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
  const bar=(l,v,g)=>`<div class="fd-bar"><div class="fd-bl"><span>${l}</span><span class="muted">${fnum(v)} / ${fnum(g)} g</span></div><div class="fd-track"><i style="width:${Math.min(100,g?v/g*100:0).toFixed(1)}%"></i></div></div>`;
  const R=34,Cc=2*Math.PI*R,pct=Math.min(1,G.kcal?T.kcal/G.kcal:0);
  const totals=`<button class="fd-card fd-tot tap" data-a="foodGoals" aria-label="Today: ${fnum(T.kcal)} of ${fnum(G.kcal)} calories. Edit goals">
    <svg class="fd-ring" viewBox="0 0 84 84" width="84" height="84" aria-hidden="true"><circle cx="42" cy="42" r="${R}" class="fd-ring-bg"/><circle cx="42" cy="42" r="${R}" class="fd-ring-fg" stroke-dasharray="${(pct*Cc).toFixed(1)} ${Cc.toFixed(1)}" transform="rotate(-90 42 42)"/>
      <text x="42" y="41" text-anchor="middle" class="fd-ring-n">${fnum(T.kcal)}</text><text x="42" y="55" text-anchor="middle" class="fd-ring-s">of ${fnum(G.kcal)}</text></svg>
    <div class="fd-bars">${bar('Protein',T.p,G.p)}${bar('Carbs',T.c,G.c)}${bar('Fat',T.f,G.f)}</div></button>`;
  let card=totals,actions='';
  if(u.mode==='live'||u.mode==='starting'){
    card=`<div class="fd-card fd-cam"><video id="foodVid" class="fd-vid" playsinline muted autoplay></video>
      <div class="fd-guide" aria-hidden="true"></div><span class="fd-hint">Keep the scale number in the photo</span>
      <button class="fd-x tap" data-a="foodClose" aria-label="Close camera">${I('x',18)}</button></div>`;
    actions=`<div class="fd-shoot"><button class="fd-side tap" data-a="foodGallery" aria-label="Pick a photo">${I('image',22)}</button>
      <button class="fd-shutter tap" data-a="foodShoot" aria-label="Take photo"><i></i></button><span class="fd-side"></span></div>`;
  }else if(u.mode==='reading'){
    card=u.img?`<div class="fd-card fd-cam"><img class="fd-vid" src="${u.img}" alt=""><div class="fd-reading"><span>Reading the photo…</span></div></div>`
      :`<div class="fd-card fd-type fd-wait"><span>Working out ${esc(u.text||'it')}…</span></div>`;
  }else if(u.mode==='result'){
    const r=u.res||{},inp=(k,l,suf)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="fd_${k}" inputmode="${k==='name'?'text':'decimal'}" value="${esc(r[k]==null?'':String(r[k]))}" data-k="${k}">${suf?`<em>${suf}</em>`:''}</span></label>`;
    card=`<div class="fd-card fd-res">${u.img?`<img class="fd-thumb" src="${u.img}" alt="">`:''}
      <label class="fd-f fd-name"><span>Food</span><span class="fd-in"><input id="fd_name" value="${esc(r.name||'')}" placeholder="Rice and dal" data-k="name"></span></label>
      <div class="fd-grid">${inp('g','Weight','g')}${inp('kcal','Calories','')}${inp('p','Protein','g')}${inp('c','Carbs','g')}${inp('f','Fat','g')}
        <label class="fd-f"><span>Meal</span><span class="fd-in"><select id="fd_meal">${['Breakfast','Lunch','Snack','Dinner'].map(m=>`<option${(r.meal||mealNow())===m?' selected':''}>${m}</option>`).join('')}</select></span></label></div>
      ${u.note?`<p class="fd-note">${esc(u.note)}</p>`:''}</div>`;
    actions=`<div class="fd-act"><button class="btn btn-primary btn-block tap" data-a="foodSave">Save</button><button class="btn btn-ghost btn-block tap" data-a="${u.img?'foodRetake':'foodClose'}">${u.img?'Retake':'Cancel'}</button></div>`;
  }else if(u.mode==='type'){
    card=`<div class="fd-card fd-type"><label class="fd-f"><span>What did you eat?</span><span class="fd-in"><input id="fd_text" placeholder="2 rotis and a bowl of dal" value="${esc(u.text||'')}" enterkeyhint="done"></span></label>
      <p class="fd-note">${getKey()?'The AI fills in the numbers. You can fix them before saving.':'Add your numbers on the next step. With an AI key in Settings, the AI fills them in.'}</p></div>`;
    actions=`<div class="fd-act"><button class="btn btn-primary btn-block tap" data-a="foodTypeGo">Next</button><button class="btn btn-ghost btn-block tap" data-a="foodClose">Cancel</button></div>`;
  }
  if(!u.mode) actions=`<button class="btn btn-primary btn-block tap fd-photo" data-a="foodCam">${I('camera',20)}<span>Take a photo</span></button>
    <div class="fd-quick"><button class="btn btn-ghost tap" data-a="foodShake">${I('cup',18)}<span>${esc(F.shake.name==='Protein shake'?'Shake':F.shake.name)}</span></button><button class="btn btn-ghost tap" data-a="foodType">${I('pencil',18)}<span>Type it</span></button></div>`;
  const meals=['Breakfast','Lunch','Snack','Dinner'].map(m=>{const its=list.filter(x=>x.meal===m);if(!its.length)return '';
    return `<div class="flabel">${m} <span class="muted">· ${fnum(foodTotals(its).kcal)} kcal</span></div><section class="grp flat">${its.map(x=>`<div class="li fd-item"><div class="lt"><b>${esc(x.name)}</b><span>${x.g?fnum(x.g)+' g · ':''}${fnum(x.kcal)} kcal</span></div><span class="fd-p">${fnum(x.p)} g protein</span><button class="fd-del tap" data-a="foodDel" data-id="${x.id}" aria-label="Delete ${esc(x.name)}">${I('x',16)}</button></div>`).join('')}</section>`}).join('');
  return `<header class="hello"><div class="who"><h1>Food</h1><p class="muted fd-date">${esc(date)}</p></div></header>
    <input type="file" id="foodFile" accept="image/*" hidden>
    ${card}${actions}
    ${meals||`<p class="muted fd-empty">Nothing logged today. Take a photo of your plate on the scale, or tap Shake.</p>`}`;
}

/* ---- camera inside the card (no camera app) ---- */
function camStop(){const s=ui.camStream;ui.camStream=null;if(s)s.getTracks().forEach(t=>t.stop())}
async function camStart(){
  const u=foodUi();u.mode='starting';render();
  try{
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('no camera');
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:1280}},audio:false});
    if(foodUi().mode!=='starting'||ui.view!=='food'){s.getTracks().forEach(t=>t.stop());return}
    ui.camStream=s;u.mode='live';render();
    const v=$('#foodVid');if(v){v.srcObject=s;v.play().catch(()=>{})}
  }catch(e){u.mode=null;render();toast('Camera not available. Pick a photo instead.');setTimeout(()=>{const f=$('#foodFile');f&&f.click()},250)}
}
/* a photo as a JPEG data URL, longest side ≤ 1024 px (enough for the AI, small to send) */
function shrinkImg(src,w,h){const k=Math.min(1,1024/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82)}
function foodShot(img){const u=foodUi();camStop();u.img=img;u.mode='reading';render();foodRead(img)}

/* ---- AI: photo or text → food and numbers ---- */
const FOOD_PROMPT=`You log food for a calorie tracker. Look at the photo. If a kitchen scale display is visible, read the grams on it: that is the food weight (if there's a bowl or plate, assume the scale was zeroed). Otherwise estimate the weight. Name the food simply (Indian dishes are common: say roti, dal, rice, sabzi, paneer and so on). Estimate calories, protein, carbs and fat for the whole portion. Rough whole numbers, no ranges.
Reply with JSON only: {"name":string,"grams":number,"scale":boolean,"kcal":number,"protein":number,"carbs":number,"fat":number,"note":string} where note is one short sentence on what you saw, e.g. "Read 320 g from the scale. Looks like white rice with toor dal."`;
function foodParse(t){const m=String(t||'').match(/\{[\s\S]*\}/);if(!m)throw new Error('no JSON');const j=JSON.parse(m[0]);const n=k=>Math.max(0,Math.round(+j[k]||0));
  return {res:{name:String(j.name||'').slice(0,60),g:n('grams'),kcal:n('kcal'),p:n('protein'),c:n('carbs'),f:n('fat'),meal:mealNow()},note:String(j.note||'').slice(0,160)}}
async function foodAsk(img,text){
  const prompt=img?FOOD_PROMPT:FOOD_PROMPT.replace('Look at the photo. If a kitchen scale display is visible, read the grams on it: that is the food weight (if there\'s a bowl or plate, assume the scale was zeroed). Otherwise estimate the weight.','The person describes what they ate. Estimate a normal portion weight.')+'\nThey ate: '+text;
  if(isClaude()){
    const content=img?[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:img.split(',')[1]}},{type:'text',text:prompt}]:[{type:'text',text:prompt}];
    const {res}=await groqFetch('/messages',{model:model(),max_tokens:400,messages:[{role:'user',content}]});const j=await res.json();
    return foodParse((j.content||[]).map(b=>b.text||'').join(''));
  }
  const content=img?[{type:'text',text:prompt},{type:'image_url',image_url:{url:img}}]:prompt;
  const body={model:img?VISION_MODEL:model(),messages:[{role:'user',content}],temperature:.2,response_format:{type:'json_object'}};
  if(!img){body.max_completion_tokens=600;body.include_reasoning=false;body.reasoning_effort='low'}else body.max_completion_tokens=300;
  const {res}=await groqFetch('/chat/completions',body);const j=await res.json();
  return foodParse(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content);
}
async function foodRead(img,text){
  const u=foodUi();
  if(!getKey()){u.mode='result';u.res={name:text||'',meal:mealNow()};u.note='Add an AI key in Settings › Coach to have photos read for you. For now, type the numbers.';render();return}
  try{const r=await foodAsk(img,text);if(foodUi()!==u)return;u.mode='result';u.res=r.res;u.note=r.note;ev('food-ai',`${r.res.name} ${r.res.g} g ${r.res.kcal} kcal${img?' (photo)':' (typed)'}`)}
  catch(e){if(foodUi()!==u)return;u.mode='result';u.res={name:text||'',meal:mealNow()};u.note=e&&e.code==='offline'?'No connection. Type the numbers, or retake when you\'re online.':'Couldn\'t read that one. Type the numbers, or retake.';ev('food-ai-error',String(e&&e.message||e).slice(0,120))}
  render();
}
/* change the weight → scale the numbers with it */
function foodRescale(newG){const u=foodUi(),r=u.res;if(!r||!r.g||!newG||newG===r.g)return;const k=newG/r.g;['kcal','p','c','f'].forEach(x=>{r[x]=Math.round((+r[x]||0)*k)});r.g=newG;render()}
function foodAdd(x,undoable){const it={id:uid(),date:todayISO(),at:Date.now(),meal:x.meal||mealNow(),name:x.name||'Food',g:+x.g||0,kcal:+x.kcal||0,p:+x.p||0,c:+x.c||0,f:+x.f||0,src:x.src||'manual'};
  foodS().items.push(it);save();return it}

SHEETS.foodGoals=function(){const G=foodS().goals,sh=foodS().shake,f=(id,l,v,s)=>`<label class="fd-f"><span>${l}</span><span class="fd-in"><input id="${id}" inputmode="decimal" value="${v}"><em>${s}</em></span></label>`;
  return sheetHead('Food','Daily goals')+`<div class="sheet-body"><div class="fd-grid">${f('fg_kcal','Calories',G.kcal,'kcal')}${f('fg_p','Protein',G.p,'g')}${f('fg_c','Carbs',G.c,'g')}${f('fg_f','Fat',G.f,'g')}</div>
    <div class="flabel">Shake button</div><div class="fd-grid">${f('fs_kcal','Calories',sh.kcal,'kcal')}${f('fs_p','Protein',sh.p,'g')}${f('fs_c','Carbs',sh.c,'g')}${f('fs_f','Fat',sh.f,'g')}</div>
    <button class="btn btn-primary btn-block tap" data-a="foodGoalsSave">Save</button></div>`};

Object.assign(act,{
  foodCam(){buzz(10);foodUi();ui.food={mode:null};camStart()},
  foodClose(){camStop();ui.food={mode:null};render()},
  foodRetake(){ui.food={mode:null};camStart()},
  foodShoot(){const v=$('#foodVid');if(!v||!v.videoWidth)return;buzz(15);foodShot(shrinkImg(v,v.videoWidth,v.videoHeight))},
  foodGallery(){const f=$('#foodFile');if(f){f.value='';f.click()}},
  foodType(){ui.food={mode:'type',text:''};render();setTimeout(()=>{const i=$('#fd_text');i&&i.focus()},60)},
  foodTypeGo(){const t=(($('#fd_text')||{}).value||'').trim();if(!t){toast('Type what you ate');return}const u=ui.food={mode:'reading',text:t,img:null};
    if(!getKey()){foodRead(null,t);return}render();foodRead(null,t)},
  foodSave(){const u=foodUi(),g=id=>(($('#'+id)||{}).value||'').trim(),n=id=>Math.max(0,Math.round(parseFloat(g(id))||0));
    const x={name:g('fd_name')||'Food',g:n('fd_g'),kcal:n('fd_kcal'),p:n('fd_p'),c:n('fd_c'),f:n('fd_f'),meal:g('fd_meal')||mealNow(),src:u.img?'photo':u.text?'typed':'manual'};
    if(!x.kcal&&!x.p){toast('Add at least the calories');return}
    const it=foodAdd(x);ui.food={mode:null};buzz(20);render();toast(`${x.name} saved`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()})},
  foodShake(){const s=foodS().shake,it=foodAdd({...s,src:'shake'});buzz(15);render();toast(`${s.name} added`,()=>{const F=foodS();F.items=F.items.filter(y=>y.id!==it.id);save();render()})},
  foodDel(d){const F=foodS(),x=F.items.find(y=>y.id===d.id);if(!x)return;F.items=F.items.filter(y=>y.id!==d.id);save();render();toast(`${x.name} deleted`,()=>{F.items.push(x);save();render()})},
  foodGoals(){openSheet('foodGoals')},
  foodGoalsSave(){const n=id=>Math.max(0,Math.round(parseFloat((($('#'+id)||{}).value||''))||0)),F=foodS();
    F.goals={kcal:n('fg_kcal')||FOOD_GOALS.kcal,p:n('fg_p'),c:n('fg_c'),f:n('fg_f')};Object.assign(F.shake,{kcal:n('fs_kcal'),p:n('fs_p'),c:n('fs_c'),f:n('fs_f')});save();closeSheet();render();toast('Goals saved')},
});
/* gallery picks and weight edits */
document.addEventListener('change',e=>{
  const t=e.target;
  if(t&&t.id==='foodFile'&&t.files&&t.files[0]){const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>foodShot(shrinkImg(im,im.naturalWidth,im.naturalHeight));im.src=fr.result};fr.readAsDataURL(t.files[0])}
  if(t&&t.id==='fd_g'){foodRescale(Math.round(parseFloat(t.value)||0))}
});
/* the camera never stays on in the background */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ui.camStream){camStop();if(ui.food&&ui.food.mode==='live'){ui.food={mode:null};render()}}});
