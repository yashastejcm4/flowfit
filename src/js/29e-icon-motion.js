/* ===== Icon motion: each icon does what it stands for, once: when you tap it or when its screen opens. Never on a loop. ===== */
const icEl=(root,sel)=>root?[...root.querySelectorAll(sel)]:[];
const icGo=(els,frames,ms,o={})=>els.forEach((e,i)=>e.animate&&e.animate(frames,{duration:ms,delay:(o.delay||0)+(o.step||0)*i,easing:o.ease||'cubic-bezier(.33,0,.2,1)',fill:'backwards'}));
/* ---------- bottom bar ---------- */
const NAV_MO={
 /* the dumbbell is pressed up and put back down */
 library:s=>icGo([s],[{transform:'none'},{transform:'translateY(2px)',offset:.18},{transform:'translateY(-5px) rotate(-7deg)',offset:.5},{transform:'translateY(-5px) rotate(-7deg)',offset:.62},{transform:'none'}],640),
 /* the back page slides out and tucks in again while the front one steps aside */
 plan:s=>{icGo(icEl(s,'.nb'),[{transform:'none'},{transform:'translate(3px,-1px) rotate(9deg)',offset:.45},{transform:'none'}],600);icGo(icEl(s,'.nf,.nd'),[{transform:'none'},{transform:'translate(-2.5px,1px)',offset:.45},{transform:'none'}],600)},
 /* the door swings open and closes */
 workout:s=>{const f=[{transform:'none'},{transform:'scaleX(.22)',offset:.42},{transform:'scaleX(.22)',offset:.56},{transform:'none'}];icGo(icEl(s,'.nf'),f,680);icGo(icEl(s,'.nd'),[{opacity:1},{opacity:0,offset:.2},{opacity:0,offset:.78},{opacity:1}],680)},
 /* food drops into the bowl, the bowl takes the weight */
 food:s=>{icGo(icEl(s,'.n1'),[{transform:'translateY(-9px)',opacity:0},{transform:'none',opacity:1}],380,{ease:'cubic-bezier(.3,0,.3,1)'});icGo(icEl(s,'.n2'),[{transform:'translateY(-10px)',opacity:0},{transform:'none',opacity:1}],380,{delay:120,ease:'cubic-bezier(.3,0,.3,1)'});icGo(icEl(s,'.nf'),[{transform:'none'},{transform:'translateY(1.6px)',offset:.4},{transform:'none'}],420,{delay:300})},
 /* the bars grow one after another */
 progress:s=>['.n1','.n2','.n3'].forEach((c,i)=>icGo(icEl(s,c),[{transform:'scaleY(.12)'},{transform:'none'}],480,{delay:i*90,ease:'cubic-bezier(.22,1,.36,1)'}))};
function navPlay(v){const s=document.querySelector(`.navbar [data-v="${v}"] .nvi`);if(s&&NAV_MO[v]&&MO.on())NAV_MO[v](s)}
/* ---------- the rest ---------- */
const IC_MO={
 camera:s=>icGo(icEl(s,'.ic-lens'),[{transform:'none'},{transform:'scale(.25)',offset:.35},{transform:'scale(1.12)',offset:.7},{transform:'none'}],460),
 cup:s=>icGo([s],[{transform:'none'},{transform:'rotate(-14deg) translateY(-2px)'},{transform:'rotate(12deg) translateY(1px)'},{transform:'rotate(-10deg) translateY(-2px)'},{transform:'rotate(7deg)'},{transform:'none'}],620,{ease:'ease-in-out'}),
 upload:s=>icGo(icEl(s,'.ic-arr'),[{transform:'translateY(5px)',opacity:0},{transform:'translateY(-1.5px)',opacity:1,offset:.7},{transform:'none',opacity:1}],520),
 download:s=>icGo(icEl(s,'.ic-arr'),[{transform:'translateY(-5px)',opacity:0},{transform:'translateY(1.5px)',opacity:1,offset:.7},{transform:'none',opacity:1}],520),
 keyboard:s=>icGo(icEl(s,'.ic-keys rect'),[{opacity:0},{opacity:1,offset:.4},{opacity:0}],240,{step:90}),
 calendar:s=>icGo(icEl(s,'.ic-top'),[{transform:'none'},{transform:'scaleY(.15)',offset:.45},{transform:'none'}],480),
 pencil:s=>icGo(icEl(s,'.ic-pen'),[{transform:'none'},{transform:'translate(-1.5px,1px) rotate(-6deg)',offset:.3},{transform:'translate(2.5px,1px) rotate(5deg)',offset:.65},{transform:'none'}],560,{ease:'ease-in-out'}),
 trash:s=>icGo([s],[{transform:'none'},{transform:'rotate(-9deg)'},{transform:'rotate(7deg)'},{transform:'none'}],420,{ease:'ease-in-out'}),
 trophy:s=>icGo([s],[{transform:'scale(.7) rotate(-10deg)',opacity:.3},{transform:'scale(1.06) rotate(3deg)',opacity:1,offset:.6},{transform:'none'}],560),
 clip:s=>icGo([s],[{transform:'none'},{transform:'translateY(-2.5px)',offset:.4},{transform:'none'}],440),
 repeat:s=>icGo([s],[{transform:'rotate(0)'},{transform:'rotate(180deg)'}],520),
 dumbbell:s=>icGo([s],[{transform:'none'},{transform:'translateY(-3px) rotate(-8deg)',offset:.45},{transform:'none'}],520),
 food:s=>icGo([s],[{transform:'none'},{transform:'translateY(-2px)',offset:.4},{transform:'none'}],420),
 phone:s=>icGo([s],[{transform:'none'},{transform:'rotate(-8deg)'},{transform:'rotate(6deg)'},{transform:'none'}],420,{ease:'ease-in-out'}),
 data:s=>icGo(icEl(s,'path'),[{transform:'translateY(-3px)',opacity:.2},{transform:'none',opacity:1}],320,{step:70})};
