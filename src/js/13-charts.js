/* ---------- charts ---------- */
function lineChart(pts,{h=150,raw=null,label=''}={}){
  const W=320,H=h,P={l:8,r:14,t:18,b:12}, id='lc'+(++gid);
  if(!pts.length) return '';
  const ys=pts.map(p=>p.y).concat(raw||[]); let mn=Math.min(...ys),mx=Math.max(...ys);
  if(mx-mn<1e-9){mn-=1;mx+=1} const pad=(mx-mn)*.15; mn-=pad; mx+=pad;
  const n=pts.length, X=i=>n===1?W/2:P.l+i*(W-P.l-P.r)/(n-1), Y=v=>P.t+(1-(v-mn)/(mx-mn))*(H-P.t-P.b);
  const p=pts.map((q,i)=>[X(i),Y(q.y)]), d=n>1?smooth(p):'';
  const grid=[.25,.5,.75].map(f=>`<line class="grid" x1="0" x2="${W}" y1="${(P.t+f*(H-P.t-P.b)).toFixed(1)}" y2="${(P.t+f*(H-P.t-P.b)).toFixed(1)}"/>`).join('');
  return `<div class="lc"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--accent);stop-opacity:0"/></linearGradient></defs>${grid}
   ${raw?raw.map((v,i)=>`<circle class="raw" cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="2.5"/>`).join(''):''}
   ${n>1?`<path class="area" d="${d}L${X(n-1).toFixed(1)},${H}L${X(0).toFixed(1)},${H}Z" fill="url(#${id})"/><path class="ln" d="${d}" pathLength="1"/>`:''}
   ${pts.map((q,i)=>q.pr?`<circle class="pr" cx="${X(i).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="7"/>`:'').join('')}
   ${n<=30?pts.map((q,i)=>`<circle class="pt" cx="${X(i).toFixed(1)}" cy="${Y(q.y).toFixed(1)}" r="${i===n-1?4.5:2.8}"/>`).join(''):`<circle class="pt" cx="${X(n-1).toFixed(1)}" cy="${Y(pts[n-1].y).toFixed(1)}" r="4.5"/>`}
  </svg></div>`;
}
function spark(vals){
  if(vals.length<2) return `<svg class="spark" viewBox="0 0 64 26" aria-hidden="true"><line x1="2" x2="62" y1="13" y2="13" stroke="var(--surface-3)" stroke-width="2" stroke-dasharray="3 4"/></svg>`;
  let mn=Math.min(...vals),mx=Math.max(...vals); if(mx-mn<1e-9){mn-=1;mx+=1}
  const p=vals.map((v,i)=>[2+i*60/(vals.length-1),22-(v-mn)/(mx-mn)*18]);
  return `<svg class="spark" viewBox="0 0 64 26" aria-hidden="true"><path d="${smooth(p)}"/><circle cx="${p.at(-1)[0]}" cy="${p.at(-1)[1]}" r="2.6" fill="var(--accent)"/></svg>`;
}

