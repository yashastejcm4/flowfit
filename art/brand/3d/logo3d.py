"""Flowfit logo in 3D: the F as a stack of plates. Needs Blender's Python module (pip install bpy) and opencv-python; make a folder named out here first.
The still behind logo-3d.webp: python3 logo3d.py out/logo.png --w 2048 --h 2048 --samples 160 --size 18 --yaw=-30 --pitch=-10 --edge .95 --key 4700
The loading loop: loader.py. The flat logo uses the same camera: logoView in src/js/01e-logo.js."""
import bpy, math, sys, argparse
from mathutils import Vector
p=argparse.ArgumentParser()
p.add_argument('out'); p.add_argument('--w',type=int,default=640); p.add_argument('--h',type=int,default=640)
p.add_argument('--samples',type=int,default=48); p.add_argument('--yaw',type=float,default=28)
p.add_argument('--pitch',type=float,default=14); p.add_argument('--open',type=float,default=1.0)
p.add_argument('--key',type=float,default=5200); p.add_argument('--ob',default='0,0',help='camera moved sideways,up while the face stays undistorted'); p.add_argument('--edge',type=float,default=.8); p.add_argument('--alpha',action='store_true'); p.add_argument('--size',type=float,default=17.5)
p.add_argument('--blend',default=''); p.add_argument('--norender',action='store_true')
a=p.parse_args([x for x in sys.argv[1:] if x!='--'])

R3=math.sqrt(3)/2; CX,CY=5.966,4.347; RAD=1/3
C=[(0,0),(12,0),(10,4),(5,4),(11,8),(8,8),(6,12)]
C=[Vector((x-CX,-(y*R3-CY))) for x,y in C]
def outline(steps=14):
    pts=[]; n=len(C)
    for i in range(n):
        P,A,B=C[i],C[i-1],C[(i+1)%n]
        u=(A-P).normalized(); v=(B-P).normalized()
        half=u.angle(v)/2; d=RAD/math.tan(half)
        c=P+(u+v).normalized()*(RAD/math.sin(half))
        s,e=P+u*d-c,P+v*d-c
        a0=math.atan2(s.y,s.x); da=(math.atan2(e.y,e.x)-a0+math.pi)%(2*math.pi)-math.pi
        for k in range(steps+1):
            t=a0+da*k/steps; pts.append((c.x+RAD*math.cos(t),c.y+RAD*math.sin(t)))
    return pts
OUT=outline()
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def lin(h): 
    r=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in r)+(1,)
def mat(name,col,metal,rough,coat=0,aniso=0,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    if b is None:
        m.node_tree.nodes.clear(); b=m.node_tree.nodes.new('ShaderNodeBsdfPrincipled')
        o=m.node_tree.nodes.new('ShaderNodeOutputMaterial'); m.node_tree.links.new(b.outputs[0],o.inputs[0])
    I=b.inputs; I['Base Color'].default_value=lin(col); I['Metallic'].default_value=metal
    I['Roughness'].default_value=rough; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.12
    I['Emission Color'].default_value=lin(col); I['Emission Strength'].default_value=emit
    return m
LIME=mat('Lime','#cfe93a',0,.42,.12,emit=.12)
STEEL=mat('Dark steel','#5b605d',1,.33)
# soft edge light on the front face, painted from the distance to the edge (no hard line)
def edge_map(path,N=1536,span=14):
    import numpy as np, cv2
    P=np.array([[(x/span+.5)*N,(.5-y/span)*N] for x,y in OUT]); m=np.zeros((N,N),np.uint8)
    cv2.fillPoly(m,[np.round(P*16).astype(np.int32)],255,cv2.LINE_AA,4)
    d=cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)*span/N
    yy,xx=np.mgrid[0:N,0:N]/N; k=np.clip(1.25-(xx+yy)*.85,.12,1)
    g=(.55*np.exp(-(d/.62)**1.3)+.45*np.exp(-(d/.22)**1.3))*k
    g=cv2.GaussianBlur(g.astype(np.float32),(0,0),N/span*.05)
    cv2.imwrite(path,np.clip(g*255,0,255).astype(np.uint8))
