/* ---------- charts ---------- */
let gid=0;
function smooth(p){
  let d=`M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
    d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)},${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)},${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`}
  return d;
}
/* wave: values[], focus index, tip text; area optional */
function wave(vals,{focus=vals.length-1,tip='',area=false,h=110}={}){
  const W=300,H=100,pt=14,pb=12;
  if(!vals.length) return '';
  let mn=Math.min(...vals),mx=Math.max(...vals);
  if(mx-mn<1e-9){mn-=1;mx+=1}
  const X=i=>vals.length===1?W/2:i*W/(vals.length-1), Y=v=>pt+(1-(v-mn)/(mx-mn))*(H-pt-pb);
  const p=vals.map((v,i)=>[X(i),Y(v)]), d=vals.length>1?smooth(p):`M0,${p[0][1]}L${W},${p[0][1]}`, id='w'+(++gid);
  const fx=X(focus)/W*100, fy=Y(vals[focus])/H*100;
  return `<div class="wave" style="height:${h}px"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
   ${area?`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.45"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs><path class="area" d="${d}L${W},${H}L0,${H}Z" fill="url(#${id})"/>`:''}
   <path class="ln" d="${d}" pathLength="1"/></svg>
   <span class="knob" style="left:${fx}%;top:${fy}%"></span>${tip?`<span class="tip badge solid" style="left:${fx}%;top:${fy}%">${esc(tip)}</span>`:''}</div>`;
}
function caps(items){ // [{v,label,tip,on}]
  const mx=Math.max(...items.map(x=>x.v),1), mn=Math.min(...items.map(x=>x.v));
  return `<div class="caps">${items.map((x,i)=>{const pct=mx===mn?70:28+(x.v-mn)/(mx-mn)*72;
    return `<div class="cap ${x.on?'on':''}" style="--i:${i}"><div class="track"><div class="fill" style="height:${pct}%"></div>${x.on&&x.tip?`<span class="tip badge">${esc(x.tip)}</span>`:''}</div><span class="lb">${esc(x.label)}</span></div>`}).join('')}</div>`;
}

const MSYN={db:'dumbbell',dumbbells:'dumbbell',bb:'barbell',flyes:'fly',flye:'fly',flys:'fly',flies:'fly',ohp:'overhead',pushdowns:'pushdown',pec:'chest',rdl:'romanian'};
const MSTOP=new Set(['the','a','with','on','of','and','to','for','grip','medium','version']);

const mtok=s=>String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&!MSTOP.has(w)).map(w=>MSYN[w]||w).map(w=>w.length>3&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w);
function lev1(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++d>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return d+(a.length-i)+(b.length-j)<=1}

const mkey=n=>String(n||'').toLowerCase().trim();

async function fetchT(url,ms,opt){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{return await fetch(url,{...(opt||{}),signal:c.signal})}finally{clearTimeout(t)}}
