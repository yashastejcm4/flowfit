/* ================= Free and Plus =================
   Only features that use AI are paid. S.profile.tier: 'free' = no AI anywhere (getKey gives nothing), 'plus' = AI once it is switched on
   for that account. Not set = someone from before this choice existed: nothing changes for them. */
const noAI=()=>S.profile.tier==='free';
const TIER_FREE=['Workout plan made for you','Built-in coach, works offline','Exercise videos','Food log you fill in','Progress and streaks'];
const TIER_PLUS=['Protein from food photos','AI coach for every set','Ask your coach anything','Report after each workout'];
const TIER_SAY={free:'No AI. You can move to Plus later in Settings.',plus:'You don’t pay today. AI starts once your account is switched to Plus.'};
const tierRow=(ai,t)=>`<li>${ai?I('coach',16):'<svg class="tr-ck" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.600 4 4 8.200-8.800"/></svg>'}<span>${t}</span></li>`;
function tierCards(sel,a){const c=(v,name,price,rows)=>`<button class="tr-c tap" aria-pressed="${sel===v}" data-a="${a}" data-k="tier" data-v="${v}"><span class="tr-h"><b>${name}</b><i><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="m6.500 12.500 3.800 3.800 7.700-8.400"/></svg></i></span><span class="tr-p">${price}</span><ul>${rows}</ul></button>`;
  return `<div class="tr-g" role="group" aria-label="Free or Plus">${c('free','Free','<b>₹0</b>',TIER_FREE.map(t=>tierRow(0,t)).join(''))}${c('plus','Plus','<b>₹99</b> a month',tierRow(0,'Everything in Free')+TIER_PLUS.map(t=>tierRow(1,t)).join(''))}</div>`}
/* what an AI spot says when there is no AI: Free people hear about Plus, Plus people that it isn't on yet */
const aiOffTxt=(free,other)=>noAI()?free:S.profile.tier==='plus'?'AI isn’t switched on for your account yet.':other;
