/* ===== Medals in the calendars =====
   A day you earned a streak, showing-up or secret medal shows that medal where its date was (Home, Food and both month calendars).
   The date is there first and turns over to the medal; a picked day turns it once more, to black and white. Only the inside of the
   circle moves: the day's name, the circle and its line stay as they are. Only really earned medals, also in Flowfit Dev. */
const CM_F=['secret','show','streak'];   /* two on one day: the last of these wins, and the bigger one of a kind */
let cmKey='',cmMap={};
function cmAll(){const n=S.sessions.length,k=[n,n?S.sessions[n-1].id:'',S.sessions.reduce((a,s)=>a+s.exercises.length+(s.end||0)%997,0),S.profile.freq,todayISO()].join('|');if(k===cmKey)return cmMap;
  cmKey=k;cmMap={};const got=medalScan().got;for(const f of CM_F)for(const m of MEDALS)if(m.f===f&&got[m.id]&&got[m.id].d)cmMap[got[m.id].d]=m.id;return cmMap}
const calMed=d=>cmAll()[d]||'';
const cmSay=d=>{const m=calMed(d);return m?`, ${esc(MD_BY[m].t)} medal`:''};
const cmDay=(d,n,i)=>{const m=calMed(d);return m?`<span class="cm" style="--i:${i}"><span class="cm-a"><span class="cm-n">${n}</span><img class="cm-g" src="${mdPic(m)}" alt="" width="36" height="36" decoding="async" draggable="false"></span><img class="cm-m" src="${mdPic(m)}" alt="" width="36" height="36" decoding="async" draggable="false"></span>`:n};
