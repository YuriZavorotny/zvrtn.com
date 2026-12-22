import cv2
from PIL import Image, ImageDraw, ImageFilter
FPS=30; N=408; W,H=1440,900
def shadow(w,h,r,pad=50,a=80):
    m=Image.new("L",(w+2*pad,h+2*pad),0); ImageDraw.Draw(m).rounded_rectangle((pad,pad+12,pad+w,pad+h+12),r,fill=a)
    s=Image.new("RGBA",m.size,(0,0,0,0)); s.putalpha(m.filter(ImageFilter.GaussianBlur(22))); return s
DW=800; DH=round(1196*DW/2000); PH=560; PW=round(600*PH/1300)
dsh=shadow(DW,DH,10); psh=shadow(PW,PH,int(PW*.05))
dmask=Image.new("L",(DW,DH),0); ImageDraw.Draw(dmask).rounded_rectangle((0,0,DW-1,DH-1),10,fill=255)
pmask=Image.new("L",(PW,PH),0); ImageDraw.Draw(pmask).rounded_rectangle((0,0,PW-1,PH-1),int(PW*.05),fill=255)
dx0,dy0=48,H-DH-64; px0,py0=W-PW-80,90
eo=lambda k:1-(1-k)**3; ei=lambda k:k**3
def slide(t,a,b,c,d):
    if t<a or t>d: return None
    if t<b: return eo((t-a)/(b-a))
    if t<c: return 1
    return 1-ei((t-c)/(d-c))
class Clip:
    def __init__(s,p): s.c=cv2.VideoCapture(p); s.i=-1; s.f=None
    def at(s,t):
        n=int(t*60)
        while s.i<n: ok,f=s.c.read(); s.i+=1; s.f=f if ok else s.f
        return Image.fromarray(s.f[:,:,::-1])
V='/home/claude/zvrtn.com/v/'; DC=Clip('/home/claude/rem/fin/alertw.mp4'); PC=Clip('/home/claude/rem/out/p-map.mp4')
gray=Image.new("RGB",(W,H),(236,235,232))
for f in range(N):
    t=f/FPS; im=Image.open(f"m{f:04d}.jpg").convert("RGB")
    if t<0.7: im=Image.blend(Image.new('RGB',(W,H),(0,0,0)),im,t/0.7)
    im=im.convert("RGBA")
    k=slide(t,3.2,4.1,10.5,11.3)
    if k is not None:
        x=round(-DW-60+(dx0+DW+60)*k)
        card=DC.at(1.9+(t-3.2)*.98).resize((DW,DH),Image.LANCZOS)
        im.alpha_composite(dsh,(x-50,dy0-50)); im.paste(card,(x,dy0),dmask)
    k=slide(t,4.4,5.3,10.7,11.5)
    if k is not None:
        x=round(W+60+(px0-W-60)*k)
        card=PC.at(.5+(t-4.4)*.95).resize((PW,PH),Image.LANCZOS)
        im.alpha_composite(psh,(x-50,py0-50)); im.paste(card,(x,py0),pmask)
    im=im.convert("RGB")
    if t>12.4: im=Image.blend(im,Image.new("RGB",(W,H),(0,0,0)),min(1,(t-12.4)/0.9))
    im.resize((1152,720),Image.LANCZOS).save(f"c{f:04d}.jpg",quality=92)
