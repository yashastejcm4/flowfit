/* ---------- render ---------- */
const isRip=n=>n.nodeType===1&&n.classList.contains('rip');
function updateNode(f,t){
  if(f.nodeType!==1){if(f.nodeValue!==t.nodeValue)f.nodeValue=t.nodeValue;return}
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
function applyTheme(){const t=S.settings.theme;if(applyTheme.k===t+'|'+S.settings.accent)return;applyTheme.k=t+'|'+S.settings.accent;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t);statusBar();if(typeof applyAccent==='function')applyAccent()}
/* keep the phone's status bar solid and out of the way, in the app's own colour, so content never scrolls under the clock */
function statusBar(){try{const SB=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.StatusBar;if(!SB||!isNative())return;const t=S.settings.theme,dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);const c=dark?'#0a0a0a':'#f4f4f1';
  if(statusBar.c===c)return;statusBar.c=c;SB.setOverlaysWebView({overlay:false}).catch(()=>{});SB.setBackgroundColor({color:c}).catch(()=>{});SB.setStyle({style:dark?'DARK':'LIGHT'}).catch(()=>{});const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c}catch(e){}}
const TABS=[['library','dumbbell','Exercises'],['plan','layers','Plan'],['workout','home','Home'],['food','food','Food'],['progress','chart','Progress']];
/* nav icons drawn for Flowfit: one stroke weight, rounded ends, no labels */
const NAVI={
  library:'<g transform="rotate(-45 12 12)"><rect x="1.3" y="9.1" width="2.9" height="5.8" rx="1.3"/><rect x="4.6" y="6.3" width="3.7" height="11.4" rx="1.7"/><rect x="7.6" y="10.75" width="8.8" height="2.5" rx="1.25"/><rect x="15.7" y="6.3" width="3.7" height="11.4" rx="1.7"/><rect x="19.8" y="9.1" width="2.9" height="5.8" rx="1.3"/></g>',
  workout:'<path fill-rule="evenodd" d="M10.6 3.5a2.2 2.2 0 0 1 2.8 0l6.8 5.6c.5.4.8 1 .8 1.7V19a2 2 0 0 1-2 2h-4v-5.2a1.3 1.3 0 0 0-1.3-1.3h-3.4A1.3 1.3 0 0 0 9 15.8V21H5a2 2 0 0 1-2-2v-8.2c0-.7.3-1.3.8-1.7z"/>',
  plan:'<path fill-rule="evenodd" d="M7 3h10a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm1.5 5.2a1.1 1.1 0 0 0 0 2.2h7a1.1 1.1 0 0 0 0-2.2zm0 4.3a1.1 1.1 0 0 0 0 2.2h7a1.1 1.1 0 0 0 0-2.2zm0 4.3a1.1 1.1 0 0 0 0 2.2h4a1.1 1.1 0 0 0 0-2.2z"/>',
  food:'<g transform="translate(0 -1.6)"><path d="M5.4 10.6a2.9 2.9 0 0 1 3.9-2.5 3.4 3.4 0 0 1 6.1.4 2.7 2.7 0 0 1 3.2 2.1z"/><path d="M2.6 11.8h18.8c.6 0 1 .5.9 1.1-.6 4-3.6 6.9-7.4 7.6l.2.6a.8.8 0 0 1-.8 1H9.7a.8.8 0 0 1-.8-1l.2-.6c-3.8-.7-6.8-3.6-7.4-7.6-.1-.6.3-1.1.9-1.1z"/></g>',
  progress:'<g transform="translate(-.6 -1.4)"><rect x="3.5" y="13" width="4.4" height="8" rx="1.6"/><rect x="9.8" y="8.5" width="4.4" height="12.5" rx="1.6"/><rect x="16.1" y="3.5" width="4.4" height="17.5" rx="1.6"/></g>',
  profile:'<circle cx="12" cy="8.6" r="4"/><path d="M4.6 19.6c.9-3.8 3.8-5.8 7.4-5.8s6.5 2 7.4 5.8a1.2 1.2 0 0 1-1.2 1.4H5.8a1.2 1.2 0 0 1-1.2-1.4z"/>'};
function buildNav(){$('#nav').innerHTML=`<div class="navbar nav6">${TABS.map(([v,ic,l])=>`<button class="tap" data-a="nav" data-v="${v}" aria-label="${l}"><i class="nvw"><svg class="nvi" viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">${NAVI[v]}</svg></i></button>`).join('')}</div>`}
function updateNav(){let on=null;document.querySelectorAll('.navbar button').forEach(b=>{if(b.dataset.v===ui.view){b.setAttribute('aria-current','page');on=b}else b.removeAttribute('aria-current')});
  /* one lime pill slides between tabs instead of jumping */
  const bar=document.querySelector('.navbar.nav6');if(!bar||!on)return;let ind=bar.querySelector('.nav-ind');
  if(!ind){ind=document.createElement('i');ind.className='nav-ind';ind.setAttribute('aria-hidden','true');bar.prepend(ind);ind.classList.add('still')}
  const w=on.querySelector('.nvw')||on;if(!w.offsetWidth)return;   /* layout positions, so a pressed (scaled) tab doesn't skew it */
  ind.style.width=w.offsetWidth+'px';ind.style.height=w.offsetHeight+'px';ind.style.transform=`translate3d(${on.offsetLeft+(w===on?0:w.offsetLeft)}px,${on.offsetTop+(w===on?0:w.offsetTop)}px,0)`;
  if(ind.classList.contains('still'))requestAnimationFrame(()=>requestAnimationFrame(()=>ind.classList.remove('still')))}
let lastView=null; const VSEC={};
const LIVE_SHEETS=['settings','planset','coachset','dataset','lift','report','muscle'];

/* the phone switched light/dark: re-apply (applyTheme skips work when nothing changed) */
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{applyTheme.k=null;applyTheme()})}catch(e){}
