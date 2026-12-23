# Исходники zvrtn.com

Папка с подчёркиванием: GitHub Pages (Jekyll) её не публикует.

## Сборка сайта

```
cd _src
python3 build.py .. index.html
```

Пишет готовые HTML-файлы прямо в корень репозитория (index, about, contact, case-*.html).
Ассеты (big/, img/, og/, v/, фавиконки) лежат в корне репо и генератором не трогаются.

- `build.py` — генератор: CSS, разметка, скрипты, тексты кейсов. CSS внутри %-форматируемой строки: литеральный % пишется как %%.
- `content_src.py` — исходная разметка и тексты, которые build.py дорабатывает.
- `home_gl.src.js` — WebGL-слой (видео на главной и в шапках кейсов, искажение при прокрутке).
- `scramble.src.js` — эффект перебора букв в подписях.

Проверка после сборки: `git diff --stat` должен показывать только то, что меняли.

## Картинки превью ссылок (og/)

`og.py` рендерит home.jpg и profi.jpg (запуск описан в начале файла). Поменял картинку: подними `?v=` в build.py, иначе мессенджеры покажут старую из кэша.

## Ролики-прототипы (proto/)

Кликабельный прототип из скриншотов: экраны, хотспоты с ховером, курсор, клик-рипл, рендер покадрово.

```
cd _src/proto
python3 -m http.server 8765 &          # плеер грузит конфиги и картинки отсюда
node render5.js az3                     # кадры в fr_az3/
ffmpeg -framerate 30 -i fr_az3/%05d.jpg -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
```

- `player3.html?cfg=<name>.json` — плеер. Конфиг: img (префикс файлов в img/), h (высота экрана), start, screens, hs (хотспоты: s экран, id, box [x0,y0,x1,y1,radius], to экран, hov картинка ховера, plain без серого ховера, sb для сайдбара), steps (["click"|"hover", id]), cur0 (стартовая позиция курсора), endHold.
- `render5.js` — актуальный рендер (Azure, az3.json). `render3.js` — им сняты ролики Sweed (sec1..sec5.json).
- `img/` — экраны в 2000 px: sweed-NN, azure-NN (azure-02c/02f/02h/01h — производные).
- `orig/` — исходные скриншоты Azure до правок. `fix_meta2.py`, `tbl.py`, `unchk.py` делают из них отредактированные экраны (тексты набираются шрифтом Selawik из fonts/, вспомогательные функции в `retitle.py`).
- Готовые ролики кладутся в корень репо в v/ (mp4 + jpg-постер из первого кадра).

## Sweed AI (A/B в Workflows)

`proto/sweedai_src/ab.html?s=0..3` — экран A/B-теста со Sweed AI в четырёх состояниях. Собран по библиотеке Workflows из flow.fig:
Montserrat 12/14/16/24, ноды 144 px с цветной шапкой и фокус-полосами, канвас #f3f3f3, правая панель настроек, бирюзовые подписи полей,
блок кнопок Cancel / Save снизу. Сайдбар и топлайн взяты из продового кадра sweed-18.
Вёрстка в 1440 px, снимается с масштабом 2000/1440: `python3 shot.py` из sweedai_src.
Ролик собирается в Remotion (proto/sweedai_remotion): `python3 sweedai_src/shot.py` пишет кадры состояний 0, e, f, g, 2, 1, 3
в sweedai_remotion/public, потом `npm i && npx remotion render src/index.ts SweedAI out/sweed-ai.mp4 --browser-executable=<chrome>`,
пережать ffmpeg (crf 23, faststart) в v/sweed-ai.mp4, постер из первого кадра. Таймлайн и координаты в src/SweedAI.tsx.
## Ролики Профи (remotion/)

Обложка кейса и ролики глав собраны в Remotion из React-компонентов интерфейса (src/ui).

```
cd _src/remotion && npm i
npx remotion render ProfiCover out/cover.mp4      # обложка, 1440×900, затем ужать до 1152×720 в v/profi.mp4
npx remotion render ProfiMatch out/match.mp4      # v/profi-match.mp4
npx remotion render ProfiRepick out/repick.mp4    # v/profi-repick.mp4
```

Для обложки нужны public/reel.mp4 и public/reel_last.jpg (фрагмент рекламного ролика с заменённым логотипом, в репо не кладём).

## Монетизация Juro (proto/juromon_src, proto/juromon_remotion)

Экраны Juro 2023 собраны в `juromon_src/app.html?s=<состояние>&l=base|ov|all`. `python3 shot.py ../juromon_remotion/public` снимает базовые экраны, слои оверлеев и hot.json с координатами кнопок.
Ролики: `cd juromon_remotion && npm i && npx remotion render src/index.ts Limit|Trial|TrialEnd out/X.mp4 --browser-executable=<chrome> --jpeg-quality=95`, затем ffmpeg crf 20 preset slow faststart в v/juro-limit|trial|trial-end.mp4 и постер из первого кадра. Таймлайны в src/Root.tsx.

Правила оформления кейсов: CASE_RULES.md.

## Sweed: дашборд и отчёты (proto/sweedrep_remotion)

Оба экрана собраны React-компонентами по макетам из Figma (раздел Reports и Dashboard), без скриншотов: графики, плитки и таблицы живые, поэтому анимируются при загрузке и смене данных.
`src/ui.tsx` — сайдбар, топбар, иконки, меню, курсор, камера; `src/Dash.tsx` — дашборд кампаний (фильтр Any → Email, подсказка над столбцом, сортировка контактов); `src/Rep.tsx` — Advanced (второй период пунктиром, вторая метрика, вкладка, столбцы).
Данные в `src/data.ts`: выдуманная, но связная модель. Дашборд: неделя 19–25 декабря 2026, отправки по дням и каналам (email, SMS, MMS, push) с типовыми ставками доставки, открытий, кликов и отписок; все плитки, столбцы, кольцо и проценты считаются из неё. Отчёт: вечерняя выручка и штуки за ноябрь 2026 и ноябрь 2025 с недельной сезонностью, днями зарплаты, Green Wednesday, Днём благодарения и Black Friday.
Вёрстка в 1440, кадр 2000x1196, 60 fps. Имя пользователя в топбаре плейсхолдер. Шрифт грузится через delayRender: без этого часть кадров снималась запасным шрифтом и ролик мигал. Рендер штатным chrome-headless-shell (`npx remotion browser ensure`), не системным Chrome: с ним часть кадров снималась недорисованной.

```
cd _src/proto/sweedrep_remotion && npm i
npx remotion render src/index.ts SweedDash out/SweedDash.mp4 --codec=h264 --crf=12
npx remotion render src/index.ts SweedRep out/SweedRep.mp4 --codec=h264 --crf=12
```
Потом ffmpeg crf 20, preset slow, faststart в v/sweed-dashboard.mp4 и v/sweed-reports.mp4. Постер дашборда с 1.6 с (на первом кадре графики ещё пустые).

## Мгновенные переходы на мобилке (proto/instant)

Правило Юры (23.12): экраны телефона в роликах сменяются сразу, без выезда и растворения; кружок тапа виден только в момент нажатия.
`python3 instant.py <исходные mp4 из коммита 999253e> <куда>` правит готовые ролики по кадрам: sweed-p-*, sweed-duo, sweed-duo-m (там же срезан статус-бар), prem-*, и собирает v/sweed-cover-2.mp4 из старого sweed-maps.mp4 без кадров дашборда. Второй раз по уже исправленным файлам не запускать.
v/profi-match-m.mp4 рендерится из remotion/: композиция ProfiMatchM.
