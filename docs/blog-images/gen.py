import json,re
LD=re.search(r"LOGO_T='([^']+)',LOGO_B='([^']+)'",open('/home/claude/flowfit/src/js/01-utils.js').read());LD=LD[1]+' '+LD[2]
def logo(s,c):return f'<svg width="{s}" height="{s}" viewBox="223 282 572 460" aria-hidden="true"><path d="{LD}" fill="{c}"></path></svg>'
def phone(x,y,w,inner,extra=''):
  h=round(w*844/390);r=round(w*.125)
  return f'<div style="position: absolute; left: {x-12}px; top: {y-12}px; width: {w+24}px; height: {h+24}px; border-radius: {r+12}px; background: #1b1d17; box-shadow: 0 0 0 2px #34382c, 0 50px 90px rgba(20,24,4,.38), 0 12px 28px rgba(20,24,4,.3)"></div><div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {h}px; border-radius: {r}px; overflow: hidden; background: #0b0c09">{inner}</div>{extra}'
def page(t,bg,body):return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Inter:wght@500;600&display=swap">
<style>
body{{margin:0}}
a{{color:#14160f}}a:hover{{color:#000}}
</style>
</helmet>
<div style="position: relative; width: 1400px; height: 900px; overflow: hidden; background: {bg}; color: #14160f; font-family: Sora, sans-serif">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1400,"height":900}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
IMG='width: 100%; height: 100%; display: block'
px,py,pw=846,108,447;ph=round(pw*844/390)
cover=f'''{phone(px,py,pw,'')}
<img src="{{push}}" alt="" style="position: absolute; left: 614px; top: 224px; width: 700px; height: auto; -webkit-mask-image: linear-gradient(#000 46%, transparent 62%); mask-image: linear-gradient(#000 46%, transparent 62%)">
<img src="{{home}}" alt="Flowfit home screen: a 45 minute push workout" style="position: absolute; left: {px}px; top: {py}px; width: {pw}px; height: {ph}px; border-radius: 55px">
<div style="position: absolute; left: 100px; top: 100px">{logo(84,'#14160f')}</div>
<h1 style="position: absolute; left: 94px; top: 536px; margin: 0; font-size: 134px; line-height: 1; font-weight: 800; letter-spacing: -0.035em">Flowfit</h1>
<p style="position: absolute; left: 102px; bottom: 100px; margin: 0; width: 520px; font-size: 38px; line-height: 1.16; font-weight: 600; letter-spacing: -0.035em">Log the set.<br>Put the phone down.</p>'''
c='position: absolute; width: 74px; height: 74px; border: 9px solid #fff;'
k='position: absolute; width: 66px; height: 66px; border: 8px solid #fff;'
food=f'''<div style="position: absolute; left: 100px; top: 100px; width: 560px; height: 700px; border-radius: 52px; overflow: hidden"><img src="{{thali}}" alt="A thali with rice, dal, sambar and papad" style="position: absolute; left: -96px; top: -20px; width: 740px; height: 740px; object-fit: cover">
<div style="{k} left: 34px; top: 34px; border-right: 0; border-bottom: 0; border-radius: 24px 0 0 0"></div><div style="{k} left: 34px; bottom: 34px; border-right: 0; border-top: 0; border-radius: 0 0 0 24px"></div></div>
{phone(500,148,400,f'<img src="{{food}}" alt="Flowfit food screen: 61 g protein left, thali logged at 19 g" style="{IMG}">')}
<h1 style="position: absolute; left: 952px; top: 100px; margin: 0; width: 360px; font-size: 90px; line-height: 1; font-weight: 800; letter-spacing: -0.045em">Snap it.<br>Track it.</h1>
<div style="position: absolute; left: 954px; bottom: 100px; display: flex; flex-direction: column; gap: 26px"><span style="font-size: 132px; line-height: 1; font-weight: 800; letter-spacing: -0.06em">19 g</span><span style="font-size: 35px; line-height: 1.2; font-weight: 600; letter-spacing: -0.03em">protein in this thali</span></div>'''
AIM="M43.28 2.00C57.02 41.84 57.02 41.84 98.00 50.00C59.30 58.16 59.30 58.16 56.72 98.00C42.98 58.16 42.98 58.16 2.00 50.00C40.70 41.84 40.70 41.84 43.28 2.00Z";AIMM="M43.56 4.00C57.91 40.80 57.91 40.80 96.00 50.00C60.49 59.20 60.49 59.20 56.44 96.00C42.09 59.20 42.09 59.20 4.00 50.00C39.51 40.80 39.51 40.80 43.56 4.00Z"
def aim(s,a='#f4ffc2',b='#dcf25b',c='#9fb526',k='a'):return f'<svg width="{s}" height="{s}" viewBox="0 0 130 130" aria-hidden="true" style="flex: none; display: block"><defs><linearGradient id="g{k}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{a}"></stop><stop offset=".45" stop-color="{b}"></stop><stop offset="1" stop-color="{c}"></stop></linearGradient></defs><g transform="translate(0 26) scale(1.02)"><path d="{AIM}" fill="url(#g{k})"></path></g><g transform="translate(86 0) scale(.42)"><path d="{AIMM}" fill="url(#g{k})"></path></g></svg>'
INK=('#14160f','#14160f','#14160f')
H='margin: 0; font-weight: 800; letter-spacing: -0.045em; line-height: 1'
def pop(k,x,y,w,ratio,r,alt):return f'<div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {round(w*ratio)}px; border-radius: {r}px; overflow: hidden; background: #26281a; box-shadow: 0 34px 70px rgba(20,24,4,.4), 0 8px 20px rgba(20,24,4,.28)"><img src="{{{k}}}" alt="{alt}" style="position: absolute; left: -4px; top: -4px; width: calc(100% + 8px); height: calc(100% + 8px)"></div>'
log=f"""{phone(140,112,440,f'<img src="{{w1}}" alt="Flowfit during a workout: set 1 ticked, rest timer running" style="{IMG}">')}
{pop('row',100,630,800,.1752,42,'Set 1, 45 kg by 8, ticked')}
<h1 style="position: absolute; left: 650px; top: 96px; width: 660px; font-size: 140px; {H}">One tap<br>per set.</h1>
<p style="position: absolute; left: 658px; top: 414px; margin: 0; width: 640px; font-size: 39px; line-height: 1.24; font-weight: 600; letter-spacing: -0.03em">Your weight is already filled in.<br>Rest starts by itself.</p>"""
star='<svg width="62" height="62" viewBox="0 0 24 24" aria-hidden="true" style="flex: none"><path d="M9.5 4.5c.9 4.6 2.4 6.1 7 7-4.600.9-6.100 2.4-7 7-.9-4.600-2.400-6.100-7-7 4.600-.9 6.100-2.400 7-7z" fill="#14160f"></path><path d="M18.500 2c.4 2.200 1.100 2.900 3.300 3.300-2.200.4-2.900 1.100-3.300 3.300-.4-2.200-1.100-2.900-3.300-3.300 2.200-.4 2.900-1.100 3.300-3.300z" fill="#14160f"></path></svg>'
ai=f"""{phone(858,112,430,f'<img src="{{ai}}" alt="Flowfit workout with an extra set added by the AI" style="{IMG}">')}
<div style="position: absolute; left: 96px; top: 78px">{aim(110,k='c')}</div>
<h1 style="position: absolute; left: 98px; top: 204px; width: 720px; font-size: 86px; color: #fff; {H}">AI adds a set<br>when you’ve<br>got more.</h1>
<div style="position: absolute; left: 450px; top: 500px; width: 850px; height: 150px; box-sizing: border-box; padding: 0 30px 0 44px; border-radius: 50px; border: 4px solid #8f9a3c; background: #20221b; color: #fff; display: flex; align-items: center; gap: 40px; font-family: Inter, sans-serif; box-shadow: 0 34px 70px rgba(0,0,0,.55)"><span style="font-size: 40px; font-weight: 500; color: #a9ad9d">Extra</span><span style="font-size: 50px; font-weight: 600; letter-spacing: -0.02em">45 kg × 8</span><span style="font-size: 38px; font-weight: 500; color: #a9ad9d">1 rep left</span><span style="margin-left: auto; width: 100px; height: 100px; box-sizing: border-box; border-radius: 50%; border: 5px solid #dcf25b; background: #12130f"></span></div>
<div style="position: absolute; left: 100px; top: 678px; width: 800px; box-sizing: border-box; padding: 20px 36px 22px 28px; border-radius: 46px 46px 46px 14px; background: #dcf25b; display: flex; gap: 22px; align-items: center; box-shadow: 0 30px 60px rgba(0,0,0,.5)">{aim(66,*INK,k="d")}<p style="margin: 0; font-size: 33px; line-height: 1.22; font-weight: 600; letter-spacing: -0.03em">One more set: 45 kg × 8, rest 2 min. You still had plenty left.</p></div>"""
def bar(n,d,t):
  return f'<div style="display: flex; flex-direction: column; gap: 14px"><div style="display: flex; justify-content: space-between; font-size: 38px; line-height: 1; font-weight: 600; letter-spacing: -0.03em"><span>{n}</span><span>{d}<span style="color: #666b58">/{t} sets</span></span></div><div style="height: 16px; border-radius: 8px; background: #d8dcca"><div style="width: {min(100,round(d/t*100))}%; height: 16px; border-radius: 8px; background: #b4d11f"></div></div></div>'
body=f"""<img src="{{body}}" alt="A body with every trained muscle lit up in lime" style="position: absolute; left: -70px; top: 28px; width: 860px; height: auto">
<h1 style="position: absolute; left: 736px; top: 84px; width: 640px; font-size: 102px; {H}">See what you trained.</h1>
<div style="position: absolute; left: 744px; bottom: 80px; width: 576px; display: flex; flex-direction: column; gap: 34px">{bar('Chest',6,10)}{bar('Back',6,10)}{bar('Shoulders',9,8)}{bar('Legs',15,12)}</div>"""
def ic(p,s=30,f='none'):return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="{f}" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
def rnd(x,y,p,bg='rgba(0,0,0,.55)',st='#fff'):return f'<div style="position: absolute; left: {x}px; top: {y}px; width: 58px; height: 58px; border-radius: 50%; background: {bg}; display: flex; align-items: center; justify-content: center">{ic(p).replace("#fff",st)}</div>'
UP='<path d="M7 11v9H4v-9zM7 11l4-7c1.500 0 2.500 1 2.300 2.500L12.800 10H18a2 2 0 0 1 2 2.300l-1 6a2 2 0 0 1-2 1.700H7"></path>'
def reel(x,y,w,h,k,alt,iw,ix,iy,rot,front):
  ui=''
  if front:ui=(f'<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 300px; background: linear-gradient(transparent, rgba(0,0,0,.78))"></div>'+rnd(22,22,UP,'#dcf25b','#14160f')+rnd(90,22,f'<g transform="rotate(180 12 12)">{UP}</g>')+rnd(w-80,22,'<path d="M6 6l12 12M18 6 6 18"></path>')
   +f'<div style="position: absolute; left: {w//2-62}px; top: {h//2-62}px; width: 124px; height: 124px; border-radius: 50%; background: rgba(255,255,255,.94); display: flex; align-items: center; justify-content: center"><svg width="58" height="58" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15a1 1 0 0 0 1.500.9l12-7.500a1 1 0 0 0 0-1.800l-12-7.500A1 1 0 0 0 7 4.500z" fill="#14160f"></path></svg></div>'
   +f'<div style="position: absolute; right: 20px; top: {h//2-52}px; display: flex; flex-direction: column; gap: 12px"><i style="width: 9px; height: 26px; border-radius: 5px; background: #fff"></i><i style="width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.5)"></i><i style="width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.5)"></i><i style="width: 9px; height: 9px; border-radius: 50%; background: rgba(255,255,255,.5)"></i></div>'
   +f'<p style="position: absolute; left: 28px; bottom: 74px; margin: 0; width: {w-56}px; color: #fff; font-size: 36px; line-height: 1.1; font-weight: 700; letter-spacing: -0.03em">Chest press,<br>step by step</p><div style="position: absolute; left: 28px; right: 28px; bottom: 38px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.3)"><div style="width: 38%; height: 8px; border-radius: 4px; background: #fff"></div><div style="position: absolute; left: calc(38% - 11px); top: -7px; width: 22px; height: 22px; border-radius: 50%; background: #fff"></div></div>')
  dim='' if front else '<div style="position: absolute; inset: 0; background: rgba(13,15,10,.34)"></div>'
  return f'<div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {h}px; border-radius: 48px; overflow: hidden; transform: rotate({rot}deg); background: radial-gradient(circle at 50% 34%, #4b5136, #171a11 72%); box-shadow: 0 40px 80px rgba(20,24,4,.42), 0 10px 24px rgba(20,24,4,.28)"><img src="{{{k}}}" alt="{alt}" style="position: absolute; left: {ix}px; top: {iy}px; width: {iw}px; height: auto">{dim}{ui}</div>'
shorts=f"""{reel(640,176,300,534,'backb','Back exercise video',480,-90,8,-9,0)}
{reel(966,176,300,534,'legs','Leg exercise video',402,-51,50,9,0)}
{reel(756,100,394,700,'chest','Chest press video in the Shorts player',660,-133,16,0,1)}
<h1 style="position: absolute; left: 95px; top: 96px; width: 520px; font-size: 104px; {H}">Stuck?<br>Watch a Short.</h1>
<p style="position: absolute; left: 102px; bottom: 100px; margin: 0; width: 440px; font-size: 36px; line-height: 1.2; font-weight: 600; letter-spacing: -0.03em">YouTube Shorts for<br>every exercise, right<br>inside the app.</p>"""
def tile(x,y,w,h,bg,inner):return f'<div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; height: {h}px; border-radius: 40px; overflow: hidden; background: {bg}">{inner}</div>'
T='position: absolute; margin: 0; font-weight: 800; letter-spacing: -0.045em; line-height: 1.02'
def srow(x,y,l,w,done,tail=''):
  c='<span style="margin-left: auto; width: 90px; height: 90px; border-radius: 50%; background: #dcf25b; display: flex; align-items: center; justify-content: center"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#14160f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"></path></svg></span>' if done else '<span style="margin-left: auto; width: 90px; height: 90px; box-sizing: border-box; border-radius: 50%; border: 5px solid #dcf25b"></span>'
  return f'<div style="position: absolute; left: {x}px; top: {y}px; width: 948px; height: 140px; box-sizing: border-box; padding: 0 26px 0 42px; border-radius: 46px; {"" if done else "border: 4px solid #8f9a3c; "}background: {"#2a2d1b" if done else "#1c1e16"}; color: #fff; display: flex; align-items: center; gap: 36px; font-family: Inter, sans-serif; box-shadow: 0 26px 50px rgba(20,24,4,.3)"><span style="width: 110px; font-size: 40px; font-weight: 500; color: #b4b8a6">{l}</span><span style="font-size: 56px; font-weight: 600; letter-spacing: -0.02em">{w}</span>{tail}{c}</div>'
def elbow(x,y):return f'<div style="position: absolute; left: {x}px; top: {y}px; width: 66px; height: 102px; box-sizing: border-box; border-left: 8px solid #14160f; border-bottom: 8px solid #14160f; border-radius: 0 0 0 34px"></div>'
drop=f"""<h1 style="position: absolute; left: 94px; top: 92px; width: 1210px; font-size: 112px; {H}">Drop sets, one tap.</h1>
<p style="position: absolute; left: 102px; top: 222px; margin: 0; width: 1190px; font-size: 38px; line-height: 1.2; font-weight: 600; letter-spacing: -0.03em">The lighter weight and reps are filled in for you.</p>
{elbow(166,460)}{elbow(292,620)}
{srow(100,328,'Set 4','45 kg × 8',1)}{srow(226,488,'Drop','32.5 kg × 6',1)}{srow(352,648,'Drop','25 kg × 5',0,'<span style="font-size: 40px; font-weight: 500; color: #b4b8a6">all out</span>')}"""
def lab(x,b,w,s,c,h):return f'<p style="{T}; left: {x}px; bottom: {b}px; width: {w}px; font-size: {s}px; color: {c}">{h}</p>'
def chip(h):return f'<span style="padding: 13px 22px 14px; border-radius: 999px; background: #14160f; color: #fff; font-size: 25px; line-height: 1.2; font-weight: 600; letter-spacing: -0.02em">{h}</span>'
X=[20,364,708,1052];Y=[20,312,604];W=328;V=276
more=(tile(X[0],Y[0],672,V,'#dcf25b',f'<div style="position: absolute; left: 30px; top: 22px">{aim(84,*INK,k="e")}</div><h1 style="{T}; left: 132px; top: 38px; width: 520px; font-size: 58px">Ask your AI coach.</h1><div style="position: absolute; left: 32px; bottom: 30px; width: 620px; display: flex; flex-wrap: wrap; gap: 12px">{chip("What should I focus on this week?")}{chip("Is my plan balanced?")}</div>')
 +tile(X[2],Y[0],W,V,'#222',f'<img src="{{thali}}" alt="A thali" style="position: absolute; left: 0; top: -30px; width: 328px; height: 328px; object-fit: cover"><div style="position: absolute; inset: 0; background: linear-gradient(transparent 20%, rgba(0,0,0,.82))"></div><div style="position: absolute; left: 22px; top: 18px; width: 66px; height: 66px; border-radius: 50%; background: rgba(13,15,10,.82); display: flex; align-items: center; justify-content: center">{aim(42,k="f")}</div>'+lab(26,24,290,40,'#fff','AI counts your food.'))
 +tile(X[3],Y[0],W,568,'#000',f'<img src="{{streak}}" alt="An 18 workout streak" style="position: absolute; left: -46px; top: -26px; width: 420px; height: auto; -webkit-mask-image: linear-gradient(#000 93%, transparent); mask-image: linear-gradient(#000 93%, transparent)">'+lab(28,28,280,40,'#fff','Rest days don’t break it.'))
 +tile(X[0],Y[1],W,568,'#eef1e4',f'<img src="{{body}}" alt="Trained muscles lit up in lime" style="position: absolute; left: -26px; top: 18px; width: 380px; height: auto"><div style="position: absolute; left: 0; right: 0; bottom: 0; height: 230px; background: linear-gradient(rgba(238,241,228,0), #eef1e4 52%)"></div>'+lab(28,28,290,42,'#14160f','See what you trained.'))
 +tile(X[1],Y[1],W,V,'#20231a',f'<p style="{T}; left: 26px; top: 30px; font-size: 96px; color: #dcf25b">+13%</p>'+lab(28,28,280,36,'#fff','Know you’re getting stronger.'))
 +tile(X[2],Y[1],W,V,'#d9f0fb',f'<img src="{{how}}" alt="Machine chest press, how to do it" style="position: absolute; left: 150px; top: 14px; width: 170px; height: auto"><div style="position: absolute; left: 0; right: 0; bottom: 0; height: 124px; background: linear-gradient(rgba(217,240,251,0), #d9f0fb 26%)"></div>'+lab(26,24,290,40,'#14160f','Every move, shown.'))
 +tile(X[1],Y[2],W,V,'#dcf25b',f'<div style="position: absolute; left: 28px; top: 30px; display: flex; align-items: center; gap: 18px"><svg width="76" height="76" viewBox="0 0 76 76" fill="none" stroke-width="11" stroke-linecap="round" aria-hidden="true"><circle cx="38" cy="38" r="31" stroke="rgba(20,22,15,.18)"></circle><path d="M38 7a31 31 0 1 1-29 20" stroke="#14160f"></path></svg><span style="font-size: 70px; line-height: 1; font-weight: 800; letter-spacing: -0.05em">1:58</span></div>'+lab(28,28,280,31,'#14160f','Rest timer on your lock screen.'))
 +tile(X[2],Y[2],W,V,'#20231a',f'<svg width="88" height="88" viewBox="0 0 24 24" fill="none" stroke="#dcf25b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="position: absolute; left: 26px; top: 28px"><path d="M4 4l16 16M8.500 16.200a5 5 0 0 1 7 0M5.200 12.700a10 10 0 0 1 4.300-2.400M2 9a15 15 0 0 1 4.200-2.700M10.800 5a15 15 0 0 1 11.200 4M15.500 10.600a10 10 0 0 1 3.300 2.100M12 20h.01"></path></svg>'+lab(28,28,280,40,'#fff','Works with no internet.'))
 +tile(X[3],Y[2],W,V,'#cfd6b8',f'<div style="position: absolute; left: 150px; top: 26px; width: 210px; height: 420px; border-radius: 34px; overflow: hidden; border: 7px solid #14160f; box-sizing: border-box; background: #fff"><img src="{{lhome}}" alt="Flowfit home screen in light mode" style="position: absolute; left: 0; top: -104px; width: 196px; height: auto"></div>'+lab(26,28,130,42,'#14160f','Dark or light.')))
K=.9
more=re.sub(r'(-?\d+(?:\.\d+)?)px',lambda m:f'{round(float(m[1])*K,1):g}px',more);more=re.sub(r'<svg width="(\d+)" height="(\d+)"',lambda m:f'<svg width="{round(int(m[1])*K)}" height="{round(int(m[2])*K)}"',more)
more=f'<div style="position: absolute; left: 70px; top: 45px; width: 1260px; height: 810px">{more}</div>'
B={'Main':('Flowfit cover','#dcf25b',cover.replace('{push}','{push2}')),'Food':('Food photo','#dcf25b',food),'Log':('Log a set','#eef1e4',log),'Drop':('Drop sets','#dcf25b',drop),'Coach':('AI coach','#1a1d13',ai),'Shorts':('YouTube Shorts','#dcf25b',shorts),'More':('More features','#0d0f0a',more)}
import sys
U=json.load(open('urls.json')) if len(sys.argv)>1 else {k:f'up/{v}.webp' for k,v in dict(push2='push2',home='home-ui',thali='thali',food='food',w1='w1',row='row',ai='ai4',xrow='xrow',chest='chest',backb='backb',body='body',legs='legs',streak='streak',how='how3',plan='plan',lhome='lhome').items()}
for n,(t,bg,b) in B.items():
  h=page(t,bg,b)
  for k,v in U.items():h=h.replace('{'+k+'}',v)
  open(f'project/{n}.dc.html' if len(sys.argv)>1 else f'{n}.html','w').write(h)
