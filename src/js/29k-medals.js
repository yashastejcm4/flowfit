/* ===== Medals: every one is a weight plate =====
   What you have earned is worked out from your own logs each time, so old workouts count too and nothing needs the internet.
   S.medals = {id:{d: the day, s: the workout}}: the ones you have been shown.
   Only bench press, squat, deadlift and streak medals have a film (www/img/medals/v). MEDAL_FILMS = {film: the second it stops at in the app}.
   What comes after that is the ending people see in the shared video. A medal without a film shows its picture. */
const MD_FAM={show:['Showing up','Every workout you save'],streak:['Streak','Workouts in a row. Rest days don’t break it'],bench:['Bench press','Barbell, 5 reps to earn it'],squat:['Squat','Barbell, 5 reps to earn it'],dead:['Deadlift','Barbell, 5 reps to earn it'],
  club:['Clubs','Your best bench press, squat and deadlift added up'],body:['Bodyweight','Lift your own weight for 5 reps'],best:['New bests','Each time you lift more than ever on an exercise'],total:['Total lifted','Every kilo of every set, added up'],
  pday:['Protein days','Days you reach your protein goal'],pkg:['Protein eaten','All the protein you logged'],meal:['Meals logged','Every meal you add'],goal:['Goals','Finish the goals you set'],secret:['Secret','You find out when you earn one']};
/* id, family, name, how to earn it, what it takes, light around it */
const MEDALS=(()=>{const L=[],A=(f,id,t,s,n,c)=>L.push({id,f,t,s,n,c});
  [1,5,10,20,35,60,90,125,175,250,375,500].forEach(n=>A('show','w'+n,n===1?'First workout':`${n} workouts`,n===1?'Save your first workout':`Save ${n} workouts`,n,'#dcf25b'));
  [[7,'#ffb01f'],[14,'#ff7a2a'],[25,'#ee3340'],[50,'#a8182e'],[75,'#7d55ff'],[100,'#2f62ff'],[150,'#2ba4ff'],[200,'#1ec4c0'],[275,'#22bd72'],[350,'#ffe0a0']].forEach(([n,c])=>A('streak','s'+n,`${n} in a row`,`Do ${n} workouts without breaking your streak`,n,c));
  A('streak','s1y','1 year','Keep your streak alive for a whole year',365,'#ff9a1f');
  const WC={40:'#c9ced6',60:'#22b35b',80:'#ffc61a',100:'#1f66ff',120:'#f0322e',140:'#8238f5',160:'#ff7a1f',180:'#d9a52c',220:'#e9b93a',260:'#b8162a'};
  [['bench','Bench press',[40,60,80,100,120,140,160]],['squat','Squat',[40,60,80,100,120,140,180,220]],['dead','Deadlift',[60,100,120,140,180,220,260]]].forEach(([f,l,W])=>W.forEach(w=>A(f,f+w,`${l} ${w} kg`,`${l} ${w} kg for 5 reps`,w,WC[w])));
  [['c500lb','500 lb club',226.8,'#b86f38'],['c300','300 kg club',300,'#b9c0c9'],['c400','400 kg club',400,'#2fa6e8'],['c1000lb','1000 lb club',453.6,'#f2bd42'],['c500','500 kg club',500,'#e8322c'],['c600','600 kg club',600,'#1fb56c'],['c1500lb','1500 lb club',680.4,'#f2bd42']].forEach(([i,t,n,c])=>A('club',i,t,`Best bench press, squat and deadlift: ${Math.ceil(n)} kg together`,n,c));
  A('club','plates','Plate club','Overhead press 60 kg, bench press 100, squat 140, deadlift 180',4,'#dcf25b');
  [['bw1','bench',1,'1× your weight','Bench press your own weight for 5 reps'],['bw2','squat',1.5,'1½× your weight','Squat 1½ times your weight for 5 reps'],['bw3','dead',2,'2× your weight','Deadlift twice your weight for 5 reps']].forEach(([i,l,x,t,s])=>{A('body',i,t,s,x,'#d88a4a');L.at(-1).l=l});
  [1,10,25,50,100].forEach(n=>A('best','b'+n,n===1?'First new best':`${n} new bests`,n===1?'Lift more than before on any exercise':`Beat your own best ${n} times`,n,'#8fd3ff'));
  [['t5k',5e3,'5,000'],['t10k',1e4,'10,000'],['t25k',2.5e4,'25,000'],['t50k',5e4,'50,000'],['t1l',1e5,'1 lakh'],['t2l',2e5,'2 lakh'],['t3l',3e5,'3 lakh'],['t5l',5e5,'5 lakh'],['t10l',1e6,'10 lakh'],['t20l',2e6,'20 lakh']].forEach(([i,n,t])=>A('total',i,`${t} kg lifted`,`Lift ${t} kg in all your workouts together`,n,'#d2d7de'));
  [1,7,14,30,60,100,200,365].forEach(n=>A('pday','p'+n,n===1?'Protein goal':`${n} protein days`,n===1?'Reach your protein goal for a day':`Reach your protein goal on ${n} days`,n,'#9ad65a'));
  [1,5,10,25,50].forEach(n=>A('pkg','g'+n,`${n} kg of protein`,`Log ${n} kg of protein in total`,n,'#ffe04a'));
  [1,50,100,250,500,1000].forEach(n=>A('meal','m'+n,n===1?'First meal':`${n.toLocaleString('en-IN')} meals`,n===1?'Log your first meal':`Log ${n.toLocaleString('en-IN')} meals`,n,'#35d0a6'));
  [1,3,5].forEach(n=>A('goal','goal'+n,n===1?'Goal reached':`${n} goals`,n===1?'Finish a goal you set':`Finish ${n} goals`,n,'#ffffff'));A('goal','all','Every muscle','Train every muscle in one week',VGROUPS.length,'#ff5f24');
  [['early','Early bird','Trained before 6 am','#ffc24a'],['night','Night owl','Trained after 10 pm','#8fa8ff'],['newyear','New Year','Trained on 1 January','#ffe9a8'],['anniv','Anniversary','Trained a year after your first workout','#ff8a5c'],['reps','300 reps','300 reps in one workout','#7fe6a4'],['tonnes','10,000 kg','10,000 kg in one workout','#6fd6ff'],['three','3 new bests','3 new bests in one workout','#ff6a5c'],['legs','4 leg days','4 leg days in one month','#dcf25b'],['back','Welcome back','Back after 2 weeks away','#7be0c3']].forEach(([i,t,s,c])=>A('secret',i,t,s,1,c));
  return L})();
