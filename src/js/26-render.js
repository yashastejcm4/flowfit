/* ---------- render ---------- */
const isRip=n=>n.nodeType===1&&(n.classList.contains('rip')||n.classList.contains('slid'));
const FIELDS=/^(INPUT|TEXTAREA|SELECT)$/;
function updateNode(f,t){
  if(f.nodeType!==1){if(f.nodeValue!==t.nodeValue)f.nodeValue=t.nodeValue;return}
  /* the browser compares a whole branch far faster than we can walk it: nothing changed here, nothing to do (typed text isn't part of that, so fields are always looked at) */
  if(f.isEqualNode(t)&&!FIELDS.test(f.tagName)&&!f.querySelector('input,textarea,select'))return;
  for(const a of [...f.attributes]) if(!t.hasAttribute(a.name)) f.removeAttribute(a.name);
  for(const a of [...t.attributes]) if(f.getAttribute(a.name)!==a.value) f.setAttribute(a.name,a.value);
  if(f.tagName==='INPUT'){if(f!==document.activeElement){const v=t.getAttribute('value')??'';if(f.value!==v)f.value=v}return}
  if(f.tagName==='TEXTAREA'){if(f!==document.activeElement&&f.value!==t.value)f.value=t.value;return}
  if(f.tagName==='SELECT'){f.innerHTML=t.innerHTML;return}
  morphChildren(f,t);
}
function morphChildren(from,to){
  const kids=[...from.childNodes], used=new Set(), byId=new Map();
  kids.forEach(n=>{if(n.nodeType===1&&n.id)byId.set(n.id,n)});
  let ptr=0, prev=null;
  for(const t of [...to.childNodes]){
    let f=null;
    if(t.nodeType===1&&t.id){f=byId.get(t.id)||null;if(f&&(used.has(f)||f.nodeName!==t.nodeName))f=null}
    else{
      while(ptr<kids.length){const c=kids[ptr];if(used.has(c)||isRip(c)||(c.nodeType===1&&c.id)){ptr++;continue}break}
      const c=kids[ptr];if(c&&c.nodeType===t.nodeType&&c.nodeName===t.nodeName){f=c;ptr++}
    }
    if(f){used.add(f);updateNode(f,t)}else f=t;
    let ref=prev?prev.nextSibling:from.firstChild;
    while(ref&&isRip(ref))ref=ref.nextSibling;
    if(f!==ref)from.insertBefore(f,ref);
    prev=f;
  }
  kids.forEach(n=>{if(!used.has(n)&&!isRip(n)&&n.parentNode===from)try{n.remove()}catch(e){}});
}
function patch(el,html){const t=el.cloneNode(false);t.innerHTML=html;morphChildren(el,t)}
function applyTheme(){const t=S.ob||ui.obEnd?'dark':S.settings.theme; /* setup is always dark, like its picture */const k=t+'|'+S.settings.accent+(S.ob||ui.obEnd?'|setup':'');if(applyTheme.k===k)return;applyTheme.k=k;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t);document.documentElement.classList.toggle('lt',t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme: light)').matches));statusBar();if(typeof applyAccent==='function')applyAccent()}
/* keep the phone's status bar solid and out of the way, in the app's own colour, so content never scrolls under the clock */
/* the status bar is one flat colour, so it takes the colour of the page's top edge (the light in --g-sky, 30-system.css) */
function barColor(dark){const a=hexRgb(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||ACC_DEF),mix=(x,y,t)=>x.map((v,i)=>v*(1-t)+y[i]*t);
  return rgbHex((dark?mix(mix([9,9,10],[255,255,255],.044),a,.099):mix([248,250,242],a,.185)).map(Math.round))}
/* full pages are always dark, except the food day page, which follows the theme */
const mdDark=()=>!!(ui.mdl&&ui.mdl.some(r=>!r.classList.contains('fx')));
function statusBar(){try{const SB=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.StatusBar;if(!SB||!isNative())return;const t=ui.tour?(lum(hexRgb(ui.tour))<.2?'dark':'light'):S.ob||ui.obEnd?'dark':S.settings.theme,dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);const tr=ui.tour,c=tr?tr:S.ob||ui.obEnd?'#000000':ui.qt?'#050505':mdDark()?'#0a0a0b':ui.stk?'#0a0a0b':barColor(dark);
  if(statusBar.c===c)return;statusBar.c=c;SB.setOverlaysWebView({overlay:false}).catch(()=>{});SB.setBackgroundColor({color:c}).catch(()=>{});SB.setStyle({style:dark||ui.stk||ui.qt||mdDark()?'DARK':'LIGHT'}).catch(()=>{});{const n=typeof NAT==='function'&&NAT();if(n&&n.bars)n.bars({light:!(dark||ui.stk||ui.qt||mdDark())}).catch(()=>{})}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c}catch(e){}}
const TABS=[['library','dumbbell','Exercises'],['plan','layers','Plan'],['workout','home','Home'],['food','food','Food'],['progress','chart','Progress']];
/* nav icons drawn for Flowfit: one stroke weight, rounded ends, no labels */
/* ---------- Glass icons ----------
   Nav icons are two pieces: a solid shape behind and a frosted pane in front. The part of the solid shape under the
   pane is really blurred, then the pane gets a light tint and a bright edge, like glass. */
