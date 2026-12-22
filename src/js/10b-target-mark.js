/* ---------- Target mark: a thin arrow (up, same, down) or a plus for a new exercise; a small star beside it means the AI set it.
   A new target draws its arrow once, in the direction it points. ---------- */
const TGM={up:'M12 19V5M6.200 10.800 12 5l5.800 5.800',down:'M12 5v14M6.200 13.200 12 19l5.800-5.800',hold:'M5 12h14M13.200 6.200 19 12l-5.800 5.800',new:'M12 5v14M5 12h14'};
const TGM_FROM={up:'0 5px',down:'0 -5px',hold:'-5px 0',new:'0 0'};
const tgmSeen=new Set();
/* dir: up | hold | down | new;  ai: show the small star;  key: plays once per new target */
function tgMark(dir,ai,key,z=22){dir=TGM[dir]?dir:'hold';
  return `<span class="tgm${ai?' ai':''}" style="--z:${z}px"${tgmSeen.has(key)?'':` data-play="${esc(key)}" data-dir="${dir}"`} aria-hidden="true"><svg viewBox="0 0 24 24"><path class="tgm-p" pathLength="1" d="${TGM[dir]}"/></svg>${ai?'<svg class="tgm-m" viewBox="0 0 10 10"><path d="M5 0 6.200 3.800 10 5 6.200 6.200 5 10 3.800 6.200 0 5 3.800 3.800Z"/></svg>':''}</span>`}
function tgmRun(){document.querySelectorAll('.tgm[data-play]').forEach(m=>{const key=m.dataset.play,dir=m.dataset.dir;m.removeAttribute('data-play');if(tgmSeen.has(key)||!MO.on())return;tgmSeen.add(key);
  const p=m.querySelector('.tgm-p'),o={duration:460,delay:120,easing:MO.ease,fill:'backwards'};
  p.animate([{strokeDasharray:'0 1',opacity:0},{strokeDasharray:'1 1',opacity:1}],o);p.animate([{translate:TGM_FROM[dir]},{translate:'0 0'}],o)})}
/* which way an AI target goes, compared with last time */
function tgDir(e){const tg=e.tg;if(!tg)return 'hold';if(tg.kind==='hold')return tgReps(e)>0?'up':'hold';if(tg.kind==='up'||tg.kind==='down'||tg.kind==='new')return tg.kind;
  const lp=lastPerf(e.name,todayISO());if(!lp)return 'new';const d=tg.w-lp.w;return d>0.01?'up':d<-0.01?'down':tgReps(e)>0?'up':'hold'}
