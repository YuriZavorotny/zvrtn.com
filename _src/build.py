import json
# -*- coding: utf-8 -*-
"""Сборка сайта: python3 build.py <out_dir> <home_href>
   home_href: "index.html" для локальной папки, "./" для опубликованной версии."""
import sys, json, html, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
out, HOME = sys.argv[1], sys.argv[2]
esc = html.escape
BG = "#ecebe8"          # светло-серый фон сайта
BG_RGB = [0xec / 255, 0xeb / 255, 0xe8 / 255]

FONTS = '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400..700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">'''

AR_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="butt" stroke-linejoin="miter"><path d="M1 12H22"/><path d="M15 5l7 7-7 7"/></svg>'
ARROW = '<span class="ar" aria-hidden="true">%s</span>' % AR_SVG
ICO_COPY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path class="i1" d="M8.5 8.5h11v12h-11z M15.5 8.5v-5h-11v12h4"/><path class="i2" d="M4 12.5l5.5 5.5L20 6.5"/></svg>'
ICO_OUT = '<svg class="out" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 19L19 5"/><path d="M8.5 5H19v10.5"/></svg>'

CASES = [
 dict(slug="profi", title="Profi", role="Senior Product Designer", period="Mar 2026 – Dec 2026", video="v/profi.mp4", big=True,
      product="Premium and AI tutor matching, service marketplace", link=("Crunchbase", "https://www.crunchbase.com/organization/profi-ru"),
      metric=["Client-to-contact conversion +23.5%", "94% of Premium subscribers on auto-renewal", "5+ A/B tests in 6 months"]),
 dict(slug="sweed", title="Sweed", role="Senior/Staff Product Designer", period="Dec 2023 – Mar 2026", video="v/sweed-cover-2.mp4", big=True,
      product="Delivery maps, dispatch and a courier app for regulated retail", link=("sweedpos.com", "https://www.sweedpos.com"),
      metric=["Late deliveries 12% → 4%", "Delivery time −27%", "Order and route building time −56%"]),
 dict(slug="juro", title="Juro", role="Lead Product Designer", period="Sep 2020 – Dec 2023", video="v/juro.mp4", big=True,
      product="Self-serve monetization and contract editor, legal tech SaaS", link=("juro.com", "https://juro.com"),
      metric=["Trial to paid 23%", "Payments without a demo 26%", "Document import +29.5%"]),
 dict(slug="microsoft-azure", title="Microsoft Azure", role="UX Expert", period="Oct 2019 – Sep 2020", video="v/azure.mp4", big=True,
      product="Internal feedback processing system", link=("feedbackportal.microsoft.com", "https://feedbackportal.microsoft.com/feedback/"),
      metric=["Feedback processing 2.7x", "Requests analyzed per day +170%", "~200 feedback items a day"]),
 dict(slug="real-time-tech", title="Real Time Tech", role="Senior Product Designer", period="Oct 2017 – Oct 2019", video="v/webka.mp4",
      product="Webka, live streaming with paid one-on-one sessions", link=("webka.com", "https://webka.com/air/3CZW98Zhk4"),
      stores=[("Google Play", "https://play.google.com/store/apps/details?id=com.webka.app"), ("App Store", "https://apps.apple.com/ru/app/webka-com/id1534358718?l=en-GB")]),
 dict(slug="it-test", title="IT Test", role="Senior → Lead UX/UI Designer", period="Dec 2015 – Oct 2017", video="v/streamdesk.mp4",
      product="StreamDesk crypto exchange and Freezio skating app", link=("ittest-team.ru", "https://en.ittest-team.ru/")),
 dict(slug="inter-rao", title="Inter RAO", role="UX/UI Designer", period="Feb 2013 – Dec 2015", video="v/inter-rao.mp4",
      product="Mobile document management", link=("interrao.lt", "https://interrao.lt")),
]
for c in CASES: c["href"] = "case-%s.html" % c["slug"]

# ------------------------------------------------------------------ CSS
CSS = r'''
:root{
  --bg:%(BG)s; --ink:#000; --gray:#696863; --soft:#55544f; --line:rgba(0,0,0,.13); --panel:#fff;
  --serif:"Instrument Serif","Times New Roman",serif;                 /* антиква: крупные высказывания */
  --grot:"Inter Tight","Helvetica Neue",Helvetica,Arial,sans-serif;   /* гротеск: акценты, имена, длинный текст */
  --mono:"IBM Plex Mono",ui-monospace,Menlo,monospace;                /* моно: служебное */
  --u:calc(min(100vw,1741px)/1024);
  --m:calc(40*var(--u));
  --lbl:max(11.5px,calc(9.6*var(--u)));
  --lbs:max(10.5px,calc(8.4*var(--u)));
  --hh:max(46px,calc(34*var(--u)));      /* высота шапки */
  --ease:cubic-bezier(.65,0,.35,1);
}
*{box-sizing:border-box}
html{background:var(--bg)}
html,body{overflow-x:clip}
body{margin:0;background:transparent;color:var(--ink);font-family:var(--grot);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
a{color:inherit;text-decoration:none}
p,h1,h2,h3,figure,ul,dl,dd,dt,blockquote{margin:0;padding:0}
ul{list-style:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
img,video{display:block;max-width:100%%}

.lbl,.top nav a,.top .ddb,.foot a,.foot span{font-family:var(--mono);font-weight:500;font-size:var(--lbl);line-height:1.5;text-transform:uppercase;letter-spacing:.04em}
.gray{color:var(--gray)}

#gl{position:fixed;inset:0;width:100%%;height:100%%;z-index:0;pointer-events:none;display:block}

/* ---------- шапка: прозрачная наверху, матовое стекло при прокрутке ---------- */
.top{position:fixed;z-index:20;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;height:var(--hh);padding:0 var(--m)}
.top::before{content:"";position:absolute;inset:0;z-index:-1;background:rgba(236,235,232,.88);
  -webkit-backdrop-filter:blur(30px) saturate(1.6);backdrop-filter:blur(30px) saturate(1.6)}
.top::before{opacity:0;transition:opacity .45s;box-shadow:0 1px 0 rgba(0,0,0,.09)}
.top.sc::before{opacity:1}
.top .me{font-family:var(--mono);font-weight:500;font-size:var(--lbl);letter-spacing:.04em;text-transform:uppercase;line-height:1.3;position:relative}
.top .me::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .6s var(--ease)}
.top .me:hover::after{transform:scaleX(1)}
.top .hr{display:flex;align-items:center;gap:calc(32*var(--u))}
.cvbtn{display:inline-flex;align-items:center;gap:.6em;flex:none;white-space:nowrap;background:var(--ink);color:#fff;border-radius:0;padding:calc(3*var(--u)) calc(10*var(--u));min-height:0;font-family:var(--mono);font-weight:500;font-size:var(--lbl);letter-spacing:.04em;text-transform:uppercase;line-height:1.3;transition:background-color .3s}
.cvbtn:hover,.cvbtn:focus-visible{background:#4a4944}
.cvbtn:focus-visible{outline:1px solid var(--ink);outline-offset:3px}
.mnav .cvbtn.m{margin-top:auto;background:#ecebe8;color:var(--ink);align-self:flex-start;width:max-content;padding:8px 12px}
.mnav .cvbtn.m+.mft{margin-top:0;padding-top:16px}
.mnav .cvbtn.m:hover{background:#fff}
@media (max-width:700px){.top .cvbtn{display:none}}
@media (min-width:701px){.mnav .cvbtn{display:none}}
.top nav{display:flex;align-items:center;gap:calc(32*var(--u))}
.top nav a,.foot a,.top .ddb{position:relative;line-height:1.3}
.top nav>a::after,.foot a::after,.top .ddb .t::after,.ul::after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .6s var(--ease)}
.top nav>a:hover::after,.foot a:hover::after,.top nav>a.on::after,.dd.open .ddb .t::after,.dd.on .ddb .t::after,.ul:hover::after{transform:scaleX(1)}
.ul{position:relative}
.dd{position:relative;display:flex;align-items:center;height:var(--hh)}
.ddb{display:inline-flex;align-items:center;gap:.5em}
.ddb .t{position:relative}
.ddp{position:absolute;top:calc(100%% - 6px);right:calc(-1.4*var(--lbl));padding:.7em calc(1.4*var(--lbl)) .9em;white-space:nowrap;background:#262624;color:#ecebe8;
  visibility:hidden;opacity:0;transition:opacity .25s,visibility 0s .25s}
.dd.open .ddp{visibility:visible;opacity:1;transition:opacity .25s}
.ddp a{display:flex;align-items:center;padding:.42em 0;transition:color .3s}
.ddp .ar svg{transform:translateX(-110%%)}
.ddp a:hover .ar{width:1.5em}
.ddp .ar svg{left:0;right:auto}
.ddp a:hover .ar svg{transform:none}
.ddp .ar{height:.9em}.ddp .ar svg{width:.9em;height:.9em}
.ddp a.on{color:#8a8983}
.burg{display:none;position:relative;width:28px;height:28px;margin-right:-4px}
.burg i{position:absolute;left:4px;right:4px;height:1.5px;background:currentColor;transition:transform .45s var(--ease),top .45s var(--ease)}
.burg i:first-child{top:10px}.burg i:last-child{top:17px}
.mopen .burg i:first-child{top:13.5px;transform:rotate(45deg)}.mopen .burg i:last-child{top:13.5px;transform:rotate(-45deg)}
.mnav{position:fixed;z-index:19;left:0;right:0;top:var(--hh);height:calc(100dvh - var(--hh));overflow-y:auto;background:#262624;color:#ecebe8;padding:28px var(--m) calc(28px + env(safe-area-inset-bottom));
  display:flex;flex-direction:column;visibility:hidden;opacity:0;translate:0 -8px;transition:opacity .3s,translate .45s var(--ease),visibility 0s .45s}
.mopen .mnav{visibility:visible;opacity:1;translate:0 0;transition:opacity .3s,translate .45s var(--ease)}

.mcs{margin:14px 0 8px}.mcs a{display:flex;align-items:center;padding:.62em 0;border-bottom:1px solid rgba(236,235,232,.12)}.mcs a:first-child{border-top:1px solid rgba(236,235,232,.12)}
.mcs a.on{color:#8a8983}
.mcs .ar{width:1.5em;height:.9em}.mcs .ar svg{width:.9em;height:.9em;left:0;right:auto;transform:none}
.mlk{padding-top:22px;display:flex;flex-direction:column;gap:6px}.mft{margin-top:auto;padding-top:40px;display:flex;justify-content:space-between;align-items:baseline;color:#ecebe8}.mft nav{display:flex;gap:22px}.mft a,.mft span{font-family:var(--mono);font-weight:500;font-size:var(--lbl);line-height:1.5;text-transform:uppercase;letter-spacing:.04em}
.big2{font-family:var(--serif);font-size:44px;line-height:1.05;letter-spacing:-.01em}.big2.on{color:#8a8983}
.mopen .top::before{opacity:1}
@media (max-width:700px){.top nav{display:none}.burg{display:block}}
/* ---------- звук: тумблер посередине шапки, только там, где есть наведение ---------- */
.snd{position:absolute;left:50%%;top:50%%;transform:translate(-50%%,-50%%);display:inline-flex;align-items:center;gap:10px;color:var(--gray);font-family:var(--mono);font-weight:500;font-size:var(--lbl);letter-spacing:.04em;text-transform:uppercase;line-height:1.3;opacity:.5;transition:color .3s,opacity .3s}
.snd:hover,.snd:focus-visible{color:var(--ink);opacity:1}
.snd .sw{position:relative;width:24px;height:13px;border-radius:7px;box-shadow:inset 0 0 0 1px currentColor;transition:background-color .35s var(--ease)}
.snd .sw::after{content:"";position:absolute;top:3px;left:3px;width:7px;height:7px;border-radius:50%%;background:currentColor;transition:transform .45s var(--ease)}
.snd[aria-pressed="true"] .sw{background-color:currentColor}
.snd[aria-pressed="true"] .sw::after{transform:translateX(11px);background:var(--bg)}
.snd:focus-visible{outline:1px solid currentColor;outline-offset:5px;border-radius:2px}
@media (hover:none),(max-width:900px){.snd{display:none}}
@media (min-width:701px){.mnav{display:none}}

/* ---------- каркас ---------- */
.stage,.page{position:relative;z-index:1;width:100%%;max-width:1741px;margin:0 auto}
.phead{display:flex;justify-content:space-between;align-items:baseline;gap:20px;margin:0 var(--m);padding:calc(190*var(--u)) 0 calc(12*var(--u));border-bottom:1px solid var(--line);color:var(--gray)}
.phead nav{display:flex;gap:2.2em}
.phead{align-items:flex-start}
.phead>.lbl{text-align:right;margin:0;line-height:1.5}
.phead .back{line-height:1.5;margin:0}
.phead .back{display:inline-flex;align-items:center;gap:.55em;flex:none;color:var(--gray);transition:color .3s}
.phead .back svg{width:1.3em;height:1.3em;flex:none;align-self:center;transition:transform .5s var(--ease)}
.phead .back:hover,.phead .back:focus-visible{color:var(--ink)}
.phead .back:hover svg,.phead .back:focus-visible svg{transform:translateX(-.25em)}
.phead .back:focus-visible{outline:1px solid currentColor;outline-offset:5px;border-radius:2px}
.sec{margin:0 var(--m);padding:calc(26*var(--u)) 0 calc(96*var(--u));border-top:1px solid var(--line);display:grid;grid-template-columns:calc(236*var(--u)) 1fr;column-gap:calc(20*var(--u))}
.sec.first{border-top:0;padding-top:calc(40*var(--u))}

.big{font-family:var(--serif);font-weight:400;font-size:max(32px,calc(60*var(--u)));line-height:.95;text-transform:uppercase;letter-spacing:-.008em}
.big b{font-family:var(--grot);font-weight:700;letter-spacing:-.022em}
.big .nw{white-space:nowrap}
@media (min-width:700px){.big .nwd{white-space:nowrap}}
.big .hmb{display:none}
/* антиква для высказываний: отзывы, about, выноски в кейсах */
.say{font-family:var(--serif);font-weight:400;font-size:max(20px,calc(17.5*var(--u)));line-height:1.14;letter-spacing:-.004em}
.say+.say{margin-top:.7em}
.rq{font-family:var(--grot);font-weight:450;font-size:max(17px,calc(13*var(--u)));line-height:1.42;letter-spacing:-.003em}
.rq+.rq{margin-top:.8em}
.ptop{height:calc(190*var(--u))}
.nm2{font-family:var(--grot);font-weight:700;font-size:max(13px,calc(11*var(--u)));letter-spacing:-.02em}
/* гротеск: длинный текст */
.body{font-family:var(--grot);font-weight:450;font-size:max(15px,calc(10.2*var(--u)));line-height:1.55;letter-spacing:.004em;max-width:58ch}
.body p{text-wrap:pretty}
.body p+p{margin-top:.95em}
.body ul{margin:.95em 0}
.body li{position:relative;padding-left:1.4em;margin-top:.4em}
.body li::before{content:"";position:absolute;left:0;top:.74em;width:.7em;height:1px;background:currentColor}
.body.soft{color:var(--soft)}
.h3{font-family:var(--grot);font-weight:700;font-size:max(14px,calc(11*var(--u)));letter-spacing:-.02em;line-height:1.2;margin-bottom:.7em}

.ar{display:inline-block;position:relative;width:0;height:.62em;overflow:hidden;vertical-align:baseline;transition:width .36s var(--ease)}
.ar svg{position:absolute;right:0;top:0;width:.62em;height:.62em;transform:translateX(-110%%);transition:transform .36s var(--ease)}
.hov .ar{width:.84em}.hov .ar svg{transform:none}
@media (hover:hover){a:hover>.g>.ar,a:hover>.ar,.gl:hover .ar{width:.84em}a:hover>.g>.ar svg,a:hover>.ar svg,.gl:hover .ar svg{transform:none}}

/* ---------- главная ---------- */
.hero{padding:calc(180*var(--u)) var(--m) calc(34*var(--u))}
@media (min-width:700px){.hero{box-sizing:border-box;min-height:calc(89svh - 56*var(--u) - 62px);padding-top:calc(110*var(--u));padding-bottom:calc(56*var(--u));display:flex;flex-direction:column;justify-content:flex-end}}
.hero .big{text-wrap:pretty}
.inkw{display:grid}

.inkw>*{grid-area:1/1}
.inkw .ink{pointer-events:none;color:transparent;opacity:0;transition:opacity .5s;filter:url(#oilf);
  background:linear-gradient(105deg,#5a5cff,#36c9c3,#c48bff,#ffb86b,#ff7fc4,#5a5cff) 0 0/300%% 100%%;-webkit-background-clip:text;background-clip:text}
.inkw .ink b{color:transparent}
.inkw.on .ink{opacity:1}
.hint{display:flex;justify-content:space-between;align-items:center;margin:0 var(--m) calc(64*var(--u));padding-top:max(16px,calc(22*var(--u)));border-top:1px solid var(--line);color:var(--gray)}
.inkw,.inkw *{cursor:default}
.hint .dn{display:inline-flex;align-items:center;gap:.7em}
.hint .dn svg{width:.9em;height:.9em;transform:rotate(90deg);animation:bob 1.8s var(--ease) infinite}
@keyframes bob{0%%,100%%{translate:0 -3px}50%%{translate:0 3px}}

#list{position:relative;height:calc((440*var(--n,3) - 160)*var(--u))}
.row{position:absolute;left:0;right:0;top:calc(var(--y)*var(--u));height:calc(280*var(--u));pointer-events:none}
.asset{position:absolute;top:0;width:calc(449*var(--u));height:calc(280*var(--u));pointer-events:auto;background:transparent;display:block}
.asset video{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover}
.row.r .asset{left:calc(499*var(--u))}
.row.l .asset{left:calc(76*var(--u))}
.txt{position:absolute;top:0;width:calc(300*var(--u));pointer-events:auto;display:block}
.row.r .txt{left:calc(76*var(--u))}
/* весь ряд от текста до видео, включая промежуток, ведёт на кейс и даёт наведение */
.row .hit{position:absolute;top:0;left:calc(76*var(--u));width:calc(872*var(--u));height:calc(280*var(--u));pointer-events:auto}
.row.l .txt{left:calc(648*var(--u))}
/* шахматы: текст всегда по левому краю, стрелка смотрит на видео */
.row.l .ttl{display:flex;flex-direction:row-reverse;justify-content:flex-end;align-items:baseline}
.row.l .ttl .ar svg{left:0;right:auto;transform:scaleX(-1) translateX(-110%%)}
.row.l.hov .ttl .ar svg{transform:scaleX(-1)}
@media (hover:hover){.row.l a:hover>.ttl>.ar svg{transform:scaleX(-1)}}
.ttl{font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(30px,calc(34*var(--u)));line-height:.9;letter-spacing:-.005em;margin-top:-.09em}
.meta{margin-top:calc(16*var(--u))}
.meta .mt{color:var(--gray)}
.meta .dt + .mt{margin-top:.9em}
/* на главной акцент на цифрах: метрики чёрные, роль и даты серые */
.row .meta .role,.row .meta .dt{color:var(--gray)}
.row .meta .mt{color:var(--ink)}
/* на десктопе метрики прижаты к нижнему краю видео */
@media (min-width:701px){.row .txt{height:calc(280*var(--u));display:flex;flex-direction:column}.row .meta{flex:1;display:flex;flex-direction:column}.row .meta .dt + .mt{margin-top:auto}}
.item.gl-on .asset video{opacity:0}
.asset video{transition:filter .45s,opacity .45s}
@media (hover:hover){.stage:has(.item.hov) .item:not(.hov):not(.gl-on) .asset video{filter:grayscale(1);opacity:.38}}
@media (hover:hover){.stage:not(:has(.item.hov)) .item:not(.act):not(.gl-on) .asset video{filter:grayscale(1);opacity:.38}}
/* ранние работы: три колонки поменьше */
.early{margin:calc(170*var(--u)) var(--m) 0;display:grid;grid-template-columns:calc(236*var(--u)) 1fr;column-gap:calc(20*var(--u))}
.early .grid3{display:grid;grid-template-columns:repeat(3,1fr);column-gap:calc(40*var(--u))}
.early .asset{position:relative;width:100%%;height:auto;aspect-ratio:449/280}
.early .txt{position:static;width:auto;margin-top:calc(18*var(--u))}
.early .ttl{font-size:max(20px,calc(17*var(--u)))}
.early .meta{margin-top:calc(9*var(--u))}
.early .meta .lbl{font-size:var(--lbs);color:var(--gray)}
.early .meta .mt{display:none}
.scr-pre{visibility:hidden}
.scr-w{white-space:nowrap}
.scr-c{display:inline-block;text-align:left;white-space:pre}
.top nav>a,.foot a{display:inline-block;height:1.3em}
.top nav .scr-w,.top nav .scr-c,.foot .scr-w,.foot .scr-c{vertical-align:top;line-height:1.3;height:1.3em}

.recs{margin:calc(150*var(--u)) var(--m) 0;padding:calc(96*var(--u)) calc(60*var(--u)) 0;border-top:1px solid var(--line)}
.recs .grid{display:grid;grid-template-columns:1fr 1fr;column-gap:calc(90*var(--u));row-gap:calc(64*var(--u))}
.recs .nm2 a{display:inline-flex;align-items:center;gap:.35em}.recs .nm2 .out{opacity:.45}
.recs q{display:block;quotes:none;max-width:52ch}
.recs .nm2,.abt .sig .nm2{font-family:var(--mono);font-weight:500;font-size:var(--lbl);letter-spacing:.04em;text-transform:uppercase}
.recs figcaption{margin-top:max(18px,calc(22*var(--u)))}
.recs .more{display:inline-flex;align-items:center;gap:.6em;margin-top:calc(72*var(--u))}
.out{width:.8em;height:.8em}

.foot{display:flex;justify-content:space-between;align-items:baseline;padding:calc(150*var(--u)) var(--m) calc(28*var(--u))}
.foot nav{display:flex;gap:calc(32*var(--u))}

/* ---------- contact ---------- */
.rows{margin:0 var(--m)}
.one{height:100vh;height:100svh;display:flex;flex-direction:column;overflow:hidden}
.one .phead{padding-top:max(110px,calc(150*var(--u)))}
.one .rows{margin-top:0}
.one .foot{margin-top:auto;padding-top:20px}
.gl{display:flex;align-items:baseline;justify-content:space-between;gap:calc(30*var(--u));padding:calc(16*var(--u)) 0 calc(7*var(--u));border-bottom:1px solid var(--line);transition:color .5s var(--ease)}
.gl .g{font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(38px,calc(50*var(--u)));line-height:.92;letter-spacing:-.01em;flex:1}
.gl .side{display:flex;align-items:center;gap:1em;flex:none;padding-bottom:calc(6*var(--u))}
@media (hover:hover){.rows:hover .gl{color:var(--gray)}.rows:hover .gl:hover{color:var(--ink)}}
@media (hover:none){.rows:has(.gl.hov) .gl:not(.hov){color:var(--gray)}}
.gl{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.cpi{display:inline-flex;width:1.5em;height:1.5em;align-items:center;justify-content:center;color:var(--ink);opacity:.55;transition:opacity .3s}
.cpi:hover{opacity:1}
.gl .side a{user-select:text;-webkit-user-select:text;-webkit-user-drag:none}
.gl .side:has(.cpi){gap:.5em}
.cpi svg{width:1.15em;height:1.15em}
.foot a.cp{position:relative}.foot a.cp>*{visibility:hidden}.foot a.cp::before{content:"Copied";position:absolute;left:0;top:0;white-space:nowrap}
.cpi .i2{display:none}.cpi.ok .i1{display:none}.cpi.ok .i2{display:block}

/* ---------- about ---------- */
.abt{display:grid;grid-template-columns:auto 1fr;column-gap:calc(56*var(--u));align-items:stretch}
/* фото во всю высоту текста, ширина из пропорций снимка: лоб и подбородок целиком, без кропа */
@media (min-width:701px){.abt .ph{height:100%%;width:auto;aspect-ratio:1013/1299}}
.abt .tx{max-width:calc(430*var(--u))}
.abt .sig{margin-top:calc(22*var(--u))}
.ph{width:100%%}
.ph{position:relative}
.ph .fr{position:absolute;inset:0;overflow:hidden;background:#dedcd7}
.ph img{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover;object-position:50%% 69%%}

.nums{display:grid;grid-template-columns:1fr 1fr;column-gap:calc(40*var(--u));row-gap:calc(46*var(--u))}
.nums.four{grid-template-columns:repeat(4,1fr)}
.nums b{display:block;font-family:var(--serif);font-weight:400;font-size:max(38px,calc(44*var(--u)));line-height:.88;letter-spacing:-.02em;margin-bottom:calc(12*var(--u))}
.xp li{border-bottom:1px solid var(--line)}
.xp li:first-child .xr{padding-top:0}
.xr{display:grid;grid-template-columns:1.1fr 1.3fr .9fr;align-items:baseline;column-gap:20px;padding:calc(10*var(--u)) 0}
.edu{display:grid;grid-template-columns:1fr 1fr;column-gap:calc(40*var(--u))}
.edu .body{margin:.15em 0 .5em}
.edu .deg{font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(30px,calc(34*var(--u)));line-height:.9;margin-bottom:calc(14*var(--u))}
.edu .lbl{max-width:none;white-space:nowrap}
.nums p{white-space:nowrap}
.nums b{white-space:nowrap}
.nums.cs b{font-size:max(30px,calc(35*var(--u)));margin-bottom:calc(10*var(--u))}
.xp .co{font-family:var(--grot);font-weight:700;font-size:max(15px,calc(11.5*var(--u)));letter-spacing:-.01em;line-height:1.1}
.xp .yr{text-align:right}
.xp a.xr .co{transition:transform .5s var(--ease)}
@media (hover:hover){.xp a.xr:hover .co{transform:translateX(.35em)}}

/* ---------- кейс ---------- */
.case .chead{display:grid;grid-template-columns:1fr calc(520*var(--u));column-gap:calc(40*var(--u));align-items:start;margin:0 var(--m);padding:calc(56*var(--u)) 0 0}
.chead h1{font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(44px,calc(60*var(--u)));line-height:.86;letter-spacing:-.012em;margin:-.06em 0 0 -.03em}
.chead .links{display:flex;flex-wrap:wrap;gap:.4em 1.6em;margin-top:calc(16*var(--u))}
.chead .links a{display:inline-flex;align-items:center;gap:.45em}
.chead .prod{margin-top:calc(18*var(--u))}
.chead .links{margin-top:calc(18*var(--u))}
.chead .rp{margin-top:calc(34*var(--u))}
.chead .item{position:relative}
.chead .asset{position:relative;display:block;width:100%%;height:auto;aspect-ratio:1152/720;left:auto;top:auto;background:transparent}
.chead .asset video{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover}
.stores{display:flex;gap:1.6em;flex-wrap:wrap}
.stores a{display:inline-flex;align-items:center;gap:.5em}
/* компания и роль рядом */
.cintro{display:grid;grid-template-columns:calc(300*var(--u)) 1fr;column-gap:calc(96*var(--u));margin:calc(120*var(--u)) var(--m) 0;padding-left:calc(100*var(--u))}
.cintro.solo{grid-template-columns:1fr}.cintro.solo>div{max-width:calc(560*var(--u))}
.cintro .lbl{margin-bottom:1.1em}
.panel+.study{margin-top:calc(90*var(--u))}
.panel{background:none;margin:calc(84*var(--u)) var(--m) 0;padding:calc(34*var(--u)) calc(30*var(--u)) calc(38*var(--u))}
.panel>.lbl{margin-bottom:calc(26*var(--u))}
.study{margin:calc(130*var(--u)) var(--m) 0;padding-left:calc(100*var(--u))}
.projsep{margin:calc(220*var(--u)) var(--m) 0;padding-top:calc(60*var(--u));border-top:1px solid rgba(0,0,0,.14)}
.projsep h2{font-family:var(--serif);font-weight:400;font-size:max(56px,calc(110*var(--u)));line-height:.95;letter-spacing:-.02em;margin:calc(18*var(--u)) 0 calc(14*var(--u))}
.study .vshot.fz{margin-top:calc(56*var(--u))}
.study>h2{max-width:calc(700*var(--u))}.study>.body{max-width:58ch}
.csnav{display:grid;grid-template-columns:repeat(2,1fr);gap:calc(14*var(--u));margin:calc(84*var(--u)) var(--m) 0}
.csnav a{display:flex;flex-direction:column;gap:calc(12*var(--u));padding:calc(24*var(--u)) calc(30*var(--u)) calc(28*var(--u));border:1px solid var(--line);color:inherit;text-decoration:none;transition:background .25s,border-color .25s}
.csnav a:hover,.csnav a:focus-visible{background:var(--panel);border-color:transparent}
.csnav.n3{grid-template-columns:repeat(3,1fr)}.csnav .lbl{margin:0}
.csnav .t{font-family:var(--serif);font-size:max(22px,calc(28*var(--u)));line-height:1.2;padding-bottom:.08em;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.csnav a:hover .ar,.csnav a:focus-visible .ar{width:.84em}.csnav a:hover .ar svg,.csnav a:focus-visible .ar svg{transform:none}
html{scroll-behavior:smooth}
.study[id]{scroll-margin-top:calc(var(--hh) + 24px)}
.study h2{font-family:var(--serif);font-weight:400;font-size:max(28px,calc(32*var(--u)));line-height:1;letter-spacing:-.01em;margin:calc(14*var(--u)) 0 calc(28*var(--u));text-wrap:balance}
.chap{display:grid;grid-template-columns:calc(250*var(--u)) 1fr;column-gap:calc(60*var(--u));margin:calc(120*var(--u)) var(--m) 0;align-items:start}
.chap .ct{position:sticky;top:calc(var(--hh) + 24px)}
.chap .ct h3{font-family:var(--serif);font-weight:400;font-size:max(22px,calc(20*var(--u)));line-height:1.02;letter-spacing:-.005em;margin-top:.45em;text-wrap:balance}
.pull{font-family:var(--grot);font-weight:700;font-size:max(18px,calc(14.5*var(--u)));line-height:1.22;letter-spacing:-.012em;max-width:46em;margin-bottom:max(16px,calc(20*var(--u)));text-wrap:pretty}
.shots{display:grid;grid-template-columns:repeat(2,1fr);gap:calc(8*var(--u));margin-top:calc(40*var(--u))}
.shots.c3{grid-template-columns:repeat(3,1fr)}
.shots.c5{grid-template-columns:repeat(5,1fr)}
.shots.c1{grid-template-columns:1fr}
.vshot{margin-top:calc(40*var(--u))}
.vshot video{display:block;width:100%%;height:auto;aspect-ratio:2000/1196;background:#fff}
.shots figure,.mq figure{position:relative;cursor:zoom-in;overflow:hidden;background:rgba(255,255,255,.35)}
.shots img{width:100%%;height:auto}
.shots img,.mq img{transition:filter .45s,opacity .45s}
.shots:hover figure:not(:hover) img,.mq:hover figure:not(:hover) img,.ndaw:has(figure:hover) figure:not(:hover) img{filter:grayscale(1);opacity:.35}
.ndaw figure{cursor:default}
.cap{font-size:var(--lbs)}
/* одна подпись на весь сайт: под картинкой, роликом, экраном и графиком; серая, var(--lbs), отступ 10 */
.cap,.phs figcaption,.hb .cap,.ch .cap{font-size:var(--lbs);line-height:1.45;color:var(--gray);margin-top:max(10px,calc(10*var(--u)))}
/* компактные карточки Juro */
.cards{display:grid;grid-template-columns:repeat(2,1fr);column-gap:calc(40*var(--u));row-gap:max(34px,calc(48*var(--u)));margin-top:max(24px,calc(36*var(--u)))}
.qc{border-top:1px solid var(--line);padding-top:max(30px,calc(40*var(--u)));display:flex;flex-direction:column;gap:.5em}
.qc .h3{margin:0}
.qc .lbl+.h3{margin-top:-.1em}
.qc cite{margin-top:.5em;font-size:var(--lbs)}
.qc q{quotes:none;font-family:var(--serif);font-size:max(18px,calc(15.5*var(--u)));line-height:1.15}
.qc cite{font-style:normal}
.qc .js{font-size:max(14.5px,calc(9.8*var(--u)));line-height:1.45}
.qc .js b{font-weight:400;color:var(--gray)}
.qc .js+.js{margin-top:.9em}
.qc .h3+.js{margin-top:.5em}
.qs{display:grid;grid-template-columns:repeat(3,1fr);gap:calc(10*var(--u));margin:calc(14*var(--u)) 0 calc(44*var(--u))}
.qs blockquote{background:var(--panel);padding:calc(18*var(--u)) calc(18*var(--u)) calc(16*var(--u));font-size:max(15px,calc(10.6*var(--u)));line-height:1.45;display:flex;flex-direction:column;justify-content:space-between;gap:1.4em}
.qs blockquote:first-child{font-family:var(--serif);font-size:max(20px,calc(16.5*var(--u)));line-height:1.14}
.qs cite{display:block;font-style:normal}
.jobs{display:grid;grid-template-columns:1fr 1fr;gap:calc(10*var(--u));margin:calc(14*var(--u)) 0 calc(44*var(--u))}
.jobs p{background:var(--panel);padding:calc(16*var(--u)) calc(18*var(--u));font-size:max(15px,calc(10.6*var(--u)));line-height:1.45}
.jobs p b{font-weight:400;color:var(--gray)}
.body .h3{margin-top:2em}
.body .h3:first-child{margin-top:0}
/* лента скриншотов */
.mqw{position:relative;margin:calc(120*var(--u)) var(--m) 0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 10%%,#000 90%%,transparent);mask-image:linear-gradient(90deg,transparent,#000 10%%,#000 90%%,transparent);cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.mqw.drag,.mqw.drag figure{cursor:grabbing}
.mqw img{-webkit-user-drag:none;pointer-events:none}

.mq{display:flex;gap:calc(8*var(--u));width:max-content;will-change:transform}
.mq figure img{height:var(--h);width:auto;max-width:none}
@keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%%)}}

/* NDA: маленькая стеклянная плашка */
.ndab{display:flex;width:fit-content;align-items:center;gap:.6em;margin-top:2.4em;padding:.55em 1em;background:rgba(255,255,255,.4);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),0 1px 0 rgba(0,0,0,.06)}
.ndab::before{content:"";width:.55em;height:.45em;border:1.5px solid currentColor;border-top-width:1.5px;margin-top:.25em;box-shadow:0 -.32em 0 -.05em var(--bg),0 -.32em 0 0 currentColor;border-radius:1px}
.lk{display:inline-flex;align-items:center;gap:.5em;margin-top:1.6em}
/* NDA */
.nda{position:relative;width:100vw;margin-left:calc(50%% - 50vw);height:100vh;height:100svh;min-height:520px;margin-top:calc(130*var(--u));background:#000;color:#ecebe8;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;cursor:default}
.nda .glow{position:absolute;left:0;top:0;width:calc(560*var(--u));height:calc(560*var(--u));min-width:380px;min-height:380px;border-radius:50%%;pointer-events:none;
  background:radial-gradient(closest-side,rgba(150,180,255,.55),rgba(210,150,255,.28) 38%%,rgba(120,230,210,.12) 62%%,transparent);filter:blur(30px);mix-blend-mode:screen;transform:translate(-50%%,-50%%)}
.nda h2{position:relative;font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(40px,calc(64*var(--u)));line-height:.9;letter-spacing:-.01em}
.nda p{position:relative;margin-top:1.6em;color:#8a8983}
.nums.three{grid-template-columns:repeat(3,1fr)}
.nums>div{min-width:0}
.mbr{display:none}
/* ссылка на Fluent */
.flu{margin:calc(110*var(--u)) var(--m) 0;padding-left:calc(100*var(--u))}
.fluc{display:grid;grid-template-columns:1fr calc(420*var(--u));column-gap:calc(60*var(--u));align-items:end;padding:calc(26*var(--u)) calc(30*var(--u)) calc(28*var(--u));background:rgba(255,255,255,.5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7);transition:background .4s}
.fluc:hover{background:rgba(255,255,255,.8)}
.fluc>.lbl{grid-column:1/-1;margin-bottom:calc(16*var(--u))}
.fluc .g{font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(30px,calc(38*var(--u)));line-height:.92;letter-spacing:-.01em}
.fluc:hover .ar{width:.84em}.fluc:hover .ar svg{transform:none}
/* NDA: стеклянная завеса поверх скриншотов */
.ndaw{position:relative;margin-top:calc(40*var(--u))}
.ndaw .shots{margin-top:0}
.ndaw .veil{position:absolute;left:0;right:0;bottom:0;top:38%%;-webkit-mask-image:linear-gradient(to bottom,transparent,#000 22%%);mask-image:linear-gradient(to bottom,transparent,#000 22%%);display:flex;align-items:center;justify-content:center;overflow:hidden;
  background:rgba(236,235,232,.2);-webkit-backdrop-filter:blur(0px);backdrop-filter:blur(0px);
  transition:backdrop-filter 1.8s var(--ease),-webkit-backdrop-filter 1.8s var(--ease),background 1.8s}
.ndaw.in .veil{-webkit-backdrop-filter:blur(26px) saturate(1.2);backdrop-filter:blur(26px) saturate(1.2);background:rgba(236,235,232,.45)}
.veil .sheen{position:absolute;inset:-50%%;background:linear-gradient(115deg,transparent 38%%,rgba(150,180,255,.35) 46%%,rgba(225,160,255,.3) 51%%,rgba(140,235,210,.28) 56%%,transparent 64%%);
  transform:translateX(-60%%);animation:sheen 7s cubic-bezier(.45,0,.2,1) infinite;mix-blend-mode:soft-light;pointer-events:none}
@keyframes sheen{0%%{transform:translateX(-60%%)}55%%,100%%{transform:translateX(60%%)}}
.veil .glow{position:absolute;left:var(--gx,50%%);top:var(--gy,50%%);width:calc(420*var(--u));height:calc(420*var(--u));min-width:280px;min-height:280px;transform:translate(-50%%,-50%%);border-radius:50%%;
  background:radial-gradient(closest-side,rgba(255,255,255,.55),rgba(190,200,255,.25) 50%%,transparent);mix-blend-mode:soft-light;pointer-events:none;transition:left .25s,top .25s}
.veil .ndab{position:relative;display:inline-flex;align-items:center;gap:.7em;margin:0;padding:.7em 1.2em;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.8),0 8px 30px rgba(0,0,0,.06);
  opacity:0;transform:translateY(10px);transition:opacity .9s .6s,transform .9s .6s var(--ease)}
.ndaw.in .veil .ndab{opacity:1;transform:none}
.veil .ndab::before{content:"";width:.6em;height:.5em;margin-top:.3em;border:1.5px solid currentColor;border-radius:1px;box-shadow:0 -.36em 0 -.06em rgba(255,255,255,.9),0 -.36em 0 0 currentColor}
@media (prefers-reduced-motion:reduce){.veil .sheen{animation:none}}
/* другие работы */
.early .side .lbl+.lbl{margin-top:.3em}
.early .pd{font-family:var(--mono);font-weight:500;font-size:var(--lbs);text-transform:uppercase;letter-spacing:.04em;color:var(--ink);margin-top:calc(10*var(--u))}
.early .meta{margin-top:calc(6*var(--u))}
/* отзывы: имя антиквой со стрелкой */
.recs .rn{display:inline-block;font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(17px,calc(15*var(--u)));line-height:.95;letter-spacing:-.005em}
.recs figure:hover .ar{width:.84em}.recs figure:hover .ar svg{transform:none}
.recs .rl{margin-top:.5em}
/* песок */
.hero .w{display:inline-block;white-space:nowrap}
.hero .c{display:inline-block;will-change:transform;transform-origin:50%% 60%%}
/* переходы между страницами */
html.vt #gl{visibility:hidden}
html.vt .item.gl-on .asset video{opacity:1!important}
/* было / стало */
.cmp{position:relative;margin-top:calc(44*var(--u));user-select:none;-webkit-user-select:none;touch-action:pan-y}
.cmp .in{position:relative;overflow:visible;aspect-ratio:2374/1252}.cmp.drag .in{cursor:grabbing!important}
.cmp img{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover;pointer-events:none}
.cmp .b{clip-path:inset(0 0 0 var(--p,50%%))}
.cmp .hd{position:absolute;top:0;bottom:0;left:var(--p,50%%);width:1px;background:var(--ink);pointer-events:none;z-index:6}
.cmp .hd::after{content:"";position:absolute;left:50%%;top:50%%;width:calc(24*var(--u));height:calc(24*var(--u));min-width:34px;min-height:34px;transform:translate(-50%%,-50%%);border-radius:50%%;background:var(--ink)}
.cmp .hd svg{position:absolute;z-index:1;left:50%%;top:50%%;width:14px;height:14px;transform:translate(-50%%,-50%%);color:#fff}
.cmp .tg{position:absolute;z-index:3;bottom:calc(10*var(--u));background:var(--ink);color:#fff;padding:.25em .7em;pointer-events:none}
.cmp .tg.l{left:calc(10*var(--u))}.cmp .tg.r{right:calc(10*var(--u))}
/* назад / вперёд */
.pn{display:grid;grid-template-columns:1fr 1fr;column-gap:calc(40*var(--u));margin:calc(170*var(--u)) var(--m) 0}
.pn a{display:block}
.pn a.nx{text-align:right}
.pn .n{font-family:var(--serif);font-weight:400;text-transform:uppercase;font-size:max(28px,calc(34*var(--u)));line-height:.95;margin-top:.25em;display:block}
.pn a:hover .ar{width:.84em}
.pn a.nx:hover .ar svg{transform:none}
.pn a.pv .ar svg{transform:translateX(110%%) rotate(180deg);right:auto;left:0}
.pn a.pv:hover .ar svg{transform:rotate(180deg)}
/* увеличение скриншотов */
.lb{position:fixed;inset:0;z-index:50;background:rgba(236,235,232,.96);display:none;align-items:center;justify-content:center;cursor:zoom-out}
.lb.on{display:flex}
.lb img,.lb video{max-width:calc(100vw - 2*var(--m));max-height:calc(100dvh - 110px);box-shadow:0 0 0 1px var(--line);display:block}
.lb .bar{position:absolute;left:var(--m);right:var(--m);bottom:20px;display:flex;justify-content:space-between;align-items:center}
.lb .bar nav{display:flex;gap:2em}

@media (max-width:700px){
  :root{--m:20px}
  .top nav{gap:16px}
  .ddp{position:fixed;top:var(--hh);left:0;right:0;padding:6px 20px 16px}
  .ddp a{padding:.75em 0}
  .phead{padding:120px 0 10px}
  .sec{grid-template-columns:1fr;row-gap:20px;padding:16px 0 64px}
  .hero{box-sizing:border-box;min-height:calc(88svh - 96px);padding:110px 20px 64px;display:flex;flex-direction:column;justify-content:center}
  .big{font-size:calc((100vw - 40px)*.0975);line-height:1.06}.big .hdt{display:none}.big .hmb{display:inline}
  .hint{margin-bottom:56px}
  #list{height:auto;padding:0}
  .row,.early .item{position:static;height:auto;margin-bottom:104px}
  .row .hit{display:none}
  .asset,.early .asset{position:relative;left:0!important;width:100%%;height:auto;aspect-ratio:449/280}
  .txt,.early .txt{position:static;width:auto;margin-top:18px;padding:0 20px}
  .ttl,.early .ttl{font-size:38px}
  .row.l .ttl{display:block}
  .row.l .ttl .ar svg{left:auto;right:0;transform:translateX(-110%%)}
  .row.l.hov .ttl .ar svg,.row.l .ttl .ar svg:is(.hov *){transform:none}
  .meta,.early .meta{margin-top:12px}
  .early{margin:0;display:block}.early>.side{display:none}.early .grid3{display:block}
  .recs{padding:48px 0 0;margin-top:0}.recs .grid{grid-template-columns:1fr;row-gap:64px}.recs .rn{font-size:22px}
  .foot{padding:72px 20px 28px;flex-wrap:wrap;gap:12px}.foot nav{gap:16px}
  .gl{flex-direction:column;align-items:flex-start;gap:4px;padding:16px 0 12px}
  .gl .g{font-size:11vw}.gl .side{padding:0}
  .abt{grid-template-columns:1fr;row-gap:30px}.abt .tx{max-width:none}.mbr{display:inline}
  .ph{width:46%%;aspect-ratio:1013/1299}
  .edu{grid-template-columns:1fr;row-gap:28px}
  .nums,.nums.four,.nums.three{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:34px;column-gap:20px}.nums b{font-size:40px}.nums p{white-space:normal}.nums.cs b{font-size:32px}
  .xr{grid-template-columns:1fr auto;column-gap:16px;row-gap:4px;padding:14px 0}.xp .co{grid-column:1;grid-row:1}.xp .yr{grid-column:2;grid-row:1;text-align:right}.xr>.lbl:not(.yr){grid-column:1/-1;grid-row:2}
  .case .chead{grid-template-columns:1fr;row-gap:30px;padding-top:22px}
  .chead h1{font-size:14vw}
  .case .chead{padding-top:28px}
  .chead .rp{margin-top:26px}
  .chead .item{margin:0 -20px}
  .cintro{grid-template-columns:1fr;row-gap:40px;padding:0;margin-top:64px}
  .panel{margin:56px 0 0;padding:24px 20px 28px}
  .study,.panel+.study{padding:0;margin-top:72px}
  .csnav{grid-template-columns:1fr;gap:10px;margin:56px var(--m) 0}.csnav a{padding:18px 20px 20px;gap:8px}
  .projsep{margin-top:120px;padding-top:36px}
  .chap{grid-template-columns:1fr;row-gap:22px;margin-top:84px}
  .chap .ct{position:static}
  .shots,.shots.c3{grid-template-columns:1fr;gap:8px}.shots.c5{grid-template-columns:1fr 1fr}
  .cmp{margin-left:-20px;margin-right:-20px}.cmp .in{aspect-ratio:2000/1252}
  .vshot,.shots{margin-top:23px}
  .qs,.jobs,.cards{grid-template-columns:1fr}
  .ndaw .shots,.ndaw .shots.c3{margin-left:0;margin-right:0}
  .mqw{margin-top:72px}.mq figure img{height:var(--hm)}
  .pn{margin-top:96px;column-gap:16px}.pn .n{font-size:24px}
}
''' % dict(BG=BG)