import os
em=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out','edge.png'); edge_map(em)
FACE=mat('Lime face','#cfe93a',0,.40,.22)
nt=FACE.node_tree; N_=nt.nodes; L_=nt.links; b=[n for n in N_ if n.type=='BSDF_PRINCIPLED'][0]
tc=N_.new('ShaderNodeTexCoord'); mp=N_.new('ShaderNodeMapping'); im=N_.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(em); im.image.colorspace_settings.name='Non-Color'; im.image.pack(); im.extension='EXTEND'
mp.inputs['Scale'].default_value=(1/14,1/14,1); mp.inputs['Location'].default_value=(.5,.5,0)
ml=N_.new('ShaderNodeMath'); ml.operation='MULTIPLY_ADD'; ml.inputs[1].default_value=a.edge; ml.inputs[2].default_value=.10
L_.new(tc.outputs['Object'],mp.inputs[0]); L_.new(mp.outputs[0],im.inputs[0]); L_.new(im.outputs[0],ml.inputs[0]); L_.new(ml.outputs[0],b.inputs['Emission Strength'])
b.inputs['Emission Color'].default_value=lin('#f0ff9a')
root=bpy.data.objects.new('Logo',None); S.collection.objects.link(root)
def slab(name,z0,t,m,bev,inset=0):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
    sp=cu.splines.new('POLY'); sp.points.add(len(OUT)-1)
    for q,(x,y) in zip(sp.points,OUT): q.co=(x,y,0,1)
    sp.use_cyclic_u=True
    cu.extrude=t/2-bev; cu.bevel_depth=bev; cu.bevel_resolution=5; cu.offset=-bev-inset
    o=bpy.data.objects.new(name,cu); S.collection.objects.link(o); cu.materials.append(m)
    o.parent=root; o.location=(0,0,z0-t/2); return o
# front to back: (thickness, material, bevel, inset)
G=.17*a.open+.004
ST=[(1.15,FACE,.15,0),(.62,STEEL,.07,0),(.62,LIME,.07,0),(.62,STEEL,.07,0),(.62,LIME,.07,0),(1.0,STEEL,.1,0)]
tot=sum(s[0] for s in ST)+G*(len(ST)-1); z=tot/2
for i,(t,m,b,ins) in enumerate(ST):
    slab(f'Plate {i+1}',z,t,m,b,ins); z-=t+G
root.rotation_mode='XYZ'
# stand it up facing -Y, then turn
pivot=bpy.data.objects.new('Turn',None); S.collection.objects.link(pivot)
root.parent=pivot; root.rotation_euler=(math.pi/2,0,0)
pivot.rotation_euler=(0,0,math.radians(a.yaw))
# camera, from slightly above
cam=bpy.data.cameras.new('Cam'); cam.lens=85; co=bpy.data.objects.new('Cam',cam); S.collection.objects.link(co); S.camera=co
D=a.size*85/36; pr=math.radians(a.pitch)
co.location=(0,-D*math.cos(pr),D*math.sin(pr)); co.rotation_euler=(math.pi/2-pr,0,0)
ox,oz=map(float,a.ob.split(','))
if ox or oz:
    co.location.x+=ox; co.location.z+=oz; cam.shift_x=-ox/a.size; cam.shift_y=-oz/a.size
def area(name,loc,sx,sy,e,col=(1,1,1),aim=(0,0,0)):
    l=bpy.data.lights.new(name,'AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=col
    o=bpy.data.objects.new(name,l); S.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
area('Key top left',(-15,-17,17),7,7,a.key,aim=(-4,0,3))
area('Side strip',(-22,-2,1),5,18,1800)
area('Steel reflection left',(-19,17,-7),7,16,1500,aim=(-3,1,0))
area('Steel reflection right',(20,17,-1),5,18,4200,aim=(2,1,0))
area('Underside glow',(10,4,-18),12,4,900,(.95,1,.8),aim=(1,1,0))
area('Top strip',(-2,2,18),20,5,2600)
area('Front fill',(9,-26,-2),16,16,1300)
w=bpy.data.worlds.new('W'); S.world=w; w.use_nodes=True
bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground')
bg.inputs[0].default_value=(.012,.014,.010,1); bg.inputs[1].default_value=1
S.render.engine='CYCLES'; S.cycles.samples=a.samples; S.cycles.use_denoising=True
S.cycles.use_adaptive_sampling=True; S.cycles.max_bounces=6
S.render.film_transparent=True
S.view_settings.view_transform='Khronos PBR Neutral'
S.render.resolution_x=a.w; S.render.resolution_y=a.h; S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGBA'; S.render.filepath=a.out
if a.blend: bpy.ops.wm.save_as_mainfile(filepath=a.blend)
if not a.norender: bpy.ops.render.render(write_still=True)
