/* ===== The body on Progress: our own figure, seen from the front, the side and the back, that turns in 3D =====
   img/body/<view>.webp is the grey figure (drawn by Yashas). <view>-m.webp holds, side by side in its colour channels:
   chest shoulders biceps | triceps back core | legs depth -. The depth lifts each picture into a relief, so it can really turn;
   half-way round the next picture takes over. A muscle is lit in the accent colour through its mask.
   Drawn only when something changes. Without WebGL the same pictures are painted flat. */
const BODYG=['Chest','Shoulders','Biceps','Triceps','Back','Core','Legs'],BODYV=['front','side','back'];
/* where each muscle is seen best, and every view it can be seen from */
const BODYSIDE={Chest:'front',Biceps:'front',Core:'front',Legs:'front',Shoulders:'front',Back:'back',Triceps:'back'};
const BODYSEE={Chest:'front side',Biceps:'front side',Core:'front side',Legs:'front side back',Shoulders:'front side back',Back:'back',Triceps:'side back'};
/* lv(g) = how lit a muscle is, 0 to 1. The figure lives in a shadow root, so a render only touches these attributes */
const bodyFig=(side,lv,sel)=>`<body-fig class="bf" data-side="${side}" data-a="bodyTap" data-lv="${BODYG.map(g=>lv(g)).join()}" data-sel="${sel||''}" role="img" aria-label="${{front:'Front',side:'Side',back:'Back'}[side]} of the body. Tap a muscle, drag to turn"></body-fig>`;
const B3=(()=>{
  const W=424,H=1182,NX=52,NY=150,AT={front:0,side:90,back:180},cv=document.createElement('canvas');cv.style.cssText='display:block;width:100%;height:100%';
  const T={},lit=BODYG.map(()=>0);let want=lit.slice(),ang=0,goal=0,from=0,t0=0,dur=0,host=null,gl,P,U,raf=0,ready=false,acc=[.86,.95,.36],flat=null,last=0,first=true,cur=-1,old=-1,sw=0;
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  const VS=`attribute vec3 p;attribute vec3 n;uniform float a,b,flip,dz,as;varying vec2 uv;varying float sh;void main(){uv=vec2(flip>0.?1.-p.x:p.x,p.y);float s=flip>0.?-1.:1.;
    float x=(p.x-.5)*${(W/H).toFixed(4)},y=.5-p.y,z=p.z*dz,c=cos(a),q=sin(a);vec3 r=vec3(x*c+z*q,y,z*c-x*q);float k=1.9/(1.9-r.z);
    vec3 m=vec3(n.x*s,n.y,n.z),l=vec3(-.42,.5,.76);vec3 mr=vec3(m.x*c+m.z*q,m.y,m.z*c-m.x*q);sh=dot(mr,l)-dot(m,l);gl_Position=vec4(r.x*k*2./as*.97,r.y*k*1.94,-r.z*.6,1.);}`;
  const FS=`precision mediump float;uniform sampler2D t,m;uniform float o;uniform vec3 ac,l1,l2;uniform float l3;varying vec2 uv;varying float sh;
    void main(){vec4 c=texture2D(t,uv);if(c.a*o<.04)discard;vec2 q=vec2(clamp(uv.x,.004,.996)/3.,uv.y);vec3 a=texture2D(m,q).rgb,b=texture2D(m,q+vec2(1./3.,0.)).rgb;float g=texture2D(m,q+vec2(2./3.,0.)).r;
    float w=clamp(dot(a,l1)+dot(b,l2)+g*l3,0.,1.);float v=c.r/max(c.a,.01),k=v/.56;vec3 y=k<=1.?ac*k:mix(ac,vec3(1.),min(1.,(k-1.)*1.1));
    vec3 z=mix(vec3(v),y,w)*clamp(1.+sh*.75,.35,1.6);gl_FragColor=vec4(z*c.a,c.a)*o;}`;
  function setup(){gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return false;
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(P,0,'p');gl.bindAttribLocation(P,1,'n');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
    U={};['a','flip','dz','as','t','m','o','ac','l1','l2','l3'].forEach(k=>U[k]=gl.getUniformLocation(P,k));gl.uniform1i(U.t,0);gl.uniform1i(U.m,1);
    const ix=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*(NX+1)+x;ix.push(i,i+1,i+NX+1,i+1,i+NX+2,i+NX+1)}
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
    const tex=(im,pre)=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,v])=>gl.texParameteri(gl.TEXTURE_2D,k,v));return x};
    /* one relief per view, and a mirrored one for the other side of the body */
    for(const v of BODYV){const d=T[v];d.tx=tex(d.im,true);d.tm=tex(d.mk,false);d.vb=[0,1].map(f=>{const o=[],z=(x,y)=>{x=Math.max(0,Math.min(NX,x));y=Math.max(0,Math.min(NY,y));return d.z(f?1-x/NX:x/NX,y/NY)};
      for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++){let nx=(z(x-1,y)-z(x+1,y))*1.6,ny=(z(x,y+1)-z(x,y-1))*1.6,l=Math.hypot(nx,ny,.35);o.push(x/NX,y/NY,z(x,y),nx/l*(f?-1:1),ny/l,.35/l)}
      const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.STATIC_DRAW);return b})}
    return true}
  /* flat painting for phones without WebGL */
  function paint(){const v=near(goal),d=T[v],w=212,h=591,c=document.createElement('canvas');cv.width=c.width=w;cv.height=c.height=h;const x=cv.getContext('2d'),y=c.getContext('2d',{willReadFrequently:true});y.drawImage(d.im,0,0,w,h);const D=y.getImageData(0,0,w,h),p=D.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4;if(!p[o+3])continue;let s=0;for(let g=0;g<7;g++)s+=d.at(g,i/w,j/h)*want[g];s=Math.min(1,s);if(!s)continue;const k=p[o]/143;for(let n=0;n<3;n++){const a=acc[n]*255,t=k<=1?a*k:a+(255-a)*Math.min(1,(k-1)*1.1);p[o+n]=p[o+n]*(1-s)+t*s}}
    x.putImageData(D,0,0)}
  const mod=a=>((a%360)+360)%360,near=a=>{const m=mod(a);return m<45||m>315?'front':m>135&&m<225?'back':'side'};
  const load=()=>load.p||(load.p=Promise.all(BODYV.map(async v=>{const [im,mk]=await Promise.all([img(`img/body/${v}.webp`),img(`img/body/${v}-m.webp`)]),c=document.createElement('canvas'),w=c.width=mk.naturalWidth,h=c.height=mk.naturalHeight,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(mk,0,0);
    const D=x.getImageData(0,0,w,h).data,n=w/3,at=(g,fx,fy)=>D[(Math.min(h-1,fy*h|0)*w+Math.min(n-1,fx*n|0)+(g/3|0)*n)*4+g%3]/255;T[v]={im,mk,at,z:(a,b)=>at(7,a,b)}})).then(()=>{ready=true;try{flat=!setup()}catch(e){flat=true}go()}).catch(()=>{load.p=null}));
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});cv.addEventListener('webglcontextrestored',()=>{setup();ready=true;go()});
  function draw(){if(!host||!ready)return;if(flat){paint();return}
    const r=host.getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1),w=Math.round(r.width*q),h=Math.round(r.height*q);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(U.as,w/h);gl.uniform3fv(U.ac,acc);gl.uniform3fv(U.l1,lit.slice(0,3));gl.uniform3fv(U.l2,lit.slice(3,6));gl.uniform1f(U.l3,lit[6]);
    /* front and back lean up to 27 degrees, the side 15; at the half-way point the next one takes over in a quick fade, so two never sit on top of each other */
    const m=mod(ang),k=Math.round(m/90)%4,lean=(i,d)=>(i%2?15:27)*Math.sin(Math.max(-1,Math.min(1,d/45))*Math.PI/2);if(k!==cur){old=cur;cur=k;sw=old<0?0:performance.now()}
    const f=sw?Math.min(1,(performance.now()-sw)/130):1;if(f>=1)sw=0;
    const one=(k,o)=>{const v=['front','side','back','side'][k],mir=k===3?1:0,d=T[v];let a=m-k*90;if(a>180)a-=360;if(a<-180)a+=360;
      gl.uniform1f(U.a,lean(k,a)*Math.PI/180);gl.uniform1f(U.flip,mir);gl.uniform1f(U.dz,v==='side'?.10:.09);gl.uniform1f(U.o,o);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,d.tx);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,d.tm);
      gl.bindBuffer(gl.ARRAY_BUFFER,d.vb[mir]);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
      gl.drawElements(gl.TRIANGLES,NX*NY*6,gl.UNSIGNED_SHORT,0)};
    if(f<1&&old>=0)one(old,1-f*f);one(cur,f);return !!sw}
  function tick(n){raf=0;const dt=Math.min(60,n-last);last=n;let on=false;
    if(dur){const p=Math.min(1,(n-t0)/dur),e=1-Math.pow(1-p,3);ang=from+(goal-from)*e;if(p<1)on=true;else{dur=0;ang=goal=mod(goal)}}
    for(let g=0;g<7;g++){const d=want[g]-lit[g];if(Math.abs(d)>.004){lit[g]+=d*Math.min(1,dt/(d<0?260:110));on=true}else lit[g]=want[g]}
    if(draw())on=true;if(on)go()}
  function go(){if(!raf){if(!dur)last=performance.now()-16;raf=requestAnimationFrame(tick)}}
  function to(a,ms=560){if(calm()||flat){ang=goal=mod(a);dur=0;go();return}from=ang;goal=a;t0=performance.now();dur=ms;last=t0;go()}
  /* the shortest way round to a view; "side" is either side */
  function turn(v,ms){const c=mod(ang);let o=v==='side'?[90,270]:[AT[v]],b=null;o.forEach(x=>{let d=mod(x-c);if(d>180)d-=360;if(d===-180)d=180;if(b===null||Math.abs(d)<Math.abs(b)-1)b=d});to(ang+b,ms)}
  return {cv,load,go,turn,near,to,get ang(){return ang},set(x){dur=0;ang=goal=x;go()},get busy(){return !!dur},
    adopt(el){host=el;el.shadowRoot.appendChild(cv);load();const s=el.dataset.side||'front';if(first){first=false;ang=goal=AT[s];if(!calm()){ang=goal-24;to(goal,900)}}else if(!dur&&near(ang)!==s)ang=goal=AT[s];go()},drop(el){if(host===el)host=null},
    flash(g){const i=BODYG.indexOf(g);if(i>=0&&!calm()){lit[i]=1;go()}},levels(a,c){want=a;if(c&&c.length===3)acc=c.map(v=>v/255);go()},
    hit(fx,fy){const v=near(ang),d=T[v];if(!d)return null;if(mod(ang)>225)fx=1-fx;const A=cv.clientWidth/cv.clientHeight,k=W/H;fx=.5+(fx-.5)*A/k/.97;fy=.5+(fy-.5)/.97;if(fx<0||fx>=1||fy<0||fy>=1)return null;
      let b=null,m=.35;for(const r of [0,.012,.026])for(const [x,y] of r?[[r,0],[-r,0],[0,r*k],[0,-r*k]]:[[0,0]])for(let g=0;g<7;g++){const q=d.at(g,Math.max(0,Math.min(.999,fx+x)),Math.max(0,Math.min(.999,fy+y)))-r*4;if(q>m){m=q;b=BODYG[g]}}return b}}
})();
customElements.get('body-fig')||customElements.define('body-fig',class extends HTMLElement{
  static get observedAttributes(){return ['data-lv','data-side','data-sel']}
  constructor(){super();this.attachShadow({mode:'open'})}
  connectedCallback(){this.sync();B3.adopt(this);this.ro=new ResizeObserver(()=>B3.go());this.ro.observe(this)}
  disconnectedCallback(){this.ro&&this.ro.disconnect();B3.drop(this)}
  /* the muscle you pick lights up, then settles to its own level */
  attributeChangedCallback(k){if(!this.isConnected)return;if(k==="data-lv")this.sync();else if(k==="data-sel")B3.flash(this.dataset.sel);else if(!B3.busy&&B3.near(B3.ang)!==this.dataset.side)B3.turn(this.dataset.side)}
  sync(){B3.levels((this.dataset.lv||'').split(',').map(Number),hexRgb(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()))}});
