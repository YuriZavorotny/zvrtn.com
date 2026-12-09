# Снимает состояния app.html в 2000 px: python3 shot.py [out_dir]
import asyncio, json, os, sys
from playwright.async_api import async_playwright
K = 2000/1440
S = ["plans","trial","trialOn","conTrial","expired","choose","down","nd","limit","pay","payTrial","ok","okTrial","lite"]
HOT = ["tLite","bStart","bPop","bUpLite","bChoose","bFree","bDown","bPay","bOk","bToast","bLim","bLite","ADD","bFree"]
async def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "out"; os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1440,"height":899}, device_scale_factor=K)
        R = {}
        for s in S:
            await pg.goto("file://"+os.path.abspath("app.html")+"?s="+s); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"{out}/{s}.png")
            R[s] = await pg.evaluate("""(ids)=>{const K=2000/1440,o={};for(const id of ids){const e=document.getElementById(id);if(!e)continue;const r=e.getBoundingClientRect();if(r.width&&e.offsetParent!==null)o[id]=[r.x+r.width/2,r.y+r.height/2].map(v=>Math.round(v*K))}return o}""", HOT)
        json.dump(R, open(f"{out}/hot.json","w"), indent=0)
        await b.close()
asyncio.run(main())
