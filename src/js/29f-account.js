/* ================= account: sign in, online backup, workout rows, Plus =================
   DEV (true = Flowfit Dev, false = the public Flowfit) and API_URL (the Cloudflare address) are put in by scripts/build.mjs.
   No AI key is ever in the app: the server holds it, checks the plan and counts the limits. */
const ACK='flowfit.account', HASACC=!!API_URL||TRIAL;
let ACC=(()=>{if(TRIAL)return {};try{return JSON.parse(localStorage.getItem(ACK))||{}}catch(e){return {}}})();
const accSave=()=>{if(TRIAL)return;try{localStorage.setItem(ACK,JSON.stringify(ACC))}catch(e){}try{window.__onAcc&&window.__onAcc(JSON.stringify(ACC))}catch(e){}};
const accOn=()=>!!ACC.token;
/* only Plus is saved online. On Free everything stays on the phone */
const saveOn=()=>accOn()&&!!ACC.save;
/* AI works only when the server says so for this account */
const aiOn=()=>accOn()&&!!ACC.ai;
const myPhone=()=>{let d='';try{d=localStorage.getItem('flowfit.phone')||''}catch(e){}if(!d){d=[...crypto.getRandomValues(new Uint8Array(10))].map(x=>x.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('flowfit.phone',d)}catch(e){}}return d};
/* the password itself never leaves the phone: only this slow hash of it does */
async function pwHash(pw,email){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFKC')),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:210000,salt:new TextEncoder().encode('flowfit1:'+email.trim().toLowerCase())},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
class AccErr extends Error{constructor(code,msg,x){super(msg);this.code=code;Object.assign(this,x||{})}}
async function api(path,{method,body,raw,headers,ms=20000,signal,res:want}={}){
  if(TRIAL)return trialApi(path,body);
  if(!API_URL)throw new AccErr('off','Accounts aren’t set up in this copy.');
  if(!online())throw new AccErr('offline','You’re offline. Connect to the internet and try again.');
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort('timeout'),ms);if(signal){if(signal.aborted)ctl.abort('cancel');else signal.addEventListener('abort',()=>ctl.abort('cancel'))}
  let r;try{r=await fetch(API_URL+path,{method:method||(body||raw?'POST':'GET'),headers:{...(ACC.token?{Authorization:'Bearer '+ACC.token}:{}),...(raw?{'Content-Type':'application/octet-stream'}:body?{'Content-Type':'application/json'}:{}),...(headers||{})},body:raw||(body?JSON.stringify(body):undefined),signal:ctl.signal})}
  catch(e){clearTimeout(to);if(ctl.signal.reason==='cancel')throw new AccErr('cancel','Stopped.');throw ctl.signal.aborted?new AccErr('timeout','That took too long. Try again.'):new AccErr('network','Couldn’t reach Flowfit. Check your connection.')}
  if(r.ok&&want){if(!signal&&want!=='stream')clearTimeout(to);return {res:r,done:()=>clearTimeout(to)}}
  let j={};try{j=await r.json()}catch(e){}clearTimeout(to);
  if(r.ok&&j.ok!==false)return j;
  const e=new AccErr(j.code||'server',j.error||'Something went wrong. Try again in a minute.',{status:r.status,rev:j.rev,at:j.at});
  if(accOn()&&(e.code==='signin'||e.code==='blocked'&&path!=='/login'))signedOut(e.message);
  throw e}
function accTake(me){if(!me)return;Object.assign(ACC,{email:me.email,name:me.name,plan:me.plan,wish:me.wish,admin:!!me.admin,save:!!me.save,local:false,ai:!!me.ai,limits:me.limits,used:me.used,seen:Date.now()});S.profile.email=me.email;accSave()}
let meBusy=false;
async function accFresh(force){if(!accOn()||TRIAL||meBusy||!online()||!force&&Date.now()-(ACC.seen||0)<6e5)return;meBusy=true;const was=ACC.plan,sv=saveOn();
  try{const j=await api('/me');accTake(j.me);if(was!==ACC.plan&&ACC.plan==='plus')toast(ACC.ai?'Plus is on. AI and online saving are ready':'Plus is on. Your data is saved online now');if(!sv&&saveOn()){bkSoon(1500);syncSoon(3000)}render();if(ui.sheet==='account')renderSheet()}catch(e){}finally{meBusy=false}}
