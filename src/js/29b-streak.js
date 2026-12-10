/* ---------- Streak: the profile button opens into a fire pill now and then ---------- */
const STREAK_MILES=[3,7,14,21,30,50,75,100];
function streakPeek(n,ms,from){if(!n)return;clearTimeout(streakPeek.t);clearTimeout(streakPeek.t2);
  ui.streakShow={n:from!=null?from:n,until:Date.now()+ms};
  const paint=()=>document.querySelectorAll('.me-btn').forEach(b=>{b.classList.add('st-on');const x=b.querySelector('.me-st b');if(x)x.textContent=ui.streakShow.n});
  paint();
  if(from!=null&&from!==n)streakPeek.t2=setTimeout(()=>{if(!ui.streakShow)return;ui.streakShow.n=n;document.querySelectorAll('.me-st b').forEach(x=>{x.textContent=n;x.classList.remove('bump');void x.offsetWidth;x.classList.add('bump')});buzz(12)},900);
  streakPeek.t=setTimeout(()=>{ui.streakShow=null;document.querySelectorAll('.me-btn').forEach(b=>b.classList.remove('st-on'))},ms)}
Object.assign(act,{meTap(d){if(ui.streakShow&&Date.now()<ui.streakShow.until){const s=streaks();buzz(6);toast(`${s.cur} workout${s.cur===1?'':'s'} in a row · best ${s.best}`);return}act.nav({v:'profile'})}});
/* first open of the day */
setTimeout(()=>{const t=todayISO(),s=streaks();if(!s.cur||S.streakSeen===t||S.ob)return;S.streakSeen=t;save();streakPeek(s.cur,STREAK_MILES.includes(s.cur)?5000:3200)},1100);
