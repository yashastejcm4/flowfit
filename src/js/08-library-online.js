/* ---- online extras: wger search (open library) and spelling help from YouTube's search suggestions ---- */
const WG_CAT={8:'Biceps',9:'Legs',10:'Core',11:'Chest',12:'Back',13:'Shoulders',14:'Legs',15:'Other'};
const WG_RES=new Map();
async function wgerSearch(q){
  const k=q.toLowerCase().trim(); if(WG_RES.has(k)) return WG_RES.get(k); if(!online()) return [];
  let out=[];
  for(const lang of ['en','2']){const j=await getJSON([`${MEDIA_SRC.wger}/api/v2/exercise/search/?term=${encodeURIComponent(q)}&language=${lang}`],7000);
    const s=j&&Array.isArray(j.suggestions)?j.suggestions:[]; if(s.length){out=s.map(x=>{const d=x.data||{};const id=d.base_id||d.id;
      return id?{id:String(id),name:x.value||d.name||'',img:d.image?(String(d.image).startsWith('http')?d.image:MEDIA_SRC.wger+d.image):'',mus:WG_CAT[d.category_id]||({Arms:'Biceps',Legs:'Legs',Abs:'Core',Chest:'Chest',Back:'Back',Shoulders:'Shoulders',Calves:'Legs'})[d.category]||'Other',eq:''}:null}).filter(Boolean);break}}
  WG_RES.set(k,out); return out;
}
async function wgerSteps(w){
  if(w.steps&&w.steps.length) return; const j=await getJSON([`${MEDIA_SRC.wger}/api/v2/exerciseinfo/${w.id}/`],8000); if(!j) return;
  const tr=(j.translations||j.exercises||[]).find(t=>t.language===2)||(j.translations||[])[0]; const txt=String(tr&&tr.description||'').replace(/<\/(p|li)>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
  w.steps=txt.split('\n').map(s=>s.trim()).filter(s=>s.length>3).slice(0,8);
  w.eq=(j.equipment||[]).map(e=>e.name).join(', '); if(!w.img&&j.images&&j.images[0])w.img=j.images[0].image;
  if(j.muscles&&j.muscles[0])w.prim=j.muscles.map(m=>m.name_en||m.name);
}
async function spellSuggest(q){if(!online())return null;const t=await nget(`https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(q)}`,{},5000);
  try{const j=JSON.parse(t||'null');let s=j&&j[1]&&j[1][0];if(!s)return null;s=s.replace(/\b(exercise|exercises|workout|form|tutorial|how to|proper|technique|for beginners|at home|gym)\b/gi,' ').replace(/\s+/g,' ').trim();return s&&s.toLowerCase()!==q.toLowerCase()?s:null}catch(e){return null}}
/* ---- add-exercise search: as you type, typo-proof, with a dropdown ---- */
function hl(name,q){const ws=xnorm(q).concat(String(q||'').toLowerCase().split(/\s+/)).filter(w=>w.length>=2);if(!ws.length)return esc(name);
  return esc(name).replace(/[A-Za-z]+/g,m=>{const l=m.toLowerCase();const w=ws.find(w=>l.startsWith(w)||xsing(l)===w);return w?`<mark class="hl">${m.slice(0,Math.min(m.length,Math.max(w.length,2)))}</mark>${m.slice(Math.min(m.length,Math.max(w.length,2)))}`:m})}
const exSugState={q:'',extra:[],fixed:null,busy:false};
function exSugHTML(q){
  q=(q||'').trim(); const own=exerciseNames(), out=[], seen=new Set();
  const ownMus=n=>{for(const d of S.plan)for(const e of d.exercises)if(mkey(e.name)===mkey(n))return e.muscle;return null};
  const QQ=q&&xparse(q),ownHits=q?own.map(n=>[xscore(QQ,xrec({name:n,eqc:'other',imgs:[1],src:'o'}),true)+(mkey(n).startsWith(mkey(q))?.5:0),n]).filter(a=>a[0]>=.7).sort((a,b)=>b[0]-a[0]).slice(0,3).map(a=>a[1]):own.slice(0,4);
  ownHits.forEach(n=>{seen.add(mkey(n));const md=mediaFor(n);out.push({n,m:ownMus(n),own:true,img:md&&md.x.imgs[0]})});
  let fixed=null;
  if(LIB&&q.length>=2){const s=searchLib(q,{prefix:true,limit:10,min:.55});fixed=s.fixed;
    s.res.forEach(({r})=>{if(seen.has(mkey(r.name))||out.length>=9)return;seen.add(mkey(r.name));out.push({n:r.name,m:r.mus,key:r.k,img:r.imgs[0],eq:r.eq,src:r.src})})}
  if(exSugState.q===q){if(!fixed&&exSugState.fixed)fixed=exSugState.fixed;
    exSugState.extra.forEach(x=>{const r=fromWger(x);if(seen.has(mkey(r.name))||out.length>=10)return;seen.add(mkey(r.name));out.push({n:x.name,m:x.mus,key:'w:'+x.id,img:x.img,eq:'',src:'w',w:x})})}
  const head=fixed?`<div class="sug-fix">Showing results for <b>${esc(fixed)}</b></div>`:'';
  if(!out.length) return q?`${head}<p class="faint sm" style="margin:8px 4px 0">${!LIB?'Loading the exercise library…':exSugState.busy?'Searching online…':'No match. Keep your own name: it works the same, and the muscle is filled in for you.'}</p>`:'';
  return head+`<div class="grp flat exlist">${out.map(o=>`<button class="li tap" data-a="pickExName" data-n="${esc(o.n)}" data-m="${esc(o.m||'')}"${o.key?` data-key="${esc(o.key)}"`:''}><span class="ex-ic thumb sm ${o.img?'':'nopic'}">${o.img?`<img class="xm" src="${esc(o.img)}" alt="" loading="lazy">`:I('dumbbell',18)}</span><div class="lt"><b>${hl(o.n,fixed||q)}</b><span>${esc(o.m||'')}${o.own?' · in your plan':o.eq?' · '+esc(o.eq):''}${o.src==='w'?' · wger':''}</span></div></button>`).join('')}</div>`;
}
/* after you stop typing: if the library isn't sure, look online too (wger + spelling help) */
let exSugT=null;
function exSugOnline(q){
  clearTimeout(exSugT); q=(q||'').trim(); if(q.length<3||!online()) return;
  exSugT=setTimeout(async()=>{
    const s=LIB?searchLib(q,{prefix:true,limit:4}):{res:[]}; const strong=s.res.filter(x=>x.sc>=.75).length;
    if(strong>=3) return;
    exSugState.q=q; exSugState.busy=true; exSugState.extra=[]; exSugState.fixed=null;
    let term=s.fixed||q;
    if(!s.res.length||s.res[0].sc<.6){const sp=await spellSuggest(q);if(sp){term=sp;const s2=LIB&&searchLib(sp,{prefix:false,limit:4});if(s2&&s2.res.length&&(!s.res.length||s2.res[0].sc>s.res[0].sc))exSugState.fixed=sp}}
    exSugState.extra=(await wgerSearch(term)).slice(0,5); exSugState.busy=false;
    const i=$('#exName'),b=$('#exSug'); if(i&&b&&i.value.trim()===q){b.innerHTML=exSugHTML(q)}
  },380);
}

/* ---- Form reels: found automatically. Search YouTube for short videos sorted by views, keep only reels whose title names the exercise, play the most-viewed one in a pop-up. Free: Invidious/Piped, or your own key ---- */
const YT_INV=['https://inv.nadeko.net','https://invidious.nerdvpn.de','https://yewtu.be','https://invidious.privacyredirect.com'];
const YT_PIPED=['https://pipedapi.kavin.rocks','https://api.piped.private.coffee','https://pipedapi.adminforge.de'];
   /* Shorts can be up to 3 min */
/* Trusted coaches: evidence-based, form-first. Tier 1 = science first, 2 = solid coaches, 3 = clear form tutorials. Matched on the exact channel name. */
const TRUST=Object.fromEntries([
 ['Jeff Nippard',1],['Renaissance Periodization',1],['Jeremy Ethier',1],['Built With Science',1],['Stronger By Science',1],['Menno Henselmans',1],['Dr. Milo Wolf',1],['Milo Wolf',1],
 ['Eugene Teo',1],['Physionic',1],['Revive Stronger',1],['Barbell Medicine',1],['Squat University',1],['E3 Rehab',1],['Bret Contreras',1],['Biolayne',1],['Layne Norton',1],
 ['3D Muscle Journey',1],['Geoffrey Verity Schofield',1],['Mario Tomic',1],['Sean Nalewanyj',1],['Paul Carter',1],['Lift-Run-Bang',1],['Pak Lee',1],['Dr. Pak',1],
 ['Hypertrophy Coach',2],['Coach Hypertrophy',2],['Juggernaut Training Systems',2],['Calgary Barbell',2],['Alan Thrall',2],['Untamed Strength',2],['Omar Isuf',2],['ATHLEAN-X™',2],['ATHLEAN-X',2],
 ['Pro Physique',2],['Paul Revelia',2],['Ben Pakulski',2],['Mountain Dog Training',2],['John Meadows',2],['Kabuki Strength',2],['Starting Strength',2],['Vitruvian Physique',2],
 ['Natacha Océane',2],['FitnessFAQs',2],['Scott Herman Fitness',3],['Scott Herman',3],['Max Euceda',3],['Bodybuilding.com',3],['Mind Pump TV',3],['Fit Father Project',3],['Garage Strength',3]
].map(([n,t])=>[n.toLowerCase(),t]));
const trustTier=ch=>TRUST[String(ch||'').trim().toLowerCase()]||0;
const TRUST_TOP=['Jeff Nippard','Renaissance Periodization','Jeremy Ethier','Eugene Teo','Squat University','Scott Herman Fitness'];
const GIMMICK=/\b(fail|fails|funny|prank|pov|transformation|react|reaction|challenge|meme|vs\.? girl|gone wrong|motivation|aesthetic|shredded in|day in the life)\b|😂|🤣/i;
const ytKey=()=>{try{return localStorage.getItem('flowfit.ytkey')||''}catch(e){return ''}};
const REELS=()=>S.reels||(S.reels={});
function reelCover(name,title){const A=mtok(name),B=mtok(title);return A.length?A.filter(w=>B.includes(w)||w.length>=4&&B.some(b=>b.length>=4&&lev1(w,b))).length/A.length:0}
/* native request from the phone (Capacitor 7 core HTTP) — lets us read YouTube's own results like the app does */
const nHttp=()=>window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins&&Capacitor.Plugins.CapacitorHttp;
async function nget(url,headers,ms){const H=nHttp();if(!H)return null;
  try{const r=await Promise.race([H.get({url,headers:headers||{},responseType:'text',connectTimeout:ms,readTimeout:ms}),new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms+800))]);
    if(!r||r.status!==200)return null;return typeof r.data==='string'?r.data:JSON.stringify(r.data)}catch(e){return null}}
