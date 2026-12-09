# Снимает состояния app.html слоями в 2000x1196: python3 shot.py <out_dir>
# <s>.png — экран без оверлеев, <s>_ov.png — модалка/тост/поповер на прозрачном фоне; hot.json — центры кнопок и оверлеев
import asyncio, json, os, sys
from playwright.async_api import async_playwright
K = 2000/1440
S = ["plans","trial","trialOn","conTrial","expired","choose","down","nd","limit","pay","ok","lite"]
HOT = ["tLite","bStart","bPop","bUpLite","bChoose","bFree","bDown","bPay","bOk","bToast","bLim","bLite","M_TRIAL","M_EXP","M_DOWN","M_LIM","TOAST","POP","CBAN","BAN"]
async def main():
    out = sys.argv[1] if len(sys.argv) > 1 else "out"; os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        pg = await b.new_page(viewport={"width":1440,"height":861}, device_scale_factor=K)
        R = {}
        for s in S:
            u = "file://"+os.path.abspath("app.html")+"?s="+s
            await pg.goto(u+"&l=base"); await pg.wait_for_timeout(250); await pg.screenshot(path=f"{out}/{s}.png")
            await pg.goto(u+"&l=all"); await pg.wait_for_timeout(250)
            R[s] = await pg.evaluate("""(ids)=>{const K=2000/1440,o={};for(const id of ids){const e=document.getElementById(id);if(!e||e.classList.contains('hide'))continue;const r=e.getBoundingClientRect();if(r.width)o[id]=[r.x+r.width/2,r.y+r.height/2,r.width,r.height].map(v=>Math.round(v*K))}return o}""", HOT)
            # ховер каждой кликабельной кнопки: кадр по её границам с запасом
            for cid in [h for h in HOT if h.startswith(("b","t")) and h in R[s]]:
                await pg.goto(u+"&l=all"); await pg.wait_for_timeout(150)
                bb = await pg.evaluate("(id)=>{const e=document.getElementById(id);e.classList.add('h');const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}", cid)
                await pg.wait_for_timeout(60)
                await pg.screenshot(path=f"{out}/{s}__{cid}.png", clip={"x":bb[0]-4,"y":bb[1]-4,"width":bb[2]+8,"height":bb[3]+8})
            if any(k in R[s] for k in ["M_TRIAL","M_EXP","M_DOWN","M_LIM","TOAST","POP"]):
                await pg.goto(u+"&l=ov"); await pg.wait_for_timeout(250); await pg.screenshot(path=f"{out}/{s}_ov.png", omit_background=True)
        json.dump(R, open(f"{out}/hot.json","w"), indent=0)
        await b.close()
asyncio.run(main())
