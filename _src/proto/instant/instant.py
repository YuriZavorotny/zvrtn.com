"""Экраны на мобилке переключаются мгновенно: правка готовых роликов по кадрам.
Исходных экранов s-*.png в репо нет, поэтому переходы заменяются в самих mp4.
python3 instant.py <папка с исходными mp4> <куда писать>. Исходники: v/ из коммита 999253e."""
import cv2, numpy as np, subprocess, sys, os
SRC, OUT = sys.argv[1], sys.argv[2]
def load(n):
    # кадры лежат на диске: ролики 2000 px в память не помещаются
    c = cv2.VideoCapture(f"{SRC}/{n}.mp4"); N, w, h = int(c.get(7)), int(c.get(3)), int(c.get(4)); tmp = f"{OUT}/_frames.raw"; k = 0
    with open(tmp, "wb") as o:
        while 1:
            ok, f = c.read()
            if not ok: break
            o.write(f.tobytes()); k += 1
    return np.memmap(tmp, np.uint8, "r", shape=(k, h, w, 3)), c.get(5)
def save(n, L, fps, crf=18):
    L = iter(L); first = next(L); h, w = first.shape[:2]; cnt = 1
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(fps), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
        "-c:v", "libx264", "-crf", str(crf), "-preset", "slow", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", "-an", f"{OUT}/{n}.mp4"], stdin=subprocess.PIPE)
    p.stdin.write(first.tobytes())
    for f in L: p.stdin.write(f.tobytes()); cnt += 1
    p.stdin.close(); assert p.wait() == 0
    cv2.imwrite(f"{OUT}/{n}.jpg", first, [1, 88]); print(n, cnt)
def put(dst, src, box):
    x0, y0, x1, y1 = box; dst[y0:y1, x0:x1] = src[y0:y1, x0:x1]
def clip(n, D, off):
    """кадры ролика по его внутреннему времени: F(t) -> исходный кадр"""
    L, fps = load(n); return L, fps, (lambda t: L[round(((t - off) % D) * 60) % len(L)]), (lambda i: (i / 60 + off) % D)
ALL = sys.argv[3:]
do = lambda n: not ALL or n in ALL

if do("sweed-p-emerg"):
    L, fps, F, T = clip("sweed-p-emerg", 8.2, 2.4); O = []
    for i in range(len(L)):
        t = T(i); f = L[i]
        if 1.75 <= t < 2.22: f = F(2.25)            # красный экран сразу
        elif 7.5 <= t: f = F(.5)
        elif t < 1.45: f = F(.5)                    # круг виден только в момент тапа
        O.append(f)
    save("sweed-p-emerg", O, fps)

if do("sweed-p-late"):
    L, fps, F, T = clip("sweed-p-late", 8.2, 2.6); O = []; B = (470, 110, 600, 250)
    for i in range(len(L)):
        t = T(i); f = L[i].copy()
        if t < 1.6: put(f, F(.6), B)
        elif 1.8 <= t < 2.4: f = F(3).copy()
        elif 6.7 <= t < 7.85:
            f = F(5).copy(); u = t - .45
            if u >= 7.18: put(f, F(u), B)
        elif 7.85 <= t: put(f, F(.6), B)
        O.append(f)
    save("sweed-p-late", O, fps)

if do("sweed-p-manifest"):
    L, fps, F, T = clip("sweed-p-manifest", 7, 0)
    save("sweed-p-manifest", [F(3.2) if 2.6 <= T(i) < 3.05 else F(6) if T(i) >= 6.65 else L[i] for i in range(len(L))], fps)

if do("sweed-p-fail"):
    L, fps, F, T = clip("sweed-p-fail", 5, 0); O = []; B = (420, 350, 545, 475)
    for i in range(len(L)):
        t = T(i); f = L[i].copy()
        if t < 2: f = F(.5)
        elif 2.42 <= t < 2.75: put(f, F(3.2), B)
        O.append(f)
    save("sweed-p-fail", O, fps)

