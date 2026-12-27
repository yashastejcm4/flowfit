/* ===== Motion: one place for how things move (styles in src/css/40-motion.css) =====
   - one highlight that slides between the choices of a switch, tab bar, day strip or the bottom bar
   - screens and tabs move in from the side you are going to
   - rows glide to their new place, new rows settle in
   Everything uses the same soft landing with no bounce, and nothing moves when the phone asks for reduced motion. */
const MO={ease:'cubic-bezier(.22,1,.36,1)',ios:'cubic-bezier(.32,.72,0,1)',on:()=>!matchMedia('(prefers-reduced-motion:reduce)').matches};
/* screens and tabs stay solid while they slide; only small new pieces also fade in */
const moIn=(el,x,y,ms=320,fade=true)=>{if(!el||!el.animate)return;el.animate([{translate:`${x}px ${y}px`},{translate:'0 0'}],{duration:ms,easing:MO.ease});if(fade)el.animate([{opacity:.25},{opacity:1}],{duration:Math.min(220,ms*.65),easing:'ease-out'})};

/* ---------- the sliding highlight ---------- */
const SLID=[['.navbar.nav6','[aria-current="page"] .nvw'],['.tabs3,.seg,.seg2,.range,.ob-seg','[aria-selected="true"],[aria-pressed="true"]'],['.mside','.on'],['.vsec .chips[role="tablist"]','.chip[aria-selected="true"]']];
/* first measure everything, then change everything: mixing the two makes the phone lay the page out again for each switch */
function slideSync(still){const jobs=[];
  for(const [gs,ss] of SLID)document.querySelectorAll(gs).forEach(g=>{
    const on=g.querySelector(ss);let ind=null;for(const c of g.children)if(c.classList.contains('slid')){ind=c;break}
    if(!on){if(ind)ind.remove();return}if(!on.offsetWidth)return;
    /* layout positions, so a pressed or moving switch doesn't skew it */
    let x=0,y=0,n=on;while(n&&n!==g){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent}if(!n)return;
    /* a switch that now shows other choices (another week, another card) starts in place instead of sliding */
    const key=[...g.children].filter(c=>c!==ind).map(c=>c.dataset.d||c.dataset.v||c.dataset.i||c.textContent).join('|'),w=on.offsetWidth,h=on.offsetHeight,pos=`${x},${y},${w},${h}`;
    if(ind&&ind._k===key&&ind._p===pos)return;
    jobs.push([g,ind,key,pos,x,y,w,h,!ind||ind._k!==key||still===true])});
  const back=[];for(let [g,ind,key,pos,x,y,w,h,fresh] of jobs){
    if(!ind){ind=document.createElement('i');ind.className='slid';ind.setAttribute('aria-hidden','true');g.appendChild(ind)}
    if(fresh)ind.style.transition='none';
    ind.style.width=w+'px';ind.style.height=h+'px';ind.style.transform=`translate3d(${x}px,${y}px,0)`;ind._k=key;ind._p=pos;
    if(fresh)back.push(ind)}
  if(back.length)requestAnimationFrame(()=>requestAnimationFrame(()=>back.forEach(i=>{i.style.transition=''})))}
/* everything that has to happen after the screen changed runs here, once per frame */
let slideQ=0;const slideSoon=()=>{if(!slideQ)slideQ=requestAnimationFrame(()=>{slideQ=0;slideSync();drWatch();bubSync();chgRun();tgmRun()})};
new MutationObserver(slideSoon).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-selected','aria-pressed','aria-current','class','hidden']});
addEventListener('resize',()=>slideSync(true));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>slideSync(true));

/* ---------- screens and tabs ---------- */
const moParts=el=>el.classList.contains('hero')?[...el.querySelectorAll('.hero-n,.hero-b')]:[el];
/* slide blocks in from one side. The Home picture is blended into the page, so only the picture itself fades. */
function moSlide(els,dx){if(!MO.on())return;for(const e of els){if(e.classList.contains('slid'))continue;
  moParts(e).forEach(p=>moIn(p,dx*.6,0,220,false));const im=e.classList.contains('hero')&&e.querySelector('.hero-pic img');if(im)im.animate([{translate:`${dx*.4}px 0`},{translate:'0 0'}],{duration:260,easing:MO.ease})}}
