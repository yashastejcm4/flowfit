/* ===== LIBSTART ===== exercise library: RepDB (main: pictures + steps + tips), free-exercise-db (built in),
   Flowfit list (data/library.json, built in: 5000+ names only, for search; never used for pictures/how-to).
   One exercise = one entry from one library: its pictures, steps and muscles always come together. */
const MEDIA_SRC={fedb:['https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/','https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/'],
  repdb:['https://cdn.jsdelivr.net/gh/RepDB/exercise-dataset@main/','https://raw.githubusercontent.com/RepDB/exercise-dataset/main/']};
const LIB_V=3;
/* --- words --- */
const XSTOP=new Set(['the','a','an','with','on','of','and','to','for','exercise','medium','version','attachment','position','variation','movement','grip_']);
const XKEEP=new Set(['triceps','biceps','abs','press','cross','glass','swiss','ss']);
const XSLANG=[
 ['reverse pec deck fly','machine reverse fly'],['reverse pec deck','machine reverse fly'],['reverse pec dec','machine reverse fly'],['reverse peck deck','machine reverse fly'],
 ['rear delt machine fly','machine reverse fly'],['rear delt fly machine','machine reverse fly'],['rear delt machine','machine reverse fly'],['machine rear delt fly','machine reverse fly'],
 ['reverse fly machine','machine reverse fly'],['reverse machine fly','machine reverse fly'],
 ['pec deck fly','pec deck'],['pec deck machine','pec deck'],['pec dec','pec deck'],['peck deck','pec deck'],['butterfly machine','pec deck'],['machine butterfly','pec deck'],
 ['chest fly machine','machine chest fly'],['machine fly','machine chest fly'],
 ['skull crusher','lying triceps extension'],['skullcrusher','lying triceps extension'],['french press','overhead triceps extension'],
 ['rdl','romanian deadlift'],['sldl','stiff leg deadlift'],['ohp','overhead press'],['military press','overhead press'],
 ['lat pull down','lat pulldown'],['lat pull','lat pulldown'],['pull down','pulldown'],['lat pulldown machine','lat pulldown'],
 ['push down','pushdown'],['press down','pushdown'],['pressdown','pushdown'],['triceps rope pushdown','rope triceps pushdown'],['rope pushdown','rope triceps pushdown'],
 ['seated shoulder press machine','machine shoulder press'],['machine seated shoulder press','machine shoulder press'],['shoulder press machine','machine shoulder press'],
 ['seated chest press machine','machine chest press'],['incline chest press machine','incline machine chest press'],['incline machine press','incline machine chest press'],['chest press machine','machine chest press'],
 ['preacher curl machine','machine preacher curl'],['bicep curl machine','machine bicep curl'],
 ['seated row machine','machine seated row'],['seated cable row','seated cable row'],['seated row','seated cable row'],['low row','seated cable row'],
 ['dip machine','seated dip machine'],['seated seated','seated'],
 ['chin up','chinup'],['pull up','pullup'],['push up','pushup'],['sit up','situp'],['step up','stepup'],
 ['bb','barbell'],['db','dumbbell'],['dumbell','dumbbell'],['dumbel','dumbbell'],['kb','kettlebell'],['ez curl bar','ezbar'],['ez bar','ezbar'],['ez','ezbar'],
 ['tricep','triceps'],['bicep','biceps'],['tri','triceps'],['flye','fly'],['side lateral','lateral'],['side raise','lateral raise'],['lat raise','lateral raise'],['delts','delt'],['rear deltoid','rear delt']
].sort((a,b)=>b[0].length-a[0].length);
const XEQ={machine:'machine',lever:'machine',leverage:'machine',selectorized:'machine',cable:'cable',pulley:'cable',dumbbell:'dumbbell',barbell:'barbell',smith:'smith',kettlebell:'kettlebell',band:'band',banded:'band',ezbar:'ezbar',bodyweight:'bodyweight',plate:'plate',trx:'trx',landmine:'landmine'};
const XMODS={reverse:.45,rear:.45,incline:.45,decline:.45,front:.45,lateral:.45,hammer:.45,preacher:.45,overhead:.4,close:.4,wide:.4,single:.4,behind:.4,crossbody:.4,romanian:.45,sumo:.45,upright:.45,straight:.35,concentration:.4,spider:.4,zottman:.45,bent:.3,
  seated:.1,standing:.1,lying:.25,rope:.12,vbar:.12,flat:.1,assisted:.3,weighted:.15,paused:.2,neutral:.2,underhand:.25,kneeling:.3,isometric:.45,hold:.45,stretch:.6,walk:.5,jump:.5,alternating:.15,cheat:.4,wrist:.45,jefferson:.45,strict:.25,drag:.4,bayesian:.3,waiter:.4,pinwheel:.4,plate:.2,deficit:.3,pause:.2,tempo:.2,band:.3};
