/* ===== Quote of the day =====
   Shown once a day, full screen, right after "Start workout". A random one that hasn't been seen yet; after all of them it starts over.
   A quiet one also sits on the Rest day poster. Sources and notes for every quote: assets/gym-quotes.json. [number, quote, name, what it's about] */
const QUOTES=[
 [1, "Pressure is a privilege. Let’s get to work.", "Chris Bumstead (CBum)"],
 [2, "Winning doesn’t happen on show day.", "Chris Bumstead (CBum)"],
 [3, "Make adversity something you desire for an opportunity to grow.", "Chris Bumstead (CBum)"],
 [4, "My motivation definitely comes from loving what I do.", "Chris Bumstead (CBum)"],
 [5, "I’d rather go too far, than not far enough.", "Sam Sulek"],
 [6, "I’d rather train super hard than super smart.", "Sam Sulek"],
 [7, "This is the most simple thing anybody could ever say, but just go harder.", "Sam Sulek"],
 [8, "Are you lifting to impress others or to impress yourself?", "Sam Sulek"],
 [9, "Moral of the story, go to the gym.", "Noel Deyzel"],
 [10, "True strength is also knowing how to handle failure.", "Noel Deyzel"],
 [11, "You’re only young for so long.", "Noel Deyzel"],
 [12, "Most people who are criticizing and judging haven’t even tried what you failed at.", "David Goggins"],
 [13, "Don’t count on motivation. Count on discipline.", "Jocko Willink"],
 [14, "Discipline equals freedom.", "Jocko Willink"],
 [15, "Train harder than last time.", "Greg Doucette"],
 [16, "Remember, it’s still your set.", "CT Fletcher"],
 [17, "Whatever it takes.", "Rich Piana"],
 [18, "If something stands between you and your success, move it. Never be denied.", "Dwayne Johnson"],
 [19, "Ain’t nothin’ to it but to do it!", "Ronnie Coleman"],
 [20, "Strength does not come from winning. Your struggles develop your strengths.", "Arnold Schwarzenegger"],
 [21, "Victory isn’t defined by wins and losses, it’s defined by effort.", "Kai Greene"],
 [22, "Just start, no deviations, no excuses.", "Tom Platz"],
 [23, "Continuity is how you build a physique.", "Frank Zane"],
 [24, "WE GO JIM.", "Lexx Little"],
 [25, "Light weight, baby!", "Ronnie Coleman"],
 [26, "Everybody wants to be a bodybuilder, but nobody wants to lift no heavy-ass weights.", "Ronnie Coleman"],
 [27, "We’re all gonna make it.", "Zyzz"],
 [28, "Who’s gonna carry the boats?", "David Goggins"],
 [29, "I command you to grow!", "CT Fletcher"],
 [30, "You need to do better. Mind your own business.", "Joey Swoll"],
 [31, "Do sh*t purely because it’s what you want to do.", "Sam Sulek"],
 [32, "There’s a little bit more meaning in doing it for yourself.", "Chris Bumstead (CBum)"],
 [33, "You’re not showing up for other people, you’re showing up for yourself.", "Chris Bumstead (CBum)"],
 [34, "You are literally competing against yourself all the time.", "Chris Bumstead (CBum)"],
 [35, "Myself. My desire to improve keeps me pushing forward.", "David Laid"],
 [36, "Nobody is coming to save you!", "David Goggins"],
 [37, "The only person who was going to turn my life around was me.", "David Goggins"],
 [38, "What have you done today to better yourself?", "David Goggins"],
 [39, "Don’t limit yourself, and look after yourself.", "Noel Deyzel"],
 [40, "Friends may come and go. But two hundred pounds is always two hundred pounds.", "Henry Rollins"],
 [41, "They find that kinda gross.", "Chris Bumstead (CBum)", "On what girls think of huge muscles"],
 [42, "It’s a one-man band, you’ve just got to get on with things.", "Eddie Hall"],
 [43, "If you love it, kill it.", "Rich Piana"],
 [44, "Sweat is just my muscles crying tears of joy.", "Dom Mazzetti (BroScienceLife)"],
 [45, "The person who dumped you is NOT the person you thought they were.", "Jocko Willink"],
 [46, "Start with yourself, right? Rely on yourself.", "Jocko Willink"],
 [47, "She left. The pain stayed. So I started lifting it.", "Stephen Furze"],
 [48, "Just remember who was by your side when everyone else left.", "Unknown"],
 [49, "You broke my heart and accidentally created this.", "Unknown"],
 [50, "Villain arc loading.", "MikeyMo"],
 [51, "I will never break up with GYM. We just seem to WORKOUT.", "Unknown"],
 [52, "Breakups make bodybuilders.", "Unknown"],
 [53, "It’s like continuously giving yourself the love you need mentally and physically.", "Chris Bumstead (CBum)"],
 [54, "Hardships prepare us to handle way more in the future.", "Noel Deyzel"],
 [55, "Don’t actually read the book, just hold it really tight so your forearms bulge out.", "Dom Mazzetti (BroScienceLife)"],
 [56, "Go to war with yourself and create a whole new identity.", "David Goggins"],
 [57, "The most important conversations you’ll ever have are the ones you’ll have with yourself.", "David Goggins"],
 [58, "I like to use the hard times of the past to motivate me today.", "Dwayne Johnson"],
 [59, "Ain’t nothin’ but a peanut!", "Ronnie Coleman"],
 [60, "Milk is for babies. When you grow up, you have to drink beer.", "Arnold Schwarzenegger"]
];
const quotesOn=()=>S.settings.quotes!==false;
const qById=id=>QUOTES.find(q=>q[0]===id);
function quoteToday(next){const t=todayISO(),Q=S.quote=S.quote&&Array.isArray(S.quote.seen)?S.quote:{seen:[]};
  if(!next&&Q.date===t&&qById(Q.id))return qById(Q.id);
  let L=QUOTES.filter(q=>!Q.seen.includes(q[0]));if(!L.length){Q.seen=[];L=QUOTES.filter(q=>q[0]!==Q.id)}
  const q=L[Math.floor(Math.random()*L.length)];Q.seen.push(q[0]);Q.id=q[0];Q.date=t;save();return q}
