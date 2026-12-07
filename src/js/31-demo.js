/* ---------- demo ---------- */
function loadDemo(){
  if(!S.plan.some(hasEx)){toast('Add exercises to your plan first');return false}
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const t=todayISO(), base={}, startW=e=>{const n=e.name.toLowerCase();if(/raise|fly|kickback/.test(n))return 7.5;if(/curl/.test(n)&&!/leg/.test(n))return /ez|barbell/.test(n)?20:10;
    return {Chest:40,Back:45,Shoulders:30,Biceps:12,Triceps:20,Legs:/press/.test(n)?100:50,Core:20,Other:20}[e.muscle]||20};
  let di=0;
  for(let k=42;k>=1;k--){const d=addDays(t,-k),wd=(parseISO(d).getDay()+6)%7;if(![0,2,4].includes(wd)||S.sessions.some(s=>s.date===d))continue;
    const days=S.plan.filter(hasEx), day=days[di%days.length], round=Math.floor(di/days.length);di++;
    const exs=day.exercises.map(e=>{const key=e.name.toLowerCase();if(base[key]==null)base[key]=startW(e);
      const w=base[key]+Math.floor(round/2)*(base[key]>=30?2.5:1.25);
      return {name:e.name,muscle:e.muscle,sets:Array.from({length:e.sets},(_,j)=>({w,r:Math.max(1,e.reps-(j===e.sets-1&&rnd()<.45?1:0)-(j===e.sets-1&&rnd()<.15?1:0))}))}});
    const st=parseISO(d);st.setHours(18,30+Math.floor(rnd()*30));
    S.sessions.push({id:uid(),date:d,dayId:day.id,dayName:day.name,start:+st,end:+st+(42+rnd()*18)*60000,exercises:exs,demo:true});
  }
  for(let k=42;k>=1;k-=4) if(!S.profile.weights.some(w=>w.date===addDays(t,-k))) S.profile.weights.push({date:addDays(t,-k),kg:Math.round((76.6-(42-k)*.035+(rnd()-.5)*.6)*10)/10,demo:true});
  if(S.active&&!S.active.started&&!(S.override&&S.override.date===t))S.active=null;
  refreshDraft();return true;
}

