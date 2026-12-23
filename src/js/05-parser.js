/* ---------- parser ---------- */
const MUSCLE_RULES=[
 ['Legs',/\b(squats?|leg (press|curl|extension)s?|lunges?|calf|calves|rdl|romanian|hip thrusts?|glutes?|hamstrings?|quads?|step.?ups?|hack)\b/i],
 ['Core',/\b(crunch(es)?|planks?|abs?|core|sit.?ups?|leg raises?|russian twists?|wood ?chops?|hollow)\b/i],
 ['Triceps',/\b(triceps?|push.?downs?|skull ?crushers?|close.?grip|dips?|overhead extensions?|kickbacks?|jm press)\b/i],
 ['Biceps',/\b(curls?|biceps?|hammer|preacher)\b/i],
 ['Shoulders',/\b(shoulders?|overhead press|ohp|military|laterals?|delts?|face pulls?|arnold|upright rows?|shrugs?)\b/i],
 ['Back',/\b(rows?|pull.?downs?|pull.?ups?|chin.?ups?|lats?|deadlifts?|back extensions?|pullovers?)\b/i],
 ['Chest',/\b(bench|chest|fl(y|ies|yes)|pecs?|push.?ups?|incline|decline|crossovers?)\b/i]];
const guessMuscle=n=>{for(const [m,re] of MUSCLE_RULES) if(re.test(n)) return m;return 'Other'};
/* a hold: "plank 30 sec", "3 x 45s wall sit" */
function parseHold(line){if(!isTime(line))return null;const m=line.match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(s|secs?|seconds|m|mins?|minutes?)\b/i),x=line.match(/(\d+)\s*(?:sets?\b|[x×*])/i);
  const k=m&&/^m/i.test(m[3])?60:1,lo=m?+m[1]*k:30,hi=m&&m[2]?+m[2]*k:null,name=line.replace(/\d+(?:\s*(?:-|–|to)\s*\d+)?\s*(?:s|secs?|seconds|m|mins?|minutes?)\b/gi,' ').replace(/\d+\s*(?:sets?\b|[x×*])(?:\s*of)?/gi,' ').replace(/[|:(),–—]+/g,' ').replace(/\s+-\s+|\s+/g,' ').replace(/\b(for|hold for)\b\s*$/i,'').trim().slice(0,60);
  return name?{name:tidyName(name),muscle:guessMuscle(name),sets:clamp(x?+x[1]:3,1,10),reps:clamp(lo,5,900),repsHi:hi&&hi>lo?hi:null,rest:60,guess:!m||!x}:null}