/* the same day always shows the same one */
const quoteRest=d=>quotesOn()?(q=>`<blockquote class="rest-q"><p>“${esc(q[1])}”</p><cite>${esc(q[2])}</cite></blockquote>`)(QUOTES[Math.round(parseISO(d).getTime()/864e5)*17%QUOTES.length]):'';
function quoteShow(q){if(ui.qt||!q)return;const pic=S.active&&S.active.exercises.length?heroPic(S.active.exercises):'full-body',r=document.createElement('div'),n=q[1].length;
  r.id='qt';r.setAttribute('role','dialog');r.setAttribute('aria-label','Quote of the day');r.dataset.a='quoteClose';
  r.innerHTML=`<img src="img/hero/${pic}.webp" alt=""><figure class="${n>62?'l':n>34?'m':'s'}">${q[3]?`<small>${esc(q[3])}</small>`:''}<blockquote>${esc(q[1])}</blockquote><figcaption>${esc(q[2])}</figcaption></figure><span class="qt-b" aria-hidden="true"><i></i></span>`;
  /* long ones stay a little longer */
  const ms=Math.min(4600,2500+n*22);r.style.setProperty('--qt',ms+'ms');document.body.appendChild(r);ui.qt=r;statusBar();ovOpen();void r.offsetWidth;r.classList.add('in');r._t=setTimeout(()=>quoteClose(),ms)}
function quoteClose(fromPop){const r=ui.qt;if(!r)return;ui.qt=null;clearTimeout(r._t);r.classList.add('out');statusBar();if(!fromPop)ovClosed();setTimeout(()=>r.remove(),320)}
Object.assign(act,{quoteClose(){quoteClose()},quoteNext(){quoteShow(quoteToday(true))},
  quotesToggle(){S.settings.quotes=!quotesOn();save();buzz(8);render()}});
{const go=act.start;act.start=(...a)=>{const was=!!(S.active&&S.active.started);go(...a);if(was||!S.active||!S.active.started||!quotesOn())return;
  const q=quoteToday();if(S.quote.shown===todayISO())return;S.quote.shown=todayISO();save();quoteShow(q)}}