# ------------------------------------------------------------------ JS
SCRAMBLE = open(os.path.join(HERE, "scramble.src.js"), encoding="utf-8").read()
SCRAMBLE = SCRAMBLE.replace('".top nav a, .foot span, .foot a, .meta .mt, .recs .rl, [data-scr]"', '".top nav > a, .top .ddb .t, .foot span, .foot a, .meta .lbl, .recs .rl, .case main .lbl, .about main .lbl, [data-scr]"')
SCRAMBLE = SCRAMBLE.replace('function add(el,delay){ if(!el) return;', 'function add(el,delay){ if(!el||el.closest(".mq,.cmp,.ddp")||el.textContent.trim().length>42) return;')
SCRAMBLE = SCRAMBLE.replace('document.querySelectorAll(".top a, .foot a")', 'document.querySelectorAll(".top nav > a, .top .ddb .t, .foot a")')
assert 'length>42' in SCRAMBLE and '.case main .lbl' in SCRAMBLE and '.top .ddb .t, .foot a")' in SCRAMBLE

SCRAMBLE = SCRAMBLE.replace('/* что набираем: только меню */', 'window.__scr=function(el){if(!el.classList.contains("scr-pre"))run(el,"resc",0)};\n/* что набираем: только меню */')
assert 'window.__scr' in SCRAMBLE
COMMON_JS = r'''
/* звук: выключен по умолчанию, синтез в браузере (без файлов), только на устройствах с наведением */
(function(){var b=document.querySelector(".snd");if(!b||!matchMedia("(hover:hover)").matches)return;
var C=window.AudioContext||window.webkitAudioContext;if(!C){b.style.display="none";return}
var on=false,ac=null,out=null,nb=null;try{on=localStorage.getItem("zv-snd")==="1"}catch(e){}
function ctx(){if(!ac){ac=new C();var k=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.55;out.connect(k);k.connect(ac.destination);
nb=ac.createBuffer(1,Math.floor(ac.sampleRate*.06),ac.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}
if(ac.state==="suspended")ac.resume();return ac}
function ready(){return on&&ac&&ac.state==="running"}
function env(g,t,a,v,dur){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
function click(lv){if(!ready())return;var t=ac.currentTime;
var n=ac.createBufferSource();n.buffer=nb;var f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=2100;f.Q.value=1.1;var lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3200;var g=ac.createGain();env(g,t,.004,.033*lv,.04);n.connect(f);f.connect(lp);lp.connect(g);g.connect(out);n.start(t);n.stop(t+.06);
var o=ac.createOscillator();o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(560,t+.035);var h=ac.createGain();env(h,t,.004,.009*lv,.05);o.connect(h);h.connect(out);o.start(t);o.stop(t+.06)}
/* клик по кейсу: другой звук, глуше и плотнее, «нажатие» */
function press(){if(!ready())return;var t=ac.currentTime;
var n=ac.createBufferSource();n.buffer=nb;var f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=2300;f.Q.value=1.1;var lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3600;var g=ac.createGain();env(g,t,.0012,.04,.016);n.connect(f);f.connect(lp);lp.connect(g);g.connect(out);n.start(t);n.stop(t+.03);
var o=ac.createOscillator();o.frequency.setValueAtTime(1000,t);o.frequency.exponentialRampToValueAtTime(640,t+.015);var h=ac.createGain();env(h,t,.0012,.011,.02);o.connect(h);h.connect(out);o.start(t);o.stop(t+.03)}
/* большой текст: шорох частиц, короткие зёрна шума; правее выше, быстрее громче */
var lt=0,lx=-1;
function grain(x,lv){var t=ac.currentTime,n=ac.createBufferSource();n.buffer=nb;n.playbackRate.value=.55+Math.random()*.2;
var f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=520+x*1100+Math.random()*120;f.Q.value=1.6;var lp=ac.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1800;
var g=ac.createGain();env(g,t,.006,.075*lv,.06+Math.random()*.02);n.connect(f);f.connect(lp);lp.connect(g);g.connect(out);n.start(t,Math.random()*.02);n.stop(t+.09)}
var acc=0;window.SFX={hero:function(x,sp){if(!ready())return;acc+=sp;var n=performance.now();if(acc<26||n-lt<110)return;lt=n;lx=x;var v=Math.min(1,acc/120);acc=0;
click(.6+.2*v)}};
/* тумблер: щелчок механизма, вниз на включение и выше на выключение */
function toggle(up){if(!ready())return;var t=ac.currentTime;[0,.045].forEach(function(dt,k){var n=ac.createBufferSource();n.buffer=nb;var f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=(up?2600:1900)+k*900;f.Q.value=3;var g=ac.createGain();env(g,t+dt,.0015,k?.09:.15,.03);n.connect(f);f.connect(g);g.connect(out);n.start(t+dt);n.stop(t+dt+.04)})}
function set(v){on=v;b.setAttribute("aria-pressed",v?"true":"false");try{localStorage.setItem("zv-snd",v?"1":"0")}catch(e){}}
set(on);
b.addEventListener("click",function(){if(on){toggle(true);set(false)}else{set(true);ctx();setTimeout(function(){toggle(false)},40)}});
["pointerdown","keydown"].forEach(function(ev){addEventListener(ev,function(){if(on)ctx()},{passive:true})});
function caseEl(e){var t=e.target.closest&&e.target.closest(".item,.pn a,.gl,.snd");if(t&&t.classList.contains("item")&&!t.querySelector("a"))t=null;return t}
var cur=null;document.addEventListener("pointerover",function(e){if(!on)return;var t=caseEl(e);if(t===cur)return;cur=t;if(!t)return;if(!ac)ctx();click(1)},{passive:true});
document.addEventListener("pointerdown",function(e){var t=caseEl(e);if(!on||!t||t===b)return;ctx();press()},{passive:true});
document.addEventListener("click",function(e){if(!on||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var a=e.target.closest&&e.target.closest("a[href]");if(!a||!caseEl(e)||a.target==="_blank")return;e.preventDefault();setTimeout(function(){location.href=a.href},150)});
})();
/* шапка: подложка появляется при прокрутке */
(function(){var t=document.querySelector(".top");function f(){t.classList.toggle("sc",scrollY>12)}f();addEventListener("scroll",f,{passive:true})})();
/* бургер на мобилке */
(function(){var b=document.querySelector(".burg"),m=document.getElementById("mnav");if(!b||!m)return;var h=document.documentElement;
function set(o){h.classList.toggle("mopen",o);b.setAttribute("aria-expanded",o?"true":"false");m.setAttribute("aria-hidden",o?"false":"true");h.style.overflow=o?"hidden":""}
b.addEventListener("click",function(){set(!h.classList.contains("mopen"))});
m.addEventListener("click",function(e){if(e.target.closest("a"))set(false)});
document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
addEventListener("resize",function(){if(innerWidth>700)set(false)})})();
/* меню Works */
(function(){
var dd=document.querySelector(".dd"); if(!dd) return;
var b=dd.querySelector(".ddb"),t=null,fine=matchMedia("(hover: hover) and (pointer: fine)").matches;
function set(o){dd.classList.toggle("open",o);b.setAttribute("aria-expanded",o?"true":"false")}
b.addEventListener("click",function(e){e.stopPropagation();set(!dd.classList.contains("open"))});
if(fine){dd.addEventListener("pointerenter",function(){clearTimeout(t);set(true)});dd.addEventListener("pointerleave",function(){t=setTimeout(function(){set(false)},180)})}
document.addEventListener("click",function(e){if(!dd.contains(e.target))set(false)});
document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false)});
})();
/* десктоп: цветной только один кейс, ближайший к центру экрана или тот, на который навели; остальные ч/б и полупрозрачные */
(function(){
if(matchMedia("(hover: none)").matches) return;
var raf=0;
function pick(){raf=0;var els=[].slice.call(document.querySelectorAll(".item"));if(!els.length)return;var c=innerHeight/2,best=null,bd=1e9;
  els.forEach(function(el){var r=el.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-c);if(d<bd){bd=d;best=el}});
  window.__activeLi=best;els.forEach(function(el){el.classList.toggle("act",el===window.__activeLi)})}
function sched(){if(!raf)raf=requestAnimationFrame(pick)}
addEventListener("scroll",sched,{passive:true});addEventListener("resize",sched);addEventListener("load",sched);sched();
})();
/* телефон: активен один блок, ближайший к центру экрана (стрелка, цвет), остальные гаснут */
(function(){
if(!matchMedia("(hover: none)").matches) return;
var raf=0;
function pickIn(sel){var els=[].slice.call(document.querySelectorAll(sel));if(!els.length)return null;var c=innerHeight/2,best=null,bd=1e9;
  els.forEach(function(el){var r=el.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-c);if(d<bd){bd=d;best=el}});
  var on=bd<innerHeight*.5?best:null;els.forEach(function(el){el.classList.toggle("hov",el===on)});return on}
function pick(){raf=0;window.__activeLi=pickIn(".item")}
var held=0;
function sched(){if(!raf&&!held)raf=requestAnimationFrame(pick)}
[].forEach.call(document.querySelectorAll(".gl"),function(g){
  function on(){held=1;[].forEach.call(document.querySelectorAll(".gl"),function(x){x.classList.toggle("hov",x===g)})}
  function off(){setTimeout(function(){held=0;g.classList.remove("hov");sched()},500)}
  g.addEventListener("touchstart",on,{passive:true});g.addEventListener("touchend",off);g.addEventListener("touchcancel",off);
  g.addEventListener("contextmenu",function(e){e.preventDefault()})});
addEventListener("scroll",sched,{passive:true});addEventListener("resize",sched);addEventListener("load",sched);
setTimeout(pick,150);setTimeout(pick,900);
})();
/* NDA: свечение за курсором */
(function(){
var s=document.querySelector(".nda"); if(!s) return;
var g=s.querySelector(".glow"),x=.5,y=.5,tx=.5,ty=.5,on=false,t0=performance.now();
s.addEventListener("pointermove",function(e){var r=s.getBoundingClientRect();tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;on=true});
s.addEventListener("pointerleave",function(){on=false});
(function loop(now){
  if(!on){var k=(now-t0)/1000;tx=.5+Math.cos(k*.35)*.22;ty=.5+Math.sin(k*.5)*.18}
  x+=(tx-x)*.07;y+=(ty-y)*.07;
  g.style.left=(x*100).toFixed(2)+"%";g.style.top=(y*100).toFixed(2)+"%";
  requestAnimationFrame(loop)})(t0);
})();
/* ленты скриншотов: бесконечная прокрутка, тянется мышью и колесом */
(function(){
var red=matchMedia("(prefers-reduced-motion: reduce)").matches;
[].forEach.call(document.querySelectorAll(".mqw"),function(w){
  var q=w.querySelector(".mq"),base=[].slice.call(q.children),x=0,half=0,v=0,hover=false,drag=false,sx=0,x0=0,moved=0,last=performance.now();
  base.forEach(function(f,i){f.dataset.k=i});
  function measure(){
    var need=innerWidth*1.15,set=0;base.forEach(function(f){set+=f.getBoundingClientRect().width});if(!set)return;
    var gap=parseFloat(getComputedStyle(q).columnGap)||0;set+=gap*base.length;
    var k=Math.max(1,Math.ceil(need/set));
    while(q.children.length<base.length*k*2){base.forEach(function(f){var c=f.cloneNode(true);c.setAttribute("aria-hidden","true");c.classList.add("cl");q.appendChild(c)})}
    half=set*Math.ceil(q.children.length/base.length/2)}
  function ready(){measure()}
  var imgs=w.querySelectorAll("img"),n=imgs.length;[].forEach.call(imgs,function(i){if(i.complete)n--;else i.addEventListener("load",function(){if(--n<=0)ready()},{once:true})});if(n<=0)ready();
  addEventListener("resize",measure);
  w.addEventListener("pointerenter",function(e){if(e.pointerType==="mouse")hover=true});
  w.addEventListener("pointerleave",function(){hover=false});
  w.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse"&&e.button!==0)return;drag=true;moved=0;sx=e.clientX;x0=x});
  addEventListener("pointermove",function(e){if(!drag)return;var d=e.clientX-sx;moved=Math.max(moved,Math.abs(d));if(moved>6)w.classList.add("drag");x=x0+d});
  function up(){drag=false;w.classList.remove("drag")}
  addEventListener("pointerup",up);addEventListener("pointercancel",up);
  w.addEventListener("click",function(e){if(moved>6){e.stopPropagation();e.preventDefault()}},true);
  w.addEventListener("wheel",function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){x-=e.deltaX;e.preventDefault()}},{passive:false});
  (function loop(now){var dt=Math.min(.05,(now-last)/1000);last=now;
    var tv=(red||drag)?0:(hover?0:-42);v+=(tv-v)*Math.min(1,dt*4);x+=v*dt;
    if(half){x=((x%half)-half)%half}
    q.style.transform="translate3d("+x.toFixed(2)+"px,0,0)";requestAnimationFrame(loop)})(last);
});
})();
/* метрики в кейсах: при наведении перебираются подписи */
(function(){
[].forEach.call(document.querySelectorAll(".case .nums>div"),function(c){var t=0;
  c.addEventListener("pointerenter",function(e){if(e.pointerType!=="mouse"||!window.__scr)return;var n=performance.now();if(n-t<700)return;t=n;
    [].forEach.call(c.querySelectorAll(".lbl"),function(l){window.__scr(l)})});
});
})();
/* увеличение скриншотов по клику */
(function(){
function ok(e){return !e.closest(".ndaw,.syn .sw,.lb,a,.cmp,header,nav,footer,.mq figure[aria-hidden]")}
var figs=[].slice.call(document.querySelectorAll(".shots figure, .mq figure:not([aria-hidden]), main video, main img")).filter(function(e){
  if(!ok(e))return false;if(e.tagName!=="FIGURE"&&e.closest(".shots figure, .mq figure"))return false;return true});
if(!figs.length) return;
figs.forEach(function(f){f.style.cursor="zoom-in"});
var lb=document.createElement("div");lb.className="lb";lb.innerHTML='<img alt=""><video muted loop playsinline autoplay disablepictureinpicture></video><div class="bar"><span class="lbl gray" id="lbc"></span><nav><button class="lbl" data-d="-1">Prev</button><button class="lbl" data-d="1">Next</button><button class="lbl" data-d="0">Close</button></nav></div>';
document.body.appendChild(lb);
var im=lb.querySelector("img"),vd=lb.querySelector("video"),cn=lb.querySelector("#lbc"),i=0;
function media(f){return f.tagName==="FIGURE"?(f.querySelector("img,video")):f}
function show(k){i=(k+figs.length)%figs.length;var f=figs[i],m=media(f);
  var c=f.tagName==="FIGURE"?f.querySelector("figcaption"):null;cn.textContent=(i+1)+" / "+figs.length+(c?"  "+c.textContent:"");
  if(m.tagName==="VIDEO"){im.style.display="none";vd.style.display="";if(vd.getAttribute("src")!==(m.getAttribute("src")||m.currentSrc)){vd.src=m.getAttribute("src")||m.currentSrc;vd.poster=m.poster||""}vd.play&&vd.play().catch(function(){})}
  else{vd.pause();vd.style.display="none";im.style.display="";im.src=m.currentSrc||m.src}
  lb.classList.add("on");document.documentElement.style.overflow="hidden"}
function hide(){lb.classList.remove("on");vd.pause();document.documentElement.style.overflow=""}
document.addEventListener("click",function(e){if(lb.contains(e.target))return;var t=e.target.closest&&e.target.closest(".shots figure, .mq figure, main video, main img");if(!t)return;
  var f=t.closest(".shots figure, .mq figure")||t;
  if(f.classList.contains("cl")){f=[].filter.call(f.parentNode.children,function(x){return !x.classList.contains("cl")&&x.dataset.k===f.dataset.k})[0]}
  var k=figs.indexOf(f);if(k>=0){e.preventDefault();show(k)}});
lb.addEventListener("click",function(e){var d=e.target.dataset&&e.target.dataset.d;if(d==="1"||d==="-1"){e.stopPropagation();show(i+ +d)}else hide()});
document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key==="Escape")hide();if(e.key==="ArrowRight")show(i+1);if(e.key==="ArrowLeft")show(i-1)});
})();
/* было / стало: тянем разделитель */
(function(){
[].forEach.call(document.querySelectorAll(".cmp .in"),function(el){
  var drag=false,dx=0,box=el.parentNode,kn=box.querySelector(".hd");
  function set(x){var r=el.getBoundingClientRect(),p=Math.max(0,Math.min(1,(x-r.left)/r.width));box.style.setProperty("--p",(p*100).toFixed(2)+"%")}
  function near(e){var r=el.getBoundingClientRect(),k=kn.getBoundingClientRect(),R=parseFloat(getComputedStyle(kn,"::after").width)/2+8;return Math.hypot(e.clientX-k.left,e.clientY-(r.top+r.height/2))<=Math.max(R,26)}
  el.addEventListener("pointerdown",function(e){if(!near(e))return;drag=true;dx=e.clientX-kn.getBoundingClientRect().left;el.setPointerCapture(e.pointerId);box.classList.add("drag");e.preventDefault()});
  el.addEventListener("pointermove",function(e){if(drag){set(e.clientX-dx);return}el.style.cursor=near(e)?"grab":""});
  function up(){drag=false;box.classList.remove("drag")}
  el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
});
})();
/* mailto внутри встроенного окна открывает пустую страницу: там копируем адрес */
(function(){
if(window.top===window) return;
function copy(v,ok){function old(){var i=document.createElement("textarea");i.value=v;i.style.position="fixed";i.style.opacity="0";document.body.appendChild(i);i.select();try{document.execCommand("copy");ok()}catch(e){}i.remove()}
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok,old); else old()}
[].forEach.call(document.querySelectorAll('a[href^="mailto:"]'),function(a){
  a.addEventListener("click",function(e){e.preventDefault();var v=a.getAttribute("href").replace(/^mailto:/,"");
    copy(v,function(){var row=a.closest(".gl"),b=row&&row.querySelector(".cpi");
      if(b){b.classList.add("ok");setTimeout(function(){b.classList.remove("ok")},1600)}
      else{a.classList.add("cp");setTimeout(function(){a.classList.remove("cp")},1400)}})})});
})();
/* копирование почты */
(function(){var b=document.querySelector(".cpi");if(!b)return;var t;
b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation();var v=b.dataset.v;
  function ok(){b.classList.add("ok");clearTimeout(t);t=setTimeout(function(){b.classList.remove("ok")},1600)}
  function old(){var i=document.createElement("textarea");i.value=v;i.style.position="fixed";i.style.opacity="0";document.body.appendChild(i);i.select();try{document.execCommand("copy");ok()}catch(e){}i.remove()}
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok,old); else old()});
})();
/* NDA: завеса затуманивается при появлении, блик идёт за курсором */
(function(){var n=document.getElementById("nda");if(!n)return;var v=n.querySelector(".veil");
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){setTimeout(function(){n.classList.add("in")},250);io.disconnect()}},{threshold:.35});io.observe(n)}else n.classList.add("in");
n.addEventListener("pointermove",function(e){var r=n.getBoundingClientRect();v.style.setProperty("--gx",((e.clientX-r.left)/r.width*100).toFixed(1)+"%");v.style.setProperty("--gy",((e.clientY-r.top)/r.height*100).toFixed(1)+"%")});
n.addEventListener("pointerleave",function(){v.style.setProperty("--gx","50%");v.style.setProperty("--gy","50%")});})();

/* ролики-превью: играет только один, тот что лучше всего виден; при переходе к нему стартует с начала */
(function(){var vs=[].slice.call(document.querySelectorAll(".vshot video"));if(!vs.length||!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var ratio=new Map(),cur=null;
function pick(){var best=null,br=.6;vs.forEach(function(v){var r=ratio.get(v)||0;if(r>br){br=r;best=v}});
 if(best===cur)return;
 if(cur)cur.pause();
 cur=best;
 if(cur){try{cur.currentTime=0}catch(e){}var p=cur.play();if(p&&p.catch)p.catch(function(){})}}
var io=new IntersectionObserver(function(es){es.forEach(function(e){ratio.set(e.target,e.intersectionRatio)});pick()},{threshold:[0,.2,.4,.6,.7,.8,.9,1]});
vs.forEach(function(v){io.observe(v)})})();
(function(){var ps=[].slice.call(document.querySelectorAll(".phs video,.pair video"));if(!ps.length||!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){var p=v.play();if(p&&p.catch)p.catch(function(){})}else v.pause()})},{threshold:.25});
ps.forEach(function(v){io.observe(v)})})();
/* iPhone в режиме энергосбережения не запускает видео сам: запускаем по касанию */
(function(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
["touchend","click"].forEach(function(ev){addEventListener(ev,function(){[].forEach.call(document.querySelectorAll(".vshot video,.phs video,.pair video"),function(v){
 if(!v.paused)return;var r=v.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){var p=v.play();if(p&&p.catch)p.catch(function(){})}})},{passive:true})})})();
'''

