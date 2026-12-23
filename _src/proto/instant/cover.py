import cv2,numpy as np,subprocess
def load(p):
    c=cv2.VideoCapture(p); L=[]
    while 1:
        ok,f=c.read()
        if not ok: return L
        L.append(f)
a=load('/tmp/lg2/3303ff9.mp4')[:104]; m=load('/tmp/lg2/maps.mp4')
crop=[f[290:430,336:816] for f in a]
print([i for i in range(60,104) if (np.ptp(crop[i].astype(int),axis=2)>60).sum()>30][-3:], [round(float(np.abs(a[i].astype(int)-a[i-1]).mean()),3) for i in range(76,104)])
cols=[i for i in range(60,98) if (np.ptp(crop[i].astype(int),axis=2)>60).sum()>30]; end=min(93,97)
O=a[:end]; last=O[-1]
O+= [(last*(1-(j+1)/10)).astype(np.uint8) for j in range(10)]+m[88:]
p=subprocess.Popen("ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1152x720 -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an v/sweed-cover-2.mp4".split(),stdin=subprocess.PIPE)
for f in O: p.stdin.write(f.tobytes())
p.stdin.close(); p.wait(); cv2.imwrite('v/sweed-cover-2.jpg',O[0],[1,88]); print(len(O))