if do("sweed-p-hold"):
    L, fps, F, T = clip("sweed-p-hold", 5, 0); O = []; B = (30, 1000, 570, 1125)
    for i in range(len(L)):
        t = T(i); f = L[i].copy()
        if t < .82 or t >= 4.08: put(f, F(.1), B)
        O.append(f)
    save("sweed-p-hold", O, fps)

if do("sweed-p-rove-new"):
    L, fps, F, T = clip("sweed-p-rove-new", 7, 0); O = []; B = (311, 1030, 565, 1118)
    for i in range(len(L)):
        t = T(i); f = L[i].copy()
        if 3.4 <= t < 3.82 or 4.12 <= t < 4.6: put(f, F(3), B)
        O.append(f)
    save("sweed-p-rove-new", O, fps)

def duo(n, box, crop=None):
    L, fps = load(n); N = 204; x0, y0, x1, y1 = box
    m = None
    if crop:                                        # без статус-бара: срезаем верх экрана и растягиваем до прежней высоты
        cut, nx = crop; h = y1 - y0; k = h / (h - cut); nw = round((x1 - x0) * k); S = 4; r = 22
        M = np.zeros((h * S, nw * S), np.uint8); cv2.rectangle(M, (r * S, 0), ((nw - r) * S, h * S), 255, -1); cv2.rectangle(M, (0, r * S), (nw * S, (h - r) * S), 255, -1)
        for cx in (r, nw - r):
            for cy in (r, h - r): cv2.circle(M, (cx * S, cy * S), r * S, 255, -1)
        m = (cv2.resize(M, (nw, h), interpolation=cv2.INTER_AREA) / 255.)[..., None]
    def gen():
     for i in range(len(L)):
        q = i + 96; l = q % N; f = L[i].copy()
        if l < 40: put(f, L[(i + 40 - l) % len(L)], box)
        if crop:
            ph = f[y0 + cut:y1, x0:x1].copy(); red = (q // N) % 5 == 3
            r2 = 24                                 # углы исходного скругления снизу: подтянуть цвет экрана
            for sx in (0, 1):
                e = ph[-r2:, :r2] if sx == 0 else ph[-r2:, -r2:]; col = ph[-6, ph.shape[1] // 4]; e[:] = col if not red else ph[-r2:, r2:r2 + 1]
            ph = cv2.resize(ph, (nw, h), interpolation=cv2.INTER_CUBIC); a = f[y0:y1, nx:nx + nw]
            f[y0:y1, nx:nx + nw] = (ph * m + a * (1 - m) + .5).astype(np.uint8)
        yield f
    save(n, gen(), fps)
if do("sweed-duo-m"): duo("sweed-duo-m", (50, 60, 470, 969), (36, 42))
if do("sweed-duo"): duo("sweed-duo", (110, 76, 560, 1050))

def prem(n, runs):
    L, fps = load(n); B = (290, 60, 800, 1140)
    def gen():
     for i in range(len(L)):
        f = L[i].copy()
        for s, e in runs:
            if s <= i < e: put(f, L[e if e < len(L) else s - 1], B)
        yield f
    save(n, gen(), fps)
# (первый кадр перехода, первый кадр после него); последний отрезок держит экран до конца ролика
if do("prem-join"): prem("prem-join", [(96, 182), (324, 396), (518, 572), (672, 748), (804, 9999)])
if do("prem-live"): prem("prem-live", [(1, 34), (120, 162), (299, 334), (479, 514), (659, 694), (804, 9999)])
if do("prem-cancel"): prem("prem-cancel", [(86, 142), (250, 282), (384, 450), (564, 646), (774, 9999)])

if do("sweed-cover"):                               # обложка: логотип -> чёрный -> карта, без дашборда
    L, fps = load("sweed-maps"); logo = L[75]; O = list(L[:76]) + [logo] * 14
    O += [(logo * (1 - (j + 1) / 8)).astype(np.uint8) for j in range(8)] + list(L[88:])
    save("sweed-cover", O, fps, crf=23)
