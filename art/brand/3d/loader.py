"""Flowfit loading loop. python3 loader.py outdir [--px 480] [--samples 40] [--only 0,30,60]"""
import sys, os, math, argparse
q=argparse.ArgumentParser(); q.add_argument('dir'); q.add_argument('--px',type=int,default=480); q.add_argument('--samples',type=int,default=40)
q.add_argument('--only',default=''); q.add_argument('--size',type=float,default=17.5); q.add_argument('--blend',default='')
q.add_argument('--part',default='0/1'); A=q.parse_args()
here=os.path.dirname(os.path.abspath(__file__))
sys.argv=['logo3d.py',A.dir+'/x.png','--w',str(A.px),'--h',str(A.px),'--samples',str(A.samples),'--size',str(A.size),'--yaw=-30','--pitch=-10','--edge','.95','--key','4700','--norender']
exec(compile(open(here+'/logo3d.py').read().replace('__file__','"%s/logo3d.py"'%here),'logo3d','exec'))
FPS=60; T=2.6; N=round(FPS*T); STEP=1.05      # STEP: how far apart neighbouring plates slide
def ease(x,p=2.6):                              # soft start, soft stop
    x=min(1,max(0,x)); return x**p/(x**p+(1-x)**p)
def land(x):                                    # leaves softly, arrives fast then settles, no bounce
    x=min(1,max(0,x)); return ease(x**.72,2.0)
OPEN0,OPEN=.10,.62; C0,CS,CL=.66,.21,.46        # opening start/length, first plate back, stagger, length
def apart(i,t): return ease((t-OPEN0)/OPEN)*(1-land((t-C0-(i-1)*CS)/CL)) if i else 0.0
def pose(t):
    t%=T; o=[apart(i,t) for i in range(6)]
    # offsets add up from the front, so plates can never pass through each other
    off=[STEP*i*o[i] for i in range(6)]
    mid=sum(off)/6
    push=sum(.05*math.exp(-((t-(C0+(i-1)*CS+CL*.72))/.06)**2) for i in range(1,6))
    wide=ease((t-OPEN0)/OPEN)*(1-ease((t-C0-.1)/1.2))
    end=C0+4*CS+CL; g=(t-end+.12)/(T-end+.22)
    return off,mid,push,wide,g
base=[bpy.data.objects[f'Plate {i+1}'].location.z for i in range(6)]
b=[n for n in N_ if n.type=='BSDF_PRINCIPLED'][0]
# light that crosses the face
gl=N_.new('ShaderNodeValue'); gl.name='Light position'
dot=N_.new('ShaderNodeVectorMath'); dot.operation='DOT_PRODUCT'; dot.inputs[1].default_value=(.94,-.34,0)
sub=N_.new('ShaderNodeMath'); sub.operation='SUBTRACT'
dv=N_.new('ShaderNodeMath'); dv.operation='DIVIDE'; dv.inputs[1].default_value=1.5
sq=N_.new('ShaderNodeMath'); sq.operation='POWER'; sq.inputs[1].default_value=2
ab=N_.new('ShaderNodeMath'); ab.operation='ABSOLUTE'
ng=N_.new('ShaderNodeMath'); ng.operation='MULTIPLY'; ng.inputs[1].default_value=-1
ex=N_.new('ShaderNodeMath'); ex.operation='EXPONENT'
ma=N_.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=.5
L_.new(tc.outputs['Object'],dot.inputs[0]); L_.new(dot.outputs['Value'],sub.inputs[0]); L_.new(gl.outputs[0],sub.inputs[1])
L_.new(sub.outputs[0],dv.inputs[0]); L_.new(dv.outputs[0],ab.inputs[0]); L_.new(ab.outputs[0],sq.inputs[0]); L_.new(sq.outputs[0],ng.inputs[0]); L_.new(ng.outputs[0],ex.inputs[0])
L_.new(ex.outputs[0],ma.inputs[0]); L_.new(ml.outputs[0],ma.inputs[2]); L_.new(ma.outputs[0],b.inputs['Emission Strength'])
for f in range(-2,N+3):
    off,mid,push,wide,g=pose(f/FPS)
    for i in range(6):
        o=bpy.data.objects[f'Plate {i+1}']; o.location.z=base[i]-off[i]+mid*.85+push; o.keyframe_insert('location',index=2,frame=f)
    pivot.rotation_euler.z=math.radians(-30-9*wide); pivot.keyframe_insert('rotation_euler',index=2,frame=f)
    gl.outputs[0].default_value=-10+20*min(1,max(0,g)); gl.outputs[0].keyframe_insert('default_value',frame=f)
S.frame_start=0; S.frame_end=N-1; S.render.fps=FPS
S.render.use_motion_blur=True; S.render.motion_blur_shutter=.6; S.render.use_persistent_data=True
if A.blend: S.render.filepath='//frames/'; bpy.ops.wm.save_as_mainfile(filepath=A.blend)
os.makedirs(A.dir,exist_ok=True); k,n=map(int,A.part.split('/'))
fr=[int(x) for x in A.only.split(',')] if A.only else [f for f in range(N) if f%n==k]
for f in fr:
    out=f'{A.dir}/{f:04d}.png'
    if os.path.exists(out): continue
    S.frame_set(f); S.render.filepath=out; bpy.ops.render.render(write_still=True)
print('FRAMES',N)