const XNEQ={dumbbell:.03,barbell:.03,cable:.12,machine:.12,smith:.2,ezbar:.1};
function xsing(w){if(w.length<=3||XKEEP.has(w)||/(ss|us|is)$/.test(w))return w;if(w==='calves')return 'calf';if(w.endsWith('ies'))return w.slice(0,-3)+'y';if(/(ches|shes|sses|xes)$/.test(w))return w.slice(0,-2);if(w.endsWith('s'))return w.slice(0,-1);return w}
function xnorm(s){
  let t=' '+String(s||'').toLowerCase().replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,' ').trim()+' ';
  t=t.replace(/ one (arm|hand|leg)(ed)? /g,' single ').replace(/ single (arm|hand|leg)(ed)? /g,' single ').replace(/ (unilateral|1 arm) /g,' single ').replace(/ cross body /g,' crossbody ').replace(/ v bar /g,' vbar ').replace(/ e z /g,' ezbar ');
  t=' '+t.trim().split(/\s+/).map(xsing).join(' ')+' ';
  for(let pass=0;pass<2;pass++)for(const [a,b] of XSLANG)if(t.includes(' '+a+' '))t=t.split(' '+a+' ').join(' '+b+' ');
  return t.trim().split(/\s+/).filter(w=>w&&!XSTOP.has(w));
}
function xparse(s){const t=xnorm(s),core=[],mods={},eq=new Set();t.forEach(w=>{if(XEQ[w])eq.add(XEQ[w]);else if(XMODS[w]!=null)mods[w]=1;else core.push(w)});return {t,core,mods,eq,str:t.filter(w=>!XEQ[w]).sort().join(' ')}}
/* Damerau-Levenshtein (optimal string alignment), capped */
function xdl(a,b,cap){if(a===b)return 0;if(Math.abs(a.length-b.length)>cap)return cap+1;const m=a.length,n=b.length;let p2=null,p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];let row=i;for(let j=1;j<=n;j++){const cost=a[i-1]===b[j-1]?0:1;let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+cost);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<row)row=v}if(row>cap)return cap+1;p2=p;p=c}return p[n]}
const xtol=w=>w.length>=8?2:w.length>=4?1:0;
function xeqcat(s){s=String(s||'').toLowerCase();if(!s||/body ?only|none|bodyweight/.test(s))return 'bodyweight';if(/smith/.test(s))return 'smith';if(/cable|pulley/.test(s))return 'cable';if(/dumbbell/.test(s))return 'dumbbell';if(/e-?z|ez_bar/.test(s))return 'ezbar';if(/barbell|trap_bar/.test(s))return 'barbell';if(/kettlebell/.test(s))return 'kettlebell';if(/band/.test(s))return 'band';if(/machine|pec_deck|leg_press|lat_pulldown|hack|plate_loaded|lever|leg_extension|leg_curl/.test(s))return 'machine';return 'other'}
function xmus(prim,body){const t=(prim||[]).join(' ').toLowerCase().replace(/_/g,' ')+' ',b=String(body||'').toLowerCase();
  if(/pector|chest/.test(t))return 'Chest';if(/delt|shoulder/.test(t))return 'Shoulders';if(/tricep/.test(t))return 'Triceps';if(/bicep|brachi|forearm/.test(t))return 'Biceps';
  if(/\blats?\b|latissimus|trap|rhomb|back|erector|teres/.test(t))return 'Back';if(/quad|hamstring|glute|calf|calves|adduct|abduct|hip|soleus|gastro/.test(t))return 'Legs';if(/abdom|oblique|core|\babs\b|rectus|transvers/.test(t))return 'Core';
  return {chest:'Chest',shoulders:'Shoulders',back:'Back',upper_arms:'Biceps',upper_legs:'Legs',lower_legs:'Legs',waist:'Core',core:'Core'}[b]||'Other'}
/* --- library --- */
let LIB=null, libP=null, FEDB=null, XCUR=null;
/* curated list (data/curated.json): [name, muscle, equipment, tier 1-4, picture key] — what people actually train */
const XEQN={bodyweight:'bodyweight',barbell:'barbell',dumbbell:'dumbbell',machine:'machine',cable:'cable',smith:'smith machine',ezbar:'EZ bar',kettlebell:'kettlebell',band:'band',other:''};
function fromCur(row,i){const [n,m,q,t,pk,g,pm,sm]=row;const cat=/stretch|pose|cat cow|downward dog|thread the needle/i.test(n)?'stretching':'strength';
  const r=xrec({k:'c:'+mkey(n),src:'c',name:n,eqc:q,eq:XEQN[q]||'',mus:m,prim:[],sec:[],lvl:'',steps:[],tips:[],imgs:[],cat,pk:pk||null});r.g=g||G_OF[m]||'Full body';if(pm){r.pm=pm;r.sm=sm||[]}r.pop=[0,100,80,55,30][t||4]-i*.001;r.tier=t;return r}