function moBelow(sel,dir){const s=document.querySelector('#main .vsec'),a=s&&s.querySelector(sel);if(!a)return;let t=a;while(t.parentElement!==s)t=t.parentElement;const out=[];for(let n=t.nextElementSibling;n;n=n.nextElementSibling)out.push(n);moSlide(out,dir*28)}
const moOrder=v=>{const i=TABS.findIndex(t=>t[0]===v);return i<0?TABS.length:i};
let moView=null,moTitle='';
/* Changing tabs: the top row belongs to every tab, so it stays where it is. The profile picture doesn't move at all, the title and the
   extra buttons change in place, and only what is under them comes in from the side you're going to. Nothing is measured here: the page is
   laid out once. Only the first few blocks move; the rest is below the screen. */
function moEnter(sec,v){const from=moView;moView=v;const head=[...sec.children].find(e=>e.matches('.page-head,.hello')),t=head&&head.querySelector('h1'),old=moTitle;moTitle=t?t.textContent:'';
  if(from==null||from===v||!MO.on())return;const dx=moOrder(v)>moOrder(from)?1:-1,E='cubic-bezier(.2,.8,.2,1)';let n=0;
  for(const e of sec.children){if(e===head||e.classList.contains('slid'))continue;if(n++>6)break;e.animate([{opacity:0},{opacity:1}],{duration:210,easing:'cubic-bezier(.3,0,.5,1)'});e.animate([{translate:`${dx*26}px 0`},{translate:'0 0'}],{duration:380,easing:E})}
  if(!head)return;
  if(t&&old&&old!==t.textContent){const g=document.createElement('div');g.className='t-old';g.setAttribute('aria-hidden','true');g.textContent=old;t.parentElement.appendChild(g);g.animate([{opacity:1},{opacity:0}],{duration:110,easing:'ease-in',fill:'forwards'}).onfinish=()=>g.remove();setTimeout(()=>g.remove(),260);
    t.animate([{opacity:0},{opacity:1}],{duration:200,delay:70,easing:'ease-out',fill:'backwards'})}
  const p=head.querySelector('p');if(p)p.animate([{opacity:0},{opacity:1}],{duration:200,delay:70,easing:'ease-out',fill:'backwards'});
  head.querySelectorAll('.hello-acts>*').forEach(b=>{if(b.classList.contains('me-btn')&&from!=='profile')return;b.animate([{opacity:0,scale:.9},{opacity:1,scale:1}],{duration:220,delay:50,easing:MO.ease,fill:'backwards'})})}

/* ---------- rows glide, new rows settle ---------- */
const MO_ROWS='.exc[id],.fdc[data-id],.exc.open .set,.exc.open .stp,.exc.open .feelrow';
const moKey=e=>e.id||(e.classList.contains('feelrow')?'feel':'')||(e.classList.contains('stp')?'p'+[...e.closest('.exc').querySelectorAll('.stp')].indexOf(e):'')||(e.dataset.id?'f'+e.dataset.id:(()=>{const c=e.querySelector('.check');return c?`s${c.dataset.i}-${c.dataset.j}`:''})());
function moSnap(root){if(!root||MO.hold||!MO.on())return null;const m=new Map();root.querySelectorAll(MO_ROWS).forEach(e=>{const k=moKey(e);if(k)m.set(k,e.getBoundingClientRect().top)});return m}
function moPlay(root,m){if(!m||!m.size)return;const jobs=[];root.querySelectorAll(MO_ROWS).forEach(e=>{const k=moKey(e);if(!k)return;const r=e.getBoundingClientRect();jobs.push([e,m.has(k)?m.get(k)-r.top:null,r.top])});
  /* a set inside a card that itself moves already travels with it */
  const card=new Map(jobs.filter(j=>j[0].classList.contains('exc')).map(j=>[j[0],j[1]||0]));
  for(const [e,d0,top] of jobs){if(top>innerHeight+200||top<-400)continue;
    if(d0===null){moIn(e,0,10,300);continue}
    const p=!e.classList.contains('exc')&&e.closest('.exc'),d=d0-(p&&card.get(p)||0);if(Math.abs(d)>1&&Math.abs(d)<700)e.animate([{translate:`0 ${d}px`},{translate:'0 0'}],{duration:340,easing:MO.ease})}}
/* a block that opens: it unrolls from nothing, its text follows */
function moUnfold(el,ms=280){if(!el||!MO.on())return;const h=el.getBoundingClientRect().height;if(!h)return;el.style.overflow='hidden';
  const st=getComputedStyle(el),a=el.animate([{height:'0px',marginTop:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0},{height:h+'px',marginTop:st.marginTop,paddingTop:st.paddingTop,paddingBottom:st.paddingBottom,opacity:1}],{duration:ms,easing:MO.ease});a.onfinish=a.oncancel=()=>{el.style.overflow=''}}

