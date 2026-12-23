/* ---------- Streak: the profile button opens into a fire pill now and then ---------- */
const STREAK_MILES=[3,7,14,21,30,50,75,100];
function streakPeek(n,ms,from){if(!n)return;clearTimeout(streakPeek.t);clearTimeout(streakPeek.t2);
  ui.streakShow={n:from!=null?from:n,until:Date.now()+ms};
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
const FLAME_LINE=`<svg class="flm-l" viewBox="-30 -30 546 710" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="42" stroke-linejoin="round"><path d="${FLAME_D[0]}"/><path d="${FLAME_IN[0]}"/></svg>`;
function flameArt(live){
  const an=(p,d)=>live?`<animate attributeName="d" dur="${d}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.27;.52;.78;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1" values="${[p[0],p[1],p[0],p[2],p[0]].join(';')}"/>`:'';
  return `<svg class="sk-flame" viewBox="-20 -24 526 690" aria-hidden="true"><defs>
   <linearGradient id="skA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sk-1)"/><stop offset=".48" stop-color="var(--sk-2)"/><stop offset="1" stop-color="var(--sk-3)"/></linearGradient>
   <linearGradient id="skB" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".40"/></linearGradient>
   <linearGradient id="skR" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="600"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".85"/><stop offset=".78" stop-color="#fff" stop-opacity=".30"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
   <filter id="skF" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>
   <path id="skP" d="${FLAME_D[0]}">${an(FLAME_D,2.6)}</path><clipPath id="skC"><use href="#skP"/></clipPath></defs>
   <use href="#skP" fill="url(#skA)"/>
   <g clip-path="url(#skC)"><use href="#skP" fill="none" stroke="url(#skR)" stroke-width="34" filter="url(#skF)"/><use href="#skP" fill="none" stroke="url(#skR)" stroke-width="9"/></g>
   <path d="${FLAME_IN[0]}" fill="url(#skB)">${an(FLAME_IN,2.6)}</path></svg>`}
/* a few loose embers: [left %, top %, size, blur, seconds, delay] */
const EMBERS=[[4,44,3,0,7,0],[9,62,8,3,9,2],[24,47,3,0,6,1],[23,72,6,1,8,3],[33,30,7,3,10,1.500],[37,76,3,0,7,4],[66,26,4,0,6.500,.5],[74,74,3,0,8,2.500],[86,40,8,3,9,3.500],[85,62,6,3,10,0],[93,52,4,2,8,1],[60,82,6,3,9,2]];
function streakWeek(){
  const t=todayISO(),dow=(new Date(t+'T12:00').getDay()+6)%7,mon=addDays(t,-dow),done=new Set(S.sessions.map(s=>s.date));let h='';
  for(let i=0;i<7;i++){const d=addDays(mon,i),on=done.has(d),link=on&&i<6&&done.has(addDays(d,1));
    h+=`<div class="sk-d${on?' on':''}${d===t?' now':''}${d>t?' next':''}${link?' lk':''}" style="--i:${i}"><span>${'MTWTFSS'[i]}</span><i>${on?'<svg viewBox="0 0 24 24" width="16" height="16" aria-label="Trained"><path d="M5.500 12.500l4.300 4.300L18.500 8" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>':new Date(d+'T12:00').getDate()}</i></div>`}
  return h;
}
function openStreak(o={}){
  if(ui.stk)return;const s=streaks(),n=s.cur,from=o.from,grew=from!=null&&from<n,out=!n,fin=!!o.finish,len=String(n).length;
  const by=s.last?new Date(addDays(s.last,s.gap)+'T12:00'):null,next=STREAK_MILES.find(m=>m>n);
  const when=by?by.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'short'}):'';
  const note=out?'Finish a workout to light it again.':`Train again by ${when} to keep it.${next?` <span>${next-n} more to reach ${next}.</span>`:''}`;
  const r=document.createElement('div');r.id='stk';r.className=`${fin?'fin':'view'}${grew?' grew':''}${out?' out':''} l${Math.min(len,3)}`;
  r.setAttribute('role','dialog');r.setAttribute('aria-modal','true');r.setAttribute('aria-label',`Streak: ${n} workout${n===1?'':'s'} in a row`);
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pane=(sx,sy)=>`<g transform="scale(${sx} ${sy})"><path d="M-195 -238L0 0L-195 -46Z" fill="url(#skG)"/><path d="M-195 -238L0 0" stroke="url(#skE)" stroke-width="1.100"/><path d="M-195 -46L0 0" stroke="url(#skE)" stroke-width=".8" opacity=".45"/></g>`;
  r.innerHTML=`${fin?'':`<div class="sk-top"><button class="sk-x tap" data-a="streakClose" aria-label="Back"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg></button><b>Streak</b></div>`}
  <div class="sk-em" aria-hidden="true">${EMBERS.map(([x,y,z,b,d,w])=>`<i style="left:${x}%;top:${y}%;width:${z}px;height:${z}px;filter:blur(${b}px);animation-duration:${d}s;animation-delay:-${w}s"></i>`).join('')}</div>
  <div class="sk-hero"><div class="sk-fire"><div class="sk-halo"></div>${[0,1,2,3].map(i=>`<i class="sk-sp s${i}"></i>`).join('')}${flameArt(!calm&&!out)}</div>
   <div class="sk-n">${fin?`<div class="sk-glow"></div><svg class="sk-rays" viewBox="-195 -300 390 600" fill="none" aria-hidden="true"><defs><linearGradient id="skG" gradientUnits="userSpaceOnUse" x1="-195" y1="0" x2="-42" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".27"/><stop offset=".55" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="skE" gradientUnits="userSpaceOnUse" x1="-195" y1="0" x2="-88" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${pane(1,1)}${pane(1,-1)}${pane(-1,1)}${pane(-1,-1)}</svg>`:''}<b class="a">${grew?from||0:n}</b>${grew?`<b class="b">${n}</b>`:''}</div>
   <p class="sk-t">${n===1?'Workout':'Workouts'} in a row</p></div>
  <div class="sk-card"><div class="sk-w">${streakWeek()}</div>${fin?'':`<div class="sk-note">${FLAME_LINE}<p>${note}</p></div>`}</div>
  ${fin?`<button class="sk-go tap" data-a="streakClose">Continue<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.500 5.500L16 12l-6.500 6.500"/></svg></button>`:''}`;
  /* the flame's three tones and the glow come from the accent, so another accent colour still works */
  const c=hexRgb(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()),pw=k=>{const p=c.map(v=>Math.pow(v/255,k)),m=Math.max(...p)||1;return p.map(v=>v/m)},hx=(p,k)=>rgbHex(p.map(v=>Math.round(Math.min(255,v*k))));
  r.style.setProperty('--sk-1',rgbHex(c.map(v=>Math.round(v+(255-v)*.10))));r.style.setProperty('--sk-2',rgbHex(c));r.style.setProperty('--sk-3',hx(pw(2.5),208));
  r.style.setProperty('--sk-g1',hx(pw(2.5),176));r.style.setProperty('--sk-g2',hx(pw(2.9),122));r.style.setProperty('--sk-g3',hx(pw(2.9),50));
  document.body.appendChild(r);ui.stk=r;document.documentElement.classList.add('stk-on');statusBar();ovOpen();
  requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.add('in')));
  if(fin)r.t=setTimeout(()=>{r.classList.add('hit');if(grew)buzz([14,50,26])},650);
}
function closeStreak(fromPop){const r=ui.stk;if(!r)return;ui.stk=null;clearTimeout(r.t);r.classList.remove('in');document.documentElement.classList.remove('stk-on');statusBar();
  setTimeout(()=>{r.remove()},260);if(!fromPop)ovClosed();const f=ui.stkAfter;ui.stkAfter=null;if(f)setTimeout(f,300)}
Object.assign(act,{streakOpen(){buzz(6);openStreak()},streakClose(){closeStreak()}});
/* first open of the day */
setTimeout(()=>{const t=todayISO(),s=streaks();if(!s.cur||S.streakSeen===t||S.ob)return;S.streakSeen=t;save();streakPeek(s.cur,STREAK_MILES.includes(s.cur)?5000:3200)},1100);
