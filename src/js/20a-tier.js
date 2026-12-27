/* ================= Free and Plus =================
   Only features that use AI are paid. The owner turns Plus on for an account (People, in Flowfit Dev); what a person picks here is a wish.
   ACC.plan / ACC.ai come from the server. Until AI is on, every AI spot shows what works without it. */
const noAI=()=>!aiOn();
const tierNow=()=>ACC.plan==='plus'?'plus':ACC.wish||S.profile.tier||'free';
const TIER_FREE=['Workout plan made for you','Built-in coach, works offline','Exercise videos','Food log, just type what you ate','Saved on this phone only'];
const TIER_PLUS=['Saved online, safe if you lose your phone','Protein from a food photo','AI coach for every set','Ask your coach anything','Report after each workout'];   /* the first one isn't AI, so it gets a tick */
const TIER_SAY={free:'Your data stays on this phone. You can move to Plus later in Settings.',plus:'You don’t pay today. AI and online saving start when we turn Plus on for your account.'};
const tierRow=(ai,t)=>`<li>${ai?I('coach',16):'<svg class="tr-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.600 4 4 8.200-8.800"/></svg>'}<span>${t}</span></li>`;
function tierCards(sel,a){const c=(v,name,price,rows)=>`<button class="tr-c tap" aria-pressed="${sel===v}" data-a="${a}" data-k="tier" data-v="${v}"><span class="tr-h"><b>${name}</b><i><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6.500 12.500 3.800 3.800 7.700-8.400"/></svg></i></span><span class="tr-p">${price}</span><ul>${rows}</ul></button>`;
  return `<div class="tr-g" role="group" aria-label="Free or Plus">${c('free','Free','<b>₹0</b>',TIER_FREE.map(t=>tierRow(0,t)).join(''))}${c('plus','Plus','<b>₹99</b> a month',tierRow(0,'Everything in Free')+TIER_PLUS.map((t,i)=>tierRow(i?1:0,t)).join(''))}</div>`}
const aiOffTxt=()=>!accOn()?'Sign in to use AI.':ACC.wish==='plus'?'AI isn’t on for your account yet.':'This is part of Plus.';
