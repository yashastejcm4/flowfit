/* ---------- Streak: the profile button opens into a fire pill now and then ---------- */
const STREAK_MILES=[3,7,14,25,50,75,100,150,200,275,350];
function streakPeek(n,ms,from){if(!n)return;clearTimeout(streakPeek.t);clearTimeout(streakPeek.t2);
  ui.streakShow={n:from!=null?from:n,until:Date.now()+ms};{const f=FLAMES[flameLv(n)],e=document.documentElement.style;e.setProperty('--fl-a',f[3]);e.setProperty('--fl-b',f[2])}
  const paint=()=>document.querySelectorAll('.me-btn').forEach(b=>{b.classList.add('st-on');const x=b.querySelector('.me-st b');if(x)x.textContent=ui.streakShow.n});
  paint();
  if(from!=null&&from!==n)streakPeek.t2=setTimeout(()=>{if(!ui.streakShow)return;ui.streakShow.n=n;document.querySelectorAll('.me-st b').forEach(x=>{x.textContent=n;x.classList.remove('bump');void x.offsetWidth;x.classList.add('bump')});buzz(12)},900);
  streakPeek.t=setTimeout(()=>{ui.streakShow=null;document.querySelectorAll('.me-btn').forEach(b=>b.classList.remove('st-on'))},ms)}
Object.assign(act,{meTap(d){if(ui.streakShow&&Date.now()<ui.streakShow.until){buzz(6);openStreak();return}act.nav({v:'profile'})}});
/* ---------- Streak screen: a glossy flame, the count and this week. Opens when a workout grows the streak, or on a tap. ---------- */
/* One flat, glossy flame. The outline has three poses with the same points, so it can lick gently from one to the next. */
const FLAME_D=['M196 4C262 44 303 112 306 190C308 262 330 308 368 308C402 308 420 276 422 234C466 288 486 346 486 406C486 540 377 648 243 648C109 648 0 540 0 406C0 302 58 236 116 168C156 122 188 70 196 4Z',
 'M222 -10C276 40 306 112 303 194C301 264 326 310 366 309C404 308 428 272 440 222C474 284 486 346 486 406C486 540 377 648 243 648C109 648 0 540 0 406C0 306 66 242 128 172C172 122 210 60 222 -10Z',
 'M176 14C250 46 300 114 308 188C316 262 334 306 370 306C400 306 414 280 410 246C458 292 486 348 486 406C486 540 377 648 243 648C109 648 0 540 0 406C0 298 52 230 106 166C142 122 170 78 176 14Z'];
const FLAME_IN=['M206 288C214 352 268 404 358 406C352 490 304 552 240 552C176 552 128 500 128 434C128 372 164 322 206 288Z',
 'M216 280C220 350 272 402 360 402C354 490 304 552 240 552C176 552 128 500 128 434C128 372 172 318 216 280Z',
 'M198 296C208 356 264 406 356 410C350 492 304 552 240 552C176 552 128 500 128 434C128 374 158 328 198 296Z'];
const FLAME_SVG=`<svg class="flm" viewBox="-20 -14 526 676" aria-hidden="true"><path class="fa" d="${FLAME_D[0]}"/><path class="fb" d="${FLAME_IN[0]}"/></svg>`;
function flameArt(live){
  const an=(p,d)=>live?`<animate attributeName="d" dur="${d}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.27;.52;.78;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1" values="${[p[0],p[1],p[0],p[2],p[0]].join(';')}"/>`:'';
  return `<svg class="sk-flame" viewBox="-20 -24 526 690" aria-hidden="true"><defs>
   <linearGradient id="skA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sk-1)"/><stop offset=".48" stop-color="var(--sk-2)"/><stop offset="1" stop-color="var(--sk-3)"/></linearGradient>
   <linearGradient id="skB" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="var(--sk-i1,#fff)"/><stop offset="1" stop-color="var(--sk-i2,#fff)" stop-opacity="var(--sk-io,.4)"/></linearGradient>
   <linearGradient id="skR" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="600"><stop offset="0" stop-color="var(--sk-rim,#fff)"/><stop offset=".45" stop-color="var(--sk-rim,#fff)" stop-opacity=".85"/><stop offset=".78" stop-color="var(--sk-rim,#fff)" stop-opacity="var(--sk-r1,.3)"/><stop offset="1" stop-color="var(--sk-rim,#fff)" stop-opacity="var(--sk-r2,0)"/></linearGradient>
   <filter id="skF" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
   <path id="skP" d="${FLAME_D[0]}">${an(FLAME_D,2.6)}</path><clipPath id="skC"><use href="#skP"/></clipPath></defs>
   <use href="#skP" fill="url(#skA)"/>
   <g clip-path="url(#skC)"><use href="#skP" fill="none" stroke="url(#skR)" stroke-width="34" filter="url(#skF)"/><use href="#skP" fill="none" stroke="url(#skR)" stroke-width="9"/></g>
   <path d="${FLAME_IN[0]}" fill="url(#skB)">${an(FLAME_IN,2.6)}</path></svg>`}
