/* ---------- what kind of exercise it is, and a safe first weight ---------- */
/* held for time (seconds), done with your own body weight (no number), or loaded */
const TIME_RX=/\bplanks?\b|\bwall ?sit|dead ?hang|\bhollow (body )?hold|\bl-?sit|isometric|static hold|\bbar hang/i;
const LOADED_RX=/cable|machine|weighted|dumbbell|\bdb\b|barbell|smith|band|kettlebell|ez.?bar|plate|assisted/i;
const BODY_RX=/push-?\s?ups?\b|pull-?\s?ups?\b|chin-?\s?ups?\b|\bdips?\b|\bplanks?\b|crunch|sit-?\s?ups?\b|leg raise|knee raise|superman|glute bridge|burpee|mountain climber|bodyweight|body weight|inverted row|wall ?sit|hollow|russian twist|bicycle|flutter|dead ?bug|bird ?dog|air squat|step-?\s?ups?\b/i;
const isTime=n=>TIME_RX.test(n||'')&&!/push-?\s?up|row|walk/i.test(n||'');
const nameBody=n=>BODY_RX.test(n||'')&&!LOADED_RX.test(n||'');
/* one set in words: "60 kg × 8", "12 reps", "30 s" */
const secTxt=s=>s>=90&&s%30===0?`${s/60} min`:`${s} s`;
const setTxt=(name,w,r)=>isTime(name)?(w>0?`${fmtW(w)} ${U()} × ${secTxt(r)}`:secTxt(r)):w>0?`${fmtW(w)} ${U()} × ${r}`:isBody(name)?`${r} rep${r===1?'':'s'}`:`${fmtW(w)} ${U()} × ${r}`;
/* the weight lifted per hand: dumbbell moves that use one in each hand */
const eqWord=n=>{const r=typeof pickRec==='function'&&pickRec(n),q=r&&r.eqc;return q&&['dumbbell','cable','machine'].includes(q)&&!LOADED_RX.test(n)&&!/lateral raise|hammer/i.test(n)?q[0].toUpperCase()+q.slice(1)+' '+n:n};
const perHand=n=>DB_RX.test(n=eqWord(n||''))&&!/cable|machine|goblet|overhead dumbbell tricep|dumbbell overhead tricep|pullover|smith|one.?arm|single.?arm|concentration/i.test(n||'');
/* First time on an exercise: a light start, worked out from body weight and how long you've trained.
   [pattern, share of body weight for about 10 easy reps when new, lowest sensible load in kg]. Deliberately on the light side:
   tapping "Easy" moves the next set up, and that is safer than starting too heavy. Dumbbell values are for one dumbbell. */
const START=[
 [/goblet/i,.14,6],[/(dumbbell|db).*(squat|lunge|split|step)|(squat|lunge|split|step).*(dumbbell|db)\b/i,.08,2.5],[/(dumbbell|db).*(romanian|rdl|deadlift)/i,.12,5],[/(dumbbell|db).*calf/i,.12,5],
 [/(dumbbell|db).*(fly|flye)/i,.05,2.5],[/(dumbbell|db).*(reverse|rear)|rear delt.*(dumbbell|db)/i,.04,2],[/(dumbbell|db).*lateral|lateral raise|side raise|front raise/i,.04,2],
 [/overhead.*tricep|tricep.*overhead/i,.09,5],[/kickback/i,.04,2],[/(dumbbell|db).*(shoulder|overhead|arnold)|arnold/i,.08,4],[/(dumbbell|db).*(press)|(press).*(dumbbell|db)/i,.1,5],[/(dumbbell|db).*row|one.?arm.*row/i,.13,5],[/(dumbbell|db).*shrug/i,.16,7.5],[/pullover/i,.12,5],
 [/(dumbbell|db|hammer|concentration|incline).*curl/i,.07,2.5],
 [/leg press/i,.55,20],[/hack squat/i,.3,10],[/leg extension/i,.27,10],[/(leg|hamstring).*curl/i,.23,10],[/calf/i,.35,10],[/(adductor|abductor|hip ab|hip ad)/i,.3,10],[/glute kick|kick ?back machine/i,.12,5],[/hip thrust/i,.4,20],
 [/smith.*squat/i,.3,10],[/smith.*(bench|press)/i,.25,5],
 [/pulldown|pull-down/i,.35,10],[/(cable|machine|seated|chest.supported|t-?bar).*row|low row/i,.32,10],[/assisted/i,.3,10],[/face pull/i,.14,5],[/straight.?arm/i,.16,5],
 [/(pec deck|chest fly|machine fly)/i,.2,5],[/reverse pec|rear delt.*(machine|fly)/i,.13,5],[/cable.*(crossover|fly)/i,.08,2.5],[/cable.*(lateral|side)/i,.03,1.25],
 [/shoulder press.*machine|machine.*shoulder/i,.17,5],[/(machine|chest).*(press)/i,.27,10],[/(push.?down|cable.*tricep|tricep.*cable|tricep.*machine)/i,.16,5],[/cable.*curl|machine.*curl|curl.*machine/i,.15,5],[/cable.*crunch|ab.*machine|crunch.*machine/i,.23,10],
 [/deadlift/i,.45,30],[/romanian|rdl|good morning/i,.3,20],[/(squat|front squat)/i,.3,20],[/bench|floor press/i,.3,20],[/overhead press|ohp|military|barbell.*shoulder/i,.22,20],[/(barbell|pendlay|bent).*row/i,.3,20],[/(ez|barbell|preacher|bicep).*curl/i,.13,7.5],[/skull|french press|close.?grip/i,.15,7.5],[/shrug/i,.4,20],[/lunge|split squat|step/i,.1,5],
 [/kettlebell/i,.12,6]];
const START_EXP={new:1,mid:1.45,adv:1.85};
const startWt=new Map();
function startKg(name){
  if(!name||nameBody(name)||isTime(name)||isBody(name))return 0;
  const k=mkey(name)+U()+((S.profile.train||{}).exp||'')+(curWeight()||''),c=startWt.get(k+(LIB?1:0));if(c!=null)return c;
  const nm=eqWord(name),m=START.find(([re])=>re.test(nm));let kg=0;
  if(m){const bw=clamp(curWeight()||65,45,105),x=START_EXP[(S.profile.train||{}).exp]||1;kg=Math.max(m[2],bw*m[1]*x);const st=stepFor(name),v=Math.max(1,Math.floor(toDisp(kg)/st+.2))*st;kg=fromDisp(r1(m[2]===20&&U()==='kg'?Math.max(20,v):v))}
  startWt.set(k+(LIB?1:0),kg);return kg}
