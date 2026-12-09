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
function applyTheme(){const t=S.settings.theme;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t);statusBar()}
/* keep the phone's status bar solid and out of the way, in the app's own colour, so content never scrolls under the clock */
function statusBar(){try{const SB=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.StatusBar;if(!SB||!isNative())return;const t=S.settings.theme,dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);const c=dark?'#0a0a0a':'#f4f4f1';
  if(statusBar.c===c)return;statusBar.c=c;SB.setOverlaysWebView({overlay:false}).catch(()=>{});SB.setBackgroundColor({color:c}).catch(()=>{});SB.setStyle({style:dark?'DARK':'LIGHT'}).catch(()=>{});const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c}catch(e){}}
const TABS=[['library','dumbbell','Exercises'],['plan','layers','Plan'],['workout','home','Home'],['food','food','Food'],['progress','chart','Progress']];
/* nav icons drawn for Flowfit: one stroke weight, rounded ends, no labels */
const NAVI={
  library:'<path d="M6.6 7.4v9.2M3.8 9.6v4.8M17.4 7.4v9.2M20.2 9.6v4.8M6.6 12h10.8"/>',
  workout:'<path d="M4 10.6 12 4.2l8 6.4v8.2a1.7 1.7 0 0 1-1.7 1.7H15v-5.3a1.2 1.2 0 0 0-1.2-1.2h-3.6A1.2 1.2 0 0 0 9 15.2v5.3H5.7A1.7 1.7 0 0 1 4 18.8z"/>',
  plan:'<rect x="4.5" y="4" width="15" height="16.5" rx="3.2"/><path d="M8.6 9.2h6.8M8.6 12.6h6.8M8.6 16h3.8"/>',
  progress:'<path d="M4.5 19.5h15"/><path d="m5.5 15.2 4.1-4.4 3.4 2.9 5.4-6.2"/><path d="M14.9 7.4h3.6V11"/>',
  food:'<path d="M12 8c-1.3-1.3-3.6-1.7-5.3-.6-2.5 1.6-2.7 5.7-1 9 1.4 2.7 3.5 4.6 5.1 4 .5-.2.8-.3 1.2-.3s.7.1 1.2.3c1.6.6 3.7-1.3 5.1-4 1.7-3.3 1.5-7.4-1-9C15.6 6.3 13.3 6.7 12 8z"/><path d="M12 8c0-2 .9-3.5 2.6-4.3"/>',
  profile:'<circle cx="12" cy="8.6" r="3.7"/><path d="M5.2 20c.8-3.5 3.5-5.4 6.8-5.4s6 1.9 6.8 5.4"/>'};
function buildNav(){$('#nav').innerHTML=`<div class="navbar nav6">${TABS.map(([v,ic,l])=>`<button class="tap" data-a="nav" data-v="${v}" aria-label="${l}"><i class="nvw"><svg class="nvi" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAVI[v]}</svg></i></button>`).join('')}</div>`}
function updateNav(){let on=null;document.querySelectorAll('.navbar button').forEach(b=>{if(b.dataset.v===ui.view){b.setAttribute('aria-current','page');on=b}else b.removeAttribute('aria-current')});
  /* one lime pill slides between tabs instead of jumping */
  const bar=document.querySelector('.navbar.nav6');if(!bar||!on)return;let ind=bar.querySelector('.nav-ind');
  if(!ind){ind=document.createElement('i');ind.className='nav-ind';ind.setAttribute('aria-hidden','true');bar.prepend(ind);ind.classList.add('still')}
  const w=on.querySelector('.nvw')||on;if(!w.offsetWidth)return;   /* layout positions, so a pressed (scaled) tab doesn't skew it */
  ind.style.width=w.offsetWidth+'px';ind.style.height=w.offsetHeight+'px';ind.style.transform=`translate3d(${on.offsetLeft+(w===on?0:w.offsetLeft)}px,${on.offsetTop+(w===on?0:w.offsetTop)}px,0)`;
  if(ind.classList.contains('still'))requestAnimationFrame(()=>requestAnimationFrame(()=>ind.classList.remove('still')))}
let lastView=null; const VSEC={};
const LIVE_SHEETS=['settings','planset','coachset','dataset','lift','report','muscle'];

