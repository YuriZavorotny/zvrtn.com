import cv2,numpy as np
from PIL import Image
im=cv2.imread('/tmp/fs.png'); 
mp=im[126:1724,0:2298].copy()
dark=(mp.max(2)<95).astype(np.uint8)
dark[:110,2190:]=0   # collapse button
n,l,st,c=cv2.connectedComponentsWithStats(dark,8)
mask=np.zeros_like(dark)
for i in range(1,n):
    x,y,w,h,a=st[i]
    if a<200: continue
    cn,_=cv2.findContours((l==i).astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cv2.drawContours(mask,cn,-1,1,-1); print(x+w//2,y+126+h//2,w,h,a)
cv2.circle(mask,(12,1207-126),44,1,-1)
mask=cv2.dilate(mask,np.ones((13,13),np.uint8))
sm=cv2.inpaint(mp,mask,7,cv2.INPAINT_TELEA)
sm[1005-126:1085-126,846:945]=sm[1005-126:1085-126,1000:1001]
im[126:1724,0:2298]=sm
# legend: roving is blue, as in the courier popup
reg=im[40:80,2600:2660]; g=(reg[:,:,1].astype(int)-reg[:,:,2]>50); reg[g]=(217,169,12)
cv2.imwrite('public/dbase.png',im); 
cv2.imwrite('/tmp/dbase.png',cv2.resize(im,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
