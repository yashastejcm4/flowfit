/* ---------- render ---------- */
const isRip=n=>n.nodeType===1&&(n.classList.contains('rip')||n.classList.contains('slid'));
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
function applyTheme(){const t=S.ob||ui.obEnd?'dark':S.settings.theme; /* setup is always dark, like its picture */const k=t+'|'+S.settings.accent+(S.ob||ui.obEnd?'|setup':'');if(applyTheme.k===k)return;applyTheme.k=k;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.setAttribute('data-theme',t);document.documentElement.classList.toggle('lt',t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme: light)').matches));statusBar();if(typeof applyAccent==='function')applyAccent()}
/* keep the phone's status bar solid and out of the way, in the app's own colour, so content never scrolls under the clock */
/* the status bar is one flat colour, so it takes the colour of the page's top edge (the light in --g-sky, 30-system.css) */
function barColor(dark){const a=hexRgb(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||ACC_DEF),mix=(x,y,t)=>x.map((v,i)=>v*(1-t)+y[i]*t);
  return rgbHex((dark?mix(mix([9,9,10],[255,255,255],.044),a,.099):mix([248,250,242],a,.185)).map(Math.round))}
function statusBar(){try{const SB=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.StatusBar;if(!SB||!isNative())return;const t=ui.tour?(lum(hexRgb(ui.tour))<.2?'dark':'light'):S.ob||ui.obEnd?'dark':S.settings.theme,dark=t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);const tr=ui.tour,c=tr?tr:S.ob||ui.obEnd?'#000000':ui.qt?'#050505':ui.stk?'#030303':barColor(dark);
  if(statusBar.c===c)return;statusBar.c=c;SB.setOverlaysWebView({overlay:false}).catch(()=>{});SB.setBackgroundColor({color:c}).catch(()=>{});SB.setStyle({style:dark||ui.stk||ui.qt?'DARK':'LIGHT'}).catch(()=>{});{const n=typeof NAT==='function'&&NAT();if(n&&n.bars)n.bars({light:!(dark||ui.stk||ui.qt)}).catch(()=>{})}const m=document.querySelector('meta[name=theme-color]');if(m)m.content=c}catch(e){}}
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
NAVI.profile=ICONS.user;
/* everywhere else: the same idea at small sizes, a see-through layer behind a solid one */
const gl=(b,f)=>`<g class="ic-b">${b}</g>${f}`;
Object.assign(ICONS,{
 calendar:gl('<rect x="2.500" y="4" width="19" height="17.500" rx="4.200"/>','<path class="ic-top" d="M6.700 4h10.600a4.200 4.200 0 0 1 4.200 4.200v1.500h-19V8.200A4.200 4.200 0 0 1 6.700 4z"/><rect x="6.500" y="1.800" width="2.400" height="5" rx="1.200"/><rect x="15.100" y="1.800" width="2.400" height="5" rx="1.200"/><circle cx="8" cy="13.600" r="1.350"/><circle cx="12" cy="13.600" r="1.350"/><circle cx="16" cy="13.600" r="1.350"/><circle cx="8" cy="17.400" r="1.350"/><circle cx="12" cy="17.400" r="1.350"/>'),
 camera:'<path fill-rule="evenodd" d="M9.300 3.200h5.400c.7 0 1.300.3 1.700.9L17.700 6H19a3.500 3.500 0 0 1 3.500 3.500V17.500A3.500 3.500 0 0 1 19 21H5a3.500 3.500 0 0 1-3.500-3.500V9.500A3.500 3.500 0 0 1 5 6h1.300l1.300-1.900c.4-.6 1-.9 1.700-.9zM12 8a5.200 5.200 0 1 0 0 10.400A5.200 5.200 0 0 0 12 8z"/><circle class="ic-lens" cx="12" cy="13.200" r="3.200"/>',
 image:gl('<rect x="2.500" y="3" width="19" height="18" rx="4.200"/>','<circle cx="8" cy="8.600" r="2.200"/><path d="M2.500 17.500 7.300 13a1.700 1.700 0 0 1 2.300 0l2.200 2.100 3.300-4a1.700 1.700 0 0 1 2.600 0l3.800 4.500v1.200a4.200 4.200 0 0 1-4.200 4.200H6.700a4.200 4.200 0 0 1-4.200-3.500z"/>'),
 cup:'<g class="ic-cap"><path d="M8.900 1.300h3.700c.7 0 1.300.6 1.300 1.300v1.700H7.600V2.600c0-.7.6-1.300 1.300-1.300z"/></g><path d="M14.900 1.900h1.300a2.600 2.600 0 0 1 2.600 2.600v.6h-1.900v-.4a.9.9 0 0 0-.9-.9h-1.100z"/><rect x="5.400" y="5.300" width="13.200" height="3.700" rx="1.500"/><path fill-rule="evenodd" d="M6.600 10.200h10.800l-1 10.200a2.600 2.600 0 0 1-2.600 2.300h-3.600a2.600 2.600 0 0 1-2.600-2.300zM12.300 12.500a.6.6 0 0 0 0 1.200h2.900a.6.6 0 0 0 0-1.200zM13.100 15.300a.6.6 0 0 0 0 1.200h1.900a.6.6 0 0 0 0-1.200zM12.300 18.100a.6.6 0 0 0 0 1.200h2.400a.6.6 0 0 0 0-1.200z"/>',
 pencil:gl('<rect x="12" y="18.900" width="10" height="2.600" rx="1.300"/><path d="M14.900 4.500l1.400-1.400a2.700 2.700 0 0 1 3.800 0l.8.800a2.700 2.700 0 0 1 0 3.800l-1.400 1.400z"/>','<path class="ic-pen" d="M13.600 5.800 18.200 10.400 8.900 19.700c-.3.300-.6.500-1 .6l-4.200 1.200a1 1 0 0 1-1.200-1.200l1.200-4.200c.1-.4.300-.7.600-1z"/>'),
 dumbbell:gl('<rect x="1" y="8.300" width="4" height="7.400" rx="1.600"/><rect x="19" y="8.300" width="4" height="7.400" rx="1.600"/><rect x="8" y="10.500" width="8" height="3"/>','<rect x="4.200" y="4.500" width="5" height="15" rx="2"/><rect x="14.800" y="4.500" width="5" height="15" rx="2"/>'),
 layers:gl('<path d="M12.900 21.700a2 2 0 0 1-1.800 0L2.800 17.600a1.200 1.200 0 0 1 0-2.100l2.700-1.400 5.600 2.800a2 2 0 0 0 1.800 0l5.600-2.800 2.700 1.400a1.200 1.200 0 0 1 0 2.100z"/>','<path d="M11.100 2.600a2 2 0 0 1 1.800 0l8.300 4.700a1.500 1.500 0 0 1 0 2.600l-8.300 4.700a2 2 0 0 1-1.800 0L2.800 9.900a1.500 1.500 0 0 1 0-2.600z"/>'),
 clock:gl('<circle cx="12" cy="12" r="10"/>','<path d="M12 5.800c.7 0 1.200.5 1.200 1.200v4.500l2.900 2.900a1.200 1.200 0 0 1-1.700 1.700l-3.200-3.200a1.200 1.200 0 0 1-.4-.9V7c0-.7.5-1.200 1.200-1.200z"/>'),
 user:gl('<path d="M12 13.200c4.900 0 8.600 2.400 8.600 5.500 0 1.500-1.100 2.600-2.600 2.600H6c-1.500 0-2.600-1.100-2.600-2.600 0-3.100 3.700-5.500 8.600-5.500z"/>','<circle cx="12" cy="7.400" r="4.900"/>'),
 kcal:gl('<path d="M12.100 1.900c.6-.6 1.500-.2 1.600.6.500 3.400 6 5.300 6 11.500A7.700 7.700 0 0 1 12 21.900 7.700 7.700 0 0 1 4.300 14c0-2.600 1.100-4.700 2.600-6.300.5-.6 1.300-.3 1.600.4.2.7.4 1.200.8 1.700 1.500-1.900 1-5.400 2.800-7.900z"/>','<path d="M12 21.900a4.500 4.500 0 0 0 4.500-4.500c0-2.300-1.800-3.500-3.600-5.700a1.100 1.100 0 0 0-1.800 0c-1.800 2.200-3.600 3.400-3.600 5.700a4.500 4.500 0 0 0 4.500 4.500z"/>'),
 fat:gl('<path d="M12 1.900c.5 0 1 .2 1.300.6C15.700 5.500 19.400 10 19.400 14.300a7.400 7.400 0 1 1-14.800 0C4.600 10 8.300 5.500 10.700 2.500c.3-.4.8-.6 1.300-.6z"/>','<path d="M4.600 14.300c2.500-1.700 5-1.300 7.400 0s4.900 1.700 7.400 0a7.400 7.400 0 0 1-14.800 0z"/>'),
 carbs:gl('<rect x="11" y="9" width="2" height="13.500" rx="1"/><ellipse cx="7.900" cy="15.800" rx="2" ry="3.700" transform="rotate(-40 7.900 15.800)"/><ellipse cx="16.100" cy="15.800" rx="2" ry="3.700" transform="rotate(40 16.100 15.800)"/>','<ellipse cx="12" cy="4.700" rx="2.200" ry="3.700"/><ellipse cx="7.900" cy="9.700" rx="2" ry="3.700" transform="rotate(-40 7.900 9.700)"/><ellipse cx="16.100" cy="9.700" rx="2" ry="3.700" transform="rotate(40 16.100 9.700)"/>'),
 protein:gl('<path transform="rotate(-38 12 12)" d="M.5 12C3.400 7.300 7.500 5.500 12 5.500s8.600 1.800 11.500 6.500C20.600 16.700 16.500 18.500 12 18.500S3.400 16.700.5 12z"/>','<g transform="rotate(-38 12 12)"><circle cx="6.200" cy="12" r="2.300"/><circle cx="12" cy="12" r="3"/><circle cx="17.800" cy="12" r="2.300"/></g>'),
 trophy:gl('<path fill-rule="evenodd" d="M4.500 3.800h15A2.700 2.700 0 0 1 22.200 6.500c0 3.500-2.700 6-6.200 6H8c-3.500 0-6.200-2.500-6.200-6a2.700 2.700 0 0 1 2.700-2.700z"/>','<path d="M7.700 1.800h8.600c1 0 1.700.8 1.700 1.700v5.700a6 6 0 0 1-4.800 5.900v2.200h2.300a1.700 1.700 0 0 1 1.700 1.700v1.300c0 1-.8 1.700-1.700 1.700h-7c-1 0-1.700-.7-1.700-1.700V19c0-1 .8-1.700 1.700-1.700h2.300v-2.200A6 6 0 0 1 6 9.200V3.500c0-.9.700-1.700 1.700-1.700z"/>'),
 download:'<path d="M3.900 13.700c.8 0 1.500.7 1.500 1.500v2.200c0 .9.7 1.600 1.600 1.600h10c.9 0 1.600-.7 1.600-1.600v-2.200a1.500 1.500 0 0 1 3 0v2.300A4.500 4.500 0 0 1 17.100 22H6.900a4.500 4.500 0 0 1-4.500-4.500v-2.300c0-.8.7-1.500 1.500-1.500z"/><path class="ic-arr dn" d="M12 1.800c.8 0 1.500.7 1.500 1.500v7.800l1.900-1.900a1.500 1.500 0 0 1 2.100 2.100l-4.400 4.400a1.500 1.500 0 0 1-2.200 0l-4.400-4.400a1.500 1.500 0 0 1 2.100-2.100l1.900 1.900V3.300c0-.8.7-1.500 1.500-1.500z"/>',
 upload:'<path d="M3.900 13.700c.8 0 1.500.7 1.500 1.500v2.200c0 .9.7 1.600 1.600 1.600h10c.9 0 1.600-.7 1.600-1.600v-2.200a1.500 1.500 0 0 1 3 0v2.300A4.500 4.500 0 0 1 17.100 22H6.900a4.500 4.500 0 0 1-4.500-4.500v-2.300c0-.8.7-1.500 1.500-1.500z"/><path class="ic-arr" d="M12 16.200c-.8 0-1.500-.7-1.500-1.500V6.900L8.600 8.800a1.500 1.500 0 0 1-2.100-2.100l4.400-4.400a1.500 1.500 0 0 1 2.200 0l4.400 4.400a1.500 1.500 0 0 1-2.100 2.100l-1.900-1.900v7.800c0 .8-.7 1.500-1.500 1.500z"/>',
 keyboard:'<path fill-rule="evenodd" d="M4.800 4.800h14.400a3.400 3.400 0 0 1 3.400 3.400v7.600a3.400 3.400 0 0 1-3.400 3.400H4.800a3.400 3.400 0 0 1-3.400-3.400V8.200a3.400 3.400 0 0 1 3.400-3.400zM4.700 8h2.100v2.100H4.700zM8.900 8H11v2.100H8.900zM13.100 8h2.100v2.100h-2.100zM17.300 8h2.100v2.100h-2.100zM7.700 13.700h8.600v2.200H7.700z"/><g class="ic-keys"><rect class="k1" x="4.700" y="8" width="2.100" height="2.100"/><rect class="k2" x="8.900" y="8" width="2.100" height="2.100"/><rect class="k3" x="13.100" y="8" width="2.100" height="2.100"/><rect class="k4" x="17.300" y="8" width="2.100" height="2.100"/></g>',
 phone:'<path fill-rule="evenodd" d="M8 1.500h8a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-15a3 3 0 0 1 3-3zM10.200 18.400a.8.8 0 0 0 0 1.600h3.600a.8.8 0 0 0 0-1.600z"/>',
 data:'<path d="M12 1.800c4.700 0 8.500 1.400 8.500 3.300S16.700 8.400 12 8.400 3.500 7 3.500 5.100 7.300 1.800 12 1.800z"/><path d="M3.500 8.100c1.700 1.300 4.900 2.100 8.500 2.100s6.800-.8 8.500-2.100v3.800c0 1.900-3.800 3.300-8.500 3.300s-8.500-1.400-8.500-3.300z"/><path d="M3.500 14.900C5.200 16.200 8.400 17 12 17s6.800-.8 8.500-2.100v3.900c0 1.900-3.800 3.300-8.500 3.300s-8.500-1.400-8.500-3.300z"/>',
 chat:gl('<path d="M12 2.500a9.500 9.500 0 1 1-4.300 18l-4.200 1.200a1 1 0 0 1-1.200-1.200l1.200-4.200A9.500 9.500 0 0 1 12 2.500z"/>','<circle cx="7.700" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="16.300" cy="12" r="1.500"/>'),
 grid:gl('<rect x="13.100" y="3" width="7.900" height="7.900" rx="2.500"/><rect x="3" y="13.100" width="7.900" height="7.900" rx="2.500"/>','<rect x="3" y="3" width="7.900" height="7.900" rx="2.500"/><rect x="13.100" y="13.100" width="7.900" height="7.900" rx="2.500"/>'),
 search:'<circle class="ic-b" cx="10.500" cy="10.500" r="7"/><path fill-rule="evenodd" d="M2.500 10.500a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM4.800 10.500a5.700 5.700 0 1 0 11.400 0 5.700 5.700 0 1 0-11.400 0z"/><path d="M15.700 17.400a1.200 1.200 0 0 1 1.700-1.700l4.200 4.200a1.200 1.200 0 0 1-1.700 1.700z"/>'
});
['keyboard','phone','data'].forEach(k=>ICONF.add(k));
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
