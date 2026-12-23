/* ---------- Home poster: today's workout over a picture of the muscles it trains ----------
   Shown until you press Start. Tapping an exercise opens the full list of sets, exactly as before. */
const HERO=['chest-shoulders','back-biceps','chest-triceps','shoulders-arms','push','pull','legs','upper-body','lower-body','full-body','shoulders','back-shoulders','shoulders-biceps','shoulders-triceps','chest','back','abs','arms','biceps','triceps','glutes','calves','chest-back','chest-biceps','back-triceps','chest-legs','chest-abs','back-legs','back-abs','shoulders-legs','shoulders-abs','biceps-legs','biceps-abs','triceps-legs','triceps-abs'];
/* pictures that also have a light-mode version */
const HERO_L=[...HERO,'rest-day'];
const HERO_M={'chest-shoulders':['Chest','Shoulders'],'back-biceps':['Back','Biceps'],'chest-triceps':['Chest','Triceps'],'shoulders-arms':['Shoulders','Biceps','Triceps'],push:['Chest','Shoulders','Triceps'],pull:['Back','Shoulders','Biceps'],legs:['Legs'],'upper-body':['Chest','Back','Shoulders','Biceps','Triceps'],'lower-body':['Legs','Abs'],'full-body':['Chest','Shoulders','Biceps','Abs','Legs'],shoulders:['Shoulders'],'back-shoulders':['Back','Shoulders'],'shoulders-biceps':['Shoulders','Biceps'],'shoulders-triceps':['Shoulders','Triceps'],chest:['Chest'],back:['Back'],abs:['Abs'],arms:['Biceps','Triceps'],biceps:['Biceps'],triceps:['Triceps'],glutes:['Glutes'],calves:['Calves'],'chest-back':['Chest','Back'],'chest-biceps':['Chest','Biceps'],'back-triceps':['Back','Triceps'],'chest-legs':['Chest','Legs'],'chest-abs':['Chest','Abs'],'back-legs':['Back','Legs'],'back-abs':['Back','Abs'],'shoulders-legs':['Shoulders','Legs'],'shoulders-abs':['Shoulders','Abs'],'biceps-legs':['Biceps','Legs'],'biceps-abs':['Biceps','Abs'],'triceps-legs':['Triceps','Legs'],'triceps-abs':['Triceps','Abs']};
function heroPic(exs){
  const cnt={},raw=new Set();exs.forEach(e=>{let g=exNameGroup(e);if(!g)return;raw.add(g);g={RearDelts:'Shoulders',Quads:'Legs',Hamstrings:'Legs',Glutes:'Legs',Calves:'Legs'}[g]||g;cnt[g]=(cnt[g]||0)+1});
  /* 1. a picture of exactly these muscles  2. the picture with the day's automatic name  3. the one that shares most of them */
  if(raw.size===1){if(raw.has('Glutes'))return 'glutes';if(raw.has('Calves'))return 'calves'}
  const key=Object.keys(cnt).sort().join(),same=HERO.find(h=>[...HERO_M[h]].sort().join()===key);if(same)return same;
  const nm=dayAutoName({exercises:exs},0).toLowerCase(),w=nm.split(' & ').map(x=>x.replace(/\s+/g,'-')),k=w.length===2?[w.join('-'),w[1]+'-'+w[0]]:[w[0]];
  const hit=k.find(x=>HERO.includes(x));if(hit)return hit;
  let best=HERO[9],bs=-9;HERO.forEach(h=>{const m=HERO_M[h],tot=Object.values(cnt).reduce((a,b)=>a+b,0)||1,s=m.reduce((t,g)=>t+(cnt[g]||0),0)/tot-m.filter(g=>!cnt[g]).length*.22-Object.keys(cnt).filter(g=>g!=='Abs'&&!m.includes(g)).length*.2;if(s>bs){bs=s;best=h}});return best}
