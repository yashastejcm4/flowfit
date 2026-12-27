import numpy as np,cv2,json,os
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from PIL import Image
ID=json.load(open('ids.json'));Z=3;W,H=424,1182
O='/home/claude/bod/out/';os.makedirs(O+'body',exist_ok=True);os.makedirs(O+'muscles/tint',exist_ok=True)
G=[('chest',),('frontDelt','sideDelt','rearDelt'),('biceps','brachialis','brachiorad','flex','ext'),('triceps',),('traps','lats','upperBack','teres','lowerBack'),('abs','obliques','serratus'),('quads','hams','glutes','glutmed','adductors','hipflex','sart','tfl','calves','soleus','shins','peron')]
V={}
for n in('front','side','back'):
    im=cv2.imread(n+'.png',-1);g=im[:,:,0].astype(np.uint8);lab=np.load(n+'.npy')
    for x,y in {'front':[(141,311),(281,311)],'side':[(185,312)],'back':[]}[n]:
        m=np.zeros_like(g);cv2.circle(m,(x,y),8,255,-1);sm=cv2.GaussianBlur(cv2.inpaint(g,m,9,cv2.INPAINT_TELEA),(0,0),1.2);k=cv2.GaussianBlur(m,(0,0),1.5)/255.;g=(g*(1-k)+sm*k).astype(np.uint8)
    f=g.astype(np.float32)
    h,w=g.shape
    if n=='front': # plain, flat front
        yy,xx=np.mgrid[0:h,0:w];k=np.clip(1-((xx-211)/46.)**2-((yy-572)/40.)**2,0,1);k=np.clip(k*2.2,0,1);k=cv2.GaussianBlur(k.astype(np.float32),(0,0),5)
        flat=np.clip(118-(yy-530)*.62,50,130);f=f*(1-k*.86)+flat*k*.86
    # twice as big and a touch crisper
    a=im[:,:,3];f2=cv2.resize(f,(w*2,h*2),interpolation=cv2.INTER_LANCZOS4);f2=f2+.55*(f2-cv2.GaussianBlur(f2,(0,0),2.2));a2=cv2.resize(a,(w*2,h*2),interpolation=cv2.INTER_CUBIC)
    a2=np.clip((a2.astype(np.float32)-40)*255/190,0,255)
    f2=np.clip((f2-128)*1.08+126,0,255)
    ox=(W-w)//2;B=np.zeros((H*2,W*2,4),np.uint8);B[:h*2,ox*2:ox*2+w*2,:3]=f2[:,:,None].astype(np.uint8);B[:h*2,ox*2:ox*2+w*2,3]=a2.astype(np.uint8)
    L=np.zeros((H*2,W*2),np.uint8);L[:h*2,ox*2:ox*2+w*2]=cv2.resize(lab,(w*2,h*2),interpolation=cv2.INTER_NEAREST);V[n]=(B,L)
    # depth: the outline blown up like a balloon, plus a little from the light
    s=4;m=cv2.resize(B[:,:,3],(W//s,H//s),interpolation=cv2.INTER_AREA)>100;idx=-np.ones(m.shape,int);idx[m]=np.arange(m.sum());ys,xs=np.nonzero(m);r=[];c=[];d=[]
    N=len(ys)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        y2,x2=ys+dy,xs+dx;ok=(y2>=0)&(y2<m.shape[0])&(x2>=0)&(x2<m.shape[1]);q=np.full(N,-1);q[ok]=idx[y2[ok],x2[ok]];z=q>=0;r+=list(np.arange(N)[z]);c+=list(q[z]);d+=[-1]*z.sum()
    r+=range(N);c+=range(N);d+=[4]*N
    u=spsolve(coo_matrix((d,(r,c)),shape=(N,N)).tocsr(),np.ones(N));D=np.zeros(m.shape,np.float32);D[m]=np.sqrt(np.maximum(u,0));D/=D.max()
    lum=cv2.resize(cv2.GaussianBlur(B[:,:,0].astype(np.float32),(0,0),7),(W//s,H//s))/255.;D=np.clip(D+(lum-.5)*.10*m,0,1);D=cv2.GaussianBlur(D,(0,0),1.1)
    mw,mh=318,886
    def ch(names):return cv2.GaussianBlur(cv2.resize(np.isin(L,[ID[k] for k in names]).astype(np.float32),(mw,mh),interpolation=cv2.INTER_AREA),(0,0),.7)*255
    P=[ch(x) for x in G]+[cv2.resize(D,(mw,mh),interpolation=cv2.INTER_CUBIC)*255,np.zeros((mh,mw))]
    T=np.concatenate([np.dstack(P[i:i+3]) for i in(0,3,6)],1).clip(0,255).astype(np.uint8)
    Image.fromarray(T).save(O+f'body/{n}-m.webp',lossless=True,method=6)
    Image.fromarray(cv2.cvtColor(cv2.resize(B,(W*3//2,H*3//2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGRA2RGBA)).save(O+f'body/{n}.webp',quality=88,method=6)
# the 29 close pictures: [file, view, parts, centre x, centre y, size]
F,Sd,Bk='front','side','back'
PIC=[('pectoralis-major',F,['chest'],219,290,250),('anterior-deltoid',F,['frontDelt'],219,275,330),('lateral-deltoid',Sd,['sideDelt'],200,285,220),('posterior-deltoid',Bk,['rearDelt'],213,275,350),('latissimus-dorsi',Bk,['lats'],213,365,300),('rhomboids',Bk,['upperBack','teres'],213,290,280),('infraspinatus-teres-minor',Bk,['teres'],213,290,280),('trapezius',Bk,['traps'],213,265,300),('erector-spinae',Bk,['lowerBack'],213,440,260),
('biceps-brachii',F,['biceps'],85,365,215),('brachialis',Sd,['brachialis'],215,365,190),('brachioradialis',F,['brachiorad'],70,470,215),('forearm-flexors',F,['flex','brachiorad'],70,485,240),('forearm-extensors',Bk,['ext'],70,480,240),('triceps-brachii',Bk,['triceps'],80,350,220),
('rectus-abdominis',F,['abs'],219,430,270),('obliques',F,['obliques'],219,440,250),('transverse-abdominis',F,['obliques','abs'],219,470,260),('serratus-anterior',F,['serratus'],219,370,250),('gluteus-maximus',Bk,['glutes'],213,565,280),('gluteus-medius',Bk,['glutmed'],213,530,290),('hip-flexors',F,['hipflex'],217,560,260),
('quadriceps',F,['quads'],217,680,320),('hamstrings',Bk,['hams'],213,725,310),('gastrocnemius',Bk,['calves'],213,905,320),('soleus',Bk,['soleus'],213,985,320),('tibialis-anterior',F,['shins'],216,960,320),('adductors',F,['adductors','hipflex'],217,645,280),('abductors',Bk,['tfl','glutmed'],213,570,310)]
R=224
for f,n,pt,cx,cy,sz in PIC:
    B,L=V[n];x0,y0,s=int((cx-sz/2)*2),int((cy-sz/2)*2),int(sz*2);pad=700
    b=cv2.copyMakeBorder(B,pad,pad,pad,pad,cv2.BORDER_CONSTANT);m=cv2.copyMakeBorder((np.isin(L,[ID[k] for k in pt])*255).astype(np.uint8),pad,pad,pad,pad,cv2.BORDER_CONSTANT)
    if f=='transverse-abdominis':yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]];m[yy<pad+915+((xx-pad-438)/150.)**2*60]=0
    q=lambda a:cv2.resize(a[pad+y0:pad+y0+s,pad+x0:pad+x0+s],(R,R),interpolation=cv2.INTER_AREA)
    c=q(b).astype(np.float32);pre=q((b[:,:,:3].astype(np.float32)*(b[:,:,3:]/255.)));al=c[:,:,3:]/255.;c[:,:,:3]=np.where(al>.01,pre/np.maximum(al,.01),0)
    t=cv2.GaussianBlur(q(m).astype(np.float32),(0,0),.6);c[:,:,:3]=np.clip(c[:,:,:3]*(1+.0*t[:,:,None]/255),0,255)
    Image.fromarray(c.clip(0,255).astype(np.uint8)).save(O+f'muscles/{f}.webp',quality=90,method=6)
    Image.fromarray(np.dstack([t]*3).astype(np.uint8)).save(O+f'muscles/tint/{f}.webp',lossless=True,method=6)
# look
A=np.array([220,242,91.]);th=[]
for f,*_ in PIC:
    b=np.array(Image.open(O+f'muscles/{f}.webp').convert('RGBA')).astype(np.float32);t=np.array(Image.open(O+f'muscles/tint/{f}.webp').convert('L'))/255.
    k=b[:,:,0]/b[:,:,0][t>.5].mean();c=np.where(k[:,:,None]<=1,A*k[:,:,None],A+(255-A)*np.minimum(1,(k[:,:,None]-1)*1.5));o=b[:,:,:3]*(1-t[:,:,None])+c*t[:,:,None];a=b[:,:,3:]/255.;o=o*a+np.array([22,22,24])*(1-a);im=Image.fromarray(o.clip(0,255).astype(np.uint8)).resize((180,180));th.append(im)
o=Image.new('RGB',(8*188,4*188),(0,0,0))
for i,t in enumerate(th):o.paste(t,(i%8*188,i//8*188))
o.save('/tmp/pics.png')
o=Image.new('RGB',(3*424+60,900),(10,10,11));
for i,n in enumerate(('front','side','back')):
    b=Image.open(O+f'body/{n}.webp').resize((323,900));o.paste(b,(i*323,0),b)
d=Image.open(O+'body/front-m.webp').split()[1].crop((636,0,954,886));o.paste(d.convert('RGB'),(980,0));o.save('/tmp/base.png')