/* ---------- moments ---------- */
const moWrap=(k,fn)=>{const o=act[k];if(o)act[k]=function(...a){return fn(o,...a)}};
moWrap('sel',(o,d,...a)=>{const p=ui.sel;o(d,...a);if(d.d!==p)moBelow('.week',d.d>p?1:-1)});
moWrap('planDay',(o,d,...a)=>{const p=ui.planDay;o(d,...a);if(+d.i!==p)moBelow('.chips',+d.i>p?1:-1)});
moWrap('ptab',(o,d,...a)=>{const L=[...document.querySelectorAll('#main .tabs3 [data-v]')].map(b=>b.dataset.v),p=L.indexOf(ui.ptab||L[0]),n=L.indexOf(d.v),same=ui.ptab===d.v;o(d,...a);if(!same)moBelow('.tabs3',n>p?1:-1)});
moWrap('mTab',(o,d,...a)=>{const p=ui.mTab;o(d,...a);if(ui.mTab!==p&&MO.on())moIn(document.querySelector('#sheetRoot .mpane:not([hidden])'),ui.mTab==='mus'?26:-26,0)});
moWrap('calMove',(o,d,...a)=>{o(d,...a);if(MO.on())moIn(document.querySelector('#sheetRoot .month'),+d.d>0?26:-26,0)});
moWrap('toggleWhy',(o,...a)=>{MO.hold=true;const from=document.querySelector('.why-pop');o(...a);MO.hold=false;if(!from)moUnfold(document.querySelector('.why-pop'))});
moWrap('openEx',(o,...a)=>{MO.hold=true;o(...a);MO.hold=false});
/* a finished set: the tick wipes in, one soft ring leaves the button */
moWrap('tick',(o,d,...a)=>{o(d,...a);if(!MO.on())return;const b=document.querySelector(`#main .check[data-i="${d.i}"][data-j="${d.j}"]`);if(!b||b.getAttribute('aria-pressed')!=='true')return;
  const s=b.querySelector('svg');if(s)s.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:300,delay:40,easing:MO.ease,fill:'backwards'});
  b.animate([{scale:.82},{scale:1}],{duration:380,easing:MO.ease});
  const r=document.createElement('i');r.className='rip mo-ring';b.appendChild(r);setTimeout(()=>r.remove(),620)});
/* the workout bar grows out of its chip and back */
moWrap('dockToggle',(o,...a)=>{const el=()=>document.querySelector('#dock .dock,#dock .wchip'),b=el(),h0=b&&b.offsetHeight,c0=b&&b.className;o(...a);const n=el();if(!n||!MO.on())return;
  if(b===n&&h0&&n.offsetHeight!==h0){n.style.overflow='hidden';const an=n.animate([{height:h0+'px'},{height:n.offsetHeight+'px'}],{duration:260,easing:MO.ios});an.onfinish=an.oncancel=()=>{n.style.overflow=''}}
  else if(c0!==n.className)n.animate([{opacity:0,translate:'0 14px',scale:.96},{opacity:1,translate:'0 0',scale:1}],{duration:300,easing:MO.ease})});
/* Finish becomes Save workout: the same button travels down and widens, its words change on the way. So there is only one button to press */
moWrap('finish',(o,...a)=>{const f=document.querySelector('.dock.open .fin-w .btn-primary'),r=f&&MO.on()?f.getBoundingClientRect():null,cs=r&&getComputedStyle(f).font;o(...a);if(!r)return;
  const s=document.querySelector('.dock [data-a="saveWorkout"]');if(!s||!s.animate)return;const t=s.getBoundingClientRect(),g=document.createElement('div');
  g.className='fin-fly';g.setAttribute('aria-hidden','true');g.innerHTML=`<span>Finish</span><span>${s.innerHTML}</span>`;g.style.font=cs;document.body.appendChild(g);s.style.visibility='hidden';
  const box=b=>({left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'}),O={duration:420,easing:MO.ios,fill:'both'},[x,y]=g.children;
  const run=g.animate([box(r),box(t)],O);x.animate([{opacity:1},{opacity:0}],{duration:170,easing:'ease-out',fill:'both'});y.animate([{opacity:0},{opacity:1}],{duration:190,delay:90,easing:'ease-out',fill:'both'});
  document.querySelectorAll('.dock .dock-more .inner>*').forEach(e=>{if(e!==s)e.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300,delay:140,easing:MO.ease,fill:'backwards'})});
  /* a redraw while it flies (the timer ticks) may bring the real button back early, so it is found again at the end */
  const end=()=>{g.remove();document.querySelectorAll('.dock [data-a="saveWorkout"]').forEach(e=>e.style.visibility='')};run.onfinish=end;run.oncancel=end;setTimeout(end,700)});
