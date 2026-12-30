/* ---------- The profile's top: a big picture in the middle that moves into the corner as you scroll, and three numbers that open into a box ----------
   Design: Claude Design board "Flowfit Home, Food and Profile". */
/* the pictures people can pick: file number and what's in it (for screen readers). New ones are added at the end */
const PFPS=[["01","cap headphones"],["14","jasmine braid"],["27","red hoodie"],["40","high braid"],["53","knit headband"],["02","braids"],["15","headband"],["28","blonde buzz"],["41","blue puffer"],["54","aviators moustache"],["03","sunglasses"],["16","pixie"],["29","ash curtain"],["55","high bun jhumka"],["04","red bun"],["17","turban"],["30","red glasses"],["43","blue patka"],["56","square glasses"],["05","towel"],["18","bandana curls"],["31","horseshoe"],["57","backwards cap"],["06","glasses"],["19","bald beard"],["32","vitiligo curls"],["45","himachali cap"],["58","curly puff"],["07","blond"],["20","low buns"],["33","white moustache"],["46","blonde crop"],["59","cornrow bun"],["08","long waves"],["21","quiff"],["34","blue tips undercut"],["47","lavender hoodie"],["60","stubble shirt"],["09","top knot"],["22","hijab"],["35","bucket hat"],["48","blue tips bob"],["49","khasi long hair"],["10","afro"],["23","grey beard"],["36","space buns"],["37","wrestler"],["50","garo vest"],["11","beanie"],["24","copper streak"],["25","dreadlocks"],["38","fleece braids"],["51","mullet"],["12","ponytail cap"],["13","moustache"],["39","pink turban"],["52","mohawk"]];
const pfpId=()=>{const v=S.profile&&S.profile.pfp;return PFPS.some(p=>p[0]===v)?v:PFPS[0][0]};
const pfpTag=(z=46)=>`<img class="pfp" src="img/pfp/${pfpId()}.webp" alt="" width="${z}" height="${z}" decoding="sync">`;
const PF_IC={w:()=>I('scale',14),
  b:()=>'<svg class="i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6.500" r="4" fill="currentColor"/><path d="M4.500 20c0-4.600 3-7.500 7.500-7.500s7.500 2.900 7.500 7.500c0 .9-.6 1.500-1.500 1.500H6c-.9 0-1.500-.6-1.500-1.500z" fill="currentColor" opacity=".52"/></svg>',
  h:()=>'<svg class="i" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.600" fill="currentColor" opacity=".52"/><path d="M17 6h-4M17 10h-5.500M17 14h-4M17 18h-5.500" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>'};
const PF_CH='<svg class="pf-v" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.500 9.500L12 16l6.500-6.500"/></svg>';

/* ---- the picture, the name and the pencil ---- */
function pfTop(){const p=S.profile;
  return `<div class="pf-bar" id="pfBar"><i class="pf-sky" aria-hidden="true"></i><button class="pf-av" data-a="pfpOpen" aria-label="Change your picture"><i class="pf-r" aria-hidden="true"></i>${pfpTag(98)}</button><h1 class="pf-nm">${esc(p.name||'Add your name')}</h1><button class="icon-round tap pf-ed" data-a="editProfile" aria-label="Edit profile">${I('pencil',18)}</button></div>
  <p class="pf-sub muted">Training ${p.freq} day${p.freq===1?'':'s'} a week</p>`}
/* where everything is after scrolling p (0 to 1) of the way. The picture gets ahead of the name, so the two never touch */
const PF_Y=164;
function pfPose(p,W){const L=(a,b,t)=>a+(b-a)*t,cx=L(W/2,37,1-Math.pow(1-p,2.2)),cy=L(108,32,1-Math.pow(1-p,2)),z=L(98,38,p),f=v=>v.toFixed(2);
  return {av:{transform:`translate(${f(cx-z/2)}px,${f(cy-z/2)}px) scale(${(z/98).toFixed(4)})`},r:{transform:`scale(${((98+2*L(3,2,p)*98/z)/104).toFixed(4)})`},
    nm:{transform:`translate(${f(L(W/2,70,p))}px,${f(L(180,16,p))}px) translateX(${f(-50*(1-p))}%) scale(${L(1,.74,p).toFixed(4)})`},ed:{transform:`translateY(${f(L(0,-6,p))}px)`},
    sub:{opacity:Math.max(0,1-p*2.5)},sky:{opacity:Math.max(0,(p-.55)/.45)}}}