const icName=s=>{for(const c of s.classList)if(c.startsWith('ic-')&&IC_MO[c.slice(3)])return c.slice(3);return null};
function icPlay(s){if(!s||!MO.on())return;const n=icName(s);if(n)IC_MO[n](s)}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a,[data-a]');if(!b||b.closest('.navbar'))return;const s=b.querySelector('svg.i.f');if(s&&!s.closest('.xc-pic'))icPlay(s)},{capture:true});
/* a screen opens: its main icons play one after another */
const IC_IN={food:'.fd-photo svg.i.f,.fd-quick svg.i.f',workout:'.hello-acts svg.i.f',plan:'.hello-acts svg.i.f',profile:'.s-ic svg.i.f'};
function icEnter(v){if(!MO.on()||!IC_IN[v])return;document.querySelectorAll('#main '+IC_IN[v]).forEach((s,i)=>setTimeout(()=>icPlay(s),160+i*70))}

/* ---------- numbers count to their value, only when it is new or has changed ---------- */
const CNT_SEL='.fdg-n,.stat .v,.kv .v,.body4 .v,.big .v,.hero-n b,.fdg-t b',CNT=new Map();
function countUp(){if(!MO.on())return;const root=document.querySelector('#main .vsec');if(!root)return;
  root.querySelectorAll(CNT_SEL).forEach((el,i)=>{const n=[...el.childNodes].find(x=>x.nodeType===3&&/\d/.test(x.nodeValue));if(!n)return;
    const txt=n.nodeValue,m=txt.match(/^(\s*)([\d,]+(?:\.\d+)?)(.*)$/s);if(!m)return;const to=parseFloat(m[2].replace(/,/g,'')),key=(root.dataset.v||'')+(root.dataset.v==='progress'?ui.ptab:'')+i,was=CNT.has(key)?CNT.get(key):0;CNT.set(key,to);
    if(was===to||!(to>0)||el.getBoundingClientRect().top>innerHeight)return;
    const dec=(m[2].split('.')[1]||'').length,comma=m[2].includes(','),t0=performance.now(),ms=420;let last=txt;
    const show=v=>{const x=v.toFixed(dec);return m[1]+(comma?Number(x).toLocaleString('en-US',{minimumFractionDigits:dec}):x)+m[3]};
    const step=now=>{if(n.nodeValue!==last||!n.isConnected){if(n.nodeValue===last)n.nodeValue=txt;return}const p=Math.min(1,Math.max(0,(now-t0)/ms)),k=1-Math.pow(1-p,3);last=p<1?show(was+(to-was)*k):txt;n.nodeValue=last;if(p<1)requestAnimationFrame(step)};
    last=show(was);n.nodeValue=last;requestAnimationFrame(step)})}
/* the consistency bars fill week by week */
function consistPlay(){if(!MO.on())return;document.querySelectorAll('#main .consist .cw').forEach((r,k)=>r.querySelectorAll('i.on').forEach((d,j)=>d.animate([{transform:'scaleX(0)',opacity:.2},{transform:'none',opacity:1}],{duration:320,delay:80+k*45+j*28,easing:MO.ease,fill:'backwards'})))}
moWrap('nav',(o,d,...a)=>{const p=ui.view;o(d,...a);if(ui.view!==p)navPlay(ui.view)});
/* the new screen is really there now: counting before this changed the numbers on the screen you were leaving */
function viewIn(v){icEnter(v);countUp();if(v==='progress')consistPlay()}
moWrap('ptab',(o,d,...a)=>{const p=ui.ptab;o(d,...a);if(ui.ptab===p)return;countUp();consistPlay()});
setTimeout(()=>{icEnter(ui.view)},900);
