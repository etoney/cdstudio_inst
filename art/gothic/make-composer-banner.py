import numpy as np
from PIL import Image,ImageFont,ImageDraw,ImageFilter,ImageChops
import sys
FONT=sys.argv[1] if len(sys.argv)>1 else 'OldStandardTT.woff'
im=Image.open('banner.png').convert('RGB'); W,H=im.size
rng=np.random.default_rng(3)
# 1. cover STUDIO
box=(728,350,1394,480)
A=np.array(im).astype(float)
bw,bh=box[2]-box[0],box[3]-box[1]
def row(y0,y1):
    a=np.array(im.crop((box[0],y0,box[2],y1)).filter(ImageFilter.MinFilter(9))).astype(float)
    a=np.median(a,0).astype('uint8')[None]
    return np.array(Image.fromarray(a).resize((max(2,bw//40),1),Image.BOX).resize((bw,1),Image.BICUBIC)).astype(float)[0]
up=row(box[1]-14,box[1]-1);dn=row(box[3]+1,box[3]+12)
tt=np.linspace(0,1,bh)[:,None,None]
base=up[None]*(1-tt)+dn[None]*tt
S=im.crop((box[0],560,box[2],560+bh));src=np.array(S).astype(float);tex=src-np.array(S.filter(ImageFilter.GaussianBlur(12))).astype(float)
base=base+np.random.default_rng(9).normal(0,4,base.shape)
cov=Image.fromarray(base.clip(0,255).astype('uint8'))
fm=Image.new('L',cov.size,0);ImageDraw.Draw(fm).rectangle((8,6,cov.size[0]-9,cov.size[1]-7),fill=255);fm=fm.filter(ImageFilter.GaussianBlur(4))
im.paste(cov,box[:2],fm)
# 2. text mask
word='COMPOSER';x0,x1,ytop,cap=762,1352,370,88
def mask_for(size,track):
    F=ImageFont.truetype(FONT,size)
    ws=[F.getbbox(ch) for ch in word]
    tw=sum(b[2]-b[0] for b in ws)+track*(len(word)-1)
    return F,ws,tw
size=100
F=ImageFont.truetype(FONT,size); hb=F.getbbox('H'); size=int(size*cap/(hb[3]-hb[1])); F=ImageFont.truetype(FONT,size)
hb=F.getbbox('H');ws=[F.getbbox(ch) for ch in word];track=int(size*0.42)
tw=int(sum(b[2]-b[0] for b in ws)+track*(len(word)-1))
T=Image.new('L',(tw+10,int(cap*1.4)),0);d=ImageDraw.Draw(T);x=0
for ch,b in zip(word,ws):
    d.text((x-b[0],-hb[1]),ch,font=F,fill=255);x+=b[2]-b[0]+track
T=T.crop(T.getbbox());T=T.resize((x1-x0,T.size[1]),Image.LANCZOS)
M=Image.new('L',(W,H),0);M.paste(T,(x0,ytop))
print('size',size,'track',round(track,1))
Mn=np.array(M).astype(float)/255
# 3. texture
yy=np.linspace(0,1,H)[:,None]
col=np.dstack([np.full((H,W),c) for c in (0,0,0)]).astype(float)
top=np.array([240,224,192.]);bot=np.array([165,134,98.])
t=np.clip((np.arange(H)[:,None]-ytop)/cap,0,1)
basec=top*(1-t[...,None])+bot*t[...,None]
basec=np.broadcast_to(basec,(H,W,3)).copy()
def noise(scale,seed):
    r=np.random.default_rng(seed).random((H//scale+2,W//scale+2))
    return np.array(Image.fromarray((r*255).astype('uint8')).resize((W,H),Image.BICUBIC)).astype(float)/255
nz=0.5*noise(3,1)+0.3*noise(9,2)+0.2*noise(25,3)
basec*= (0.72+0.42*nz)[...,None]
cr=noise(14,5); cracks=(np.abs(cr-0.5)<0.018).astype(float)
cracks=np.array(Image.fromarray((cracks*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6))).astype(float)/255
basec*= (1-0.65*cracks)[...,None]
# bevel
B=np.array(M.filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255
em=np.roll(np.roll(B,2,0),2,1)-np.roll(np.roll(B,-2,0),-2,1)  # positive = lit edge (top-left)
basec+= (-em*110)[...,None]
basec=basec.clip(0,255)
# 4. outline, glow, shadow
D=M.filter(ImageFilter.MaxFilter(7))
glow=np.array(D.filter(ImageFilter.GaussianBlur(7))).astype(float)/255*0.55
sh=np.array(ImageChops.offset(D,4,5).filter(ImageFilter.GaussianBlur(3))).astype(float)/255*0.85
out=np.array(im).astype(float)
out=out*(1-glow[...,None])+np.array([110,14,20.])*glow[...,None]
out=out*(1-sh[...,None])
Dn=np.array(D).astype(float)/255
out=out*(1-Dn[...,None])+np.array([34,22,14.])*Dn[...,None]
out=out*(1-Mn[...,None])+basec*Mn[...,None]
res=Image.fromarray(out.clip(0,255).astype('uint8'))
res.save('composer_banner.png')
res.crop((440,330,1680,540)).save('z_comp.png')