const MD_BY=Object.fromEntries(MEDALS.map(m=>[m.id,m])),MD_FOOD=['pday','pkg','meal'],MD_STICK=['streak','body','pday','goal','secret'];
const mdFilm=id=>{const m=MD_BY[id],k=m&&{bench:'bench-'+m.n,squat:'squat-'+m.n,dead:'deadlift-'+m.n,streak:'streak-'+id}[m.f];return k&&MEDAL_FILMS[k]?`img/medals/v/${k}.mp4`:''};
const mdStop=id=>MEDAL_FILMS[(mdFilm(id).match(/([^/]+)\.mp4$/)||[])[1]]||0;
const mdPic=(id,v='')=>`img/medals/${id}${v}.webp`;
/* the barbell lift an exercise counts for */
const mdLift=n=>{n=n||'';if(/dumbbell|\bdb\b|smith|machine|kettlebell|goblet|cable|band|landmine|incline|decline|close.?grip|reverse|floor|single|one.?(arm|leg)|split|hack|belt|sissy|jump|pistol|sumo squat|zercher|cossack|spanish|pendulum|front|overhead squat|romanian|\brdl\b|stiff|trap|hex|snatch|body.?weight|air squat|wall/i.test(n))return '';
  return /bench ?press|^\s*(flat )?bench\s*$/i.test(n)?'bench':/squat/i.test(n)?'squat':/dead ?lift/i.test(n)?'dead':/overhead press|military press|barbell shoulder press|\bohp\b/i.test(n)?'press':''};