/* tied to the scroll by the phone itself where it can be (no code runs while you scroll), by a small listener where it can't */
function pfHead(){const b=$('#pfBar');if(!b)return;const W=b.clientWidth;if(!W||pfHead.b===b&&pfHead.w===W)return;(pfHead.a||[]).forEach(a=>a.cancel());pfHead.b=b;pfHead.w=W;
  const E={av:b.querySelector('.pf-av'),r:b.querySelector('.pf-r'),nm:b.querySelector('.pf-nm'),ed:b.querySelector('.pf-ed'),sky:b.querySelector('.pf-sky'),sub:$('.pf-sub')},K=[...Array(33).keys()].map(i=>pfPose(i/32,W));
  let tl=null;try{if(window.ScrollTimeline&&window.CSS&&CSS.px)tl=new ScrollTimeline({source:document.scrollingElement,axis:'block'})}catch(e){}
  const mk=o=>Object.entries(E).filter(([,e])=>e).map(([k,e])=>e.animate(K.map(x=>x[k]),{fill:'both',...o}));
  pfHead.js=!tl;
  if(tl)try{pfHead.a=mk({timeline:tl,rangeStart:'0px',rangeEnd:PF_Y+'px'});if(!pfHead.a.every(a=>a.rangeEnd&&String(a.rangeEnd.offset)===PF_Y+'px'))throw 0}catch(e){pfHead.js=true;(pfHead.a||[]).forEach(a=>a.cancel())}
  if(pfHead.js){pfHead.a=mk({duration:1000});pfHead.a.forEach(a=>a.pause());pfSeek()}}
const pfSeek=()=>{if(pfHead.js)(pfHead.a||[]).forEach(a=>{a.currentTime=clamp(window.scrollY/PF_Y,0,1)*999.9})};
/* let go halfway and it finishes the move, so the top never rests in between */
{let held=0,t=0;const rest=()=>{clearTimeout(t);t=setTimeout(()=>{const y=window.scrollY;if(held||ui.view!=='profile'||ui.sheet||y<2||y>PF_Y-2)return;window.scrollTo({top:y<PF_Y/2?0:PF_Y,behavior:MO.on()?'smooth':'auto'})},120)};
  addEventListener('scroll',()=>{if(ui.view!=='profile')return;pfSeek();rest()},{passive:true});addEventListener('touchstart',()=>{held=1},{passive:true});['touchend','touchcancel'].forEach(n=>addEventListener(n,e=>{if(!e.touches.length){held=0;if(ui.view==='profile')rest()}},{passive:true}))}
addEventListener('resize',()=>{if(ui.view==='profile'){pfHead();pfDraw()}},{passive:true});

/* ---- weight, BMI and height: tap one and it grows into a box over the row ---- */
const pfDay=d=>diffDays('2000-01-01',d),pfDate=(n,o)=>{const d=parseISO('2000-01-01');d.setDate(d.getDate()+Math.round(n));return o?d.toLocaleDateString('en-GB',o):d};
const pfD=n=>pfDate(n,{day:'numeric',month:'short'});
/* every weigh-in as {d: day number, w: kg}; while a new one is being added its point travels from the last one */
function pfW(){const W=[...S.profile.weights].filter(x=>x&&x.kg>0).sort((a,b)=>a.date<b.date?-1:1).map(x=>({d:pfDay(x.date),w:+x.kg})),T=ui.pg&&ui.pg.T;
  if(T&&W.length){const l=W[W.length-1];W[W.length-1]={d:T.d0+(l.d-T.d0)*Math.max(.02,T.q),w:T.w0+(l.w-T.w0)*T.q}}return W}
