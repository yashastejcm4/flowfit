/* ================= Privacy Policy =================
   Every line here was checked against what the app and server/ really do. If either changes what it saves or sends, change this text
   and the date in the same commit. PRV.mail is empty for now, so the page says the address is coming soon; fill it in and the button appears by itself. */
const PRV={date:'29 December 2026',mail:'',open:new Set()};
const PRV_WHERE=[['Name, email and plan','Online','Online'],['Workouts, plan and goals','Phone','Online'],['Weight, height and age','Phone','Online'],['Sleep, energy, soreness and joint pain','Phone','Online'],['Food log','Phone','Online'],['Videos watched and voted on','Phone','Online'],['Messages with the AI coach','None','Online'],['Food photos','None','Phone']];
const PRV_TEXT=()=>[
 ['What we collect',`<p>We only collect what the app needs to work.</p>
  <h4>Everyone</h4><p>Your name, email address, a protected form of your password, your plan, the day you joined and when you last used your account.</p>
  <h4>On Free</h4><p>Everything else stays on your phone. We can’t see it.</p>
  <h4>On Plus</h4><p>We also save these to your account:</p>
  <ul><li>workouts, sets, plan, goals and app settings</li><li>body weight, height, and your age if you add it</li><li>your answers about sleep, energy, soreness and joint pain</li><li>your food log and goals</li><li>your messages with the AI coach, and its answers</li><li>exercise videos you watched, for how long, and your votes on them</li><li>records of how the app worked, such as errors</li></ul>
  <p>Some of this is about your body and health. You choose whether to enter it. When you use Plus, you agree to us saving it.</p>`],
 ['How we use it',`<ul><li>to sign you in and keep your account safe</li><li>to save your data and bring it back on a new phone</li><li>to suggest weights, reps, rest and food goals</li><li>to answer when you ask the AI</li><li>to find and fix problems</li><li>to make the coach better, by studying workouts saved on Plus. AI tools may help us do this</li></ul>
  <p>Votes on exercise videos are added up across Plus users, without names, so better videos come first.</p><p>We don’t show ads, and we never sell your data.</p>`],
 ['AI and food photos',`<p>AI is part of Plus. It runs on Claude, made by Anthropic.</p>
  <p>When you use it, we send Anthropic your question or photo, and the details needed for a good answer. These can include your training, goals, age, height, weight, recovery answers and food. We don’t add your name or email.</p>
  <p>We don’t keep food photos on our server. A small copy stays on your phone so you can see it in your food log.</p>
  <p>Anthropic says it normally deletes this data within 30 days, and doesn’t use it to train its AI unless we allow it. We haven’t. It may keep some data longer for safety or legal reasons.</p>
  <p>AI can be wrong. Flowfit gives general fitness information, not medical advice. If you have pain or a health condition, ask a doctor.</p>`],
 ['Who can see it',`<p><b>You</b>, by signing in.</p><p><b>Flowfit.</b> We can see data saved online. We use it only for the reasons in this policy.</p>
  <p><b>Companies that help run the app</b> get only what their part needs:</p>
  <ul><li><b>Cloudflare</b> runs our server and stores online data</li><li><b>Anthropic</b> answers AI requests</li><li><b>Google (YouTube)</b> shows exercise videos and helps with exercise search</li><li><b>Invidious and Piped</b>, public video search services, are used if YouTube search doesn’t work</li><li><b>jsDelivr and GitHub</b> deliver exercise steps, a few exercise pictures and app updates</li></ul>
  <p>Google, the video search services, jsDelivr and GitHub get your internet address and what the app asks for, such as an exercise name. We don’t send them your name, email or workouts. Their own privacy policies apply too.</p>
  <p>We may also share data if the law requires it.</p><p>These companies may store or handle data outside India.</p>`],
 ['How long we keep it',`<p>We keep your account data until you delete your account. If Plus ends, the copy already saved online stays, but nothing new is added.</p>
  <p>When you delete your account, your online data is removed from our database straight away. Cloudflare’s recovery copies can hold it for up to 30 more days, and then it’s gone.</p>
  <p>Our server also uses your internet address for a short time, to stop spam and people guessing passwords.</p>`],
 ['How we protect it',`<p>Data is encrypted while it travels between the app and our server.</p><p>Your password is scrambled on your phone before it’s sent, then again on our server. We never see it, and nobody can look it up.</p>
  <p>No system is completely safe. If a data leak affects you, we’ll tell you and the authorities as the law requires.</p>`],
 ['Your choices and rights',`<ul><li><b>See or copy your data:</b> Settings › Data › Backup and restore</li><li><b>Correct it:</b> change it in the app at any time</li><li><b>Delete it:</b> Settings › Account › Delete my account. This also clears Flowfit’s data on that phone</li><li><b>Stop using AI:</b> don’t use the AI features. The built-in coach works without them</li><li><b>Withdraw your consent:</b> delete your account, or write to us</li></ul>
  <p>Backup files you saved or shared yourself aren’t deleted. You’ll need to remove those.</p><p>You also have any other rights that Indian data protection law gives you.</p>`],
 ['Phone permissions',`<ul><li><b>Camera:</b> only when you take a food photo</li><li><b>Notifications and alarms:</b> for your workout, rest timer and reminders</li><li><b>Vibration:</b> for small taps you can feel</li></ul><p>You can turn off the camera and notifications in your phone’s settings. The app doesn’t ask for your location, contacts or microphone.</p>`],
 ['Children',`<p>Flowfit is for people aged 18 and over. We don’t knowingly keep data about anyone younger. If you think a child has an account, write to us and we’ll delete it.</p>`],
 ['Changes to this policy',`<p>If we change this policy, we’ll update the date at the top. If a change is important, we’ll tell you in the app before it applies.</p>`],
];
SHEETS.privacy=()=>sheetHead('Flowfit','Privacy Policy',accOn()?'openAccount':undefined)+`<div class="sheet-body prv">
  <div class="prv-top"><p class="prv-lead">Your training belongs to you. This page explains what Flowfit saves, why, and how to remove it.</p><p class="prv-date">Last updated ${PRV.date}</p></div>
  <section class="prv-key">
   <div>${I('phone',22)}<p><b>Free stays on your phone</b><span>Only your account details are online.</span></p></div>
   <div>${I('data',22)}<p><b>Plus is saved online</b><span>So you keep your training if you lose your phone.</span></p></div>
   <div>${I('eye',22)}<p><b>No ads, never sold</b><span>We use your data only to run and improve Flowfit.</span></p></div>
   <div>${I('trash',22)}<p><b>Delete it any time</b><span>In Settings › Account.</span></p></div></section>
  <section class="prv-sec"><h3>Where your data is saved</h3>
   <table class="prv-tab"><thead><tr><th scope="col"><span class="prv-sr">Data</span></th><th scope="col">Free</th><th scope="col">Plus</th></tr></thead><tbody>${PRV_WHERE.map(([a,f,p])=>`<tr><th scope="row">${a}</th>${[f,p].map(v=>`<td class="${v==='Online'?'on':''}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
   <p class="prv-note">Plus data is also on your phone, so the app works offline.</p></section>
  <section class="prv-sec"><h3>Full policy</h3><p class="prv-note first">“We” means Flowfit, an app made and run in India.</p>
   <div class="prv-list">${PRV_TEXT().map(([t,h],i)=>`<details data-prv="${i}" ${PRV.open.has(i)?'open':''}><summary class="tap"><span>${t}</span>${I('chevD',18)}</summary><div class="prv-in">${h}</div></details>`).join('')}</div></section>
  <section class="prv-sec prv-ask"><h3>Questions or complaints</h3><p>${PRV.mail?'Write to Flowfit. We’ll reply within 30 days.':'You’ll be able to write to us here. Until then, you can delete your account and data yourself in Settings › Account.'}</p>
   ${PRV.mail?`<a class="btn btn-ghost btn-block tap" href="mailto:${PRV.mail}?subject=Flowfit%20privacy">${PRV.mail}</a>`:'<span class="btn btn-ghost btn-block" aria-disabled="true">Support email coming soon</span>'}</section></div>`;

/* a row that was opened stays open when the app refreshes the sheet; a fresh visit starts closed */
document.addEventListener('toggle',e=>{const i=e.target.dataset&&e.target.dataset.prv;if(i==null||!e.target.isConnected)return;e.target.open?PRV.open.add(+i):PRV.open.delete(+i)},true);
act.openPrivacy=()=>{PRV.open.clear();openSheet('privacy')};
