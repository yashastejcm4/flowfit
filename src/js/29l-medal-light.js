/* ===== The light behind a medal =====
   Clubs: one beam of stage light for each lift. Each beam lights its own part of the medal's edge.
   Workouts: a gym ceiling with one row of seven lamps for each week, and a lamp lit for every day you trained.
   Both are drawn live by the phone's graphics chip, so they need no video. No chip, or "reduce motion": the medal just shows. */
const GL_CLUB=`precision highp float;uniform vec2 R;uniform float T,F;uniform vec3 M;uniform vec4 L;uniform vec3 K[4];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
const vec2 c=vec2(.5,.82);const float r=.352;
float beam(vec2 p,vec2 s,float sway,float w){vec2 d=normalize(c-s);float a=sway;d=mat2(cos(a),sin(a),-sin(a),cos(a))*d;vec2 q=p-s;float t=dot(q,d),o=abs(q.x*d.y-q.y*d.x);if(t<0.)return 0.;
 float D=length(c-s),W=w*(.10+.90*t/D);float x=o/W;float e=smoothstep(1.06,.80,x)*(.50+.50*exp(-x*x*2.6))+.10*exp(-x*x*.7);
 float f=1.55/(.62+t*t*1.15);f*=smoothstep(1.25,-.05,t-D);
 /* the medal stops the light: a soft shadow runs on behind it */
 float sh=smoothstep(r*.72,r*1.0,o*D/max(t,.01)),b=smoothstep(-.05,.16,t-D);return e*f*mix(1.,mix(.06,1.,sh),b);}
float dust(vec2 p,float z,float sp){vec2 g=p*z+vec2(T*.012*sp,-T*.02*sp),i=floor(g),f=fract(g)-.5;float k=h(i);if(k<.72)return 0.;vec2 o=vec2(h(i+3.1),h(i+8.7))-.5;float d=length(f-o*.7);return smoothstep(.055*(.4+k*.6),0.,d)*(.45+.55*sin(T*.5+k*40.));}
void main(){vec2 p=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.x-M.xy)/M.z+c;
 vec2 q=p*1.7+vec2(T*.018,-T*.012);float hz=fb(q+fb(q*1.3+T*.02)*.9);hz=.66+.62*hz*hz*1.5;
 /* three lamps, or four for the plate club */
 float b1,b2,b3,b4=0.;
 if(F<.5){b1=beam(p,vec2(-.34,-.34),.012*sin(T*.21),.40)*L.x;b2=beam(p,vec2(1.34,-.34),.012*sin(T*.18+2.),.40)*L.y;b3=beam(p,vec2(.5,-.40),.007*sin(T*.16+4.),.41)*L.z;}
 else{b1=beam(p,vec2(-.46,-.20),.012*sin(T*.21),.38)*L.x;b2=beam(p,vec2(.12,-.42),.008*sin(T*.18+2.),.38)*L.y;b3=beam(p,vec2(.88,-.42),.008*sin(T*.16+4.),.38)*L.z;b4=beam(p,vec2(1.46,-.20),.012*sin(T*.2+1.),.38)*L.w;}
 vec3 A=K[0],B=K[1],C=K[2],avg=(A+B+C)/3.; vec3 col=vec3(.0165,.0165,.0185);float s=b1+b2+b3+b4;
 col+=(A*b1+B*b2+C*b3+K[3]*b4)*hz*.40;
 col+=mix(vec3(1.,.965,.92),avg,.55)*(b1*b1+b2*b2+b3*b3+b4*b4)*hz*.050;                    /* the core of a beam is nearly white */
 float on=F<.5?(L.x+L.y+L.z)/3.:(L.x+L.y+L.z+L.w)/4.,d=length(p-c);col+=avg*on*exp(-max(d-r,0.)*7.)*.13;  /* light spilling round the edge */
 vec2 fl=(p-vec2(.5,1.50))/vec2(.62,.10);col+=avg*on*exp(-dot(fl,fl)*1.3)*.085;  /* where it reaches the floor */
 col+=(dust(p,9.,1.)+dust(p+4.,15.,.7)*.7)*s*vec3(1.,.95,.88)*.55;
 col*=1.-.42*smoothstep(.55,1.35,length((p-vec2(.5,.9))*vec2(1.,.62)));
 col*=mix(1.,.30,smoothstep(1.30,1.95,p.y));                              /* calm behind the words */
 col=1.-exp(-col*1.25);col=pow(col,vec3(1./1.06));
 col+=(h(gl_FragCoord.xy+fract(T)*61.)+h(gl_FragCoord.yx+fract(T)*97.)-1.)/255.;   /* no stripes in the dark */
 gl_FragColor=vec4(col,1.);}`;