const pfLims=W=>[Math.min(W[0].d,W[W.length-1].d-28),W[W.length-1].d];
const pfBmi=kg=>{const h=S.profile.height;return kg&&h?kg/((h/100)**2):null};
const pfWide=()=>{const n=$('#pfN');return Math.max(200,(n&&n.clientWidth||Math.min(innerWidth,460)-32)-40)};
/* a smooth line that never goes above or below the real points */
function pfCurve(P){const n=P.length;if(n<2)return '';const m=[],t=[];for(let i=0;i<n-1;i++)m.push((P[i+1].y-P[i].y)/((P[i+1].x-P[i].x)||1));t[0]=m[0];t[n-1]=m[n-2];for(let i=1;i<n-1;i++)t[i]=m[i-1]*m[i]<=0?0:2*m[i-1]*m[i]/(m[i-1]+m[i]);
  const f=v=>v.toFixed(1);let s='M'+f(P[0].x)+' '+f(P[0].y);for(let i=0;i<n-1;i++){const h=(P[i+1].x-P[i].x)/3;s+='C'+[P[i].x+h,P[i].y+t[i]*h,P[i+1].x-h,P[i+1].y-t[i+1]*h,P[i+1].x,P[i+1].y].map(f).join(' ')}return s}
/* what the graph shows now: the line, the months under it and the change */
function pfGraph(){const g=ui.pg||(ui.pg={m:'w'}),B=g.m==='b',W=pfW(),R=pfWide()-4,k=B?(S.profile.height?1/((S.profile.height/100)**2):0):toDisp(1),D=W.map(p=>({d:p.d,w:p.w*k}));
  if(!D.length)return {svg:'<p class="pf-no">Log your weight to start the graph.</p>',big:'',small:''};
  const last=D[D.length-1],[a,z]=pfLims(D);if(g.v1==null){g.v1=z;g.v0=Math.max(a,z-85)}
  const {v0,v1}=g,sp=v1-v0,X=d=>(d-v0)/sp*R,val=d=>{if(d<=D[0].d)return D[0].w;for(let i=1;i<D.length;i++)if(D[i].d>=d){const p=D[i-1],q=D[i];return p.w+(q.w-p.w)*clamp((d-p.d)/((q.d-p.d)||1),0,1)}return last.w};
  let i0=D.findIndex(p=>p.d>=v0-.01),i1=D.length-1;while(i1>0&&D[i1].d>v1+.01)i1--;if(i0<0)i0=D.length-1;
  const least=B?.2:.6,inn=D.slice(i0,i1+1).map(p=>p.w).concat(val(v0),val(v1)),lo0=Math.min(...inn),hi0=Math.max(...inn),lo=hi0-lo0<least?lo0-(least-hi0+lo0)/2:lo0,hi=Math.max(hi0,lo+least),Y=w=>100-(w-lo)/(hi-lo)*92,
    P=D.slice(Math.max(0,i0-1),i1+2).map(p=>({x:X(p.d),y:Y(p.w)})),L=pfCurve(P),c=g.hv!=null&&D[g.hv]||last,from=Math.max(v0,D[0].d),df=val(v1)-val(from),end=v1>=last.d-3,sh=v1-from,mo=Math.round(sh/30.44);
  /* month names sit in the middle of each month; close up it shows dates */
  const T=[];let S0='';if(sp<=50){const st=sp<=36?7:14;for(let d=Math.round(last.d);d>=v0;d-=st){const x=X(d);if(x>=20&&x<=R-16)T.push([x,pfD(d)])}}
  else{const f=pfDate(v0),w=R/(sp/30.44),st=[1,2,3,4,6,12,24,60,120].find(x=>x*w>=36)||120,N=d=>pfDay(iso(d));let y=f.getFullYear(),m=f.getMonth();
    for(let n=0;n<240;n++){const p=N(new Date(y,m,1)),q=N(new Date(y,m+1,1));if(p>v1)break;if(p>v0&&(w>=14||m===0))S0+='M'+X(p).toFixed(1)+' 0V112';const A=Math.max(X(p),0),Z=Math.min(X(q),R),x=(A+Z)/2;if(Z-A>=(st>1?Math.min(w*.55,20):30)&&(st<=12?m%st===0:m===0&&y%Math.ceil(st/12)===0)&&x>=11&&x<=R-11)T.push([x,st>=12||m===0&&sp>500?String(y):new Date(y,m,1).toLocaleDateString('en-GB',{month:'short'}).slice(0,3)]);if(++m>11){m=0;y++}}}
  const dx=X(c.d),on=g.hv!=null||end&&dx<=R+1;
  return {svg:`<svg width="${R+4}" height="112" viewBox="0 0 ${R+4} 112" aria-hidden="true"><defs><linearGradient id="pfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pf-g0"/><stop offset="1" class="pf-g1"/></linearGradient><clipPath id="pfc"><rect x="-1.500" y="-8" width="${R+3}" height="122"/></clipPath></defs><g clip-path="url(#pfc)">${S0?`<path class="pf-m" d="${S0}"/>`:''}${L?`<path class="pf-ar" d="${L}L${P[P.length-1].x.toFixed(1)} 112L${P[0].x.toFixed(1)} 112Z" fill="url(#pfg)"/><path class="pf-ln" pathLength="1" d="${L}"/>`:''}</g></svg>${on?`<i class="pf-dot" style="transform:translate(${dx.toFixed(1)}px,${Y(c.w).toFixed(1)}px)"></i>`:''}${T.map(([x,t])=>`<span style="left:${x.toFixed(1)}px">${t}</span>`).join('')}`,
    big:D.length<2?'':Math.abs(df)<.05?'No change':(df>0?'+':'\u2212')+Math.abs(df).toFixed(1)+(B?'':' '+U()),
    small:D.length<2?'First weigh-in':!end?`${pfD(v0)} to ${pfD(v1)}`:mo>=23?`in ${Math.round(sh/365.25)} years`:mo>=12?'in 1 year':sh<10?`in ${Math.max(1,Math.round(sh))} day${Math.round(sh)>1?'s':''}`:sh<45?`in ${Math.round(sh/7)} weeks`:`in ${mo} months`,
    at:g.hv!=null?{v:c.w.toFixed(1),l:pfD(c.d)}:null}}
