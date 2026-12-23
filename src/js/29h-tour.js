/* ================= How Flowfit works =================
   The tutorial. Every screen in it is drawn by this code; nothing is a video. It runs once on each phone (a new person sees it
   before making an account, everyone else after the update) and again from Settings. All times are in seconds.
   It lives in a shadow root, so none of its styles or names touch the app. */
const TOUR_CSS=`*{box-sizing:border-box;margin:0}
#S{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;font-family:Inter;color:#131410}
#S>*,.ab{position:absolute}
#lime{border-radius:50%;background:var(--a);width:200px;height:200px;left:-100px;top:-100px}
#win{left:0;top:0;border-radius:80px;background:#0b0c0a;box-shadow:0 0 0 12px #15170f,0 0 0 14px #3c4030,0 46px 80px -24px rgba(10,12,4,.4);overflow:hidden}
.h{left:140px;right:0;top:196px}.h .n{position:absolute;left:0;top:4px;width:84px;height:84px;border-radius:50%;background:#131410;color:#fff;font:700 40px/84px Sora;text-align:center}
.h .a{margin-left:112px;font:700 60px/1.12 Sora;letter-spacing:-.04em;white-space:nowrap}.h .b{margin-left:112px;margin-top:16px;font:500 37px/1.3 Inter;color:#4b4d45;letter-spacing:-.012em;white-space:nowrap}
#pr{left:128px;right:128px;top:66px;display:flex;gap:12px}#pr i{flex:1;height:8px;border-radius:9px;background:rgba(19,20,16,.17);overflow:hidden}#pr i b{display:block;height:100%;background:#131410;border-radius:9px;transform-origin:0 50%}
#tag{left:128px;top:104px;height:52px;padding:0 24px;border-radius:99px;font:700 26px/52px Inter;letter-spacing:.02em;background:#fff;color:#131410}
#skip{right:128px;top:104px;font:600 30px/52px Inter;color:#4b4d45}
.dot{left:-48px;top:-48px;width:96px;height:96px;border-radius:50%;background:rgba(255,255,255,.4);border:5px solid #fff;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.rg{left:-48px;top:-48px;width:96px;height:96px;border-radius:50%;border:5px solid #fff}
#hl{border:5px solid #fff;border-radius:40px;left:0;top:0}#in{left:0;right:0;top:0;height:1920px;text-align:center}#in .lg{position:absolute;left:440px;top:640px;width:200px;height:200px}#in .a{position:absolute;left:0;right:0;top:900px;font:700 92px/1.1 Sora;letter-spacing:-.05em}#in .b{position:absolute;left:0;right:0;top:1130px;font:500 42px/1.3 Inter;color:#4b4d45}
#md{left:120px;top:760px;width:840px;border-radius:64px;background:#fff;padding:54px 44px 44px;box-shadow:0 60px 120px -20px rgba(0,0,0,.45)}
#md h3{font:700 52px/1.1 Sora;letter-spacing:-.04em;margin:0 12px 34px}
.op{position:relative;height:158px;border-radius:40px;background:#eceded;margin-top:20px;overflow:hidden;padding:30px 40px}.op b{position:relative;display:block;font:700 44px/1.15 Sora;letter-spacing:-.03em}.op span{position:relative;display:block;font:500 31px/1.4 Inter;color:#55574f;margin-top:6px}
.op .fl{position:absolute;left:0;top:0;width:100%;height:100%;background:var(--a)}.op u{position:absolute;right:36px;top:51px;width:56px;height:56px;border-radius:50%;border:5px solid #b9bbb5}.op u svg{position:absolute;inset:-5px;width:56px;height:56px}
.sh{position:absolute;top:-40%;height:180%;width:230px;left:0;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.85) 50%,rgba(255,255,255,0));transform:rotate(16deg)}
#en{left:0;top:0;width:1080px;height:1920px;color:#fff}#en .bk{position:absolute;inset:-4000px;background:#0b0c0a}#en h2{position:absolute;left:70px;top:150px;font:700 78px/1.08 Sora;letter-spacing:-.05em}#en p{position:absolute;left:70px;top:258px;font:500 37px/1.3 Inter;color:#a5a89c}
.cd{position:absolute;left:60px;width:960px;border-radius:60px;overflow:hidden;color:#131410;padding:46px 50px}.cd .t{display:flex;justify-content:space-between;align-items:baseline;font:700 60px/1 Sora;letter-spacing:-.045em}.cd .t s{text-decoration:none;font-size:46px}.cd .t s em{font:500 32px Inter;letter-spacing:0}
.cd ul{list-style:none;padding:0;margin:32px 0 36px}.cd li{position:relative;padding-left:58px;font:500 35px/1.3 Inter;letter-spacing:-.012em;margin-top:15px}.cd li svg{position:absolute;left:0;top:3px;width:38px;height:38px}
.cd .bt{position:relative;height:112px;border-radius:99px;text-align:center;font:700 40px/112px Sora;letter-spacing:-.03em}
#rp{left:0;right:0;text-align:center;font:600 37px/1 Inter;color:#fff}
#rp svg{width:40px;height:40px;vertical-align:-8px;margin-right:14px}

#win .z{position:absolute;left:0;top:0;width:800px;height:1430px;transform-origin:0 0;color:#f6f6f3;font-family:Inter;overflow:hidden;background:#0c0d0b}
.sc{left:0;top:0;width:800px;height:1430px}
.cd2{border-radius:44px;background:linear-gradient(180deg,#20211d,#161714);box-shadow:inset 0 2px 0 rgba(255,255,255,.09),inset 0 0 0 1.5px rgba(255,255,255,.055)}
.tx{white-space:nowrap;line-height:1.15}.so{font-family:Sora;font-weight:700;letter-spacing:-.035em}.mu{color:#a2a39b}.li{color:var(--a)}
.btn{border-radius:99px;background:linear-gradient(180deg,var(--a1),var(--a));color:var(--ai);text-align:center;font:700 38px/108px Sora;letter-spacing:-.03em;box-shadow:0 14px 34px -14px rgba(var(--ar),.5),inset 0 2px 0 rgba(255,255,255,.5)}
.btn.g{background:linear-gradient(180deg,#2c2d29,#22231f);color:#f6f6f3;box-shadow:inset 0 2px 0 rgba(255,255,255,.1)}
.pill{border-radius:99px;background:linear-gradient(180deg,#33342f,#282925);box-shadow:inset 0 2px 0 rgba(255,255,255,.12);text-align:center;font-weight:600}
.th{border-radius:26px;overflow:hidden;background:#cfe8f5}.th img{width:100%;height:100%;object-fit:cover}
.rw{border-radius:30px;background:#1b1c18}.rw .bd{inset:0;border-radius:30px;border:3px solid var(--a5)}.rw .tn{inset:0;border-radius:30px;background:var(--a2)}
.ck{width:76px;height:76px;border-radius:50%;border:4px solid #56574f;background:#10110e}.ckf{width:76px;height:76px;border-radius:50%;background:var(--a)}
.nav{left:36px;top:1296px;width:728px;height:104px;border-radius:52px;background:#1d1e1a;box-shadow:inset 0 2px 0 rgba(255,255,255,.1),inset 0 0 0 1.5px rgba(255,255,255,.05),0 -30px 50px 10px #0c0d0b}
button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}
#en button{transition:filter .15s}#en button:active{filter:brightness(.9)}button:focus-visible{outline:6px solid #fff;outline-offset:6px}
#sk{position:absolute;right:70px;top:70px;width:240px;height:120px;z-index:9}#c2 p{position:relative;left:0;top:0;margin-top:20px;font:500 31px/1.35 Inter;color:rgba(19,20,16,.78)}
.off{display:none!important}`;
const TOUR_HTML=`<div id=S><div id=lime></div>
<div id=in><div class=lg></div><div class=a>How Flowfit works</div><div class=b>A quick guide. You can replay it any time.</div></div>
<div id=win><div class=z id=Z></div><div id=dim class=ab style="inset:0;background:#0b0c0a"></div></div>
<div id=pr></div><div id=tag>FREE</div><div id=skip>Skip</div><div id=heads></div>
<div id=md><h3>What do you want to see?</h3><div class=op id=o1><b>Free</b><span>You’ve just seen it</span><u></u></div><div class=op id=o2><i class="fl"></i><i class=sh></i><b>Plus</b><span>Adds AI and online saving</span><u></u></div></div>
<div class=rg id=ring></div><div class=dot id=dot></div>
<div id=en><i class=bk></i><h2></h2><p></p>
<div class="cd two" id=c1 style="top:350px;background:#e4e6e7"><div class=t>Free<s>₹0</s></div><ul></ul><button class=bt data-t=free style="display:block;width:100%;background:#131410;color:#fff"></button></div>
<div class="cd two" id=c2 style="top:992px;background:var(--a);color:var(--ai)"><i class=sh></i><div class=t style="position:relative">Plus<s>₹99 <em>a month</em></s></div><p></p><ul style="position:relative"></ul><button class=bt data-t=plus style="display:block;width:100%;background:#131410;color:#fff">Choose Plus</button></div>
<div class="cd one" id=c3 style="top:420px;background:#1b1c18;color:#fff"><ul></ul><button class=bt data-t=go style="display:block;width:100%;background:var(--a);color:var(--ai)"></button></div>
<button id=rp class=ab data-t=replay style="top:1782px;height:100px;width:100%"><svg viewBox="0 0 24 24" fill=none stroke=#fff stroke-width=2.2 stroke-linecap=round stroke-linejoin=round><path d="M4 12a8 8 0 1 0 2.600-5.900L4 8.500"/><path d="M4 3.800v4.700h4.700"/></svg>Replay tutorial</button></div>
</div>`;
/* writes that repeat every frame are skipped when nothing changed */
for(const [k,f] of [['$h',(e,v)=>e.innerHTML=v],['$t',(e,v)=>e.textContent=v],['$s',(e,v)=>e.style.cssText=v]])Object.defineProperty(Element.prototype,k,{configurable:true,set(v){const q='_'+k;if(this[q]!==v){this[q]=v;f(this,v)}}});
function tourFilm(root,{AR,AI,EX,IMG,G}){
const $c={},$=q=>$c[q]||($c[q]=root.querySelector(q)),cl=x=>x<0?0:x>1?1:x,L=(a,b,p)=>a+(b-a)*p,O=p=>1-Math.pow(1-p,4),IO=p=>p<.5?4*p**3:1-(-2*p+2)**3/2,I=p=>p**3,P=(t,a,d,e=O)=>e(cl((t-a)/d));
const LOGO=c=>`<svg viewBox="223 282 572 460" style="width:100%;height:100%"><path d="M380 297 L768 297 Q792 297 775 314 L649 440 Q632 457 608 457 L486 457 C392 457 316 540 262 664 Q242 694 238 656 C248 470 282 300 380 297 Z M484 567 L666 567 Q690 567 673 584 L547 710 Q530 727 506 727 L324 727 Q300 727 317 710 L443 584 Q460 567 484 567 Z" fill="${c}"/></svg>`;
$('.lg').innerHTML=LOGO('#131410');
const CK='<svg viewBox="0 0 24 24" fill=none stroke=#131410 stroke-width=2.6 stroke-linecap=round stroke-linejoin=round><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const E=(p,x,y,w,h,c='',html='',st='')=>{const e=document.createElement('div');e.className=c;e.style.cssText=`position:absolute;left:${x}px;top:${y}px;${w?`width:${w}px;`:''}${h?`height:${h}px;`:''}${st}`;e.innerHTML=html;p.appendChild(e);return e};
const X=(p,x,y,s,html,c='',st='')=>E(p,x,y,0,0,'tx '+c,html,`font-size:${s}px;${st}`);
const S=(e,{x=0,y=0,s=1,o=1,r=0}={})=>{e.style.visibility=o<=.003?'hidden':'';e.style.opacity=o;e.style.transform=`translate(${x}px,${y}px) scale(${s})${r?` rotate(${r}deg)`:''}`};
const SP=p=>{if(p<=0)return 0;if(p>=1)return 1;return 1-Math.exp(-6.2*p)*Math.cos(5.2*p)};/* soft spring, tiny overshoot */
const K=(t,v,...k)=>{for(const[a,to,d=.5,e=O]of k){if(t<=a)break;v=L(v,to,P(t,a,d,e))}return v};
const press=(t,a)=>1-.035*(P(t,a-.1,.1,IO)-P(t,a+.02,.32));
const ln=(d,w=2.2)=>`<svg viewBox="0 0 24 24" width="100%" height="100%" fill=none stroke=currentColor stroke-width=${w} stroke-linecap=round stroke-linejoin=round>${d}</svg>`;
const IC={lib:'<path d="M3 9.500v5M6.500 6.500v11M17.500 6.500v11M21 9.500v5M6.500 12h11"/>',plan:'<rect x=5 y=4 width=14 height=17 rx=3.500 /><path d="M9 9.500h6M9 13.500h6M9 17.500h3"/>',home:'<path d="M4 11l8-7 8 7v7.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M10 20.500v-5h4v5"/>',food:'<path d="M3 11.500h18c-.4 5-3.600 8.500-6.500 8.500h-5C6.600 20 3.400 16.500 3 11.500z"/><path d="M7 8c0-2 1.500-3.500 3.500-3.500M12 8c.5-2 2-3 4-3"/>',prog:'<path d="M5 20v-6M12 20V5M19 20v-9"/>',cam:'<path d="M4 8.500h3l1.700-2.500h6.600L17 8.500h3a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18v-8A1.500 1.500 0 0 1 4 8.500z"/><circle cx=12 cy=13.500 r=3.400 />',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',key:'<rect x=2.500 y=6 width=19 height=12.500 rx=3 /><path d="M7 10h.01M12 10h.01M17 10h.01M8 14.500h8"/>'};
const TICK='<svg viewBox="0 0 24 24" width=100% height=100% fill=none stroke=var(--ai) stroke-width=3 stroke-linecap=round stroke-linejoin=round><path pathLength=1 stroke-dasharray=1 stroke-dashoffset=1 d="M6 12.500l4.200 4.200L18 8"/></svg>';
const STAR=(a='var(--a)')=>`<svg viewBox="0 0 24 24" width=100% height=100%><path fill="${a}" d="M9.500 4.500c1.200 5 1.800 5.700 7.500 7-5.700 1.300-6.300 2-7.500 7-1.200-5-1.800-5.700-7.500-7 5.700-1.300 6.300-2 7.500-7z"/><path fill="${a}" d="M18.500 2.500c.5 2 .8 2.300 3 2.900-2.200.6-2.500.9-3 2.900-.5-2-.8-2.300-3-2.900 2.200-.6 2.500-.9 3-2.900z"/></svg>`;
const Z=$('#Z');E(Z,0,0,800,420,'','',`background:linear-gradient(180deg,rgba(${AR},.085),rgba(${AR},0))`);

/* ---- times ---- */
const T={start:3.75,tick:6.0,easy:8.0,food:10.55,add:11.75,type:12.35,save:14.45,prog:16.6,pop:19.3,plus:20.5,cam:23.05,shot:24.15,res:26.05,home2:27.9,tick2:29.15,good:30.15,ai:31.15,star:34.1,ask:35.25,end:38.6};
const TAP=T.plus,WX=140,WY=412,WW=800,WH=1430;

/* ---- header ---- */
const hd=E(Z,0,0,800,150),ttl=['Hi Rahul','Push','Food','Progress'].map(x=>X(hd,40,58,54,x,'so'));const av=E(hd,684,48,76,76,'pill','R','font-size:30px;line-height:76px'),stB=E(hd,592,48,76,76,'pill',`<div style="width:46px;height:46px;margin:15px">${STAR()}</div>`);
const rest=E(hd,452,48,236,76,'pill','<div class=ab style="left:14px;top:14px;width:48px;height:48px"></div><div class=ab style="left:78px;top:0;white-space:nowrap;font:600 30px/76px Inter;font-variant-numeric:tabular-nums"></div>','text-align:left');
/* ---- Home ---- */
const hm=E(Z,0,0,800,1430),DAY=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],wk=DAY.map((d,i)=>{const on=i===2,e=E(hm,36+i*106,172,92,138,on?'':'cd2',`<div style="text-align:center;font:600 24px/1 Inter;margin-top:22px;color:${on?'var(--ai)':'#c9cac2'}">${d}</div><div style="width:64px;height:64px;border-radius:50%;margin:14px auto 0;background:${on?'#fff':'#2a2b27'};color:${on?'var(--ai)':'#fff'};text-align:center;font:600 27px/64px Inter;${i===0?'box-shadow:inset 0 0 0 4px var(--a)':''}">${21+i}</div>`,on?'border-radius:46px;background:var(--a)':'border-radius:46px');return e});
const card=E(Z,36,336,728,924,'cd2');
Z.insertBefore(card,hm);const hT=E(hm,36,336,728,300),h1=X(hT,38,38,60,'Push','so'),h2=X(hT,40,118,32,'5 exercises · 35 minutes','mu');
const NM=['Machine Chest Press','Incline Dumbbell Press','Machine Shoulder Press','Dumbbell Lateral Raise','Tricep Pushdown'],SUB=['3 sets · 45 kg × 8','3 sets · 18 kg × 8','3 sets · 35 kg × 8','3 sets · 10 kg × 12','3 sets · 22.5 kg × 10'];
const hr=NM.map((n,i)=>{const e=E(hm,36,336+184+i*114,728,100);X(e,146,16,34,n,'','font-weight:600;letter-spacing:-.02em');X(e,146,58,27,SUB[i],'mu');return e});
const stBt=E(hm,74,1118,652,108,'btn','Start');

/* ---- a workout card. ox/oy: where it lives ---- */
function workout(par){const W=E(par,0,0,800,1430),o={W};o.bg=E(W,36,172,728,0,'cd2');o.in=E(W,36,172,728,900);o.nm=X(o.in,184,42,40,NM[0],'','font-weight:600;letter-spacing:-.025em');o.sb=X(o.in,184,94,29,'','mu');o.lt=X(o.in,38,186,28,'Last time 45 kg × 8','mu');
 o.rows=[0,1,2,3].map(j=>{const r=E(o.in,36,0,656,108,'rw');r.tn=E(r,0,0,656,108,'tn');r.bd=E(r,0,0,656,108,'bd');r.lb=X(r,32,38,29,j===3?'Extra':'Set '+(j+1),'mu');r.v=X(r,140,33,36,'45 kg × 8','','font-weight:600;letter-spacing:-.02em');r.ck=E(r,564,16,76,76,'ck');r.gl=E(r,564,16,76,76,'','','border-radius:50%;background:var(--a)');r.f=E(r,564,16,76,76,'ckf',`<div style="position:absolute;inset:12px">${TICK}</div>`);r.sp=[...Array(8)].map(()=>E(r,599,51,6,6,'','','border-radius:9px;background:var(--a)'));return r});
 o.fl=E(o.in,36,0,656,84);X(o.fl,20,26,29,'How did it feel?','mu');o.fb=['Easy','Good','Hard'].map((x,i)=>E(o.fl,268+i*132,8,122,68,'pill',x,'font-size:29px;line-height:68px'));
 o.nx=[1,2].map(i=>{const c=E(W,36,0,728,136,'cd2');X(c,146,34,33,NM[i],'','font-weight:600;letter-spacing:-.02em');X(c,146,76,27,SUB[i],'mu');return c});return o}
const tickRow=(r,t,at,cur,ap=1)=>{const p=t<at?0:SP((t-at)/.55),q=P(t,at,.35);r.tn.style.opacity=q;r.bd.style.opacity=cur*(1-q);S(r.ck,{o:1-q});S(r.f,{s:p,o:t>=at?1:0});r.f.querySelector('path').style.strokeDashoffset=1-P(t,at+.1,.32,IO);const g=P(t,at,.6);S(r.gl,{s:1+g*1.05,o:t<at||g>=1?0:.5*(1-g)});r.sp.forEach((e,k)=>{const a=k/8*6.283+.4,d=P(t,at+.04,.55),R=44+44*d;S(e,{x:Math.cos(a)*R,y:Math.sin(a)*R,s:1-d,o:t<at||d>=1?0:.9})})};
const thumb=(par,i,sz)=>E(par,0,0,sz,sz,'th',`<img src="${EX[i]}" alt="" data-x>`);
const w1=workout(Z),w2=workout(Z);
const chip=E(w1.rows[1],398,22,150,64,'','<div class=ab style="left:20px;top:17px;width:30px;height:30px;color:var(--ai)">'+ln(IC.up,3)+'</div><div class="ab so" style="left:58px;top:0;font-size:32px;line-height:64px;color:var(--ai);font-variant-numeric:tabular-nums"></div>','border-radius:99px;background:var(--a)'),chipN=chip.lastChild;
const tip=X(w1.in,40,0,29,'That looked easy. Go up a step.','li','font-weight:500');
/* thumbs that travel from the Home list into the workout */
const th=[0,1,2,3,4].map(i=>thumb(Z,i,120)),t2=[0,1,2].map(i=>thumb(w2.W,i,120));
const aiB=E(w2.in,36,0,656,120,'',`<div class=ab style="left:8px;top:6px;width:52px;height:52px">${STAR()}</div><div class=ab style="left:78px;top:8px;width:560px;font:500 31px/1.34 Inter;letter-spacing:-.012em"></div>`),aiT=aiB.lastChild,think=[0,1,2].map(i=>E(aiB,82+i*26,26,14,14,'','','border-radius:50%;background:var(--a)'));

/* ---- Food ---- */
function food(par,plus){const F=E(par,0,0,800,1430),o={F};o.rc=E(F,36,172,728,612,'cd2');o.sv=E(F,190,206,420,400,'',`<svg viewBox="0 0 420 420" width=420 height=420 fill=none stroke-linecap=round stroke-width=30><path d="M88.300 331.700A172 172 0 1 1 331.700 331.700" stroke="#2c2d28"/><path class=v pathLength=1 stroke-dasharray="0 2" d="M88.300 331.700A172 172 0 1 1 331.700 331.700" stroke="var(--a)"/></svg>`);o.v=o.sv.querySelector('.v');o.n=E(F,36,350,728,110,'so','','text-align:center;font-size:104px;line-height:110px;letter-spacing:-.06em');o.l=E(F,36,464,728,40,'mu','protein left','text-align:center;font-size:29px');
 o.m=[['Calories',2048],['Carbs',293],['Fat',51]].map(([n,v],i)=>{const c=E(F,76+i*226,632,196,120);c.n=X(c,0,0,34,'','','font-weight:600;font-variant-numeric:tabular-nums');E(c,0,52,180,8,'','','border-radius:9px;background:#2c2d28');c.b=E(c,0,52,180,8,'','','border-radius:9px;background:#d9dad3;transform-origin:0 50%');X(c,0,74,26,n,'mu');return c});
 o.bt=E(F,36,808,728,108,'btn',`<span style="display:inline-block;width:42px;height:42px;vertical-align:-8px;margin-right:18px">${ln(plus?IC.cam:IC.key,2.300)}</span>${plus?'Take a photo':'Add food'}`);o.lg=X(F,42,952,29,'Logged today','mu');
 o.it=(n,p,k,img)=>{const c=E(F,36,1004,728,132,'cd2',img?`<div class="ab th" style="left:18px;top:18px;width:96px;height:96px"><img src="${img}" alt=""></div>`:`<div class=ab style="left:18px;top:18px;width:96px;height:96px;border-radius:26px;background:#2a2b27;color:#c9cac2;padding:26px">${ln(IC.food,2)}</div>`);X(c,140,28,33,n,'','font-weight:600;letter-spacing:-.02em');X(c,140,72,28,`<b class=li style="font-weight:600">${p} g protein</b> · ${k} kcal`,'mu');return c};return o}
const f1=food(Z,0),f2=food(Z,1);f1.a=f1.it('2 eggs',13,155);f1.b=f1.it('2 rotis, dal',14,333);f2.a=f2.it('Rice, dal, sambar',19,555,IMG+'thali-s.webp');f2.b=f2.it('Bhel puri',9,379,IMG+'bhel-s.webp');
const setFood=(o,left,cal,crb,fat,sh,oth)=>{const p=(125-left)/125;o.v.setAttribute('stroke-dasharray',`${Math.max(.001,p*sh)} 2`);o.n.innerHTML=`${Math.round(left)}<span style="font-size:44px;letter-spacing:0"> g</span>`;[[cal,2450,''],[crb,340,' g'],[fat,65,' g']].forEach(([v,m,u],i)=>{o.m[i].n.textContent=Math.round(v).toLocaleString('en-IN')+u;o.m[i].b.style.transform=`scaleX(${(1-v/m)*sh})`})};
/* typing card */
const tp=E(Z,36,172,728,470,'cd2');X(tp,38,36,31,'What did you eat?','mu');const ti=E(tp,36,92,656,112,'','','border-radius:30px;background:#0e0f0c;box-shadow:inset 0 0 0 3px var(--a5)'),tt=X(ti,32,33,38,'','','font-weight:600;letter-spacing:-.02em;white-space:pre'),rs=E(tp,36,228,656,204,'','','border-radius:30px;background:var(--a2)');
const rl=[['2 rotis','7 g','198 kcal'],['Dal','7 g','135 kcal']].map((r,i)=>{const e=E(rs,0,i*100+4,656,96);X(e,32,29,34,r[0],'','font-weight:600');X(e,420,31,30,r[2],'mu','width:200px;text-align:right');X(e,250,31,32,r[1]+' protein','li','font-weight:600');return e});const ab=E(Z,36,666,728,108,'btn','Add');
/* ---- Progress ---- */
const pg=E(Z,0,0,800,1430),pc=E(pg,36,172,728,1088,'cd2');X(pc,38,36,38,'Muscles this week','','font-weight:600;letter-spacing:-.025em');
const bf=E(pc,14,118,430,651);bf.innerHTML='<img alt="" src='+IMG+'bodyf.webp style="width:430px;height:651px">';const MU=[['Chest',4,6],['Shoulders',7,9],['Triceps',2,3],['Legs',15,15],['Core',3,3]],ml=MU.map(([m])=>E(bf,0,0,430,651,'','',`background:var(--am);mix-blend-mode:multiply;-webkit-mask:url(${IMG}m-${m.toLowerCase()}.webp) 0 0/100% 100% no-repeat;mask:url(${IMG}m-${m.toLowerCase()}.webp) 0 0/100% 100% no-repeat`));
const mr=MU.map(([m,a,b],i)=>{const e=E(pc,452,140+i*124,240,100);X(e,0,0,31,m,'','font-weight:600');e.n=E(e,120,2,120,36,'mu','','text-align:right;font-size:28px;font-variant-numeric:tabular-nums');E(e,0,56,240,10,'','','border-radius:9px;background:#2c2d28');e.b=E(e,0,56,240,10,'','','border-radius:9px;background:var(--a);transform-origin:0 50%');return e});
const lc=E(pc,36,804,656,248,'','','border-radius:34px;background:#1b1c18');X(lc,34,32,31,'Machine Chest Press','','font-weight:600');X(lc,34,76,28,'40 → 45 kg in 6 weeks','mu');const cv=E(lc,34,120,588,100,'','<svg width=588 height=100 fill=none style="overflow:visible"><path pathLength=1 stroke-dasharray=1 d="M4 90C70 88 90 70 150 70S240 62 290 52 400 44 440 28 540 16 580 10" stroke="var(--a)" stroke-width=7 stroke-linecap=round /></svg>'),cd0=E(lc,34+580-11,120+10-11,22,22,'','','border-radius:50%;background:#fff');
/* ---- camera ---- */
const cm=E(Z,36,172,728,1088,'','','border-radius:44px;overflow:hidden;background:#111'),ph=E(cm,0,0,728,1088,'','<img alt="" src='+IMG+'bhel.webp style="width:100%;height:100%;object-fit:cover;object-position:50% 60%">'),br=E(cm,0,0,728,1088,'','<svg width=728 height=1088 fill=none stroke=#fff stroke-width=7 stroke-linecap=round><path d="M54 150V96a40 40 0 0 1 40-40h54M580 56h54a40 40 0 0 1 40 40v54M674 780v54a40 40 0 0 1-40 40h-54M148 874H94a40 40 0 0 1-40-40v-54"/></svg>'),sh=E(cm,299,922,130,130,'','<div class=ab style="inset:13px;border-radius:50%;background:var(--a)"></div>','border-radius:50%;border:7px solid var(--a)'),sc=E(cm,0,0,728,210,'','',`background:linear-gradient(180deg,rgba(${AR},0),rgba(${AR},.34));border-bottom:5px solid var(--a)`),fl=E(cm,0,0,728,1088,'','','background:#fff');
const tg=[['Puffed rice',250,330],['Sev',470,470],['Onion, tomato',150,560],['Chutney',430,690]].map(([n,x,y])=>E(cm,x,y,0,62,'',`<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:var(--a);margin-right:14px;vertical-align:3px"></span>${n}`,'padding:0 26px;border-radius:99px;background:rgba(14,15,12,.88);font:600 29px/62px Inter;white-space:nowrap'));
const rd=E(cm,204,940,320,92,'pill','Reading…','font-size:32px;line-height:92px;background:rgba(20,21,18,.94)');
/* ---- ask the coach ---- */
const dk=E(Z,0,0,800,1430,'','','background:#070806'),ak=E(Z,0,430,800,1000,'','','border-radius:60px 60px 0 0;background:linear-gradient(180deg,#22231f,#151613);box-shadow:inset 0 2px 0 rgba(255,255,255,.12)');E(ak,355,20,90,8,'','','border-radius:9px;background:#4a4b45');E(ak,44,60,64,64,'',STAR());X(ak,122,66,46,'Ask your coach','so');
const qs=['What should I focus on this week?','Is my plan balanced?','Should I train 4 days a week?'].map((q,i)=>E(ak,44,188+i*104,0,84,'pill',q,'padding:0 34px;font-size:32px;line-height:84px;white-space:nowrap'));
const me=E(ak,0,176,0,88,'','What should I focus on this week?','right:44px;left:auto;padding:0 34px;border-radius:44px 44px 14px 44px;background:var(--a);color:var(--ai);font:600 32px/88px Inter;white-space:nowrap;transform-origin:100% 0'),an=E(ak,44,296,640,236,'','','border-radius:44px 44px 44px 14px;background:#30312c'),aw=E(an,36,30,570,180,'','','font:500 35px/1.36 Inter;letter-spacing:-.015em'),dt=[0,1,2].map(i=>E(an,40+i*32,36,18,18,'','','border-radius:50%;background:var(--a)')),qi=E(ak,44,816,600,96,'mu','Ask anything','border-radius:99px;background:#0f100d;font-size:32px;line-height:96px;padding-left:36px'),sn=E(ak,660,816,96,96,'',`<div style="width:44px;height:44px;margin:26px;color:var(--ai)">${ln(IC.up,2.800)}</div>`,'border-radius:50%;background:var(--a)');
/* ---- bottom bar ---- */
const nv=E(Z,0,0,800,1430),nb=E(nv,0,0,0,0,'nav'),sl=E(nb,8,10,136,84,'','','border-radius:42px;background:linear-gradient(180deg,#3d3e39,#2e2f2a);box-shadow:inset 0 2px 0 rgba(255,255,255,.14)');const NI=[['lib','Exercises'],['plan','Plan'],['home','Home'],['food','Food'],['prog','Progress']].map(([k,l],i)=>{const e=E(nb,8+i*144,10,136,84);e.i=E(e,48,10,40,40,'',ln(IC[k],2.200));e.l=E(e,0,54,136,24,'',l,'text-align:center;font:600 20px/24px Inter;font-variant-numeric:tabular-nums');return e});[nb].forEach(e=>e.removeAttribute('style'));nb.style.position='absolute';
Z.append(dk,ak);const mixc=(a,b,p)=>`rgb(${a.map((x,i)=>Math.round(L(x,b[i],p)))})`;

/* ---- words above the phone ---- */
const HD=[[2.15,4.75,1,'Start your workout','Tap Start. Today’s plan is ready.'],[4.75,7.0,2,'Tick each set','Tap the circle when you finish it.'],[7.0,8.65,3,'Say how it felt','Easy, Good or Hard.'],[8.65,10.15,3,'The next set adjusts','45 kg felt easy, so try 47.5.'],[10.15,14.75,4,'Log your food','Type it in your own words.'],[14.75,16.2,4,'Your protein adds up','The ring shows what’s left today.'],[16.2,19.35,5,'See your progress','The muscles you trained this week.'],[21.1,22.15,'+','Now, Plus','The same app, with AI to help you.'],[22.15,25.95,6,'Snap your food','Take a photo. No typing.'],[25.95,27.5,6,'It’s logged for you','An estimate you can edit.'],[27.5,31.0,7,'AI coaches every set','Tick it and say how it felt.'],[31.0,33.5,7,'It tells you what’s next','Here, one more set.'],[33.5,38.55,8,'Ask your coach','Tap the star and ask anything.']];
const SEG=[[2.1,4.75],[4.75,7],[7,10.15],[10.15,16.2],[16.2,19.35],[22.15,27.5],[27.5,33.5],[33.5,38.5]];
$('#heads').innerHTML=HD.map(h=>`<div class="h ab" style="width:880px"><div class=n>${h[2]}</div><div class=a>${h[3]}</div><div class=b>${h[4]}</div></div>`).join('');const HE=[...root.querySelectorAll('.h')];$('#pr').innerHTML=SEG.map(()=>'<i><b></b></i>').join('');const PB=[...root.querySelectorAll('#pr b')];
/* finger: time, x, y inside the phone */
const TP=[[T.start,400,1172],[T.tick,674,472],[T.easy,401,576],[T.food,552,1348],[T.add,400,862],[T.save,400,716],[T.prog,696,1348],[T.plus,-1,-1],[T.cam,400,862],[T.shot,400,1159],[T.home2,408,1348],[T.tick2,674,720],[T.good,533,824],[T.star,630,86],[T.ask,330,660]];
const ck=(p)=>`<svg viewBox="0 0 56 56"><circle cx=28 cy=28 r=${28*p} fill="#131410"/><path d="M17 29l7.500 7.500L39 21" fill=none stroke="var(--a)" stroke-width=5 stroke-linecap=round stroke-linejoin=round pathLength=1 stroke-dasharray=1 stroke-dashoffset=${1-p} /></svg>`;

function screens(t){
 /* only the screen being shown is worked out; a jump works out all of them once */
 const all=!(Math.abs(t-screens.p)<.12),on=(a,b)=>all||t>a-.3&&t<b+.3;screens.p=t;
 const pl=t>=T.pop+1.75;/* the Plus half */
 /* which screen, and slide between tabs */
 const tab=(a,b,dir=1)=>{const i=a==null?1:P(t,a,.5,O),o=b==null?0:P(t,b,.32,IO);return {x:(1-i)*120*dir-o*90,o:cl(i*1.3)*(1-o)}};
 /* header */
 const st=P(t,T.start+.12,.55),hk=[[1.8,T.start+.05],[T.start+.12,T.food],[T.food,T.prog],[T.prog,T.pop+1.3],[T.pop+1.75,T.home2,2],[T.home2,99,1]];
 ttl.forEach((e,i)=>{let o=0,y=0;hk.forEach(([a,b,k],j)=>{if((k??j)!==i)return;const p=P(t,a,.45),q=P(t,b,.22,IO);if(t>=a&&q<1){o=cl((t-a)/.25)*(1-q);y=(1-p)*26-q*18}});S(e,{y,o})});
 S(stB,{o:P(t,T.home2+.1,.4),s:(1+.05*Math.sin(t*5)*cl((t-33.3)/.3)*(t<T.star?1:0))*press(t,T.star)});
 const rs1=t<T.food?T.tick:0,ra=pl?T.tick2:T.tick,rl0=119-(t-ra)*1.0,ro=pl?P(t,T.tick2+.1,.4)*(1-P(t,33.3,.3)):P(t,T.tick+.1,.4)*(1-P(t,T.food,.2));S(rest,{x:pl?-104:-12,y:(1-ro)*-14,o:ro});
 rest.children[0].$h=`<svg viewBox="0 0 48 48"><circle cx=24 cy=24 r=19 fill=none stroke=#4a4b44 stroke-width=6 /><circle cx=24 cy=24 r=19 fill=none stroke="var(--a)" stroke-width=6 stroke-linecap=round pathLength=1 stroke-dasharray="${cl(rl0/120)} 2" transform="rotate(-90 24 24)"/></svg>`;const mm=v=>`${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,'0')}`;rest.children[1].$t='Rest '+mm(Math.max(0,rl0)).replace(/^/,'');
 if(on(0,T.food+.6)){/* Home turns into the workout */
 const go=P(t,T.start+.08,.7,IO),hf=1-P(t,T.start+.05,.28,IO),out=P(t,T.food,.32,IO);hm.style.visibility=t<T.start+.6?'':'hidden';
 wk.forEach((e,i)=>{const p=P(t,2.1+i*.035,.5);S(e,{y:(1-p)*30-(1-hf)*50,o:cl((t-2.1-i*.035)/.2)*hf})});
 const ap=P(t,2.2,.6);S(h1,{o:cl((t-2.35)/.2)*hf});S(h2,{o:cl((t-2.4)/.2)*hf});hr.forEach((e,i)=>{const p=P(t,2.42+i*.06,.5);S(e,{y:(1-p)*34,x:-(1-hf)*20,o:cl((t-2.42-i*.06)/.22)*hf})});S(stBt,{y:(1-P(t,2.7,.5))*40+(1-hf)*40,s:press(t,T.start),o:cl((t-2.7)/.2)*hf});
 /* workout 1 */
 const f1o=P(t,T.tick+.35,.5)-P(t,T.easy+.12,.42,IO),tpo=P(t,T.easy+.5,.45)*1,H=(o,fh,ex=0)=>246+3*124+fh+ex+20;
 const h1c=H(0,96*f1o,64*tpo);card.style.top=L(336,172,go)+'px';card.style.height=L(924,h1c,go)+'px';S(card,{y:(1-ap)*50,o:cl((t-2.15)/.25)*(1-out),x:-90*out});
 S(w1.W,{o:t<T.start?0:1-out,x:-90*out});w1.bg.style.visibility='hidden';w1.in.style.transform=`translateY(${164*(1-go)}px)`;const wi=(d)=>P(t,T.start+.24+d,.55),wo=d=>cl((t-T.start-.24-d)/.24);
 S(w1.nm,{y:(1-wi(0))*16,o:wo(0)});w1.sb.$t=t<T.tick?'3 sets · 45 kg × 8':'1 of 3 sets done';S(w1.sb,{y:(1-wi(.04))*16,o:wo(.04)});S(w1.lt,{y:(1-wi(.08))*16,o:wo(.08)});
 w1.rows.forEach((r,j)=>{if(j===3){S(r,{o:0});return}const y=246+j*124+(j>0?96*f1o:0);r.style.top=y+'px';S(r,{y:(1-wi(.1+j*.05))*30,o:wo(.1+j*.05)});tickRow(r,t,j===0?T.tick:99,j===0?1:j===1?P(t,T.tick+.3,.4):0)});
 w1.fl.style.top=246+116+'px';S(w1.fl,{y:-14*(1-f1o),o:cl(f1o*1.6-.5)});w1.fb.forEach((b,i)=>{const e=i===0?P(t,T.easy,.2):0;b.style.background=e?mixc([51,52,47],AR,e):'';b.style.color=e?mixc([246,246,243],AI,e):'';S(b,{s:i===0?press(t,T.easy):1})});
 const cp=t<T.easy+.5?0:SP((t-T.easy-.5)/.6);S(chip,{s:cp,o:cp>0?1:0});chipN.$t=(45+2.5*Math.round(P(t,T.easy+.6,.45,IO)*5)/5).toFixed(1);chip.style.boxShadow=`0 0 0 ${14*P(t,T.easy+.75,.7)}px rgba(${AR},${.35*(1-P(t,T.easy+.75,.7))})`;w1.rows[1].ck.style.boxShadow='';
 tip.style.top=246+372+'px';S(tip,{y:(1-tpo)*14,o:tpo});
 w1.nx.forEach((c,i)=>{c.style.top=172+h1c+20+i*156+'px';S(c,{y:(1-wi(.22+i*.06))*40,o:wo(.22+i*.06)})});
 th.forEach((e,i)=>{const hy=336+184+i*114+6,hs=.74,ty=i===0?172+36:172+h1c+20+(i-1)*156+20,tx=i===0?72:54,ts=i===0?1:.8,p=P(t,2.42+i*.06,.5),g=i<3?go:0;e.style.transformOrigin='0 0';S(e,{x:L(72,tx,g)-90*out,y:L(hy,ty,g)+(1-p)*34,s:L(hs,ts,g),o:cl((t-2.42-i*.06)/.22)*(i<3?1-out:hf)})});
 }if(on(T.food,T.prog+.6)){/* Food, typed */
 const fa=tab(T.food+.06,T.prog),ty=P(t,T.add+.06,.5,IO)-P(t,T.save+.1,.5,IO),sw=P(t,T.save+.35,1.0),up=P(t,T.food+.2,.9);S(f1.F,fa);
 setFood(f1,L(103,89,sw),L(2048,1715,sw),L(293,237,sw),L(51,45,sw),up);[f1.rc,f1.sv,f1.n,f1.l,...f1.m].forEach(e=>S(e,{o:1-cl(ty*1.8),s:1-.05*ty}));S(f1.bt,{y:-142*ty,s:press(t,T.add),o:1-cl(ty*2.4-.3)});S(f1.lg,{y:-130*ty,o:1});
 const bi=P(t,T.save+.4,.55);f1.a.style.top=1004+'px';S(f1.a,{y:-130*ty+148*bi,o:1-.999*P(t,T.save+.4,.01)*0});S(f1.b,{y:-130*ty-30*(1-bi),o:cl((t-T.save-.42)/.25),s:L(.97,1,bi)});
 S(tp,{o:cl(ty*2-.5),x:fa.x,s:L(.96,1,ty)});const ST='2 rotis and dal',nc=Math.floor(cl((t-T.type)/1.05)*ST.length+.001),rr=P(t,T.type+.5,.4),r2=P(t,T.type+1.08,.45);tt.$h=ST.slice(0,nc)+`<span style="display:inline-block;width:4px;height:42px;background:var(--a);vertical-align:-8px;margin-left:5px;opacity:${t<T.type+1.2||Math.sin(t*8)>0?1:0}"></span>`+(nc?'':'<span style="color:#6c6d66"> 2 rotis and dal</span>');
 const rh=104*rr+100*r2;rs.style.height=rh+'px';S(rs,{o:cl(rr*2)});tp.style.height=240+(rh?rh+20:0)+'px';rl.forEach((e,i)=>{const p=i?r2:rr;S(e,{y:(1-p)*18,o:cl(p*1.8-.6)})});S(ab,{y:-0+(rh-204)*1,o:cl(ty*2-.5),s:press(t,T.save)});ab.style.top=172+240+20+204+26+'px';ab.style.opacity=cl(ty*2-.5)*L(.4,1,rr);
 }if(on(T.prog,T.pop+2)){/* Progress */
 const pa=tab(T.prog+.06,T.pop+1.5);S(pg,pa);MU.forEach(([m,a,b],i)=>{const d=T.prog+.55+i*.22,p=P(t,d,.7);S(ml[i],{o:p});S(mr[i],{x:(1-P(t,T.prog+.2+i*.06,.5))*40,o:cl((t-T.prog-.2-i*.06)/.25)});mr[i].n.$t=`${Math.round(a*p)} of ${b}`;mr[i].b.style.transform=`scaleX(${a/b*p})`});S(bf,{y:(1-P(t,T.prog+.15,.6))*30,o:cl((t-T.prog-.15)/.3)});S(lc,{y:(1-P(t,T.prog+.7,.5))*30,o:cl((t-T.prog-.7)/.3)});cv.querySelector('path').style.strokeDashoffset=1-P(t,T.prog+1.0,1.1,IO);S(cd0,{s:t<T.prog+1.95?0:SP((t-T.prog-1.95)/.5)});
 }if(on(T.pop+1.75,T.home2+.6)){/* Food, by photo */
 const fb=tab(T.pop+1.75,T.home2),co=P(t,T.cam+.06,.6,IO)-P(t,T.res,.55,IO),s2=P(t,T.res+.25,1.0);S(f2.F,{...fb,x:t<T.pop+3?0:fb.x});setFood(f2,L(93,84,s2),L(1537,1158,s2),L(178,119,s2),L(52,40,s2),P(t,T.pop+1.75,.7));[f2.rc,f2.sv,f2.n,f2.l,...f2.m,f2.lg].forEach(e=>S(e,{o:1-cl(co*1.6)}));S(f2.bt,{s:press(t,T.cam),o:1-cl(co*2)});
 const b2=P(t,T.res+.3,.55);S(f2.a,{y:148*b2,o:1-cl(co*1.6)});S(f2.b,{y:-30*(1-b2),s:L(.97,1,b2),o:cl((t-T.res-.32)/.25)});
 cm.style.clipPath=co<1?`inset(${L(636,0,co)}px ${L(0,0,co)}px ${L(344,0,co)}px round ${L(54,44,co)}px)`:'';S(cm,{o:cl(co*4)});const af=P(t,T.shot,.35);S(ph,{s:1.12-.06*P(t,T.cam,1.4)+.012*Math.sin(t*1.3)*(1-af)});S(br,{s:1+.05*(1-P(t,T.cam+.35,.5))-.03*af,o:cl((t-T.cam-.35)/.2)*(1-.6*af)});S(sh,{s:press(t,T.shot)*(1-.3*af),o:cl((t-T.cam-.35)/.2)*(1-cl(af*2))});fl.style.opacity=t<T.shot?0:.85*(1-P(t,T.shot,.3));fl.style.visibility=t<T.shot||t>T.shot+.3?'hidden':'';
 const sy=(t-T.shot-.25)/1.5,k=sy<0||sy>1?-1:sy;S(sc,{y:k<0?-300:L(-200,880,.5-.5*Math.cos(k*Math.PI)),o:k<0?0:cl(k*6)*cl((1-k)*6)});tg.forEach((e,i)=>{const d=T.shot+.55+i*.24,p=t<d?0:SP((t-d)/.55);S(e,{s:L(.8,1,p),y:(1-p)*14,o:cl((t-d)/.15)*(1-P(t,T.res-.15,.2))})});S(rd,{o:P(t,T.shot+.25,.3)*(1-P(t,T.res-.15,.2))});
 }if(on(T.home2,T.star+.4)){/* the AI set */
 const wb=tab(T.home2+.06,99),g1=P(t,T.tick2+.35,.5)-P(t,T.good+.12,.42,IO),th0=P(t,T.good+.4,.4),ex=P(t,T.ai,.6),tq=1-P(t,T.ai-.05,.2),H2=246+3*124+20+96*g1+104*th0+124*ex;S(w2.W,wb);w2.bg.style.height=H2+'px';w2.sb.$t=t<T.tick2?'2 of 3 sets done':ex>.1?'3 of 4 sets done':'3 of 3 sets done';
 w2.rows.forEach((r,j)=>{const y=246+j*124;r.style.top=y+'px';tickRow(r,t,j<2?0:j===2?T.tick2:99,j===2?1:j===3?1:0);if(j<2)r.sp.forEach(e=>S(e,{o:0}));S(r,j===3?{y:(1-ex)*-40,s:L(.96,1,ex),o:cl(ex*1.8-.3)}:{o:1})});w2.rows[3].style.boxShadow=`0 0 0 ${10*P(t,T.ai+.35,.7)}px rgba(${AR},${.3*(1-P(t,T.ai+.35,.7))})`;
 w2.fl.style.top=246+364+'px';S(w2.fl,{y:-14*(1-g1),o:cl(g1*1.6-.5)});w2.fb.forEach((b,i)=>{const e=i===1?P(t,T.good,.2):0;b.style.background=e?mixc([51,52,47],AR,e):'';b.style.color=e?mixc([246,246,243],AI,e):'';S(b,{s:i===1?press(t,T.good):1})});
 aiB.style.top=246+372+8+124*ex+'px';S(aiB,{y:(1-th0)*14,o:th0});S(aiB.firstChild,{s:1+.08*Math.sin(t*9)*tq,r:0});think.forEach((e,i)=>S(e,{y:-7*Math.max(0,Math.sin(t*8-i*.9)),o:tq*(.45+.55*Math.max(0,Math.sin(t*8-i*.9)))}));
 const AM='One more set: 45 kg × 8. You still had plenty left.'.split(' ');aiT.$h=AM.map((w,i)=>`<span style="opacity:${cl((t-T.ai-.2-i*.055)/.18)}">${w} </span>`).join('');
 w2.nx.forEach((c,i)=>{c.style.top=172+H2+20+i*156+'px';c.style.opacity=1});t2.forEach((e,i)=>{e.style.transformOrigin='0 0';S(e,i===0?{x:72,y:208}:{x:54,y:172+H2+20+(i-1)*156+20,s:.8})});const lo=i=>cl((1290-(172+H2+20+i*156+136))/60+1);w2.nx.forEach((c,i)=>{const o=172+H2+20+i*156+136>1292?0:1;c.q=o});{const o2=1-cl((172+H2+20+156+136-1282)/40);S(w2.nx[1],{o:o2});t2[2].style.opacity=o2;const o1=1-cl((172+H2+20+136-1282)/40);S(w2.nx[0],{o:o1});t2[1].style.opacity=o1}
 }if(on(T.star,T.end)){/* coach */
 const ao=P(t,T.star+.08,.62,O);S(dk,{o:.72*ao});S(ak,{y:(1-ao)*1010,o:ao>0?1:0});const aq=P(t,T.ask+.1,.5,IO);qs.forEach((e,i)=>{const p=P(t,T.star+.3+i*.07,.5);S(e,{y:(1-p)*30-aq*0,s:i===0?press(t,T.ask):1,o:cl((t-T.star-.3-i*.07)/.2)*(1-cl(aq*2.2))})});
 S(me,{x:-44*(1-aq)*2.2,y:12*(1-aq),o:cl(aq*2.2-.6)});const an0=P(t,T.ask+.55,.45),aT=T.ask+1.25,dq=1-cl((t-aT+.1)/.15),gr=P(t,aT-.05,.4,IO);S(an,{y:(1-an0)*24,o:cl(an0*1.6)});an.style.width=L(172,640,gr)+'px';an.style.height=L(90,214,gr)+'px';dt.forEach((e,i)=>S(e,{y:-9*Math.max(0,Math.sin(t*8-i*.9)),o:dq*(.5+.5*Math.max(0,Math.sin(t*8-i*.9)))}));
 aw.$h='Chest. You did 45 kg today with reps to spare, so try 47.5 kg next time.'.split(' ').map((w,i)=>`<span style="opacity:${cl((t-aT-.15-i*.06)/.2)}${/47|^kg$/.test(w)&&i>11?';color:var(--a);font-weight:600':''}">${w} </span>`).join('');
 }/* bar */
 const nS=K(t,2,[T.food,3,.5,IO],[T.prog,4,.5,IO],[T.pop+1.5,3,.4,IO],[T.home2,2,.5,IO]);S(sl,{x:nS*144});NI.forEach((e,i)=>{const p=cl(1-Math.abs(nS-i)*1.4);e.i.style.color=mixc([150,151,143],AR,p);e.l.style.color=mixc([150,151,143],[246,246,243],p);S(e.i,{s:1-.1*(P(t,[0,0,T.home2,T.food,T.prog][i]-.08,.08)-P(t,[0,0,T.home2,T.food,T.prog][i],.35))})});
 const rn=t>T.food+.2&&t<T.pop+1.5;NI[2].l.$t=rn?mm(119-(t-T.tick)):'Home';if(rn)NI[2].l.style.color='var(--a)';S(nv,{y:(1-P(t,2.3,.6))*150+170*P(t,T.star+.05,.45,IO)});
}
function seek(t){
 const g=P(t,1.75,.75,IO),io=P(t,.05,.7),tx=1-P(t,1.6,.25,I),plus=t>=TAP;
 $('#in').style.display=t<2.2?'':'none';$('.lg').$s=`opacity:${cl(t/.25)*(1-P(t,1.75,.2))};transform:scale(${L(.7,1,io)*(1+.6*P(t,1.75,.4,I))})`;
 for(const[q,a]of[['#in .a',.3],['#in .b',.55]]){const p=P(t,a,.6);$(q).$s=`opacity:${cl((t-a)/.25)*tx};transform:translateY(${(1-p)*40-(1-tx)*40}px)`}
 const w=L(200,WW,g),h=L(200,WH,g),x=L(440,WX,g),y=L(640,WY,g),md=P(t,T.pop,.55)-P(t,T.plus+.75,.45,IO),en=P(t,T.end,.6,IO);
 $('#win').$s=`display:${t<1.75||en>=1?'none':''};width:${w}px;height:${h}px;opacity:${cl((t-1.75)/.15)};transform:translate(${x}px,${y}px) scale(${1-.05*md});border-radius:${L(52,80,g)}px;transform-origin:50% 50%`;Z.style.transform=`scale(${w/800})`;$('#dim').style.opacity=Math.max(1-P(t,1.95,.4,x=>x),.6*md);
 if(t>=1.75&&en<1)screens(t);
 HE.forEach((e,j)=>{const[a,b]=HD[j],same=j&&HD[j-1][2]===HD[j][2],nx=HD[j+1]&&HD[j+1][2]===HD[j][2],o=P(t,b-.2,.2,I);const v=t>=a-.02&&t<b;e.style.display=v?'':'none';if(!v)return;const n=e.$n||(e.$n=e.querySelector('.n')),p=same?1:P(t,a,.5);n.$s=`transform:scale(${L(.6,1,p)});opacity:${(same?1:cl((t-a)/.18))*(nx?1:1-o)}`;[['.a',0],['.b',.12]].forEach(([q,d])=>{const p=P(t,a+d,.5);(e[q]||(e[q]=e.querySelector(q))).$s=`opacity:${cl((t-a-d)/.2)*(1-o)};transform:translateY(${(1-p)*34-o*18}px)`})});
 const ui=P(t,2.1,.4)*(1-P(t,T.end-.15,.2));for(const q of['#pr','#tag','#skip'])$(q).style.opacity=ui;PB.forEach((b,j)=>b.style.transform=`scaleX(${cl((t-SEG[j][0])/(SEG[j][1]-SEG[j][0]))})`);const pt=t>TAP+.25;$('#tag').$t=pt?'PLUS':'FREE';$('#tag').style.background=pt?'#131410':'#fff';$('#tag').style.color=pt?'var(--a)':'#131410';
 const M=$('#md');M.style.display=md>.002?'':'none';M.style.opacity=cl(md*1.6);M.style.transform=`translateY(${(1-md)*(t<T.plus?260:-60)}px) scale(${L(.94,1,md)})`;const sp=P(t,TAP,.45);$('#o1 u').$h=t<TAP+.3?ck(1-P(t,TAP,.2)).replace('var(--a)','#fff'):'';$('#o2 u').$h=ck(P(t,TAP+.05,.35));$('#o2 .fl').$s=`clip-path:circle(${sp*110}% at 86% 50%)`;$('#o2 .sh').$s=`transform:translateX(${L(-260,980,P(t,TAP+.3,.65,IO))}px) rotate(16deg);opacity:${t>TAP+.3?.7:0}`;
 const lf=P(t,TAP+.02,.95,IO);$('#lime').style.transform=`translate(850px,1236px) scale(${lf*G.lime})`;$('#lime').style.display=lf>0?'':'none';
 const pos=q=>q[1]<0?[850,1236]:[WX+q[1],WY+q[2]],d=$('#dot'),r=$('#ring');let j=TP.findIndex(q=>t<q[0]+.36&&t>q[0]-.7),q=TP[j];
 if(q){const lv=TP[j-1]&&q[0]-TP[j-1][0]<1.05?TP[j-1]:null,[X,Y]=pos(q),st=lv?lv[0]+.36:q[0]-.68,e=P(t,st,q[0]-.13-st,IO),[x0,y0]=lv?pos(lv):[X-90,Y>1450?Y-210:Y+190],pr=t<q[0]?P(t,q[0]-.1,.1,IO):1-P(t,q[0],.28),nx=TP[j+1]&&TP[j+1][0]-q[0]<1.05,o=(lv?1:cl((t-st)/.2))*(nx?1:1-P(t,q[0]+.12,.24,x=>x)),ar=Math.sin(Math.PI*e)*26;d.$s=`transform:translate(${L(x0,X,e)+ar}px,${L(y0,Y,e)}px) scale(${1-.25*pr});opacity:${o};background:rgba(255,255,255,${.34+.4*pr})`;const rp=P(t,q[0],.5);r.$s=`transform:translate(${X}px,${Y}px) scale(${1+.9*rp});opacity:${t<q[0]?0:(1-rp)*.9}`}else{d.$s='display:none';r.$s='display:none'}
 const En=$('#en');En.style.display=en>0?'':'none';En.style.clipPath=en<1?`circle(${en*G.end}px at 540px 1114px)`:'';[['#en h2',.3],['#en p',.4],['#c1',.45],['#c2',.62],['#c3',.45],['#rp',.95]].forEach(([q,a])=>{a+=T.end;const p=P(t,a,.7);$(q).style.opacity=cl((t-a)/.22);$(q).style.transform=`translateY(${(1-p)*90}px)`});$('#c2 .sh').$s=`transform:translateX(${L(-300,1150,P(t,T.end+1.5,1.2,IO))}px) rotate(16deg);opacity:.6`;
}
return {seek,T,LEN:42.6}}
/* ---- the app side: when it shows, how it fits the screen, and what its buttons do ---- */
const TOUR_K='flowfit.tour',TOUR_TX=['chest-press-machine','incline-db-press','machine-shoulder-press','lateral-raise','tricep-pushdown'],TOUR_BG='#e8e9ea',TOUR_END='#0b0c0a';
const tourSeen=()=>{try{return localStorage.getItem(TOUR_K)==='1'}catch(e){return true}};
/* free people (and anyone new) choose at the end; people who are signed out or already have Plus just carry on */
const tourAsks=()=>S.ob?!S.ob.only&&S.ob.step!=='code'&&!accOn():!aiOn()&&tierNow()!=='plus';
let TOUR=null;
function tourOpen(wait){if(TOUR)return;
  const h=document.createElement('div');h.id='tour';h.setAttribute('role','dialog');h.setAttribute('aria-modal','true');h.setAttribute('aria-label','How Flowfit works');
  const a=accNow(),AR=hexRgb(a),dark=contrast(AR,[255,255,255])>=3,AI=dark?[255,255,255]:[20,22,13],mix=(b,t)=>rgbHex(AR.map((v,i)=>v*t+b[i]*(1-t)));
  h.style.cssText=`position:fixed;inset:0;z-index:99;overflow:hidden;contain:strict;background:${TOUR_BG};user-select:none;-webkit-user-select:none;--a:${a};--ar:${AR};--ai:${rgbHex(AI)};--a1:${mix([255,255,255],.86)};--a2:${mix([20,21,18],.13)};--a5:${mix([20,21,18],.5)};--am:${a===ACC_DEF?'#cdea2a':a}`;
  const root=h.attachShadow({mode:'open'}),asks=tourAsks(),fresh=!!S.ob,G={lime:17,end:1700};
  root.innerHTML=`<style>${TOUR_CSS}</style>${TOUR_HTML}<button id=sk aria-label="Skip the tutorial"></button>`;
  const $q=q=>root.querySelector(q),st=$q('#S'),en=$q('#en'),ck='<svg viewBox="0 0 24 24" fill=none stroke=currentColor stroke-width=2.6 stroke-linecap=round stroke-linejoin=round><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',li=a=>a.map(x=>`<li>${ck}${x}</li>`).join('');
  st.append($q('#sk'));
  $q('#c1 ul').innerHTML=li(TIER_FREE);$q('#c2 ul').innerHTML=li(['Everything in Free',...TIER_PLUS]);$q('#c2 p').textContent='You don’t pay today. We turn Plus on for your account.';
  $q('#c1 button').textContent=fresh?'Start free':'Stay on Free';$q('#c3 button').textContent='Continue';
  $q('#c3 ul').innerHTML=li(['Tap Start on Home','Tick each set, say how it felt','Rest until the timer ends','Log your food',aiOn()?'Tap the star to ask your coach':'Check your progress']);
  $q('#en h2').textContent=asks?'Choose how to start':'You’re ready';$q('#en p').textContent=asks?'You can change this later in Settings.':'This tutorial is always in Settings.';
  root.querySelectorAll(asks?'.one':'.two').forEach(e=>e.classList.add('off'));if(!asks)$q('#rp').style.top='1250px';
  /* exercise pictures come from RepDB like everywhere else in the app; without internet a dumbbell stands in */
  const F=tourFilm(root,{AR,AI,EX:TOUR_TX.map(x=>MEDIA_SRC.repdb[0]+`images/flat/${x}-start.webp`),IMG:'img/tour/',G});
  root.querySelectorAll('img[data-x]').forEach(i=>i.onerror=()=>{if(!i.dataset.b){i.dataset.b=1;i.src=i.src.replace(MEDIA_SRC.repdb[0],MEDIA_SRC.repdb[1]);return}i.onerror=null;i.parentNode.innerHTML=`<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="#33515f" stroke-width="1.8" stroke-linecap="round" style="padding:24%"><path d="M3 9.500v5M6.500 6.500v11M17.500 6.500v11M21 9.500v5M6.500 12h11"/></svg>`});
  const fit=()=>{const w=h.clientWidth||innerWidth,H=h.clientHeight||innerHeight,k=Math.min(w/1080,H/1920),x=(w-1080*k)/2,y=(H-1920*k)/2;st.style.transform=`translate(${x}px,${y}px) scale(${k})`;
    const far=(cx,cy)=>Math.max(...[[0,0],[w,0],[0,H],[w,H]].map(([a,b])=>Math.hypot((a-x)/k-cx,(b-y)/k-cy)))+30;G.lime=far(850,1236)/100;G.end=far(540,1114)};
  document.body.appendChild(h);fit();addEventListener('resize',fit);
  let t=0,last=0,raf=0,wl=null;const TE=F.T.end,LEN=F.LEN,skip=$q('#skip'),sk=$q('#sk');
  const bar=()=>{const c=t>=TE+.3?TOUR_END:t>=F.T.plus+.45&&t<TE+.3?a:TOUR_BG;if(ui.tour!==c){ui.tour=c;statusBar()}const e=t>=TE;if(en.inert===e){en.inert=!e;sk.inert=e;sk.style.display=e?'none':'';}};
  const step=n=>{raf=0;const d=last?Math.min(.05,(n-last)/1000):0;last=n;t=Math.min(LEN,t+d);F.seek(t);bar();if(t<LEN)raf=requestAnimationFrame(step)};
  const play=()=>{last=0;if(!raf)raf=requestAnimationFrame(step)},jump=v=>{t=v;F.seek(t);bar();play()};
  const awake=async on=>{try{if(on)wl=await navigator.wakeLock?.request('screen');else if(wl)wl.release()}catch(e){}};
  const close=pop=>{if(!TOUR)return;TOUR=null;ui.tour='';cancelAnimationFrame(raf);removeEventListener('resize',fit);awake(false);try{localStorage.setItem(TOUR_K,'1')}catch(e){}
    if(!pop)ovClosed();statusBar();h.style.pointerEvents='none';if(MO.on())h.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease',fill:'forwards'}).finished.then(()=>h.remove(),()=>h.remove());else h.remove();
    if(!S.ob&&!S.profile.train&&!S.profile.trainSkip)setTimeout(()=>act.setupOpen(),500)};
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='sk'){buzz(6);return jump(MO.on()?TE:LEN)}
    const v=b.dataset.t;buzz(8);if(v==='replay'){awake(true);return jump(0)}
    if(asks){if(S.ob){S.ob.tier=v;S.ob.tour=1;save();obRender()}else if(v==='plus')act.pickTier({v})}
    close()});
  /* Android's back: first to the end screen, then out */
  TOUR={back(){if(t<TE){ovOpen();jump(MO.on()?TE:LEN)}else close(true)},jump,at:()=>t};
  ovOpen();F.seek(0);bar();awake(true);
  if(!MO.on())jump(LEN);else if(wait){const go=()=>$('#splash')?setTimeout(go,60):play();go()}else{h.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease'});play()}
}