/* everything earned so far, with its day, and how far along the rest are */
function medalScan(){
  const got={},now={show:0,streak:0,year:0,bench:0,squat:0,dead:0,b1:0,s1:0,d1:0,p1:0,best:0,total:0,pday:0,pkg:0,meal:0,goal:0,all:0},hit=(id,d,s)=>{if(!got[id])got[id]=s?{d,s}:{d}};
  const upTo=(f,v,d,s)=>{for(const m of MEDALS)if(m.f===f&&/\d$/.test(m.id+'')&&v>=m.n-.01)hit(m.id,d,s)};
  const SS=sorted().filter(s=>!s.demo),W=[...S.profile.weights].filter(w=>!w.demo).sort((a,b)=>a.date<b.date?-1:1),bw=d=>{let k=W[0]?W[0].kg:0;for(const w of W){if(w.date>d)break;k=w.kg}return k};
  const top={},week={},legs={},gap=streaks().gap;let prev=null,run=0,from=null;
  for(const s of SS){const d=s.date,id=s.id;let reps=0,prs=0,leg=0;
    now.show++;upTo('show',now.show,d,id);
    if(d!==prev){if(prev&&diffDays(prev,d)>=14)hit('back',d,id);if(prev&&diffDays(prev,d)<=gap)run++;else{run=1;from=d}upTo('streak',run,d,id);if(diffDays(from,d)>=365)hit('s1y',d,id);prev=d}
    const wk=week[weekStart(d)]||(week[weekStart(d)]=new Set());
    for(const e of s.exercises){const k=e.name.toLowerCase(),t=Math.max(0,...e.sets.map(x=>+x.w||0)),l=mdLift(e.name);
      if(top[k]!==undefined&&t>top[k]){now.best++;prs++}if(top[k]===undefined||t>top[k])top[k]=t;
      if(!isTime(e.name))e.sets.forEach(x=>reps+=+x.r||0);if(e.muscle==='Legs')leg+=e.sets.length;wk.add(e.muscle);
      if(l){const a=Math.max(0,...e.sets.filter(x=>x.r>=5).map(x=>+x.w||0)),b=Math.max(0,...e.sets.filter(x=>x.r>=1).map(x=>+x.w||0)),o={bench:'b1',squat:'s1',dead:'d1',press:'p1'}[l];now[o]=Math.max(now[o],b);
        if(l!=='press'){now[l]=Math.max(now[l],a);upTo(l,now[l],d,id);const m=MEDALS.find(x=>x.l===l),kg=bw(d);if(kg&&a>=kg*m.n-.01)hit(m.id,d,id)}}}
    upTo('best',now.best,d,id);
    const v=sessVol(s);now.total+=v;for(const m of MEDALS)if(m.f==='total'&&now.total>=m.n)hit(m.id,d,id);
    if(now.b1&&now.s1&&now.d1){for(const m of MEDALS)if(m.f==='club'&&m.id!=='plates'&&now.b1+now.s1+now.d1>=m.n-.3&&!got[m.id]){hit(m.id,d,id);got[m.id].l=[now.b1,now.s1,now.d1,now.p1]}}
    now.plates=(now.p1>=59.9)+(now.b1>=99.9)+(now.s1>=139.9)+(now.d1>=179.9);if(now.plates===4&&!got.plates){hit('plates',d,id);got.plates.l=[now.b1,now.s1,now.d1,now.p1]}
    if(VGROUPS.every(g=>wk.has(g)))hit('all',d,id);
    const h=s.start?new Date(s.start).getHours():12;if(h>=3&&h<6)hit('early',d,id);if(h>=22||h<3)hit('night',d,id);if(d.slice(5)==='01-01')hit('newyear',d,id);
    if(d.slice(5)===SS[0].date.slice(5)&&d>SS[0].date)hit('anniv',d,id);if(reps>=300)hit('reps',d,id);if(v>=1e4)hit('tonnes',d,id);if(prs>=3)hit('three',d,id);
    if(leg>=6){const L=legs[d.slice(0,7)]||(legs[d.slice(0,7)]=new Set());L.add(d);if(L.size>=4)hit('legs',d,id)}}
  now.streak=streaks().cur;now.year=now.streak&&from?diffDays(from,todayISO()):0;now.all=(week[weekStart(todayISO())]||new Set()).size;now.club=now.b1&&now.s1&&now.d1?now.b1+now.s1+now.d1:0;now.kg=bw(todayISO());
  if(S.food&&Array.isArray(S.food.items)){const P={},G=+(S.food.goals||{}).p||0;let p=0;[...S.food.items].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).forEach(x=>{now.meal++;p+=(+x.p||0)/1000;upTo('meal',now.meal,x.date);upTo('pkg',p,x.date);const w=P[x.date]||0;P[x.date]=w+(+x.p||0);if(G&&w<G&&P[x.date]>=G){now.pday++;upTo('pday',now.pday,x.date)}});now.pkg=p}
  (S.goals||[]).filter(g=>g.how==='done').forEach(g=>{now.goal++;upTo('goal',now.goal,g.over)});
  /* these can't be lost to a changed setting (days a week, protein goal, weight), only by deleting the workout */
  Object.entries(S.medals||{}).forEach(([id,x])=>{const m=MD_BY[id];if(m&&!got[id]&&MD_STICK.includes(m.f)&&(!x.s||S.sessions.some(s=>s.id===x.s)))got[id]=x});
  return {got,now}}
const mdHasFood=()=>aiOn()||!!(S.food&&S.food.items&&S.food.items.length);
/* Flowfit Dev only: every medal can be opened, played and shared. What you have really earned (S.medals) stays as it is,
   so a real medal still gets its moment after a workout */
const mdFree=()=>DEV&&S.settings.allMedals===true;
function mdGot(){const r=medalScan();if(mdFree())MEDALS.forEach(m=>{if(!r.got[m.id])r.got[m.id]={test:1}});return r}
const mdList=()=>mdHasFood()||mdFree()?MEDALS:MEDALS.filter(m=>!MD_FOOD.includes(m.f));
/* new since last time; remembers them */
function medalTake(){const {got}=medalScan(),old=S.medals||{},neu=Object.keys(got).filter(id=>!old[id]&&(mdHasFood()||!MD_FOOD.includes(MD_BY[id].f)));S.medals=got;save();return neu}
/* how far along: [share, words] */
function mdProg(m,now){const u=U(),kg=x=>`${fmtW(x)} ${u}`,n=x=>Math.floor(x).toLocaleString('en-IN');let v=now[m.f]||0,t;
  if(m.id==='s1y'){v=now.year;t=`${v} of 365 days`}
  else if(m.id==='all'){v=now.all;t=`${v} of ${m.n} muscles this week`}
  else if(m.id==='plates'){v=now.plates||0;t=`${v} of 4 lifts`}
  else if(m.f==='club')t=v?`${kg(v)} of ${kg(m.n)}`:'Log all three lifts first';
  else if(m.f==='body'){const k=now.kg||0;v=k?now[m.l]/k:0;t=k?`${kg(now[m.l])} of ${kg(k*m.n)}`:'Add your weight first'}
  else if(MD_FILMF.includes(m.f)&&m.f!=='streak')t=`${kg(v)} of ${kg(m.n)}`;
  else if(m.f==='total')t=`${n(v)} of ${n(m.n)} kg`;
  else if(m.f==='pkg')t=`${v.toFixed(1)} of ${m.n} kg`;
  else t=`${n(v)} of ${n(m.n)}`;
  return [clamp(v/m.n,0,.99),t]}