/* ---- muscles: groups for the Exercises tab, names and pictures (cut from our own figure, see 14-body.js) ---- */
const MGROUPS=[['Chest','pectoralis-major'],['Back','latissimus-dorsi'],['Shoulders','lateral-deltoid'],['Biceps','biceps-brachii'],['Triceps','triceps-brachii'],['Forearms','forearm-flexors'],['Traps','trapezius'],['Abs','rectus-abdominis'],['Lower back','erector-spinae'],['Quads','quadriceps'],['Hamstrings','hamstrings'],['Glutes','gluteus-maximus'],['Calves','gastrocnemius'],['Adductors','adductors'],['Full body',null]];
const G_OF={Chest:'Chest',Back:'Back',Shoulders:'Shoulders',Biceps:'Biceps',Triceps:'Triceps',Legs:'Quads',Core:'Abs',Other:'Full body'};
const MUSN={pectoralis_major:'Chest',anterior_deltoid:'Front delts',lateral_deltoid:'Side delts',posterior_deltoid:'Rear delts',latissimus_dorsi:'Lats',rhomboids:'Upper back',trapezius:'Traps',erector_spinae:'Lower back',
  biceps_brachii:'Biceps',brachialis:'Brachialis',brachioradialis:'Brachioradialis',forearm_flexors:'Forearms',forearm_extensors:'Forearm extensors',forearms:'Forearms',triceps_brachii:'Triceps',
  rectus_abdominis:'Abs',obliques:'Obliques',transverse_abdominis:'Deep core',serratus_anterior:'Serratus',gluteus_maximus:'Glutes',gluteus_medius:'Side glutes',hip_flexors:'Hip flexors',
  quadriceps:'Quads',hamstrings:'Hamstrings',gastrocnemius:'Calves',soleus:'Lower calves',tibialis_anterior:'Shins',adductors:'Inner thighs',abductors:'Outer hips',quadratus_lumborum:'Lower back',infraspinatus_teres_minor:'Rotator cuff',supraspinatus:'Rotator cuff'};
const FE_MUS={shoulders:'anterior_deltoid',chest:'pectoralis_major',lats:'latissimus_dorsi','middle back':'rhomboids',traps:'trapezius','lower back':'erector_spinae',biceps:'biceps_brachii',triceps:'triceps_brachii',forearms:'forearm_flexors',abdominals:'rectus_abdominis',quadriceps:'quadriceps',hamstrings:'hamstrings',glutes:'gluteus_maximus',calves:'gastrocnemius',adductors:'adductors',abductors:'abductors',neck:'trapezius'};
const MPIC={forearms:'forearm-flexors',supraspinatus:'infraspinatus-teres-minor',quadratus_lumborum:'erector-spinae'};
/* muscle pictures are grey; musT() paints the worked muscle in the accent colour (see 29b-accent.js) */
const musPic=id=>musT('img/muscles/'+(MPIC[id]||id.replace(/_/g,'-'))+'.webp');
const gPic=g=>{const x=MGROUPS.find(z=>z[0]===g);return x&&x[1]?musT('img/muscles/'+x[1]+'.webp'):null};
/* main and other muscles of a library record, as muscle ids (one per name) */
function xMus(r){if(!r)return {p:[],s:[]};
  const id=m=>{m=String(m||'').toLowerCase();const k=m.replace(/ /g,'_');return MUSN[k]?k:FE_MUS[m]||null};
  const p=r.pm||(r.prim||[]).map(id), s=r.sm||(r.sec||[]).map(id), seen=new Set(), keep=a=>a.filter(m=>{if(!m||!MUSN[m]||seen.has(MUSN[m]))return false;seen.add(MUSN[m]);return true});
  const P=keep(p);return {p:P,s:keep(s)}}
/* the muscle group of any exercise name (library first, then the plan's muscle) */
function groupOf(name,coarse){const r=LIB&&(LIB.by['c:'+mkey(name)]||(mediaFor(name)||{}).x);return r&&r.g||G_OF[coarse]||'Full body'}
const REPK='flowfit.repdb';
function xrec(r){const P=xparse(r.name);r.tk={core:P.core,mods:P.mods,neq:P.eq,eqAll:new Set([...P.eq,r.eqc]),str:P.str};return r}
function fromFedb(x,base){return xrec({k:'f:'+x.id,src:'f',name:x.name,eqc:xeqcat(x.equipment),eq:x.equipment||'',mus:xmus(x.primaryMuscles),prim:x.primaryMuscles||[],sec:x.secondaryMuscles||[],lvl:x.level||'',steps:x.instructions||[],tips:[],imgs:(x.images||[]).slice(0,2).map(p=>base+'exercises/'+p),cat:x.category||''})}
function fromRep(e,base){return xrec({k:'r:'+e.i,src:'r',name:e.n,eqc:e.q?xeqcat(e.q):'bodyweight',eq:(e.q||'bodyweight').replace(/_/g,' '),mus:xmus(e.p,e.b),prim:(e.p||[]).map(m=>m.replace(/_/g,' ')),sec:(e.s||[]).map(m=>m.replace(/_/g,' ')),lvl:e.d||'',steps:e.st||[],tips:e.tp||[],imgs:(e.im||[]).map(p=>base+p),cat:e.c||''})}