const GL_SHOW=`precision highp float;uniform vec2 R;uniform vec3 M;uniform float T,S,V,N,E;uniform vec3 A;uniform sampler2D D;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
const float DZ=.36,DX=.43;
float day(float c,float w){if(c<0.||c>6.||w<0.||w>N-1.)return 0.;return texture2D(D,vec2((c+.5)/8.,(w+.5)/256.)).r;}
/* one plane of lamps. y = distance from the horizon, soft = how blurred (the floor is a dull mirror) */
vec4 lamps(vec2 q,float H,float soft){float z=H/max(q.y,1e-3),X=q.x*z/DX;vec2 o=vec2(0.);float acc=0.,frame=0.,gl=0.;
 float px=z/(R.x*M.z)/DX*1.6,pz=z*z/(H*R.x*M.z)/DZ*1.6;                                   /* size of a pixel on the plane, for clean edges */
 for(int i=0;i<5;i++){float zz=(z-1.56)/DZ+V*(float(i)-2.)*.2;                 /* the rows smear while you move */
  float w=S-zz,j=floor(w+.5),c=floor(X+3.5),fx=X+3.5-c-.5,fz=w-j;
  float age=S-j,on=smoothstep(-.35,.10,age)*(1.+.6*exp(-max(age,0.)*.9)*step(.02,V));
  vec2 b=vec2(.32,.20),d=abs(vec2(fx,fz))-b;float ex=px+soft,ez=pz+soft+V*.13;
  float m=(1.-smoothstep(-ex,ex,d.x))*(1.-smoothstep(-ez,ez,d.y));
  m*=min(1.,b.x*2./max(ex*2.,b.x*2.))*min(1.,b.y*2./max(ez*2.,b.y*2.));
  float L=day(c,j);acc+=m*L*on;frame+=m*step(abs(c-3.),3.)*step(j,S+.4);
  /* light around each lamp, from its neighbours too */
  for(int a=-1;a<=1;a++)for(int e=-1;e<=1;e++){float ww=j+float(e);vec2 u=vec2(X+3.5-(c+float(a))-.5,(w-ww)*1.1);gl+=day(c+float(a),ww)*exp(-dot(u,u)*2.3)*smoothstep(-.35,.1,S-ww);}}
 float far=exp(-z*.052);return vec4(acc/5.,gl/5.,frame/5.,far);}
void main(){vec2 p=(vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/R.x-M.xy)/M.z;
 float hz=.75+.5*n(p*2.2+vec2(T*.03,-T*.02));vec3 col=vec3(.0165,.0165,.0185),W=mix(vec3(1.,.985,.95),A,.52);
 float lit=min(1.,S/max(N,1.));
 if(p.y<0.){vec4 l=lamps(vec2(p.x,-p.y),1.12,0.);col+=(W*l.x*1.30*E+A*l.y*.050*hz)*l.w;col+=vec3(.022)*l.z*l.w*(1.-min(l.x,1.));}
 else{vec4 l=lamps(vec2(p.x,p.y),1.42,.16);float fr=mix(.34,.10,smoothstep(0.,.8,p.y));col+=(W*l.x*1.0+A*l.y*.07)*l.w*fr;}
 float d=length(p*vec2(1.,1.25));col+=A*exp(-d*3.4)*.16*lit*hz;col+=A*exp(-abs(p.y)*16.)*exp(-p.x*p.x*2.)*.10*lit;   /* the far end */
 col*=1.-.38*smoothstep(.45,1.2,length(p*vec2(1.15,.72)));
 col*=mix(1.,.16,smoothstep(.40,1.0,p.y));
 col=1.-exp(-col*1.35);
 col+=(h(gl_FragCoord.xy+fract(T)*61.)+h(gl_FragCoord.yx+fract(T)*97.)-1.)/255.;gl_FragColor=vec4(col,1.);}`;
