/* ===== The body on Progress: our own figure, seen from the front, the side and the back, that turns in 3D =====
   img/body/<view>.webp is the grey figure (drawn by Yashas). <view>-m.webp holds, side by side in its colour channels:
   chest shoulders biceps | triceps back core | legs depth -. The depth lifts each picture into a relief, so it can really turn;
   half-way round the next picture takes over. A muscle is lit in the accent colour through its mask.
   The muscle you pick is brought close and lit alone. On Recovery every muscle has the colour of its dot in the list.
   Drawn only when something changes. Without WebGL the same pictures are painted flat. */
const BODYG=['Chest','Shoulders','Biceps','Triceps','Back','Core','Legs'],BODYV=['front','side','back'];
/* where each muscle is seen best */
const BODYSIDE={Chest:'front',Biceps:'front',Core:'front',Legs:'front',Shoulders:'front',Back:'back',Triceps:'back'};
/* where to look for a close-up: x, y on the picture and how close. Arms and shoulders come in pairs too wide to fit, so one of them is shown */
const BODYSPOT={front:{Chest:[.5,.245,1.55],Shoulders:[.24,.25,1.9],Biceps:[.2,.36,1.85],Core:[.5,.36,1.75],Legs:[.5,.67,1.4]},
  side:{Chest:[.55,.25,1.9],Shoulders:[.46,.24,1.9],Biceps:[.47,.36,1.85],Triceps:[.44,.3,1.9],Core:[.56,.36,1.8],Legs:[.5,.68,1.4]},
  back:{Shoulders:[.76,.24,1.9],Triceps:[.79,.31,1.9],Back:[.5,.27,1.55],Biceps:[.8,.4,1.85],Legs:[.5,.67,1.4]}};