function repCompact(j){return (j.exercises||[]).map(e=>({i:e.id,n:e.name_en,q:e.equipment||'',b:e.body_part||'',p:e.primary_muscles||[],s:e.secondary_muscles||[],d:e.difficulty||'',st:e.instructions_en||[],tp:e.tips_en||[],c:e.category||'',im:e.images&&e.images.flat?[e.images.flat.start,e.images.flat.peak].filter(Boolean):[]}))}
function repCached(){try{const o=JSON.parse(localStorage.getItem(REPK)||'null');return o&&Array.isArray(o.list)&&o.list.length?o:null}catch(e){return null}}
async function getJSON(urls,ms){for(const u of urls){try{const t=await nget(u,{},ms);if(t){const j=JSON.parse(t);if(j)return j}}catch(e){}try{const r=await fetchT(u,ms);if(r.ok)return await r.json()}catch(e){}}return null}
/* the big list is read in small bites with pauses between them, so taps and scrolling never wait for it */
const libPause=()=>new Promise(r=>window.requestIdleCallback?requestIdleCallback(()=>r(),{timeout:120}):setTimeout(r,8));
async function libBites(a,f){let t=performance.now();for(let i=0;i<a.length;i++){f(a[i],i);if(performance.now()-t>7){await libPause();t=performance.now()}}}
async function buildLib(fedbList,rep){
  /* wger was removed on 22 Dec 2026: drop anything saved from it, those exercises find a new picture by themselves */
  if(S.wgerLib||Object.values(M()).some(m=>m&&String(m.key||'').startsWith('w:'))){delete S.wgerLib;for(const k in M())if(M()[k]&&String(M()[k].key||'').startsWith('w:'))delete M()[k];save()}
  const list=[];
  if(rep)await libBites(rep.list,e=>{if(e&&e.n)list.push(fromRep(e,MEDIA_SRC.repdb[0]))});
  if(fedbList)await libBites(fedbList,x=>{if(x&&x.name)list.push(fromFedb(x,MEDIA_SRC.fedb[0]))});
  if(XCUR)await libBites(XCUR,(row,i)=>list.push(fromCur(row,i)));
  await libBites(list,r=>{if(r.src==='c')return;r.hide=true;r.pop=xPop(r)});
  const by={};list.forEach(r=>by[r.k]=r);
  list.forEach(r=>{if(r.src!=='c'||!r.pk)return;const x=by[r.pk];if(!x)return;r.imgs=x.imgs;r.steps=x.steps;r.tips=x.tips;r.prim=x.prim;r.sec=x.sec;r.lvl=x.lvl;r.from=x.src});
  const vocab=new Map();list.forEach(r=>r.tk.core.concat(Object.keys(r.tk.mods),[...r.tk.neq]).forEach(w=>vocab.set(w,(vocab.get(w)||0)+1)));
  XSLANG.forEach(([a])=>a.split(' ').forEach(w=>vocab.set(w,(vocab.get(w)||0)+1)));
  LIB={list,by,vocab,have:(rep?'r':'')+(fedbList?'f':'')};return LIB;
}
let repTry=0;
function loadLib(){
  if(LIB&&LIB.have.includes('r')) return Promise.resolve(LIB);
  if(libP) return libP;
  libP=(async()=>{
    if(!FEDB){for(const src of ['data/exercises.json',...MEDIA_SRC.fedb.map(b=>b+'dist/exercises.json')]){try{const r=await fetchT(src,15000);if(!r.ok)continue;const j=await r.json();if(Array.isArray(j)&&j.length){FEDB={list:j,byId:Object.fromEntries(j.map(x=>[x.id,x]))};break}}catch(e){}}}
    if(!XCUR){try{const r=await fetchT('data/curated.json',15000);if(r.ok){const j=await r.json();if(j&&Array.isArray(j.list))XCUR=j.list}}catch(e){}}
    let rep=repCached();
    if(!rep&&online()&&Date.now()-repTry>60000){repTry=Date.now();
      const j=await getJSON(MEDIA_SRC.repdb.map(b=>b+'exercises.json'),20000);
      if(j&&Array.isArray(j.exercises)){rep={at:Date.now(),list:repCompact(j)};try{localStorage.setItem(REPK,JSON.stringify(rep))}catch(e){}}}
    else if(rep&&online()&&Date.now()-(rep.at||0)>30*864e5){getJSON(MEDIA_SRC.repdb.map(b=>b+'exercises.json'),20000).then(j=>{if(j&&Array.isArray(j.exercises)){try{localStorage.setItem(REPK,JSON.stringify({at:Date.now(),list:repCompact(j)}))}catch(e){}}})}
    if(!FEDB&&!rep&&!XCUR){libP=null;throw new Error('unreachable')}
    await buildLib(FEDB&&FEDB.list,rep); libP=null; return LIB;
  })();
  return libP;
}
function libAdd(rec){if(!LIB)return;rec.hide=xHide(rec);rec.pop=xPop(rec);LIB.by[rec.k]=rec;if(!LIB.list.includes(rec))LIB.list.push(rec)}
/* --- scoring --- */
/* how well a typed word matches a library word (1 exact … 0 none) */
function xword(w,c,last){if(c===w)return 1;if(last&&w.length>=2&&c.startsWith(w))return .92;const tl=xtol(w);if(tl&&Math.abs(c.length-w.length)<=tl&&xdl(w,c,tl)<=tl)return .82;if(w.length>=5&&c.length>=5&&(c.startsWith(w)||w.startsWith(c)))return .7;return 0}
/* match each typed word against the vocabulary once, so scoring 6000+ entries stays fast */
function xwordMaps(Q,prefix){if(!LIB)return;Q.wm=Q.core.map((w,i)=>{const last=prefix&&i===Q.core.length-1,m=new Map();for(const c of LIB.vocab.keys()){const s=xword(w,c,last);if(s)m.set(c,s)}return m})}
function xscore(Q,r,prefix){
  const R=r.tk; if(!Q.core.length&&!Object.keys(Q.mods).length) return 0;
  let hit=0; const used=new Set();
  Q.core.forEach((w,i)=>{const last=prefix&&i===Q.core.length-1;let best=0,bj=-1;
    const wm=Q.wm&&Q.wm[i];
    R.core.forEach((c,j)=>{if(used.has(j))return;const s=wm?(wm.get(c)||0):xword(w,c,last);
      if(s>best){best=s;bj=j}});
    if(best){hit+=best;used.add(bj)}});
  const cov=Q.core.length?hit/Q.core.length:.6; if(Q.core.length&&cov<.34) return 0;
  let sc=cov-.07*(R.core.length-used.size);
  const qlast=prefix&&Q.t[Q.t.length-1];
  for(const m in Q.mods) if(!R.mods[m]) sc-=XMODS[m];
  for(const m in R.mods) if(!Q.mods[m]&&!(qlast&&m.startsWith(qlast))) sc-=XMODS[m];
  if(Q.eq.size) sc+=[...Q.eq].some(e=>R.eqAll.has(e))?([...Q.eq].some(e=>R.neq.has(e))?.17:.12):-.5;
  else{R.neq.forEach(e=>{if(!(qlast&&e.startsWith(qlast)))sc-=XNEQ[e]||.15});if(['band','kettlebell','other'].includes(r.eqc))sc-=.1}
  if(Q.str===R.str) sc+=.3;
  if(r.src==='r') sc+=.04; if(!r.imgs.length) sc-=.05; if(r.cat&&!/strength|powerlifting|olympic/.test(r.cat)) sc-=.08;
  return sc;
}
/* spelling fix: each word you typed that isn't a known gym word → the closest known one */
function xcorrect(q,prefix){
  if(!LIB) return null; const raw=String(q||'').toLowerCase().replace(/[^a-z0-9 ]+/g,' ').trim().split(/\s+/).filter(Boolean); let changed=false;
  const out=raw.map((w,i)=>{const s=xsing(w);if(w.length<3||LIB.vocab.has(s)||LIB.vocab.has(w)||XSLANG.some(([a])=>a===s))return w;
    if(prefix&&i===raw.length-1){for(const v of LIB.vocab.keys())if(v.startsWith(w))return w}
    for(let k=3;k<=w.length-3;k++){const x=w.slice(0,k),y=xsing(w.slice(k));if(LIB.vocab.has(x)&&LIB.vocab.has(y)){changed=true;return x+' '+y}}
    const tl=w.length>=9?2:1;let best=null,bd=tl+1,bf=0;
    for(const [v,f] of LIB.vocab){if(Math.abs(v.length-w.length)>tl)continue;const d=xdl(w,v,tl);if(d>tl)continue;if(d<bd||d===bd&&f>bf){bd=d;best=v;bf=f}}
    if(best){changed=true;return best}return w});
  return changed?out.join(' '):null;
}
/* search the whole library (dedupes the same exercise across libraries) */
function searchLib(q,opt){
  opt=opt||{}; if(!LIB||!String(q||'').trim()) return {res:[],fixed:null};
  const run=s=>{const Q=xparse(s);xwordMaps(Q,opt.prefix);const seen=new Map();
    for(const r of LIB.list){if(opt.mus&&(r.g||G_OF[r.mus])!==opt.mus||opt.media&&(r.src==='x'||r.src==='c')||!opt.media&&r.hide)continue;const sc=xscore(Q,r,opt.prefix)+(opt.media?0:(r.pop||0)*.0012);if(sc<(opt.min!=null?opt.min:.45))continue;const k=r.src==='c'?r.k:r.tk.str;const o=seen.get(k);if(!o||sc>o.sc)seen.set(k,{r,sc})}
    return [...seen.values()].sort((a,b)=>b.sc-a.sc||(b.r.pop||0)-(a.r.pop||0)||a.r.name.length-b.r.name.length).slice(0,opt.limit||12)};
  let res=run(q), fixed=null;
  if(!res.length||res[0].sc<.75){const c=xcorrect(q,opt.prefix);if(c){const r2=run(c);if(r2.length&&(!res.length||r2[0].sc>res[0].sc+.05)){res=r2;fixed=c}}}
  return {res,fixed};
}
/* the one library entry for an exercise name; unsure → up to 3 to choose from */
function matchName(name){
  const {res}=searchLib(name,{limit:4,min:.3,media:true}); const a=res[0],b=res[1];
  if(a&&a.r.src==='f'&&a.sc>=.6){ /* the same exercise, drawn: always better than the old photo */
    const w=l=>[...l].map(xsing).sort().join(),m=o=>Object.keys(o).sort().join(),c=w(a.r.tk.core),q=m(a.r.tk.mods);
    const d=Object.values(LIB.by).find(r=>r.src==='r'&&r.imgs.length&&w(r.tk.core)===c&&m(r.tk.mods)===q&&(r.eqc===a.r.eqc||!a.r.eqc||r.eqc==='other'&&a.r.eqc==='bodyweight'))||(a.r.k==='f:Barbell_Squat'?LIB.by['r:squat']:null);
    if(d)return {key:d.k,conf:+a.sc.toFixed(2)};
  }
  if(a&&(a.sc>=.8||a.sc>=.6&&(!b||a.sc-b.sc>=.15))) return {key:a.r.k,conf:+a.sc.toFixed(2)};
  return {key:null,ask:res.slice(0,3).map(x=>x.r.k),conf:a?+a.sc.toFixed(2):0};
}
/* ===== POPSTART ===== which exercises to show, and how popular each one is (for ordering lists) */
const XHIDE=new RegExp([
 '\\btests?\\b','static position','default pose','pose (front|side) view','^quads$','warming up in','^(squat|deadlift|bent over row) (back|hips)$','squats? knees? (end |middle )?position',
 'chest bench press (arms|butt|elbows|grip width|shoulders|forearms)','^barbell chest bench press forearms$','^barbell squat (hips|knees end position)$','push up (start|end) position',
 '^(lateral raise|biceps curl|concentration curl|dumbbell chest fly) arms','arms body$','^preacher curl wrists$','^lunge thighs$','\\(back view\\)',
 'kickboxing','with partner','\\bpartner\\b','^assisted .*stretch','^assisted (lying|sitting|pulling|straight|trunk|oblique|prone|seated|standing chest|side)','assisted .*throw down','^stick assisted','behind head chest stretch',
 'vibrate plate','hydrotherapy','aquabike','machine outdoor','pilates machine','wave machine','^strongman (fingal|hood|iceland|mas wrestling|circle|hercules|apollon|power stairs|timber|shield|keg|car flip|weight for height|truck|wheelbarrow|loading|crucifix|front hold|iron block)','steel mace','^bottle (weighted|hammer)',
 '^roll\\b','^roller\\b','roll ball','rollball','tiger tail','self massage','self anterior','foam roll','nerve','\\bfloss\\b','mobiliz','^seated patella',
 '\\bfingers?\\b','\\bthumb\\b','handboard','separation','^explosive fingers','hands position','gripper',
 'yoga','asana\\b','\\bpose\\b','meditation','breathing','savasana','vinyasa','sun salutation',
 '^(shoulder|hip|knee|elbow|wrist|ankle|spine|forearm|neck)( \\(lumbar\\))? (abduction|adduction|extension|flexion|transverse|lateral|medial|dorsal|plantar|rotation|pronation|supination|circles?)\\b','^(lateral|medial) rotation','^ankle (dorsal|plantar)','^(hip|shoulder) (lateral|medial) rotation','^forearm (pronation|supination)$','^plantar flexion','^(dorsal|plantar) flexion',
 '\\bdrill\\b','^figure run$','^celebratory','^basketball','^cone ','^balloon','^swing 360$','^wheel run$',
 '^suspender ','bed sheet','with towels?\\b','\\btowels?\\)','on towel','under table','in doorway','wall bars','stall bar','^one arm against wall$',
 '\\bfront machine\\b','^back machine$','maltese','^elevator$','^butt walking$','^boomerang$','^cocoons$','^seal$','^saw$','^mermaid$','^corkscrew$','^control balance$','^rocker with open legs$','^rolling back$','^leg pull( side| front supported| in flat bench)?$','^swan dive$','^rocking$','^hundred$','^teaser$','^swimming all fours$',
 '^machine push up','^inverse leg curl','^chair leg extended','^armless','^body extension$','^quick feet$','^place jog$','^prancing$','^push to run$','^run \\(equipment\\)$','^walk \\(equipment\\)$','^short stride run$','^quickly ','^repeated small jumps$','^elastic bed','^square hop$',
 'with mag grip','with arm blaster','hanging band technique','band suspended','\\(turned torso\\)','\\(knees at 90 degrees\\)','_','^isometric wipers$','^wipers','^half wipers','^lean planche$','^skin the cat$','^impossible dips$','^korean dips$','^stalder press$','^body-up$','^london bridge$','^strongman arm over arm$',
 '^weighted (round arm|kneeling step|reduction|stone|lunge with swing|backpack)','^power push aways$','^push and pull bodyweight$','^diagonal reach on chair$','^twist turn lift$','^crawl to crab$','^frogger$','^headbanger$','^sitting uppercut','^seated rotating boxing','^stationary arms throw$','^overhead clap$','^backhand raise$','^arm crossover$','^circles arm$','^quickly swing arms',
 'depressor|retractor|protractor|deviator|everter|inverter|elevator and','(knee|toe|plantar|trunk|neck) (flexor|extensor)','bowling motion','^rack delivery$','back slaps','to lower arms','^static glutes','^static quadriceps',
 'boxing (jab|left|right|block)','^left hook','^boxing right hook$','^diagonal punch$','^punch step','^alternate punching$','single leg balance cross punch','cross body punch','^v sit cross punch$'
].join('|'),'i');
const XKEEPNAMES=/^(child pose|downward facing dog|cobra yoga pose|cat cow stretch|bird dog|dead bug|plank|side plank|superman)$/i;
function xHide(r){const n=r.name;if(XKEEPNAMES.test(n))return false;return XHIDE.test(n)}
/* popularity: the classic gym lifts first, then common accessories, then everything else */
const XPOP=[
 [100,/^(barbell )?bench press$|^barbell bench press( - medium grip)?$|^barbell squat$|^(barbell )?back squat$|^(barbell )?deadlift$|^barbell deadlift$|^lat pulldown$|^cable (wide grip )?lat pulldown$|^pull ?-?ups?$|^dumbbell bench press$|^incline dumbbell press$|^dumbbell incline bench press$|^leg press$|^machine (seated )?leg press$|^sled 45.? leg press$|^(seated )?cable row$|^cable seated row$|^(barbell )?overhead press$|^barbell standing military press$|^dumbbell (seated )?shoulder press$|^dumbbell lateral raise$|^lateral raises?$|^(dumbbell )?biceps? curls?$|^dumbbell biceps curl$|^hammer curls?$|^dumbbell hammer curl$|^(cable )?triceps? pushdown( - (rope|v-bar) attachment)?$|^cable pushdown( \(with rope attachment\))?$|^push ?-?ups?$|^romanian deadlift$|^barbell romanian deadlift$|^(barbell )?hip thrusts?$|^barbell hip thrust$|^leg extensions?$|^machine leg extension$|^(lying |seated )?leg curls?$|^machine (lying|seated) leg curl$|^(barbell )?bent over row$|^barbell bent over row$|^dumbbell (one arm |single arm )?(bent over )?row$|^chin ?-?ups?$|^plank$|^front plank$/],
 [85,/^incline (barbell )?bench press$|^barbell incline bench press$|^dumbbell (fly|flyes?)$|^pec deck|^machine pec deck|^cable (standing )?crossover|^cable (standing )?fly$|^machine chest press$|^machine shoulder press$|^machine seated shoulder press$|^face pulls?$|^cable (standing )?face pull|^(dumbbell )?bulgarian split squat|^goblet squat$|^dumbbell goblet squat$|^hack squat$|^machine hack squat$|^sled hack squat$|^front squat$|^barbell front squat$|^(standing |seated )?calf raises?$|^machine (standing|seated) calf raise$|^dips?$|^(chest|triceps?) dips?$|^skull ?crushers?$|^barbell lying triceps extension|^ez bar lying triceps extension$|^preacher curls?$|^(barbell|ez bar|dumbbell) preacher curl$|^ez bar curl$|^barbell curl$|^(cable )?overhead triceps extension|^dumbbell (seated |standing )?triceps extension$|^(dumbbell |barbell )?shrugs?$|^dumbbell shrug$|^barbell shrug$|^(dumbbell )?(walking )?lunges?$|^dumbbell lunge$|^barbell lunge$|^(dumbbell )?rear delt fly$|^reverse fly$|^machine seated reverse fly$|^t-?bar row$|^machine t bar row$|^arnold press$|^dumbbell arnold press$|^close-?grip bench press$|^barbell close-grip bench press$|^crunch(es)?$|^crunch floor$|^hanging leg raises?$|^cable crunch$|^cable kneeling crunch$|^russian twist$|^sit-?ups?$|^mountain climbers?$|^burpees?$|^jumping jacks?$|^glute bridge|^sumo deadlift$|^barbell sumo deadlift$|^smith (machine )?(squat|bench press)$|^chest supported row|^dumbbell chest supported row$|^cable (one arm )?lateral raise$|^dumbbell front raise$|^front raises?$|^(barbell |dumbbell |cable )?upright row$|^incline (dumbbell )?curl$|^dumbbell incline (biceps )?curl$|^concentration curls?$|^dumbbell concentration curl$|^cable curl$|^(dumbbell )?kickbacks?$|^dumbbell kickback$|^machine (hip|seated hip) (abduction|adduction)$|^hip (abduction|adduction) machine$|^back extensions?$|^hyperextensions?$|^kettlebell swings?$|^farmers? (walk|carry)$|^step ?-?ups?$|^dumbbell step ?-?up$|^leg raises?$|^lying leg raise$|^pendlay row$|^barbell pendlay row$|^good mornings?$|^barbell good morning$|^nordic hamstring curl$|^(ab )?wheel roll ?-?out|^ab wheel rollout$|^wheel rollerout$|^dumbbell pullover$|^machine seated row$|^cable straight arm pulldown$|^straight arm pulldown$|^cable kickback$|^cable (hip|glute) kickback|^treadmill|^run on treadmill$|^rowing|^stationary bike|^jump rope$|^battling ropes$|^side plank$|^dead bug$|^bird dog$|^superman$|^wall sit|^sit \(wall\)$|^bodyweight squat$|^air squat$|^squat$|^jump squats?$|^box jumps?$|^jump box$|^inverted row$|^diamond push-?up$|^incline push-?up$|^decline push-?up$|^wide hand push up$|^cable rope (seated )?row$|^dumbbell (seated )?(zottman )?curl$|^reverse curl$|^barbell reverse curl$|^(dumbbell )?wrist curls?$|^barbell wrist curl$/],
];
const XPOPW=[[/\b(bench press|squat|deadlift|pulldown|pull ?-?up|chin ?-?up|row|leg press|shoulder press|military press|overhead press|lateral raise|curl|pushdown|push ?-?up|hip thrust|leg extension|leg curl|lunge|split squat|dip|fly|crossover|face pull|shrug|calf raise|crunch|plank|leg raise|kickback|extension|press|raise|swing|thruster|clean|snatch|burpee|step ?-?up|bridge)\b/i,30]];
const XEQW={barbell:12,dumbbell:12,machine:10,cable:10,bodyweight:7,smith:6,ezbar:6,kettlebell:4,band:1,other:0};
const XVAR=/\b(single|one|alternat\w*|pause[d]?|tempo|chains?|bands?|banded|deficit|blocks?|isometric|hold|kneeling|half|quarter|partials?|pulse|bosu|stability|exercise ball|suspension|ring|landmine|sandbag|plate|weighted|twist(ing)?|rotation(al)?|lying|side|reverse|wide|narrow|close|staggered|elevated|decline|jump(ing)?|plyo|explosive|static|eccentric|negative|assisted|unilateral|contralateral|ipsilateral|crossover|cross|behind|overhead|zercher|jefferson|anderson|spider|drag|waiter)\b/gi;
function xPop(r){const n=r.name.toLowerCase().replace(/\s+/g,' ').trim();
  for(const [w,re] of XPOP)if(re.test(n))return w+(r.imgs.length?3:0);
  let p=0;for(const [re,w] of XPOPW)if(re.test(n)){p+=w;break}
  p+=XEQW[r.eqc]||0;const words=n.split(' ').length;p-=Math.max(0,words-3)*4;p-=((n.match(XVAR)||[]).length)*5;if(/\(/.test(n))p-=6;
  if(r.cat&&!/strength|powerlifting|olympic/.test(r.cat))p-=18;if(r.imgs.length)p+=6;if(r.src==='r')p+=2;
  return Math.max(-40,Math.min(70,p))}
/* ===== POPEND ===== */
/* ===== LIBEND ===== */


/* best guess of the muscle from a name you typed */
function guessMus(n){n=String(n||'').toLowerCase();
  if(/tricep|pushdown|push-down|skull|kickback|dip\b|dips\b|overhead extension|french press/.test(n))return 'Triceps';
  if(/curl|bicep|preacher|hammer/.test(n)&&!/leg curl|hamstring/.test(n))return 'Biceps';
  if(/lateral raise|shoulder|overhead press|military|arnold|rear delt|reverse pec|reverse fly|face pull|upright row|front raise|delt/.test(n))return 'Shoulders';
  if(/bench|chest|pec|fly|flye|crossover|push-?up|incline press|decline/.test(n))return 'Chest';
  if(/row|pulldown|pull-?up|chin|lat\b|lats|deadlift|shrug|back extension/.test(n))return 'Back';
  if(/squat|leg|lunge|calf|glute|hip thrust|hamstring|quad|step-?up/.test(n))return 'Legs';
  if(/crunch|plank|ab\b|abs|core|sit-?up|leg raise|russian twist/.test(n))return 'Core';
  return null}
const guidesOn=()=>S.settings.guides!==false;
function M(){if(!S.media)S.media={};return S.media}
try{localStorage.removeItem('flowfit.edb')}catch(e){}
function mediaFor(name){const m=M()[mkey(name)];if(!LIB)return null;
  /* no link yet, but the library has an entry with exactly this name */
  const r=(!m||!m.key)&&pickRec(name),x=m&&m.key?LIB.by[m.key]:r&&r.imgs.length?r:null;return x?{m:m||{},x}:null}
/* gym name → the library's own words, for reels ("Reverse Pec Deck" → "machine reverse fly") */
function aliasFor(name){const a=xnorm(name).join(' ');return a&&a!==String(name||'').toLowerCase().trim()?a:null}
const SRC_NAME={r:'RepDB',f:'free-exercise-db'};
document.addEventListener('error',e=>{const t=e.target;if(!(t instanceof HTMLImageElement)||!t.classList.contains('xm'))return;
  for(const set of [MEDIA_SRC.fedb,MEDIA_SRC.repdb]){const [a,b]=set;if(t.src.startsWith(a)){t.src=b+t.src.slice(a.length);return}}
  const w=t.closest('.thumb');if(w){w.classList.add('nopic');t.remove();if(!w.querySelector('svg'))w.insertAdjacentHTML('beforeend',I('dumbbell',20))}},true);
let libFail=0;
/* link each exercise to one library entry; old picks are migrated, old guesses are redone */
function needsMatch(m){return !m||(m.auto&&(m.d!==1||m.v!==LIB_V||m.have!==LIB.have))||(!m.auto&&m.v!==LIB_V)}
async function ensureMatches(names){
  if(!guidesOn()||Date.now()-libFail<60000) return;
  try{await loadLib()}catch(e){libFail=Date.now();return}
  let ch=false;
  names.forEach(n=>{const k=mkey(n),m=M()[k],ex=m&&m.auto&&!m.key&&pickRec(n);if(ex&&LIB.by[ex.k]===ex){M()[k]={key:ex.k,auto:true,conf:1,d:1,v:LIB_V,have:LIB.have};ch=true;return}if(!needsMatch(m))return;
    if(m&&!m.auto&&m.v!==LIB_V){ /* your own pick from before: keep it if it still exists */
      if(m.fid&&LIB.by['f:'+m.fid]){M()[k]={key:'f:'+m.fid,auto:false,v:LIB_V};ch=true;return}
      if(m.none||m.fid===null&&!m.gif){M()[k]={key:null,auto:false,none:true,v:LIB_V};ch=true;return}}
    const r=matchName(n),x=!r.key&&pickRec(n);if(x&&LIB.by[x.k]===x){r.key=x.k;r.conf=1;delete r.ask}
    M()[k]={key:r.key,ask:r.ask,conf:r.conf,auto:true,d:1,v:LIB_V,have:LIB.have};ch=true});
  if(ch){save();rerender()}
}
function mediaThumb(name,cls=''){
  const md=guidesOn()&&mediaFor(name);
  if(md&&md.x.imgs[0]) return `<button class="ex-ic thumb tap ${cls}" data-a="openMedia" data-n="${esc(name)}" aria-label="How to do ${esc(name)}"><img class="xm" src="${esc(md.x.imgs[0])}" alt="" loading="lazy"></button>`;
  return `<button class="ex-ic tap ${cls}" data-a="openMedia" data-n="${esc(name)}" aria-label="How to do ${esc(name)}">${I('dumbbell',20)}</button>`;
}