/* a few loose embers: [left %, top %, size, blur, seconds, delay] */
const EMBERS=[[4,44,3,0,7,0],[9,62,8,3,9,2],[24,47,3,0,6,1],[23,72,6,1,8,3],[33,30,7,3,10,1.500],[37,76,3,0,7,4],[66,26,4,0,6.500,.5],[74,74,3,0,8,2.500],[86,40,8,3,9,3.500],[85,62,6,3,10,0],[93,52,4,2,8,1],[60,82,6,3,9,2]];
/* the next streak medal: which one, how many workouts away, and the day it falls on if you keep to your days */
function streakNext(n){const m=MEDALS.find(x=>x.f==='streak'&&x.id!=='s1y'&&x.n>n);if(!m||!n)return null;const t=todayISO(),D=schedDays();let left=m.n-n,d=S.sessions.some(s=>s.date===t)?addDays(t,1):t;
  for(let i=0;i<400;i++,d=addDays(d,1))if(D.includes(parseISO(d).getDay())&&--left<=0)return {id:m.id,n:m.n,left:m.n-n,day:d};return null}
function streakWeek(nx,n){
  const t=todayISO(),dow=(new Date(t+'T12:00').getDay()+6)%7,mon=addDays(t,-dow),done=new Set(S.sessions.map(s=>s.date));let h='';
  /* the day a streak medal was earned shows that medal, not a tick */
  const won={},got=medalScan().got;MEDALS.forEach(m=>{if(m.f!=='streak')return;if(got[m.id]&&got[m.id].d)won[got[m.id].d]=m.id;if(m.id!=='s1y'&&m.n===n&&done.has(t))won[t]=m.id});
  const sun=addDays(mon,6),far=nx&&nx.day>sun;
  for(let i=0;i<7;i++){const d=addDays(mon,i),on=done.has(d),link=on&&i<6&&done.has(addDays(d,1));
    h+=`<div class="sk-d${on?' on':''}${d===t?' now':''}${d>t?' next':''}${link?' lk':''}" style="--i:${i}"><span>${'MTWTFSS'[i]}</span>${nx&&nx.day===d&&!on?`<span class="sk-md">${mdPlate(nx.id)}</span></div>`:on&&won[d]?`<span class="sk-md won">${mdPlate(won[d])}</span></div>`:`<i>${on?'<svg viewBox="0 0 24 24" width="16" height="16" aria-label="Trained"><path d="M5.500 12.500l4.300 4.300L18.500 8" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>':new Date(d+'T12:00').getDate()}</i></div>`}`}
  /* further away than Sunday: it waits after the week, grey, and gets bigger as it comes closer */
  if(far)h+=`<div class="sk-d mdl-far"><span>·</span><span class="sk-md">${mdPlate(nx.id,0,{style:`width:${Math.round(clamp(40-diffDays(sun,nx.day)*.6,22,38))}px`})}</span></div>`;
  return h;
}
/* the flame changes colour as the streak grows: [from, name, top, middle, bottom] */
const FLAMES=[[1,'amber','#fff0a0','#ffbf2b','#ff7a12'],[14,'orange','#ffd84a','#ff7a1f','#ee3d16'],[25,'red','#ffb04a','#f0353a','#b30d33'],[50,'ember','#ff9a4a','#a8182e','#4f0818'],[75,'violet','#d9c9ff','#7d55ff','#3a1cc0'],[100,'blue','#b5d2ff','#2f62ff','#1429b8'],[150,'sky','#c4f1ff','#2ba4ff','#0b62d8'],[200,'teal','#c5fff6','#1ec4c0','#067a8c'],[275,'emerald','#cfffdc','#22bd72','#067048'],[350,'white gold','#ffffff','#ffe7b0','#f0b64a'],[1e9,'one year','#7a5218','#2a1c12','#3d1a08']];
const flameLv=n=>{if(n>20&&medalScan().now.year>=365)return FLAMES.length-1;let k=0;FLAMES.forEach((f,i)=>{if(n>=f[0])k=i});return k};
function openStreak(o={}){
  if(ui.stk)return;const s=streaks(),n=s.cur,from=o.from,grew=from!=null&&from<n,out=!n,fin=!!o.finish,len=String(n).length;
  const by=s.last?new Date(addDays(s.last,s.gap)+'T12:00'):null,next=null;
  const when=by?by.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'}):'';
  const note=out?'Finish a workout to light it again.':`Train again by ${when} to keep it.`;
  const r=document.createElement('div');r.id='stk';r.className=`${fin?'fin':'view'}${grew?' grew':''}${out?' out':''} l${Math.min(len,3)}`;
  r.setAttribute('role','dialog');r.setAttribute('aria-modal','true');r.setAttribute('aria-label',`Streak: ${n} workout${n===1?'':'s'} in a row`);
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const F=FLAMES[flameLv(n)],nx=streakNext(n);
  r.innerHTML=`${fin?'':`<div class="sk-top"><button class="sk-x tap" data-a="streakClose" aria-label="Back"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg></button><b>Streak</b></div>`}
  <div class="sk-em" aria-hidden="true">${EMBERS.map(([x,y,z,b,d,w])=>`<i style="left:${x}%;top:${y}%;width:${z}px;height:${z}px;filter:blur(${b}px);animation-duration:${d}s;animation-delay:-${w}s"></i>`).join('')}</div>
  <div class="sk-hero"><div class="sk-fire"><div class="sk-halo"></div>${[0,1,2,3].map(i=>`<i class="sk-sp s${i}"></i>`).join('')}${flameArt(!calm&&!out)}</div>
   <div class="sk-n"><b class="a">${grew?from||0:n}</b>${grew?`<b class="b">${n}</b>`:''}</div>
   <p class="sk-t">${n===1?'Workout':'Workouts'} in a row</p></div>
  <div class="sk-card"><div class="sk-w${nx&&nx.day>addDays(weekStart(todayISO()),6)?' w8':''}">${streakWeek(nx,n)}</div>${fin?'':`<div class="sk-note"><p>${note}</p></div>`}</div>
  ${fin?`<button class="sk-go tap" data-a="streakClose">Continue</button>`:''}`;
  r.style.setProperty('--sk-1',F[2]);r.style.setProperty('--sk-2',F[3]);r.style.setProperty('--sk-3',F[4]);if(F[1]==='one year')Object.entries({i1:'#fff0b8',i2:'#ff9a1f',io:1,rim:'#ffcf5e',r1:.8,r2:.65}).forEach(([k,v])=>r.style.setProperty('--sk-'+k,v));
  document.body.appendChild(r);ui.stk=r;document.documentElement.classList.add('stk-on');statusBar();ovOpen();
  requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.add('in')));
  if(fin)r.t=setTimeout(()=>{r.classList.add('hit');if(grew)buzz([14,50,26])},650);
}
function closeStreak(fromPop){const r=ui.stk;if(!r)return;ui.stk=null;clearTimeout(r.t);r.classList.remove('in');document.documentElement.classList.remove('stk-on');statusBar();
  setTimeout(()=>{r.remove()},260);if(!fromPop)ovClosed();const f=ui.stkAfter;ui.stkAfter=null;if(f)setTimeout(f,300)}
Object.assign(act,{streakOpen(){buzz(6);openStreak()},streakClose(){closeStreak()}});
Object.assign(act,{allLifts(){ui.allLifts=!ui.allLifts;buzz(6);render()}});
/* first open of the day */
setTimeout(()=>{const t=todayISO(),s=streaks();if(!s.cur||S.streakSeen===t||S.ob)return;S.streakSeen=t;save();streakPeek(s.cur,STREAK_MILES.includes(s.cur)?5000:3200)},1100);
