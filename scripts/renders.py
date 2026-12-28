#!/usr/bin/env python3
"""Turn a folder of exercise renders (id-name.mp4, 720x720) into what the app uses:
   www/img/ex/v/<name>.mp4   the looping video on the exercise page
   www/img/ex/t/<name>.webp  the small picture for lists
   src/js/07a-renders.js     the list of names that have a render
Usage: python3 scripts/renders.py <folder>   (needs ffmpeg and: pip install opencv-python-headless pillow)
An exercise finds its render by name: "Lat Pulldown" -> lat-pulldown. Names that share a render are in REN_AS (07-library.js)."""
import sys,os,re,glob,subprocess,json
from multiprocessing import Pool
import cv2,numpy as np
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V=ROOT+'/www/img/ex/v/';T=ROOT+'/www/img/ex/t/'
slug=lambda f:re.sub(r'^\d+-','',os.path.basename(f)[:-4])
def box(i):
    m=(i.max(2)>42).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    y,x=np.where(m);return (x.min(),y.min(),x.max()+1,y.max()+1) if len(x) else (0,0,i.shape[1],i.shape[0])
def one(f):
    n=slug(f)
    if not os.path.exists(V+n+'.mp4'):
        subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f,'-c:v','libx264','-preset','veryslow','-tune','animation','-crf','26','-threads','1','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-an','-movflags','+faststart',V+n+'.mp4'],check=True)
    c=cv2.VideoCapture(f);F=[]
    while True:
        ok,i=c.read()
        if not ok:break
        F.append(i)
    # the frame that says most: the low point of a squat, the high point of a lift done lying down, else late in the rep
    a,b=F[0],F[len(F)//2];A,B=box(a),box(b);ha,hb=A[3]-A[1],B[3]-B[1];lying=A[2]-A[0]>1.15*ha
    i=F[int(len(F)*.4)]
    if abs(ha-hb)>.1*max(ha,hb):i=(a if ha>hb else b) if lying else (a if ha<hb else b)
    x0,y0,x1,y1=box(i);S=i.shape[0];s=min(S,max(int(max(x1-x0,y1-y0)*1.1),int(S*.5)));cx,cy=(x0+x1)//2,(y0+y1)//2
    x=min(max(0,cx-s//2),S-s);y=min(max(0,cy-s//2),S-s)
    p=cv2.resize(i[y:y+s,x:x+s],(360,360),interpolation=cv2.INTER_AREA)
    Image.fromarray(p[:,:,::-1]).save(T+n+'.webp',quality=80,method=6)
if __name__=='__main__':
    os.makedirs(V,exist_ok=True);os.makedirs(T,exist_ok=True)
    with Pool() as p:p.map(one,sorted(glob.glob(sys.argv[1]+'/*.mp4')))
    L=sorted(x[:-4] for x in os.listdir(V) if x.endswith('.mp4'))
    open(ROOT+'/src/js/07a-renders.js','w').write('/* made by scripts/renders.py: every exercise that has our own 3D render (img/ex/v/<name>.mp4 and img/ex/t/<name>.webp) */\nconst RENDERS=new Set(('+json.dumps(' '.join(L))+").split(' '));\n")
    print(len(L),'renders')