function pfStats(){const p=S.profile,g=ui.pg||(ui.pg={m:'w'}),o=ui.pfOn,W=pfW(),kg=W.length?W[W.length-1].w:null,b=pfBmi(kg),G=o&&o!=='h'?pfGraph():null,at=G&&G.at;
  const cell=(k,l,v,u,say)=>`<button class="pf-c ${k}" data-a="pfOpen" data-k="${k}" aria-expanded="${o===k}" aria-label="${say}"><span class="pf-n1"><b>${at&&o===k?at.v:v}</b>${u&&v!=='—'?`<small>${u}</small>`:''}</span><span class="pf-l">${PF_IC[k]()}<em>${at&&o===k?at.l:l}</em>${PF_CH}</span></button>`;
  const stp=(a,id,ch,v,l,mode)=>`<div class="stp"><button class="tap" data-a="${a}" data-d="-1" aria-label="Less ${l}">${I('minus',18)}</button><input id="${id}" type="text" inputmode="${mode}" enterkeyhint="done" autocomplete="off" data-num="${ch}" value="${v}" aria-label="${l==='weight'?`Today’s weight in ${U()}`:'Height in cm'}"><button class="tap" data-a="${a}" data-d="1" aria-label="More ${l}">${I('plus',18)}</button></div>`;
  return `<section class="pf-n m-${g.m}${o?' on':''}" id="pfN" aria-label="Weight, BMI and height"><i class="pf-bg" aria-hidden="true"></i><i class="pf-s" aria-hidden="true"></i><i class="pf-s z" aria-hidden="true"></i>
   ${cell('w','Weight',kg?fmtW(kg):'—',U(),`Weight${kg?`, ${fmtW(kg)} ${U()}`:''}. See your graph and log weight`)}${cell('b','BMI',b?b.toFixed(1):'—','',`BMI${b?`, ${b.toFixed(1)}`:''}. See your graph`)}${cell('h','Height',p.height||'—','cm',`Height${p.height?`, ${p.height} cm`:''}. Change it`)}
   <div class="pf-in"><button class="icon-round tap pf-x" data-a="pfShut" aria-label="Close">${I('x',18)}</button>
    <div class="pf-ch"><b>${G?G.big:''}</b><span>${G?G.small:''}</span></div><div class="pf-g" id="pfG" role="img" aria-label="Graph. Pinch to see more or fewer months">${G?G.svg:''}</div>
    <div class="pf-go w">${stp('pfStep','wLog','dec',ui.pfW!=null?ui.pfW:curWeight()?toDisp(curWeight()).toFixed(1):'','weight','decimal')}<button class="btn btn-primary tap" data-a="logWeight">${ui.pfOk==='w'?'Saved':'Log weight'}</button></div>
    <div class="pf-go h">${stp('pfTall','hLog','int',ui.pfH!=null?ui.pfH:p.height||'','height','numeric')}<button class="btn btn-primary tap" data-a="saveHeight">${ui.pfOk==='h'?'Saved':'Save'}</button></div></div></section>`}
