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
function parseExLine(line){
  let sets,reps,repsHi=null,idx;
  const m=line.match(/(\d+)\s*(?:sets?\s*)?[x×*]\s*(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/i);
  if(m){sets=+m[1];reps=+m[2];repsHi=m[3]?+m[3]:null;idx=m.index}
  else{
    const ms=line.match(/(\d+)\s*sets?\b/i);
    const mr=line.match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(?:reps?|repetitions)\b/i)||line.match(/sets?\s+of\s+(\d+)(?:\s*(?:-|–|to)\s*(\d+))?/i);
    if(!ms||!mr) return null;
    sets=+ms[1];reps=+mr[1];repsHi=mr[2]?+mr[2]:null;idx=Math.min(ms.index,mr.index);
  }
  let rest=null;
  let rm=line.match(/rest\D{0,3}(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds|m|min|mins|minutes)?\b/i)||line.match(/(\d+(?:\.\d+)?)\s*(s|sec|secs|seconds|min|mins|minutes)\b/i);
  if(rm){let v=parseFloat(rm[1]);const u=(rm[2]||(v<=5?'m':'s')).toLowerCase();if(u.startsWith('m'))v*=60;rest=Math.round(v);if(rest<10||rest>600)rest=null}
  const sep=line.search(/\s*[|:–—]\s*|\s+-\s+|\s*\(/);
  let name=(sep>0&&sep<=idx)?line.slice(0,sep):line.slice(0,idx);
  name=name.replace(/[\s\-–—|:,(]+$/,'').trim().slice(0,60);
  if(!name||!/[a-z]/i.test(name)) return null;
  return {name,muscle:guessMuscle(name),sets:clamp(sets,1,10),reps:clamp(reps,1,100),repsHi:repsHi&&repsHi>reps?Math.min(repsHi,100):null,rest:rest||S.settings.rest};
}
function parsePlan(text){
  const days=[];let cur=null;
  const hdr=/^((?:week\s*\d+\s*[,\-–—:]?\s*)?day\s*\d+|d\d+|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b\s*[:\-–—.|)]*\s*(.*)$/i;
  for(const raw of text.split(/\r?\n/)){
    let line=raw.replace(/\*\*|__|`/g,'').replace(/\t/g,' ').trim(); if(!line) continue;
    const md=/^#{1,6}\s/.test(line);
    line=line.replace(/^#{1,6}\s*/,'').replace(/^(?:[-•+*>]|\d+[.)])\s+/,'').trim(); if(!line) continue;
    const h=line.match(hdr), ex=parseExLine(line);
    if(h&&!ex){const nm=(h[2]||'').replace(/^[(\[]|[)\]]$/g,'').trim();cur={name:nm||h[1].replace(/^./,c=>c.toUpperCase()),exercises:[]};days.push(cur);continue}
    if(ex){if(!cur){cur={name:`Day ${days.length+1}`,exercises:[]};days.push(cur)}cur.exercises.push(ex);continue}
    if(md||(/:$/.test(line)&&line.length<40)){cur={name:line.replace(/:$/,'').trim(),exercises:[]};days.push(cur)}
  }
  return days.filter(d=>d.exercises.length);
}
const EXAMPLE=`Day 1 - Push
Bench Press | 4 sets | 8 reps
Incline Dumbbell Press | 3 sets | 10 reps
Shoulder Press | 3 sets | 10 reps

Day 2 - Pull
Lat Pulldown | 4 sets | 10 reps
Barbell Row | 4 sets | 8 reps
Hammer Curl | 3 sets | 12 reps`;

