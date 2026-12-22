import cv2,numpy as np,subprocess,sys
S='/home/claude/zvrtn.com/v/'
x0,x1,y0,y1,R,r=300,789,68,1128,66,24
def mask(rad):
    k=8; m=np.zeros(((y1-y0)*k,(x1-x0)*k),np.uint8); q=rad*k; h,w=m.shape
    cv2.rectangle(m,(q,0),(w-q-1,h-1),255,-1); cv2.rectangle(m,(0,q),(w-1,h-q-1),255,-1)
    for c in ((q,q),(w-q-1,q),(q,h-q-1),(w-q-1,h-q-1)): cv2.circle(m,c,q,255,-1)
    return cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)
new=mask(r).astype(np.float32)/255; H,W=new.shape
mx,my=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
for x in range(W):
    dx=R-x if x<R else (x-(W-1-R) if x>W-1-R else 0)
    if dx<=0: continue
    e=int(np.ceil(R-np.sqrt(max(0,R*R-min(dx,R)**2))))+4
    my[:e,x]=e; my[H-e:,x]=H-1-e
al=new[...,None]
def go(n,test=False):
    c=cv2.VideoCapture(S+n+'.mp4'); fps=c.get(5)
    if test is not False: c.set(1,test); ok,im=c.read(); return one(im)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','2000x1196','-r',str(fps),'-i','-','-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','/home/claude/rem/out/'+n+'.mp4'],stdin=subprocess.PIPE)
    f=0
    while 1:
        ok,im=c.read()
        if not ok: break
        o=one(im)
        if f==0: cv2.imwrite('/home/claude/rem/out/'+n+'.jpg',o,[1,90])
        p.stdin.write(o.tobytes()); f+=1
    p.stdin.close(); p.wait(); print(n,f)
def one(im):
    roi=im[y0:y1,x0:x1]; fil=cv2.remap(roi,mx,my,cv2.INTER_NEAREST)
    # only corner boxes change
    for ys in (slice(0,R),slice(H-R,H)):
        for xs in (slice(0,R),slice(W-R,W)):
            a=al[ys,xs]; roi[ys,xs]=(fil[ys,xs]*a+roi[ys,xs]*(1-a)).astype(np.uint8)
    return im
if __name__=='__main__':
    if len(sys.argv)>1:
        a=[go(n,f)[40:1160,280:810] for n,f in (('prem-join',400),('prem-live',400),('prem-cancel',405),('prem-cancel',607),('prem-join',0))]; cv2.imwrite('/tmp/a.png',np.hstack(a))
    else:
        for n in ('prem-join','prem-live','prem-cancel'): go(n)
