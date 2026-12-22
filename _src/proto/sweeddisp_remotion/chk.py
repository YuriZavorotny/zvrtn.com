import cv2,sys,numpy as np
# flag frames that differ sharply from both neighbours or lose large areas between consecutive frames
for f in sys.argv[1:]:
    c=cv2.VideoCapture(f); L=[]
    while 1:
        ok,im=c.read()
        if not ok: break
        L.append(cv2.resize(im,(0,0),fx=.1,fy=.1,interpolation=cv2.INTER_AREA).astype(np.int16))
    A=np.array(L); d=np.abs(np.diff(A,axis=0)).max(3); big=(d>60).mean((1,2)); 
    bl=[]
    for i in range(1,len(A)-1):
        a=np.abs(A[i]-A[i-1]).max(2); b=np.abs(A[i]-A[i+1]).max(2); n=np.abs(A[i-1]-A[i+1]).max(2); s=((a>40)&(b>40)&(n<25)).mean()
        if s>.004: bl.append((i,round(float(s),3)))
    print(f.split('/')[-1],len(A),'blink',bl[:12],len(bl),'jump',[(int(i),round(float(big[i]),2)) for i in np.where(big>.06)[0]][:14])