/* the server no longer knows this sign-in */
function signedOut(msg){ACC={email:ACC.email,local:!ACC.save,rev:ACC.rev,h:ACC.h};accSave();if(ui.sheet)closeSheet();ui.obErr=msg||'';if(!DEV)askSignIn();else toast(msg||'You’re signed out');render()}
function askSignIn(){S.ob={step:'about',mode:'in',only:true,name:S.profile.name,email:ACC.email||S.profile.email||''};save()}

/* ---- online backup: the newest copy of everything, compressed ---- */
const canZip=()=>typeof CompressionStream==='function';
async function zip(t){return new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())}
async function unzip(b){return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
let bkT=0,bkBusy=false,bkLast=0,bkN=-1;
/* a finished workout is saved at once; small changes wait a little */
function bkSoon(ms){if(!saveOn()||TRIAL||S.ob)return;const n=S.sessions.length;if(bkN>=0&&n!==bkN)ms=2500;bkN=n;if(bkT&&!ms)return;clearTimeout(bkT);bkT=setTimeout(()=>{bkT=0;bkNow()},ms||Math.max(30000,120000-(Date.now()-bkLast)))}
async function bkNow(o={}){if(!saveOn()||TRIAL||S.ob||ACC.newer&&!o.force||!canZip())return false;if(bkBusy)return false;if(!online())return false;
  const t=JSON.stringify(S),h=hsh(t);if(h===ACC.h&&!o.force)return true;bkBusy=true;bkLast=Date.now();
  try{const j=await api('/backup',{method:'PUT',raw:await zip(t),headers:{'X-Rev':String(ACC.rev||0),...(o.force?{'X-Force':'1'}:{})},ms:60000});Object.assign(ACC,{rev:j.rev,saved:j.at,h,bkErr:'',newer:null});accSave();return true}
  catch(e){if(e.code==='newer'){ACC.newer={rev:e.rev,at:e.at};accSave();if(!ui.sheet&&!(S.active&&S.active.started))openSheet('newer')}else if(e.code==='plan'){ACC.save=false;accSave()}else if(accOn()){ACC.bkErr=e.message;accSave()}return false}
  finally{bkBusy=false;if(ui.sheet==='account')renderSheet()}}
async function bkGet(){const {res,done}=await api('/backup',{res:true,ms:60000});try{const o=JSON.parse(await unzip(await res.arrayBuffer()));if(!o||o.v!==1||!Array.isArray(o.sessions)||!Array.isArray(o.plan))throw new AccErr('bad','The online copy couldn’t be read.');return {o,rev:+res.headers.get('x-rev')||0,at:+res.headers.get('x-at')||0}}finally{done()}}
async function bkRestore(){const b=await bkGet();S=b.o;S.ob=null;S.setupDone=true;Object.assign(ACC,{rev:b.rev,saved:b.at,h:hsh(JSON.stringify(S)),newer:null});accSave();Object.assign(ui,{curSet:{},restEnd:0,finish:null,dockOpen:false,planDay:0,sel:todayISO()});lastView=null;saveNow()}

/* ---- rows: every workout, set and target, so the coach can be improved ---- */
let syncTimer=null;
function syncSoon(ms=4000){bkSoon();if(!saveOn()||TRIAL||S.ob)return;clearTimeout(syncTimer);syncTimer=setTimeout(rowsSend,ms)}
async function rowsSend(){if(!saveOn()||TRIAL||S.ob||ui.syncing||!online())return;
  const {out,mark,n}=pendingRows(false);if(!n)return;ui.syncing=true;
  try{const L=[];for(const k in out){const W=SHEET_TABS[k].length;for(let i=0;i<out[k].length;i+=300)L.push({name:k,rows:out[k].slice(i,i+300).map(r=>{const a=r.map(cell).slice(0,W);while(a.length<W)a.push('');return a})})}
    while(L.length){const part=[];let size=0;while(L.length&&part.length<15){const z=JSON.stringify(L[0]).length;if(part.length&&size+z>1200000)break;part.push(L.shift());size+=z}await api('/rows',{body:{build:myBuild(),tabs:part},ms:40000})}
    const y=SY();Object.assign(y.s,mark.s);Object.assign(y.b,mark.b);y.d=y.d||{};Object.assign(y.d,mark.d);y.c=Math.max(y.c,mark.c);y.e=Math.max(y.e||0,mark.e);if(mark.r)y.r=Math.max(y.r||0,mark.r);if(mark.del)y.del=Math.max(y.del||0,mark.del);for(const k of ['ins','no','m','sc'])if(mark[k])y[k]=mark[k];y.last=Date.now();y.v=SYNC_V;ui.syncErr=null;save()}
  catch(e){ui.syncErr=String(e&&e.message||e).slice(0,160)}finally{ui.syncing=false}}

/* ---- signing in, up and out ---- */
async function signedIn(j){const other=ACC.email&&ACC.email!==j.me.email&&!ACC.local;if(other)ACC={};ACC.token=j.token;accTake(j.me);ui.obPw='';ui.obErr='';const b=j.me.backup,o=S.ob;
  if(other&&S.sessions.length&&!DEV){S=defaultState();S.plan=[];S.profile.name='';S.ob=o}
  const mine=S.sessions.some(s=>!s.demo)||S.plan.some(hasEx)&&S.setupDone;
  if(b&&!mine){await bkRestore();render();window.scrollTo(0,0);toast(`Welcome back${S.profile.name?', '+S.profile.name.split(' ')[0]:''}`);return}
  if(mine||o&&o.only){S.ob=null;S.setupDone=true;if(b&&b.rev!==ACC.rev)ACC.newer={rev:b.rev,at:b.at};accSave();document.body.classList.remove('ob-on');lastView=null;saveNow();render();toast('You’re signed in');if(ACC.newer)setTimeout(()=>openSheet('newer'),500);else syncSoon(1500);return}
  if(!S.ob)return;if(!S.ob.name)S.ob.name=j.me.name;S.ob.email=j.me.email;obGo('goal')}
async function accLeave(){ui.accBusy='out';renderSheet();if(!DEV&&saveOn()&&!await bkNow()&&!ui.outSure){ui.outSure=true;ui.accBusy='';renderSheet();return}
  try{await api('/logout',{body:{}})}catch(e){}accClear(!saveOn())}
/* on Free the phone has the only copy, so signing out keeps it here */
function accClear(keep){ACC=DEV?{}:{email:ACC.email,local:!!keep};accSave();ui.outSure=false;ui.accBusy='';closeSheet();if(DEV){render();toast('Signed out');return}
  if(keep){askSignIn();lastView=null;render();return}
  S=defaultState();S.plan=[];S.override=null;S.profile.name='';S.ob={step:'about',mode:'in',email:ACC.email||''};saveNow();lastView=null;render()}
async function rowsAll(){ui.accBusy='data';renderSheet();try{const all={app:'Flowfit',at:new Date().toISOString(),tabs:{}};
    for(const k in SHEET_TABS){const rows=[];for(let off=0;;off+=1000){const j=await api(`/admin/rows?tab=${k}&off=${off}`,{ms:60000});rows.push(...j.rows);if(!j.more)break}all.tabs[k]={header:['User',...SHEET_TABS[k]],rows}}
    await fileOut(`flowfit-everyone-${todayISO()}.json`,JSON.stringify(all))}catch(e){toast(e.message||'Couldn’t get the data')}ui.accBusy='';renderSheet()}
async function peopleLoad(){ui.people=ui.people||null;ui.peErr='';try{const j=await api('/admin/people');ui.people=j}catch(e){ui.peErr=e.message}if(ui.sheet==='people'||ui.sheet==='person')renderSheet()}
async function personSet(o,done){try{const j=await api('/admin/set',{body:{id:ui.personId,...o}});if(done)done(j);await peopleLoad()}catch(e){toast(e.message)}}

/* the preview on the web has no server: pretend, so every screen can be seen */
async function trialApi(p,b){await new Promise(r=>setTimeout(r,500));const me={email:b&&b.email||ACC.email||'you@gmail.com',name:b&&b.name||ACC.name||'',plan:'free',wish:b&&b.wish||'free',save:false,ai:false,limits:{},used:{}};
  if(p==='/signup')return {need:'code'};if(p==='/forgot')return {by:'mail'};if(p==='/verify'||p==='/login'||p==='/reset')return {token:'t',me};return {ok:true,me}}

/* ---- screens ---- */
const ago=t=>{if(!t)return '';const d=iso(new Date(t));return d===todayISO()?`today at ${hhmm(t)}`:d===addDays(todayISO(),-1)?`yesterday at ${hhmm(t)}`:`${fmtD(d)} at ${hhmm(t)}`};
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const LIM_L={food:'Food photos',coach:'AI coaching',ask:'Questions',report:'Reports'};
Object.assign(SHEETS,{
  account(){if(!accOn())return sheetHead('Flowfit','Account')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">${HASACC?'Sign in to use your plan on this phone. With Plus your data is saved online too.':'This copy has no server address yet, so there are no accounts.'}</p>${HASACC?'<button class="btn btn-primary btn-block tap" data-a="accIn">Sign in or create an account</button>':''}</div>`;
    const L=ACC.limits||{},u=ACC.used||{};
    return sheetHead('Flowfit','Account')+`<div class="sheet-body"><section class="grp flat">
      ${LI(esc(ACC.name||S.profile.name||'You'),esc(ACC.email||''))}
      ${LINK('openTier',ACC.plan==='plus'?'Plus':'Free',ACC.plan==='plus'?(ACC.ai?'AI is on for you':'AI is being set up'):ACC.wish==='plus'?'You asked for Plus. It isn’t on yet':'See what Plus adds')}
      ${!saveOn()?LI('Saved on this phone only',ACC.newer?'Your account has older data online':'Save a backup file now and then, or use Plus to save online',ACC.newer?'<button class="btn btn-ghost btn-sm tap" data-a="openNewer">Choose</button>':'<button class="btn btn-ghost btn-sm tap" data-a="saveBackupFile">Save file</button>'):LI('Saved online',ACC.newer?'Another phone has newer data':ACC.saved?esc(cap1(ago(ACC.saved))):ACC.bkErr?esc(ACC.bkErr):'Not yet',ACC.newer?'<button class="btn btn-ghost btn-sm tap" data-a="openNewer">Choose</button>':`<button class="btn btn-ghost btn-sm tap" data-a="accSaveNow" ${ui.accBusy?'disabled':''}>${ui.accBusy==='save'?'Saving…':'Save now'}</button>`)}
     </section>
     ${ACC.ai&&!ACC.admin?`<div><span class="lbl">AI left today</span><section class="grp flat">${Object.keys(LIM_L).map(k=>{const l=L[k]||[0,0],x=u[k]||[0,0];return LI(LIM_L[k],`${Math.max(0,l[1]-x[1])} left this month`,`<b class="tn">${Math.max(0,Math.min(l[0]-x[0],l[1]-x[1]))}</b>`)}).join('')}</section></div>`:''}
     ${DEV?(ACC.admin?`<section class="grp flat">${LINK('openPeople','People','Turn Plus on or off, pause, reset passwords')}${LINK('accData','Get everyone’s data',ui.accBusy==='data'?'Collecting…':'One file with every workout and set')}</section>`:`<div><label class="flabel" for="ownIn">Owner code</label><div class="row"><input id="ownIn" class="field grow" autocomplete="off" autocapitalize="characters" placeholder="From the server setup"><button class="btn btn-ghost tap" data-a="accOwn">Use</button></div></div>`):''}
     <section class="grp flat">${LINK('openPw','Change password','')}${LINK('openPrivacy','Privacy','What is saved and who can see it')}</section>
     ${ui.outSure?'<p class="err">Your latest changes aren’t saved online yet, so they would be lost. Sign out anyway?</p>':''}
     ${ui.outAsk&&!ui.accBusy?`<p class="sm muted" style="margin:0">${S.active&&S.active.started?'You’re in the middle of a workout. ':''}Sign out of ${esc(S.profile.email||'this account')} on this phone?</p><div class="row"><button class="btn btn-primary grow tap" data-a="accStay">Stay signed in</button><button class="btn btn-ghost grow tap" data-a="accOut">Sign out</button></div>`
      :`<button class="btn btn-ghost btn-block tap" data-a="accOut" ${ui.accBusy?'disabled':''}>${ui.accBusy==='out'?'Signing out…':ui.outSure?'Sign out anyway':'Sign out'}</button>`}
     <button class="link danger tap" data-a="openDel">Delete my account</button></div>`},
  newer(){const n=ACC.newer||{};return sheetHead('Account','Which data do you want?')+`<div class="sheet-body"><p class="muted" style="margin:0;line-height:1.5">Your account has other data online, saved ${esc(ago(n.at))}. This phone has ${S.sessions.length} workout${S.sessions.length===1?'':'s'}. Pick one. The other is replaced.</p>
     <button class="btn btn-primary btn-block tap" data-a="newerGet" ${ui.accBusy?'disabled':''}>${ui.accBusy==='get'?'Loading…':'Use the online data'}</button><button class="btn btn-ghost btn-block tap" data-a="newerKeep" ${ui.accBusy?'disabled':''}>Keep this phone’s data</button></div>`},
  pw(){return sheetHead('Account','Change password','openAccount')+`<div class="sheet-body"><div><label class="flabel" for="pwOld">Current password</label><input id="pwOld" class="field" type="password" autocomplete="current-password"></div><div><label class="flabel" for="pwNew">New password</label><input id="pwNew" class="field" type="password" autocomplete="new-password" placeholder="At least 8 characters"></div>
     <p class="err" ${ui.accErr?'':'hidden'}>${esc(ui.accErr||'')}</p><button class="btn btn-primary btn-block tap" data-a="pwSave" ${ui.accBusy?'disabled':''}>${ui.accBusy?'Saving…':'Save'}</button></div>`},
  del(){return sheetHead('Account','Delete my account','openAccount')+`<div class="sheet-body"><p style="margin:0;line-height:1.5">This deletes your account, everything saved online and everything on this phone: workouts, plan, weight and food. It can’t be undone.</p><div><label class="flabel" for="delPw">Your password</label><input id="delPw" class="field" type="password" autocomplete="current-password"></div>
     <p class="err" ${ui.accErr?'':'hidden'}>${esc(ui.accErr||'')}</p><button class="btn btn-block tap" style="background:var(--danger);color:#fff" data-a="delGo" ${ui.accBusy?'disabled':''}>${ui.accBusy?'Deleting…':'Delete everything'}</button></div>`},
  privacy(){return sheetHead('Flowfit','Privacy',accOn()?'openAccount':undefined)+`<div class="sheet-body prv">
     <p><b>On Free.</b> Only your name, email and plan are online. Workouts, weight and food stay on your phone.</p>
     <p><b>On Plus.</b> Your workouts, plan, body weight and food log, and what you ask the AI, are saved online too. That keeps them safe if you lose your phone, and helps make the coach better. If Plus ends, the online copy stays until you delete your account.</p>
     <p><b>Who can see what is online.</b> You, and the maker of Flowfit. It isn’t sold or used for ads.</p>
     <p><b>Your password.</b> It never leaves your phone in readable form. Nobody can look it up.</p>
     <p><b>AI.</b> With Plus, the question or photo you send goes to Claude, made by Anthropic, to get an answer. Food photos aren’t kept online.</p>
     <p><b>Videos and pictures.</b> Exercise videos come from YouTube, and pictures from public exercise libraries.</p>
     <p><b>Leaving.</b> Delete your account any time in Settings › Account. Everything saved online goes with it.</p></div>`},
  people(){const P=ui.people;return sheetHead('Owner','People','openAccount')+`<div class="sheet-body">${ui.peErr?`<p class="err">${esc(ui.peErr)}</p>`:''}${!P?skel(4):`<div class="stats3"><div class="stat"><div class="k">People</div><div class="v tn">${P.people.length}</div></div><div class="stat"><div class="k">On Plus</div><div class="v tn">${P.people.filter(x=>x.plan==='plus').length}</div></div><div class="stat"><div class="k">AI this month</div><div class="v tn">$${P.spent.toFixed(2)}</div></div></div>
     <section class="grp flat">${LI('New sign-ups','Turn off if someone is making fake accounts',SWITCH('peoSign',P.signups,'New sign-ups'))}${LI('AI limit for everyone',`$${P.spent.toFixed(2)} of $${P.cap} used this month`,`<div class="row"><button class="sq tap" data-a="peoCap" data-v="-5" aria-label="Less">${I('minus',16)}</button><b class="tn">$${P.cap}</b><button class="sq tap" data-a="peoCap" data-v="5" aria-label="More">${I('plus',16)}</button></div>`)}${LI('Space used',`${(P.disk/1048576).toFixed(1)} MB. Cloudflare’s free plan holds 500 MB`)}</section>
     <section class="grp flat">${P.people.map(x=>`<button class="li tap" data-a="openPerson" data-id="${x.id}"><div class="lt"><b>${esc(x.name)}${x.admin?' · you':''}</b><span>${esc(x.email)}</span><span>${x.active?`${x.plan==='plus'?`${x.workouts} workout${x.workouts===1?'':'s'}`:'On their phone only'} · seen ${esc(ago(x.seen))}`:'Hasn’t entered the code yet'}</span></div><span class="lv">${x.blocked?'Paused':x.plan==='plus'?'Plus':x.wish==='plus'?'Wants Plus':'Free'}${I('chevR',16)}</span></button>`).join('')}</section>`}</div>`},
  person(){const x=ui.people&&ui.people.people.find(p=>p.id===ui.personId);if(!x)return sheetHead('People','Person','openPeople')+'<div class="sheet-body"></div>';
    return sheetHead('People',esc(x.name),'openPeople')+`<div class="sheet-body"><section class="grp flat">
      ${LI('Email',esc(x.email)+(x.verified?' · checked by code':' · not checked'))}
      ${LI('Plus',x.wish==='plus'?'They picked Plus in setup':'They picked Free in setup',SWITCH('peoPlus',x.plan==='plus','Plus'))}
      ${LI('AI this month',`${x.ai} answer${x.ai===1?'':'s'}`,`<b class="tn">$${x.cost.toFixed(3)}</b>`)}
      ${x.plan!=='plus'&&!x.saved?LI('Workouts','On their phone only. Free isn’t saved online'):LI('Workouts',x.last?`Last one on ${fmtD(x.last)}`:'None yet',`<b class="tn">${x.workouts}</b>`)+LI('Saved online',x.saved?esc(cap1(ago(x.saved))):'Not yet')}</section>
     ${ui.resetCode?`<p style="margin:0;line-height:1.5">Give them this code: <b class="tn" style="font-size:20px;letter-spacing:.12em">${ui.resetCode}</b><br><span class="muted">In Flowfit they tap “Forgot password?” and type it in. It works for 24 hours, once.</span></p>`:''}
     <button class="btn btn-ghost btn-block tap" data-a="peoReset">Make a password reset code</button>
     ${x.admin?'':`<button class="btn btn-ghost btn-block tap" data-a="peoBlock">${x.blocked?'Let them in again':'Pause this account'}</button><button class="link danger tap" data-a="peoRemove">${ui.peSure?'Tap again to delete them and all their online data':'Delete this account'}</button>`}</div>`},
});
const accErr=m=>{ui.accErr=m;ui.accBusy='';renderSheet()};
Object.assign(act,{
  openAccount(){ui.outAsk=0;ui.outSure=false;ui.accErr='';ui.accBusy='';openSheet('account');accFresh(true)},
  openPrivacy(){openSheet('privacy')},openNewer(){openSheet('newer')},openPw(){ui.accErr='';openSheet('pw')},openDel(){ui.accErr='';openSheet('del')},
  openPeople(){ui.resetCode='';openSheet('people');peopleLoad()},openPerson(d){ui.personId=d.id;ui.resetCode='';ui.peSure=false;openSheet('person')},
  accIn(){closeSheet();setTimeout(()=>{askSignIn();render()},260)},
  accOut(){buzz(8);if(!ui.outSure&&!ui.outAsk){ui.outAsk=1;if(ui.sheet)renderSheet();return}ui.outAsk=0;accLeave()},accStay(){ui.outAsk=0;ui.outSure=0;renderSheet()},accData(){rowsAll()},
  async accSaveNow(){ui.accBusy='save';renderSheet();const ok=await bkNow({});rowsSend();ui.accBusy='';if(ui.sheet==='account')renderSheet();toast(ok?'Saved online':ACC.bkErr||(online()?'Couldn’t save. Try again':'You’re offline'))},
  async accOwn(){const c=($('#ownIn')||{}).value||'';if(!c.trim())return;try{const j=await api('/owner',{body:{code:c}});accTake(j.me);buzz(20);renderSheet();toast('You’re the owner on this server')}catch(e){toast(e.message)}},
  async newerGet(){ui.accBusy='get';renderSheet();try{await bkRestore();ui.accBusy='';closeSheet();render();toast('Your online data is here')}catch(e){ui.accBusy='';renderSheet();toast(e.message)}},
  async newerKeep(){if(!saveOn()){ACC.rev=ACC.newer?ACC.newer.rev:ACC.rev;ACC.newer=null;accSave();closeSheet();render();toast('This phone’s data is kept');return}ui.accBusy='keep';renderSheet();const ok=await bkNow({force:true});ui.accBusy='';if(ok){closeSheet();syncSoon(1000);toast('Saved online')}else{renderSheet();toast('Couldn’t save. Try again')}},
  async pwSave(){const o=$('#pwOld').value,n=$('#pwNew').value;if(n.length<8)return accErr('Use at least 8 characters.');ui.accBusy='pw';const b=document.querySelector('[data-a=pwSave]');if(b){b.disabled=true;b.textContent='Saving…'}
    try{await api('/password',{body:{old:await pwHash(o,ACC.email),pw:await pwHash(n,ACC.email)}});ui.accBusy='';act.openAccount();toast('Password changed')}catch(e){accErr(e.message)}},
  async delGo(){const p=$('#delPw').value;if(!p)return;ui.accBusy='del';const b=document.querySelector('[data-a=delGo]');if(b){b.disabled=true;b.textContent='Deleting…'}try{await api('/delete',{body:{pw:await pwHash(p,ACC.email)}});ACC={};accClear(false);toast('Your account is deleted')}catch(e){accErr(e.message)}},
  peoPlus(){const x=ui.people.people.find(p=>p.id===ui.personId),on=x.plan!=='plus';buzz(10);x.plan=on?'plus':'free';renderSheet();personSet({plan:x.plan},()=>toast(on?`${x.name} has Plus now`:`${x.name} is on Free now`))},
  peoBlock(){const x=ui.people.people.find(p=>p.id===ui.personId);personSet({blocked:!x.blocked},()=>toast(x.blocked?`${x.name} can use Flowfit again`:`${x.name} is paused`))},
  async peoSign(){const v=!ui.people.signups;buzz(10);ui.people.signups=v;renderSheet();try{await api('/admin/settings',{body:{signups:v}});toast(v?'New people can sign up':'New sign-ups are off')}catch(e){toast(e.message);peopleLoad()}},
  async peoCap(d){const v=Math.min(200,Math.max(5,ui.people.cap+ +d.v));if(v===ui.people.cap)return;buzz(6);ui.people.cap=v;renderSheet();try{await api('/admin/settings',{body:{cap:v}})}catch(e){toast(e.message);peopleLoad()}},
  peoRemove(){if(!ui.peSure){ui.peSure=true;renderSheet();return}ui.peSure=false;personSet({remove:1},()=>{toast('Account deleted');act.openPeople()})},
  peoReset(){personSet({reset:1},j=>{ui.resetCode=j.code})},
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(bkT);bkT=0;bkNow()}else accFresh()});
window.addEventListener('online',()=>{accFresh();bkSoon(4000)});
/* keys that older versions kept on the phone */
setTimeout(()=>{if(API_URL)try{localStorage.removeItem('ironsplit.groqkey');localStorage.removeItem('flowfit.ytkey');localStorage.removeItem('flowfit.sheetUrl')}catch(e){}accFresh();if(saveOn())bkSoon(8000)},3500);
