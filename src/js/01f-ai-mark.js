/* ---------- Flowfit AI mark ----------
   The F (tilted, as everywhere) splits into exactly three pieces, and each piece turns to the front and becomes one blade. The blades are solid: they have thickness, perspective
   and one light from the top left, so they turn as real pieces. Facing the front they are flat accent colour.
   Grid: x in units, y in rows (one row = .866 unit), centred on the triangle's centre. */
const AIM3=(()=>{
  const H=Math.sqrt(3)/2,CX=6,CY=4*H,pt=([x,r])=>[x-CX,r*H-CY],turn=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const tilt=p=>{const v=logoView(p);return [v[0]-.034,v[1]+.883]}; /* the logo's own view, on its balance point */
  const blade=[[0,0],[6.6,0],[4.6,4],[2,4]].map(pt),T=Math.PI*2/3,bl=[0,1,2].map(i=>blade.map(p=>turn(p,T*i))),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  bl[2].splice(3,0,mid(bl[2][2],bl[2][3]));
  /* the same three pieces while they still make the F; 0 marks corners inside the F, which start sharp */
  const F=[[[0,0],[7,0],[5,4],[2,4]],[[12,0],[10,4],[5,4],[7,0]],[[6,12],[2,4],[5,4],[11,8],[8,8]]].map(a=>a.map(tilt)),R0=[[1,0,0,0],[1,1,0,0],[1,0,0,1,1]];
  const WHOLE=[[0,0],[12,0],[10,4],[5,4],[11,8],[8,8],[6,12]].map(tilt);
  const round=(P,R)=>{const o=[],n=P.length;P.forEach((p,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n];let ux=a[0]-p[0],uy=a[1]-p[1],vx=b[0]-p[0],vy=b[1]-p[1];const la=Math.hypot(ux,uy),lb=Math.hypot(vx,vy);ux/=la;uy/=la;vx/=lb;vy/=lb;
    const h=Math.acos(Math.max(-1,Math.min(1,ux*vx+uy*vy)))/2,t=Math.min(R[i]/3/Math.tan(h),la*.45,lb*.45);if(t<.01||h>1.55){o.push(p);return}
    const s=[p[0]+ux*t,p[1]+uy*t],e=[p[0]+vx*t,p[1]+vy*t],w=1+Math.sin(h);/* rational curve = a true arc */
    for(let k=0;k<=5;k++){const q=k/5,A=(1-q)*(1-q),B=2*q*(1-q)*Math.sin(h),C=q*q,D=A+B+C;o.push([(A*s[0]+B*p[0]+C*e[0])/D,(A*s[1]+B*p[1]+C*e[1])/D])}});return o};
  const L=(v=>{const m=Math.hypot(...v);return v.map(x=>x/m)})([-.35,-.55,.8]);
  const io=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,D=.95,CAM=34;
  const rot=(p,ax,a)=>{const c=Math.cos(a),s=Math.sin(a),[x,y,z]=p,[u,v]=ax,d=(u*x+v*y)*(1-c);return [x*c+v*z*s+u*d,y*c-u*z*s+v*d,z*c+(u*y-v*x)*s]};
  const AX=[0,1,2].map(i=>turn([1,0],T*i)),mean=P=>P.reduce((m,p)=>[m[0]+p[0]/P.length,m[1]+p[1]/P.length],[0,0]);
  /* e: 0 = F, 1 = blades;  a: turn of each piece about its own length;  out: how far the pieces move apart */
  function draw(cv,rgb,{e=1,a=[0,0,0],out=0,glass=0}={}){
    const dpr=Math.min(3,devicePixelRatio||1),z=cv.clientWidth,W=Math.round(z*dpr);if(!W)return;if(cv.width!==W)cv.width=cv.height=W;
    const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,W);const k=W/15.2,oy=-.95,X=(p,zoff)=>{const s=CAM/(CAM-(p[2]-D));return [W/2+p[0]*s*k,W/2+(p[1]+oy)*s*k]};
    const col=n=>{const s=(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])-L[2],m=s>0?Math.min(.6,s*2.6):Math.min(.5,-s*.42),to=s>0?255:0;return `rgb(${rgb.map(v=>Math.round(v+(to-v)*m))})`};
    const fill=(P,c,seam)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=c;g.fill();if(seam){g.strokeStyle=c;g.lineWidth=dpr*.35;g.lineJoin='round';g.stroke()}};
    if(e<=0){fill(round(WHOLE,WHOLE.map(()=>1)).map(p=>X([p[0],p[1],D])),`rgb(${rgb})`);return}
    const parts=[0,1,2].map(i=>{/* i 0 is the solid blade of the Smart mark */
      const P=F[i].map((p,j)=>[p[0]+(bl[i][j][0]-p[0])*e,p[1]+(bl[i][j][1]-p[1])*e]),R=R0[i].map(r=>r+(1-r)*Math.min(1,e*1.6)),C=mean(P),r=round(P,R),m=Math.hypot(C[0],C[1])||1,ox=C[0]/m*out,oy2=C[1]/m*out;
      const M=(x,yy,zz)=>{let q=rot([x-C[0],yy-C[1],zz],AX[i],a[i]);q=[q[0]+C[0]+ox,q[1]+C[1]+oy2,q[2]];return q},N=v=>rot(v,AX[i],a[i]);
      return {i,f:r.map(p=>M(p[0],p[1],D)),b:r.map(p=>M(p[0],p[1],-D)),N,r,z:M(C[0],C[1],0)[2]}}).sort((p,q)=>p.z-q.z);
    for(const p of parts){g.globalAlpha=glass&&p.i?1-.5*Math.min(1,e*2):1;const n=p.r.length,cap=p.N([0,0,1]),see=(P)=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-a[1]*b[0]}return s};
      const fr=p.f.map(q=>X(q)),bk=p.b.map(q=>X(q)),sg=Math.sign(see(p.r));
      for(let i=0;i<n;i++){const j=(i+1)%n,dx=p.r[j][0]-p.r[i][0],dy=p.r[j][1]-p.r[i][1],l=Math.hypot(dx,dy);if(l<1e-4)continue;
        const Q=[fr[i],fr[j],bk[j],bk[i]];if(see(Q)*sg>=0)continue;fill(Q,col(p.N([dy/l*sg,-dx/l*sg,0])),1)}
      if(see(fr)*sg>0)fill(fr,col(cap));else fill(bk,col(cap.map(v=>-v)))}
  }
  /* while it thinks: P is the loop length in seconds */
  const P=2.3,think=t=>({a:[0,1,2].map(i=>io((t-i*.34)/1.3)*Math.PI*2),out:.5*Math.sin(Math.PI*Math.min(1,t/2))**2});
  /* F to blades (q 0 to 1): the pieces part, lift and settle */
  const change=q=>{const s=Math.sin(Math.PI*Math.min(1,Math.max(0,q)));return {e:io(q),a:[.5*s,.5*s,-.5*s],out:.5*s}};
  const path=(L,k=100,x=700,y=700)=>L.map(q=>'M'+q.map(p=>(x+p[0]*k).toFixed(1)+' '+(y+p[1]*k).toFixed(1)).join('L')+'Z').join('');
  /* still marks as SVG paths in a 1520 box, same size and place as the drawing above */
  const still=path(bl.map(P=>round(P,P.map(()=>1))),100,760,665),f=path([round(WHOLE,WHOLE.map(()=>1))],100,760,665);
  const blades=bl.map(P=>path([round(P,P.map(()=>1))],100,760,665));
  return {blades,draw,think,change,P,still,f};
})();
/* Two marks, one shape. AI = three solid blades in the accent colour (lime). Smart (solo) = the app's own maths, no AI: no colour,
   one solid blade and two see-through ones, so the two differ even without colour.
   st 'think': the F turns into the blades, and each piece turns over until the answer is there; then the last turn finishes. */