const heroOn=()=>!!(S.active&&!S.active.started&&ui.sel===todayISO()&&!ui.homeList&&S.active.exercises.length);
/* light pictures are used once every day of the plan has one; until then the whole week stays dark, so days match */
const heroLtAll=()=>S.plan.filter(hasEx).every(d=>HERO_L.includes(heroPic(d.exercises)));
const heroLt=k=>document.documentElement.classList.contains('lt')&&HERO_L.includes(k)&&heroLtAll();
/* the week's pictures are loaded and unpacked ahead, so changing the day shows them at once */
const heroKept=new Map();
function heroWarm(){for(const k of new Set([...S.plan.filter(hasEx).map(d=>heroPic(d.exercises)),'rest-day'])){const u=`img/hero/${k}${heroLt(k)?'-light':''}.webp`;if(accNow()!==ACC_DEF)limeT(u);if(heroKept.has(u))continue;const i=new Image();i.src=u;heroKept.set(u,i);if(i.decode)i.decode().catch(()=>heroKept.delete(u))}}
const heroImg=k=>`<div class="hero-pic" aria-hidden="true"><img src="${limeT(`img/hero/${k}${heroLt(k)?'-light':''}.webp`)}" alt="" decoding="async"></div>`;
/* a new picture is unpacked away from the screen first and then fades in, so the phone never stops to do it */
function heroShow(){const i=document.querySelector('#main .hero-pic img');if(!i)return;const s=i.getAttribute('src');if(i._s===s)return;i._s=s;
  i.style.opacity='0';const go=()=>{if(i._s!==s)return;i.style.opacity='';if(i.animate&&MO.on())i.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'})};i.decode?i.decode().then(go,go):go()}
/* names only, two side by side. Rows close up as the list grows, so 12 fit on a normal phone; past that the list itself scrolls */
const heroNm=n=>n.length>21?n.replace(/\s+machine$/i,''):n;
function heroRows(L,tap){return `<div class="hero-list${L.length>8?' n12':L.length>6?' n8':''}">${L.map(e=>tap?`<button class="tap" data-a="heroEx" data-id="${e.id}" aria-label="${esc(e.name)}">${esc(heroNm(e.name))}</button>`:`<span>${esc(heroNm(e.name))}</span>`).join('')}</div>`}
/* the poster takes exactly the space left on the screen */
function heroFit(){const h=document.querySelector('.hero');if(!h)return;h.style.setProperty('--hh',Math.max(400,innerHeight-Math.round(h.getBoundingClientRect().top+scrollY))+'px');heroFade()}
/* the page stays still; a list too long for its space scrolls by itself, with a soft edge while there is more below */
function heroFade(){const l=document.querySelector('.hero-list');if(l)l.classList.toggle('fade',l.scrollHeight-l.clientHeight-l.scrollTop>4)}
document.addEventListener('scroll',e=>{if(e.target.classList&&e.target.classList.contains('hero-list'))heroFade()},{capture:true,passive:true});
function heroHome(a){const L=a.exercises.filter(e=>!e.skipped),n=L.reduce((t,e)=>t+e.sets.length,0),m=(leftText(a).match(/(\d+) min/)||[])[1];
  const pk=heroPic(L);return `<section class="hero${L.length>6?' long':''}${heroLt(pk)?' lp':''}" id="hero">${heroImg(pk)}
    <div class="hero-n"><b class="tn">${m||n}</b><span>${m?'minutes':'sets'}</span></div>
    <div class="hero-b"><h2>${esc(a.dayName)}</h2><p>${L.length} exercise${L.length===1?'':'s'}</p>${heroRows(L,true)}
    <div class="hero-go"><button class="btn btn-primary tap" data-a="start">Start</button><button class="icon-round tap" data-a="dockToggle" aria-label="Details and change workout">${I('dots',20)}</button>${extraDraft()?`<button class="icon-round tap" data-a="dropDraft" aria-label="Remove this workout">${I('x',18)}</button>`:''}</div></div></section>`}
function heroPlain(k,t,p,rows=''){return `<section class="hero plain${heroLt(k)?' lp':''}">${heroImg(k)}<div class="hero-b"><h2>${t}</h2><p>${p}</p>${rows}</div></section>`}
