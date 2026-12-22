import asyncio, math, sys
from playwright.async_api import async_playwright
FPS=30; D=13.6; N=int(FPS*D)
def ease(k): return k*k*(3-2*k)
def lerp(a,b,k): return [a[i]+(b[i]-a[i])*k for i in range(3)]
# keyframes of camera offset from target
KF=[(0.0,(60,2900,260)),(3.0,(-500,1900,1150)),(5.6,(-420,980,820)),(13.6,(-120,880,900))]
def cam(t):
    for i in range(len(KF)-1):
        t0,a=KF[i]; t1,b=KF[i+1]
        if t<=t1: return lerp(a,b,ease((t-t0)/(t1-t0)))
    return list(KF[-1][1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        pg=await b.new_page(viewport={"width":1440,"height":900})
        await pg.goto("http://localhost:8811/_cap.html",wait_until="networkidle")
        await pg.wait_for_function("document.querySelector('.livemap.ready')",timeout=60000)
        await pg.wait_for_timeout(1200)
        T=await pg.evaluate("window.lmTarget")
        s=int(sys.argv[1]); st=int(sys.argv[2])
        for f in range(s,N,st):
            t=f/FPS; o=cam(t)
            P=[T[0]+o[0],o[1],T[2]+o[2]]; Q=[T[0]+40,0,T[2]-20]
            th=0 if t<11.0 else min(1,(t-11.0)/1.6)
            await pg.evaluate("([t,p,q,th])=>lmStep(t,p,q,32,th)",[t+9.0,P,Q,th])
            await pg.screenshot(path=f"/home/claude/hero2/m{f:04d}.jpg",type="jpeg",quality=92)
        await b.close()
asyncio.run(main())
