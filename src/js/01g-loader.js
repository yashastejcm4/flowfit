/* ---------- Loading, full screen ----------
   The 3D logo as a stack of plates that slides open and loads itself again, one plate at a time (www/img/loader.webp, made by art/brand/3d/loader.py).
   Only for waits that stop you: signing in and moving your data. A wait under half a second shows nothing, and once it shows it stays long enough to be seen.
   The film is lime, so with another accent colour, or with motion turned off, the plain logo shows instead. AI waits keep the blades. */
let ldT=0,ldAt=0;
function loadOn(t){clearTimeout(ldT);const old=$('#load:not(.off)');if(old){old.querySelector('p').textContent=t;return}
  ldT=setTimeout(()=>{const e=document.createElement('div'),film=accNow()===ACC_DEF&&MO.on();e.id='load';e.setAttribute('role','status');
    e.innerHTML=`${film?`<img src="img/loader.webp?${Date.now()}" alt="" width="176" height="176">`:logoMark(104)}<p>${esc(t)}</p>`;document.body.appendChild(e);ldAt=Date.now()},450)}
function loadOff(){clearTimeout(ldT);const e=$('#load:not(.off)');if(!e)return;
  ldT=setTimeout(()=>{e.classList.add('off');setTimeout(()=>e.remove(),240)},Math.max(0,900-(Date.now()-ldAt)))}
