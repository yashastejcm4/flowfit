// Makes the stylesheet quick to match without changing what it does.
// A rule that ends in :is(.a,.b,.c) can't be looked up by class, so the browser tries it on every element of the page.
// This writes such a rule out as .a, .b, .c. An :is() counts as its strongest option, so weaker ones get extra :root to keep the same rank.
const split=(s,ch)=>{const o=[];let d=0,q='',b='';for(let i=0;i<s.length;i++){const c=s[i];if(q){b+=c;if(c==='\\')b+=s[++i]??'';else if(c===q)q='';continue}
  if(c==='"'||c==="'"){q=c;b+=c;continue}if(c==='('||c==='[')d++;if(c===')'||c===']')d--;if(!d&&c===ch){o.push(b);b=''}else b+=c}o.push(b);return o};
/* [ids, classes, tags] */
function rank(s){let a=0,b=0,c=0;for(let i=0;i<s.length;){const r=s.slice(i);let m;
  if(m=/^#[\w-]+/.exec(r))a++;else if(m=/^\.[\w-]+/.exec(r))b++;
  else if(r[0]==='['){let j=i+1;while(s[j]!==']'){if(s[j]==='"'){j++;while(s[j]!=='"')j++}j++}b++;i=j+1;continue}
  else if(m=/^::[\w-]+/.exec(r)){c++;i+=m[0].length;if(s[i]==='(')return null;continue}
  else if(m=/^:[\w-]+/.exec(r)){i+=m[0].length;if(s[i]==='('){let d=1,j=i+1;for(;d;j++){if(s[j]==='(')d++;if(s[j]===')')d--}const inner=s.slice(i+1,j-1);i=j;
      if(/^:(is|not|has)$/.test(m[0])){let best=[0,0,0];for(const x of split(inner,',')){const k=rank(x.trim());if(!k)return null;if(k[0]-best[0]||k[1]-best[1]||k[2]-best[2]){if(k[0]>best[0]||(k[0]===best[0]&&(k[1]>best[1]||(k[1]===best[1]&&k[2]>best[2]))))best=k}}a+=best[0];b+=best[1];c+=best[2]}
      else if(m[0]===':where'){}else if(/^:nth-(last-)?child$/.test(m[0])&&!/ of /.test(inner))b++;else return null}
    else b++;continue}
  else if(m=/^[a-zA-Z][\w-]*/.exec(r))c++;else{i++;continue}
  i+=m[0].length}return [a,b,c]}
function lastPart(s){let d=0,k=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='('||c==='[')d++;else if(c===')'||c===']')d--;else if(!d&&/[\s>+~]/.test(c))k=i+1}return k}
function open(sel){const k=lastPart(sel),tail=sel.slice(k),i=tail.indexOf(':is(');
  if(i<0||/^[a-zA-Z.#]/.test(tail)||!/^html\b/.test(sel))return [sel];
  let d=1,j=i+4;for(;d;j++){if(tail[j]==='(')d++;if(tail[j]===')')d--}
  const opts=split(tail.slice(i+4,j-1),',').map(x=>x.trim()),R=opts.map(rank);
  if(R.some(r=>!r)||opts.some(x=>x==='*'))return [sel];
  const top=[Math.max(...R.map(r=>r[0])),0,0];if(R.some(r=>r[0]!==top[0]||r[2]!==R[0][2]))return [sel];
  const most=Math.max(...R.map(r=>r[1])),before=tail.slice(0,i),after=tail.slice(j);
  if(after.includes(':is(')&&/^[^:]*$/.test(before)&&0)return [sel];
  return opts.map((x,n)=>{const kx=lastPart(x),mid=/^[a-zA-Z]/.test(x.slice(kx))&&before?null:x;if(mid===null||kx&&before)return null;
    return 'html'+':root'.repeat(most-R[n][1])+sel.slice(4,k)+(kx?null:'')+x+before+after})}
export function fastCss(css){let n=0;const out=css.replace(/\/\*[\s\S]*?\*\//g,'').replace(/([^{};]+)\{/g,(m,s)=>{const t=s.trim();if(t[0]==='@'||!t.includes(':is(')||!t.includes('html'))return m;
  const L=split(t,',').map(x=>x.trim()).flatMap(x=>{const o=open(x);if(o.some(y=>y===null||y.includes('null')))return [x];if(o.length>1)n+=o.length;return o});return s.match(/^\s*/)[0]+L.join(',')+'{'});fastCss.n=n;return out}