const AIM_BOX='0 0 1520 1520';
function aiMark(z=20,st='idle',solo=false){if(st==='think'&&MO.on())aimStart();
  return `<span class="aim${solo?' solo':''}" data-s="${st}" style="--z:${z}px" aria-hidden="true"><svg viewBox="${AIM_BOX}">${solo?AIM3.blades.map((d,i)=>`<path d="${d}"${i?' opacity=".5"':''}/>`).join(''):`<path d="${AIM3.still}"/>`}</svg><canvas></canvas></span>`}
let aimOn=0;
function aimStart(){if(!aimOn){aimOn=1;requestAnimationFrame(aimTick)}}
/* one turn, when you tap a button that has the mark */
function aimOnce(c){if(c._t||c.parentNode.dataset.s==='think')return;c._t=performance.now()-850;c._e=.85+AIM3.P;aimStart()}
function aimTick(n){let live=0;
  document.querySelectorAll('.aim canvas').forEach(c=>{const s=c.parentNode,go=s.dataset.s==='think';if(!go&&!c._t)return;if(!c._t){c._t=n;c._e=0}
    let t=(n-c._t)/1000;const A=.85;if(!go&&!c._e)c._e=t<A?A:A+Math.ceil((t-A)/AIM3.P)*AIM3.P;
    if(c._e&&(go||t>=c._e)){if(go){c._t=n-A*1000;t=A}c._e=0;if(!go){c._t=0;s.classList.remove('run');return}}
    live=1;s.classList.add('run');const m=getComputedStyle(s).color.match(/[\d.]+/g).slice(0,3).map(Number);
    AIM3.draw(c,m,{...(t<A?AIM3.change(t/A):AIM3.think((t-A)%AIM3.P)),glass:s.classList.contains('solo')})});
  aimOn=live||document.querySelector('.aim[data-s=think] canvas')?1:0;if(aimOn)requestAnimationFrame(aimTick)}