const LIGHT_COL={c500lb:['#e08a48','#ffb27a','#d07a3a'],c300:['#b9c6d8','#ffffff','#a9b8ca'],c400:['#2fa6e8','#7fd0ff','#3f9dff'],c1000lb:['#ffb53a','#ffd27a','#ffbf4d'],c500:['#ff4a34','#ff7a52','#f0372b'],c600:['#2fcf83','#8df0b8','#22b56e'],c1500lb:['#ffcf5e','#ffe39a','#f2bd42'],plates:['#cfe64e','#eeffa0','#dcf25b','#cfe64e']};
const mdLive=id=>{const m=MD_BY[id];return (m.f==='club'||m.f==='show')&&mdLive.ok!==0};
const mdImg=id=>`<div class="md-big md-lit" data-a="mdLit"><img class="g" src="${mdPic(id,'-g')}" alt="" decoding="async">${MD_BY[id].f==='club'?`<img src="${mdPic(id,'-l')}" alt="" data-s>`.repeat(id==='plates'?4:3):''}<img class="c" src="${mdPic(id,'-l')}" alt="${esc(MD_BY[id].t)} medal"><i class="rf"></i><i class="gl"></i></div>`;
/* your lifts under a club medal, one for each beam */
function mdThree(m,g){if(m.f!=='club')return '';const n=medalScan().now,v=g&&g.l||[n.b1,n.s1,n.d1,n.p1],r=[['Bench',v[0]],['Squat',v[1]],['Deadlift',v[2]]];if(m.id==='plates')r.unshift(['Press',v[3]]);
  return `<div class="md-three n${r.length}">${r.map(([k,w],i)=>`<div style="--i:${i}"><b>${w?`${fmtW(w)}<i> ${U()}</i>`:'–'}</b><span>${k}</span></div>`).join('')}</div>`}
/* the weeks up to a workout medal: which days had a workout. Only the Dev unlock needs made-up ones */
function mdWeeks(n){const D=sorted().filter(s=>!s.demo).slice(0,n).map(s=>s.date),W=[];if(D.length>=n&&n){const a=weekStart(D[0]);D.forEach(d=>{const j=Math.round(diffDays(a,weekStart(d))/7);while(W.length<=j)W.push([]);W[j].push((parseISO(d).getDay()+6)%7)});return W}
  let left=n,s=7;const r=()=>(s=s*16807%2147483647)/2147483647;while(left>0){const k=Math.min(left,[4,4,3,5,4,4,2,4][Math.floor(r()*8)]);W.push([0,1,2,3,4,5,6].map(d=>[r(),d]).sort((a,b)=>a[0]-b[0]).slice(0,k).map(x=>x[1]));left-=k}return W}