/* only the graph and its numbers are redrawn while a finger is on it */
function pfDraw(){const n=$('#pfN'),g=ui.pg,o=ui.pfOn;if(!n||!g||!o||o==='h')return;const G=pfGraph(),el=$('#pfG'),W=pfW(),kg=W.length?W[W.length-1].w:null,c=n.querySelector('.pf-c.'+o);
  el.innerHTML=G.svg;n.querySelector('.pf-ch b').textContent=G.big;n.querySelector('.pf-ch span').textContent=G.small;
  c.querySelector('b').textContent=G.at?G.at.v:o==='b'?(pfBmi(kg)||0).toFixed(1):kg?fmtW(kg):'—';c.querySelector('em').textContent=G.at?G.at.l:o==='b'?'BMI':'Weight'}
const pfFrame=()=>{if(!pfFrame.r)pfFrame.r=requestAnimationFrame(()=>{pfFrame.r=0;pfDraw()})};
function pfLook(v0,span){const W=pfW();if(!W.length)return;const [a,z]=pfLims(W),g=ui.pg;span=clamp(span,28,z-a);g.v0=clamp(v0,a,z-span);g.v1=g.v0+span;g.hv=null;pfFrame()}
/* from closed to open and back. The page is laid out once, at the end place; then each moving piece starts from where it was and glides there.
   A number and its unit are one piece. The box and what is in it are uncovered from the tapped third outwards */
function pfGlide(n,change){if(!MO.on()){change();return}
  const bg=n.querySelector('.pf-bg'),inn=n.querySelector('.pf-in'),T=[...n.querySelectorAll('.pf-n1,.pf-l')],B=[];for(let e=n.nextElementSibling;e;e=e.nextElementSibling)B.push(e);
  const M=[...T,...B],was=M.map(e=>e.getBoundingClientRect()),run=(pfGlide.a||[]).some(a=>a.playState==='running'),mode=ui.pfWas,c0=run&&getComputedStyle(bg).clipPath,i0=run&&getComputedStyle(inn).clipPath;
  (pfGlide.a||[]).forEach(a=>a.cancel());change();
  const k=ui.pg.m,open=!!ui.pfOn,w=n.clientWidth,h=bg.offsetHeight,x=['w','b','h'].indexOf(k),L=x*w/3,R=(2-x)*w/3,same=run&&mode===k&&c0!=='none',o={duration:420,easing:MO.ios},ins=(t,r,b,l,q)=>`inset(${t}px ${r.toFixed(1)}px ${b}px ${l.toFixed(1)}px${q?' round 24px':''})`;
  const bC=ins(0,R,h-54,L,1),bO=ins(0,0,0,0,1),iC=ins(0,R-20,246,L-20,1),iO=ins(0,-20,300-h,-20,1);ui.pfWas=k;
  pfGlide.a=[bg.animate([{clipPath:same?c0:open?bC:bO},{clipPath:open?bO:bC}],o),inn.animate([{clipPath:same&&i0!=='none'?i0:open?iC:iO},{clipPath:open?iO:iC}],o)];
  M.forEach((e,i)=>{const r=e.getBoundingClientRect(),dx=i<T.length?was[i].left-r.left:0,dy=was[i].top-r.top;if(Math.abs(dx)+Math.abs(dy)<.5)return;pfGlide.a.push(e.animate([{transform:`translate3d(${dx}px,${dy}px,0)`},{transform:'translate3d(0,0,0)'}],o))})}