const MD_FILMF=['bench','squat','dead','streak'];

/* ---- drawing ---- */
const mdRing=(k,w=5)=>`<svg class="md-ring" viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="196" fill="none" stroke="rgba(255,255,255,.09)" stroke-width="${w}"/>${k>.004?`<circle cx="200" cy="200" r="196" fill="none" stroke="#dcf25b" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(1231.5*k).toFixed(1)} 2000" transform="rotate(-90 200 200)"/>`:''}</svg>`;
function mdPlate(id,k,o={}){const m=MD_BY[id],own=k==null,my=!own&&m.f==='secret';
  return `<span class="md-pl"${o.style?` style="${o.style}"`:''}><img src="${own?mdPic(id,o.big?'-l':''):mdPic(my?'q':id,'-g')}" alt="${own?esc(m.t)+' medal':my?'Secret medal':esc(m.t)+' medal, not earned yet'}" ${o.big?'':'loading="lazy"'} decoding="async" draggable="false">${own||my?'':mdRing(k)}</span>`}
const MD_BACK=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>`;
const mdTop=(t,r='')=>`<div class="md-top"><button class="md-x tap" data-a="mdClose" aria-label="Back">${MD_BACK}</button><b>${t}</b>${r}</div>`;
/* full pages on top of the app, always dark like the streak page. The phone's back button closes the top one */
function mdLayer(cls,label,html){const r=document.createElement('div');r.className='mdl '+cls;r.setAttribute('role','dialog');r.setAttribute('aria-modal','true');r.setAttribute('aria-label',label);r.innerHTML=html;document.body.appendChild(r);
  (ui.mdl||(ui.mdl=[])).push(r);document.documentElement.classList.add('mdl-on');statusBar();ovOpen();requestAnimationFrame(()=>requestAnimationFrame(()=>r.classList.add('in')));return r}
function mdClose(fromPop){const r=ui.mdl&&ui.mdl.pop();if(!r)return;clearTimeout(r.t);r.querySelectorAll('video').forEach(v=>v.pause());r.classList.remove('in');if(r.bye)r.bye();if(!ui.mdl.length)document.documentElement.classList.remove('mdl-on');statusBar();setTimeout(()=>r.remove(),260);if(!fromPop)ovClosed();if(r.nextUp)setTimeout(r.nextUp,300)}

/* all medals: the ones you have to swipe through, the three you're closest to, then every kind as a small card. A card opens its own page */
const MD_GR=[['Training',['show','streak','total','secret']],['Strength',['best','bench','squat','dead','club','body']],['Food and goals',['pday','pkg','meal','goal']]];
const mdGo=(m,now)=>{const n=x=>Math.ceil(x).toLocaleString('en-IN'),v=now[m.f]||0;return m.f==='total'?`${n(m.n-v)} kg to go`:/^(show|streak|best|pday|meal|goal)$/.test(m.f)&&!['s1y','all'].includes(m.id)&&m.n>v?`${n(m.n-v)} to go`:mdProg(m,now)[1]};
const mdDayS=d=>parseISO(d).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function mdAll(){const {got,now}=mdGot(),L=mdList(),E=L.filter(m=>got[m.id]&&!got[m.id].test).sort((a,b)=>(got[a.id].d||'')<(got[b.id].d||'')?1:-1),
    N=L.filter(m=>(!got[m.id]||got[m.id].test)&&m.f!=='secret').map(m=>[m,mdProg(m,now)[0]]).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const r=mdLayer('md-all','Medals',`${mdTop('Medals',`<span class="md-n">${E.length} of ${L.length}</span>`)}<div class="md-scroll">
   ${E.length?`<div class="md-sw">${E.map((m,i)=>`<button class="md-sl tap" data-a="mdOpen" data-id="${m.id}" aria-label="${esc(m.t)}, earned ${mdDay(got[m.id].d)}" style="--c:${m.c}"><i aria-hidden="true"></i><img src="${mdPic(m.id,'-l')}" alt="" width="180" height="180" ${i>2?'loading="lazy"':''} decoding="async" draggable="false"><span><b>${esc(m.t)}</b><em>${mdDay(got[m.id].d)}</em></span></button>`).join('')}</div>`:''}
   <h2 class="md-h2">Up next</h2><div class="md-box">${N.map(([m,k])=>`<button class="md-up tap" data-a="mdOpen" data-id="${m.id}"><img src="${mdPic(m.id,'-g')}" alt="" width="56" height="56" decoding="async"><span><span class="md-ul"><b>${esc(m.t)}</b><em>${mdGo(m,now)}</em></span><i class="md-bar" aria-hidden="true"><i style="width:${Math.max(k?2:0,Math.round(k*100))}%"></i></i></span></button>`).join('')}</div>
   ${MD_GR.map(([t,F])=>{F=F.filter(f=>L.some(m=>m.f===f));return F.length?`<h2 class="md-h2">${t}</h2><div class="md-gr">${F.map(f=>{const g=L.filter(m=>m.f===f),e=g.filter(m=>got[m.id]),q=[...e.slice(-1),...g.filter(m=>!got[m.id])].slice(0,3);
      return `<button class="md-t tap" data-a="mdFam" data-f="${f}" aria-label="${MD_FAM[f][0]}, ${e.length} of ${g.length}"><span class="md-fan" aria-hidden="true">${q.map(m=>`<img src="${got[m.id]?mdPic(m.id):mdPic(f==='secret'?'q':m.id,'-g')}" alt="" loading="lazy" decoding="async">`).reverse().join('')}</span><b>${MD_FAM[f][0]}</b><em>${e.length} of ${g.length}</em></button>`}).join('')}</div>`:''}).join('')}</div>`);
  /* the medal in the middle is full size and lit; its neighbours sit back */
  const w=r.querySelector('.md-sw');if(w){const B=[...w.children];let q=0;const draw=()=>{q=0;const x=w.scrollLeft/196;B.forEach((e,i)=>{const d=Math.min(1,Math.abs(x-i));if(e._d===d)return;e._d=d;e.style.setProperty('--d',d.toFixed(3))})};w.addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(draw)},{passive:true});draw()}}
/* one kind of medal, all of them: earned in colour with the day, the next one with its ring, the rest in grey */
function mdFamPage(f){const {got,now}=mdGot(),g=mdList().filter(m=>m.f===f),n=g.filter(m=>got[m.id]).length,nx=f==='secret'?null:g.find(m=>!got[m.id]);
  mdLayer('md-fam',MD_FAM[f][0],`${mdTop(MD_FAM[f][0],`<span class="md-n">${n} of ${g.length}</span>`)}<div class="md-scroll"><p class="md-fs">${MD_FAM[f][1]}</p><div class="md-g3">${g.map(m=>{const e=got[m.id],my=!e&&f==='secret',k=m===nx?mdProg(m,now)[0]:0;
    return `<button class="md-c tap${e||m===nx?'':' off'}" data-a="mdOpen" data-id="${m.id}">${e||my?mdPlate(m.id,e?null:0):`<span class="md-pl"><img src="${mdPic(m.id,'-g')}" alt="" loading="lazy" decoding="async" draggable="false">${k?mdRing(k,9):''}</span>`}<b>${my?'Secret':esc(MD_SHORT(m))}</b><em>${e?e.d?mdDayS(e.d):'':m===nx?mdGo(m,now):''}</em></button>`}).join('')}</div></div>`)}
const MD_SHORT=m=>/^(bench|squat|dead)$/.test(m.f)?`${m.n} kg`:m.f==='total'?m.t.replace(' lifted',''):m.f==='pday'&&m.n>1?`${m.n} days`:m.f==='pkg'?`${m.n} kg`:m.f==='body'?m.t.replace('your weight','you'):m.t;

/* Android draws a big grey play button on a video that has not started, unless it has a poster: this one is empty */
const NO_POSTER='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
/* the plate itself: its film if it has one, else its picture */
function mdHero(id,play){const f=mdFilm(id),m=MD_BY[id],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(mdLive(id))return mdImg(id);
  return `<div class="md-glow" style="background:radial-gradient(closest-side,${m.c}42 0,${m.c}1c 42%,${m.c}07 72%,transparent 100%)"></div>${f&&!calm?`<video class="md-film" src="${f}" poster="${NO_POSTER}" muted playsinline preload="auto" ${play?'autoplay':''} data-a="mdPlay" aria-label="${esc(m.t)}. Tap to play again"></video>`:`<div class="md-big">${mdPlate(id,null,{big:1})}</div>`}`}
/* a film that can't play is swapped for the picture */
function mdWatch(r,id){if(r.querySelector('.md-lit')){mdLight(r,id);return}const v=r.querySelector('video');if(!v)return;v.addEventListener('error',()=>{const d=document.createElement('div');d.className='md-big';d.innerHTML=mdPlate(id,null,{big:1});v.replaceWith(d)});/* in the app it stops when the plate faces you */
  const end=mdStop(id),look=()=>{if(!v.isConnected)return;if(end&&!v.paused&&v.currentTime>=end){v.pause()}if(v.paused&&v.currentTime>=end)return v.dataset.on='';again()},again=()=>v.requestVideoFrameCallback?v.requestVideoFrameCallback(look):requestAnimationFrame(look);
  v.addEventListener('play',()=>{if(v.dataset.on)return;v.dataset.on=1;again()});v.addEventListener('timeupdate',()=>{if(end&&!v.paused&&v.currentTime>=end+.05){v.pause()}});
  const p=v.play();if(p&&p.catch)p.catch(()=>{})}
const mdDay=d=>parseISO(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
const mdSub=m=>/^(bench|squat|dead)$/.test(m.f)?'For 5 reps':m.s;
/* the line under the name: your lifts for a club, how long it took for workouts */
const mdMid=(m,g)=>mdLive(m.id)?m.f==='club'?mdThree(m,g):'<p class="md-span"></p>':'';
const mdBtns=(id,go)=>`<div class="md-go"><button class="md-b tap" data-a="mdShare" data-id="${id}">Share</button>${go?`<button class="md-b lime tap" data-a="mdNext">Continue</button>`:''}</div>`;
function mdOpen(id){const {got,now}=mdGot(),m=MD_BY[id],g=got[id];if(!m)return;
  if(g){const s=S.sessions.find(x=>x.id===g.s),r=mdLayer('md-one',m.t,`${mdHero(id,1)}${mdTop('')}<div class="md-foot"><h1>${esc(m.t)}</h1>${mdMid(m,g)||`<p>${esc(mdSub(m))}</p>`}<p class="md-d">${g.test?'Unlocked for testing':mdDay(g.d)}${s?` · ${esc(s.dayName)}`:''}</p>${mdBtns(id)}</div>`);mdWatch(r,id);return}
  const my=m.f==='secret',[k,t]=my?[0,'']:mdProg(m,now);
  mdLayer('md-one md-lock',my?'Secret medal':m.t,`<div class="md-big">${mdPlate(id,0,{big:1})}</div>${mdTop('')}<div class="md-foot"><h1>${my?'Secret medal':esc(m.t)}</h1><p>${my?'Keep training. You’ll find out what it is when you earn it.':esc(mdSub(m))}</p></div>${my?'':`<div class="md-left"><div><b>${t}</b>${(q=>q===t?'':`<span>${q}</span>`)(mdGo(m,now))}</div><i class="md-bar"><i style="width:${Math.max(k?2:0,Math.round(k*100))}%"></i></i></div>`}`)}

/* new medals after a workout: the lifts and the streak play their film, one after the other. The rest are listed on the last screen */
function mdUnlock(ids,after){const L=ids.map(i=>MD_BY[i]).filter(Boolean),top=f=>L.filter(m=>m.f===f).at(-1),films=['streak','bench','squat','dead'].map(top).filter(Boolean),one=['club','body','show','total','goal','secret','best','pday','pkg','meal'].map(top).filter(Boolean)[0],
    Q=films.length?films:one?[one]:[];if(!Q.length){after&&after();return}
  const rest=L.filter(m=>!Q.includes(m)).reverse();let i=0;
  const step=()=>{const m=Q[i],last=i===Q.length-1,x=last?rest:[],r=mdLayer('md-one md-new','New medal: '+m.t,`${mdHero(m.id,1)}<div class="md-foot"><p class="md-k">New medal</p><h1>${esc(m.t)}</h1>${mdMid(m,medalScan().got[m.id])||`<p>${esc(m.f==='secret'?m.s+'. This one was a secret':m.f==='streak'?'You kept it going':mdSub(m))}</p>`}
      ${x.length?`<div class="md-also"><span>${x.slice(0,4).map(y=>mdPlate(y.id)).join('')}</span><p>${x.length===1?`<b>${esc(x[0].t)}</b>You earned this one too`:`<b>${x.length} more medals</b>You earned these too`}</p></div>`:''}${mdBtns(m.id,1)}</div>`);
    mdWatch(r,m.id);r.nextUp=()=>{i++;i<Q.length?step():after&&after()};buzz([14,50,26])};step()}
/* the first time: what your old workouts already earned, on one screen */
function mdHello(ids){const L=ids.map(i=>MD_BY[i]).filter(Boolean),pick=L.slice().sort((a,b)=>(mdFilm(b.id)?1:0)-(mdFilm(a.id)?1:0)).slice(0,9);
  mdLayer('md-hello','Your medals',`<div class="md-hi"><p class="md-k">New in the app</p><h1>You already have ${L.length} medal${L.length===1?'':'s'}</h1><p>Your old workouts count too.</p><div class="md-grid">${pick.map(m=>mdPlate(m.id)).join('')}</div></div><div class="md-go"><button class="md-b tap" data-a="mdNext">Close</button><button class="md-b lime tap" data-a="mdSee">See all medals</button></div>`)}

/* ---- sharing: the film as it is, or a picture made for a story ---- */
async function mdOut(blob,name){const C=window.Capacitor,P=C&&C.Plugins||{};
  if(isNative()&&P.Filesystem&&P.Share){const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});
    await P.Filesystem.writeFile({path:name,data:b64,directory:'CACHE',recursive:true});const {uri}=await P.Filesystem.getUri({path:name,directory:'CACHE'});
    try{await P.Share.share({files:[uri],dialogTitle:'Share your medal'})}catch(e){if(!/cancel/i.test(String(e&&e.message||e)))throw e}return}
  const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')throw e}return}
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
/* what the shared picture says and its colours: [page, text]. The page takes the plate's own colour */
const MD_COL=(()=>{const o={},W='#ffffff',G='#ffd76a',put=(t,l)=>t.split(' ').forEach((k,i)=>o[k]=l[i]);
  const K={40:['#eceef1','#14161a'],60:['#12934a',W],80:['#ffc21a','#1f1600'],100:['#1a5cf5',W],120:['#e02823',W],140:['#7430e6',W],160:['#ff6f14','#1f0b00'],180:['#121315','#ffd05a'],220:['#e5b23a','#231600'],260:['#8c0f1e','#ffd27a']};
  MEDALS.forEach(m=>{if(/^(bench|squat|dead)$/.test(m.f))o[m.id]=K[m.n];else if(m.f==='show')o[m.id]=m.n<300?['#dcf25b','#14160a']:['#14160f',G];else if(m.f==='body')o[m.id]=['#c87a3c','#1f0f04'];else if(m.f==='secret')o[m.id]=['#111215',m.c]});
  put('s7 s14 s25 s50 s75 s100 s150 s200 s275 s350 s1y',[['#ffab1f','#241200'],['#ff6d24','#240c00'],['#dc2038',W],['#7d1024','#ffc48a'],['#6a42ea',W],['#2450f0',W],['#0f7fe0',W],['#0b8f94',W],['#0f8f55',W],['#ffeec4','#3a2604'],['#121213','#ffcf5e']]);
  put('c500lb c300 c400 c1000lb c500 c600 c1500lb plates',[['#2a160a','#ffc796'],['#d5dae0','#14161a'],['#0c78bd',W],['#f2bd42','#231600'],['#d92a24',W],['#0f8a48',W],['#0f0f10',G],['#14160a','#dcf25b']]);
  put('b1 b10 b25 b50 b100',[['#dff1ff','#0b2233'],['#8fd3ff','#0b2233'],['#46a8f0','#04192b'],['#0f3d73','#c9e8ff'],['#0c2140',G]]);
  put('t5k t10k t25k t50k t1l t2l t3l t5l t10l t20l',[['#5d6168',W],['#a85a29',W],['#8d5c28','#fff0dc'],['#cfae4e','#2a1e02'],['#c3c9d2','#14161a'],['#34568c',W],['#1f7556','#eafff5'],['#e5b230','#2b1a00'],['#5f45e0',W],['#17181b',G]]);
  put('p1 p7 p14 p30 p60 p100 p200 p365',[['#9ad65a','#17300a'],['#ffc21f','#3a2500'],['#ff8c2e','#3a1600'],['#d9302a',W],['#1f7040','#e3f5d3'],['#4648d0',W],['#fbf6ea','#4a2a18'],['#3a2015',G]]);
  put('g1 g5 g10 g25 g50',[['#f6e7c8','#4a3413'],['#ffe04a','#3d3000'],['#ffab2b','#4a2700'],['#9cc76a','#22380c'],['#5b3423','#ffe6cf']]);
  put('m1 m50 m100 m250 m500 m1000',[['#35d0a6','#04382a'],['#f2fffa','#04382a'],['#0b7d73','#ffefcf'],['#ffefcf','#06352f'],['#0d3b4c','#7ff0d0'],['#0a4a3d',G]]);
  put('goal1 goal3 goal5 all',[['#f4f4f0','#141414'],['#17181b',W],['#16150f',G],['#ff5f24','#2a0c00']]);return o})();
/* [number, unit, name]; medals without a number get their name in big letters: [null, two lines, small line] */
function mdSay(m){const n=m.n.toLocaleString('en-IN'),L=MD_FAM[m.f][0];
  if(m.id==='s1y')return ['1','year','Without a break'];if(m.f==='streak')return [n,'','Workouts in a row'];if(MD_FILMF.includes(m.f))return [n,'kg',L];
  if(m.f==='club'&&m.id!=='plates')return [m.t.split(' ')[0],m.t.split(' ')[1],'Big three club'];if(m.f==='body')return [m.t.split(' ')[0],'',`My weight, ${MD_FAM[m.l][0].toLowerCase()}`];
  if(m.f==='total'){const [a,l]=m.t.split(' ');return [a,l==='lakh'?'lakh kg':'kg','Lifted in total']}if(m.f==='pkg')return [n,'kg','Protein eaten'];
  if(m.id==='reps')return ['300','reps','In one workout'];if(m.id==='tonnes')return ['10,000','kg','In one workout'];if(m.id==='three')return ['3','','New bests in one workout'];if(m.id==='legs')return ['4','','Leg days in one month'];
  if(m.n>1&&m.f!=='secret'&&!['all','plates'].includes(m.id))return [n,'',{show:'Workouts',best:'New bests',pday:'Protein days',meal:'Meals logged',goal:'Goals reached'}[m.f]];
  const w=m.t.split(' '),h=Math.max(1,Math.floor(w.length/2));return [null,[w.slice(0,h).join(' '),w.slice(h).join(' ')].filter(Boolean),{w1:'Day one',b1:'A new personal best',p1:'Reached for the first time',m1:'Logged',goal1:'A goal I set myself',all:'Trained in one week',anniv:'One year of training',plates:'60, 100, 140 and 180 kg'}[m.id]||m.s]}
/* the picture for a story: the plate, one big number, the name and the logo. Nothing else.
   Instagram covers about 200 px at the top and 300 px at the bottom, so nothing sits there */
async function mdPicture(id){const m=MD_BY[id],[bg,fg]=MD_COL[id],[big,unit,label]=mdSay(m),W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,W,H);
  const im=new Image();im.src=mdPic(id,'-l');await im.decode();try{await Promise.all([document.fonts.load('700 400px Sora'),document.fonts.load('600 92px Sora')])}catch(e){}
  x.save();x.shadowColor='rgba(0,0,0,.4)';x.shadowBlur=100;x.shadowOffsetY=50;x.imageSmoothingQuality='high';x.drawImage(im,212,130,1070,1070);x.restore();x.fillStyle=fg;x.textBaseline='alphabetic';
  const font=(w,z,t)=>{x.font=`${w} ${z}px Sora, sans-serif`;try{x.letterSpacing=`${(z*t).toFixed(1)}px`}catch(e){}},fit=(t,w,z,tr,max)=>{do{font(w,z,tr);if(x.measureText(t).width<=max)break;z-=2}while(z>40);return z};
  x.save();x.translate(72,218);x.scale(69/1200,69/1200);x.translate(-100,-100);x.fill(new Path2D(LOGO_D));x.restore();font(600,51,-.045);x.fillText('Flowfit',159,271);
  if(big){let z=unit&&big.length>2?440:470,u=170,wb,wu;for(;;){font(700,z,-.075);wb=x.measureText(big).width;font(700,u,-.05);wu=unit?x.measureText(unit).width+26:0;if(wb+wu<=968)break;z-=6;if(u>120)u-=2}
    font(700,z,-.075);x.fillText(big,52,1486);if(unit){font(700,u,-.05);x.fillText(unit,52+wb+26,1486)}}
  else{const z=Math.min(...unit.map(t=>fit(t,700,230,-.06,930)));font(700,z,-.06);unit.slice().reverse().forEach((t,i)=>x.fillText(t,60,1486-i*z*.94))}
  fit(label,600,92,-.045,936);x.fillText(label,72,1636);
  return new Promise(ok=>c.toBlob(ok,'image/png'))}
Object.assign(act,{
  mdFam(d){buzz(6);mdFamPage(d.f)},
  allMedals(){S.settings.allMedals=!mdFree();buzz(6);save();render();if(ui.sheet)renderSheet()},
  mdAll(){buzz(6);mdAll()},mdClose(){mdClose()},mdNext(){buzz(6);mdClose()},mdSee(){const r=ui.mdl&&ui.mdl.at(-1);if(r)r.nextUp=()=>mdAll();mdClose()},
  mdOpen(d){buzz(6);mdOpen(d.id)},mdPlay(d,el){try{el.currentTime=0;const p=el.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}},
  /* a medal with a film asks which one to share */
  async mdShare(d,el){const id=d.id,f=mdFilm(id);buzz(6);if(f&&!d.k){el.parentNode.innerHTML=`<button class="md-b tap" data-a="mdShare" data-id="${id}" data-k="v">Video</button><button class="md-b tap" data-a="mdShare" data-id="${id}" data-k="p">Picture</button>${el.nextElementSibling?'<button class="md-b lime tap" data-a="mdNext">Continue</button>':''}`;return}
    if(mdOut.on)return;mdOut.on=1;const name=MD_BY[id].t.toLowerCase().replace(/×/g,'x').replace(/½/g,'.5').replace(/[^a-z0-9.]+/g,'-');
    try{if(d.k==='v'){const b=await (await fetch(f)).blob();await mdOut(new Blob([b],{type:'video/mp4'}),name+'.mp4')}else await mdOut(await mdPicture(id),name+'.png')}catch(e){toast('Couldn’t share it. Try again.')}mdOut.on=0},
});

/* ---- when to look for new ones ---- */
/* after a workout: first the streak page, then the medals */
{const sv=act.saveWorkout;act.saveWorkout=function(){if(!S.medals)medalTake();mdSee.off=1;const r=sv.apply(this,arguments);mdSee.off=0;mdSee.k=mdSig();
  const n=medalTake();if(n.length){if(ui.stkAfter){const f=ui.stkAfter;ui.stkAfter=()=>mdUnlock(n,f)}else setTimeout(()=>mdUnlock(n),700)}return r}}
/* anything else (a meal, a goal, a corrected workout) says so in one line */
const mdSig=()=>`${S.sessions.length}|${S.food&&S.food.items?S.food.items.length:0}|${(S.goals||[]).length}`;
function mdSee(){if(mdSee.off||!S.medals)return;const k=mdSig();if(mdSee.k===k)return;const first=mdSee.k==null;mdSee.k=k;const n=medalTake();if(!n.length)return;
  setTimeout(()=>toast(n.length===1?`New medal: ${MD_BY[n[0]].t}`:`${n.length} new medals`,()=>n.length===1?mdOpen(n[0]):mdAll(),'See'),first?1500:2400)}
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{mdSee()}catch(e){}return x}}
/* the first open after the update */
{let n=0;const t=setInterval(()=>{if(S.medals||++n>60){clearInterval(t);return}
  if(S.ob||ui.obEnd||TOUR||ui.stk||ui.sheet||ui.qt||ui.reel||document.hidden||S.active&&S.active.started)return;clearInterval(t);const g=medalTake();if(g.length)mdHello(g)},2500)}