/* lv(g) = how lit a muscle is, 0 to 1; cl(g) = its colour: a = accent, or the recovery level 0, 1, 2. The figure lives in a shadow root, so a render only touches these attributes */
const bodyFig=(side,lv,cl,foc)=>`<body-fig class="bf" data-side="${side}" data-a="bodyTap" data-lv="${BODYG.map(g=>lv(g)).join()}" data-cl="${BODYG.map(g=>cl(g)).join()}" data-foc="${foc||''}" role="img" aria-label="${{front:'Front',side:'Side',back:'Back'}[side]} of the body. Tap a muscle, drag to turn"></body-fig>`;
const B3=(()=>{
  const W=424,H=1182,NX=52,NY=150,AT={front:0,side:90,back:180},cv=document.createElement('canvas');cv.style.cssText='display:block;width:100%;height:100%';
  const T={},lit=BODYG.map(()=>0);let glow=0,vel=0,pa=0,io=false,want=lit.slice(),ang=0,goal=0,from=0,t0=0,dur=0,host=null,gl,P,U,raf=0,ready=false,cols=null,colW=BODYG.map(()=>[.86,.95,.36]),foc='',cam=[.5,.5,1],camA=cam,camB=cam,c0=0,cD=0,flat=null,last=0,first=true,cur=-1,old=-1,sw=0;
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
  const VS=`attribute vec3 p;attribute vec3 n;uniform float a,flip,dz,as;uniform vec3 cm;varying vec2 uv;varying float sh;void main(){uv=vec2(flip>0.?1.-p.x:p.x,p.y);float s=flip>0.?-1.:1.;
    float x=(p.x-.5)*${(W/H).toFixed(4)},y=.5-p.y,z=p.z*dz,c=cos(a),q=sin(a);vec3 r=vec3(x*c+z*q,y,z*c-x*q);float k=1.9/(1.9-r.z);
    vec3 m=vec3(n.x*s,n.y,n.z),l=vec3(-.42,.5,.76);vec3 mr=vec3(m.x*c+m.z*q,m.y,m.z*c-m.x*q);sh=dot(mr,l)-dot(m,l);gl_Position=vec4((r.x*k*2./as*.97-cm.x)*cm.z,(r.y*k*1.94-cm.y)*cm.z,-r.z*.6,1.);}`;
  /* w = how lit this point is, y = the colour of the muscle on it. gl = light that spills from the picked muscle onto what is around it. Close up, the edges of the picture fade out */
  const FS=`precision mediump float;uniform sampler2D t,m;uniform float o,pw,za,mb;uniform vec2 vp;uniform vec3 cl[7];uniform float lt[7];uniform float fc[7];varying vec2 uv;varying float sh;
    vec3 A,B;float G;void rd(vec2 u){vec2 q=vec2(clamp(u.x,.004,.996)/3.,u.y);A=texture2D(m,q).rgb;B=texture2D(m,q+vec2(1./3.,0.)).rgb;G=texture2D(m,q+vec2(2./3.,0.)).r;}
    float near(vec2 u){rd(u);return A.r*fc[0]+A.g*fc[1]+A.b*fc[2]+B.r*fc[3]+B.g*fc[4]+B.b*fc[5]+G*fc[6];}
    void main(){vec4 c;if(mb>.0015){c=vec4(0.);vec3 a=c.rgb,b=a;float g=0.,n=0.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*437.5)-.5;for(int i=-6;i<7;i++){float e=(float(i)+j)/6.5,q=1.-.55*e*e;vec2 u=uv+vec2(e*mb,0.);if(u.x<0.||u.x>1.){n+=q;continue;}c+=texture2D(t,u)*q;rd(u);a+=A*q;b+=B*q;g+=G*q;n+=q;}c/=n;A=a/n;B=b/n;G=g/n;}else{c=texture2D(t,uv);rd(uv);}if(c.a*o<.02)discard;float w0=A.r*lt[0],w1=A.g*lt[1],w2=A.b*lt[2],w3=B.r*lt[3],w4=B.g*lt[4],w5=B.b*lt[5],w6=G*lt[6];
    float s=w0+w1+w2+w3+w4+w5+w6,w=clamp(s,0.,1.);vec3 y0=(cl[0]*w0+cl[1]*w1+cl[2]*w2+cl[3]*w3+cl[4]*w4+cl[5]*w5+cl[6]*w6)/max(s,.001);
    float v=c.r/max(c.a,.01),k=v/.56;vec3 y=k<=1.?y0*k:mix(y0,vec3(1.),min(1.,(k-1.)*1.1));vec3 z=mix(vec3(v),y,w);
    if(pw>0.){float g=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,d=.012+.0065*float(i);g+=near(uv+vec2(cos(a)*d*2.79,sin(a)*d))*(1.-float(i)/15.);}g/=7.6;vec3 fcl=cl[0]*fc[0]+cl[1]*fc[1]+cl[2]*fc[2]+cl[3]*fc[3]+cl[4]*fc[4]+cl[5]*fc[5]+cl[6]*fc[6];z+=fcl*(g*(1.-w)*.42+w*.1)*pw*(.35+v);}
    z*=clamp(1.+sh*.75,.35,1.6);vec2 e=gl_FragCoord.xy/vp;e=smoothstep(0.,.16,min(e,1.-e));gl_FragColor=vec4(min(z,vec3(1.))*c.a,c.a)*o*mix(1.,e.x*smoothstep(0.,.6,e.y),za);}`;
  function setup(){gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});if(!gl)return false;
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
    P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(P,0,'p');gl.bindAttribLocation(P,1,'n');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('link');gl.useProgram(P);
    U={};['a','flip','dz','as','t','m','o','cm','pw','za','mb','vp','cl','lt','fc'].forEach(k=>U[k]=gl.getUniformLocation(P,k));gl.uniform1i(U.t,0);gl.uniform1i(U.m,1);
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
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4;if(!p[o+3])continue;let s=0,q=[0,0,0];for(let g=0;g<7;g++){const e=d.at(g,i/w,j/h)*want[g];if(e){s+=e;for(let n=0;n<3;n++)q[n]+=e*colW[g][n]}}if(!s)continue;q=q.map(e=>e/s);s=Math.min(1,s);const k=p[o]/143;for(let n=0;n<3;n++){const a=q[n]*255,t=k<=1?a*k:a+(255-a)*Math.min(1,(k-1)*1.1);p[o+n]=p[o+n]*(1-s)+t*s}}
    y.putImageData(D,0,0);const [cx,cy,z]=spot();x.translate(w/2,h/2);x.scale(z,z);x.translate(-cx*w,-cy*h);x.drawImage(c,0,0)}
  const mod=a=>((a%360)+360)%360,near=a=>{const m=mod(a);return m<45||m>315?'front':m>135&&m<225?'back':'side'};
  /* the close-up for the picked muscle in the view the body is turning to; the whole body when it can't be seen there */
  const spot=()=>{const v=near(goal),q=foc&&BODYSPOT[v][foc];return !q?[.5,.5,1]:v==='side'&&mod(goal)>225?[1-q[0],q[1],q[2]]:q};
  function aim(ms=560){const q=spot();if(q.every((x,i)=>Math.abs(x-camB[i])<.001))return;camA=cam.slice();camB=q;c0=performance.now();cD=calm()||flat?0:ms;if(!cD)cam=q;go()}
  const load=()=>load.p||(load.p=Promise.all(BODYV.map(async v=>{const [im,mk]=await Promise.all([img(`img/body/${v}.webp`),img(`img/body/${v}-m.webp`)]),c=document.createElement('canvas'),w=c.width=mk.naturalWidth,h=c.height=mk.naturalHeight,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(mk,0,0);
    const D=x.getImageData(0,0,w,h).data,n=w/3,at=(g,fx,fy)=>D[(Math.min(h-1,fy*h|0)*w+Math.min(n-1,fx*n|0)+(g/3|0)*n)*4+g%3]/255;T[v]={im,mk,at,z:(a,b)=>at(7,a,b)}})).then(()=>{ready=true;try{flat=!setup()}catch(e){flat=true}go()}).catch(()=>{load.p=null}));
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false});cv.addEventListener('webglcontextrestored',()=>{setup();ready=true;go()});
  function draw(){if(!host||!ready)return;if(flat){paint();return}
    const r=host.getBoundingClientRect(),q=Math.min(3,devicePixelRatio||1),w=Math.round(r.width*q),h=Math.round(r.height*q);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);const as=w/h,za=Math.min(1,(cam[2]-1)*2.5);gl.uniform1f(U.as,as);gl.uniform2f(U.vp,w,h);gl.uniform1f(U.za,za);gl.uniform3f(U.cm,(cam[0]-.5)*W/H*2/as*.97,(.5-cam[1])*1.94,cam[2]);
    gl.uniform3fv(U.cl,cols.flat());gl.uniform1fv(U.lt,lit);gl.uniform1fv(U.fc,BODYG.map(g=>g===foc?1:0));gl.uniform1f(U.pw,foc?glow:0);gl.uniform1f(U.mb,Math.min(.055,Math.abs(vel)*.14));
    /* front and back lean up to 27 degrees, the side 15; at the half-way point the next one takes over in a quick fade, so two never sit on top of each other */
    const m=mod(ang),k=Math.round(m/90)%4,lean=(i,d)=>(i%2?15:27)*Math.sin(Math.max(-1,Math.min(1,d/45))*Math.PI/2);if(k!==cur){old=cur;cur=k;sw=old<0?0:performance.now()}
    const f=sw?Math.min(1,(performance.now()-sw)/150):1;if(f>=1)sw=0;
    const one=(k,o)=>{const v=['front','side','back','side'][k],mir=k===3?1:0,d=T[v];let a=m-k*90;if(a>180)a-=360;if(a<-180)a+=360;
      gl.uniform1f(U.a,lean(k,a)*Math.PI/180);gl.uniform1f(U.flip,mir);gl.uniform1f(U.dz,v==='side'?.10:.09);gl.uniform1f(U.o,o);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,d.tx);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,d.tm);
      gl.bindBuffer(gl.ARRAY_BUFFER,d.vb[mir]);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
      gl.drawElements(gl.TRIANGLES,NX*NY*6,gl.UNSIGNED_SHORT,0)};
    if(f<1&&old>=0)one(old,1-f*f);one(cur,f);return !!sw}
  function tick(n){raf=0;const dt=Math.min(60,n-last);last=n;let on=false;
    if(dur){const p=Math.min(1,(n-t0)/dur),e=io?(p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2):1-Math.pow(1-p,3);ang=from+(goal-from)*e;if(p<1)on=true;else{dur=0;ang=goal=mod(goal)}}
    for(let g=0;g<7;g++){const d=want[g]-lit[g];if(Math.abs(d)>.004){lit[g]+=d*Math.min(1,dt/(d<0?260:110));on=true}else lit[g]=want[g]}
    /* how fast it turns decides how much it smears, like a camera would see it */
    {let d=mod(ang-pa+180)-180;pa=ang;if(Math.abs(d)>60)d=0;vel+=(d/Math.max(8,dt)-vel)*.6;if(Math.abs(vel)>.006)on=true;else vel=0}
    if(!cols)cols=colW.map(c=>c.slice());for(let g=0;g<7;g++)for(let i=0;i<3;i++){const d=colW[g][i]-cols[g][i];if(Math.abs(d)>.004){cols[g][i]+=d*Math.min(1,dt/110);on=true}else cols[g][i]=colW[g][i]}
    if(cD){const p=Math.min(1,(n-c0)/cD),e=1-Math.pow(1-p,3);cam=camA.map((x,i)=>x+(camB[i]-x)*e);if(p<1)on=true;else cD=0}
    /* the picked muscle flares once, then keeps a soft glow */
    if(foc){const d=1-glow;if(Math.abs(d)>.01){glow+=d*Math.min(1,dt/320);on=true}else glow=1}else glow=0;
    if(draw())on=true;if(on)go()}
  function go(){if(!raf){if(!dur)last=performance.now()-16;raf=requestAnimationFrame(tick)}}
  function to(a,ms=560,soft=false){io=soft;if(calm()||flat){ang=goal=mod(a);dur=0;aim();go();return}from=ang;goal=a;t0=performance.now();dur=ms;last=t0;aim(ms);go()}
  /* the shortest way round to a view; "side" is either side */
  function turn(v,ms){const c=mod(ang);let o=v==='side'?[90,270]:[AT[v]],b=null;o.forEach(x=>{let d=mod(x-c);if(d>180)d-=360;if(d===-180)d=180;if(b===null||Math.abs(d)<Math.abs(b)-1)b=d});to(ang+b,ms||(Math.abs(b)>100?760:620),true)}
  return {cv,load,go,turn,near,to,get ang(){return ang},set(x){dur=0;ang=goal=x;aim(320);go()},get busy(){return !!dur},
    adopt(el){host=el;el.shadowRoot.appendChild(cv);load();const s=el.dataset.side||'front';if(first){first=false;ang=goal=AT[s];if(!calm()){ang=goal-24;to(goal,900)}}else if(!dur&&near(ang)!==s)ang=goal=AT[s];aim(0);go()},drop(el){if(host===el)host=null},
    levels(a,c){want=a;colW=c;go()},focus(g){if(foc===g)return;foc=g;if(g)glow=calm()?1:2.6;aim();go()},
    hit(fx,fy){const v=near(ang),d=T[v];if(!d)return null;if(mod(ang)>225)fx=1-fx;const A=cv.clientWidth/cv.clientHeight,k=W/H,cx=mod(ang)>225?1-cam[0]:cam[0];fx=cx+(fx-.5)*A/k/.97/cam[2];fy=cam[1]+(fy-.5)/.97/cam[2];if(fx<0||fx>=1||fy<0||fy>=1)return null;
      let b=null,m=.35;for(const r of [0,.012,.026])for(const [x,y] of r?[[r,0],[-r,0],[0,r*k],[0,-r*k]]:[[0,0]])for(let g=0;g<7;g++){const q=d.at(g,Math.max(0,Math.min(.999,fx+x)),Math.max(0,Math.min(.999,fy+y)))-r*4;if(q>m){m=q;b=BODYG[g]}}return b}}
})();
customElements.get('body-fig')||customElements.define('body-fig',class extends HTMLElement{
  static get observedAttributes(){return ['data-lv','data-cl','data-side','data-foc']}
  constructor(){super();this.attachShadow({mode:'open'})}
  connectedCallback(){this.sync();B3.adopt(this);this.ro=new ResizeObserver(()=>B3.go());this.ro.observe(this)}
  disconnectedCallback(){this.ro&&this.ro.disconnect();B3.drop(this)}
  attributeChangedCallback(k){if(!this.isConnected)return;if(k==='data-side'){if(!B3.busy&&B3.near(B3.ang)!==this.dataset.side)B3.turn(this.dataset.side)}else if(!this.q){this.q=1;queueMicrotask(()=>{this.q=0;this.sync()})}}
  sync(){const cs=getComputedStyle(document.documentElement),c={};B3.levels((this.dataset.lv||'').split(',').map(Number),(this.dataset.cl||'').split(',').map(k=>c[k]||(c[k]=hexRgb(cs.getPropertyValue(k==='a'?'--accent':'--rec'+k).trim()).map(v=>v/255))));B3.focus(this.dataset.foc||'')}});