function pfSet(k){const n=$('#pfN'),g=ui.pg||(ui.pg={});cancelAnimationFrame(pfSet.r);g.T=null;g.hv=null;ui.pfW=ui.pfH=null;ui.pfOk='';
  if(!k){ui.pfOn='';if(document.activeElement&&n&&n.contains(document.activeElement))document.activeElement.blur();if(n)pfGlide(n,()=>n.classList.remove('on'));n&&n.querySelectorAll('.pf-c').forEach(c=>c.setAttribute('aria-expanded','false'));return}
  /* the box is put on the tapped number first, then it grows from there */
  g.m=k;g.v0=g.v1=null;ui.pfOn=k;if(!n)return;pfGlide(n,()=>{n.classList.remove('m-w','m-b','m-h','on');n.classList.add('m-'+k);
  const kg=curWeight(),w=$('#wLog'),h=$('#hLog');if(w)w.value=kg?toDisp(kg).toFixed(1):'';if(h)h.value=S.profile.height||'';pfDraw();n.classList.add('on')});
  n.querySelectorAll('.pf-c').forEach(c=>c.setAttribute('aria-expanded',String(c.dataset.k===k)));const G=$('#pfG');if(G&&k!=='h'){G.classList.remove('go');G.offsetWidth;G.classList.add('go');clearTimeout(pfSet.t);pfSet.t=setTimeout(()=>G.classList.remove('go'),760)}
  /* low on the screen, the page moves up just enough to show all of it */
  setTimeout(()=>{if(ui.pfOn!==k)return;const r=n.getBoundingClientRect(),over=r.bottom+100-innerHeight;if(over>8)window.scrollBy({top:over,behavior:'smooth'})},380)}

/* ---- two fingers: pinch for more or fewer months, slide for the past. One finger: read a day ---- */
{const F=new Map();let P=null,two=false;const G=e=>e.target&&e.target.closest&&e.target.closest('#pfG'),at=(e,el)=>{const b=el.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}};
  const read=x=>{const g=ui.pg,W=pfW(),R=pfWide()-4;if(!g||!W.length)return;let k=-1,m=1e9;W.forEach((p,i)=>{if(p.d<g.v0-.01||p.d>g.v1+.01)return;const q=Math.abs((p.d-g.v0)/(g.v1-g.v0)*R-x);if(q<m){m=q;k=i}});if(k>=0&&k!==g.hv){if(g.hv!=null)buzz(3);g.hv=k;pfFrame()}};
  const off=()=>{if(ui.pg&&ui.pg.hv!=null){ui.pg.hv=null;pfFrame()}};
  document.addEventListener('pointerdown',e=>{const el=G(e);if(!el||!ui.pfOn||ui.pg.v1==null)return;el.classList.remove('go');try{el.setPointerCapture(e.pointerId)}catch(_){}if(!F.size)two=false;const p=at(e,el);F.set(e.pointerId,p);
    if(F.size===2){two=true;off();const [a,b]=[...F.values()],g=ui.pg;P={d:Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)),m:(a.x+b.x)/2,v0:g.v0,sp:g.v1-g.v0}}else if(F.size===1)read(p.x)},{passive:true});
  document.addEventListener('pointermove',e=>{if(!F.size){const el=e.pointerType==='mouse'&&G(e);if(el&&ui.pfOn&&ui.pg.v1!=null)read(at(e,el).x);return}const el=$('#pfG');if(!el||!F.has(e.pointerId))return;const p=at(e,el);F.set(e.pointerId,p);
    if(F.size===2&&P){const [a,b]=[...F.values()],W=pfW(),[f,z]=pfLims(W),R=pfWide()-4,sp=clamp(P.sp*P.d/Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)),28,z-f);pfLook(P.v0+P.m/R*P.sp-(a.x+b.x)/2/R*sp,sp)}else if(!two)read(p.x)},{passive:true});
  const up=e=>{if(!F.delete(e.pointerId))return;P=null;if(!F.size)off()};['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,up,{passive:true}));
  document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!F.size&&G(e)&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest('#pfG')))off()},{passive:true});
  /* a pinch is ours alone: the page neither zooms nor scrolls */
  document.addEventListener('touchmove',e=>{if(e.touches.length>1&&G(e)&&e.cancelable)e.preventDefault()},{passive:false})}

