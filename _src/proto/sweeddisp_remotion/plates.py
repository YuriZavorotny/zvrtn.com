import cv2,numpy as np
D='/mnt/user-data/uploads/сдддрайвер/'; rd=lambda n: cv2.imdecode(np.fromfile(D+n+'.png',np.uint8),1)[:,:750]
names=['Order map Return and Close','Order map','Order map Late','Order map Stopped','Roving map 01','Roving map 02']
ims=[rd(n) for n in names]; ref=ims[0]
# offsets via template on a clean region
offs=[]
for im in ims:
    t=ref[620:860,330:560]; g=im[176:1440]
    r=cv2.matchTemplate(g,t,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r); dx=p[0]-330; dy=p[1]+176-620; offs.append((dx,dy)); print(v,dx,dy)
P=160; H=1624+2*P; W=750+2*P
st=np.full((len(ims),H,W,3),np.nan,np.float32)
bot=[1290,1290,1290,1110,1430,1290]
for k,(im,(dx,dy)) in enumerate(zip(ims,offs)):
    m=im.astype(np.float32).copy(); 
    y0=176 if k!=2 else 272
    if k==1: y0=274
    m[:y0]=np.nan; m[bot[k]:]=np.nan
    pass
    hsv=im.max(2).astype(int)-im.min(2).astype(int); bad=((hsv>45)|(im.max(2)<95)).astype(np.uint8)
    bad[:,:]=cv2.dilate(bad,np.ones((11,11),np.uint8)); 
    if k==4: bad[:]=0; cv2.circle(bad,(148,1292),112,1,-1); bad[225:305,90:670]=1; cv2.circle(bad,(654,798),46,1,-1); cv2.circle(bad,(654,842),9,1,-1); poly=np.array([[174,560],[90,714],[130,805],[240,905],[400,1030],[530,1085],[612,972],[500,890],[550,825],[400,860],[405,780],[340,665],[300,655]]); cv2.fillPoly(bad,[poly],1); bad=cv2.dilate(bad,np.ones((9,9),np.uint8))
    if k!=4 and k!=5: pass
    tb=(k==2) and (320,400) or (225,310); bad[tb[0]:tb[1],90:670]|=(im.max(2)[tb[0]:tb[1],90:670]<170).astype(np.uint8); 
    m[bad>0]=np.nan
    M=np.full((H,W,3),np.nan,np.float32); ys=P-dy; xs=P-dx
    M[ys:ys+1624,xs:xs+750]=m; st[k]=M
med=np.nanmedian(st,0); 
# dark title pixels: use max of available where median is dark
hole=np.isnan(med[...,0]); print('holes',hole[P+176:P+1440,P:P+750].mean())
out=np.nan_to_num(med,nan=246).astype(np.uint8)
out=cv2.inpaint(out,hole.astype(np.uint8),5,cv2.INPAINT_TELEA) if hole[P:P+1441].any() else out
cv2.imwrite('public/cmap.png',out[P+40:P+1530,P-64:P+752])
cv2.imwrite('/tmp/cplate.png',out[P+40:P+1530,P-64:P+752])
