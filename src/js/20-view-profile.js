/* ---------- views: profile ---------- */
const SWITCH=(a,on,label)=>`<button class="sw tap" role="switch" aria-checked="${on}" aria-label="${label}" data-a="${a}"></button>`;
const SEG=(key,val,opts)=>`<div class="seg" role="group">${opts.map(o=>`<button class="tap" aria-pressed="${val===o}" data-a="setting" data-k="${key}" data-v="${o}">${o}</button>`).join('')}</div>`;
/* one settings row: title + optional one-line hint on the left, a control (or a chevron when the row opens something) on the right */
const LI=(title,sub,right)=>`<div class="li"><div class="lt"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div>${right||''}</div>`;
const LINK=(a,title,sub,val)=>`<button class="li tap" data-a="${a}"><div class="lt"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</div><span class="lv">${val||''}${I('chevR',16)}</span></button>`;
const TRAIN_L={exp:{new:'New to training',mid:'6+ months',adv:'2+ years'},goal:{muscle:'Build muscle',strength:'Get stronger',both:'Muscle and strength',cut:'Lose fat, keep strength',recomp:'Lean and fit'},effort:{easy:'Takes it easy',close:'Close to the limit',failure:'All-out often'},where:{gym:'Gym',machines:'Gym, mostly machines',home:'Home with dumbbells',body:'Home, no equipment'}};
function phaseShort(ph){return ph.key==='block'?`Week ${ph.wk} of ${ph.len} · ${ph.len-ph.wk>0?`lighter week in ${ph.len-ph.wk+1} weeks`:'lighter week next'}`:ph.key==='deload'?'Lighter week now':'Steady, same effort every week'}
function stepper(a,k,val,unit,step,label){return `<div class="mini-step"><button class="tap" data-a="${a}" data-d="${-step}" aria-label="Less ${label}">${I('minus',16)}</button><label class="ms-in"><input class="tn" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" data-num="int" data-c="msSet" data-k="${k}" value="${val}" aria-label="${label}"><span>${unit}</span></label><button class="tap" data-a="${a}" data-d="${step}" aria-label="More ${label}">${I('plus',16)}</button></div>`}
function viewProfile(){
  return `${pfTop()}${pfStats()}${pfMedals()}

  ${setList()}`;
}