/* ---- the streak and the medals ---- */
/* the streak page's flame, still, in the colour of the level you're in. Grey when the streak is out */
function pfFlame(n){const F=n?FLAMES[flameLv(n)]:[0,'out','#6a6a6c','#3f3f42','#2a2a2c'],yr=F[1]==='one year',rim=yr?'#ffcf6b':'#fff',st=(o,c,q)=>`<stop offset="${o}" stop-color="${c}"${q==null?'':` stop-opacity="${q}"`}/>`;
  return {glow:n?F[3]:'transparent',svg:`<svg viewBox="-20 -24 526 690" aria-hidden="true"><defs><linearGradient id="pfFa" x1="0" y1="0" x2="0" y2="1">${st(0,F[2])}${st(.48,F[3])}${st(1,F[4])}</linearGradient><linearGradient id="pfFb" x1="0" y1="0" x2="0" y2="1">${st(.12,yr?'#ffd98a':'#fff')}${st(1,yr?'#c88a2c':'#fff',yr?.9:.4)}</linearGradient><linearGradient id="pfFr" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="600">${st(0,rim,n?.9:.35)}${st(.78,rim,yr?.7:.25)}${st(1,rim,yr?.5:0)}</linearGradient><clipPath id="pfFc"><path d="${FLAME_D[0]}"/></clipPath></defs><path d="${FLAME_D[0]}" fill="url(#pfFa)"/><g clip-path="url(#pfFc)"><path d="${FLAME_D[0]}" fill="none" stroke="url(#pfFr)" stroke-width="26"/></g><path d="${FLAME_IN[0]}" fill="url(#pfFb)"${n?'':' opacity=".25"'}/></svg>`}}
/* 24 medals in three columns that drift slowly: what you've really earned in colour, newest first, then the ones you're closest to, in grey.
   In Flowfit Dev every medal can be opened, but only earned ones count and show colour here */
function pfWall(L,got,now){const has=m=>got[m.id]&&!got[m.id].test,E=L.filter(has).sort((a,b)=>(got[a.id].d||'')<(got[b.id].d||'')?1:-1),
    N=L.filter(m=>!has(m)).map(m=>[m,m.f==='secret'?-1:mdProg(m,now)[0]]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]),K=24,e=E.slice(0,Math.max(15,K-N.length)),A=[...e,...N.slice(0,K-e.length)],C=[[],[],[]];
  /* newest in the middle column first, where they're seen best */
  A.forEach((m,i)=>C[[1,0,2][i%3]].push(m));
  const one=m=>`<img class="${has(m)?'':'g'}" src="${has(m)?mdPic(m.id):mdPic(m.f==='secret'?'q':m.id,'-g')}" alt="" width="40" height="40" decoding="async">`;
  return {n:E.length,html:C.map((c,i)=>`<span class="pf-col c${i}" style="--n:${c.length}">${[...c,...c].map(one).join('')}</span>`).join('')}}
function pfMedals(){const {got,now}=mdGot(),L=mdList(),st=streaks().cur,F=pfFlame(st),w=pfWall(L,got,now),
    next=L.filter(m=>(!got[m.id]||got[m.id].test)&&m.f!=='secret'&&m.f!=='streak').map(m=>[m,...mdProg(m,now)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])[0];
  const togo=next&&(next[0].f==='total'?`${Math.ceil(next[0].n-(now.total||0)).toLocaleString('en-IN')} kg to go`:next[2]);
  return `<div class="pf-two"><button class="pf-t tap pf-sk" data-a="streakOpen" style="--fg1:${F.glow}" aria-label="${st?`${st} workout${st>1?'s':''} in a row`:'No streak right now'}. Open streak"><i class="pf-gl" aria-hidden="true"></i><span class="pf-fl">${F.svg}</span><span class="pf-no2"><b class="${st>99?'s':''}">${st}</b><span>${st?'in a row':'start<br>again'}</span></span></button>
   <button class="pf-t tap pf-all" data-a="mdAll" aria-label="Medals, ${w.n} of ${L.length} unlocked. See all"><span class="pf-wall" aria-hidden="true">${w.html}</span><span class="pf-ml"><b>Medals</b><span>${w.n} of ${L.length}<br>unlocked</span></span></button></div>
   ${next?`<button class="pf-t tap pf-nx" data-a="mdOpen" data-id="${next[0].id}" aria-label="Next medal: ${esc(next[0].t)}, ${esc(next[2])}"><img src="${mdPic(next[0].id)}" alt="" loading="lazy" decoding="async"><span class="pf-tx"><b>${esc(next[0].t)}</b><span>${togo}</span><i class="pf-tr" aria-hidden="true"><i style="width:${Math.max(3,Math.round(next[1]*100))}%"></i></i></span></button>`:''}`}

