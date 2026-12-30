/* ===== Swiping days =====
   The week strip on Home and Food, and the workout on Home, are pages that follow the finger: the one before and the one after
   sit beside them and come in with it. Let go early and it springs back. The neighbours are built only when a swipe starts.
   On Home a swipe goes from workout to workout: days you trained, today, and the training days ahead. Not while a workout is running. */
const DSW=(()=>{
  let g=null,left=null;const EASE='cubic-bezier(.22,.8,.3,1)';
  const live=()=>!!(S.active&&S.active.started);
  const as=(k,v,f)=>{const o=ui[k];ui[k]=v;try{return f()}finally{ui[k]=o}};
  const node=h=>{const t=document.createElement('div');t.innerHTML=h;t.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return t};
  /* the week before opens on its Sunday and the week after on its Monday, as if the days were one long strip; today when that week holds it */
  const weekTo=(d,dn)=>{const x=addDays(weekStart(d),dn<0?-1:7),t=todayISO();return weekStart(x)===weekStart(t)?t:x};
  function workoutTo(d,dn){const t=todayISO(),has=x=>x===t||S.sessions.some(s=>s.date===x)||x>t&&(p=>p&&!p.rest)(projectDay(x));
    for(let k=1,x=d;k<=(dn<0?400:21);k++){x=addDays(x,dn);if(has(x))return x}return null}
  const KIND={
    week:{to:dn=>weekTo(ui.sel,dn),html:d=>as('sel',d,weekStrip),go:d=>act.sel({d})},
    food:{to:dn=>{const t=todayISO();if(dn>0&&weekStart(fdDay())===weekStart(t))return null;return weekTo(fdDay(),dn)},html:d=>as('foodDay',d,fdStrip),go:d=>act.foodDay({d})},
    day:{to:dn=>workoutTo(ui.sel,dn),go:d=>{ui.sel=d;ui.confirm=null;lookRender()}}};
  /* everything on Home under the week strip */
  const under=()=>{const o=[];let w=$('#week');for(let n=w&&w.nextElementSibling;n;n=n.nextElementSibling)o.push(n);return o};
  function dayPage(d){const t=node(as('sel',d,viewWorkout)),w=t.querySelector('.week');while(t.firstChild&&t.firstChild!==w)t.firstChild.remove();if(w)w.remove();return t}
  function tidy(){if(left){left();left=null}}
  /* lay the pages out: the real one stays where it is, its neighbours go in a layer beside it */
  function build(kind,els,dates){tidy();const K=KIND[kind],r=els[0].getBoundingClientRect(),day=kind==='day',box=$('#main .vsec').getBoundingClientRect(),cs=getComputedStyle($('#main .vsec')),
      step=day?innerWidth:r.width+14,fly=document.createElement('div');fly.className='dsw';fly.setAttribute('aria-hidden','true');fly.style.cssText=`top:${r.top}px;${day?'bottom:0':`height:${r.height+4}px`}`;
    /* a page starts right under the week strip and brings its own top margin, exactly where the real one will be drawn */
    const wk=day&&$('#week'),top=wk?wk.getBoundingClientRect().bottom+(parseFloat(getComputedStyle(wk).marginBottom)||0)+(parseFloat(cs.rowGap)||0)-r.top:0;
    for(const dn of [-1,1]){const d=dates[dn];if(!d)continue;let p;if(day){p=dayPage(d);p.className='vsec';p.style.gap=cs.rowGap}else{p=node(K.html(d))}
      p.style.cssText+=`;position:absolute;top:${top}px;left:${box.left+dn*step}px;width:${box.width}px`;fly.appendChild(p)}
    $('#main').appendChild(fly);if(day)fly.querySelectorAll('.hero').forEach(h=>h.style.setProperty('--hh',Math.max(400,innerHeight-Math.round(h.getBoundingClientRect().top+scrollY))+'px'));return {fly,step,all:[...els,fly]}}
  const put=(L,x)=>L.forEach(e=>{e.style.transform=x?`translate3d(${x}px,0,0)`:''});
  function slide(L,a,b,ms,done){if(!MO.on())ms=1;const k=[{transform:`translate3d(${a}px,0,0)`},{transform:`translate3d(${b}px,0,0)`}];let one=false;const end=()=>{if(!one){one=true;done()}};
    put(L,b);L.forEach((e,i)=>{const n=e.animate(k,{duration:ms,easing:EASE});if(!i)n.onfinish=n.oncancel=end});setTimeout(end,ms+120)}
  /* the new page is drawn for real under its copy; the copy goes once the real picture has shown */
  function land(P,kind,d){const K=KIND[kind],real=P.all.filter(e=>e!==P.fly);put(real,0);MO.hold=true;K.go(d);MO.hold=false;const off=()=>{P.fly.remove()};
    if(kind!=='day'){requestAnimationFrame(()=>requestAnimationFrame(off));return}
    left=off;const im=$('#main .vsec .hero-pic img'),z=()=>setTimeout(()=>{off();if(left===off)left=null},230);im&&im.decode?im.decode().then(z,z):z()}
  const start=e=>{const t=e.target;g=null;if(e.touches.length>1||ui.sheet||!t.closest||!t.closest('#main')||t.closest('input'))return;
    const w=t.closest('#week')?'week':t.closest('#fdWeek')?'food':ui.view==='workout'&&!live()&&$('#week')&&$('#week').compareDocumentPosition(t)&4&&!t.closest('#week')?'day':null;if(!w)return;
    g={kind:w,x:e.touches[0].clientX,y:e.touches[0].clientY,t:e.timeStamp,on:false}};
  const move=e=>{if(!g||g.busy)return;const p=e.touches[0],dx=p.clientX-g.x,dy=p.clientY-g.y;
    if(!g.on){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;if(Math.abs(dx)<Math.abs(dy)*1.2){g=null;return}
      g.on=true;g.x+=dx;g.to={'-1':KIND[g.kind].to(-1),1:KIND[g.kind].to(1)};g.els=g.kind==='day'?under():[$(g.kind==='week'?'#week':'#fdWeek')];if(!g.els.length){g=null;return}g.P=build(g.kind,g.els,g.to);g.dx=0;g.v=0;g.lx=p.clientX;g.lt=e.timeStamp;return}
    const dt=Math.max(1,e.timeStamp-g.lt);g.v=.6*g.v+.4*(p.clientX-g.lx)/dt;g.lx=p.clientX;g.lt=e.timeStamp;
    const x=p.clientX-g.x;g.dx=g.to[x<0?1:-1]?Math.max(-g.P.step,Math.min(g.P.step,x)):x*.22;if(!g.raf){const q=g;q.raf=requestAnimationFrame(()=>{q.raf=0;if(!q.done)put(q.P.all,q.dx)})}};
  const end=e=>{const q=g;g=null;if(!q||!q.on)return;q.done=true;DSW.at=Date.now();const dn=q.dx<0?1:-1,d=q.to[dn],go=e.type==='touchend'&&d&&(Math.abs(q.dx)>q.P.step*.22||Math.abs(q.v)>.35&&Math.sign(q.v)===-dn&&Math.abs(q.dx)>16);
    if(!go){slide(q.P.all,q.dx,0,260,()=>{put(q.P.all,0);q.P.fly.remove()});return}
    buzz(8);const ms=Math.round(200+120*(1-Math.abs(q.dx)/q.P.step));
    /* the workout moved to another week: the strip above turns its page with it. Same week: the lime day moves at once */
    let W=null;if(q.kind==='day'){const wk=$('#week');if(weekStart(d)!==weekStart(ui.sel)){W=build2(wk,d,dn);slide(W.all,0,-dn*W.step,ms,()=>{})}else wk.querySelectorAll('.day').forEach(b=>b.classList.toggle('sel',b.dataset.d===d))}
    slide(q.P.all,q.dx,-dn*q.P.step,ms,()=>{if(W)put(W.all.slice(0,1),0);land(q.P,q.kind,d);if(W)requestAnimationFrame(()=>requestAnimationFrame(()=>W.fly.remove()))})};
  const build2=(wk,d,dn)=>{const o=left;left=null;const P=build('week',[wk],{[dn]:d});left=o;return P};
  document.addEventListener('touchstart',start,{passive:true});document.addEventListener('touchmove',move,{passive:true});document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true});
  /* a swipe that began on a button is not a tap on it */
  document.addEventListener('click',e=>{if(Date.now()-DSW.at<350){e.stopPropagation();e.preventDefault()}},true);
  return {at:0}})();