const bodyAt=(side,fx,fy)=>B3.busy?null:B3.hit(fx,fy);
/* the Front, Side, Back switch follows the body without redrawing the page */
function bodyMark(v){ui.bmSide=v;document.querySelectorAll('.mside [data-s]').forEach(b=>{const on=b.dataset.s===v;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});const el=$('.bf');if(el&&el.dataset.side!==v)el.dataset.side=v}
function bodyTurn(to){if((ui.bmSide||'front')===to&&!B3.busy)return;B3.turn(to);bodyMark(to)}
/* drag sideways: the body follows the finger, then settles on the nearest view */
(()=>{let s=null;
  document.addEventListener('pointerdown',e=>{const f=e.target.closest&&e.target.closest('.mstage');s=f?{x:e.clientX,y:e.clientY,a:B3.ang,w:f.clientWidth,on:false,vx:0,px:e.clientX,t:e.timeStamp}:null});
  document.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy))return;s.on=true;s.a=B3.ang;s.x=e.clientX}
    const dt=Math.max(1,e.timeStamp-s.t);s.vx=.6*s.vx+.4*(e.clientX-s.px)/dt;s.px=e.clientX;s.t=e.timeStamp;B3.set(s.a+(e.clientX-s.x)*115/s.w)},{passive:true});
  const up=()=>{if(!s)return;const g=s;s=null;if(!g.on)return;ui.bmSwiped=Date.now();const end=B3.ang+Math.max(-70,Math.min(70,g.vx*110)),t=Math.round(end/90)*90;B3.to(t,460);const v=B3.near(t);if(v!==ui.bmSide)buzz(6);bodyMark(v)};
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)})();