const YT_UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36','Accept-Language':'en-US,en;q=0.9','Cookie':'CONSENT=YES+1; SOCS=CAI'};
/* YouTube's search page for the same words as the button; every Short there opens with reelWatchEndpoint, so we only take those, in YouTube's order */
async function ytShorts(q){
  const html=await nget(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&hl=en`,YT_UA,9000); if(!html) return [];
  const ids=[], re=/"reelWatchEndpoint":\{[^{}]*?"videoId":"([\w-]{11})"/g; let m;
  while((m=re.exec(html))&&ids.length<12){if(!ids.includes(m[1]))ids.push(m[1])}
  const meta=await Promise.all(ids.slice(0,9).map(id=>nget(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/shorts/'+id)}&format=json`,YT_UA,6000).then(t=>{try{return JSON.parse(t||'{}')}catch(e){return {}}})));
  return ids.slice(0,9).map((id,i)=>{const o=meta[i]||{};return {id,title:o.title||'',ch:o.author_name||'',chUrl:o.author_url||'',chId:'',sec:0,views:0,isShort:true,yt:true,pos:i,tier:trustTier(o.author_name)}});
}
async function reelCandidates(q,sortViews=true){
  const enc=encodeURIComponent(q), key=ytKey(); let out=[];
  if(key){try{
    const r=await fetchT(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoDuration=short&videoEmbeddable=true${sortViews?'&order=viewCount':''}&maxResults=25&q=${encodeURIComponent(q+' #shorts')}&key=${encodeURIComponent(key)}`,8000);
    if(r.ok){const j=await r.json(), ids=(j.items||[]).map(x=>x.id&&x.id.videoId).filter(Boolean);
      if(ids.length){const r2=await fetchT(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails,statistics,snippet&id=${ids.join(',')}&key=${encodeURIComponent(key)}`,8000);
        if(r2.ok){const j2=await r2.json();out=(j2.items||[]).map(x=>{const d=(x.contentDetails&&x.contentDetails.duration||'').match(/PT(?:(\d+)M)?(?:(\d+)S)?/)||[];return {id:x.id,title:x.snippet.title||'',ch:x.snippet.channelTitle||'',chId:x.snippet.channelId||'',sec:(+d[1]||0)*60+(+d[2]||0),views:+(x.statistics&&x.statistics.viewCount)||0}})}}}
  }catch(e){}}
  for(const b of YT_PIPED){if(out.length)break;try{const r=await fetchT(`${b}/search?q=${enc}&filter=videos`,7000);if(!r.ok)continue;const j=await r.json();out=(j.items||[]).filter(x=>x.url&&x.url.includes('v=')&&x.isShort).map(x=>({id:x.url.split('v=')[1].slice(0,11),title:x.title||'',ch:x.uploaderName||'',chId:String(x.uploaderUrl||'').split('/channel/')[1]||'',sec:x.duration||0,views:x.views||0,isShort:true}))}catch(e){}}
  for(const b of YT_INV){if(out.length)break;try{const r=await fetchT(`${b}/api/v1/search?q=${enc}&type=video&duration=short${sortViews?'&sort=views':''}&fields=videoId,title,author,authorId,lengthSeconds,viewCount`,7000);if(!r.ok)continue;const j=await r.json();if(Array.isArray(j))out=j.filter(x=>(x.lengthSeconds||0)>0&&x.lengthSeconds<=60&&/#shorts?\b/i.test(x.title||'')).map(x=>({id:x.videoId,title:x.title||'',ch:x.author||'',chId:x.authorId||'',sec:x.lengthSeconds||0,views:x.viewCount||0,isShort:true}))}catch(e){}}
  for(const b of YT_PIPED){if(out.length)break;try{const r=await fetchT(`${b}/search?q=${enc}&filter=videos`,7000);if(!r.ok)continue;const j=await r.json();out=(j.items||[]).filter(x=>x.url&&x.url.includes('v=')&&x.isShort).map(x=>({id:x.url.split('v=')[1].slice(0,11),title:x.title||'',ch:x.uploaderName||'',chId:String(x.uploaderUrl||'').split('/channel/')[1]||'',sec:x.duration||0,views:x.views||0,isShort:true}))}catch(e){}}
  return out.filter(v=>v&&/^[\w-]{11}$/.test(v.id)&&(v.isShort||v.sec>0&&v.sec<=60)).map(v=>({...v,isShort:true,tier:trustTier(v.ch)}));
}
const isReel=v=>!!v.isShort;   /* true vertical Shorts only */
/* channel preference learned from what you watch: +1 watched to the end, +0.5 unmuted or opened the channel, -1 swiped away in under 3 s */
const RPREF=()=>S.reelPref||(S.reelPref={});
const chKey=ch=>String(ch||'').trim().toLowerCase();
const prefOf=ch=>Math.max(-3,Math.min(3,RPREF()[chKey(ch)]||0));
/* Only teaching reels: the title must say it teaches (how to / form / technique / mistakes / beginner…).
   Someone just doing reps, PRs, heavy sets, pumps, "workout" clips are dropped. */
const TUTOR=/\b(how to|how-to|howto|proper|properly|correct|correctly|form|technique|tutorial|guide|beginners?|mistakes?|cues?|tips?|fix|explained|step[- ]by[- ]step|set ?up|do it right|right way|wrong way|perfect|master|learn|stop doing|common errors?)\b/gi;
const NOTUTOR=/\b(pr|1rm|max out|maxing|heavy|heaviest|insane|beast|pump|grind|ego|vlog|day in the life|full workout|workout routine|back day|chest day|arm day|push day|pull day|leg day|road to|natty|gymtok|lift with me|train with me|\d+\s?(?:kg|kgs|lb|lbs|pounds|plates?))\b/i;
const titleWords=t=>String(t||'').replace(/#\w+/g,' ');
function tutorScore(t){const hits=new Set((String(t||'').replace(/#/g,' ').match(TUTOR)||[]).map(x=>x.toLowerCase().replace(/[- ]/g,'')));return Math.min(3,hits.size)}
/* hard filter only for junk; YouTube's own relevance order decides the rest */
function reelOk(name,v,minCover){
  if(!isReel(v)||GIMMICK.test(v.title)||NOTUTOR.test(titleWords(v.title))) return false;
  const tags=(String(v.title).match(/#\w+/g)||[]).length; if(tags>=5&&!tutorScore(v.title)) return false;
  return reelCover(name,v.title)>=minCover}
/* YouTube's top results first (same order as "Search on YouTube"); small nudges for trusted coaches, channels you like and teaching titles */
/* what we learned about each video for each exercise: your own watching (on this phone) and everyone's ✓/✗ from the shared sheet */
const RVID=()=>S.reelVid||(S.reelVid={});
const myVid=(k,id)=>((RVID()[k]||{})[id])||{};
const crowdOf=(k,id)=>{const c=S.reelCrowd&&S.reelCrowd.k&&S.reelCrowd.k[k];return c&&c[id]||null};
function reelHidden(k,id){const m=myVid(k,id);if(m.vote==='down')return true;if(m.vote==='up')return false;const c=crowdOf(k,id);return !!(c&&c.d>=1&&c.d>c.u)}
function reelExtra(k,v){if(!k)return 0;const m=myVid(k,v.id),c=crowdOf(k,v.id);let x=Math.max(-3,Math.min(3,m.s||0))*0.6;
  if(m.vote==='up')x+=6;
  if(c){x+=c.u*3-c.d*4;if(c.n)x+=Math.max(-1,Math.min(1,((c.w||0)-50)/50))*0.6}
  return x}
const reelScore=(v,k)=>(v.pos!=null?3*(1-Math.min(v.pos,30)/30):0.6)+(v.tier?(4-v.tier)*0.15:0)+prefOf(v.ch)*0.4+(v.tu||0)*0.2+reelExtra(k,v);
function rankReels(names,pool,trustedPool){
  const seen=new Set(), cand=[];
  const add=(v,c)=>{if(seen.has(v.id))return;seen.add(v.id);cand.push({...v,c,tu:tutorScore(v.title)})};
  pool.forEach(v=>{const c=Math.max(...names.map(n=>reelCover(n,v.title)));if(reelOk(names[0],v,0)&&(v.yt||c>=0.5))add(v,c)});
  (trustedPool||[]).forEach(v=>{const c=Math.max(...names.map(n=>reelCover(n,v.title)));if(v.tier&&reelOk(names[0],v,0)&&c>=0.5)add({...v,pos:null},c)});
  cand.sort((a,b)=>reelScore(b)-reelScore(a));
  return cand.slice(0,12).map(v=>({id:v.id,ch:v.ch||'',chId:v.chId||'',chUrl:v.chUrl||'',tier:v.tier||0,views:v.views||0,tu:v.tu||0,pos:v.pos}));
}
function reelStage(name,t){if(ui.reel&&ui.reel.for===name&&ui.reel.state==='loading'){ui.reel.stage=t;const el=$('#reelStage');if(el)el.textContent=t}}
function reelOrder(k,list){const l=list.filter(v=>!reelHidden(k,v.id));
  /* a video someone confirmed for this exercise comes in even if this phone's search didn't find it */
  const c=S.reelCrowd&&S.reelCrowd.k&&S.reelCrowd.k[k];if(c)Object.keys(c).forEach(id=>{const x=c[id];if(x.u>x.d&&x.u>=1&&!l.some(v=>v.id===id)&&!reelHidden(k,id))l.push({id,ch:x.ch||'',chId:'',chUrl:'',tier:trustTier(x.ch),views:0,tu:0,pos:null})});
  l.sort((a,b)=>reelScore(b,k)-reelScore(a,k));return l}
const ytQuery=name=>`${name} exercise form`;
async function findReels(name){
  const k=mkey(name), have=REELS()[k]; if(have&&have.v7&&have.list.length&&Date.now()-(have.at||0)<60*864e5) return reelOrder(k,have.list);
  const md=mediaFor(name), m=M()[k], names=[...new Set([name,aliasFor(name),md&&md.x.name,m&&m.gif&&m.gif.name].filter(Boolean))].slice(0,2);
  const withPos=l=>l.map((v,i)=>({...v,pos:i}));
  reelStage(name,'Searching YouTube Shorts…');
  let pool=await ytShorts(ytQuery(name));   /* YouTube's own Shorts for the same search as the button, in YouTube's order */
  if(rankReels(names,pool).length<8){const more=await ytShorts(`${names[0]} form #shorts`);pool.push(...more.map(v=>({...v,pos:v.pos+10})))}
  if(rankReels(names,pool).length<3){reelStage(name,'Looking for more…');pool.push(...withPos(await reelCandidates(ytQuery(name)+' #shorts',false)).map(v=>({...v,pos:v.pos+15})))}
  let list=rankReels(names,pool);
  if(list.length<3){reelStage(name,'Checking trusted coaches…');
    const per=await Promise.all(TRUST_TOP.map(c=>reelCandidates(`${names[0]} form ${c} #shorts`,false).catch(()=>[])));
    list=rankReels(names,pool,per.flat())}
  if(list.length){REELS()[k]={list,at:Date.now(),v6:1,v7:1,fav:have&&have.fav||null};save()}
  return reelOrder(k,list);
}
/* the player: YouTube with its own controls hidden; our timeline + mute on top; starts muted */
const reelEmbed=id=>`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&cc_load_policy=0&disablekb=1&fs=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
const reelSearchUrl=name=>`https://www.youtube.com/results?search_query=${encodeURIComponent(ytQuery(name))}`;
const ICO_MUTE='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="m22 9-6 6M16 9l6 6"/></svg>';
const ICO_SOUND='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const ICO_YT='<svg width="30" height="21" viewBox="0 0 30 21" aria-hidden="true"><rect width="30" height="21" rx="5" fill="#FF0033"/><path d="M12 6v9l8-4.5z" fill="#fff"/></svg>';
function ytCmd(func,args,box){const b=box||$('#reelVp .reel-box.cur'),f=b&&b.querySelector('iframe');if(f&&f.contentWindow)try{f.contentWindow.postMessage(JSON.stringify({event:'command',func,args:args||[]}),'*')}catch(e){}}
const curReel=()=>{const st=ui.reel;return st&&st.list&&st.list[st.i]||null};
const ytThumb=id=>`https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const reelLoadHTML=st=>`<div class="reel-load"><div class="reel-sh"></div><div class="reel-ld"><span class="reel-spark">${I('coach',16)}</span><span id="reelStage">${esc(st.stage||'Searching reels…')}</span></div><div class="reel-bar"><i></i></div></div>`;
/* one reel layer: blurred thumbnail underneath (so it's never blank), the player on top */
function reelBoxHTML(st,v,cls){return `<div class="reel-box ${cls||''}"><div class="reel-bg" style="background-image:url('${esc(ytThumb(v.id))}')"></div>${`<iframe src="${esc(reelEmbed(v.id))}" title="${esc(st.for)} reel" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>${reelLoadHTML({stage:'Loading…'})}
  <div class="reel-tap" data-a="reelTap"></div><div class="reel-paused" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="#fff"/></svg></div>
  <div class="reel-ui">
    <div class="reel-tl" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100"><div class="reel-track"><i class="reel-tli"></i><b class="reel-knob"></b></div><span class="reel-time"></span></div>
    <div class="reel-ctl"><div class="reel-ctl-l"><button class="reel-mute tap" data-a="reelMute" aria-label="${st.muted===false?'Mute':'Unmute'}">${st.muted===false?ICO_SOUND:ICO_MUTE}</button><button class="reel-spd tap" data-a="reelSpeed" aria-label="Playback speed">${reelRateTxt(st)}</button></div>
    <a class="reel-yt" href="https://www.youtube.com/shorts/${esc(v.id)}" target="_blank" rel="noopener" aria-label="Open on YouTube">${ICO_YT}</a></div></div>`}</div>`.replace('<div class="reel-box ','<div data-id="'+esc(v.id)+'" class="reel-box ')}
const REEL_RATES=[1,1.5,.5];
const reelRateTxt=st=>`${(st&&st.rate)||1}×`.replace('0.5','.5');
function reelSrcHTML(v){return v&&v.ch?`<a class="reel-src tap" data-a="reelCh" href="${esc(v.chUrl?v.chUrl:v.chId?`https://www.youtube.com/channel/${v.chId}`:`https://www.youtube.com/results?search_query=${encodeURIComponent(v.ch)}`)}" target="_blank" rel="noopener"><span class="reel-srcl">Source</span><span class="reel-srcn">${esc(v.ch)}</span>${v.tier?`<span class="reel-ok" title="Evidence-based coach">${I('check',11)}</span>`:''}</a>`:''}
function reelDotsHTML(st){const n=st.list?st.list.length:0;return n>1?st.list.map((x,j)=>`<i class="${j===st.i?'on':''}"></i>`).join(''):''}
function renderReel(){
  document.documentElement.classList.toggle('reel-open',!!ui.reel);
  let r=$('#reelRoot'); if(!r){r=document.createElement('div');r.id='reelRoot';document.body.appendChild(r)}
  const st=ui.reel; if(!st){if(r.firstChild){r.classList.add('out');setTimeout(()=>{if(!ui.reel){r.innerHTML='';r.classList.remove('out')}},240)}return}
  r.classList.remove('out');
  const v=st.state==='ready'&&curReel();
  const inner=st.state==='loading'?`<div class="reel-box cur">${reelLoadHTML(st)}</div>`
    :v?reelBoxHTML(st,v,'cur')
    :`<div class="reel-box cur empty"><p>${online()?'Couldn’t load a reel for this one.':'You’re offline. Reels need internet.'}</p><a class="btn btn-primary tap" href="${esc(reelSearchUrl(st.for))}" target="_blank" rel="noopener">Search on YouTube</a></div>`;
  const shell=r.querySelector('.reel');
  if(!shell){
    r.innerHTML=`<div class="reel-shade" data-a="reelClose"></div><div class="reel" role="dialog" aria-modal="true" aria-label="${esc(st.for)} reel"><div class="reel-vp" id="reelVp">${inner}<div class="reel-dots" id="reelDots">${reelDotsHTML(st)}</div><button class="reel-x tap" data-a="reelClose" aria-label="Close">${I('x',18)}</button><div class="reel-vote" id="reelVote">${reelVoteHTML()}</div></div><div class="reel-srcw" id="reelSrc">${reelSrcHTML(v)}</div></div>`;
  } else {
    const vp=$('#reelVp'); vp.querySelectorAll('.reel-box').forEach(x=>x.remove()); vp.insertAdjacentHTML('afterbegin',inner);
    const nb=vp.querySelector('.reel-box.cur'); nb.classList.add('fadein');
    reelChrome();
  }
  if(v) reelMount();
}
/* source chip + dots follow the current reel, with a soft crossfade */
function reelVoteHTML(){const st=ui.reel,v=st&&st.state==='ready'&&curReel();if(!v)return '';const m=myVid(mkey(st.for),v.id);
  return `<button class="tap rv-up ${m.vote==='up'?'on':''}" data-a="reelVote" data-v="up" aria-label="Right video for this exercise" aria-pressed="${m.vote==='up'}">${I('check',16)}<span>Good</span></button><button class="tap rv-dn" data-a="reelVote" data-v="down" aria-label="Wrong video, show another"><span>Wrong video</span></button>`}
function reelChrome(){const st=ui.reel;if(!st)return;const d=$('#reelDots');if(d)d.innerHTML=reelDotsHTML(st);const rv=$('#reelVote');if(rv)rv.innerHTML=reelVoteHTML();
  const w=$('#reelSrc'), v=st.state==='ready'&&curReel(); if(!w)return; const h=reelSrcHTML(v);
  if(w.dataset.k===(v&&v.id||''))return; w.dataset.k=v&&v.id||''; w.classList.add('swap'); setTimeout(()=>{w.innerHTML=h;w.classList.remove('swap')},140)}
/* start the player in the current layer */
function reelListen(b){const f=b&&b.querySelector('iframe');if(!f||f._l)return;f._l=1;f.addEventListener('load',()=>{try{f.contentWindow.postMessage(JSON.stringify({event:'listening',id:1,channel:'widget'}),'*')}catch(e){}})}
function reelMount(){const st=ui.reel,v=curReel(),b=$('#reelVp .reel-box.cur');if(!st||!v||!b)return;
  st.shown=false;st.dur=b._dur||0;st.cur=0;st.loops=0;st.chTap=false;st.t0=0;st.paused=false;st.wrap=0;b.classList.remove('paused');
  if(st.unmuted==null)st.unmuted=false;
  reelListen(b);
  {const m=b.querySelector('.reel-mute');if(m){m.innerHTML=st.muted===false?ICO_SOUND:ICO_MUTE;m.setAttribute('aria-label',st.muted===false?'Mute':'Unmute')}const x=b.querySelector('.reel-spd');if(x)x.textContent=reelRateTxt(st)}
  if(b._ready){ytCmd('seekTo',[0,true],b);reelApply(b);ytCmd('playVideo',[],b);reelShow()}
  clearTimeout(st.showT); st.showT=setTimeout(()=>reelShow(),7000); tlBind(); reelChrome()}
/* sound and speed follow you from reel to reel */
function reelApply(b){const st=ui.reel;if(!st)return;ytCmd(st.muted===false?'unMute':'mute',[],b);if(st.muted===false)ytCmd('setVolume',[100],b);ytCmd('setPlaybackRate',[st.rate||1],b)}
function reelShow(){const st=ui.reel;if(!st||st.shown)return;st.shown=true;st.t0=Date.now();const b=$('#reelVp .reel-box.cur');if(b)b.classList.add('shown');setTimeout(reelPreload,400)}
/* like Shorts and Reels: keep the one before and the one after loaded and paused on their first frame, so a swipe plays at once */
function reelPreload(){const st=ui.reel,vp=$('#reelVp');if(!st||!vp||!st.list||st.state!=='ready')return;
  vp.querySelectorAll('.reel-box.peek').forEach(p=>{const j=+p.dataset.j;if(Math.abs(j-st.i)!==1||!st.list[j]||st.list[j].id!==p.dataset.id){const f=p.querySelector('iframe');if(f)f.src='about:blank';p.remove()}});
  [st.i+1,st.i-1].forEach(j=>{if(st.list[j])reelPeek(j,j>st.i?1:-1)})}
function tlPaint(f,drag){const st=ui.reel,B=$('#reelVp .reel-box.cur');if(!B)return;const t=B.querySelector('.reel-tli'),k=B.querySelector('.reel-knob'),tm=B.querySelector('.reel-time');if(t)t.style.transform=`scaleX(${f})`;if(k)k.style.left=(f*100)+'%';if(tm&&st&&st.dur)tm.textContent=`${mmss(f*st.dur*1000)} / ${mmss(st.dur*1000)}`;const h=B.querySelector('.reel-tl');if(h){h.classList.toggle('drag',!!drag);h.setAttribute('aria-valuenow',Math.round(f*100))}}
function tlBind(){const B=$('#reelVp .reel-box.cur'),h=B&&B.querySelector('.reel-tl');if(!h||h._b)return;h._b=1;let on=false;
  const frac=e=>{const r=h.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))};
  h.addEventListener('pointerdown',e=>{const st=ui.reel;if(!st||!st.dur)return;on=true;st.drag=true;try{h.setPointerCapture(e.pointerId)}catch(x){}tlPaint(frac(e),true);e.stopPropagation()});
  h.addEventListener('pointermove',e=>{if(on)tlPaint(frac(e),true)});
  const end=e=>{if(!on)return;on=false;const st=ui.reel;if(!st)return;const f=frac(e);st.drag=false;ytCmd('seekTo',[f*st.dur,true]);ytCmd('playVideo');tlPaint(f,false);buzz(6)};
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end)}
/* how you watched this reel → channel preference + Events log */
function reelRow(st,v,o){const at=Date.now(),K=mkey(st.for),m=myVid(K,v.id),pct=st.dur?Math.min(100,Math.round(o.sec/st.dur*100)):'';
  const L=S.reelLog||(S.reelLog=[]);
  const id=o.vote?`${K}:${v.id}:vote`:`${at}-${v.id}`; /* one vote row per phone per video: later votes replace it */
  L.push({at,row:[id,todayISO(),hhmm(at),st.for,K,v.id,v.ch||'',v.tier?'yes':'',(st.i||0)+1,o.vote?'':Math.round(o.sec||0),st.dur?Math.round(st.dur):'',o.vote?'':pct,o.full?'yes':'',o.skip?'yes':'',st.unmuted?'yes':'',st.chTap?'yes':'',o.vote==='up'?'right':o.vote==='down'?'wrong':'',Math.round(reelScore(v,K)*100)/100,'https://youtube.com/shorts/'+v.id]});
  if(L.length>1500)L.splice(0,L.length-1500);syncSoon(8000)}
function reelLearn(how){
  const st=ui.reel, v=curReel(); if(!st||!v||!st.shown) return;
  const seen=st.viewed||(st.viewed=new Set()), again=seen.has(v.id); seen.add(v.id);
  const wall=st.t0?(Date.now()-st.t0)/1000:0, sec=st.dur?Math.min(wall,(st.loops||0)*st.dur+(st.cur||0)):wall, full=st.loops>0||st.dur&&st.cur>=st.dur*0.9, skip=how==='next'&&sec<3&&!full&&!again;
  if(again&&sec<3&&!full&&!st.unmuted&&!st.chTap) return;
  let d=0; if(full)d+=1; if(st.unmuted)d+=0.5; if(st.chTap)d+=0.5; if(skip)d-=1;
  if(d){const P=RPREF(),k=chKey(v.ch);P[k]=Math.max(-3,Math.min(3,(P[k]||0)+d))}
  {const K=mkey(st.for),V=RVID()[K]||(RVID()[K]={}),m=V[v.id]||(V[v.id]={});let dv=0;if(full)dv+=1;else if(sec>=8)dv+=0.5;if(st.unmuted)dv+=0.3;if(st.chTap)dv+=0.3;if(skip)dv-=1;
    m.s=Math.max(-3,Math.min(3,(m.s||0)+dv));m.w=(m.w||0)+sec;m.n=(m.n||0)+1;
    reelRow(st,v,{sec,full,skip,how})}
  const R=REELS()[mkey(st.for)]; if(R&&(full||sec>=8)){const w=R.watch||(R.watch={});w[v.id]=(w[v.id]||0)+sec;R.fav=Object.keys(w).sort((a,b)=>w[b]-w[a])[0]}
  ev('reel',`${st.for} · ${v.ch||'?'}${v.tier?' (trusted)':''} · watched ${Math.round(sec)}s${st.dur?' of '+Math.round(st.dur)+'s':''}${full?' · finished':''}${skip?' · skipped':''}${st.unmuted?' · unmuted':''}${st.chTap?' · opened channel':''} · reel ${st.i+1}/${st.list.length}`);
  save();
}
const REEL_EASE='cubic-bezier(.22,.8,.24,1)';
function reelPeek(j,dir){const st=ui.reel,vp=$('#reelVp');if(!vp||!st.list[j])return null;let p=vp.querySelector(`.reel-box.peek[data-j="${j}"]`);
  if(!p){vp.insertAdjacentHTML('beforeend',reelBoxHTML(st,st.list[j],'peek'));p=vp.querySelector('.reel-box.peek:last-of-type');p.dataset.j=j;p.style.transform=`translateY(${dir*100}%)`;reelListen(p)}
  return p}
function reelBounce(){const b=$('#reelVp .reel-box.cur');if(!b)return;b.style.transition=`transform .32s ${REEL_EASE}`;b.style.transform='';b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge')}
function reelGo(step){const st=ui.reel;if(!st||!st.list||st.sliding)return;const j=st.i+step;
  if(j<0){closeReel();return} if(j>=st.list.length){reelBounce();return}
  reelLearn(step>0?'next':'prev');
  const dir=step>0?1:-1, cur=$('#reelVp .reel-box.cur'), nx=reelPeek(j,dir); if(!cur||!nx){st.i=j;renderReel();return}
  st.sliding=true; void nx.offsetHeight;
  const tr=`transform .38s ${REEL_EASE}`; cur.style.transition=tr; nx.style.transition=tr;
  cur.style.transform=`translateY(${-dir*100}%)`; nx.style.transform='translateY(0)';
  ytCmd('pauseVideo',[],cur); const was=st.i; st.i=j; buzz(8);
  cur.classList.remove('cur');cur.classList.add('peek');cur.dataset.j=was;nx.classList.remove('peek');nx.classList.add('cur');delete nx.dataset.j;
  reelChrome(); reelMount();
  setTimeout(()=>{if(ui.reel!==st)return;st.sliding=false;reelPreload()},390)}
window.addEventListener('message',e=>{
  const st=ui.reel; if(!st||!/youtube(-nocookie)?\.com$/.test((e.origin.split('//')[1]||''))) return;
  let d; try{d=typeof e.data==='string'?JSON.parse(e.data):e.data}catch(x){return} if(!d) return;
  const box=[...document.querySelectorAll('#reelVp .reel-box')].find(b=>{const f=b.querySelector('iframe');return f&&f.contentWindow===e.source});if(!box)return;
  const i=d.info||{},isCur=box.classList.contains('cur');
  if(typeof i.duration==='number'&&i.duration>0)box._dur=i.duration;
  if(d.event==='onReady'){ytCmd('mute',[],box);ytCmd('unloadModule',['captions'],box);ytCmd('unloadModule',['cc'],box);if(isCur)reelApply(box);ytCmd('playVideo',[],box)}
  if(!isCur){   /* a neighbour: once it has a frame, hold it paused at the start */
    if(i.playerState===1&&!box._ready){box._ready=1;ytCmd('pauseVideo',[],box);ytCmd('seekTo',[0,true],box);box.classList.add('shown')}
    return}
  if(i.playerState===1)box._ready=1;
  if(i.playerState===0){ytCmd('seekTo',[0,true]);ytCmd('playVideo')}   /* ended: start over in place, no reload */
  if(i.playerState===1) reelShow();
  if(typeof i.playerState==='number'){st.paused=i.playerState===2;const b=$('#reelVp .reel-box.cur');if(b)b.classList.toggle('paused',st.paused)}
  if(typeof i.duration==='number'&&i.duration>0) st.dur=i.duration;
  if(typeof i.currentTime==='number'&&st.dur){if(!st.drag&&i.currentTime>=st.dur-.35&&Date.now()-(st.wrap||0)>1500){st.wrap=Date.now();ytCmd('seekTo',[0,true]);ytCmd('playVideo')}if(st.cur>st.dur*0.8&&i.currentTime<st.dur*0.2)st.loops++;st.cur=i.currentTime;if(!st.drag)tlPaint(Math.min(1,i.currentTime/st.dur),false)}
});
/* while the exercise page is open: find the video and wake up the player, so Play starts sooner */
function reelWarm(name){if(!online()||typeof inFrame!=='undefined'&&inFrame)return;
  if(!reelWarm.done){reelWarm.done=1;['https://www.youtube-nocookie.com','https://i.ytimg.com','https://www.google.com'].forEach(h=>{const l=document.createElement('link');l.rel='preconnect';l.href=h;document.head.appendChild(l)})}
  clearTimeout(reelWarm.t);reelWarm.t=setTimeout(async()=>{if(ui.sheet!=='media'||ui.mediaFor!==name||ui.reel)return;
    let l=[];try{l=await findReels(name)}catch(e){}const v=l&&l[0];if(!v||ui.reel||ui.sheet!=='media')return;new Image().src=ytThumb(v.id);
    if(reelWarm.player)return;reelWarm.player=1;const f=document.createElement('iframe');f.src=reelEmbed(v.id).replace('autoplay=1','autoplay=0');f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none;border:0;z-index:-1';document.body.appendChild(f);setTimeout(()=>f.remove(),9000)},500)}
async function openReel(name){
  const k=mkey(name), have=REELS()[k], fresh=have&&have.v7&&have.list&&have.list.length&&reelOrder(k,have.list).length; reelCrowdSoon();
  ui.reel={for:name,k,state:fresh?'ready':'loading',list:fresh?reelOrder(k,have.list):null,i:0,stage:fresh?'Loading…':'Searching reels…',muted:true,rate:1}; ovOpen(); renderReel(); buzz(8);
  if(fresh) return;
  const list=online()?await findReels(name):[];
  if(ui.reel&&ui.reel.for===name){ui.reel.state='ready';ui.reel.list=list;ui.reel.i=0;ui.reel.stage='Loading…';renderReel()}
}
async function reelCrowdSoon(force){const u=sheetUrl()||SHEET_BUILTIN,c=S.reelCrowd;if(!online()||!force&&c&&Date.now()-(c.at||0)<6*36e5)return;
  try{const r=await fetchT(u+'?a=reels',9000);const j=await r.json();if(j&&j.ok&&j.k){S.reelCrowd={at:Date.now(),k:j.k};save()}}catch(e){}}
function closeReel(fromPop){if(!ui.reel)return;reelLearn('close');clearTimeout(ui.reel.showT);ui.reel=null;renderReel();if(!fromPop)ovClosed()}
function mediaSheet(){
  const name=ui.mediaFor, k=mkey(name), m=M()[k], yt=`https://www.youtube.com/results?search_query=${encodeURIComponent(ytQuery(name))}`;
  const head=sheetHead('Exercise',esc(name));
  const ytLink=`<div class="ytrow join"><button class="btn tap yt-go" data-a="reelOpen">Play video</button><svg class="yt-neck" viewBox="0 -26 60 52" aria-hidden="true"><path d="M22 -13.6A8.970 8.970 0 0 0 38 -13.600L38 13.600A8.970 8.970 0 0 0 22 13.600Z"/></svg><button class="btn ytplay tap" data-a="reelOpen" tabindex="-1" aria-hidden="true"><i><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.800a1 1 0 0 0 1.500.9l10.200-6.400a1 1 0 0 0 0-1.800L9.500 4.700A1 1 0 0 0 8 5.600z" fill="currentColor"/></svg></i></button></div><a class="link tap yt-more" href="${yt}" target="_blank" rel="noopener">Search on YouTube</a>`;
  if(!guidesOn()) return head+`<div class="sheet-body"><p class="muted" style="margin:0">Exercise guides are turned off in Profile → Settings.</p>${ytLink}</div>`;
  if(ui.mediaState==='loading'||!LIB&&ui.mediaState!=='error') return head+`<div class="sheet-body"><div class="mviewer skel"></div>${skel(4)}</div>`;
  if(!LIB) return head+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">${inFrame?'Exercise pictures load from free online libraries once the app runs on your phone. This web preview blocks other websites.':'Couldn’t reach the exercise library. Check your connection and try again.'}</p>${inFrame?'':`<button class="btn btn-primary btn-block tap" data-a="openMedia" data-n="${esc(name)}">Try again</button>`}${ytLink}</div>`;
  if(ui.mediaPick){
    const q=ui.mediaQ||name;
    return sheetHead('Pick the matching exercise',esc(name),'mediaBack')+`<div class="sheet-body"><div class="srch">${I('search',18)}<input id="mediaQ" class="field" placeholder="Search ${LIB.list.length.toLocaleString()} exercises" value="${esc(ui.mediaQ||name)}" autocomplete="off" aria-label="Search exercises"></div>
      <div class="mlist" id="mlist">${mlistHTML(mpickRes(q),q)}</div>
      <button class="btn btn-ghost btn-block tap" data-a="mediaNone">No picture for this exercise</button></div>`;
  }
  const L=ui.mediaLib, x=L?(ui.mediaKey&&LIB.by[ui.mediaKey]):m&&m.key&&LIB.by[m.key];
  if(L&&!x) return head+`<div class="sheet-body">${libAddHTML(L)}${mTabs(null,L,ytLink,'')}</div>`;
  if(!L&&!x&&m&&!m.none&&(m.ask||[]).length){const opts=m.ask.map(k=>LIB.by[k]).filter(Boolean);
    return head+`<div class="sheet-body"><p style="margin:0;line-height:1.5"><b>Which one is it?</b><span class="muted"> Pick once and it’s remembered.</span></p>
      <div class="mlist">${mlistHTML(opts,name)}</div><button class="btn btn-ghost btn-block tap" data-a="mediaPick">${I('search',16)} Search all exercises</button>${ytLink}</div>`}
  if(!x) return head+`<div class="sheet-body"><p class="muted" style="margin:0">${m&&m.none?'No picture for this exercise.':'No match found in the exercise library.'}</p><button class="btn btn-primary btn-block tap" data-a="mediaPick">Search the library</button>${ytLink}</div>`;
  const pics=x.imgs.slice(0,2), src=SRC_NAME[x.src];
  const xs=x.from||x.src;const credit=xs==='r'?`Exercise data by <a href="https://repdb.co" target="_blank" rel="noopener">RepDB (repdb.co)</a>.`:xs==='w'?`From <a href="https://wger.de" target="_blank" rel="noopener">wger.de</a> (CC-BY-SA 4.0).`:`From free-exercise-db (public domain).`;
  return head+`<div class="sheet-body">
    ${L&&x.name===L.name?'':`<div class="row spread mguide"><span class="sm muted">${L||xnorm(x.name).sort().join()!==xnorm(name).sort().join()?`Guide for ${esc(x.name)}`:'Not the right pictures?'}</span>${L?'':`<button class="link tap" data-a="mediaPick">Change</button>`}</div>`}
    ${L?libAddHTML(L):''}${mTabs(x,L,ytLink,credit)}</div>`;
}
/* "How to do it" (pictures, reel, steps, tips) and "Muscles worked" (which muscles it hits, with pictures) */
function mTabs(x,L,ytLink,credit){
  const t=ui.mTab==='mus'?'mus':'how', pics=x?x.imgs.slice(0,2):[];
  const how=`${pics.length?`<div class="mviewer${(x.from||x.src)==='r'?' rep':''}">${pics.map((p,i)=>`<img class="xm f${i}" src="${esc(p)}" alt="${i?'End':'Start'} position">`).join('')}<span class="msrc">${pics.length>1?'Start and end position':''}</span></div>`:''}
    ${ytLink}
    ${x&&x.steps.length?`<div><div class="flabel">Steps</div><ol class="steps">${x.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`:x&&x.src==='w'?skel(3):`<p class="muted" style="margin:0;line-height:1.5">No pictures or steps for this one yet. Play a reel to see the form.</p>`}
    ${x&&x.tips.length?`<div><div class="flabel">Tips</div><ul class="tips">${x.tips.map(s=>`<li>${esc(s)}</li>`).join('')}</ul></div>`:''}
    ${credit?`<p class="faint" style="margin:0;font-size:12px;line-height:1.5">${credit} Pictures and steps come from the same exercise.</p>`:''}`;
  return `<div class="mseg" role="tablist" data-t="${t}"><i class="seg-ind" aria-hidden="true"></i><button class="tap" role="tab" aria-selected="${t==='how'}" data-a="mTab" data-v="how">How to do it</button><button class="tap" role="tab" aria-selected="${t==='mus'}" data-a="mTab" data-v="mus">Muscles worked</button></div>
    <div class="mpanes" data-t="${t}"><div class="mpane" data-p="how" role="tabpanel"${t==='how'?'':' hidden'}>${how}</div><div class="mpane" data-p="mus" role="tabpanel"${t==='mus'?'':' hidden'}>${musPaneHTML(x,L)}</div></div>`;
}
function musPaneHTML(x,L){
  const src=L&&L.pm?L:x||L, M=xMus(src), g=(L&&L.g)||(x&&x.g)||(x&&G_OF[x.mus])||'', eq=(x&&x.eq)||(L&&L.eq)||'', lvl=x&&x.lvl||'';
  const nm=a=>a.map(m=>MUSN[m].toLowerCase()), list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
  const tile=(m,main)=>`<div class="mtile${main?' main':''}"><span class="mt-pic"><img src="${musPic(m)}" alt="" loading="lazy"></span><b>${MUSN[m]}</b>${main?'<span>Main</span>':''}</div>`;
  if(!M.p.length) return `<div class="mtiles one">${gPic(g)?`<div class="mtile main"><span class="mt-pic"><img src="${gPic(g)}" alt="" loading="lazy"></span><b>${esc(g)}</b><span>Main</span></div>`:''}</div><p class="muted" style="margin:0;line-height:1.5">Detailed muscle info isn’t available for this one yet.</p>`;
  return `<p class="msum">Mainly works your <b>${list(nm(M.p))}</b>.${M.s.length?` Also works your ${list(nm(M.s.slice(0,4)))}.`:''}</p>
    <div><div class="flabel">Main muscles</div><div class="mtiles${M.p.length===1?' one':''}">${M.p.map(m=>tile(m,true)).join('')}</div></div>
    ${M.s.length?`<div><div class="flabel">Also works</div><div class="mtiles sec">${M.s.slice(0,6).map(m=>tile(m,false)).join('')}</div></div>`:''}
    <div class="row wrap" style="gap:6px">${g?`<span class="tk up">${esc(g)}</span>`:''}${eq?`<span class="tk">${esc(eq)}</span>`:''}${lvl?`<span class="tk">${esc(lvl)}</span>`:''}</div>
    <p class="faint" style="margin:0;font-size:12px;line-height:1.5">Muscle pictures by <a href="https://repdb.co" target="_blank" rel="noopener">RepDB (repdb.co)</a>.</p>`;
}
