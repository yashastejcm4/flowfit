/* ===== Preview only (never in the app): Plus is on, demo meals with photos, a demo camera and a demo AI.
   The answers have the same shape as the real AI's, so the app's own food logic does all the maths. ===== */
if(!TRIAL){
  /* the pretend account is kept in memory only */
  const put=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===ACK)return;return put.call(this,k,v)};
  ACC={token:'demo',email:'you@gmail.com',name:'Yashas',plan:'plus',wish:'plus',ai:true,save:false,admin:false,seen:Date.now()+864e5,limits:{food:[15,200],coach:[40,500],ask:[10,100],report:[2,20]},used:{food:[4,61],coach:[6,80],ask:[1,9],report:[0,2]}};
  api=async p=>{await new Promise(r=>setTimeout(r,300));return {ok:true,me:{...ACC}}};
  const P=(name,g,kcal,protein,carbs,fat)=>({name,grams:g,per100:{kcal,protein,carbs,fat}});
  const DEMO={
    idli:{t:'Idli and sambar',a:{name:'Idli and sambar',scale:true,mixed:true,sure:true,parts:[P('Idli',205,128,4.1,26,.5),P('Sambar',125,62,2.7,8.6,1.9)],note:'Five small idlis with a bowl of sambar.'}},
    thali:{t:'Rice, dal and sambar thali',a:{name:'Rice, dal and sambar thali',scale:true,mixed:true,sure:true,parts:[P('Rice',210,130,2.6,28.5,.3),P('Dal',90,96,5.6,12.5,2.6),P('Sambar',95,62,2.7,8.6,1.9),P('Papad',22,430,20,52,15),P('Beans palya',48,88,2.7,8,5)],note:'Rice with dal, sambar, papad and a little palya.'}},
    bhel:{t:'Bhel puri, no scale',a:{name:'Bhel puri',typical:180,scale:false,mixed:true,sure:true,parts:[P('Puffed rice',38,385,7.5,86,.7),P('Sev',22,545,13,46,34),P('Onion and tomato',92,31,1.1,6.6,.2),P('Chutney',34,122,1.2,28,.6),P('Peanuts',9,585,24,21,49)],note:'Bhel made up with onion, tomato and chutney.'}},
    paratha:{t:'Paratha and curd',a:{name:'Paratha and curd',scale:true,mixed:true,sure:true,parts:[P('Paratha',160,318,7.4,44,12.5),P('Curd',75,62,3.4,4.7,3.2),P('Pickle',12,165,1,6,15)],note:'Four paratha pieces with curd and pickle.'}},
    curd:{t:'Bowl of curd',a:{name:'Curd',scale:true,mixed:false,sure:true,parts:[P('Curd',240,62,3.4,4.7,3.2)],note:'A plain bowl of curd.'}},
  };
  Object.values(DEMO).forEach(d=>{d.a.grams=d.a.parts.reduce((s,x)=>s+x.grams,0)});
  const KEYS=['bhel','curd','thali','idli','paratha'];let cur=0;
  const imgOf=k=>`img/food/${k}.webp`,pics={};
  const pic=k=>pics[k]||(pics[k]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=imgOf(k)}));
  /* the plate standing on a kitchen scale, with the weight on its display */
  function draw(c,im,k,t){if(!DEMO[k].a.scale){const x=c.getContext('2d'),S=c.width,z=1.05+.015*Math.sin(t/1300);x.drawImage(im,-S*(z-1)/2+5*Math.sin(t/1700),-S*(z-1)/2,S*z,S*z);return}
    const x=c.getContext('2d'),S=c.width,z=1.05+.015*Math.sin(t/1300),dx=5*Math.sin(t/1700),dy=4*Math.cos(t/2100);
    x.fillStyle='#d9d6d0';x.fillRect(0,0,S,S);x.drawImage(im,-S*(z-1)/2+dx,-S*(z-1)/2+dy-S*.1,S*z,S*z);
    const y=S*.8+dy*.5;x.fillStyle='#17181a';x.fillRect(0,y,S,S-y);x.fillStyle='#2b2d30';x.fillRect(0,y,S,5);
    x.fillStyle='#0b120c';x.beginPath();x.roundRect(S*.3,y+S*.045,S*.4,S*.115,12);x.fill();
    x.fillStyle='#d8f7c4';x.font=`600 ${S*.08}px ui-monospace,Menlo,Consolas,monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(DEMO[k].a.grams+' g',S*.5,y+S*.106)}
  const canvas=()=>{const c=document.createElement('canvas');c.width=c.height=800;return c};
  const camDemo=async()=>{const k=KEYS[cur%KEYS.length];window.__food=k;const im=await pic(k),c=canvas();draw(c,im,k,0);const s=c.captureStream(24);
    const tick=t=>{if(!s.getVideoTracks().some(v=>v.readyState==='live'))return;draw(c,im,k,t);requestAnimationFrame(tick)};requestAnimationFrame(tick);
    /* a pretend light, so the flash buttons show */
    const tr=s.getVideoTracks()[0];tr.getCapabilities=()=>({torch:true});tr.applyConstraints=async()=>{};return s};
  try{if(!navigator.mediaDevices)Object.defineProperty(navigator,'mediaDevices',{value:{},configurable:true});Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:camDemo,configurable:true})}catch(e){}
  const shoot=act.foodShoot;act.foodShoot=(...a)=>{shoot(...a);cur++};
  /* Upload: pick one of the demo plates */
  SHEETS.demoPics=()=>sheetHead('Preview','Demo photos')+`<div class="sheet-body"><p class="sm muted" style="margin:0 2px 12px;line-height:1.5">In the real app this opens your gallery.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${KEYS.map(k=>`<button class="tap" data-a="demoPic" data-k="${k}" style="padding:0;border:0;background:none;color:var(--fg);text-align:left;font:inherit"><img src="${imgOf(k)}" alt="" style="width:100%;aspect-ratio:1;object-fit:cover;border-radius:16px;display:block"><span style="display:block;font-size:13px;padding:7px 2px">${DEMO[k].t}</span></button>`).join('')}</div></div>`;
  act.foodGallery=()=>openSheet('demoPics');
  act.demoPic=async d=>{closeSheet();window.__food=d.k;const im=await pic(d.k),c=canvas();draw(c,im,d.k,0);foodShot(c.toDataURL('image/jpeg',.85),1)};
  /* typed food: a small table, enough to try the flow */
  const TB=[[/roti|chapat|phulka/,'Roti',40,297,9.6,49,7],[/idli/,'Idli',40,128,4.1,26,.5],[/dosa/,'Dosa',95,190,4.2,30,5.6],[/paneer/,'Paneer curry',170,205,9.5,7,15.5],[/\bdal\b|sambar/,'Dal',160,96,5.6,12.5,2.6],[/rice/,'Rice',180,130,2.6,28.5,.3],[/egg/,'Egg',50,148,12.6,.8,10.4],[/curd|yog/,'Curd',150,62,3.4,4.7,3.2],[/milk/,'Milk',240,64,3.3,4.8,3.4],[/banana/,'Banana',110,90,1.1,23,.3],[/oats/,'High-protein oats',60,385,25,56,8],[/peanut/,'Peanuts',30,585,24,21,49]];
  const NUM={a:1,an:1,one:1,two:2,three:3,four:4,five:5,half:.5};
  function typed(t){const parts=[];t.toLowerCase().split(/,|\band\b|\bwith\b|\+/).forEach(s=>{const r=TB.find(r=>r[0].test(s));if(!r)return;const w=/(\d+)\s*(g|gm|grams?|ml)\b/.exec(s),n=/\b(\d+(?:\.\d+)?|a|an|one|two|three|four|five|half)\b/.exec(s);parts.push(P(r[1],Math.round(w?+w[1]:r[2]*(n?NUM[n[1]]||+n[1]||1:1)),...r.slice(3)))});
    if(!parts.length)parts.push(P(t.slice(0,40),200,150,5,20,5));return {name:t.charAt(0).toUpperCase()+t.slice(1),grams:parts.reduce((s,x)=>s+x.grams,0),scale:false,mixed:parts.length>1,sure:false,parts,note:'Normal portions, from what you typed.'}}
  /* understands: no X, more X, less X, half, double, it was X */
  function fixed(o,s){const P0=o.parts,hit=q=>s.includes(q.name.toLowerCase())||q.name.toLowerCase().split(' ').some(w=>w.length>3&&s.includes(w)),L=P0.filter(hit),by=k=>(L.length?L:P0).forEach(q=>{q.grams=Math.round(q.grams*k)});
    if(/\bno\b|without|didn/.test(s)&&L.length)L.forEach(q=>q.grams=0);else if(/less|half/.test(s))by(/half/.test(s)?.5:.7);else if(/more|double|extra/.test(s))by(/double/.test(s)?2:1.35);
    else{const T=typed(s);if(T.parts[0].name!==s.slice(0,40)){if(P0.length>1&&T.parts[0].name==='Rice'){const q=P0.find(hit);if(q)q.name=s.replace(/^it was |^its |^it's /,'')}else{const g=o.grams;Object.assign(o,T);const k=g/T.grams;o.parts.forEach(q=>{q.grams=Math.round(q.grams*k)})}}}
    o.parts=o.parts.filter(q=>q.grams>0);o.grams=o.parts.reduce((a,q)=>a+q.grams,0);return {...o,scale:false,mixed:o.parts.length>1,sure:true,note:''}}
  const say=o=>({res:{json:async()=>({content:[{text:JSON.stringify(o)}]})}});
  aiAsk=async(kind,b)=>{await new Promise(r=>setTimeout(r,kind==='food'?1500:1100));
    if(kind==='label')return say({name:'High-protein oats',servingG:40,kcal:385,protein:25,carbs:56,fat:8,note:'Demo label.'});
    if(kind!=='food')throw new CoachErr('server','This preview only has demo AI for food.');
    const c=b.messages[0].content,isPic=c.some(x=>x.type==='image');if(isPic)return say(DEMO[window.__food||'bhel'].a);
    const fix=/The person says what is wrong with it: ("[^\n]*")/.exec(c.at(-1).text);if(fix)return say(fixed(JSON.parse(c.at(-1).text.split('\n')[1]),JSON.parse(fix[1]).toLowerCase()));
    return say(typed((/They ate: ([^\n]*)/.exec(c.at(-1).text)||[])[1]||'food'))};
  /* today's demo meals and the week before */
  (async()=>{const F=foodS();F.goals={kcal:2850,p:125,c:410,f:78};if(!F.tares)F.tares=[240,310];F.items=F.items.filter(x=>!String(x.id).startsWith('demo-'));
    const thumb={};for(const k of ['idli','thali','paratha','shake','bhel','curd'])thumb[k]=await fdThumbMake(imgOf(k)).catch(()=>null);
    const add=(d,h,m,k,s=1)=>{const id=`demo-${d}-${h}`,at=new Date();at.setDate(at.getDate()-d);at.setHours(h,m,0,0);
      const r=k==='shake'?{name:'SuperYou protein shake',g:40,kcal:157,p:32,c:3,f:2}:foodParse(JSON.stringify(DEMO[k].a),0).res;
      F.items.push({id,date:iso(at),at:+at,meal:'',name:r.name,g:Math.round(r.g*s),kcal:Math.round(r.kcal*s),p:Math.round(r.p*s),c:Math.round(r.c*s),f:Math.round(r.f*s),src:k==='shake'?'shake':'photo',...(k==='shake'?{}:DEMO[k].a.scale?{sc:1}:{gs:1}),th:thumb[k]?1:0,...(r.parts?{parts:r.parts.map(q=>({...q,g:Math.round(q.g*s)}))}:{})});fdCalc(F.items.at(-1));if(thumb[k])FD_TH.set(id,thumb[k])};
    add(0,8,42,'idli');add(0,11,15,'shake');add(0,13,24,'thali');
    for(let d=1;d<7;d++){add(d,8,30+d,d%2?'paratha':'idli',1+.1*(d%3));if(d!==4)add(d,11,10,'shake');add(d,13,20,'thali',1+.12*(d%3));if(d%3)add(d,17,30,'bhel');add(d,20,40,d%2?'thali':'paratha',1.2);if(d%2)add(d,22,5,'curd')}
    ui.view='food';lastView=null;render()})();
}