_old = open(os.path.join(HERE, "content_src.py"), encoding="utf-8").read()

INK_JS = r'''
/* первый экран: под курсором текст рассыпается в песок */
(function(){
if(!matchMedia("(hover: hover) and (pointer: fine)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches) return;
var w=document.querySelector(".inkw"); if(!w) return;
var h=w.querySelector("h1"),cv=document.createElement("canvas"),ctx=cv.getContext("2d");
cv.className="sand";cv.setAttribute("aria-hidden","true");w.appendChild(cv);
var PAD=40,dpr=Math.min(2,window.devicePixelRatio||1),W=0,H=0,N=0,ox,oy,px,py,rnd,ready=false;
var mx=-1e4,my=-1e4,r=0,tr=0,vx=0,vy=0,lx=0,ly=0,raf=0,t0=performance.now();
function build(){
  var b=w.getBoundingClientRect();W=b.width+PAD*2;H=b.height+PAD*2;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  var off=document.createElement("canvas");off.width=cv.width;off.height=cv.height;var o=off.getContext("2d");
  o.scale(dpr,dpr);o.fillStyle="#000";o.textBaseline="alphabetic";
  var walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT),n,rg=document.createRange();
  while((n=walker.nextNode())){
    var cs=getComputedStyle(n.parentNode),up=cs.textTransform==="uppercase";
    o.font=cs.fontStyle+" "+cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
    try{o.letterSpacing="0px"}catch(e){}
    var t=n.textContent;
    for(var i=0;i<t.length;i++){
      var ch=up?t[i].toUpperCase():t[i]; if(/\s/.test(ch)) continue;
      rg.setStart(n,i);rg.setEnd(n,i+1);var rr=rg.getClientRects()[0]; if(!rr||!rr.width) continue;
      var m=o.measureText(ch),asc=m.fontBoundingBoxAscent||parseFloat(cs.fontSize)*.8;
      o.fillText(ch,rr.left-b.left+PAD,rr.top-b.top+PAD+asc);
    }
  }
  var d=o.getImageData(0,0,off.width,off.height).data,step=Math.max(2,Math.round(2.6*dpr)),pts=[];
  for(var y=0;y<off.height;y+=step) for(var x=0;x<off.width;x+=step) if(d[(y*off.width+x)*4+3]>110) pts.push(x/dpr,y/dpr);
  N=pts.length/2;ox=new Float32Array(N);oy=new Float32Array(N);px=new Float32Array(N);py=new Float32Array(N);rnd=new Float32Array(N);
  for(var k=0;k<N;k++){ox[k]=px[k]=pts[k*2];oy[k]=py[k]=pts[k*2+1];rnd[k]=Math.random()}
  ready=true;
}
function mask(){
  var g="radial-gradient(circle "+r.toFixed(1)+"px at "+(mx-PAD).toFixed(1)+"px "+(my-PAD).toFixed(1)+"px, transparent 0, transparent 46%, #000 86%)";
  h.style.webkitMaskImage=g;h.style.maskImage=g;
}
function loop(now){
  r+=(tr-r)*.08;vx*=.9;vy*=.9;
  var k=(now-t0)/1000,busy=r>1;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle="#000";
  if(r>1) mask(); else {h.style.webkitMaskImage=h.style.maskImage=""}
  var R=Math.max(r,1),s=1.35;
  for(var i=0;i<N;i++){
    var dx=ox[i]-mx,dy=oy[i]-my,dd=dx*dx+dy*dy,tx=ox[i],ty=oy[i],a=0;
    if(dd<R*R*1.1){
      var d=Math.sqrt(dd),f=Math.max(0,1-d/R);
      a=Math.min(1,Math.max(0,(0.86-d/R)/0.4));
      var e=f*f,ang=rnd[i]*6.283+k*.6;
      tx=ox[i]+dx/(d||1)*e*26+Math.cos(ang)*e*9+vx*e*.6;
      ty=oy[i]+dy/(d||1)*e*18+Math.sin(ang)*e*9+e*e*22+vy*e*.4;
    }
    px[i]+=(tx-px[i])*.14;py[i]+=(ty-py[i])*.14;
    var mv=Math.abs(px[i]-ox[i])+Math.abs(py[i]-oy[i]);
    if(mv>.4) busy=true;
    if(a>0.02){ctx.globalAlpha=a;ctx.fillRect(px[i],py[i],s,s)}
    else if(mv>.6&&r>1){ctx.globalAlpha=Math.min(1,mv/14);ctx.fillRect(px[i],py[i],s,s)}
  }
  ctx.globalAlpha=1;
  raf=busy?requestAnimationFrame(loop):0;
}
function go(){ if(!raf) raf=requestAnimationFrame(loop) }
addEventListener("pointermove",function(e){
  if(!ready) return;
  var b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  var inside=x>-40&&x<W+40&&y>-40&&y<H+40;
  if(inside&&x>=0&&x<=W&&window.SFX)SFX.hero(x/W,Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly));
  vx+=(e.clientX-lx)*.5;vy+=(e.clientY-ly)*.5;lx=e.clientX;ly=e.clientY;
  mx=x;my=y;tr=inside?Math.max(110,Math.min(190,innerWidth*.11)):0;go();
},{passive:true});
document.addEventListener("pointerleave",function(){tr=0;go()});
var rt;addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){ready=false;build()},200)});
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){requestAnimationFrame(build)});
})();
'''
WARP_JS = _old[_old.index("WARP_JS = r'''") + len("WARP_JS = r'''"):_old.index("'''", _old.index("WARP_JS = r'''") + 20)]

def home_gl():
    s = open(os.path.join(HERE, "home_gl.src.js"), encoding="utf-8").read()
    a = s.index("var ARROW="); b = s.index('}).join("");', a) + len('}).join("");')
    new = r"""var ARROW=%s;
function tile(p,cls,st){
  return '<article class="item '+cls+'"'+st+'>'+
    '<a class="hit" href="'+esc(p.href)+'" tabindex="-1" aria-hidden="true"></a>'+
    '<a class="asset" href="'+esc(p.href)+'" aria-label="'+esc(p.title)+'"><video src="'+esc(p.video)+'" poster="'+esc(p.video.replace(/\.mp4$/,'.jpg'))+'" muted loop playsinline preload="auto" autoplay></video></a>'+
    '<a class="txt" href="'+esc(p.href)+'">'+
      '<h3 class="ttl">'+esc(p.title)+ARROW+'</h3>'+
      '<div class="meta"><p class="lbl role">'+esc(p.role)+'</p><p class="lbl dt">'+esc(p.period)+'</p>'+(p.metric||[]).map(function(m){return '<p class="lbl mt">'+esc(m)+'</p>'}).join('')+'</div>'+
    '</a></article>';
}
if(window.PROJECTS&&document.getElementById("list")){
var bigP=PROJECTS.filter(function(p){return p.big}),smallP=PROJECTS.filter(function(p){return !p.big});
document.getElementById("list").style.setProperty("--n",bigP.length);document.getElementById("list").innerHTML=bigP.map(function(p,i){return tile(p,'row '+(i%%2?'l':'r'),' style="--y:'+(440*i)+'"')}).join("");
document.getElementById("early").innerHTML=smallP.map(function(p){return tile(p,'','')}).join("");
}""" % json.dumps(ARROW)
    s = s[:a] + new + s[b:]
    def rep(x, y):
        nonlocal s
        assert x in s, x[:60]
        s = s.replace(x, y, 1)
    # наведение на одно видео: остальные ч/б и полупрозрачные
    rep('uniform vec2 uSize;uniform vec3 uTint;', 'uniform vec2 uSize;uniform vec3 uTint;uniform float uDim;')
    rep(' col*=uTint;\\n', ' col*=uTint;\\n col=mix(col,vec3(dot(col,vec3(.299,.587,.114))),uDim);\\n')
    rep(' float a=uOpacity*mask;', ' float a=uOpacity*mask*(1.-uDim*.62);')
    rep('el.addEventListener("pointerenter",function(){clearTimeout(hovT);it.li.classList.add("hov");tween(1,1.8)});', 'el.addEventListener("pointerenter",function(e){if(e.pointerType==="touch")return;clearTimeout(hovT);it.li.classList.add("hov");window.__hovIt=it;tween(1,1.8)});')
    rep('el.addEventListener("pointerleave",function(){clearTimeout(hovT);hovT=setTimeout(function(){it.li.classList.remove("hov")},60);tween(0,1.2)});', 'el.addEventListener("pointerleave",function(e){if(e.pointerType==="touch")return;clearTimeout(hovT);hovT=setTimeout(function(){it.li.classList.remove("hov");if(window.__hovIt===it)window.__hovIt=null},60);tween(0,1.2)});')
    rep('gl.uniform1f(U.uHover,it.hover);', 'it.dim=(it.dim||0)+((((window.__hovIt&&window.__hovIt!==it)||(!window.__hovIt&&window.__activeLi&&window.__activeLi!==it.li))?1:0)-(it.dim||0))*.1;gl.uniform1f(U.uDim,it.dim);gl.uniform1f(U.uHover,it.hover);')
    rep("var haveFluid=!!extCBF;", "var haveFluid=false;   // свечение под курсором убрано")
    rep("var BG=[1,1,1];", "var BG=%s;" % json.dumps(BG_RGB))
    # растяжение при прокрутке на десктопе втрое слабее прежнего
    rep("gl.uniform1f(U.uFisheye,CFG.FISHEYE*3);gl.uniform1f(U.uVelocity,sv);", "gl.uniform1f(U.uFisheye,CFG.FISHEYE*(touch?3:1));gl.uniform1f(U.uVelocity,touch?sv:sv*.2);")
    rep("/* телефон: canvas лежит в документе", "if(!touch){CFG.EDGE_ZONE=.14;CFG.LENS_STRENGTH=.05;CFG.CA_STRENGTH=.007;CFG.SMEAR_STRENGTH=.05;CFG.LIQUID_STRENGTH=.02}\n/* телефон: canvas лежит в документе")
    rep('hoverEls:[li.querySelector(".asset"),li.querySelector(".txt")]', 'hoverEls:[li.querySelector(".asset"),li.querySelector(".txt"),li.querySelector(".hit")].filter(Boolean)')
    rep("var hr=heroEl.getBoundingClientRect()", "var hr=heroEl?heroEl.getBoundingClientRect():{bottom:0}")
    return s

# десктоп: первый экран кончается ровно по верху строки роли первого кейса: видно название и отступ под ним
FOLD_JS = r"""(function(){var h=document.querySelector(".hero");if(!h)return;
function fit(){if(innerWidth<=700){h.style.minHeight="";return}var d=document.querySelector(".item .role");if(!d)return;
h.style.minHeight="";var cs=getComputedStyle(d),fs=parseFloat(cs.fontSize),lh=parseFloat(cs.lineHeight)||fs*1.2,
cap=d.getBoundingClientRect().top+scrollY+(lh-fs*.7)/2,base=h.getBoundingClientRect().height;
h.style.minHeight=Math.max(0,base+(innerHeight+3-cap))+"px"}
fit();addEventListener("resize",fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener("load",fit)})();"""

# на страницах кейсов canvas нужен только для видео в шапке: когда оно ушло из вида, прячем canvas, чтобы он ничего не рисовал поверх контента
CASE_GL_HIDE = r"""(function(){var it=document.querySelector(".item"),cv=document.getElementById("gl");if(!it||!cv||!("IntersectionObserver" in window))return;
new IntersectionObserver(function(es){es.forEach(function(e){cv.style.visibility=e.isIntersecting?"":"hidden"})},{rootMargin:"200px 0px"}).observe(it)})();"""

# ------------------------------------------------------------------ каркас
def nav(cur):
    def a(h, t, k): return '<a href="%s"%s>%s</a>' % (h, ' class="on"' if k == cur else '', t)
    dd = "".join('<a href="%s"%s>%s<span>%s</span></a>' % (c["href"], ' class="on"' if cur == c["slug"] else '', ARROW, esc(c["title"])) for c in CASES)
    on = " on" if cur in [c["slug"] for c in CASES] else ""
    return ('<div class="dd%s"><button class="ddb" type="button" aria-expanded="false" aria-haspopup="true"><span class="t">Works</span></button>'
            '<div class="ddp lbl">%s</div></div>%s%s') % (on, dd, a("about.html", "About", "about"), a("contact.html", "Contact", "contact"))

def mnav(cur):
    cs = "".join('<a href="%s"%s>%s<span>%s</span></a>' % (c["href"], ' class="on"' if cur == c["slug"] else '', ARROW, esc(c["title"])) for c in CASES)
    def a(h, t, k): return '<a class="big2%s" href="%s">%s</a>' % (" on" if k == cur else "", h, t)
    return ('<div class="mnav" id="mnav" aria-hidden="true">%s<div class="mcs lbl">%s</div>'
            '<div class="mlk">%s%s</div>'
            '<div class="mft"><span>© 2026</span><nav><a href="https://www.linkedin.com/in/zvrtn" target="_blank" rel="noopener">LinkedIn</a>'
            '<a href="https://t.me/zavorotny_yuri" target="_blank" rel="noopener">Telegram</a><a href="mailto:zavorotny.yuri@gmail.com">Email</a></nav></div></div>') % (a(HOME, "Works", "index"), cs, a("about.html", "About", "about"), a("contact.html", "Contact", "contact"))

FOOT = '''  <footer class="foot">
    <span>© 2026</span>
    <nav>
      <a href="https://www.linkedin.com/in/zvrtn" target="_blank" rel="noopener">LinkedIn</a>
      <a href="https://t.me/zavorotny_yuri" target="_blank" rel="noopener">Telegram</a>
      <a href="mailto:zavorotny.yuri@gmail.com">Email</a>
    </nav>
  </footer>'''

SITE = "https://zvrtn.com/"
OG_DESC = {"home": "Product designer with 13 years in web & apps. AI features, code prototypes, measurable impact.",
           "about": "Product designer. Led design teams, mentored designers, built design systems and AI features.",
           "contact": "Email, LinkedIn and Telegram."}