const bodyAt=(side,fx,fy)=>B3.busy?null:B3.hit(fx,fy);
/* the Front, Side, Back switch follows the body without redrawing the page */
function bodyMark(v){ui.bmSide=v;document.querySelectorAll('.mside [data-s]').forEach(b=>{const on=b.dataset.s===v;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});const el=$('.bf');if(el&&el.dataset.side!==v)el.dataset.side=v;if(ui.bmFoc&&!BODYSPOT[v][ui.bmFoc]){ui.bmFoc=null;render()}}
function bodyTurn(to){if((ui.bmSide||'front')===to&&!B3.busy)return;B3.turn(to);bodyMark(to)}
/* drag sideways: the body follows the finger, then settles on the nearest view */
(()=>{let s=null;
  document.addEventListener('pointerdown',e=>{const f=e.target.closest&&e.target.closest('.mstage');s=f?{x:e.clientX,y:e.clientY,a:B3.ang,w:f.clientWidth,on:false,vx:0,px:e.clientX,t:e.timeStamp}:null});
  document.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.on){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(dy))return;s.on=true;s.a=B3.ang;s.x=e.clientX}
    const dt=Math.max(1,e.timeStamp-s.t);s.vx=.6*s.vx+.4*(e.clientX-s.px)/dt;s.px=e.clientX;s.t=e.timeStamp;B3.set(s.a+(e.clientX-s.x)*115/s.w)},{passive:true});
  const up=()=>{if(!s)return;const g=s;s=null;if(!g.on)return;ui.bmSwiped=Date.now();const end=B3.ang+Math.max(-70,Math.min(70,g.vx*110)),t=Math.round(end/90)*90;B3.to(t,460);const v=B3.near(t);if(v!==ui.bmSide)buzz(6);bodyMark(v)};
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)})();
