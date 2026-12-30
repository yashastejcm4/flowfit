/* ---------- state ---------- */
const KEY='ironsplit.v1';
const mkEx=(name,muscle,sets,reps,rest=75,repsHi=null)=>({id:uid(),name,muscle,sets,reps,repsHi,rest});
function defaultState(){
  const d3={id:uid(),name:'Shoulders & Chest',exercises:[mkEx('Seated Shoulder Press Machine','Shoulders',3,10),mkEx('Lateral Raise','Shoulders',3,12,60),mkEx('Incline Dumbbell Press','Chest',2,10,90),mkEx('Cable Crunch','Core',2,15,60)]};
  return {v:1,
    profile:{name:'',height:180,freq:3,weights:[{date:todayISO(),kg:75}]},
    settings:{theme:'dark',unit:'kg',rest:75},
    plan:[
      {id:uid(),name:'Back & Biceps Day',exercises:[mkEx('Seated Cable Row','Back',3,10),mkEx('Lat Pulldown','Back',3,10),mkEx('EZ Bar Curl','Biceps',3,12),mkEx('Dumbbell Curl','Biceps',3,12)]},
      {id:uid(),name:'Leg Day',exercises:[mkEx('Leg Press','Legs',4,10,90),mkEx('Romanian Deadlift','Legs',3,10,90),mkEx('Leg Curl','Legs',3,12),mkEx('Standing Calf Raise','Legs',3,15,60)]},
      d3],
    sessions:[], active:null, override:{date:todayISO(),dayId:d3.id}};
}
let S=null;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
/* preview only: page.html#setup shows the first-run setup with empty data and saves nothing */
/* true: nothing is saved or sent. The web preview of the setup, and every test in Flowfit Dev (29q-dev.js) */
/* switches from the Developer page, off again when the app restarts */
const DT={off:0,rest5:0,slow:0,fail:0,fps:0,fill:0,streak:null,upd:null};
let TRIAL=(location.hash==='#setup'||location.hash==='#signin')&&!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
if(!S||S.v!==1||TRIAL){S=defaultState();S.plan=[];S.override=null;S.profile.name='';S.ob={step:'about'};window.__fresh=true}
/* older versions wrote an age of 26 and "60 min" for everybody without asking. Take both out unless you really chose them */
if(!S.fixDefaults){S.fixDefaults=1;const p=S.profile,t=p.train;if(p.age===26&&!p.ageSet)p.age=null;if(t&&t.mins===60&&!t.effort)delete t.mins}
/* Saving writes the whole app data to the phone (it grows to a few MB). Doing that on every tap made taps feel slow,
   so saves are batched: written ~0.4 s after the last change, when the phone is idle, and straight away when the app goes to the background. */
let saveT=0;
function saveNow(){if(TRIAL)return;clearTimeout(saveT);saveT=0;try{trimLogs();const t=JSON.stringify(S);if(t===saveNow.t)return;localStorage.setItem(KEY,t);saveNow.t=t}catch(e){}try{window.__onSave&&window.__onSave()}catch(e){}}
const save=()=>{if(!saveT)saveT=setTimeout(()=>{saveT=0;(window.requestIdleCallback||(f=>f()))(saveNow,{timeout:1200})},400);try{if(typeof syncSoon==='function')syncSoon(S.active&&S.active.started?15000:4000)}catch(e){}};
addEventListener('pagehide',()=>saveNow());addEventListener('beforeunload',()=>saveNow());
/* logs that are already in the Google Sheet don't need to stay on the phone in full */
function trimLogs(){try{const y=S.sync;if(!y||!y.last)return;
  if(Array.isArray(S.events)&&S.events.length>800){const keep=S.events.filter(x=>x.at>(y.e||0));const old=S.events.filter(x=>x.at<=(y.e||0)).slice(-600);S.events=old.concat(keep)}
  if(Array.isArray(S.coachLog)&&S.coachLog.length>80){S.coachLog=S.coachLog.filter((x,i,a)=>x.at>(y.c||0)||i>=a.length-80)}
  if(Array.isArray(S.coachLog))S.coachLog.forEach(x=>{if(x.at<=(y.c||0)&&x.ask&&x.ask.length>600&&x.kind!=='chat')x.ask=x.ask.slice(0,600)+'…'});
  if(Array.isArray(S.reelLog)&&S.reelLog.length>200){S.reelLog=S.reelLog.filter((x,i,a)=>x.at>(y.r||0)||i>=a.length-200)}}catch(e){}}

const VIEWS=['library','workout','plan','food','progress','profile'];
const ui={view:VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'workout',sel:todayISO(),dockOpen:false,curSet:{},planDay:0,progEx:null,query:'',finish:null,restEnd:0,restTotal:0,imp:'menu',importText:'',parsed:null,impErr:'',sheet:null,calMonth:null,confirm:null,editEx:null,resetArm:false,today:todayISO(),ptab:'strength',range:'3m',busy:{},cerr:{},showKey:false,keyStatus:null,chatCtl:null};