def og(cur, title):
    c = next((x for x in CASES if x["slug"] == cur), None)
    img = "og/%s.jpg" % (cur if c else ("home" if cur == "home" else "home"))
    desc = ("%s. %s, %s." % (c["product"], c["role"], c["period"])) if c else OG_DESC.get(cur, OG_DESC["home"])
    page = "" if cur == "home" else (c["href"] if c else cur + ".html")
    return ('<meta name="description" content="%s">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="Yuri Zavorotny">\n'
            '<meta property="og:title" content="%s">\n<meta property="og:description" content="%s">\n<meta property="og:url" content="%s%s">\n'
            '<meta property="og:image" content="%s%s">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            '<meta name="twitter:card" content="summary_large_image">\n<meta name="theme-color" content="#ecebe8">') % (esc(desc), esc(title), esc(desc), SITE, page, SITE, img + "?v=2")

def shell(cur, title, main, scripts="", pre="", main_cls="page", body_cls=""):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="theme-color" content="#ecebe8">
{og(cur, title)}

{FONTS}
<style>{CSS}</style>
</head>
<body class="{body_cls}">
{pre}<header class="top">
  <a class="me" href="{HOME}">Yuri Zavorotny</a>
  <button class="snd" type="button" aria-pressed="false" title="Interface sounds"><span>Sound</span><i class="sw" aria-hidden="true"></i></button>
  <div class="hr"><nav>{nav(cur)}</nav></div>
  <button class="burg" type="button" aria-label="Menu" aria-expanded="false" aria-controls="mnav"><i></i><i></i></button>
</header>
{mnav(cur)}
<main class="{main_cls}">
{main}
{FOOT}
</main>
{scripts}<script>{SCRAMBLE}</script>
<script>{COMMON_JS}</script>
</body>
</html>
'''

CRUMB = {"profi": "Profi · Premium, AI matching", "sweed": "Sweed · Delivery maps, courier app", "juro": "Juro · Legal tech SaaS",
         "microsoft-azure": "Microsoft Azure · Feedback", "real-time-tech": "Real Time Tech · Webka",
         "it-test": "IT Test · StreamDesk, Freezio", "inter-rao": "Inter RAO · Mobile documents"}

BACK = ('<a class="back lbl" href="%s" aria-label="Back to home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" '
        'stroke-linecap="butt" stroke-linejoin="miter" aria-hidden="true"><path d="M23 12H2"/><path d="M9 5l-7 7 7 7"/></svg>Back</a>') % HOME

def phead(left, right=""):
    return '  <div class="phead">%s<p class="lbl gray" data-scr>%s</p>%s</div>\n' % (BACK, left, right)

def nums(items, cls=""):
    return '<div class="nums %s">%s</div>' % (cls, "".join('<div><b>%s</b><p class="lbl">%s</p>%s</div>' % (n, esc(a).replace("&lt;br&gt;", "<br>").replace("&lt;mbr&gt;", '<br class="mbr"> '), ('<p class="lbl gray">%s</p>' % esc(c)) if c else "") for n, a, c in items))

def sec(label, inner, cls=""):
    return '  <section class="sec %s">\n    <p class="lbl" data-scr>%s</p>\n    <div>%s</div>\n  </section>\n' % (cls, label, inner)

def ps(*paras): return "".join("<p>%s</p>" % esc(p) for p in paras)

# ------------------------------------------------------------------ главная
LI = {"Richard Mabey": "https://www.linkedin.com/in/rmabey/", "Alex Fenin": "https://www.linkedin.com/in/alexander-fenin/", "Howard Davies": "https://www.linkedin.com/in/howard-d/",
      "Anton Solovev": "https://www.linkedin.com/in/anton-solovev-8349801a2/", "Max Nealon": "https://www.linkedin.com/in/maxnealon/", "Viktor Avdeev": "https://www.linkedin.com/in/v-avdeev/"}
RECS = [("Richard Mabey", "CEO at Juro, Oct 2023", "Yuri was instrumental in building our design function at Juro from the earliest days. What the world saw was clean UI that just worked."),
        ("Alex Fenin", "UX Researcher, Oct 2023", "His exceptional work of building the Editor experience in Juro doesn't simply meet expectations, it consistently overachieves them."),
        ("Howard Davies", "Staff Product Designer, Oct 2023", "He is a thoughtful and conscientious designer with a genuine, deep knowledge of best practises."),
        ("Anton Solovev", "Senior Product Manager, Oct 2025", "Yuri has a real talent for turning messy, high-friction flows into smooth, intuitive experiences that users actually trust."),
        ("Max Nealon", "Head of Product", "Yuri is everything you need in a product designer and a whole lot more. He is highly iterative, he seeks out feedback and actually listens and considers."),
        ("Viktor Avdeev", "Software Engineer, Nov 2023", "His approach to design is both innovative and user-centric, ensuring that every solution is not only aesthetically pleasing but also highly functional.")]
LI_RECS = "https://www.linkedin.com/in/zvrtn/details/recommendations/"

def home():
    recs = "".join('<figure><q class="rq">%s</q><figcaption><a class="rn" href="%s" target="_blank" rel="noopener">%s%s</a><p class="lbl gray rl">%s</p></figcaption></figure>\n      ' % (esc(q), LI[n], n, ARROW, re.sub(r",\s+[A-Z][a-z]{2} \d{4}$", "", r)) for n, r, q in RECS)
    main = f'''  <section class="hero">
    <div class="inkw"><h1 class="big"><span class="hdt"><b>Product designer</b> with 13 years <span class="nwd">in web&nbsp;&amp;&nbsp;apps.</span> <span class="nw"><b>AI&nbsp;features</b>,</span> code prototypes, measurable impact</span><span class="hmb"><b>Product designer</b> with 13 years in web&nbsp;&amp;&nbsp;apps, shipping <b>AI&nbsp;features</b> with measurable impact</span></h1></div>
  </section>
  <a class="hint" href="#list"><span class="lbl dn"><span data-scr>Scroll</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 12H22"/><path d="M15 5l7 7-7 7"/></svg></span><span class="lbl" data-scr>2013 – 2026</span></a>
  <div id="list"></div>
  <section class="early">
    <div class="side"><p class="lbl" data-scr>Other work</p><p class="lbl gray"><span data-scr>Streaming, sports tech,</span><br><span data-scr>enterprise mobile</span></p></div>
    <div class="grid3" id="early"></div>
  </section>
  <section class="recs" id="recs">
    <div class="grid">
      {recs}</div>
    <a class="lbl more ul" href="{LI_RECS}" target="_blank" rel="noopener"><span data-scr>All recommendations on LinkedIn</span>{ICO_OUT}</a>
  </section>'''
    pj = [dict(slug=c["slug"], product=c["product"], title=c["title"], role=c["role"], period=c["period"], video=c["video"], href=c["href"], metric=c.get("metric"), big=bool(c.get("big"))) for c in CASES]
    scripts = "<script>var PROJECTS=%s;</script>\n<script>%s</script>\n<script>%s</script>\n<script>%s</script>\n" % (json.dumps(pj, ensure_ascii=False), home_gl(), WARP_JS, FOLD_JS)
    return shell("home", "Yuri Zavorotny · Product Designer", main, scripts, pre='<canvas id="gl" aria-hidden="true"></canvas>\n', main_cls="stage")

# ------------------------------------------------------------------ about
def about():
    by = {c["title"]: c["href"] for c in CASES}
    xp = [(c["title"], c["role"], c["period"]) for c in CASES]
    def xrow(c, r, y, link=True):
        inner = '<span class="co">%s</span><span class="lbl">%s</span><span class="lbl gray yr">%s</span>' % (c, r, y)
        return '<li>%s</li>' % (('<a class="xr" href="%s">%s</a>' % (by[c], inner)) if (link and c in by) else '<div class="xr">%s</div>' % inner)
    edu = [("Master's degree in Art History", "Saint Petersburg State University", "2014 – 2016"),
           ("Economics", "Emperor Alexander I St. Petersburg State Transport University", "2007 – 2012")]
    main = phead("About") + f'''  <section class="sec first">
    <p class="lbl gray"></p>
    <div class="abt">
<figure class="ph" id="ph"><div class="fr"><img src="img/yuri.jpg" alt="Portrait of Yuri Zavorotny" onerror="this.closest('figure').remove()"></div></figure>
      <div class="tx">
        <p class="rq">I like taking messy, high-stakes flows and making them calm and predictable for the people who use them every day: admin platforms, editors, internal tools. I check what works with research, A/B tests and prototypes in code.</p>
        <p class="rq">I’ve led design teams and mentored designers, and I do my best work close to product and engineering, building things together rather than handing files over a wall. That’s the kind of team I’m looking for.</p>
        <div class="sig"><p class="nm2">Yuri Zavorotny</p><p class="lbl gray" data-scr>Product designer</p></div>
      </div>
    </div>
  </section>
''' + sec("In numbers", '<div class="nums four">%s</div>' % "".join('<div><b>%s</b><p class="lbl">%s</p><p class="lbl gray">%s</p></div>' % x for x in [
          ("+23.5%", "Client-to-contact<br>conversion", "Profi"), ("+25%", "Engagement with<br>admin workflows", "Sweed"),
          ("+29.5%", "Document import<br>into the editor", "Juro"), ("2.7x", "Feedback<br>processing speed", "Microsoft Azure")])) \
      + sec("Education", '<div class="edu">%s</div>' % "".join('<div><p class="deg">%s</p><p class="lbl">%s</p><p class="lbl gray">%s</p></div>' % x for x in [
          ("Art History", "Master's degree, Saint Petersburg<br>State University", "2014 – 2016"),
          ("Economics", "Emperor Alexander I St. Petersburg<br>State Transport University", "2007 – 2012")])) \
      + sec("Experience", '<ul class="xp">%s</ul>' % "".join(xrow(*x) for x in xp))
    return shell("about", "About · Yuri Zavorotny", main, body_cls="about")

# ------------------------------------------------------------------ contact
def contact():
    mail = "zavorotny.yuri@gmail.com"
    rows = [("Email", "mailto:" + mail, mail, "", '<button class="cpi" type="button" data-v="%s" aria-label="Copy email" title="Copy email">%s</button>' % (mail, ICO_COPY)),
            ("LinkedIn", "https://www.linkedin.com/in/zvrtn", "linkedin.com/in/zvrtn", ' target="_blank" rel="noopener"', ""),
            ("Telegram", "https://t.me/zavorotny_yuri", "@zavorotny_yuri", ' target="_blank" rel="noopener"', "")]
    main = phead("Contact") + '  <div class="rows">\n' + "".join(
        '    <div class="gl"><a class="g" href="%s"%s>%s%s</a><span class="side lbl">%s%s</span></div>\n' % (h, t, n, ARROW, ('<a href="%s"%s>%s</a>' % (h, t, v)), x) for n, h, v, t, x in rows) + '  </div>\n'
    return shell("contact", "Contact · Yuri Zavorotny", main, main_cls="page one")

# ------------------------------------------------------------------ кейсы: кирпичики
_n = [0]
PULLS = {}
def body(*parts, cls=""): return '<div class="body %s">%s</div>' % (cls, "".join(parts))
def ul(*items): return "<ul>%s</ul>" % "".join("<li>%s</li>" % esc(i) for i in items)
def h3(t): return '<p class="h3">%s</p>' % esc(t)
def qgroup(title, qs):
    q, w = qs[0]
    w = w.split(", ", 1)[-1].split(" at ")[0]  # только должность, без имён и компаний
    return '<div class="qc"><p class="h3">%s</p><p class="js">%s</p><cite class="lbl gray">%s</cite></div>' % (esc(re.sub(r"^\d+\. ", "", title)), esc(q), esc(w))
_pc = [0]
def jobs(name, stories):
    _pc[0] += 1
    def fmt(s):
        return re.sub(r"^(When [^,]+,)", r"<b>\1</b>", esc(s))
    return '<div class="qc"><p class="lbl gray">Persona %d</p><p class="h3">%s</p>%s</div>' % (_pc[0], esc(name), "".join('<p class="js">%s</p>' % fmt(s) for s in stories[:2][::-1]))
def shots(slug, idx, cls="", cap=None, caps=None):
    idx = list(idx)
    f = "".join('<figure><img src="big/%s-%02d.jpg" alt="" decoding="async"></figure>' % (slug, i) for i in idx)
    return '<div class="shots %s">%s</div>%s' % (cls, f, ('<p class="lbl gray cap">%s</p>' % esc(cap)) if cap else "")
def compare(a, b, la="Before", lb="After"):
    return ('<div class="cmp"><div class="in"><img src="big/%s.jpg" alt="%s"><img class="b" src="big/%s.jpg" alt="%s">'
            '<span class="hd"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span>'
            '<span class="lbl tg l">%s</span><span class="lbl tg r">%s</span></div></div><p class="lbl gray cap">Drag to compare the old and the new editor</p>') % (a, la, b, lb, la, lb)
def marquee(slug, idx, h, hm):
    one = "".join('<figure><img src="big/%s-%02d.jpg" alt=""></figure>' % (slug, i) for i in idx)
    return '  <div class="mqw" style="--h:%s;--hm:%s"><div class="mq">%s</div></div>\n' % (h, hm, one)
def nda():
    return ('  <section class="nda"><div class="glow" aria-hidden="true"></div><h2>Protected by NDA</h2>'
            '<p class="lbl">Research, process and internal data stay private.<br>Happy to walk through them in a call.</p></section>\n')
def company(inner): return '  <section class="cintro">\n    <div><p class="lbl gray">Company</p>%s</div>\n' % inner.replace('class="body ', 'class="body soft ', 1)
def role(inner, label="Role"): return '    <div><p class="lbl gray">%s</p>%s</div>\n  </section>\n' % (label, inner)
def results(inner, label="Results"): return '  <section class="panel">\n    <p class="lbl gray">%s</p>\n    %s\n  </section>\n' % (label, inner)
def study(inner, label="Case study"):
    return '  <section class="study">\n    <p class="lbl gray">%s</p>' % label + '\n    %s\n  </section>\n' % inner.replace('<p class="state">', '<h2>', 1).replace('</p><div class="body', '</h2><div class="body', 1)
def chapter(label, inner, cls=None):
    _n[0] += 1
    pull = PULLS.get(label)
    return ('  <section class="chap">\n    <div class="ct"><p class="lbl gray">%02d</p><h3>%s</h3></div>\n    <div>%s%s</div>\n  </section>\n'
            % (_n[0], esc(label), ('<p class="pull">%s</p>' % esc(pull)) if pull else "", inner))

# тексты Juro и Sweed берём из прежней версии сборки и раскладываем по новым блокам
_src = _old[_old.index("def content(slug):"):_old.index("def case(i):")]
_src = _src.replace('sec("Company", ', 'company(').replace('sec("Role", ', 'role(').replace('sec("Results", ', 'results(').replace('sec("Case study", ', 'study(')
_src = re.sub(r'sec\("[IVX]+\. ([^"]+)", ', r'chapter("\1", ', _src)
_src = _src.replace('shots("juro", [13, 14], cap="New and old versions of the editor")', 'compare("juro-13w", "juro-14w", "Old editor", "New editor")')
_src = _src.replace("def content(slug):", "def content_old(slug):")
exec(_src)

PULLS.update({
  "Problem statement": "The old editor forced users to seek additional tools for contract-related tasks.",
  "Dashboard / Reports / Money / Inventory": "Rather than designing one-off pages, I worked at the system level.",
  "Customers": "This module needed clarity, predictability and robustness more than visual novelty.",
  "E-commerce / Marketing": "A small UX ambiguity can translate into lost revenue or misaligned offers on the storefront.",
  "Store Setup": "A single wrong setting can change pricing, eligibility or fulfillment.",
  "Settings": "The goal was to make platform-wide decisions safer, not just easier to click through.",
})


AB_FLOW = '<div class="abflow" id="abflow"><div class="abhd"><p class="lbl gray abcap"><span class="n">01</span><span class="t">Test: 30% of the segment gets three variants</span></p></div><div class="abst"><svg viewBox="0 28 760 236" role="img" aria-label="An email step splits a test group across three variants, two drafted by Sweed AI. Variant 2 brings the most orders and goes to the rest of the segment."><path class="bs tr" d="M118 150H150"/><path class="fx tr" d="M118 150H150" pathLength="100"/><path class="bs tr" d="M268 150H300"/><path class="fx tr" d="M268 150H300" pathLength="100"/><path class="bs ln0" d="M418 150C444 150 444 70 470 70"/><path class="fx ln0" d="M418 150C444 150 444 70 470 70" pathLength="100"/><path class="bs ln1 ai" d="M418 150H470"/><path class="fx ln1 ai" d="M418 150H470" pathLength="100"/><path class="bs ln2 ai" d="M418 150C444 150 444 230 470 230"/><path class="fx ln2 ai" d="M418 150C444 150 444 230 470 230" pathLength="100"/><path class="bs rl" d="M580 150H626"/><path class="fx rl" d="M580 150H626" pathLength="100"/><g class="nodes"><g transform="translate(0,124)"><rect width="118" height="52" rx="10"/><text class="nt" x="14" y="24">Audience</text><text class="ns" x="14" y="40">LAPSED 30+ DAYS</text></g><g transform="translate(150,124)"><rect width="118" height="52" rx="10"/><text class="nt" x="14" y="24">Delay</text><text class="ns" x="14" y="40">FRI, 5 PM</text></g><g transform="translate(300,124)"><rect width="118" height="52" rx="10"/><text class="nt" x="14" y="24">Email</text><text class="ns" x="14" y="40">A/B TEST</text></g></g><g class="v v0" transform="translate(470,52)"><rect width="110" height="36" rx="18"/><text class="nt" x="18" y="23">Variant 1</text></g><g class="v v1 ai" transform="translate(470,132)"><rect width="110" height="36" rx="18"/><text class="nt" x="18" y="23">Variant 2</text></g><g class="v v2 ai" transform="translate(470,212)"><rect width="110" height="36" rx="18"/><text class="nt" x="18" y="23">Variant 3</text></g><g class="bars"><text class="ns" x="596" y="32">ORDER RATE</text><g class="b b0" transform="translate(596,66)"><rect class="tk" width="112" height="8" rx="4"/><rect class="fl" width="0" height="8" rx="4"/><text class="pc" x="0" y="-6">0%</text></g><g class="b b1" transform="translate(596,146)"><rect class="tk" width="112" height="8" rx="4"/><rect class="fl ai" width="0" height="8" rx="4"/><text class="pc" x="0" y="-6">0%</text></g><g class="b b2" transform="translate(596,226)"><rect class="tk" width="112" height="8" rx="4"/><rect class="fl ai" width="0" height="8" rx="4"/><text class="pc" x="0" y="-6">0%</text></g></g><text class="ns win" x="470" y="124">WINNER</text><g class="rest" transform="translate(626,130)"><rect width="134" height="40" rx="20"/><text class="nt" x="18" y="25">Rest of segment</text></g></svg></div><p class="lbl gray abkey"><b></b>Drafted by Sweed AI</p></div><script>(()=>{const W=document.getElementById("abflow");if(!W)return;\nconst cap=W.querySelector(".abcap"),cN=cap.querySelector(".n"),cT=cap.querySelector(".t");\nconst B=[...W.querySelectorAll(".bars .b")].map(g=>({f:g.querySelector("rect:nth-child(2)"),t:g.querySelector(".pc")}));\nconst PCT=[8.7,14.1,10.4],MAX=16,BW=112,T1=7.5,T2=10,T3=16.5,T4=18.6;\nconst CAP=[["01","Test: 30% of the segment gets three variants"],["02","Sweed AI variant 2 brings the most orders"],["03","The winner goes to the other 70%"]];\nconst ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;\nlet ph=-1,t0=0,run=false,raf=0;\nfunction sc(x){if(W.scrollWidth>W.clientWidth+4)W.scrollTo({left:x?W.scrollWidth:0,behavior:"smooth"})}\nfunction cp(p){if(p===ph)return;ph=p;W.classList.toggle("abw",p>=1);W.classList.toggle("abroll",p===2);cap.classList.add("abs");\n setTimeout(()=>{cN.textContent=CAP[p][0];cT.textContent=CAP[p][1];cap.classList.remove("abs")},450)}\nfunction bars(k){B.forEach((b,i)=>{const v=PCT[i]*ease(Math.min(1,k));b.f.setAttribute("width",BW*v/MAX);b.t.textContent=v.toFixed(1)+"%"})}\nfunction tick(n){if(!run)return;const t=(n-t0)/1000;\n const hid=t>T3+1;cp(hid||t<T1?0:t<T2?1:2);bars(hid?0:Math.max(0,(t-.8)/(T1-1.8)));\n W.classList.toggle("abfo",t>T3);\n if(t>T4){W.classList.remove("abfo");ph=-1;t0=n;sc(0);W._sc=0}\n if(!W._sc&&t>1.6&&t<T3){W._sc=1;sc(1)}\n raf=requestAnimationFrame(tick)}\nfunction start(){if(run)return;run=true;t0=performance.now();ph=-1;raf=requestAnimationFrame(tick)}\nfunction stop(){run=false;cancelAnimationFrame(raf)}\nif(matchMedia("(prefers-reduced-motion: reduce)").matches){bars(1);cp(1);return}\nbars(0);new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting?start():stop()),{threshold:.35}).observe(W);\n})();</script>'

def ab_bars(rows, keys=("Before", "With A/B testing"), scale=None):
    out = ""
    for lab, a, b, va, vb in rows:
        def bar(cls, w, v):
            pre = "~" if v.startswith("~") else ("$" if "$" in v else "")
            num = v.replace("~", "").replace("$", "").replace("%", "")
            suf = "%" if v.endswith("%") else ""
            dec = len(num.split(".")[1]) if "." in num else 0
            return ('<div class="abt%s" data-w="%.1f" data-v="%s" data-p="%s" data-s="%s" data-d="%d"><i style="width:%.1f%%%%"></i>'
                    '<em style="left:calc(%.1f%%%% + 10px)">%s</em></div>') % (cls, w, num, pre, suf, dec, w, w, v)
        m = scale or max(a, b)
        out += '<div class="abr"><span class="abl">%s</span>%s%s</div>' % (lab, bar("", a / m * 84, va), bar(" b", b / m * 84, vb))
    return ('<div class="abbars" id="abbars"><div class="abk lbl gray"><span><i></i>%s</span><span><i class="b"></i>%s</span></div>' % keys + out + '</div>'
            + AB_BARS_JS)

AB_BARS_JS = r'''<script>(()=>{const W=document.getElementById("abbars");if(!W||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const T=[...W.querySelectorAll(".abt")].map((e,i)=>({e,i:e.querySelector("i"),m:e.querySelector("em"),w:+e.dataset.w,v:+e.dataset.v,p:e.dataset.p,s:e.dataset.s,d:+e.dataset.d,
 at:Math.floor(i/2)*.22+(i%2)*.3}));
const set=(t,k)=>{const w=t.w*k;t.i.style.width=w+"%";t.m.style.left="calc("+w+"% + 10px)";t.m.textContent=t.p+(t.v*k).toFixed(t.d)+t.s};
T.forEach(t=>set(t,0));const ease=k=>1-Math.pow(1-k,3);
new IntersectionObserver((es,o)=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();const s=performance.now();
 (function f(n){let done=true;T.forEach(t=>{const k=Math.max(0,Math.min(1,((n-s)/1000-t.at)/1.5));if(k<1)done=false;set(t,ease(k))});if(!done)requestAnimationFrame(f)})(s)},{threshold:.4}).observe(W);
})();</script>'''


TICK_CSS = ('<style>.abt .tk{position:absolute;top:-7px;bottom:-7px;width:2px;margin-left:-1px;background:#c9472b;opacity:0;transition:opacity .4s .9s}'
            '.abbars.on .abt .tk,.abbars:not(.anim) .abt .tk{opacity:1}'
            '.abt .tk small{position:absolute;top:calc(100% + 4px);left:50%;translate:-50% 0;font-family:var(--mono);font-size:max(11.5px,calc(8.6*var(--u)));color:#c9472b;white-space:nowrap}'
            '.abr.hast{padding-bottom:max(16px,calc(16*var(--u)))}'
            '.abbars.tkb .abt::before{content:"";position:absolute;left:0;top:0;bottom:0;width:84%;background:rgba(0,0,0,.06);border-radius:4px}'
            '.abk .t{display:inline-block;position:relative;width:1.6em;height:.55em;border-radius:2px;background:rgba(0,0,0,.12);margin-right:.6em;vertical-align:.05em}'
            '.abk .t::after{content:"";position:absolute;left:60%;top:-.3em;bottom:-.3em;width:2px;background:#c9472b}.abk span{margin-right:.8em}</style>')


JOURNEY_CSS = """<style>
.jy{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,auto);column-gap:calc(18*var(--u));margin:calc(48*var(--u)) 0 0;padding:0;position:relative}
.jy::before{content:"";position:absolute;left:0;right:0;top:5px;height:1px;background:var(--ink)}
.jy li{list-style:none;position:relative;padding-top:calc(26*var(--u));grid-row:span 4;display:grid;grid-template-rows:subgrid;align-content:start}
.jy li::before{content:"";position:absolute;left:0;top:0;width:11px;height:11px;border-radius:50%;background:var(--ink)}
.jy .st{font-family:var(--mono);font-weight:500;font-size:var(--lbl);text-transform:uppercase;letter-spacing:.04em;color:var(--gray)}
.jy .q{font-family:var(--serif);font-size:max(21px,calc(17.5*var(--u)));line-height:1.08;margin:.45em 0 .7em;text-wrap:balance}
.jy .x{display:flex;flex-direction:column;gap:.35em;font-size:max(13.5px,calc(9.4*var(--u)));line-height:1.35;color:var(--soft)}
.jy .x span{position:relative;padding-left:1.1em}
.jy .x span::before,.jy .x span::after{content:"";position:absolute;left:.1em;top:.68em;width:.6em;height:1.5px;background:#c9472b;rotate:45deg}
.jy .x span::after{rotate:-45deg}
.jy .a{align-self:start;margin-top:1em;padding-top:.8em;border-top:1px solid var(--line);font-size:max(14px,calc(9.8*var(--u)));line-height:1.4}
.jy .a b{display:block;font-family:var(--mono);font-weight:500;font-size:var(--lbs);text-transform:uppercase;letter-spacing:.04em;color:var(--gray);margin-bottom:.35em}
@media (max-width:700px){.jy{grid-template-columns:1fr;grid-template-rows:none;row-gap:30px;padding-left:24px}.jy li{grid-row:auto;display:block}.jy::before{left:5px;right:auto;top:6px;bottom:6px;width:1px;height:auto}
 .jy li{padding-top:0}.jy li::before{left:-24px;top:4px}}
</style>"""

def journey(steps):
    """Путь пользователя: шаг, его вопрос, стопперы, ответ экрана."""
    return JOURNEY_CSS + '<ol class="jy">' + "".join(
        '<li><p class="st">%02d %s</p><p class="q">%s</p><p class="x">%s</p><p class="a"><b>On screen</b>%s</p></li>'
        % (i + 1, esc(st), esc(q), "".join('<span>%s</span>' % esc(x) for x in xs), esc(a)) for i, (st, q, xs, a) in enumerate(steps)) + '</ol>'


JURO_FLOW = ('<style>.abflow.jf .fx.ai{stroke:#000}.abflow.jf .v.ai rect{fill:#000}.abflow.jf .abkey b{background:#000}'
  '.abflow.jf g,.abflow.jf path{transition:opacity .6s ease}.abflow.jf .p1,.abflow.jf .p2,.abflow.jf .p3{opacity:.22}.abflow.jf.s1 .p1,.abflow.jf.s2 .p2,.abflow.jf.s3 .p3{opacity:1}'
  '.abflow.jf.s0 .p1,.abflow.jf.s0 .p2,.abflow.jf.s0 .p3{opacity:1}.abflow.jf .rest rect{fill:#16b97c}.abflow.jf .rest .nt{fill:#fff}</style>'
  '<div class="abflow jf s0" id="jflow"><div class="abhd"><p class="lbl gray abcap"><span class="n">01</span><span class="t">A limit triggers the upgrade: a toast at 8 documents, a modal at 10</span></p></div>'
  '<div class="abst"><svg viewBox="0 28 760 236" role="img" aria-label="Free plan, document limit, plans page, then pay now or start a 14-day trial, both lead to the Lite plan without a sales call.">'
  '<path class="bs p1" d="M118 150H150"/><path class="fx p1" d="M118 150H150" pathLength="100"/>'
  '<path class="bs p1" d="M268 150H300"/><path class="fx p1" d="M268 150H300" pathLength="100"/>'
  '<path class="bs p2 ai" d="M418 150C444 150 444 70 470 70"/><path class="fx p2 ai" d="M418 150C444 150 444 70 470 70" pathLength="100"/>'
  '<path class="bs p2 ai" d="M418 150H470"/><path class="fx p2 ai" d="M418 150H470" pathLength="100"/>'
  '<path class="bs p2" d="M418 150C444 150 444 230 470 230"/>'
  '<path class="bs p3 ai" d="M580 70C603 70 603 150 626 150"/><path class="fx p3 ai" d="M580 70C603 70 603 150 626 150" pathLength="100"/>'
  '<path class="bs p3 ai" d="M580 150H626"/><path class="fx p3 ai" d="M580 150H626" pathLength="100"/>'
  '<g class="nodes p1"><g transform="translate(0,124)"><rect width="118" height="52" rx="10"/><text class="nt" x="14" y="24">Free plan</text><text class="ns" x="14" y="40">10 DOCUMENTS</text></g>'
  '<g transform="translate(150,124)"><rect width="118" height="52" rx="10"/><text class="nt" x="14" y="24">Limit</text><text class="ns" x="14" y="40">AT 8 AND 10 DOCS</text></g></g>'
  '<g class="nodes p2"><g transform="translate(300,124)"><rect width="118" height="52" rx="10"/><text class="nt" x="14" y="24">Plans</text><text class="ns" x="14" y="40">ONE TABLE</text></g></g>'
  '<g class="v ai p2" transform="translate(470,52)"><rect width="110" height="36" rx="18"/><text class="nt" x="18" y="23">14-day trial</text></g>'
  '<g class="v ai p2" transform="translate(470,132)"><rect width="110" height="36" rx="18"/><text class="nt" x="18" y="23">Pay now</text></g>'
  '<g class="v p2" transform="translate(470,212)"><rect width="110" height="36" rx="18"/><text class="nt" x="18" y="23">Stay on Free</text></g>'
  '<text class="ns p2" x="470" y="44">NO CARD</text>'
  '<g class="rest p3" transform="translate(626,130)"><rect width="134" height="40" rx="20"/><text class="nt" x="18" y="25">Lite plan</text></g>'
  '<text class="ns p3" x="626" y="122">NO SALES CALL</text>'
  '</svg></div><p class="lbl gray abkey"><b></b>Self-serve path</p></div>'
  '<script>(()=>{const W=document.getElementById("jflow");if(!W||matchMedia("(prefers-reduced-motion: reduce)").matches)return;'
  'const cap=W.querySelector(".abcap"),cN=cap.querySelector(".n"),cT=cap.querySelector(".t");'
  'const C=[["01","A limit triggers the upgrade: a toast at 8 documents, a modal at 10"],["02","Plans in one table: pay now or try Lite for 14 days, no card"],["03","Both lead to the Lite plan without a sales call"]];'
  'const sc=x=>{if(W.scrollWidth>W.clientWidth+4)W.scrollTo({left:x?W.scrollWidth:0,behavior:"smooth"})};'
  'let i=-1,tm=0;const go=()=>{i=(i+1)%3;sc(i>0);cap.classList.add("abs");W.className="abflow jf s"+(i+1);setTimeout(()=>{cN.textContent=C[i][0];cT.textContent=C[i][1];cap.classList.remove("abs")},450)};'
  'new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){if(!tm){go();tm=setInterval(go,3600)}}else{clearInterval(tm);tm=0}}),{threshold:.35}).observe(W)})();</script>')

def tick_bars(rows, keys, scale):
    """Результат чёрной полосой, бенчмарк засечкой на ней со значением под засечкой. rows: (подпись, значение, текст, бенчмарк|None, текст бенчмарка)."""
    out = ""
    for r in rows:
        lab, v, vt, b, bt = r[:5]; sc = r[5] if len(r) > 5 else scale   # свой масштаб строки, если величины разной природы
        w = v / sc * 84
        L = (b / sc * 84 + 1) if (b is not None and 0 < b / sc * 84 - w < 8) else w   # засечка сразу за полосой: подпись за засечкой
        num = vt.replace("%", ""); dec = len(num.split(".")[1]) if "." in num else 0
        tk = ('<span class="tk" style="left:%.1f%%"><small>%s</small></span>' % (b / sc * 84, bt)) if b is not None else ""
        out += ('<div class="abr%s"><span class="abl">%s</span><div class="abt b" data-w="%.1f"%s data-v="%s" data-p="" data-s="%%" data-d="%d"><i style="width:%.1f%%"></i>'
                '<em style="left:calc(%.1f%% + 10px)">%s</em>%s</div></div>') % (" hast" if tk else "", esc(lab), w, (' data-l="%.1f"' % L) if L != w else "", num, dec, w, L, vt, tk)
    return (TICK_CSS + '<div class="abbars tkb" id="abbars">' + out + '</div>'
            '<div class="abk lbl gray" style="margin:max(20px,calc(24*var(--u))) 0 0"><span><i class="b"></i>%s</span><span><b class="t"></b>%s</span></div>' % keys
            + (AB_BARS_JS if 'data-l=' not in out else AB_BARS_JS.replace('w:+e.dataset.w,', 'w:+e.dataset.w,l:+(e.dataset.l||0),').replace('t.m.style.left="calc("+w+"% + 10px)"', 't.m.style.left="calc("+Math.max(w,t.l*k)+"% + 10px)"')).replace('o.disconnect();', 'o.disconnect();W.classList.add("on");'))

AB_CSS = ('<style>'+'.abflow{box-sizing:border-box;width:100%;max-width:calc(100vw - 2*var(--m));min-width:0;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;margin-top:calc(40*var(--u));background:rgba(255,255,255,.45);padding:calc(30*var(--u)) calc(32*var(--u)) calc(34*var(--u));overflow-x:auto}.abhd{margin-bottom:calc(18*var(--u))}.abflow .abhd,.abflow .abkey{position:sticky;left:0;max-width:calc(100vw - 2*var(--m) - 64*var(--u))}.abhd .lbl{margin:0}.abflow .abkey{margin:calc(20*var(--u)) 0 0}.abcap .n{color:#000;margin-right:.9em}.abcap .t{display:inline-block;transition:opacity .5s,translate .5s}.abcap.abs .t{opacity:0;translate:0 4px}.abkey b{display:inline-block;width:.8em;height:.8em;border-radius:50%;background:#a682ff;margin-right:.6em;vertical-align:-.05em}.abst{transition:opacity .9s ease}.abflow.abfo .abst{opacity:0}.abflow svg{display:block;width:100%;min-width:560px;height:auto;overflow:visible}.abflow .bs{fill:none;stroke:rgba(0,0,0,.16);stroke-width:1.2}.abflow .fx{fill:none;stroke:rgba(0,0,0,.55);stroke-width:2;stroke-linecap:round;stroke-dasharray:18 82;animation:abfx 3.4s linear infinite;transition:opacity .9s}.abflow .fx.ai{stroke:#a682ff}@keyframes abfx{from{stroke-dashoffset:100}to{stroke-dashoffset:0}}.abflow .nodes rect,.abflow .v rect{fill:#fff}.abflow .v.ai rect{fill:#a682ff}.abflow .v.ai .nt{fill:#fff}.abflow .nt{font-family:var(--grot);font-weight:500;font-size:14px;fill:#000}.abflow .ns{font-family:var(--mono);font-size:9.5px;letter-spacing:.06em;fill:#696863}.abflow .pc{font-family:var(--grot);font-weight:500;font-size:12px;fill:#000}.abflow .tk{fill:rgba(0,0,0,.07)}.abflow .bars rect[class^=fl]{fill:rgba(0,0,0,.55)}.abflow .bars .fl.ai{fill:#a682ff}.abflow .v,.abflow .b,.abflow .bs,.abflow .bars,.abflow .win,.abflow .rest{transition:opacity .9s ease}.abflow .v rect{transition:stroke-width .6s}.abflow .win,.abflow .rest,.abflow .rl{opacity:0}.abflow .rest rect{fill:#000}.abflow .rest .nt{fill:#fff}.abflow.abw .v1 rect{stroke:#000;stroke-width:2}.abflow.abw .win{opacity:1}.abflow.abw .v0,.abflow.abw .v2,.abflow.abw .b0,.abflow.abw .b2,.abflow.abw .bs.ln0,.abflow.abw .bs.ln2{opacity:.22}.abflow.abw .fx.ln0,.abflow.abw .fx.ln2{opacity:0}.abflow.abroll .bars{opacity:0}.abflow.abroll .rest,.abflow.abroll .rl{opacity:1}.abflow.abroll .fx.ln1{stroke:#a682ff}@media (prefers-reduced-motion:reduce){.abflow .fx{animation:none;opacity:0}}'+
  '.abbars{margin-top:calc(40*var(--u));display:grid;gap:max(24px,calc(26*var(--u)))}.abr{display:grid;gap:5px}.abr .abl{margin-bottom:6px}.abk{margin-bottom:-6px}.abt{position:relative;height:calc(20*var(--u));min-height:20px;display:flex;align-items:center}'
  '.abt i{position:absolute;left:0;top:0;bottom:0;background:rgba(0,0,0,.13);border-radius:4px}.abt.b i{background:#000}.abl{font-family:var(--grot);font-weight:450;font-size:max(15px,calc(10.2*var(--u)));line-height:1.3}'
  '.abt em{position:absolute;top:50%;translate:0 -50%;font-style:normal;font-family:var(--mono);font-size:max(13px,calc(10*var(--u)));color:#000;white-space:nowrap}'
  '.abk{display:flex;gap:20px}.abk i{display:inline-block;width:.8em;height:.8em;border-radius:50%;background:rgba(0,0,0,.13);margin-right:.6em;vertical-align:-.05em}.abk i.b{background:#000}'
  '</style>')

AB_AI = (
  AB_CSS +
  study('<p class="state">A/B testing with Sweed AI, built into Workflows</p>' +
        body(ps("Workflows is the canvas where dispensary marketers build automated campaigns: an audience, a delay, an email, a condition. I designed the A/B testing layer for it and the Sweed AI tools that live inside that layer.",
                "Sweed AI is the AI layer of the whole platform: product recommendations at the register, dynamic customer segments, on-screen help for budtenders, and in marketing it drafts banners, emails and survey insights. In Workflows I designed how Sweed AI works inside an A/B test.",
                "The idea is simple. AI is good at producing options and has no way of knowing which one will sell. So Sweed AI drafts, tunes and checks the variants, and the test decides.")), "Case study") +
  chapter("Sweed AI drafts, the test decides",
      '<div class="vshot" style="margin-top:0"><video src="v/sweed-ai.mp4" poster="v/sweed-ai.jpg" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="Walkthrough: generating variants with Sweed AI, starting the test and reading the result" style="aspect-ratio:2000/1196"></video></div>'
      + '<div style="margin-top:calc(40*var(--u))">' + body(ps("Sweed AI sits inside the test, not in front of it. Every suggestion is labeled and reversible, and nothing goes out until the marketer starts the test."),
      ul("Tunes the setup: suggests test share, metric and duration from the segment size and the campaign goal, and says why",
         "Drafts variants: the marketer describes the goal, AI writes subject lines and content from the store catalog, active promos and each customer\'s past purchases",
         "Checks compliance: every draft is checked against cannabis advertising rules before it can join the test, with a one-click rewrite",
         "Explains the result: after the test, AI says why the winner won and what to test next")) + '</div>') +
  chapter("One email and a guess", body(ps("A step in Workflows could send only one version of an email. Marketers had no way to compare subject lines or content, so campaign performance was unpredictable and hard to improve."),
      ul("Built in: testing had to live inside the flow builder, with no redirects and no external tools",
         "Flexible: marketers needed control over test size, the winning metric and how the winner is chosen",
         "Light: setup and monitoring had to feel native and usable by any team, not only by analysts")) + AB_FLOW) +
  chapter("A test is a property of the step", body(ps("Instead of a separate tool, A/B testing became a checkbox on the email step. Turning it on opens the settings right in the side panel: the share of the segment that gets the test, the winning metric such as order placed rate, the test duration, and what the rest of the audience receives.",
      "Variants sit in a table below the settings, and the canvas marks the step as a test, so it reads at a glance even in a long flow.")) + "") +
  chapter("What changed", body(ps("Curaleaf, one of the largest cannabis retailers in the US, ran its email campaigns with A/B testing in November and December 2024. Click-through rate grew by 12%.")) +
      ab_bars([("Order-placed rate", 9, 26, "9%", "26%"), ("Open rate", 18, 21.5, "~18%", "21.5%"), ("Median revenue per user", 140, 167, "$140", "$167")]) +
      ('<a class="lbl ul lk" href="https://finance.yahoo.com/technology/ai/articles/sweed-launches-ai-powered-smart-120000915.html" target="_blank" rel="noopener">Launch coverage on Yahoo Finance%s</a>' % ICO_OUT))
)


LM_CSS = ('<style>.lmw{margin:calc(28*var(--u)) var(--m) 0}.livemap{position:relative}.lm-stage{position:relative;aspect-ratio:2000/1100;overflow:hidden;cursor:grab;background:var(--bg)}'
  '.lm-stage:active{cursor:grabbing}.lm-stage canvas{display:block;width:100%;height:100%}.lm-labs{position:absolute;inset:0;pointer-events:none;overflow:hidden}'
  '.lm-lab{position:absolute;left:0;top:0;font-family:var(--mono);font-size:max(10px,calc(8*var(--u)));letter-spacing:.04em;text-transform:uppercase;color:#55544f;white-space:nowrap;transition:opacity .3s;text-shadow:0 0 3px #fbfaf7,0 0 3px #fbfaf7}'
  '.lm-lab.z{color:#000;background:#fff;padding:3px 7px;text-shadow:none;border-radius:2px}.lm-lab.z.off{color:#696863}'
  '.lm-hud{position:absolute;left:calc(18*var(--u));top:calc(18*var(--u));background:#fff;padding:calc(14*var(--u)) calc(16*var(--u));display:grid;grid-template-columns:auto auto;gap:7px 18px;font-family:var(--mono);font-size:max(11px,calc(8.6*var(--u)));font-weight:500;text-transform:uppercase;letter-spacing:.04em}.lm-layers button,.lm-lab{font-weight:500}'
  '.lm-hud span{display:flex;align-items:center;gap:8px}.lm-hud .sep{height:1px;background:var(--line);margin:4px 0;grid-column:1/-1}.lm-hud .cnt{grid-column:1/-1}.lm-hud b{font-weight:500;margin-left:auto;padding-left:14px;font-variant-numeric:tabular-nums}.lm-hud i{display:inline-block;width:.75em;height:.75em;margin-right:.6em;vertical-align:-.05em;border:1px solid #111}'
  '.lm-layers{position:absolute;left:calc(18*var(--u));right:calc(18*var(--u) + 60px);bottom:calc(18*var(--u));display:flex;flex-wrap:wrap;gap:8px;pointer-events:none}.lm-layers button{pointer-events:auto;font-family:var(--mono);font-size:max(11px,calc(8.6*var(--u)));text-transform:uppercase;letter-spacing:.04em;padding:8px 12px;border:1px solid var(--line);background:#fff;color:#696863;cursor:pointer}'
  '.lm-layers button[aria-pressed=true]{background:#000;color:#fff;border-color:#000}.livemap.fail .lm-stage{background:url(v/sweed-livemap.jpg) center/cover}'
'.lm-hint{position:absolute;right:calc(18*var(--u));bottom:calc(18*var(--u));z-index:3;display:flex;flex-direction:column-reverse;align-items:flex-end;gap:10px;opacity:0;transform:translateY(6px);transition:opacity .5s,transform .5s;pointer-events:none}.lm-hint.on{opacity:1;transform:none}.lm-hb{position:relative;width:44px;height:44px;border-radius:50%;background:#75746e;border:0;padding:0;display:flex;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;flex:none;transition:background .2s}.lm-hb:hover{background:#000}.lm-hb svg{width:18px;height:18px;overflow:visible;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.lm-hint.on:not(.quiet) .lm-hb{animation:lmh 1.8s ease-in-out infinite}@keyframes lmh{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}.lm-hp{background:#fff;padding:14px 16px 15px;width:max-content;max-width:min(300px,calc(100vw - 2*var(--m)));font-family:var(--mono);font-size:max(11px,calc(8.6*var(--u)));letter-spacing:.04em;text-transform:uppercase;opacity:0;transform:translateY(4px);transition:opacity .25s,transform .25s;pointer-events:none}.lm-hp b{display:block;font-weight:500;color:#000;margin-bottom:8px}.lm-hp ul{list-style:none;margin:0;padding:0;display:grid;gap:5px;color:#55544f}.lm-hb:hover+.lm-hp,.lm-hb:focus-visible+.lm-hp,.lm-hint.open .lm-hp{opacity:1;transform:none}@media (prefers-reduced-motion:reduce){.lm-hb{animation:none!important}}.lm-tip{position:absolute;left:0;top:0;background:#fff;padding:8px 12px 9px;font-family:var(--grot);font-size:max(13px,calc(10*var(--u)));font-weight:500;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .2s;box-shadow:0 6px 20px rgba(0,0,0,.12)}.lm-tip small{display:block;font-family:var(--mono);font-size:.78em;font-weight:400;letter-spacing:.04em;text-transform:uppercase;color:#696863;margin-bottom:3px}'
  '@media (max-width:700px){.lmw{margin:40px 0 0}.lm-stage{aspect-ratio:3/4}.lm-hud{left:10px;top:10px;gap:4px 14px}.lm-layers{left:10px;right:10px;bottom:10px;gap:5px;flex-wrap:nowrap}.lm-layers button{padding:7px 9px}.lm-hint{right:10px;top:10px;bottom:auto;gap:8px;flex-direction:column;transform:translateY(-6px)}.lm-hint.on{transform:none}.lm-hp{transform:translateY(-4px)}.lm-hb{width:36px;height:36px}.lm-hb svg{width:16px;height:16px}.lm-hp{padding:10px 12px 11px;max-width:216px;font-size:10px}.lm-hp b{margin-bottom:6px}.lmw .cap{padding:0 var(--m)}}</style>')
LIVEMAP = (LM_CSS + '<div class="lmw"><div class="livemap" data-src="js/sdmap.json" data-bg="#ecebe8"><div class="lm-stage" role="img" aria-label="Simulated delivery zones and couriers on downtown San Diego streets"><div class="lm-labs"></div>'
  '<div class="lm-hint"><button class="lm-hb" type="button" aria-label="How to use the map"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g class=\"hd\"><path d=\"M22 14a8 8 0 0 1-8 8\"/><path d=\"M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1\"/><path d=\"M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10\"/><path d=\"M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/></g></svg></button>'
  '<div class="lm-hp"><b>Try it, this map is live</b><ul class="lm-hd"><li>Drag to turn the city</li><li>Click a van to see its order</li><li>Toggle the layers below</li></ul><ul class="lm-ht"><li>Swipe sideways to turn the city</li><li>Tap a van to see its order</li><li>Toggle the layers below</li></ul></div></div>'
  '<div class="lm-hud">%%HUDLEG%%<span class="sep"></span><button class="lgb" type="button" aria-expanded="false"><span class="o">Show more</span><span class="x">Show less</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><b data-k="done" hidden></b><b data-k="way" hidden></b><b data-k="stop" hidden></b><b data-k="rove" hidden></b></div>'
  '<div class="lm-layers" role="group" aria-label="Map layers"><button data-layer="zones" aria-pressed="true">Zones</button><button data-layer="exc" aria-pressed="true">Exceptions</button>'
  '<button data-layer="cour" aria-pressed="true">Vans</button><button data-layer="ord" aria-pressed="true">Orders</button><button data-layer="bld" aria-pressed="true">Buildings</button></div></div></div>'
  '<p class="lbl gray cap">Live simulation on San Diego streets, following the delivery designs. Map data © OpenStreetMap contributors</p></div>'
  '<script type="module" src="js/livemap.js?v=2"></script>'
  '<script>(function(){var r=document.querySelector(".livemap"),h=r&&r.querySelector(".lm-hint");if(!h)return;var t=matchMedia("(hover: none)").matches;h.querySelector(t?".lm-hd":".lm-ht").remove();'
  'var seen=false;try{seen=sessionStorage.getItem("lmh")}catch(e){}var tm;h.querySelector(".lm-hb").addEventListener("click",function(){clearTimeout(tm);h.classList.toggle("open")});'
  'new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();setTimeout(function(){h.classList.add("on");if(!seen&&!t){h.classList.add("open");try{sessionStorage.setItem("lmh",1)}catch(e){}tm=setTimeout(function(){h.classList.remove("open")},5500)}},700)}},{threshold:.4}).observe(r);r.addEventListener("lm-used",function(){h.classList.add("quiet");clearTimeout(tm);h.classList.remove("open")})})()</script>')

def _pin(fill="#fff", stroke="#111", txt="", badge=False, tc="#fff"):
    s = ('<svg viewBox="0 0 44 56" width="44" height="56" aria-hidden="true"><path d="M22 53C22 53 5 33 5 20A17 17 0 1 1 39 20C39 33 22 53 22 53Z" fill="%s" stroke="%s" stroke-width="3"/>' % (fill, stroke))
    if txt: s += '<text x="22" y="26" text-anchor="middle" font-family="Inter Tight,Arial" font-weight="700" font-size="15" fill="%s">%s</text>' % (tc, txt)
    if badge: s += '<circle cx="35" cy="9" r="8" fill="#fff" stroke="#111" stroke-width="2.5"/><text x="35" y="13.5" text-anchor="middle" font-family="Inter Tight,Arial" font-weight="700" font-size="12" fill="#111">!</text>'
    return s + '</svg>'
def _sq(fill, stroke="#111", badge=False):
    s = '<svg viewBox="0 0 44 56" width="44" height="56" aria-hidden="true"><rect x="8" y="16" width="28" height="28" fill="%s" stroke="%s" stroke-width="3.5"/>' % (fill, stroke)
    if badge: s += '<circle cx="36" cy="14" r="8" fill="#fff" stroke="#111" stroke-width="2.5"/><text x="36" y="18.5" text-anchor="middle" font-family="Inter Tight,Arial" font-weight="700" font-size="12" fill="#111">!</text>'
    return s + '</svg>'
_CLU = '<svg viewBox="0 0 44 56" width="44" height="56" aria-hidden="true"><circle cx="22" cy="28" r="18" fill="#111"/><text x="22" y="33" text-anchor="middle" font-family="Inter Tight,Arial" font-weight="600" font-size="13" fill="#fff">12</text></svg>'
_HOME = '<svg viewBox="0 0 44 56" width="44" height="56" aria-hidden="true"><circle cx="22" cy="28" r="18" fill="#1b7073"/><path d="M14 29 22 21 30 29M17 27V36H27V27" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>'
def _mk(rows):
    return '<div class="mk">' + "".join('<div class="mk-i">%s<span class="lbl">%s</span></div>' % (svg, esc(t)) for svg, t in rows) + '</div>'
def _van(fill, badge=False):
    s = ('<svg viewBox="0 0 44 56" width="44" height="56" aria-hidden="true"><path d="M3 17H27V39H3Z" fill="%s" stroke="#111" stroke-width="2.6" stroke-linejoin="round"/>'
         '<path d="M27 23H34.5L41 30.5V39H27Z" fill="%s" stroke="#111" stroke-width="2.6" stroke-linejoin="round"/><path d="M30.4 26.4H33.2L36.9 30.8H30.4Z" fill="#2b3a40"/>'
         '<circle cx="11" cy="39.5" r="4.6" fill="#111"/><circle cx="33" cy="39.5" r="4.6" fill="#111"/><circle cx="11" cy="39.5" r="1.6" fill="#fff"/><circle cx="33" cy="39.5" r="1.6" fill="#fff"/>') % (fill, fill)
    if badge: s += '<circle cx="35" cy="13" r="8.5" fill="#fff" stroke="#111" stroke-width="2.5"/><text x="35" y="17.6" text-anchor="middle" font-family="Inter Tight,Arial" font-weight="700" font-size="12.5" fill="#111">!</text>'
    return s + '</svg>'
def _zone(fill, a, stroke=None):
    return ('<svg viewBox="0 0 44 56" width="44" height="56" aria-hidden="true"><rect x="6" y="13" width="32" height="30" fill="%s" fill-opacity="%s" stroke="%s" stroke-width="3"/></svg>' % (fill, a, stroke or fill))
LMK_CSS = ('<style>.lmk{display:grid;grid-template-columns:1.15fr 1.15fr 1fr;gap:calc(40*var(--u));margin-top:calc(28*var(--u))}.lmk>div>.lbl{margin:0 0 14px}'
  '.lmk .mk{grid-template-columns:1fr 1fr;gap:10px 14px}.lmk .mk-i svg{width:26px;height:34px}'
  '@media (max-width:700px){.lmk{grid-template-columns:1fr;gap:26px;padding:0 var(--m)}}</style>')
def _grp(t, rows): return '<div><p class="lbl gray">%s</p>%s</div>' % (esc(t), _mk(rows))
LM_LEG = (LMK_CSS + '<div class="lmk">' +
  _grp("Orders", [(_pin("#111"), "Ready for dispatch"), (_pin(), "Scheduled"), (_pin("#f5b641"), "Active"), (_pin("#2ba9d8"), "Express"), (_pin("#22a25c"), "Delivered"), (_pin("#e23a4e"), "Failed")]) +
  _grp("Vans", [(_van("#f5b641"), "On the way"), (_van("#f5b641", True), "Late"), (_van("#22a25c"), "Returning"), (_van("#2ba9d8"), "Roving"), (_van("#111"), "Stopped"), (_van("#e23a4e"), "Emergency"), (_van("#fff"), "At the store")]) +
  _grp("Zones", [(_zone("#f5b641", .34), "Zone #1"), (_zone("#22a25c", .24), "Zones #2, #3"), (_zone("#8d8f99", .2), "Disabled zone"), (_zone("#e23a4e", .3), "Exception"), (_HOME, "Store")]) + '</div>')
def _hi(svg, t): return '<span>%s%s</span>' % (svg.replace('width="44" height="56"', 'width="13" height="17"'), esc(t))
HUD_LEG = ('<div class="lg"><b class="lh">Orders</b>' + "".join(_hi(a, b) for a, b in [(_pin("#111"), "Ready"), (_pin(), "Scheduled"), (_pin("#f5b641"), "Active"), (_pin("#2ba9d8"), "Express"), (_pin("#22a25c"), "Delivered"), (_pin("#e23a4e"), "Failed")]) + '</div>'
  '<div class="lg"><b class="lh">Vans</b>' + "".join(_hi(a, b) for a, b in [(_van("#f5b641"), "On the way"), (_van("#f5b641", True), "Late"), (_van("#22a25c"), "Returning"), (_van("#2ba9d8"), "Roving"), (_van("#111"), "Stopped"), (_van("#e23a4e"), "Emergency"), (_van("#fff"), "At the store")]) + '</div>'
  '<div class="lg"><b class="lh">Zones</b>' + "".join(_hi(a, b) for a, b in [(_zone("#f5b641", .34), "Zone #1"), (_zone("#22a25c", .24), "Zones #2, #3"), (_zone("#8d8f99", .2), "Disabled"), (_zone("#e23a4e", .3), "Exception"), (_HOME, "Store")]) + '</div>')
LIVEMAP = LIVEMAP.replace("%%HUDLEG%%", HUD_LEG, 1).replace('<p class="lbl gray cap">Live simulation', LM_LEG + '<p class="lbl gray cap">Live simulation', 1)
HUDL_CSS = ('<style>.lm-hud{grid-template-columns:auto auto auto!important;gap:0 24px!important;align-items:start}.lm-hud .lg{display:flex;flex-direction:column;gap:6px}.lm-hud .lh{font-weight:500;color:#696863;margin:0 0 2px;padding:0}'
  '.lm-hud .lg span{gap:8px;white-space:nowrap}.lm-hud .lg svg{flex:none;width:18px;height:22px}.lm-hud .sep{margin:10px 0 8px!important}.lm-hud{--rh:22px;--rg:6px;--ez:cubic-bezier(.5,0,.15,1);justify-content:start;overflow:hidden}.lm-hud .lg{min-width:0}.lm-hud .lg span{height:var(--rh);flex:none}'
  '.lm-hud .lg span:nth-of-type(n+2){overflow:hidden;transition:height .65s var(--ez),margin .65s var(--ez),opacity .45s ease .2s}.lm-hud:not(.open) .lg span:nth-of-type(n+2){height:0;margin-top:calc(-1*var(--rg));opacity:0;width:0;min-width:100%;transition:height .6s var(--ez),margin .6s var(--ez),opacity .25s ease}.lm-hud.rdy{transition:grid-template-columns .65s var(--ez)}.lm-hud.mes,.lm-hud.mes *{transition:none!important}'
  '@media (prefers-reduced-motion:reduce){.lm-hud,.lm-hud *{transition:none!important}}'
  '.lgb{grid-column:1/-1;justify-self:center;background:none;border:0;padding:4px 12px;margin:-2px 0 -4px;font:inherit;letter-spacing:inherit;text-transform:inherit;color:#696863;cursor:pointer;text-align:left;display:flex;align-items:center;gap:7px}'
  '.lm-hud .lgb span{display:inline}.lm-hud .lgb svg{width:10px;height:7px;transition:transform .3s}.lm-hud.open .lgb svg{transform:rotate(180deg)}.lm-hud .lgb:active{color:#000}@media (hover:hover){.lm-hud .lgb:hover{color:#000}}.lm-hud .lgb .x,.lm-hud.open .lgb .o{display:none}.lm-hud.open .lgb .x{display:inline}'
  '.lgb:focus-visible{outline:2px solid #000;outline-offset:4px}.lmk{display:none!important}'
  '@media (max-width:700px){.lm-hud{gap:0 14px!important;max-width:calc(100% - 20px)}.lm-hud.open{z-index:4}.lm-hud{--rh:19px;--rg:4px}.lm-hud .lg{gap:4px}.lm-hud .lg span{gap:5px}.lm-hud .lg svg{width:15px;height:19px}}</style>')
LG_JS = ('<script>(function(){var h=document.querySelector(".lm-hud"),b=h&&h.querySelector(".lgb");if(!b)return;var W=[];'
  'function set(o){if(W[o])h.style.setProperty("grid-template-columns",W[o],"important")}'
  'function mes(){var o=h.classList.contains("open");h.classList.add("mes");h.style.removeProperty("grid-template-columns");[0,1].forEach(function(k){h.classList.toggle("open",!!k);W[k]=getComputedStyle(h).gridTemplateColumns});h.classList.toggle("open",o);set(+o);h.offsetWidth;h.classList.remove("mes");h.classList.add("rdy")}'
  'mes();addEventListener("resize",mes);if(document.fonts)document.fonts.ready.then(mes);'
  'b.addEventListener("click",function(){var o=h.classList.toggle("open");set(+o);b.setAttribute("aria-expanded",o)})})()</script>')
LIVEMAP = HUDL_CSS + LIVEMAP + LG_JS
def _blk(t, rows): return '<div><p class="mkt">%s</p>%s</div>' % (esc(t), _mk(rows))
MARKERS = ('<style>.mkw{display:flex!important;flex-direction:column;gap:max(38px,calc(38*var(--u)))!important}.mkw>div>.mkt{font-size:max(15px,calc(11.4*var(--u)));font-weight:500;line-height:1.2;color:#000;margin:0 0 max(16px,calc(14*var(--u)))}'
  '.mkw .mk{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:max(12px,calc(11*var(--u))) 14px!important;margin:0!important}.mkw .mk-i{align-items:center;gap:9px}.mkw .mk-i svg{width:21px;height:27px}.mkw .mk-i .lbl{margin:0;font-size:var(--lbs);line-height:1.25;color:var(--gray)}'
  '@media (max-width:700px){.mkw .mk{grid-template-columns:1fr 1fr!important}}</style><div class="mkw">' +
  _blk("Orders: pins", [(_pin("#111"), "Ready for dispatch"), (_pin(), "Scheduled"), (_pin("#111", txt="A"), "ASAP"), (_pin("#2ba9d8", txt="E"), "Express"),
           (_pin("#f5b641"), "Active"), (_pin("#22a25c"), "Delivered"), (_pin("#e23a4e"), "Failed"), (_pin("#111", txt="?"), "No time window"),
           (_pin(badge=True), "Needs attention"), (_CLU, "A group of orders")]) +
  _blk("Couriers: squares", [(_sq("#f5b641"), "On the way"), (_sq("#111"), "Stopped"), (_sq("#fff"), "Idle"), (_sq("#22a25c"), "Returning"), (_sq("#2ba9d8"), "Roving"),
           (_sq("#e23a4e"), "Emergency"), (_sq("#fff", badge=True), "Late or delayed")]) +
  _blk("Zones and the store: shapes", [(_zone("#f5b641", .34), "Selected zone"), (_zone("#22a25c", .24), "Delivery zone"), (_zone("#e23a4e", .3), "Exception"), (_zone("#8d8f99", .2), "Disabled zone"), (_HOME, "Store")]) + '</div>')
MK_CSS = ('<style>.mkw{display:grid;grid-template-columns:1fr 1fr;gap:calc(40*var(--u));margin-top:calc(40*var(--u))}'
  '.mkw>div{display:flex;flex-direction:column}.mkw>div>.cap{margin-top:auto;padding-top:22px}.mk{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px 14px;margin-bottom:6px}.mk-i{display:flex;align-items:center;gap:10px}.mk-i svg{flex:none;width:34px;height:44px}'
  '@media (max-width:700px){.mkw{grid-template-columns:1fr}.mk{grid-template-columns:1fr 1fr}}'
  '.sch{margin-top:calc(40*var(--u));background:#fff;padding:calc(30*var(--u)) calc(32*var(--u))}.sch-r{display:grid;grid-template-columns:42px 1fr;align-items:center;height:30px}'
  '.sch-r .lbl{color:#696863}.sch-b{position:relative;height:6px;display:grid;grid-template-columns:repeat(24,1fr);gap:3px}.sch-b i{border-radius:3px}.sch-b i.c{background:#e2e0db;height:3px;align-self:center}.sch-b i.g{background:#22a25c}.sch-b i.r{background:#e23a4e}'
  '.sch-h{display:grid;grid-template-columns:42px repeat(6,1fr);margin-bottom:10px}.sch-h span{font-family:var(--mono);font-size:max(10px,calc(8*var(--u)));color:#696863}'
  '.sch-k{display:flex;gap:20px;margin-top:16px}.sch-k i{display:inline-block;width:.8em;height:.8em;border-radius:50%;margin-right:.6em;vertical-align:-.05em}'
  '.grw{margin-top:calc(48*var(--u));max-width:640px}.grw-r{display:grid;grid-template-columns:52px 1fr;align-items:center;margin-top:14px}.grw-t{position:relative;height:calc(20*var(--u));min-height:20px}.grw-t i{position:absolute;left:0;top:0;bottom:0;background:#000;border-radius:4px}.grw-t em{position:absolute;top:50%;translate:0 -50%;font-style:normal;font-family:var(--mono);font-size:max(13px,calc(10*var(--u)));left:calc(var(--w,0%) + 10px)}'
  '.feat{margin-top:calc(40*var(--u));border-top:1px solid var(--line)}.feat>div{display:grid;grid-template-columns:1fr 1.25fr;gap:calc(30*var(--u));padding:16px 0;border-bottom:1px solid var(--line)}'
  '.feat b{font-weight:500}.feat p{margin:0;color:var(--soft)}@media (max-width:700px){.feat>div{grid-template-columns:1fr;gap:4px}}</style>')
GROW = ('<div class="grw"><p class="lbl gray">Delivery orders on the platform, growth year over year</p>' + "".join(
    '<div class="grw-r"><span class="lbl">%s</span><div class="grw-t"><i style="width:%s%%"></i><em style="left:calc(%s%% + 12px)">+%s%%</em></div></div>' % (y, v*5, v*5, v) for y, v in [(2023, 10), (2024, 12), (2025, 15)]) + '</div>')
def _sched():
    wk = "cccc" + "rrrr" + "g"*9 + "rr" + "ggg" + "r" + "c"
    fr = "cccc" + "rrrr" + "g"*9 + "g" + "rgg" + "rr" + "c"
    we = "cc" + "rrrrrr" + "g"*15 + "c"
    rows = [("MO", wk), ("TU", fr), ("WE", fr), ("TH", wk), ("FR", wk), ("SA", we), ("SU", we)]
    h = '<div class="sch-h"><span></span>' + "".join("<span>%s</span>" % x for x in ["12 AM", "4 AM", "8 AM", "12 PM", "4 PM", "8 PM"]) + '</div>'
    return ('<div class="sch">' + h + "".join('<div class="sch-r"><span class="lbl">%s</span><div class="sch-b">%s</div></div>' % (d, "".join('<i class="%s"></i>' % c for c in r)) for d, r in rows)
            + '<div class="sch-k lbl"><span><i style="background:#22a25c"></i>Delivery windows</span><span><i style="background:#e23a4e"></i>Blocked windows</span></div></div>')
FEAT = [("Route and zone compliance", "Zones drawn on the map, exception zones and blocked addresses in the Delivery settings"),
        ("Delivery scheduling", "A weekly schedule per zone, time windows and cut-off rules"),
        ("Manifests", "Scanning every package and case against the manifest before a trip starts"),
        ("Planned against actual routes, delays, emergencies", "Late banners and alerts in Dispatch, the emergency button and stops in the courier app"),
        ("Customer and order verification", "ID and medical card checks at the door, required documents per order type"),
        ("Trip and vehicle management", "Trips, vehicles that are regional or tied to stores, assignment from the map"),
        ("Communication and payment", "Call and chat with the customer, signature and tip, AeroPay checkout, a failed payment")]
FEATS = ('<div class="feat">' + "".join('<div><b>%s</b><p>%s</p></div>' % (esc(a), esc(b)) for a, b in FEAT) + '</div>'
         '<a class="lbl ul lk" href="https://www.sweedpos.com/delivery" target="_blank" rel="noopener">Sweed delivery features%s</a>' % ICO_OUT)
def _img(src, alt, ar):
    return '<div class="vshot" style="margin-top:0"><img src="%s" alt="%s" style="display:block;width:100%%;height:auto;aspect-ratio:%s" loading="lazy" decoding="async"></div>' % (src, esc(alt), ar)
def _vid(n, label):
    return '<div class="vshot" style="margin-top:0"><video src="v/%s.mp4" poster="v/%s.jpg" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="%s"></video></div>' % (n, n, esc(label))
def _cap(t): return '<p class="lbl gray cap">%s</p>' % esc(t)
def _txt(*p, after=""): return '<div style="margin-top:calc(40*var(--u))">' + body(ps(*p), after) + '</div>'

PULLS.update({
  "Zones and their week": "A store sets where it delivers, and when.",
  "Where delivery stops": "Some places inside a zone must stay out.",
  "One visual language for the map": "Every state of an order or a courier has its own mark.",
  "Dispatch on one screen": "A dispatcher’s whole shift happens on one map.",
  "When a route does not fit": "The system says what went wrong and offers a way out.",
  "A courier’s day in one app": "One app from clock-in to signature.",
  "Orders in a zone, no route": "Not every order needs a planned route.",
  "What Sweed sells today": "The public feature list, line by line.",
  "Where delivery is legal": "Every state writes its own rules, and the product has to follow them.",
})
US_SVG = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "us_states.svg")).read()
US_CSS = ('<style>.usm{display:block;width:100%;height:auto}.usm path{stroke:#ecebe8;stroke-width:1.6;stroke-linejoin:round;cursor:pointer;transition:opacity .2s}'
  '.usm:hover path{opacity:.45}.usm path:hover{opacity:1;stroke:#000;stroke-width:2.4}.usk{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:18px}.usk i{display:inline-block;width:.8em;height:.8em;border-radius:2px;margin-right:.6em;vertical-align:-.05em}'
  '.ush{min-height:1.4em;margin:0 0 14px}</style>')
US_MAP = (US_CSS + '<div class="usw"><p class="lbl ush" aria-live="polite">Hover a state</p>' + US_SVG + '<div class="usk lbl">'
  '<span><i style="background:#22a25c"></i>Recreational and medical · 11</span><span><i style="background:#f5b641"></i>Medical only · 12</span>'
  '<span><i style="background:#bdbab2"></i>Gifting only · 2</span><span><i style="background:#dad8d2"></i>No dispensary delivery</span></div></div>'
  '<script>(function(){var m=document.querySelector(".usm"),h=document.querySelector(".ush");if(!m)return;m.addEventListener("mouseover",function(e){var p=e.target.closest("path");if(p)h.textContent=p.dataset.n+": "+p.dataset.v});m.addEventListener("mouseleave",function(){h.textContent="Hover a state"})})()</script>')
PULLS.update({"Delivery orders grew every year": "Each year grew faster than the last: 10%, then 12%, then 15%."})
PULLS.update({"Roving in a zone": "Not every order needs a planned route.", "At the door": "Every rule of the state is a step at the door, not a form."})
SC_CSS = ('<style>.phs{display:grid;grid-template-columns:repeat(var(--n,4),1fr);gap:calc(24*var(--u))}.phs figure{margin:0}'
  '.phs img,.phs video{display:block;width:100%;height:auto;object-fit:cover;aspect-ratio:560/1213;border-radius:5%/2.3%;box-shadow:0 1px 2px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08);background:#fff}'
  '.phs figcaption{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dsk{display:grid;grid-template-columns:1fr 26%;gap:calc(24*var(--u));align-items:start}.dsk img{display:block;width:100%;height:auto}'
  '.dsk .big img{aspect-ratio:1800/987;box-shadow:0 1px 2px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}.wide img{display:block;width:100%;height:auto;box-shadow:0 1px 2px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}'
  '.pnl{padding:calc(56*var(--u)) calc(52*var(--u));background-size:cover;background-position:center}.pnl figcaption{color:rgba(255,255,255,.62)}.pnl.green{background-color:#0f3a2b;background-image:url(img/sweed-streets.jpg)}.pnl.teal{background-color:#124e52;background-image:url(img/sweed-streets-teal.jpg)}.pnl.navy{background:linear-gradient(160deg,#1d2350,#0d1030)}.pnl.white{background:#fff}.pnl img{box-shadow:0 2px 6px rgba(0,0,0,.18),0 24px 50px rgba(0,0,0,.28)}.pnl.white img{box-shadow:0 1px 2px rgba(0,0,0,.06),0 12px 32px rgba(0,0,0,.08)}'
  '.phs.stag figure:nth-child(even){margin-top:calc(56*var(--u))}.pcs{display:flex;justify-content:center;align-items:flex-start;gap:calc(40*var(--u))}.pcs img{display:block;height:auto}.pcs .col{width:30%;border-radius:8px}.pcs .pop{width:36%;margin-top:calc(60*var(--u));box-shadow:none!important;filter:drop-shadow(0 20px 40px rgba(0,0,0,.35))}'
  '.ovl{position:relative}.ovl .big img{display:block;width:100%;height:auto}.ovl .card{position:absolute;right:calc(-24*var(--u));bottom:calc(-40*var(--u));width:30%}.ovl .card img{display:block;width:100%;height:auto;box-shadow:none!important;filter:drop-shadow(0 18px 36px rgba(0,0,0,.25))}'
  '@media (max-width:700px){.pnl{padding:26px 18px}.phs.stag figure:nth-child(even){margin-top:0}.pcs{gap:14px}.pcs .col{width:44%}.pcs .pop{width:52%;margin-top:20px}.ovl .card{position:static;width:70%;margin:18px auto 0}.phs{grid-template-columns:1fr 1fr;gap:18px 14px}.phs.tri{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.phs.tri figcaption{white-space:normal}.dsk{grid-template-columns:1fr}.dsk .pop{max-width:300px}}</style>')
def _ph(f, a, c):
    m = ('<video src="v/sweed-p-%s.mp4?v=5" poster="v/sweed-p-%s.jpg?v=5" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="%s"></video>' % (f[2:], f[2:], esc(a))) if f.startswith("v:") else ('<img src="img/sweed-sc-%s.jpg" alt="%s" loading="lazy" decoding="async">' % (f, esc(a)))
    return '<figure>%s<figcaption class="lbl gray">%s</figcaption></figure>' % (m, esc(c))
def _phones(items, n=4, cls=""):
    if len(items) == 3: cls += " tri"; n = 3
    return ('<div class="phs %s" style="--n:%d">' % (cls, n)) + "".join(_ph(*i) for i in items) + '</div>'
def _desk(big, alt, pop, palt, ar="640/888"):
    return ('<div class="dsk"><div class="big"><img src="img/sweed-%s.jpg" alt="%s" loading="lazy" decoding="async"></div>'
            '<div class="pop"><img src="img/sweed-%s.jpg" alt="%s" loading="lazy" decoding="async" style="aspect-ratio:%s"></div></div>') % (big, esc(alt), pop, esc(palt), ar)
def _wide(src, alt, ar):
    return '<div class="wide"><img src="img/sweed-%s.jpg" alt="%s" loading="lazy" decoding="async" style="aspect-ratio:%s"></div>' % (src, esc(alt), ar)

def _pnl(cls, inner): return '<div class="pnl %s">%s</div>' % (cls, inner)

FL_STEPS = [("#f5b641", "On the way", "Starts<br>the trip", "Six orders<br>on board", "Sees the route", "And the time<br>of return"),
            ("#e23a4e", "Emergency", "Calls<br>for help", "Mechanical<br>issue", "Opens the card", "Reason, place<br>and contact"),
            ("#2ba9d8", "Roving, 30 min", "Waits<br>in a zone", "Takes orders<br>nearby", "Sets the zone", "And watches<br>the timer"),
            ("#22a25c", "Back in 12 min", "Heads<br>back", "All orders<br>are done", "Plans ahead", "Knows when<br>the van is free")]
_FI = {"c": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2 6.5H14V17H2Z"/><path d="M14 10H18.5L22 13.5V17H14Z"/><circle cx="7" cy="17.6" r="2.1" fill="#f4f3f1"/><circle cx="17.6" cy="17.6" r="2.1" fill="#f4f3f1"/></svg>',
       "d": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14V12A8 8 0 0 1 20 12V14"/><path d="M4 13H7V19H5.5A1.5 1.5 0 0 1 4 17.5Z"/><path d="M20 13H17V19H18.5A1.5 1.5 0 0 0 20 17.5Z"/><path d="M19 19C19 21 17 21.5 13.5 21.5"/></svg>'}
# телефон и окно: сверху полоса, у текущего шага она красится в цвет состояния, остальные шаги гаснут
FLOW = ("""<style>.fl{margin-top:calc(8*var(--u));background:rgba(255,255,255,.45);padding:calc(26*var(--u)) calc(28*var(--u))}
.fl .ln{display:flex;justify-content:space-between;margin:0;color:#000}.fl .ln span{display:flex;align-items:center;gap:9px}.fl .ln svg{width:20px;height:20px;flex:none}.fl .ln .mob{display:none}
.fl .g{position:relative;display:grid;grid-template:auto 104px auto/repeat(4,1fr);gap:0 calc(14*var(--u));margin:calc(16*var(--u)) 0}.fl .st{display:grid;grid-row:1/4;grid-template-rows:subgrid}
.fl .cd{position:relative;box-sizing:border-box;overflow:hidden;background:rgba(255,255,255,.75);transition:opacity .6s ease,box-shadow .6s ease,background .6s ease}
.fl .cd::before{content:"";position:absolute;left:0;right:0;top:0;height:var(--bar);background:#dddbd5;transition:background .6s ease}
.fl .cd b{display:block;font-weight:500;font-size:max(14px,calc(10.4*var(--u)));line-height:1.2}.fl .cd span{display:block;margin-top:5px;color:#696863;font-size:max(12.5px,calc(9.2*var(--u)));line-height:1.3}
.fl .fph{--bar:20px;justify-self:center;align-self:end;width:max(104px,calc(82*var(--u)));padding:31px 11px 15px;border-radius:18px}
.fl .fph::after{content:"";position:absolute;top:8px;left:50%;width:26px;height:4px;margin-left:-13px;border-radius:2px;background:rgba(0,0,0,.22)}
.fl .ds{--bar:11px;align-self:start;padding:24px 13px 15px;border-radius:6px}
.fl.js .st:not(.now) .cd{opacity:.4}.fl.js .now .cd{background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.05),0 8px 22px rgba(0,0,0,.07)}.fl.js .now .cd::before{background:var(--c)}
.fl .ml{position:relative}.fl .ml i{position:absolute;left:50%;top:42px;width:12px;height:12px;margin:-6px 0 0 -6px;box-sizing:border-box;border-radius:50%;background:#fff;border:3px solid var(--c);z-index:1}
.fl .ml em{position:absolute;left:0;right:0;top:64px;text-align:center;font:500 var(--lbs)/1.2 var(--mono);letter-spacing:.04em;text-transform:uppercase;white-space:nowrap;color:#696863;transition:color .4s ease,opacity .4s ease;z-index:1}.fl.js .st:not(.now) .ml em{color:#b3b1ab}.fl.js .now .ml em{color:#000}
.fl .rd{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;fill:none;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.fl .rd .b{stroke:#a9a7a0;stroke-width:2;stroke-dasharray:.1 6.5}.fl .rd .d{stroke-width:4}
.fl .vn{position:absolute;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;box-sizing:border-box;border:3px solid #111;border-radius:4px;z-index:2;transition:background .5s ease;visibility:hidden}.fl.js .vn{visibility:visible}
@media (max-width:700px){.fl{padding:18px 14px 20px}.fl .ln.b{display:none}.fl .ln .mob{display:flex}.fl .g{grid-template:none/1fr;gap:14px;margin:14px 0 0}
.fl .st{grid-row:auto;grid-template:22px auto/104px 44px minmax(0,1fr);gap:0;align-items:center}.fl .fph{grid-area:2/1;align-self:center;width:104px}.fl .ds{grid-area:2/3;align-self:center}
.fl .ml{grid-area:1/1/3/4;align-self:stretch;pointer-events:none}.fl .ml i{left:126px;top:calc(50% + 11px)}.fl .ml em{left:126px;right:auto;top:2px;translate:-50% 0;background:#f4f3f1;padding:2px 9px}}
@media (prefers-reduced-motion:reduce){.fl .vn{display:none}}</style>"""
  '<div class="fl" id="fl"><p class="lbl ln a"><span>' + _FI["c"] + 'Courier</span><span class="mob">' + _FI["d"] + 'Dispatcher</span></p><div class="g"><svg class="rd" aria-hidden="true"></svg>' +
  "".join('<div class="st" style="--c:%s"><div class="cd fph"><b>%s</b><span>%s</span></div><div class="ml"><i></i><em>%s</em></div><div class="cd ds"><b>%s</b><span>%s</span></div></div>' % (c, a, a2, esc(l), b, b2) for c, l, a, a2, b, b2 in FL_STEPS) +
  '<div class="vn" aria-hidden="true"></div></div><p class="lbl ln b"><span>' + _FI["d"] + 'Dispatcher</span></p></div>'
  """<script>(()=>{const W=document.getElementById("fl");if(!W)return;const G=W.querySelector(".g"),R=W.querySelector(".rd"),S=[...W.querySelectorAll(".st")],V=W.querySelector(".vn"),N=S.length,NS="http://www.w3.org/2000/svg";
const C=S.map(s=>s.style.getPropertyValue("--c"));let legs=[],i=0,tm=0,raf=0,pos=0;
const mk=(c,d,st)=>{const p=document.createElementNS(NS,"path");p.setAttribute("class",c);p.setAttribute("d",d);if(st)p.style.stroke=st;R.appendChild(p);return p};
// путь идёт по кварталам: каждый отрезок делает один поворот в сторону, углы скруглены
const leg=(a,b,k)=>{const m=matchMedia("(max-width:700px)").matches,s=k%2?-1:1,w=m?8:15,r=m?6:8;if(m){const y1=a.y+(b.y-a.y)*.22,y2=a.y+(b.y-a.y)*.5;const x=a.x+s*w;return `M${a.x} ${a.y}V${y1-r}Q${a.x} ${y1} ${a.x+s*w/2} ${y1}T${x} ${y1+r}V${y2-r}Q${x} ${y2} ${a.x+s*w/2} ${y2}T${a.x} ${y2+r}V${b.y}`}
const x1=a.x+(b.x-a.x)*.3,x2=a.x+(b.x-a.x)*.7,y=a.y-s*w;return `M${a.x} ${a.y}H${x1-r}Q${x1} ${a.y} ${x1} ${a.y-s*w/2}T${x1+r} ${y}H${x2-r}Q${x2} ${y} ${x2} ${a.y-s*w/2}T${x2+r} ${a.y}H${b.x}`};
const put=q=>{pos=q;const k=Math.min(N-2,Math.floor(q)),f=q-k;legs.forEach((l,n)=>{const t=n<k?1:n===k?f:0;l.p.style.strokeDasharray=l.n*t+" "+(l.n+20);l.p.style.opacity=t>0?1:0});const p=legs[k].p.getPointAtLength(legs[k].n*f);V.style.transform=`translate(${p.x}px,${p.y}px)`};
const draw=()=>{const g=G.getBoundingClientRect(),P=S.map(s=>{const r=s.querySelector(".ml i").getBoundingClientRect();return{x:r.left+r.width/2-g.left,y:r.top+r.height/2-g.top}});R.innerHTML="";const D=P.slice(1).map((p,k)=>leg(P[k],p,k));D.forEach(d=>mk("b",d));legs=D.map((d,k)=>{const p=mk("d",d,C[k]);return{p,n:p.getTotalLength()}});put(pos)};
draw();addEventListener("resize",draw);if(document.fonts)document.fonts.ready.then(draw);
if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const mark=()=>{S.forEach((s,k)=>s.classList.toggle("now",k===i));V.style.background=C[i]};
const go=()=>{tm=0;i=(i+1)%N;if(!i){put(0);mark();tm=setTimeout(go,2400);return}const a=i-1,t0=performance.now(),T=1500;let on=false;
 const f=t=>{const x=Math.min(1,Math.max(0,(t-t0)/T)),e=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;put(a+e);if(x>.72&&!on){on=true;mark()}if(x<1)raf=requestAnimationFrame(f);else{raf=0;tm=setTimeout(go,i===N-1?3600:2400)}};raf=requestAnimationFrame(f)};
W.classList.add("js");mark();
new IntersectionObserver(e=>e.forEach(x=>{if(x.isIntersecting){if(!tm&&!raf)tm=setTimeout(go,1600)}else{clearTimeout(tm);tm=0;if(raf){cancelAnimationFrame(raf);raf=0;put(i);mark()}}}),{threshold:.3}).observe(W)})();</script>""")

# desktop and phone versions of one clip: the source is picked before the video loads
def _rvid(n, label, ar, arm, bg):
    return ('<div class="vshot" style="margin-top:0"><video class="rv" data-v="v/%s" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="%s" style="--ar:%s;--arm:%s;background:%s"></video>'
            '<script>(function(v){var s=v.dataset.v+(matchMedia("(max-width:700px)").matches?"-m":"");v.poster=s+".jpg?v=7";v.src=s+".mp4?v=7"})(document.currentScript.previousElementSibling)</script>'
            '<noscript><img src="v/%s.jpg" alt="%s" style="display:block;width:100%%;height:auto"></noscript></div>') % (n, esc(label), ar, arm, bg, n, esc(label))
RV_CSS = '<style>.vshot video.rv{aspect-ratio:var(--ar)}@media (max-width:700px){.vshot video.rv{aspect-ratio:var(--arm)}}</style>'
DUO = RV_CSS + _rvid("sweed-duo", "One courier in five states: the courier app, the courier’s card in Dispatch and the dispatch panel change together", "2000/1126", "1000/1040", "#124e52")

PULLS.update({
  "How a dispatcher follows a courier": "The dispatcher reads the trip from the map, without a single call.",
  "A problem finds the dispatcher": "The alert comes first, and one click shows who, where and what is in the car.",
  "A trip built on the map": "Pick orders on the map, give them to a van and watch the trip go.",
  "When a trip goes off plan": "Every situation has its own screen, and the dispatcher sees it right away.",
  "At the door": "The last steps are short, because the customer is waiting.",
  "One courier, two screens": "Whatever state the courier is in, the dispatcher sees it at the same moment.",
  "Problems first, then the map": "A dispatcher should not have to hunt for problems on a map.",
  "A courier in focus": "One click shows a trip as plan against fact.",
  "The route is the screen": "The next stop is a map, with the state of the trip on top.",
  "Before the trip": "The law can block the start, but the courier always sees why.",
  "Zones and their week": "A store sets where it delivers, and when.",
})
def _v(x): return '<div style="margin-top:calc(8*var(--u))">' + x + '</div>'
MAPS = (MK_CSS + SC_CSS +
  study('<p class="state">Dispatch maps: following every van, its route and its delay live</p>' +
        body(ps('Cannabis delivery in the US is regulated: where a store may deliver, to whom, and with how much product and cash in the car has to be controlled and provable. I was the only designer on delivery in Sweed and designed the whole product, from zone settings to the courier at the door.',
                'This case is the dispatcher’s map. Most of the work was turning live positions into states a person reads at a glance: where a van is, whether it runs late, what it carries, when it is back and what needs a human right now.')) +
        '<div style="margin-top:calc(48*var(--u))">' + nums([("12→4%", "Late deliveries", ""), ("−27%", "Delivery time", ""), ("−56%", "Time to build an order<br>and its route", "")], "three") + '</div>', "Case study") + LIVEMAP +
  chapter("How a dispatcher follows a courier", FLOW +
      _txt('A courier and a dispatcher work on the same trip from two screens. Whatever happens to the courier shows up on the dispatcher’s map right away: the route, the delay, a problem, the minutes left on the way back. It works the other way too: when the dispatcher sends a van to rove a zone, the zone and a timer appear in the courier’s app.')) +
  chapter("A problem finds the dispatcher", _rvid("sweed-alert", "A van stops with a mechanical issue, an alert comes up on top of the panel, and one click opens the courier’s card and route on the map", "2000/1196", "2000/1196", "#d6e9da") + _cap("An emergency and a roving van: one card, two states") +
      _txt('With dozens of vans on the map nobody can watch each one. So a problem goes to the top of the panel by itself: an emergency, a late pickup, a late delivery. A click on the alert dims everything else, draws the route, done in green and left in white, and opens the courier’s card. The same card opens from any van on the map.',
           'On the map a square is a courier, a pin is an order and a green outline is a delivery zone, so the dispatcher can tell what stopped and where before reading a word. A yellow exclamation mark means a delay: a late pickup or a late delivery.')) +
  chapter("A trip built on the map", _rvid("sweed-trip", "Three order pins are selected on the map, become a trip for one courier, and the van drives the route from stop to stop", "2000/1196", "2000/1196", "#d6e9da") + _cap("Three orders become a trip, and the trip goes live") +
      _txt('Orders that are packed wait on the map as black pins. The dispatcher holds Alt and clicks the ones that lie close together, and the panel collects them with their delivery window and amount. Once the trip has a courier, the same list turns into stops with an ETA for each.',
           'From then on the trip reads itself: the pin turns green when the order is delivered, the next one turns yellow, and the counter shows how many stops are left.')) +
  chapter("One courier, two screens", DUO + _cap("The courier app, the courier’s card, the dispatch panel") +
      _txt('The courier’s card in Dispatch and the courier’s own screen always show the same state: idle at the store, on the way and how late, stopped, in an emergency, or on the way back. The card turns the trip into one bar of stops, green for done, yellow for the current one, red in an emergency, with how much product and cash is in the car, because the state caps both.',
           'In the panel the courier moves between groups by state, so the list of drivers always answers who is free, who is driving and who needs help.')) +
  chapter("One visual language for the map", MARKERS +
      _txt('Orders are pins, couriers are squares and zones are shapes, so the three never mix. Color says the status, a letter inside says ASAP or Express, and a badge says a person is needed. The same set runs through the filters, the legend and the lists. On the live map above, vans stand in for the squares.')) +
  chapter("Delivery orders grew every year", "%%GROWCH%%" + _txt("Delivery orders on the platform grew every year: by 10% in 2023, by 12% in 2024 and by 15% in 2025, mostly as new chains joined Sweed. These are platform-wide numbers, and the delivery product above is what every one of those orders went through."))
)

MORE_CSS = ('<style>.more{margin:calc(120*var(--u)) var(--m) 0;border-top:1px solid var(--line)}'
  '.more>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:baseline;gap:20px;padding:calc(28*var(--u)) 0}'
  '.more>summary::-webkit-details-marker{display:none}.more>summary .t{font-family:var(--serif);font-size:max(24px,calc(34*var(--u)));line-height:1.2;letter-spacing:-.01em}'
  '.more>summary .s{display:block;margin-top:10px}.more>summary .tg{white-space:nowrap}.more>summary .tg .c{display:none}.more[open]>summary .tg .o{display:none}.more[open]>summary .tg .c{display:inline}'
  '.more>summary:hover .t{text-decoration:underline;text-underline-offset:.15em;text-decoration-thickness:1px}.more .study{margin-left:0;margin-right:0}'
  '@media (max-width:700px){.more{margin:80px var(--m) 0}}</style>')
MORE_JS = """<script>(function(){var d=document.getElementById("more"),stop=false;
function go(){var t=document.getElementById(location.hash.slice(1));if(!t||!d.contains(t)||t===d)return;d.open=true;stop=false;
 var f=function(){if(!stop)window.scrollTo({top:Math.max(0,t.getBoundingClientRect().top+scrollY-90),behavior:"instant"})};
 f();requestAnimationFrame(f);[150,500,1000,1800].forEach(function(m){setTimeout(f,m)});addEventListener("load",f,{once:true})}
["wheel","touchstart","keydown","mousedown"].forEach(function(e){addEventListener(e,function(){stop=true},{passive:true})});
addEventListener("hashchange",go);go()})();</script>
"""
def more_at(inner):
    inner = inner.replace('<p class="lbl gray">Case study</p>', '<p class="lbl gray">More at Sweed</p>')
    # прямые ссылки на свёрнутые кейсы: case-sweed.html#reports и #workflows
    parts = inner.split('<section class="study">'); assert len(parts) == 3, len(parts)
    inner = parts[0] + '<section class="study" id="reports">' + parts[1] + '<section class="study" id="workflows">' + parts[2]
    return (MORE_CSS + '  <details class="more" id="more">\n    <summary><span><span class="t">More at Sweed</span><span class="lbl gray s">Reports and dashboards · A/B testing with Sweed AI in Workflows</span></span>'
            '<span class="lbl ul tg"><span class="o">Show</span><span class="c">Hide</span></span></summary>\n' + inner + '  </details>\n' + MORE_JS)
COURIER = (
  study('<p class="state">Courier app maps: a whole shift on the map, from clock-in to the door</p>' +
        body(ps('The other half of delivery is the courier, who sees the same map from the street. Couriers had to stay inside the Sweed app, because the route, the manifest and the payment must stay in the system. I designed the app from clock-in to the signature at the door.',
                'The map of the next stop is the main screen. Every state the dispatcher sees, late, stopped, returning or roving, the courier sees too.')) +
        '<div style="margin-top:calc(48*var(--u))">' + nums([("30+", "Retail chains on the platform", ""), ("~800", "Stores (estimate)", ""), ("+15%", "Delivery orders in 2025", "")], "three") + '</div>', "Case study") +
  chapter("The route is the screen", _phones([("v:map", "Order map: the courier moves along the route to the customer", "Next stop"), ("v:late", "A tap on the red alert opens the late order: customer, notes, Call and Chat", "7 minutes late"),
                                              ("v:stopped", "Order map under a yellow Trip stopped bar with Resume trip", "Trip stopped"), ("v:return", "The courier moves along the route back to the store under a green Trip completion bar", "Back to the store")]) +
      _txt('The map of the next order is the main screen: only the route is in color, and Navigate and Info are the only buttons. The state of the trip sits on top: red when the courier runs late, yellow when the trip is stopped, green on the way back to the store. When an order is late, the customer, the notes and the chat are one tap away.',
           'A courier never has to read the map to know how the trip is going. The screen says where to go next and whether anything is wrong, and the dispatcher sees the same state at the same moment.')) +
  chapter("Roving in a zone", _phones([("v:rove", "Roving: the courier drives through the Downtown zone while the timer runs", "Roving in Downtown"), ("v:rove-new", "A new order nearby: the route appears, the courier taps Accept", "A new order nearby"),
                                       ("v:trips-rove", "Trip list with Rove Downtown and Return to depot as stops", "Roving as a stop")], 3) +
      _txt('Besides planned trips there is roving: the courier is on duty in a zone with product in the car. The zone is drawn on the map with a timer of how long is left, and new orders arrive one by one with Skip and Accept. Roving also sits in the trip list as a stop of its own, so the courier and the dispatcher read it the same way.')) +
  chapter("When a trip goes off plan", _phones([("v:emerg", "A tap on Emergency turns the screen red: mechanical issue and a running timer", "Emergency"), ("stoptrip", "Trip stopped: 8 orders, 38 miles, Resume trip", "Trip on pause"),
                                  ("v:fail", "Nine reasons an order can fail, Customer not home is picked", "Why an order failed"), ("v:hold", "Hold to fail: a ring fills while the button is held", "Hold to confirm")]) +
      _txt('A car breaks down, a courier takes lunch, nobody opens the door. Each of these is a state of its own, one tap from the trip, with a reason and a timer, and the dispatcher gets it as an alert or a new color on the map without a call.',
           'If an order fails, the courier picks one of nine reasons, from a wrong address to a failed ID check, and holds the button to confirm, so a fail is never a slip of the thumb.')) +
  chapter("At the door", _phones([("v:sign", "Tip and the customer’s signature", "Tip and signature"), ("pay", "Checkout: total due, rounding for Reverse ATM, change due", "Payment and change"), ("done", "Trip done: 5 orders delivered, 23 miles, 56 minutes", "Trip done")], 3) +
      _txt('At the door the courier takes a photo, checks the ID and the medical card limits, then takes the signature and the payment: cash with change, AeroPay or Reverse ATM. When the last order is closed and the car is back, the trip gets its own summary: how many orders were delivered, how far and how long it took.')) +
  chapter("Before the trip", _phones([("trip", "Trip summary: 6 orders, 44 miles, 58 minutes, Add change and Start", "6 orders, 44 miles"), ("v:manifest", "The manifest is being processed, then approved", "Manifest approved"),
                                              ("trips", "Stops of the trip with their status, Emergency and Stop trip on top", "Stops in order"), ("unsold", "Unable to accept: return unsold inventory", "Unsold blocks a trip")]) +
      _txt('A shift starts with a PIN pad and a vehicle. Before a trip the courier scans every package against the manifest, and the trip can start only once the state system approves it. If approval takes too long, the screen says so and offers a manual check instead of an endless spinner. A courier with unsold product from the last trip cannot take a new one until it is back in the store.'))
)


def content(slug):
    _n[0] = 0; _pc[0] = 0
    if slug == "profi":
        return profi_content()
    if slug == "juro":
        return juro_content()
    if slug == "sweed":
        old = nums([("−15%", "Support load", "Redesign of core operational workflows"), ("+25%", "Engagement with new admin workflows", "")])
        s = content_old("sweed").replace('<p class="lbl gray cap">Not every subsection is shown, only the representative ones</p>', "")
        assert old in s
        SHORT = {
 "These are the core operational": ["These are the core operational modules of the portal that store managers and back-office teams use every day. Dashboard shows at a glance how the store and its campaigns are performing. Reports is where analysts build and save their own views, such as gross sales by day. Money controls cash: shifts, cash drawers and the gap between expected and actual amounts. Inventory covers purchases, counts and transfers between locations.",
   "When I joined, these areas were already live and growing fast across several product streams. I refined and extended the existing UX and kept the modules consistent as new features arrived. Much of it came down to data hierarchy and edge cases: a report builder with metrics, intervals, filters and grouping side by side, a Shifts list where every difference between expected and actual cash is visible at a glance, and Purchases and Transfers with statuses that are easy to scan.",
   "Rather than designing one-off pages, I worked at the system level, so each change fit a cohesive logic shared across the portal."],
 "The Customers module": ["The Customers module is the foundation of the portal’s buyer management and patient verification. Dispensary staff start from the customer queue and open a profile with tabs for Info, Documents, Forms, Purchase history and Logs, to validate identities, maintain medical records, connect caregivers to patients and run compliance checks before a sale.",
   "I extended and matured the existing UX: flows for validation, documents and medical eligibility, clearer states and edge cases, simpler navigation for high-frequency tasks. Because the module affects checkout and compliance risk, it needed clarity and robustness more than visual novelty.",
   "A large part of the work was shaping the system rules behind customer states: when eligibility changes, which validations block, how caregiver relationships cascade. I defined edge scenarios with product and engineering to prevent loopholes that could lead to regulatory violations or checkout failure."],
 "E-commerce in the portal": ["E-commerce runs the online storefront operation: Active orders as a board and as a table and order packing with barcode verification. Marketing sits right next to it with Events, Discounts, Segments and User Workflows: campaigns, promotions and loyalty mechanics. Together they are the growth layer of the platform.",
   "I refined the configuration flows, aligned assignment logic with store-level settings and improved tools for non-technical staff, and made marketing and e-commerce feel like one system. A big part of the work was reducing hidden states and clarifying cause and effect. Order packing, for example, shows which items are verified and which are missing before the final Verified or Not verified decision, so staff never have to guess whether an order is ready.",
   "A small UX ambiguity here can mean lost revenue or misaligned offers, so I unified the logic behind these controls and exposed key dependencies, making configuration predictable rather than accidental."],
 "Store Setup is the configuration": ["Store Setup is the configuration layer of the portal: Products, Prices, Attributes, Categories, Brands, Distributors, Locations, Employees, Hardware and more. It defines what the business looks like operationally before any sales happen.",
   "I evolved the UX for these foundational settings: navigation hierarchy, dependencies between settings, easier configuration without breaking store logic. A single wrong setting can change pricing, eligibility or fulfillment, so the UX had to reinforce safety and clarity. Category settings, for instance, decide which product fields are enabled (quality line, strain, scents, flavorings, potency), so they are grouped and labeled to be read before they are changed.",
   "Much of the work was modeling the logic behind settings: what is global vs store-level, how controls are grouped, what stays in advanced menus. I reduced cognitive load while keeping full configurability for power users through defaults and progressive disclosure."],
 "Settings is the infrastructure": ["Settings is the infrastructure layer of the portal: E-commerce rules such as auto-approving orders and how long pickup, curbside and drive-through orders are held, Integrations like SendGrid, the store Schedule and Store behavior around promos, prices and refunds, plus Notifications, Payment Methods, Company Profile and Billing. I supported its growing complexity while keeping a clean, predictable UX model.",
   "I untangled technical concepts into understandable controls, grouped scattered toggles and made sensitive changes traceable and safe to edit. I set clear boundaries between organization-level and store-level logic, rethinking how inheritance, overrides and defaults are shown, so changes have a predictable scope.",
   "Design changes here have long-term architectural consequences, so the work required systems thinking: configuration that is auditable, reversible when possible and resistant to misconfiguration. The goal was to make platform-wide decisions safer, not just easier to click through."],
        }
        def three(m):
            ps = re.findall(r"<p>(.*?)</p>", m.group(1), re.S)
            for k,v in SHORT.items():
                if ps and ps[0].startswith(k): return '<div class="body ">' + "".join("<p>%s</p>" % x for x in v) + "</div>"
            while len(ps) > 3:
                k = min(range(len(ps) - 1), key=lambda j: len(ps[j]) + len(ps[j + 1]))
                ps[k:k + 2] = [ps[k] + " " + ps[k + 1]]
            return '<div class="body ">' + "".join("<p>%s</p>" % x for x in ps) + "</div>"
        s = re.sub(r'<div class="body ">((?:<p>(?:(?!</?div).)*?</p>)+)</div>', three, s, flags=re.S)
        def vid(n, label):
            return ('<div class="vshot"><video src="v/sweed-%s.mp4" poster="v/sweed-%s.jpg" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="%s"></video></div>' % (n, n, label))
        for (a0, b0), n, lab in [((1, 7), "operations", "Walkthrough: Dashboard, Reports, Money and Inventory"), ((7, 13), "customers", "Walkthrough: Customers"),
                                  ((13, 19), "ecommerce", "Walkthrough: E-commerce and Marketing"), ((19, 25), "store-setup", "Walkthrough: Store Setup"), ((25, 31), "settings", "Walkthrough: Settings")]:
            g = shots("sweed", range(a0, b0)); assert g in s, n
            s = s.replace(g, vid(n, lab))
        chs = re.findall(r'  <section class="chap">.*?</section>\n', s, flags=re.S)
        assert len(chs) == 5 and "Dashboard / Reports" in chs[0], len(chs)
        start = s.index(chs[0]); end = s.index(chs[4]) + len(chs[4])
        new = [chs[2], chs[1], chs[3], chs[4], chs[0]]
        new = [re.sub(r'<p class="lbl gray">\d\d</p>', '<p class="lbl gray">%02d</p>' % (i + 1), c, count=1) for i, c in enumerate(new)]
        s = s[:start] + "".join(new) + s[end:]
        s = re.sub(r'  <section class="panel">\s*<p class="lbl gray">Results</p>.*?</section>\n', '', s, count=1, flags=re.S)
        # роль: акцент на A/B и Sweed AI
        a = "<p>I drove the redesign of core operational workflows"; assert a in s
        s = s.replace(a, "<p>I designed delivery end to end: the zone settings, the live dispatch map and the courier app, where most of the work was turning live locations into states people read at a glance.</p><p>I also led marketing automation: I designed A/B testing for Workflows, the campaign builder, and the Sweed AI tools inside it.</p>" + a, 1)
        # старый обзор платформы уходит в конец, перед ним новая история про A/B и AI
        st = s.index('  <section class="study">')
        hb = [("2023", 10), ("2024", 12), ("2025", 15)]
        growch = (HB_CSS + '<figure class="hb" aria-label="Delivery orders on the platform, growth year over year">' +
             "".join('<div class="hb-r" style="--w:%s%%;--d:%sms;--c:%s"><b>%s</b><span class="hb-t"><i></i><em class="v" data-v="%d">+%d%%</em></span></div>' % (round(v / 15 * 84, 1), k * 140, "#000", y, v, v) for k, (y, v) in enumerate(hb)) +
             '<figcaption class="lbl gray cap">Delivery orders on the platform, growth year over year</figcaption>'
             '<table class="vh"><caption>Delivery orders, growth year over year</caption><tr><th>Year</th><th>Growth</th></tr>' +
             "".join('<tr><td>%s</td><td>+%d%%</td></tr>' % (y, v) for y, v in hb) + '</table></figure>' + HB_JS)
        ab = AB_AI.replace('\n  </section>\n', '<div style="margin-top:calc(48*var(--u))">' + nums([("2.8x", "Order-placed rate", ""), ("+19%", "Open rate", ""), ("+12%", "Click-through rate", ""), ("+$27", "Revenue per user", "")], "four cs") + '</div>\n  </section>\n', 1)
        rest = s[st:].replace('<p class="lbl gray">Case study</p>', '<p class="lbl gray">Across the platform</p>', 1)
        rest = rest.replace('\n  </section>\n', '<div style="margin-top:calc(48*var(--u))">' + nums([("−15%", "Support load", ""), ("+25%", "Admin engagement", "")], "three") + '</div>\n  </section>\n', 1)
        PULLS.update({
          "Dashboards for campaigns and the store": "Every tile leads with the number, and one filter changes the whole page.",
          "Build any report": "Metrics, intervals, filters and grouping sit side by side, so a report reads left to right.",
          "Saved reports and mailing": "A saved report can arrive in the inbox on a schedule.",
          "One chart language": "Every chart in reports and dashboards follows the same rules.",
        })
        rep = (study('<p class="state">Reports and dashboards for the people who run a store</p>' +
                     body(ps("Sweed sells its analytics as two products: custom dashboards that show how a store and its campaigns are doing at a glance, and advanced reports on sales, inventory, customers and staff, some of which arrive on a schedule. Both live in the admin portal, next to the daily work of a store.",
                             "I designed the dashboard and the custom side of reporting: the Advanced report builder, two periods on one chart and saved reports with mailing. They share one set of controls and one chart language, so a manager who has learned one screen can read the rest. Both were part of the redesign of the portal’s core operational workflows, and the numbers below are for that redesign.")) +
                     '<div style="margin-top:calc(48*var(--u))">' + nums([("−15%", "Support load", ""), ("+25%", "Admin engagement", "")], "three cs") + '</div>', "Case study") +
          chapter("One chart language", _vid("sweed-charts", "Walkthrough: eight chart types from reports and dashboards draw one after another: line, stacked area, columns, pie, stacked columns, ring, funnel and heatmap") +
              _cap("Eight chart types on one store’s month") +
              _txt("Reports and dashboards share one set of charts: a line for trends with the previous period dotted, stacked areas and columns for parts of a whole over time, columns for comparisons, a pie and a ring for shares, a funnel for the storefront and a heatmap for the busiest hours. They use the same grid, axis labels and legend, a 2 px gap between parts and one colour order, so a manager does not have to learn each new chart.",
                   "The videos run on an invented store and its November. The numbers are not real, but they come from one model, so these charts, the dashboards and the reports below agree: the Black Friday campaign in the dashboard is the spike on the 27th in the report.")) +
          chapter("Dashboards for campaigns and the store", _vid("sweed-dashboard", "Walkthrough: the campaign dashboard loads, the fast filter switches it to email, a bar shows its numbers on hover and the contacts table is sorted by clicks") +
              _cap("The campaign dashboard: fast filter, hover, sorting") +
              _txt("The campaign dashboard holds the rates a campaign is judged by: delivery, bounce, opt-out and spam, then sent against delivered by day, open rates, click-through and the top links and contacts. A fast filter at the top narrows the whole page to one channel without leaving it. Hovering a day shows the numbers behind its bar, and the tables sort by any column.",
                   "The e-commerce dashboard uses the same tiles for the storefront: website visits, banner and carousel engagement, product page views, a five-step conversion funnel and cart abandonment.")) +
          chapter("Build any report", _vid("sweed-reports", "Walkthrough: a saved report gets a second period as a dotted line, a second metric with its own colour and tab, and switches to a bar chart") +
              _cap("Advanced: a second period, a second metric, another chart type") +
              _txt("Advanced starts from a report type, such as Sales, and four columns: Metrics, Intervals, Filters and Grouping. Add an interval and the previous period appears as a dotted line behind the current one. Add a metric and it gets its own tab, colour and scale. The same data switches between four chart types, including line, bar and pie.",
                   "When someone edits a saved report, the page flags it with a “Saved report changed” notice next to the report name.")) +
          chapter("Saved reports and mailing", _txt("Any report can be saved and reopened from Saved Reports, which has two tabs: Data with the chart, and Settings. Settings holds the name and description, and a schedule: recipients, file format, repeat, time, a starting date and the days of the month, down to the last days, with an optional date to stop repeating.",
                  "A monthly sales report can reach the people who need it without anyone downloading it by hand, and every saved report uses the same builder, so changing what it shows takes one edit.")))
        s = s[:st] + MAPS.replace("%%GROWCH%%", growch) + COURIER + more_at(rep + ab)
        parts = s.split('  <section class="study">')
        for pi in range(1, len(parts)):
            n = [0]
            def ren(m, n=n):
                n[0] += 1; return '<p class="lbl gray">%02d</p>' % n[0]
            parts[pi] = re.sub(r'(?<=<div class="ct">)<p class="lbl gray">\d\d</p>', ren, parts[pi])
        return '  <section class="study">'.join(parts)
    if slug == "microsoft-azure":
        return (
          company(body(ps("Microsoft Azure is one of the world’s largest cloud platforms, used across enterprises and engineering teams globally. At this scale, even internal tools must meet strict reliability, governance and security standards, because small UX decisions impact thousands of users and downstream workflows."))) +
          role(body(ps("I worked with the Azure team on designing an internal feedback processing system used by product and engineering teams to collect, normalize and act on user insights at scale.",
                       "My role covered discovery, UX architecture, interaction design and collaboration with engineering to ensure the system integrated cleanly into Azure’s internal workflows."))) +
          results(nums([("2.7x", "Feedback processing<mbr>speed", ""), ("+170%", "Requests analyzed<mbr>per day", ""), ("~200", "Feedback items<mbr>a day", "")], "three")) +
          study('<p class="state">Turning feedback from a passive inbox into an actionable product signal</p>' +
                body(ps("The goal was to turn fragmented input from multiple sources into structured, decision-ready data, helping teams prioritize improvements and close the loop with users more effectively.",
                        "The tool later became the foundation for Microsoft’s whole feedback center: the same model of feedback items, statuses and linked features is live today across the public Feedback Portal."))) +
          chapter("Designed inside Fluent", body(ps("At Microsoft, I worked with their Fluent design system. The feedback base is built on it and follows its standards and documentation, which meant designing inside an existing corporate system rather than inventing a new visual language.")) +
              ('<a class="lbl ul lk" href="https://developer.microsoft.com/en-us/fluentui" target="_blank" rel="noopener">Fluent design system%s</a>' % ICO_OUT) +
              '<div class="vshot"><img src="big/azure-04.jpg" alt="A feedback item built from Fluent components: details, status, comments and suggested features" style="display:block;width:100%;height:auto" loading="lazy" decoding="async"></div>'
              '<p class="lbl gray cap">A feedback item page, built from Fluent components</p>') +
          chapter("Less manual triage", body(ps("Most of the people working with feedback were engineers who sorted it by hand on top of their main work. Every item that arrived without a clear area, owner or status meant another round of questions before anyone could act on it.",
              "So the interface was built around fast triage: the fields that decide where an item goes are filled in up front, and the list shows at a glance what is new, what is waiting for an owner and what is already linked to a feature. Less time spent sorting means more time left for actually fixing things.")) +
              pvid("azure-triage", "Walkthrough: scanning the table, filtering by product area and switching to cards") + '<p class="lbl gray cap">Triage: the table, a product-area filter and the card view</p>') +
          chapter("One model, from a single request to a feature", body(ps("I translated complex requirements from multiple stakeholder groups into a unified model of how feedback moves through the system."),
              ul("Captured: input from different sources lands in one list with a shared structure",
                 "Routed: every item has a product area and a domain owner",
                 "Enriched: status, type, priority and days in process are visible at a glance",
                 "Resolved: feedback is linked to features, so teams can close the loop with users"),
              ps("A feedback item is more than a message. Its page keeps the context, the discussion and the features it relates to, and a new feature can be created straight from it.")) +
              pvid("azure-item", "Walkthrough: opening a feedback item, creating a feature from it and the print view") + '<p class="lbl gray cap">From a feedback item to a new feature, and the print view</p>'))
    if slug == "real-time-tech":
        PULLS.update({
          "A stream you can step into": "Watching is free, and the way in is always one tap away.",
          "Chat that works for the host": "For the host, every message is a chance to start a conversation.",
          "One on one, from both sides": "The same personal broadcast, as the viewer and as the host see it.",
          "Topping up coins": "Coins are a tap away from the profile, with the price in dollars always in view.",
          "Reasons to come back": "Closed broadcasts for a host’s own circle, and replays of the best moments.",
          "First months after launch": "Early numbers on a small audience, read for what they are.",
        })
        def cap(t): return '<p class="lbl gray cap">%s</p>' % esc(t)
        def pv(n, label, op="100%"):   # ролик на всю ширину; на мобилке кадр сужается до телефона
            return pvid(n, label).replace('<div class="vshot">', '<div class="vshot wkv" style="--op:%s">' % op, 1)
        WK_CSS = ('<style>.wkw{margin:0 var(--m) 0 calc(var(--m) + 310*var(--u))}.wkw .vshot{margin-top:calc(56*var(--u))}.wkv video{background:#1b1a19}'
                  '@media (max-width:700px){.wkw{margin:0 var(--m)}.wkv video{aspect-ratio:1000/1196;object-fit:cover;object-position:var(--op) 50%}}</style>')
        def wide(v, c): return '<div class="wkw">%s%s</div>' % (v, cap(c))
        return (
          company(body(ps("Real Time Technologies was developing a live-streaming platform Webka that combined Twitch-style interactivity with the structured format of MasterClass, built for teaching and professional sessions rather than entertainment. The product launched on desktop and mobile."))) +
          role(body(ps("I designed Webka end to end: the stream, the chat, viewers on camera, personal broadcasts, the wallet, profiles and the map, in the iOS and Android apps and on the web. My role covered both product definition and UX: translating live workflows into an interaction model, designing controls that work in real time, and keeping engagement low-friction for viewers and hosts.",
                       "I ran research with streamers and early adopters, and managed the design direction for the wider product team: aligning interaction patterns across desktop and mobile, mentoring designers, and working with engineering on performance in live conditions."))) +
          results(nums([("34/12/8%", "Retention,<mbr>day 1 / 7 / 30", ""), ("34 min", "Average time<mbr>in a stream", ""),
                        ("3.5", "Chat messages<mbr>per viewer", ""), ("2.6%", "Viewers who<mbr>bought coins", "")], "four")) +
          WK_CSS + study('<p class="state">From watching a stream to paying for a one-on-one session</p>' +
                body(ps("Webka made money along one path. A viewer comes to a free group broadcast, talks in the chat or joins on camera, and the most engaged move into a personal broadcast with the host, paid by the minute in coins. Every screen on that path had one job: make the next step obvious without pushing.",
                        "About 80% of the usage was in the iOS and Android apps, so the case follows the app. I rebuilt the screens in English from my Principle prototypes and Figma files, with stock footage in place of real hosts. The numbers are from the first months after launch."))) +
          chapter("One on one, from both sides", body(ps("A personal broadcast is a one-on-one session with the host, paid by the minute. The viewer sees the price before inviting, then a waiting state that can be cancelled.",
              "The host gets the request as a card over their own stream and accepts it in one tap. Then both sides see the timer; the viewer sees the balance, the host sees what they earn. On average 1.1 viewers per stream moved into a personal broadcast, for about 21 minutes and around $10 per session."))) + wide(pv("webka-personal", "Walkthrough: the viewer invites the host to a personal broadcast, the host accepts", "95%"), "Viewer on the left, host on the right") +
          chapter("A stream you can step into", body(ps("A group broadcast opens with the host in full screen and the chat over the video. The people button opens the participants and the offer of a personal broadcast. Viewers can take a free spot and turn on their own camera, so the room feels alive before anyone pays.",
              "In the first months 5.1% of viewers connected their camera. Tiles can be moved around, so the host stays visible."))) + wide(pv("webka-stream", "Walkthrough: a group broadcast, the participants, a viewer joining on camera"), "Group broadcast: participants, the personal broadcast offer, a viewer on camera") +
          chapter("Chat that works for the host", body(ps("Chat was the main way viewers took part: 3.5 messages per viewer. A highlighted message stands out at the bottom of the stream.",
              "Tapping a viewer opens everything the host can do with them: a personal message, an invite to a free personal broadcast, the profile, removing from the chat, blocking. The reply is written right over the stream, so the host never leaves the broadcast."))) + wide(pv("webka-chat", "Walkthrough: a highlighted message, the actions on that viewer, a personal reply"), "A highlighted message, actions on the viewer, a personal reply") +
          chapter("Topping up coins", body(ps("The balance sits on the profile, and Get coins is the main button there. Top-up offers two packs with dollar prices and a custom amount, where the dollar total updates as you type, so nobody has to convert coins in their head.",
              "In the first months 2.6% of viewers bought coins."))) + wide(pv("webka-coins", "Walkthrough: from the profile to topping up coins with a pack or a custom amount"), "Profile, packs, a custom amount, the balance after paying") +
          chapter("Reasons to come back", body(ps("Hosts could run closed broadcasts for their own circle, with free invitations. Broadcasts could be saved, watched again and shared, with the host’s favourites marked.",
              "Retention was 34% on day 1, 12% on day 7 and 8% on day 30. Adjust’s cross-app averages are 26%, 13% and 7%: the first day held well above average, day 7 came in a little below it and day 30 slightly above.")) +
              AB_CSS + tick_bars([("Day 1 retention", 34, "34%", 26, "26%"), ("Day 7 retention", 12, "12%", 13, "13%"), ("Day 30 retention", 8, "8%", 7, "7%")], ("Webka", "Cross-app average (Adjust)"), 40)) +
          chapter("First months after launch", body(ps("Webka launched with 44 hosts and around 300 viewers, and I followed it live for its first couple of months. People stayed: 34 minutes in an average stream, and on average more than one paid personal broadcast came out of every stream.",
              "These are early numbers on a small audience. What they showed was the shape of the business: a free room that keeps people talking, and a paid one-on-one that a small share of viewers is happy to pay for."))))
    if slug == "it-test":
        def sdv(n, label):
            return ('<div class="vshot"><video src="v/streamdesk-%s.mp4" poster="v/streamdesk-%s.jpg" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="%s"></video></div>' % (n, n, label))
        return (
          company(body(ps("IT Test is a mobile and software development studio. I joined as the sole UX/UI designer and later built and led the internal design team. Two products from that time are below: StreamDesk, a peer-to-peer crypto exchange, and Freezio, a 3D training app for figure skaters."))) +
          role(body(ps("My role covered the full product cycle: user research, translating domain-specific workflows into interface logic, prototyping interaction models, creating UI, and supporting engineering during implementation. On StreamDesk, I designed the web and mobile web versions.",
              "Over time, I formalized design practices inside the company, mentored new designers, and aligned multiple products around a consistent UX approach."))) +
          study('<p class="state">Buying crypto from a stranger without having to trust them</p>' +
                body(ps("StreamDesk is a peer-to-peer exchange where people trade crypto for fiat money directly with each other. It is part of the Streamity ecosystem. Smart contracts on Ethereum and NEO hold the seller’s crypto until the buyer’s payment arrives, so neither side has to rely on the other’s good faith.",
                        "Previous teams had left the product in poor shape, and the studio had four months to relaunch it. I designed the web and mobile web versions end to end: the market of offers, the deal flow, the referral program, notifications and the account with payment details.",
                        "The screens here are rebuilt for this portfolio in an updated StreamDesk visual style. The flows and the logic follow the product I designed. Each video starts on a phone and unfolds into the desktop layout."))) +
          chapter("Picking an offer", body(ps("The market is a list of offers from real people, so the card has to answer two questions at once: is the price good, and can I trust this seller.",
              "Each offer shows the price and limits in fiat, the payment methods, the number of deals and the completion rate, and whether the seller is online right now. Filters by coin, payment method and amount leave only the offers that fit the deal.")) +
              '<div class="vshot"><img src="big/streamdesk-01.jpg" alt="Market of offers with filters, and one offer card in detail" style="display:block;width:100%;height:auto"></div>') +
          chapter("A deal on a smart contract, step by step", body(ps("The whole product rests on one mechanism, and people had to understand it before trusting it with money: the seller’s crypto goes into a smart contract, the buyer pays the seller directly, and the contract releases the crypto once the payment is confirmed.",
              "A P2P deal is mostly waiting: for the seller to lock the crypto, for the payment, for the release. Every wait is a moment when people get nervous and write to support.",
              "So the deal screen answers the main question first: what is happening right now and what comes next. A progress bar shows the stage and the state of the contract, the next action is the only button on the screen, and a timer shows how long the buyer has to pay. Payment details can be copied in one tap.")) +
              sdv("deal", "Walkthrough: picking an offer, creating an order, paying, getting the crypto, on mobile and then on desktop")) +
          chapter("Referral program", body(ps("StreamDesk rewarded users for bringing friends to the platform, with payouts in STM, the platform’s token, once a month.",
              "The screen answers three questions: how much I earned this month and from what, when the next payout comes, and who I invited. The invite link sits right under the numbers. On desktop, the same page adds the history of monthly payouts.")) +
              sdv("referral", "Animation: referral earnings and the invite link on mobile, then the payout history on desktop")) +
          chapter("Notifications that keep the deal moving", body(ps("Deals move while the user is away. Every change that needs attention lands in a notification: crypto locked in the smart contract, a new reply to an order, a completed or cancelled deal, a referral reward.",
              "Each notification says what happened and what to do next, so the user can act without opening the app first.")) +
              sdv("notes", "Animation: deal and referral notifications on the lock screen, then in the desktop notification panel")) +
          chapter("Payment details and identity check", body(ps("Payment details keep crypto addresses and payment methods in one place, so nobody has to enter them for every deal.",
              "Some methods, like bank cards, need an identity check. Instead of hiding them, the list shows what is locked and why, and the check unlocks them along with higher limits.")) +
              sdv("pay", "Animation: the identity check unlocks bank cards on mobile, then the payment details page on desktop")) +
          '  <section class="projsep"><p class="lbl gray">Another project at IT Test</p><h2>Freezio</h2><p class="lbl gray">Figure skating · 3D · iOS and Android</p></section>\n' +
          study('<p class="state">Making a jump readable on a phone screen</p>' +
                body(ps("Freezio shows figure skating elements as animated 3D models. You can rotate a model around its axes, zoom in and look at a jump from any angle. Freezio.Move adds video analysis on top: slow motion, side-by-side comparison of runs, measuring tools and markup over the frame.",
                        "I designed the interfaces for working with the 3D scene and the video: controls that stay out of the way of the model, gestures that feel natural on a small screen, and a balance between the detail a coach needs and what a beginner can take in. The app shipped on iOS and Android.")) +
                ('<a class="lbl ul lk" href="https://apps.apple.com/us/app/freezio-figure-skating-3d-app/id1465212617" target="_blank" rel="noopener">Freezio on the App Store%s</a>' % ICO_OUT) +
                '<div class="vshot fz"><video src="v/freezio.mp4" poster="v/freezio.jpg" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="Freezio: 3D models of figure skating elements" style="aspect-ratio:852/532"></video></div>', "Case study") +
          marquee("freezio", range(1, 6), "min(32vh,calc(210*var(--u)))", "27vh"))
    if slug == "inter-rao":
        return (
          company(body(ps("Inter RAO is one of the largest state-linked energy holdings in Eastern Europe and the CIS, operating across generation, trading and energy distribution. The company manages a wide network of subsidiaries, which makes internal coordination highly regulated and legally sensitive."))) +
          role(body(ps("My official title was Interface Designer, but in practice I was responsible for the full product design cycle: from research and prototyping to UI and implementation support.",
              "I designed a mobile document management system that allowed employees to review, approve and sign internal documents remotely."))) +
          study('<p class="state">Signing documents without being tied to a desk</p>' +
                body(ps("Before this project, approvals were tied to desktop access. Managers who traveled between branches held up the whole chain until they were back at their computer.",
                        "The app brought the queue of documents, their full text and the approve and sign actions into one simple flow on a phone. The documents were legally sensitive, so every step had to make clear what exactly is being signed and what status the document is in.",
                        "The product is still in use inside the company today, with only minor updates."))) +
          marquee("interrao", range(1, 11), "min(48vh,calc(315*var(--u)))", "40vh"))
    raise KeyError(slug)

# ------------------------------------------------------------------ Профи: AI-подбор репетиторов
PERSONAS = [
 {"name": "Oksana", "seg": "Parent, 42", "img": "syn-oksana", "vid": "syn-oksana", "ctx": "Looking for a maths tutor for her son Roman before the final exams",
  "bio": "Kindergarten teacher in St Petersburg. Her son Roman, 17, is preparing for the final exams, and she is the one choosing a tutor for him.",
  "traits": [["Trusts", "A real teacher, a friend’s advice"], ["Puts off", "Template offers, over 5,000 ₽"], ["Decides", "Her son has the last word"]],
  "modes": {
   "interview": [
    ("How do you usually look for a tutor?",
     "Honestly? The dream is a friend handing me one: here, take this one. We went through three or four tutors before we found ours, my son kept saying he was falling asleep. So now I want to see everyone at once, not just the ones who replied. The last word is his."),
    ("What do you think of the offers tutors send you?",
     "I barely read them. It’s dead information, he didn’t write it himself. Feels like you’re chatting with a bot."),
    ("Did you read the offers at all?", "I didn’t pay any attention to the offers at all.", "i"),
    ("What matters most in a tutor?", "The main thing is that the child’s eyes light up.", "i"),
    ("What would make choosing easier?", "It would be nicest of all if someone just brought it to me on a plate.", "i"),
    ("Do you trust reviews?", "One review? Maybe a friend wrote it.", "i"),
    ("Is it hard to switch tutors?", "I’m not afraid to change them.", "i"),
    ("How many tutors do you want to see?", "I want to look through all 16,000 of them, right now.", "i"),
    ("Does a tutor’s age matter?", "Age isn’t an indicator at all. Some young ones, their eyes are on fire.", "i"),
    ("What should a good tutor protect?", "That the child doesn’t lose the love of learning.", "i"),
    ("What gets in your way on Profi?", "The “download the app” banners, the long request form, no favourites. And why do I need his prices for ten subjects? I only want maths."),
   ],
   "prototype": [
    ("Here’s a new screen: three tutors on top, each with “Why they fit you”. What do you do first?",
     "Photos, then education, then reviews, then price. If the price says 5,000 I’m gone, you can find one for 2,500. And where do I save the two I like? I want to show them to my son, right now I take screenshots."),
   ],
   "hypothesis": [
    ("Idea: AI picks three tutors and explains why each fits. Would you write to one?",
     "If it says something real, education, reviews, how they are with kids, then yes. If it says “a perfect fit for you”, I scroll past."),
   ]}},
 {"name": "Roman", "seg": "Student, 17", "img": "syn-roman", "vid": "syn-roman", "ctx": "Preparing for computer science and physics exams on his own, on his phone",
  "bio": "Final year, physics and maths class. Stuck at 76 in computer science three mocks in a row, needs 90+ for a free university place.",
  "traits": [["Trusts", "Exam scores, a 4.9 rating"], ["Puts off", "Auto-replies, vague reviews"], ["Decides", "Alone, parents only pay"]],
  "modes": {
   "interview": [
    ("How do you choose between tutors?",
     "Systematically. Reviews and rating first, then who they are and their education, then price, then experience, photo last. About five profiles in fifteen minutes."),
    ("Why don’t you open the offers?",
     "Eight people wrote within a minute. Obviously an auto-reply."),
    ("What does a 4.9 rating tell you?", "If he has a 4.9, he has character.", "i"),
    ("What do you think of young tutors?", "A young tutor is a pig in a poke, fifty-fifty.", "i"),
    ("What proof do you want to see?", "I need this: came with 65, three months later passed with 89.", "i"),
    ("What would your ideal lessons be like?", "I’d make every single lesson unique.", "i"),
    ("Would you notice if lessons don’t work?", "Naturally, I can tell on my own that something needs to change.", "i"),
    ("Does experience matter to you?", "Whoever got a hundred in maths last year doesn’t need experience. The main thing is he solved the unsolvable.", "i"),
    ("How would you pick between two tutors?", "I’d send one exam paper, we’d solve it together, and whoever I liked more, that’s who I’d pick.", "i"),
    ("What do you think of the request form?", "It’s a quiz. A normal search with filters would be easier."),
   ],
   "prototype": [
    ("Here’s the same screen on mobile. What do you look at?",
     "Rating and number of reviews. A 5.0 means he adapts to everyone, a 4.9 means he has character. Then I want a trial lesson. Writing the first message is a big step, I’d rather close the tab and ask my classmates."),
   ],
   "hypothesis": [
    ("Idea: AI picks three tutors and explains why each fits. Would you write to one?",
     "“Explains clearly” tells me nothing. “Came with 65, passed with 89” is a reason to write."),
   ]}},
]

SR_CSS = """<style>
/* research diagrams, light */
.pipe{list-style:none;margin:calc(36*var(--u)) 0 0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);background:var(--panel);border-radius:0;overflow:hidden;font-family:var(--grot)}
.pipe li{padding:max(12px,calc(12*var(--u))) max(12px,calc(13*var(--u))) max(14px,calc(14*var(--u)));display:flex;flex-direction:column;gap:.4em;position:relative}
.pipe li+li{border-left:1px solid var(--line)}
.pipe em{font-style:normal;font-family:var(--mono);font-weight:500;font-size:max(10px,calc(7.4*var(--u)));text-transform:uppercase;letter-spacing:.06em;color:var(--gray);display:flex;align-items:center;gap:5px}
.pipe b{font-weight:700;font-size:max(14px,calc(10.6*var(--u)));letter-spacing:-.01em}
.pipe span{font-size:max(12.5px,calc(8.8*var(--u)));line-height:1.4;color:var(--soft)}
.pipe li.ai{background:#fff3d6}.pipe li.ai em{color:#b06d00}
.pipe li.ai em svg{width:11px;height:11px;fill:#e09a13}
.pipe+.pcap{margin-top:calc(10*var(--u))}
.hyp{margin-top:calc(40*var(--u));display:grid;grid-template-columns:1fr 1fr;gap:calc(6*var(--u))}
.hyp>div{background:var(--panel);padding:max(18px,calc(20*var(--u))) max(18px,calc(22*var(--u)))}
.hyp .q,.hyp .dc{grid-column:1/-1}
.hyp .q p.h{font-family:var(--grot);font-weight:700;font-size:max(18px,calc(14*var(--u)));line-height:1.25;margin-top:.4em;max-width:30em}
.hyp blockquote{margin:.7em 0 0;font-family:var(--serif);font-size:max(20px,calc(15.5*var(--u)));line-height:1.25}
.hyp .dc{background:#fff4dc}
.hyp .dc p:not(.lbl){font-size:max(15.5px,calc(11.2*var(--u)));line-height:1.5;margin-top:.5em;max-width:40em}
/* synthetic respondents console */
.syn{--k0:#111216;--k1:#17181d;--k2:#202228;--kl:rgba(255,255,255,.08);--kt:#ecebe6;--kg:#8d8f99;--ac:#f5b641;
 margin-top:calc(36*var(--u));background:var(--k0);color:var(--kt);border-radius:0;overflow:hidden;font-family:var(--grot);font-size:max(15px,calc(10.6*var(--u)));line-height:1.5}
.syn[data-p="1"]{--ac:#8fb3ff}
.syn .tb{display:flex;align-items:center;gap:14px;padding:14px 20px;border-bottom:1px solid var(--kl)}
.syn .tb b{font-weight:600}.syn .tb svg.wm{height:max(20px,calc(15*var(--u)));width:auto;display:block;flex:none}
.syn .tb small{margin-left:auto;font-size:.95em;font-weight:700;letter-spacing:.1em;line-height:1;color:#c4b0ff;background:rgba(150,110,255,.22);padding:.6em .95em;border-radius:8px}
.syn .md{display:flex;gap:2px;margin-left:auto;white-space:nowrap;background:var(--k1);border-radius:10px;padding:3px}
.syn .md button{padding:.4em .85em;border-radius:7px;color:var(--kg);font-size:.9em}
.syn .md button:hover{color:var(--kt)}
.syn .md button.on{background:var(--k2);color:var(--kt)}
.syn{display:flex;flex-direction:column;height:min(86vh,calc(540*var(--u)))}
.syn .bd{display:grid;grid-template-columns:max(300px,calc(240*var(--u))) minmax(0,1fr);flex:1;min-height:0}
.syn .pp{display:flex;flex-direction:column;gap:10px;padding:14px;border-right:1px solid var(--kl);min-height:0}
.syn .pv{position:relative;flex:1;min-height:0;border-radius:14px;overflow:hidden;background:#000}
.syn .pv img,.syn .pv video{position:absolute;inset:0;width:100%%;height:100%%;object-fit:cover;object-position:50%% 24%%;opacity:0;transition:opacity .6s}
.syn .pv .on{opacity:1}
.syn .pv img.on{animation:kb 14s ease-in-out infinite alternate}
@keyframes kb{from{transform:scale(1.02) translateY(0)}to{transform:scale(1.07) translateY(-1.2%%)}}
.syn .pnm{position:absolute;left:0;right:0;bottom:0;padding:80px 18px 18px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.86));pointer-events:none}
.syn .pnm .nl{display:flex;align-items:baseline;gap:8px}
.syn .pnm b{font-weight:600;font-size:1.18em;letter-spacing:-.01em}
.syn .pnm span{color:#c9cbd2;font-size:.84em}
.syn .pnm em{display:block;font-style:normal;color:#d3d5db;font-size:.82em;line-height:1.45;margin-top:5px;text-wrap:pretty}
.syn .pnm i{display:inline-block;width:7px;height:7px;border-radius:50%%;background:#3ccf75;margin-right:6px;vertical-align:.08em;box-shadow:0 0 0 3px rgba(60,207,117,.18)}
.syn .pnm .gl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:14px 0 0;padding:11px 14px;border-radius:12px;background:rgba(255,255,255,.12);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);font-size:.78em;line-height:1.35}.syn .pnm .gl dt{color:rgba(255,255,255,.6)}.syn .pnm .gl dd{margin:0;color:#fff}
.syn .sw{display:flex;gap:6px;flex:none}
.syn .sw button{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:10px;padding:8px 12px 8px 8px;border-radius:14px;text-align:left;color:var(--kg);font-size:.9em;font-weight:500;border:1px solid var(--kl)}
.syn .sw button:hover{color:var(--kt)}
.syn .sw button.on{background:var(--k2);color:var(--kt);border-color:transparent}
.syn .sw img{width:40px;height:40px;border-radius:50%%;flex:none;object-fit:cover}
.syn .sw button.on img{box-shadow:0 0 0 2px var(--ac)}
.syn .sw span{display:flex;flex-direction:column;line-height:1.25;min-width:0;white-space:nowrap}.syn .sw b{font-weight:500}.syn .sw small{color:var(--kg);font-size:.86em}
.syn .cv{display:flex;flex-direction:column;min-width:0;min-height:0}
.syn .log{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:12px;padding:18px 20px 12px;min-height:0;overflow:auto}
.syn .log{gap:14px}
.syn .t{max-width:min(36em,82%)}
.syn .t small{display:block;font-size:.8em;font-weight:600;color:var(--kg);margin:0 0 5px 4px}
.syn .t p{padding:.65em .95em;line-height:1.5;font-size:.92em}
.syn .t.q{align-self:flex-end}
.syn .t.q small{display:none}
.syn .t.q p{background:#e9e8e3;color:#14161b;border-radius:16px 16px 4px 16px}
.syn .t.a{align-self:flex-start}
.syn .t.a small{color:var(--ac)}
.syn .t.a p{background:var(--k2);color:var(--kt);border-radius:16px 16px 16px 4px}
.syn .t.a p.dots{padding:.9em 1.1em}
.syn .t.in{animation:si .45s cubic-bezier(.16,1,.3,1) both}
@keyframes si{from{opacity:0;transform:translateY(6px)}}
.syn .dots{display:inline-flex;gap:5px;padding:.5em 0}.syn .dots i{width:6px;height:6px;border-radius:50%%;background:var(--ac);animation:sd 1s infinite}.syn .dots i:nth-child(2){animation-delay:.15s}.syn .dots i:nth-child(3){animation-delay:.3s}
@keyframes sd{0%%,100%%{opacity:.25}50%%{opacity:1}}
.syn .sg{display:flex;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:8px;padding:8px 20px 12px}
.syn .sg::-webkit-scrollbar{display:none}
.syn .sg button{flex:none;white-space:nowrap}
.syn .sg{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 48px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 48px),transparent)}
.syn .sg:empty{display:none}
.syn .sg button{text-align:left;border:1px solid var(--kl);border-radius:8px;padding:.42em .8em;color:#b4b6c0;line-height:1.3;font-size:.86em}
.syn .sg button:hover{color:var(--kt)}
.syn .sg button:hover{border-color:var(--ac)}
.syn .sg button[disabled]{display:none}
.syn .sg button:nth-child(n+6){display:none}
.syn .phd{padding:16px 20px;border-bottom:1px solid var(--kl)}
.syn .phd .hn{display:block}
.syn .phd .hn b{font-weight:600}
.syn .phd .hn span{color:var(--kg)}
.syn .phd p{margin-top:6px;color:var(--kg);max-width:48em;font-size:max(13px,.86em);line-height:1.45}
.syn .ask{display:flex;gap:8px;margin:0 20px 20px;padding:8px 8px 8px 20px;border-radius:12px;background:#22242b}
.syn .ask:focus-within{background:#272a31}
.syn .ask input{flex:1;min-width:0;background:none;border:0;outline:none;color:var(--kt);font:inherit;font-size:max(15px,.95em)}
.syn .ask input::placeholder{color:#8d8f99}
.syn .ask button{padding:.5em 1em;border-radius:8px;background:rgba(255,255,255,.1);color:var(--kt);font-weight:600;font-size:.88em}
.syn .ask button:hover{background:rgba(255,255,255,.16)}
.syn .t small .src{font-style:normal;font-weight:500;color:var(--kg);margin-left:.7em;padding:.1em .45em;border:1px solid var(--kl);border-radius:5px;font-size:.92em}
.syn .t.nt small{color:var(--kg)}.syn .t.nt p{color:var(--kg);font-size:.92em;background:transparent;border:1px dashed var(--kl)}
.syn button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.syn .dots i,.syn .t.in{animation:none}}
@media (max-width:1100px){.syn .bd{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.syn .pp{border-right:0;border-bottom:1px solid var(--kl);padding:12px 16px}.syn .pv{display:none}.syn .sw{max-width:520px}.syn{height:min(86vh,620px)}}
@media (max-width:700px){
 .pipe{grid-template-columns:1fr}
 .syn .tb{flex-wrap:wrap;padding:14px 16px}.syn .md{margin-left:0;width:100%%}.syn .md button{flex:1;padding:.5em .2em;font-size:.84em}
 .syn{height:min(86svh,760px)}.syn .sg button{font-size:14px;padding:8px 12px}.syn .ask input{font-size:16px}
 .syn .bd{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
 .syn .pp{border-right:0;border-bottom:1px solid var(--kl);padding:12px 16px}
 .syn .pv{display:none}.syn .pnm .gl{display:none}
 .syn .sw button{font-size:15px;border-radius:14px;padding:6px 12px 6px 6px;gap:10px;text-align:left}.syn .sw img{width:44px;height:52px;border-radius:10px}.syn .sw button.on img{box-shadow:none}.syn .sw button.on{box-shadow:inset 0 0 0 1px var(--ac)}
 .syn .sw span{display:flex;flex-direction:column;line-height:1.25}.syn .sw small{display:block;color:var(--kg);font-size:13px}
 .syn .log{padding:16px 16px;max-height:none;min-height:0}.syn .phd{padding:14px 16px}.syn .sg{padding:8px 16px 12px}.syn .ask{margin:0 16px 16px}
 .syn .log{min-height:0}.syn .sg{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:14px}.syn .sg::-webkit-scrollbar{display:none}.syn .sg button{flex:none;white-space:nowrap}
}
/* stages */
.chb{margin-top:calc(56*var(--u))}
.ch{margin-top:calc(36*var(--u))}
.cb{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:minmax(calc(260*var(--u)),1fr) auto auto;column-gap:calc(14*var(--u));max-width:calc(560*var(--u))}
.cb>div{grid-row:span 3;display:grid;grid-template-rows:subgrid}
.cb .bw{display:flex;flex-direction:column;justify-content:flex-end}
.cb>div{position:relative;outline:none}
.cb i{display:block;width:calc(40*var(--u));min-width:28px;background:#b9b7b0;border-radius:4px 4px 0 0;transition:opacity .2s}
.cb .fin i{background:var(--ink)}
.cb .v{font-family:var(--mono);font-weight:500;font-size:var(--lbl);line-height:1;letter-spacing:.04em;font-variant-numeric:tabular-nums;margin-bottom:.7em}
.cb i{height:var(--h)}
.ch.anim .cb i{height:0;transition:height 1.4s cubic-bezier(.16,1,.3,1),opacity .2s}
.ch.anim.go .cb i{height:var(--h)}
.ch.anim .cb>div:nth-child(2) i{transition-delay:.14s}.ch.anim .cb>div:nth-child(3) i{transition-delay:.28s}.ch.anim .cb>div:nth-child(4) i{transition-delay:.42s}
.cb .lr .v{font-family:var(--mono);font-weight:500;font-size:var(--lbs);text-transform:uppercase;letter-spacing:.04em;color:var(--gray)}
.cb b{border-top:1px solid var(--line);padding-top:.6em;font-family:var(--grot);font-weight:700;font-size:max(15px,calc(11*var(--u)))}
.cb .n{font-size:max(13px,calc(9.4*var(--u)));line-height:1.35;color:var(--soft)}
.cb .tt{position:absolute;left:0;bottom:100%%;margin-bottom:8px;width:max-content;max-width:16em;background:var(--ink);color:#fff;font-size:13px;line-height:1.35;padding:.5em .7em;border-radius:6px;opacity:0;pointer-events:none;transition:opacity .15s;z-index:2}
.cb>div:hover .tt,.cb>div:focus-visible .tt{opacity:1}
.cb>div:nth-child(n+3) .tt{left:auto;right:0}
.tap{display:none;margin-top:10px}
.cb .vw{position:relative;display:block}.cb .vw .v{display:block}
.cb>div:focus-visible i{outline:2px solid var(--ink);outline-offset:2px}
.cb:hover>div:not(:hover) i{opacity:.35}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.pair{display:grid;grid-template-columns:368fr 1366fr;gap:calc(14*var(--u));align-items:end;margin-top:calc(40*var(--u))}
.quad{display:grid;grid-template-columns:repeat(4,1fr);}.quad.q2,.quad.q1{grid-template-columns:repeat(4,1fr)}.quad{gap:calc(14*var(--u));margin-top:calc(40*var(--u))}.quad img{display:block;width:100%%;height:auto;border-radius:5%%/2.3%%}
.pair video{display:block;width:100%%;height:auto;object-fit:cover;align-self:stretch}.pair video.m{aspect-ratio:480/1060;border-radius:5%%/2.3%%}.pair video.d{aspect-ratio:2000/1196}.pair img{display:block;width:100%%;height:auto;border-radius:0}.pair img.m{border-radius:5%%/2.3%%}
.track{list-style:none;margin:calc(84*var(--u)) var(--m) 0;padding:0 0 0 calc(310*var(--u));display:grid;grid-template-columns:repeat(5,1fr);gap:calc(12*var(--u))}
.track li{border-top:2px solid var(--ink);padding-top:max(12px,calc(12*var(--u)));display:flex;flex-direction:column;gap:.35em}
.track li.dim{border-top-color:var(--line)}
.track b{font-family:var(--grot);font-weight:700;font-size:max(16px,calc(12*var(--u)));letter-spacing:-.01em}
.track span{font-size:max(14px,calc(9.8*var(--u)));line-height:1.4;color:var(--soft)}
.track em{font-style:normal;font-family:var(--serif);font-size:max(30px,calc(30*var(--u)));line-height:1;margin-top:.2em}
.kv{display:grid;grid-template-columns:max(110px,calc(100*var(--u))) 1fr;gap:.9em max(16px,calc(20*var(--u)));margin-top:max(22px,calc(26*var(--u)))}
.kv dt{font-family:var(--mono);font-weight:500;font-size:var(--lbl);text-transform:uppercase;letter-spacing:.04em;color:var(--gray);padding-top:.25em}
.kv dd{margin:0;font-size:max(15.5px,calc(11*var(--u)));line-height:1.5}
.kv dd.ai{border-left:2px solid #f5a524;padding-left:.8em}
@media (max-width:700px){.quad{grid-template-columns:1fr 1fr;gap:8px}.pair{grid-template-columns:1366fr 368fr;gap:8px}.pair img.m,.pair video.m{order:2}.pair+.tap{display:block}.cb{column-gap:10px;max-width:none;grid-template-rows:minmax(190px,1fr) auto auto}.cb i{width:100%%;min-width:0}.ch .n{font-size:12px}.track{padding:0;grid-template-columns:1fr 1fr;row-gap:24px;margin-top:56px}.kv{grid-template-columns:1fr;gap:.2em}.kv dd{margin-bottom:.8em}}
</style>""".replace("%%", "%")

SR_JS = """<script>(function(){var P=__P__,COL=['#f5b641','#8fb3ff'],M=[['interview','Interview'],['prototype','Prototype test'],['hypothesis','Hypothesis check']],
r=document.getElementById('syn'),pp=r.querySelector('.pp'),cv=r.querySelector('.cv'),cur=0,mode='hypothesis',RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function turn(k,who,txt,anim,src){var d=el('div','t '+k+(anim?' in':''));var sm=el('small',null,who);if(src){sm.appendChild(el('em','src','From the interview'))}d.appendChild(sm);d.appendChild(el('p',null,txt));return d}
function show(){var p=P[cur];r.dataset.p=cur;
[].forEach.call(sw.querySelectorAll('button'),function(b,k){b.classList.toggle('on',k==cur);b.setAttribute('aria-pressed',k==cur)});[].forEach.call(pv.querySelectorAll('img,video'),function(m){var o=m===P[cur]._m;m.classList.toggle('on',o);if(m.tagName=='VIDEO'){if(o&&!RM)m.play().catch(function(){});else m.pause()}});pn.innerHTML='';var nl=el('div','nl');var nb=el('b');nb.appendChild(el('i'));nb.appendChild(document.createTextNode(p.name));nl.appendChild(nb);nl.appendChild(el('span',null,p.seg));pn.appendChild(nl);pn.appendChild(el('em',null,p.bio));
cv.innerHTML='';var log=el('div','log');log.setAttribute('aria-live','polite');cv.appendChild(log);var sg=el('div','sg');cv.appendChild(sg);
var fm=el('form','ask');var inp=el('input');inp.type='text';inp.placeholder='Ask '+p.name+' a question';inp.setAttribute('aria-label','Ask '+p.name+' a question');var sb=el('button',null,'Send');sb.type='submit';fm.appendChild(inp);fm.appendChild(sb);cv.appendChild(fm);
function reply(q,a,note,src){log.innerHTML='';log.appendChild(turn('q','You',q,1));var d=turn('a'+(note?' nt':''),note?'Demo':p.name,'',1,src);d.lastChild.className='dots';d.lastChild.innerHTML='<i></i><i></i><i></i>';log.appendChild(d);log.scrollTop=log.scrollHeight;
 setTimeout(function(){d.lastChild.className='';d.lastChild.textContent=a;log.scrollTop=log.scrollHeight},RM?0:1100)}
fm.onsubmit=function(ev){ev.preventDefault();var q=inp.value.trim();if(!q)return;inp.value='';
 var SW=' about would could their there which think these those where what when your with from have that this then like just them they does into very much more some only also than make want need'.split(' '),W=function(t){return (t.toLowerCase().match(/[a-z]{4,}/g)||[]).filter(function(x){return SW.indexOf(x)<0})},qw=W(q),best=null,bs=0;
 Object.keys(p.modes).forEach(function(m){p.modes[m].forEach(function(qa){var w=W(qa[0]+' '+qa[1]),sc=0;qw.forEach(function(x){if(w.indexOf(x)>-1)sc++});if(sc>bs){bs=sc;best=qa}})});
 if(best&&bs>0){[].forEach.call(sg.querySelectorAll('button'),function(x){if(x.textContent===best[0])x.remove()});reply(q,best[1],0,best[2])}else reply(q,'This page answers from a fixed set of interview-based replies. The live tool on Claude answers any question. Try asking about tutors, offers, reviews or price.',1)};
[].concat(p.modes.hypothesis,p.modes.interview,p.modes.prototype).forEach(function(qa,n){
 if(n==0){log.appendChild(turn('q','You',qa[0]));log.appendChild(turn('a',p.name,qa[1],0,qa[2]));return}
 var b=el('button',null,qa[0]);b.type='button';b.onclick=function(){b.remove();reply(qa[0],qa[1],0,qa[2])};sg.appendChild(b)});}
var pv=el('div','pv'),pn=el('div','pnm'),sw=el('div','sw');pp.appendChild(sw);pp.appendChild(pv);
P.forEach(function(p,i){var im=el('img');im.src='img/'+p.img+'.jpg';im.alt='Portrait of '+p.name+', synthetic respondent';im.decoding='async';pv.appendChild(im);p._m=im;
 if(p.vid){var v=el('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='metadata';v.poster='img/'+p.img+'.jpg';v.src='v/'+p.vid+'.mp4';v.setAttribute('aria-hidden','true');pv.appendChild(v);p._m=v}
 var b=el('button');b.type='button';var a=el('img');a.src='img/'+p.img+'-av.jpg';a.alt='';b.appendChild(a);var tx=el('span');tx.appendChild(el('b',null,p.name));tx.appendChild(el('small',null,p.seg));b.appendChild(tx);b.onclick=function(){cur=i;show()};sw.appendChild(b)});
pv.appendChild(pn);
show()})();</script>"""

HB_CSS = ('<style>.hb{margin-top:calc(40*var(--u))}.hb-r{display:block;margin-top:calc(26*var(--u))}.hb-r:first-of-type{margin-top:0}'
  '.hb-r b{display:block;font-family:var(--grot);font-weight:500;font-size:max(15px,calc(12*var(--u)));margin-bottom:8px}'
  '.hb-t{position:relative;display:block;height:20px;border-left:1px solid rgba(0,0,0,.28)}'
  '.hb-t i{display:block;height:100%;width:var(--w);background:#000;border-radius:0 4px 4px 0;transform-origin:left center;transition:transform 1.1s cubic-bezier(.16,1,.3,1) var(--d,0ms)}'
  '.hb.anim .hb-t i{transform:scaleX(0)}.hb.go .hb-t i{transform:none}'
  '.hb .v{position:absolute;left:calc(var(--w) + 12px);top:50%;translate:0 -50%;font-family:var(--mono);font-weight:500;font-size:max(15px,calc(12*var(--u)));font-variant-numeric:tabular-nums;font-style:normal}'
  '.hb .vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}</style>')
HB_JS = """<script>(function(){var f=document.querySelector('figure.hb');if(!f)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
f.classList.add('anim');var vs=[].slice.call(f.querySelectorAll('.v'));vs.forEach(function(e){e.textContent='+0%'});
function run(){f.classList.add('go');vs.forEach(function(e,i){var to=parseFloat(e.dataset.v),t0=null,D=1100,del=i*140;
 function step(ts){if(t0===null)t0=ts;var p=Math.min(1,Math.max(0,(ts-t0-del)/D)),k=1-Math.pow(1-p,3);e.textContent='+'+Math.round(to*k)+'%';if(p<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)})}
var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();run()}},{threshold:.35});io.observe(f)})();</script>"""
CH_JS = """<script>(function(){var f=document.querySelector('figure.ch');if(!f)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
f.classList.add('anim');var vs=[].slice.call(f.querySelectorAll('.v'));
vs.forEach(function(e){e.textContent='+0%'});
function run(){f.classList.add('go');vs.forEach(function(e,i){var to=parseFloat(e.dataset.v),dec=to%1?1:0,t0=null,D=1400,del=i*140;
 function step(ts){if(t0===null)t0=ts;var p=Math.min(1,Math.max(0,(ts-t0-del)/D)),k=1-Math.pow(1-p,3);e.textContent='+'+(to*k).toFixed(dec)+'%';if(p<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)})}
var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();run()}},{threshold:.35});io.observe(f)})();</script>"""

def pvid(n, label):
    return ('<div class="vshot"><video src="v/%s.mp4?v=2" poster="v/%s.jpg?v=2" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="%s"></video></div>' % (n, n, label))

def pair(n, alt):
    return ('<figure class="pair"><img class="m" src="big/profi-s%dm.jpg" alt="Iteration %d on mobile web" loading="lazy" decoding="async">'
            '<img src="big/profi-s%dd.jpg" alt="Iteration %d on desktop: %s" loading="lazy" decoding="async"></figure>'
            '<p class="lbl gray cap tap">Tap a screen to enlarge</p>') % (n, n, n, n, esc(alt))

def pair_vid(n, alt):
    v = lambda f, c, d: '<video class="%s" src="v/%s.mp4?v=2" poster="v/%s.jpg?v=2" muted loop playsinline preload="metadata" disablepictureinpicture aria-label="On %s: %s"></video>' % (c, f, f, d, esc(alt))
    return '<figure class="pair">' + v(n + "-m", "m", "mobile web") + v(n, "d", "desktop") + '</figure>'

def quad(alts):
    return ('<figure class="quad">' + "".join('<img src="big/profi-w%d.jpg" alt="%s" loading="lazy" decoding="async">' % (i, esc(a)) for i, a in enumerate(alts)) + '</figure>'
            '<p class="lbl gray cap">Order wizard on mobile web: first step, budget, loader, top three</p>')

def kv(*rows):
    return '<dl class="kv">%s</dl>' % "".join('<dt>%s</dt><dd%s>%s</dd>' % (esc(k), ' class="ai"' if k == "AI" else "", esc(v)) for k, v in rows)

PULLS.update({
  "How we listened": "In-depth interviews became two people the whole team could talk to any day.",
  "Synthetic respondents": "Weak hypotheses died in a chat window, not in a two-week A/B test.",
  "One hypothesis, two voices": "",
  "The order wizard: criteria before the pick": "Every answer visibly narrows the field, and the price step sells experience, not a number.",
  "Joining Premium": "Premium explains itself in the specialist’s words, and renewal is on with the way out in plain sight.",
  "Entry points and onboarding": "Premium shows up where specialists already count money, and explains itself in their words.",
  "Checkout: specialty, term, renewal": "Renewal is on by default, and “cancel any time” sits right under the switch.",
  "Living with a subscription": "Six states, each with one message and one action at the top of the screen.",
  "Cancelling and price changes": "Cancelling lists what changes and from when. No pleading, no maze.",
  "Renewal and churn": "Most specialists kept the price lock on, and churn stayed in the healthy range.",
  "Best match": "Clients welcomed a shortlist. The next question was whether it could be personal.",
  "Praised for": "Reviews turned into reasons, and the client got a way to ask for others.",
  "An LLM explains the pick": "The model was fine. What we built around it was not.",
  "Same model, better frame": "The AI became a highlight on top of the full list, not a filter that hid it.",
  "Where AI ended up": "",
})

PULLS.update({
  "Variant A: the original list": "Every offer in arrival order. No ranking, no reasons",
  "Iteration I: a shortlist of three above the offers": "A block of three best-reviewed offers on top of the list",
  "Iteration II: reasons from reviews and a form to ask for others": "“Praised for” tags from reviews and a form to find other pros",
  "Iteration III: an LLM picks the three and explains why": "An LLM picks three and writes “Why they fit you”",
  "Iteration IV: the same LLM, grounded in the client’s criteria and reviews": "Explanations built from the client’s criteria and a sourced review fact",
  "Outcome": "Same model, better frame: +18% became +23.5%",
})

def profi_content():
    syn = ('<div class="syn" id="syn">'
           '<div class="bd"><div class="pp"></div><div class="cv"></div></div></div>'
           '<p class="lbl gray cap">Try it: type a question. Replies marked “From the interview” are real quotes, translated; the rest paraphrase the personas’ prompts. The real tool runs live on Claude.</p>'
           + SR_JS.replace("__P__", json.dumps(PERSONAS, ensure_ascii=False)))
    pipe = ('<ol class="pipe" aria-label="How a synthetic respondent is built">'
            '<li><em>Research</em><b>Interviews</b><span>In-depth interviews</span></li>'
            '<li class="ai"><em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.2 6.3 6.3 2.2-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-2.2z"/></svg>AI persona</em><b>Persona prompt</b><span>Quotes, habits and deal-breakers turned into a system prompt</span></li>'
            '<li class="ai"><em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.2 6.3 6.3 2.2-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-2.2z"/></svg>AI session</em><b>Session mode</b><span>Interview, prototype test or hypothesis check</span></li>'
            '<li class="ai"><em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5l2.2 6.3 6.3 2.2-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-2.2z"/></svg>LLM</em><b>Claude</b><span>Answers in the persona’s voice and pushes back</span></li>'
            '<li><em>Team</em><b>Decision</b><span>Cut, change or send to A/B</span></li></ol>'
            '<p class="lbl gray cap pcap">Built with AI end to end: three of five steps run on Claude</p>')
    hyp = ('<div class="hyp"><div class="q"><p class="lbl gray">Hypothesis check</p><p class="h">An AI note on why each tutor fits will make clients write first</p></div>'
           '<div><p class="lbl gray">Oksana, parent</p><blockquote>“If the note says something real, education, reviews, how they are with kids, then yes. If it says ‘a perfect fit for you’, I scroll past.”</blockquote></div>'
           '<div><p class="lbl gray">Roman, student</p><blockquote>“‘Explains clearly’ tells me nothing. ‘Came with 65, passed with 89’ is a reason to write. And show where it’s from.”</blockquote></div>'
           '<div class="dc"><p class="lbl">What it changed</p><p>Generic praise reads as AI filler. Ground every explanation in the client’s own criteria and one concrete fact from reviews, with its source.</p></div></div>'
           '<p class="lbl gray cap">A check of the kind we ran between releases. Quotes paraphrase the personas’ prompts</p>')
    bars = [("I", "Shortlist of three", 21, "+21%"), ("II", "Review highlights", 13, "+13%"), ("III", "LLM picks and explains", 18, "+18%"), ("IV", "Same LLM, grounded", 23.5, "+23.5%")]
    chart = ('<figure class="ch" aria-label="Client-to-contact conversion lift by iteration"><div class="cb">' +
             "".join('<div class="c%s" tabindex="0"><span class="bw"><span class="vw"><span class="v" data-v="%s">%s</span><span class="tt">Iteration %s: %s. %s</span></span><i style="--h:calc(%s * var(--u))"></i></span><b>%s</b><span class="n">%s</span></div>'
                     % (" fin" if k == "IV" else "", v, t, k, esc(n), "Client-to-contact conversion " + t + " against variant A", round(v / 25 * 230, 1) if v else 6, k, esc(n)) for k, n, v, t in bars) +
             '</div><figcaption class="lbl gray cap">Conversion lift of each iteration vs the original</figcaption>'
             '<table class="vh"><caption>Conversion lift by iteration</caption><tr><th>Iteration</th><th>Lift</th></tr>' +
             "".join('<tr><td>%s</td><td>%s</td></tr>' % (k, t) for k, n, v, t in bars) + '</table></figure>' + CH_JS)
    return (
      company(body(ps("Profi is a large service marketplace: tutors, repair, beauty, home services. A client describes a task, specialists reply with offers, and the client picks who to work with.",
                      "Tutoring is one of its biggest verticals. That’s where I worked, in the growth team."))) +
      role(body(ps("Senior Product Designer in the tutoring vertical. I owned two areas end to end, together with a product manager, analysts and engineers: Premium, the subscription for specialists, in the app and on web, and the AI matching experience on web, mobile web, and iOS.",
                   "The work went from interviews and usability tests to A/B tests on the internal experiment platform, and prototypes I built in code with Claude and Claude Code."))) +
      results(nums([("~2.8M", "Monthly users<br>(estimate)", ""), ("~1M", "Orders<br>a month", ""),
                    ("~$58M", "Revenue<br>in 2026", ""), ("17→22%", "Client retention,<br>Jan to Dec 2026", "")], "four"), "Scale") +
      study('<p class="state">Teaching an LLM to pick a tutor, and earning the client’s trust in that pick</p>' +
            body(ps("A client posts a request and gets a stream of offers, often more than they can read. Many read a few and never write to anyone. In tutoring the client is often a parent choosing for a child, and the child has a say too. The gap between interest in a specialist and the first message was the biggest drop in the funnel.",
                    "The idea was to let the product do the first round of choosing: show the best few offers for this task, say why each one fits, and let the client ask for others in plain words. It took four stages to get there. Before the first one, we went and listened.")) +
            '<div style="margin-top:calc(48*var(--u))">' + nums([("+23.5%", "Client-to-contact<br>conversion", ""), ("4", "Iterations, each<br>A/B tested", ""), ("5+", "A/B tests<br>in 6 months", "")], "three cs") + '</div>', "Case study 1") +
      SR_CSS +
      chapter("Synthetic respondents", body(ps("Before the first iteration we ran in-depth interviews with parents and students who had looked for a tutor on Profi, and turned two of them into synthetic respondents: AI personas on Claude, each with a system prompt built from interview quotes, habits and contradictions.",
                 "There were always more hypotheses than A/B slots. The personas let us cut weak ideas in a chat window before they took a test, in three modes: interview, prototype test and hypothesis check. I later packaged the approach as a reusable Claude skill.")) + pipe + syn) +
      chapter("The order wizard: criteria before the pick", body(ps("A good pick needs the client’s criteria, and most people don’t write them down in a request. So the order turned into a short quiz: who is studying, the grade, the tutor’s age and gender, how many lessons, when to start, the budget, and anything else the tutor should know. One question per screen, a progress bar on top.",
                 "Two details carried the quiz. The All pros counter in the tab drops with every answer, from 1,256 to 678, so each step shows its effect. And the budget step names what each price buys, from tutors starting out to masters of their craft, so the client chooses a level of experience, not just a number. Then a short loader says what is happening, and the client lands on the top three with a way to change the criteria. These answers are what the LLM reads in iterations III and IV.")) + quad(["Wizard step one: who is studying, with the All pros counter at 1,256", "Budget step: each price range named by tutor experience, counter at 689", "Loader: showed your task to pros, collected offers, picking the best", "Top three for the task with a link to change search criteria"])) +
      chapter("Variant A: the original list", body(ps("A client posts a request and offers arrive one by one, in the order specialists replied. Nothing is ranked, nothing explains why one tutor fits better than another, and with a dozen offers people read a few and stop.",
                 "On desktop the offers sit in a column next to the open chat. On mobile web they fill the Offers tab as a long list. This is variant A: every iteration below ran as variant B in an A/B test against it.")) + pair(0, "the original list of offers")) +
      chapter("Iteration I: a shortlist of three above the offers", body(ps("When a request collects eight or more offers, the list opens with a block of three that have the best reviews on similar tasks. Below eight there is no block: a shortlist of three out of five is noise. The rest of the list stays as it was, and pinned chats stay pinned.",
                 "On desktop the block sits at the top of the offers column. On mobile web it takes the first screen under the Offers tab, so the client sees the three before scrolling. Client-to-contact conversion grew by 21%: clients want the product to do the first round of choosing.")) + pair(1, "a shortlist of three best-matched offers on top of the list")) +
      chapter("Iteration II: reasons from reviews and a form to ask for others", body(ps("The shortlist got a reason. Under each tutor we show what clients praise them for, taken from reviews, and the block got a name the client understands: best fit for your task. The rest of the offers fold under “More specialists”.",
                 "If none of the three fit, “Find other pros” opens a short form: wishes, price, tutor, where to study. On mobile web it is a bottom sheet over the list. Submitting starts a new search and moves the old offers down. Conversion grew by 13%: the reasons helped, but the fixed form only caught what we had thought to ask.")) + pair(2, "review highlights under each tutor and a form to find other pros")) +
      chapter("Iteration III: an LLM picks the three and explains why", body(ps("An LLM took over the pick. It reads the task the client wrote in the order wizard, ranks the offers against it and writes a short “Why they fit you” for each of the three. Picks appear one by one while it reads reviews, with no skeletons.",
                 "“Find other pros” turned into a prompt prefilled from the order: the client edits a sentence and the LLM picks again. On mobile web the prompt opens as a bottom sheet with the keyboard up, like writing a message. Conversion grew by 18%. Usability sessions showed why not more: explanations read as generic AI text, and the other offers felt hidden.")) + pair(3, "LLM explanations on each card and a prompt to re-pick")) +
      chapter("Iteration IV: the same LLM, grounded in the client’s criteria and reviews", body(ps("We kept the model and rebuilt the frame. Each explanation now starts from the client’s own criteria, budget, time, format, shown as tags, and ends with one fact from reviews with its source. Two picks of the same task can no longer sound the same.",
                 "The shortlist became a highlight on top of the full list, so nothing is hidden. Re-picking got hint chips next to the prefilled prompt, and the loader says what the AI is doing. On mobile web the tags fit inside the card without opening it. Conversion grew by 23.5%, the best result of the four.")) + pair(4, "explanations built from the client’s criteria and a sourced review fact")) +
      chapter("Outcome", body(ps("Four iterations, each tested against the same original. The LLM in iteration III and iteration IV was the same model; the difference between +18% and +23.5% is design: what the explanation is built from, what stays visible and how the client asks for another pick.",
                 "By the end AI did four jobs in the product: it reads the task, ranks the offers, explains each pick with the client’s criteria and a sourced fact, and turns the order into an editable prompt. And two jobs in the process: synthetic respondents on Claude to cut weak ideas before an A/B slot, and prototypes built in code with Claude and Claude Code.")) + pair_vid("profi-match", "the AI shortlist with explanations, opening a chat") + '<p class="lbl gray cap">The final design on mobile web and desktop: the client opens an explanation</p>' + '<div class="chb"><p class="pull">Four iterations, one original: how conversion moved</p><div class="body">' + ps("Each iteration ran against the same original list, so the bars compare like with like. The shortlist alone lifted conversion by 21%. Reasons from reviews and a fixed form gave less, 13%, and showed that people want to say what they need in their own words. The LLM pick brought it back to 18%. The same LLM, grounded in the client’s criteria and a sourced review fact, reached 23.5%.") + '</div></div>' + chart) +
      _reset() + premium_study()
    )

PULLS.update({
  "The old editor": "The old editor forced users to seek additional tools for contract-related tasks.",
  "Five groups of feedback": "Three of the five groups were about what the editor hid, not what it lacked.",
  "Two people, eight jobs": "",
  "What we set out to measure": "If people stay in the editor, imports go up and exports go down.",
  "The new editor": "Formatting people know from Word, and the page given back to the text.",
  "After the release": "",
})

# сравнение до и после: тот же график, что у Профи, но знак у числа берётся из данных
JURO_CH_JS = CH_JS.replace("e.textContent='+'+(to*k).toFixed(dec)+'%'", "e.textContent=(to<0?'\\u2212':'+')+Math.abs(to*k).toFixed(dec)+'%'")
assert JURO_CH_JS != CH_JS

# стили графика и списка kv живут в SR_CSS страницы Профи: подключаем их часть
JURO_CSS = "<style>" + SR_CSS[SR_CSS.index("/* stages */"):].replace("</style>", ".cb.j3{grid-template-columns:repeat(3,1fr);max-width:calc(440*var(--u))}.cb.j3 .bw{position:relative;border-bottom:1px solid var(--ink)}.cb.j3 i{background:var(--ink)}.cb.j3 b{border-top:0;margin-top:calc(19.2*var(--u) + 2.4em)}.cb.j3 .neg i{position:absolute;left:0;top:100%;border-radius:0 0 4px 4px}.cb.j3 .neg .vw{position:absolute;left:0;top:calc(100% + 19.2*var(--u) + .7em)}.cb.j3 .neg .v{margin:0}.cb.j3 .n{text-wrap:balance}@media (max-width:700px){.cb.j3{max-width:none}}</style>")


PULLS.update({
  "Paying meant a sales call": "Most of the product was free, and the only way to pay was to book a demo.",
  "Two kinds of users, one path to money": "Free users needed a reason and a button. Paid users needed a way out that didn't go through sales.",
  "A paywall where the need appears": "The upgrade shows up at the moment a team needs more, not on a pricing page they never open.",
  "Fourteen days of Lite, no card": "A trial only works if people feel what they are about to lose.",
  "When the trial ends": "Three exits, and none of them deletes what the team built.",
  "What changed": "",
})

def _reset():
    _n[0] = 0; return ""

def mon_content():
    def card(lbl, title, items):
        return ('<div class="qc"><p class="lbl gray">%s</p><p class="h3">%s</p>%s</div>'
                % (esc(lbl), esc(title), "".join('<p class="js"><b>%s</b> %s</p>' % (esc(a), esc(b)) for a, b in items)))
    jobs = ('<div class="cards">' +
            card("Group 1", "Free users", [("As a free user,", "I want to upgrade the plan myself to get more documents, more members and integrations."),
                                            ("As a free user,", "I want to pay myself, because my company’s rules don’t let me use a service for free."),
                                            ("As a free user,", "I want to upgrade myself after support showed me a demo of the paid plan and I got interested.")]) +
            card("Group 2", "Paid users", [("As a paid user,", "I want to upgrade the plan myself, because I need more features."),
                                            ("As a paid user,", "I want to downgrade or cancel myself when I don’t need the extra features right now.")]) +
            '</div>')
    mb = tick_bars([("Trial to paid", 23, "23%", 18.2, "18.2%"),
                    ("Teams at the document limit who upgraded", 13, "13%", None, ""),
                    ("New payments without a demo", 26, "26%", None, "")], ("Juro", "B2B SaaS benchmark"), 26)
    return (
      AB_CSS +
      study('<p class="state">Self-serve monetization: a pricing page, paywalls and a free trial instead of a sales call</p>' +
            body(ps("Juro had a generous Free plan and three paid plans, Lite, Team and Enterprise. To move to any of them, a team had to book a demo with sales. It took time, and most teams never did it: almost everything they needed was already free.",
                    "I designed the self-serve path end to end: the research, the flows, the pricing page, paywalls on the free limits and a 14-day free trial of Lite. It shipped in two stages.")) +
            '<div style="margin-top:calc(48*var(--u))">' + nums([("23%", "Trial to paid,<br>no card required", ""), ("26%", "New payments<br>without a demo", ""), ("13%", "Teams at the limit<br>who upgraded", "")], "three cs") + '</div>', "Case study 1") +
      chapter("Paying meant a sales call", body(ps("Before any screens I collected hypotheses from colleagues and turned them into questions. Why do teams stay on Free and never book a demo? Small companies had no budget for a sales process, others wanted to try the paid features before committing, and almost nobody hit a wall that made paying necessary.",
                 "So the task had two halves. Give teams a reason to pay at the moment they need more, and let them pay without talking to anyone."))) +
      chapter("Two kinds of users, one path to money", body(ps("Research gave two groups with different jobs. New free users come to paying through a limit: more documents, more members, an integration. Paid users need the opposite door as well: to upgrade further, or to downgrade and cancel without asking sales.",
                 "I mapped both groups’ flows and the questions people ask on the way to paying: what do I get, how do the plans differ, what can I pay with. Each step had to answer its question on the screen, and the payment step had to survive a declined card or a wrong CVC.")) + jobs +
          JURO_FLOW) +
      chapter("A paywall where the need appears", body(ps("The first stage launched the basics: a plans page in Settings, payment, a confirmation and the current plan, with subscription management and invoices handled by Stripe. The triggers sit on the Free limit of 10 documents.",
                 "At document eight a toast says how many are left and offers an upgrade. At ten, a modal explains what happened and leads to the plans. The upgrade takes three screens: plans, card details, done.")) +
          pvid("juro-limit", "Walkthrough: document limit, upgrade to Lite, payment and confirmation") + '<p class="lbl gray cap">From the document limit to a paid plan in three screens</p>') +
      chapter("Fourteen days of Lite, no card", body(ps("The second stage added a free trial. Under the Upgrade button on the plans page sits Try for free. A modal lists what the team gets for 14 days, and no card is needed to start.",
                 "From then on the trial is never out of sight: a banner on the plans page and above the contracts counts the days left, the organization popover shows the status, and Buy the plan is one click away. A team that buys during the trial keeps its free days: the paid plan starts when they end.")) +
          pvid("juro-trial", "Walkthrough: starting a free trial of the Lite plan") + '<p class="lbl gray cap">Starting the trial and the countdown in the product</p>') +
      chapter("When the trial ends", body(ps("When the 14 days are over, the next visit opens a modal with everything the team used during the trial and three ways forward: upgrade to Lite, choose another plan, or go back to Free.",
                 "Downgrading is not punished. The modal lists what stops working and says plainly that members and contracts created during the trial stay.")) +
          pvid("juro-trial-end", "Walkthrough: trial expired, choosing a plan and downgrading to Free") + '<p class="lbl gray cap">The end of the trial: choosing a plan and an honest downgrade</p>') +
      chapter("What changed", body(ps("Five months after launch, 13% of teams that hit the document limit moved to a paid plan, and 26% of new paid plans came without a demo.",
                 "The trial, with no card required, converted 23% of teams to paid. The B2B SaaS benchmark for trials without a card is 18.2%, according to First Page Sage.")) + mb)
    )

def juro_content():
    s = content_old("juro"); _n[0] = 0
    # цитаты и job stories берём из прежней версии, чтобы не дублировать тексты
    def cut(a, b):
        i = s.index(a); j = s.index(b, i); return s[i:j]
    quotes = s[s.index('<div class="qc"><p class="h3">Unfamiliar'):s.index('<div class="qc"><p class="h3">Instant')]
    quotes += cut('<div class="qc"><p class="h3">Instant', '</div>') + '</div>'
    s2 = s[s.index('<div class="qc"><p class="lbl gray">Persona 1'):]
    personas = s2[:s2.index('</div>') + 6]
    s3 = s2[len(personas):]
    personas += s3[:s3.index('</div>') + 6]
    personas = (personas.replace("Alex Green, Head Counsel, Alpha Inc. Legal", "Jane Doe, Head Counsel")
                        .replace("Sarah Smith, Sales Manager / HR Manager, Compass Industries", "John Doe, Sales Manager / HR Manager"))
    bars = [("Imports", "Documents imported into\u00a0the\u00a0editor", 29.5, "+29.5%", ""),
            ("Adoption", "Users of key features: templates, versions, PDF export", 19, "+19%", ""),
            ("Exports", "Contracts exported to\u00a0Word\u00a0or\u00a0PDF", -2.5, "−2.5%", "neg")]
    chart = ('<figure class="ch" aria-label="Editor metrics after the redesign"><div class="cb j3">' +
             "".join('<div class="%s" tabindex="0"><span class="bw"><span class="vw"><span class="v" data-v="%s">%s</span><span class="tt">%s: %s after the redesign</span></span><i style="--h:calc(%s * var(--u))%s"></i></span><b>%s</b><span class="n">%s</span></div>'
                     % (cls, v, t, esc(n), t, round(abs(v) / 30 * 230, 1), "", k, esc(n)) for k, n, v, t, cls in bars) +
             '</div>'
             '<table class="vh"><caption>Editor metrics after the redesign</caption><tr><th>Metric</th><th>Change</th></tr>' +
             "".join('<tr><td>%s</td><td>%s</td></tr>' % (n, t) for k, n, v, t, c in bars) + '</table></figure>' + JURO_CH_JS)
    return (
      company(body(ps("Juro is a London-based contract management platform with an AI layer. It was founded in 2016 by legal and tech people to make contract creation faster, and more than 6,000 companies use it. Main competitors: PandaDoc, DocuSign, Ironclad.",
                      "The core of the product is the contract editor. That’s where my main project was."))) +
      role(body(ps("I joined Juro as a Product Designer and grew to Senior and then Lead Product Designer. As a lead I owned two areas, together with product and engineering: self-serve monetization and the redesign of the contract editor. The product’s users are lawyers and contract managers, sales teams and VPs.",
                   "I led a design team and a UX researcher, hired designers, mentored and planned work across several design streams, and for a while stepped in for the Design Director. Earlier, as a Senior, I built Juro’s design system, which kept Figma and code consistent as the product grew."))) +
      results(nums([("3M", "Contracts powered<br>on the platform", ""), ("85+", "Countries<br>with customers", ""),
                    ("6,000+", "Companies<br>on Juro", "")], "three"), "Scale") +
      JURO_CSS + mon_content() + _reset() +
      study('<p class="state">Rebuilding the contract editor so contracts stop leaving Juro</p>' +
            body(ps("Juro is built around one path: draft a contract, agree on it, sign it, all in one place. The editor broke that path. It did less than Word and Google Docs, so people finished part of the work in other tools and exported contracts to get there.",
                    "The goal was an editor good enough that a contract could go from the first draft to the signature without leaving Juro. We started from what users told us.")) +
            '<div style="margin-top:calc(48*var(--u))">' + nums([("+29.5%", "Document imports,<br>new editor", ""), ("+19%", "Key feature<br>adoption", ""), ("−2.5%", "Exports to<br>Word and PDF", ""), ("+6.6%", "Documents from<br>templates", "")], "four cs") + '</div>', "Case study 2") +
      chapter("The old editor", body(ps("Basic formatting worked differently from Word. Comments, signatures and attachments were hidden in menus. A bulky header took space from the text, and the status and the parties of a contract were a few screens away.",
                 "Each of these pushed people out of the product for a part of the job. Drag the handle to compare the old editor with the new one.")) + compare("juro-13w", "juro-14w", "Old editor", "New editor")) +
      chapter("Five groups of feedback", body(ps("We sorted user feedback into five groups, and each one became a requirement for the new editor: familiar formatting, visible actions, a compact header, quick access to contract functions, and key contract data on open.",
                 "One quote from each group below.")) + '<div class="cards">' + quotes + '</div>') +
      chapter("Two people, eight jobs", body(ps("We paired JTBD with personas, which is an unusual combination: JTBD usually sets the persona aside and looks only at the job. Here every set of job stories belongs to a specific person, a head of legal or a sales and HR manager.",
                 "Personas kept the context of the role, job stories kept the design focused on the outcome. Two of the four stories for each are shown below. The names are placeholders, not real people.")) + '<div class="cards">' + personas + '</div>') +
      chapter("What we set out to measure", body(ps("Before the release we agreed on what success would look like, in numbers and in feedback.")) +
          kv(("Imports", "Share of users who import documents into the editor to edit or update existing contracts"),
             ("Exports", "Share of users who export contracts to Word or PDF to keep working elsewhere"),
             ("Adoption", "Share of users who actively use key features: templates, version control, PDF export"),
             ("Templates", "Share of documents created from prepared templates"),
             ("Feedback", "How customers rate collaboration in the editor and how well it fits their existing workflow"))) +
      chapter("The new editor", body(ps("The new editor grew directly out of the five feedback groups. Formatting works the way people know from Word, the header became compact and gives the page back to the text, and the actions people use on every contract, such as comments, signing, versions and export, moved out of nested menus onto the surface. Signatories, approvers and recipients sit in a panel next to the text.",
                 "I worked closely with engineers on editor behaviour and rendering constraints, so the design held up on real, long contracts and not only in mockups.")) + shots("juro", [3, 11], cap="The new editor: the document with its parties, and reviewing suggestions from the other side")) +
      chapter("After the release", body(ps("Over a month after the release, document imports into the editor grew by 29.5%. Exports to Word and PDF fell by 2.5%: fewer people left to finish a contract elsewhere. The number of users of key features grew by 19%, and the number of documents created from templates grew by 6.6%.",
                 "Customers said the editor made collaboration easier and fit into the way they already worked.")) + chart)
    )

def row(pref, idx, alts, cap):
    return ('<figure class="quad q%d">' % len(idx) + "".join('<img src="big/%s-%d.jpg" alt="%s" loading="lazy" decoding="async">' % (pref, i, esc(a)) for i, a in zip(idx, alts)) + '</figure>'
            '<p class="lbl gray cap">%s</p>' % esc(cap))

QUAD_CSS = ('<style>.quad{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(14*var(--u));margin-top:calc(40*var(--u))}'
            '.quad img{display:block;width:100%;height:auto}'
            '@media (max-width:700px){.quad{grid-template-columns:1fr 1fr;gap:8px}}</style>')

def premium_study():
    return (
      study('<p class="state">Premium for specialists: turning a one-off purchase into a subscription people keep on purpose</p>' +
            body(ps("On Profi specialists pay to reply to orders, and can buy Premium on top: more orders in the feed, boosted replies and a few protections for their profile. Premium used to be a pass for a fixed term. When it ran out, it simply stopped, and each renewal was a new decision.",
                    "The price of Premium moves with demand: it goes up in the busy season and down in the quiet one. So Premium 2.0 with auto-renewal had a real promise to make: turn it on, and today’s price stays yours. I designed it in the app and on web, tutors first, and the job was to make that promise clear at every step while keeping cancelling as easy as subscribing.")) +
            '<div style="margin-top:calc(48*var(--u))">' + nums([("94%", "Subscribers on<br>auto-renewal", ""), ("2.9%", "Churn<br>a month", ""), ("~$140", "Specialist LTV<br>(estimate)", "")], "three cs") + '</div>', "Case study 2") +
      chapter("Joining Premium", body(ps("Premium lives where specialists already look at money and work: the balance screen and the order feed. The card on the balance shows status in one line, and when the price drops it says so. The first open is a short onboarding in the specialist’s own terms: twice as many orders, a reply that goes first, a badge that survives one low rating.",
                 "Checkout starts from the specialty and the term, 1, 2 or 4 weeks, with the total next to the saved card. Auto-renewal is a switch on the confirmation sheet, on by default, with “Cancel any time” right under it, not in the terms. If someone turns it off and pays, the success screen offers it once more, framed as keeping the price.")) +
              pvid("prem-join", "Walkthrough: from the balance screen to a paid Premium with auto-renewal") + '<p class="lbl gray cap">From the balance screen to Premium in five steps</p>') +
      chapter("Living with a subscription", body(ps("The Premium screen holds everything in one place: status, specialties, term and price, payment method and the date of the next charge, written as a sentence. Auto-renewal is a switch on the same screen, and its caption says what it does: it keeps today’s price.",
                 "Most of the work was states. Active with and without renewal, renewal failed, no payment method, three days left, and a warning when Premium may stop being available because the profile rating or reply rate dropped below the bar. Each state got one message and one action, at the top of the screen.")) +
              pvid("prem-live", "Walkthrough: turning auto-renewal on and the subscription states") + '<p class="lbl gray cap">Turning renewal on, then the states that can follow</p>') +
      chapter("Cancelling and price changes", body(ps("Turning auto-renewal off takes one tap and one sheet. The sheet doesn’t plead, it lists what changes and from which date: the price may go up, priority access ends, replies can’t be boosted, notifications come later. After that Premium works to the end of the term, with a banner that offers the way back.",
                 "Price changes got their own messages. When the price drops, the entry point and the checkout say so. When it goes up, subscribers with renewal on keep their old price, and the sheet says that coming back after cancelling means the new one.")) +
              pvid("prem-cancel", "Walkthrough: a price rise, then turning auto-renewal off") + '<p class="lbl gray cap">Price rise, turning renewal off and the way back</p>') +
      chapter("Renewal and churn", body(ps("94% of subscribers keep auto-renewal on. Well-performing mobile subscription apps keep 80 to 92% of subscribers on auto-renewal (Adapty). Profi sits above the top of that range, with cancelling still one tap away.",
                 "Churn settled at 8.5% a quarter, about 2.9% a month. For small-business subscriptions 2.5 to 5% a month is considered good (Lenny’s Newsletter), and most specialists on Profi run a one-person business. On the chart the red marks show the edge of each range.")) +
              AB_CSS + tick_bars([("Subscribers on auto-renewal", 94, "94%", 92, "92%", 100), ("Monthly churn, lower is better", 2.9, "2.9%", 5, "5.0%", 6)], ("Profi Premium", "Edge of the industry range"), 100))
    )

CS_SHORT = [("Reports and dashboards", "Reports and dashboards"), ("Premium for specialists", "Premium for specialists"), ("Teaching an LLM", "AI tutor matching"),
            ("Self-serve monetization", "Self-serve monetization"), ("Rebuilding the contract editor", "Contract editor redesign"),
            ("A/B testing with Sweed AI", "A/B testing with Sweed AI"), ("Delivery on a map", "Maps and delivery"), ("Dispatch maps", "Dispatch maps"), ("Courier app maps", "Courier app maps"), ("Designing the Admin Portal", "Admin Portal"),
            ("Buying crypto", "StreamDesk, P2P crypto exchange"), ("Making a jump", "Freezio, figure skating app")]

def case_nav(s):
    """Two or more case studies on a page: number them and add a jump block right after Company and Role."""
    pat = re.compile(r'<section class="study">\s*<p class="lbl gray">([^<]*)</p>\s*<h2>(.*?)</h2>', re.S)
    ms = [m for m in pat.finditer(s) if m.group(1).strip() not in ("Launch", "More at Sweed")]
    if len(ms) < 2: return s
    cards = []
    for k, m in enumerate(ms, 1):
        lab = m.group(1).strip()
        if lab == "Case study": lab = "Case study %d" % k
        cards.append((k, lab, m.group(2)))
    out, last = [], 0
    for (k, lab, h), m in zip(cards, ms):
        out.append(s[last:m.start()])
        out.append('<section class="study" id="cs%d">\n    <p class="lbl gray">%s</p>\n    <h2>%s</h2>' % (k, lab, h))
        last = m.end()
    out.append(s[last:]); s = "".join(out)
    def short(h):
        t = re.sub(r"<[^>]+>", "", h)
        for k, v in CS_SHORT:
            if t.startswith(k): return v
        return t.split(":")[0]
    nav = ('  <nav class="csnav%s" aria-label="Case studies on this page">' % (" n3" if len(cards) == 3 else "") + "".join(
        '<a href="#cs%d"><span class="lbl gray">%s</span><span class="t">%s%s</span></a>'
        % (k, "Case study %d" % k, esc(short(h)), ARROW) for k, lab, h in cards) + '</nav>\n')
    i = s.index('<section class="cintro">'); j = s.index('</section>', i) + len('</section>\n')
    return s[:j] + nav + s[j:]

def case(i):
    c = CASES[i]; nx = CASES[(i + 1) % len(CASES)]; pv = CASES[(i - 1) % len(CASES)]
    links = []
    if c.get("link"): links.append('<a class="lbl ul" href="%s" target="_blank" rel="noopener">%s%s</a>' % (c["link"][1], c["link"][0], ICO_OUT))
    for n, u in c.get("stores", []): links.append('<a class="lbl ul" href="%s" target="_blank" rel="noopener">%s%s</a>' % (u, n, ICO_OUT))
    main = phead(esc(CRUMB[c["slug"]])) + f'''  <header class="chead">
    <div>
      <h1>{esc(c["title"])}</h1>
      {('<div class="links">%s</div>' % "".join(links)) if links else ""}
      <p class="lbl rp gray">{esc(c["role"])}<br>{esc(c["period"])}</p>
    </div>
    <article class="item"><div class="asset"><video src="{c["video"]}" poster="{c["video"][:-4]}.jpg" muted loop playsinline autoplay preload="auto"></video></div></article>
  </header>
''' + case_nav(content(c["slug"])) + f'''  <nav class="pn">
    <a class="pv" href="{pv["href"]}"><span class="lbl gray">Previous</span><span class="n">{ARROW}{esc(pv["title"])}</span></a>
    <a class="nx" href="{nx["href"]}"><span class="lbl gray">Next</span><span class="n">{esc(nx["title"])}{ARROW}</span></a>
  </nav>
'''
    return shell(c["slug"], "%s · Yuri Zavorotny" % c["title"], main, "<script>%s</script>\n<script>%s</script>\n" % (home_gl(), CASE_GL_HIDE), pre='<canvas id="gl" aria-hidden="true"></canvas>\n', body_cls="case")

os.makedirs(out, exist_ok=True)
def w(name, s):
    assert "—" not in re.sub(r"<script.*?</script>|<style.*?</style>", "", s, flags=re.S), name
    open(os.path.join(out, name), "w", encoding="utf-8").write(s)
w("index.html", home()); w("about.html", about()); w("contact.html", contact())
for i, c in enumerate(CASES): w(c["href"], case(i))
print("ok", out)