/* ---- choosing a picture ---- */
SHEETS.pfp=function(){const on=pfpId();return `<div class="sheet-head pfp-h"><div class="t grow"><h2>Your picture</h2></div><button class="icon-round tap" data-a="closeSheet" aria-label="Close">${I('x',18)}</button></div><div class="sheet-body"><div class="pfp-l">${PFPS.map(([id,n])=>`<button data-a="pfpPick" data-id="${id}" aria-label="${n}" aria-pressed="${id===on}"><img src="img/pfp/${id}.webp" alt="" width="72" height="72" loading="lazy" decoding="async"></button>`).join('')}</div></div>`};
Object.assign(act,{
  pfOpen(d){buzz(6);pfSet(ui.pfOn===d.k?'':d.k)},pfShut(){buzz(6);pfSet('')},
  pfStep(d){const i=$('#wLog');if(!i)return;const v=parseFloat(String(i.value).replace(',','.'));ui.pfW=i.value=clamp((isNaN(v)?toDisp(curWeight()||70):v)+d.d*.1,20,999).toFixed(1);ui.pfOk='';buzz(4)},
  pfTall(d){const i=$('#hLog');if(!i)return;const v=parseInt(i.value,10);ui.pfH=i.value=String(clamp((v||S.profile.height||170)+ +d.d,100,250));buzz(4)},
  logWeight(){const i=$('#wLog'),v=parseFloat((i&&i.value||'').replace(',','.'));if(!(v>=20&&v<1000)){toast(`Enter your weight in ${U()}`);buzz([10,40,10]);return}
    const kg=fromDisp(v),t=todayISO(),W=pfW(),l=W[W.length-1],g=ui.pg||(ui.pg={m:'w'});S.profile.weights=S.profile.weights.filter(x=>x.date!==t);S.profile.weights.push({date:t,kg});ui.pfW=null;ui.pfOk='w';clearTimeout(pfSet.k);pfSet.k=setTimeout(()=>{ui.pfOk='';if(ui.view==='profile')render()},1600);
    const calm=!l||!MO.on()||!ui.pfOn,d1=pfDay(t),sp=Math.max(28,(g.v1||0)-(g.v0||0)||85),a0=g.v0,z0=g.v1;g.hv=null;
    if(!calm)g.T={q:0,d0:l.d,w0:l.w};else{g.v0=g.v1=null}
    render();buzz(15);toast(`Logged ${fmtW(kg)} ${U()}`);if(calm)return;
    /* the new point rises from the last one while the graph slides on to today */
    const t0=performance.now(),first=pfDay(S.profile.weights.reduce((a,x)=>x.date<a?x.date:a,t)),A=Math.max(Math.min(first,d1-28),d1-sp);cancelAnimationFrame(pfSet.r);
    const go=n=>{const q=clamp((n-t0)/420,0,1),e=1-Math.pow(1-q,3);if(!g.T)return;g.T.q=e;g.v0=a0+(A-a0)*e;g.v1=z0+(d1-z0)*e;if(q>=1)g.T=null;pfDraw();if(q<1)pfSet.r=requestAnimationFrame(go)};pfSet.r=requestAnimationFrame(go)},
  saveHeight(){const i=$('#hLog'),v=parseInt(i&&i.value,10);if(!(v>=100&&v<=250)){toast('Height should be between 100 and 250 cm');buzz([10,40,10]);return}
    S.profile.height=v;ui.pfH=null;ui.pfOk='h';clearTimeout(pfSet.k);pfSet.k=setTimeout(()=>{ui.pfOk='';if(ui.view==='profile')render()},1600);render();buzz(15);toast(`Height is ${v} cm`)},
  pfpOpen(){buzz(6);openSheet('pfp')},
  pfpPick(d){if(d.id===pfpId())return;S.profile.pfp=d.id;buzz(10);render();renderSheet();const i=$('.pf-av .pfp');if(i&&MO.on())i.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:300,easing:MO.ease})}
});
/* what's typed in a box stays there when the page redraws */
document.addEventListener('input',e=>{if(e.target.id==='wLog')ui.pfW=e.target.value;else if(e.target.id==='hLog')ui.pfH=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&/^[wh]Log$/.test(e.target.id||'')){e.preventDefault();e.target.blur();act[e.target.id==='wLog'?'logWeight':'saveHeight']()}});
{const r0=render;render=function(){if(ui.view!=='profile'&&ui.pfOn){ui.pfOn='';if(ui.pg)ui.pg.T=null}const x=r0.apply(this,arguments);if(ui.view==='profile')pfHead();return x}}