const tidyName=n=>/[A-Z]/.test(n)?n:n.replace(/\b[a-z]/g,c=>c.toUpperCase());
function parseExLine(line){
  let sets,reps,repsHi=null,idx,guess=false;/* "4 x 8,8,6": lowest to highest */
  line=line.replace(/(\d+)\s*[x×*]\s*(?:max|to failure|failure|amrap)\b/i,'$1 sets').replace(/(\d+)\s*reps?\s*[x×*]\s*(\d+)\s*sets?/i,'$2 sets $1 reps');
  line=line.replace(/([x×*]\s*)(\d{1,2}(?:\s*[,\/]\s*\d{1,2})+)(?!\d)/i,(m,a,l)=>{const n=l.split(/[,\/]/).map(Number),lo=Math.min(...n),hi=Math.max(...n);return a+(lo===hi?lo:`${lo}-${hi}`)});const hold=parseHold(line);if(hold)return hold;
  const m=line.match(/(\d+)\s*(?:sets?\s*)?[x×*]\s*(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/i);
  if(m){sets=+m[1];reps=+m[2];repsHi=m[3]?+m[3]:null;idx=m.index}
  else{
    const ms=line.match(/(\d+)\s*sets?\b/i);
    const mr=line.match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(?:reps?|repetitions)\b/i)||line.match(/sets?\s+of\s+(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/i);
    /* "3 sets 12", or only one of the two: the other gets a normal value and is marked as a guess */
    const m2=!mr&&ms&&line.slice(ms.index+ms[0].length).match(/^\D{0,6}(\d+)(?:\s*(?:-|–|to)\s*(\d+))?(?!\s*(?:s|sec|min|kg|lb))/i);
    if(ms&&(mr||m2)){const q=mr||m2;sets=+ms[1];reps=+q[1];repsHi=q[2]?+q[2]:null;idx=mr?Math.min(ms.index,mr.index):ms.index}
    else if(ms||mr){guess=true;sets=ms?+ms[1]:3;reps=mr?+mr[1]:10;repsHi=mr&&mr[2]?+mr[2]:null;idx=(ms||mr).index}
    else return null;
  }
  let rest=null;
  let rm=line.match(/rest\D{0,3}(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds|m|min|mins|minutes)?\b/i)||line.match(/(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds|min|mins|minutes)\b/i);
  if(rm){let v=parseFloat(rm[1]);const u=(rm[2]||(v<=5?'m':'s')).toLowerCase();if(u.startsWith('m'))v*=60;rest=Math.round(v);if(rest<10||rest>600)rest=null}
  const sep=line.search(/\s*[|:–—]\s*|\s+-\s+|\s*\(/);
  let name=(sep>0&&sep<=idx)?line.slice(0,sep):line.slice(0,idx);
  name=name.replace(/[\s\-–—|:,(]+$/,'').trim().slice(0,60);
  if(!name){const t=line.replace(/^\s*\d+\s*(?:sets?\s*)?(?:[x×*]|of)?\s*\d+(?:\s*(?:-|–|to)\s*\d+)?\s*(?:reps?)?(?:\s*of)?\s*/i,'').replace(/^[\s\-–—|:,]+/,'').trim();if(t!==line&&/[a-z]{3}/i.test(t))name=t.slice(0,60)}
  if(!name||!/[a-z]/i.test(name)) return null;
  name=tidyName(name);
  return {guess,name,muscle:guessMuscle(name),sets:clamp(sets,1,10),reps:clamp(reps,1,100),repsHi:repsHi&&repsHi>reps?Math.min(repsHi,100):null,rest:rest||S.settings.rest};
}
/* a line on its own that names a day: "Push", "leg day", "Chest and triceps:", "Upper body A" */
const DAY_WORD=/^(?:(?:push|pull|legs?|upper|lower|full|body|chest|back|shoulders?|arms?|biceps?|triceps?|abs|core|glutes?|quads?|hamstrings?|cardio|workout|session|day|split|heavy|light|and|a|b|c|\d)[\s&+,/\-]*)+$/i;
/* a line that is an exercise even without numbers */
const isExName=l=>l.length>3&&l.length<46&&!/[.!?]$/.test(l)&&(guessMuscle(l)!=='Other'||!!(LIB&&searchLib(l,{limit:1,min:.8}).res[0]));
function parsePlan(text){
  const days=[],left=[];let cur=null;
  const hdr=/^((?:week\s*\d+\s*[,\-–—:]?\s*)?day\s*\d+|d\d+|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b\s*[:\-–—.|)]*\s*(.*)$/i;
  for(const raw of text.split(/\r?\n/)){
    let line=raw.replace(/\*\*|__|`/g,'').replace(/\t/g,' ').trim(); if(!line) continue;
    const md=/^#{1,6}\s/.test(line);
    line=line.replace(/^#{1,6}\s*/,'').replace(/^(?:[-•+*>]|\d+[.)])\s+/,'').trim(); if(!line) continue;
    const h=line.match(hdr), ex=parseExLine(line);
    if(h&&!ex){const nm=(h[2]||'').replace(/^[(\[]|[)\]]$/g,'').trim();cur={name:nm||h[1].replace(/^./,c=>c.toUpperCase()),exercises:[]};days.push(cur);continue}
    if(ex){if(!cur){cur={name:`Day ${days.length+1}`,exercises:[]};days.push(cur)}cur.exercises.push(ex);continue}
    const bare=line.replace(/[:\-–]+$/,'').trim();
    if(md||(/:$/.test(line)&&line.length<40)||DAY_WORD.test(bare)){cur={name:tidyName(bare),exercises:[]};days.push(cur);continue}
    if(/^(rest|off)( day)?$/i.test(bare)||/^(warm|cool|stretch|note|week|rest )/i.test(bare))continue;
    if(isExName(bare)){if(!cur){cur={name:`Day ${days.length+1}`,exercises:[]};days.push(cur)}cur.exercises.push({name:tidyName(bare),muscle:guessMuscle(bare),sets:3,reps:10,repsHi:null,rest:S.settings.rest,guess:true});continue}
    left.push(raw.trim());
  }
  const out=days.filter(d=>d.exercises.length);out.left=left;return out;
}
const EXAMPLE=`Day 1 - Push
Bench Press | 4 sets | 8 reps
Incline Dumbbell Press | 3 sets | 10 reps
Shoulder Press | 3 sets | 10 reps

Day 2 - Pull
Lat Pulldown | 4 sets | 10 reps
Barbell Row | 4 sets | 8 reps
Hammer Curl | 3 sets | 12 reps`;