const mdSpan=w=>{if(w<2)return 'Day one';if(w<52)return `${w} weeks of showing up`;const m=Math.round(w/4.345),y=Math.floor(m/12),r=m%12;return `${y} year${y>1?'s':''}${r?` and ${r} month${r>1?'s':''}`:''} of showing up`};
const glCol=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,1.7));
function glOpen(cv,src){const g=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g)return null;const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,src));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return null;g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);const c={};return {g,u:k=>c[k]||(c[k]=g.getUniformLocation(p,k))}}
/* runs the light for one open medal, until its page closes */
function mdLight(r,id){const m=MD_BY[id],big=r.querySelector('.md-lit');if(!big)return;const club=m.f==='club',cv=document.createElement('canvas');cv.className='md-bg';cv.setAttribute('aria-hidden','true');r.prepend(cv);
  const L=glOpen(cv,club?GL_CLUB:GL_SHOW),q=s=>big.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!L){mdLive.ok=0;cv.remove();q('.c').style.opacity=1;r.classList.add('md-still');return}
  const {g,u}=L,cl=x=>Math.max(0,Math.min(1,x)),ez=x=>1-(1-cl(x))**4,io=x=>{x=cl(x);return x*x*(3-2*x)},W0=r.clientWidth,H0=r.clientHeight,b=big.getBoundingClientRect(),M=[(b.left+b.width/2)/W0,(b.top+b.height/2)/W0,b.width/.74/W0];
  let scale=Math.min(devicePixelRatio||1,club?1.4:2)*Math.min(1,(club?560:760)/(W0*Math.min(devicePixelRatio||1,club?1.4:2)));
  const size=()=>{cv.width=Math.round(W0*scale);cv.height=Math.round(H0*scale);g.viewport(0,0,cv.width,cv.height);g.uniform2f(u('R'),cv.width,cv.height)};size();g.uniform3fv(u('M'),M);
  let paint,end;
  if(club){const four=id==='plates',ON=four?[.4,.8,1.2,1.6]:[.45,.95,1.45],ALL=ON.at(-1)+.27,col=LIGHT_COL[id],seg=[...big.querySelectorAll('[data-s]')],part=four?[[180,270],[270,360],[0,90],[90,180]]:[[240,360],[0,120],[120,240]];end=ALL;
    [0,1,2,3].forEach(i=>g.uniform3fv(u(`K[${i}]`),glCol(col[i]||col[0])));g.uniform1f(u('F'),four?1:0);
    seg.forEach((e,i)=>{const [a,z]=part[i],k=`conic-gradient(transparent ${a}deg,#000 ${a+.01}deg ${z}deg,transparent ${z}deg),radial-gradient(closest-side,transparent 75.500%,#000 76.500%)`;e.style.webkitMask=k;e.style.webkitMaskComposite='source-in';e.style.mask=k;e.style.maskComposite='intersect'});
    const lamp=t=>t<=0?0:ez(t/.34)*(1+.38*Math.exp(-t*4.2));   /* a lamp coming on: a touch too bright, then steady */
    paint=t=>{const all=t-ALL,k=(all>0?1+.22*Math.exp(-all*2.2)*ez(all/.2):1)*(1-.4*io((all-.55)/1.8)),l=ON.map(o=>lamp(t-o));g.uniform1f(u('T'),t+20);g.uniform4f(u('L'),l[0]*k,l[1]*k,l[2]*k,(l[3]||0)*k);g.drawArrays(g.TRIANGLES,0,3);if(all>3)return;
      q('.g').style.filter=`brightness(${.42+.75*Math.min(1,l.reduce((a,x)=>a+x,0)/l.length)})`;seg.forEach((e,i)=>{const d=t-ON[i];e.style.opacity=ez(d/.3);e.style.filter=d>0&&d<2?`brightness(${1+.55*Math.exp(-d*4.5)})`:''});
      q('.c').style.opacity=io(all/.42);big.style.transform=`translate(-50%,-50%) scale(${.965+.035*ez((t-.45)/1.9)})`;gloss((all-.12)/1.15,115)}}
  else{const WK=m.n===1?[[3]]:mdWeeks(m.n).slice(-250),N=WK.length,cum=[0],few=N<4,T0=.35,TD=few?1.3:N>50?3.4:2.9,h=r.querySelector('h1'),px=new Uint8Array(8*256);WK.forEach((w,j)=>{cum.push(cum[j]+w.length);w.forEach(d=>px[j*8+d]=255)});const miss=m.n-cum[N];
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,8,256,0,g.LUMINANCE,g.UNSIGNED_BYTE,px);[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER].forEach(k=>g.texParameteri(g.TEXTURE_2D,k,g.NEAREST));[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(k=>g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE));
    g.uniform3fv(u('A'),glCol(m.n>=375?'#ffd76a':'#dcf25b'));g.uniform1f(u('N'),N);const s1=r.querySelector('.md-span');if(s1)s1.textContent=mdSpan(N);
    /* picks up speed, then a long soft stop */
    const A=.28,E=A/(2-A),P=2/(2-A)*(1-A)/(1-E),at=t=>{const x=cl((t-T0)/TD);return N*(x<A?x*x/A/(2-A):E+(1-E)*(1-Math.pow(1-(x-A)/(1-A),P)))};end=T0+TD*.93;let shown=0;
    paint=t=>{const s=at(t),v=(at(t+.012)-at(t-.012))*.75,all=t-end;g.uniform1f(u('T'),t+9);g.uniform1f(u('S'),s+Math.max(0,all)*.035);g.uniform1f(u('V'),Math.min(v,3));g.uniform1f(u('E'),1-.22*io((all-.4)/1.6));g.drawArrays(g.TRIANGLES,0,3);if(all>3)return;
      if(m.n>1){const n=all>0||s>=N-.02?m.n:Math.max(1,Math.min(m.n,cum[Math.min(N,Math.floor(s+.35))]+miss));if(n!==shown){shown=n;h.textContent=`${n} workout${n>1?'s':''}`}}
      q('.g').style.filter=`brightness(${.45+.55*cl(s/N*1.5)})`;q('.c').style.opacity=io(all/.45);big.style.transform=`translate(-50%,-50%) scale(${.965+.035*ez((t-T0)/TD)})`;
      const f=q('.rf'),o=(s%1)*86;f.style.opacity=all>.3?0:cl(v*1.2)*.2+.02;f.style.background=`radial-gradient(120% 60% at 50% 0,#fff,transparent 80%),repeating-linear-gradient(180deg,transparent ${o-86}px,#fff ${o-60}px,transparent ${o-34}px,transparent ${o}px)`;gloss((all-.1)/1.15,180)}}
  const gloss=(x,a)=>{const e=q('.gl');e.style.opacity=x>0&&x<1?Math.sin(Math.PI*x)*.55:0;if(x>0&&x<1)e.style.background=`linear-gradient(${a}deg,transparent ${130*x-30}%,rgba(255,248,232,.85) ${130*x-14}%,transparent ${130*x+2}%)`};
  r.classList.add('md-live');r.style.setProperty('--in',end+'s');
  if(still){r.classList.add('md-still');paint(end+4-.001);paint(end+2.99);q('.c').style.opacity=1;return}
  let t0=0,last=0,slow=0,n=0,hit=0;const loop=now=>{if(!cv.isConnected){const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();return}requestAnimationFrame(loop);if(document.hidden){last=0;return}
    if(!t0||last===0&&now-t0>1e3&&hit===0)t0=now;const t=(now-t0)/1000;if(t>end+3&&now-last<30)return;   /* once it is calm, half the frames are enough */
    /* a slow phone gets a smaller picture, never a slower one */
    if(last&&t<end+1){n++;if(now-last>24)slow++;if(n===14){if(slow>6&&scale>.5){scale*=.7;size()}n=slow=0}}last=now;paint(t);if(!hit&&t>=end){hit=1;if(r.classList.contains('md-new'))buzz(18)}};
  const imgs=[...big.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0);Promise.race([Promise.all(imgs),new Promise(k=>setTimeout(k,700))]).then(()=>requestAnimationFrame(loop));
  r.replay=()=>{t0=performance.now();last=0;hit=1;n=slow=0}}
Object.assign(act,{mdLit(){const r=ui.mdl&&ui.mdl.at(-1);if(r&&r.replay)r.replay()}});