function glassIcon(id,back,front,detail=''){return `<defs>
  <clipPath id="gc-${id}">${front}</clipPath>
  <mask id="gm-${id}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"/><g fill="#000">${front}</g></mask>
  <filter id="gf-${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.5"/></filter>
  <linearGradient id="gb-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="g-a"/><stop offset="1" class="g-b"/></linearGradient>
  <linearGradient id="gp-${id}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" class="g-p0"/><stop offset="1" class="g-p1"/></linearGradient>
  <linearGradient id="ge-${id}" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" class="g-e0"/><stop offset=".55" class="g-e1"/><stop offset="1" class="g-e2"/></linearGradient></defs>
  <g mask="url(#gm-${id})"><g fill="url(#gb-${id})">${back}</g></g>
  <g clip-path="url(#gc-${id})"><g fill="url(#gb-${id})" filter="url(#gf-${id})">${back}</g></g>
  <g fill="url(#gp-${id})">${front}</g><g fill="none" stroke="url(#ge-${id})" stroke-width=".8">${front}</g>${detail?`<g class="g-d">${detail}</g>`:''}`}
const NAVI={
 library:glassIcon('lib','<rect class="nb" x=".8" y="8.3" width="4.6" height="7.4" rx="1.8"/><rect class="nb" x="18.6" y="8.3" width="4.600" height="7.400" rx="1.800"/><rect class="nb" x="4" y="10.300" width="16" height="3.400" rx="1.200"/>','<rect class="nf" x="3.600" y="4" width="6.200" height="16" rx="2.400"/><rect class="nf" x="14.200" y="4" width="6.200" height="16" rx="2.400"/>'),
 plan:glassIcon('pln','<rect class="nb" x="8" y="1.500" width="13" height="16" rx="3.400"/>','<rect class="nf" x="3" y="5.500" width="14" height="17" rx="3.600"/>','<rect class="nd" x="6.300" y="10" width="7.400" height="1.700" rx=".85"/><rect class="nd" x="6.300" y="13.400" width="7.400" height="1.700" rx=".85"/><rect class="nd" x="6.300" y="16.800" width="4.400" height="1.700" rx=".85"/>'),
 workout:glassIcon('hom','<path class="nb" d="M10.300 2.200a2.600 2.600 0 0 1 3.400 0l7.300 6.300a2.600 2.600 0 0 1 .9 2v6.300a3.400 3.400 0 0 1-3.400 3.400h-13a3.400 3.400 0 0 1-3.400-3.400v-6.300a2.600 2.600 0 0 1 .9-2z"/>','<rect class="nf" x="6.400" y="11.600" width="11.200" height="11" rx="3.400"/>','<rect class="nd" x="9.300" y="16.300" width="5.400" height="1.700" rx=".85"/>'),
 food:glassIcon('fud','<circle class="nb n1" cx="8.700" cy="8.600" r="5"/><circle class="nb n2" cx="15.600" cy="7.400" r="5.400"/>','<path class="nf" d="M3 10.800h18a1.600 1.600 0 0 1 1.600 1.800c-.6 4.400-3.300 7.700-6.900 9.200a3 3 0 0 1-1.200.2h-5a3 3 0 0 1-1.200-.2c-3.600-1.500-6.300-4.800-6.900-9.200A1.600 1.600 0 0 1 3 10.800z"/>'),
 progress:glassIcon('prg','<rect class="nb n2" x="8.400" y="1.800" width="7.200" height="18.700" rx="2.600"/>','<rect class="nf n1" x="2.200" y="11.500" width="7.800" height="10.700" rx="2.600"/><rect class="nf n3" x="14" y="7" width="7.800" height="15.200" rx="2.600"/>')};
function buildNav(){$('#nav').innerHTML=`<div class="navbar nav6">${TABS.map(([v,ic,l])=>`<button class="tap" data-a="nav" data-v="${v}" aria-label="${l}"><i class="nvw"><svg class="nvi" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">${NAVI[v]}</svg></i><span class="nvl"${v==='workout'?' id="nvHome"':''}>${l}</span></button>`).join('')}</div>`}
function updateNav(){document.querySelectorAll('.navbar button').forEach(b=>{const on=b.dataset.v===ui.view;if(on!==b.hasAttribute('aria-current'))on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});navLive()}
/* while a workout runs and you're on another tab, "Home" becomes its clock: the rest left, or the time so far */
function navLive(){const l=$('#nvHome');if(!l)return;const a=S.active,on=a&&a.started&&ui.view!=='workout',rest=on&&ui.restEnd>Date.now();
  const t=on?rest?`Rest ${mmss(ui.restEnd-Date.now())}`:a.pausedAt?'Paused':mmss(wElapsed(a)):'Home';if(l.textContent!==t)l.textContent=t;l.classList.toggle('nvon',!!on);
  const b=l.closest('button');if(b)b.setAttribute('aria-label',on?rest?'Home. Workout running, resting':'Home. Workout running':'Home')}
let lastView=null; const VSEC={};
const LIVE_SHEETS=['settings','planset','coachset','dataset','lift','report','muscle'];

/* the phone switched light/dark: re-apply (applyTheme skips work when nothing changed) */
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{applyTheme.k=null;applyTheme()})}catch(e){}
