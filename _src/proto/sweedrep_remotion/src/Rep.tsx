import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolateColors} from 'remotion';
import {Abs, T, I, C, W, H, FPS, Sidebar, Topbar, Menu, Cursor, camera, hov, prog, lerp, out, fmt} from './ui';
import {GROSS, GROSS_PREV, QTY, QTY_PREV, WEEKEND_NOV26, EVENTS, DOW_NOV26, step4, kfmt} from './data';

// Advanced: сохранённый отчёт; добавляем второй период (пунктир), вторую метрику, переключаем вкладку и тип графика.
// шкала: четыре шага «красивой» величины; график занимает экран до вкладок: верх y=391, ноль y=740
const TOP = 391, Y0 = 740, PH = Y0 - TOP;
// штуки — отдельная сущность, свой цвет
const QC = '#e8384f', QC_L = '#f6aab5';
const GMAX = step4(Math.max(...GROSS, ...GROSS_PREV));
const QMAX = step4(Math.max(...QTY, ...QTY_PREV));
const X = (d: number) => 344 + (d - 1) * 36;
const Y = (v: number, max: number) => Y0 - v / max * PH;
const G_CUR = GROSS.map((v) => Y(v, GMAX)), G_PRE = GROSS_PREV.map((v) => Y(v, GMAX));
const Q_CUR = QTY.map((v) => Y(v, QMAX)), Q_PRE = QTY_PREV.map((v) => Y(v, QMAX));
const TIP_D = 28; // суббота после Black Friday
export const REP_SEC = 16.4;
const TL = {
  intClick: 1.9, marchClick: 2.9, reveal: [3.0, 4.2],
  metClick: 7.6, qtyClick: 8.5, tabClick: 9.7, morph: [9.75, 10.45], barClick: 11.9, grow: [11.95, 12.6],
};
const PATH: [number, number, number][] = [
  [0, 900, 700], [0.8, 900, 700], [1.6, 644, 207], [2.0, 644, 207], [2.6, 720, 347], [3.2, 720, 347], [4.0, 980, 680],
  [6.6, 980, 680], [7.3, 342, 207], [7.7, 342, 207], [8.2, 420, 313], [8.7, 420, 313], [9.4, 450, 820],
  [10.9, 450, 820], [11.6, 318, 340], [12.2, 318, 340], [12.9, X(TIP_D) + 5, 640], [14.8, X(TIP_D) + 5, 640], [15.8, 900, 700], [16.4, 900, 700],
];
const CLICKS = [TL.intClick, TL.marchClick, TL.metClick, TL.qtyClick, TL.tabClick, TL.barClick];
const CAM: [number, number, number, number][] = [
  [0, 1, 720, 430], [3.0, 1, 720, 430], [4.2, 1.4, 860, 570], [5.6, 1.4, 860, 570], [6.4, 1, 720, 430],
  [12.1, 1, 720, 430], [13.2, 1.4, 1060, 570], [14.6, 1.4, 1060, 570], [15.4, 1, 720, 430],
];

const Chip: React.FC<{x: number; y: number; w: number; label: string; cal?: boolean}> = ({x, y, w, label, cal}) => (
  <>
    <Abs x={x} y={y - 11} w={w} h={23} style={{background: C.gray, borderRadius: 4, border: '1px solid #e6e6e4', boxSizing: 'border-box'}} />
    <T x={x + 8} y={y + 0.5} s={13}>{label}</T>
    {cal ? <I.cal x={x + w - 12} y={y + 0.5} s={14} c="#a0a09d" /> : <I.x x={x + w - 12} y={y + 0.5} s={12} c="#8b8b88" w={2} />}
  </>
);

export const Rep: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const intOpen = t >= TL.intClick && t < TL.marchClick;
  const metOpen = t >= TL.metClick && t < TL.qtyClick;
  const march = t >= TL.marchClick;
  const qty = t >= TL.qtyClick;
  const tab2 = t >= TL.tabClick;
  const bars = t >= TL.barClick;
  const reveal = prog(t, TL.reveal[0], TL.reveal[1], (k) => k);
  const km = prog(t, TL.morph[0], TL.morph[1]);
  const grow = prog(t, TL.grow[0], TL.grow[1], out);
  const cur = G_CUR.map((y, i) => lerp(y, Q_CUR[i], km));
  const pre = G_PRE.map((y, i) => lerp(y, Q_PRE[i], km));
  const lc = interpolateColors(km, [0, 1], [C.grn, QC]);
  const pts = (ys: number[]) => ys.map((y, i) => `${X(i + 1)},${y}`).join(' ');
  const hInt = hov(t, 1.55, TL.intClick), hMet = hov(t, 7.25, TL.metClick), hTab = hov(t, 9.35, TL.tabClick), hBar = hov(t, 11.55, TL.barClick);

  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden', fontFamily: 'M'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, scale: String(2000 / 1440), transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...camera(t, CAM)}}>
          <Sidebar mode="rep" />
          <Topbar />
          <T x={260} y={76} s={12} c={C.mute}>Reports</T>
          <T x={260} y={100} s={26} b={700}>Advanced</T>
          <Abs x={1264} y={72} w={40} h={40} style={{background: C.gray, borderRadius: 8}} /><I.refresh x={1284} y={92} s={20} />
          <Abs x={1312} y={72} w={40} h={40} style={{background: C.yel, borderRadius: 8}} /><I.mail x={1332} y={92} s={20} />
          <Abs x={1360} y={72} w={40} h={40} style={{background: C.gray, borderRadius: 8}} /><I.dl x={1380} y={92} s={20} />
          {/* отчёт */}
          <Abs x={260} y={128} w={159} h={31} style={{background: C.gray, borderRadius: 6}} />
          <T x={272} y={143.5} s={14.5}>Sales</T><I.chev x={402} y={143.5} s={18} c="#8b8b88" />
          <Abs x={427} y={128} w={319} h={31} style={{background: C.gray, borderRadius: 6}} />
          <T x={439} y={143.5} s={14.5}>Gross, last month, evening</T>
          <I.x x={706} y={143.5} s={17} c="#8b8b88" /><I.chev x={730} y={143.5} s={18} c="#8b8b88" />
          <Abs x={755} y={128} w={35} h={31} style={{background: C.gray, borderRadius: 6}} /><I.dots x={772.5} y={143.5} s={18} />
          {march ? (
            <>
              <Abs x={801} y={132} w={22} h={22} style={{borderRadius: 11, background: C.yel}} />
              <T x={812} y={143.5} s={13} b={700} al="center" w={22}>i</T>
              <T x={832} y={135} s={12} b={600}>Saved report</T>
              <T x={832} y={151} s={12} b={600}>changed</T>
            </>
          ) : null}
          <Abs x={260} y={176} w={1140} h={3} style={{background: C.gray}} />
          {/* колонки */}
          <T x={260} y={207} s={17} b={700}>Metrics</T>
          <Abs x={330} y={195} w={24} h={24} style={{borderRadius: 12, background: C.gray, filter: `brightness(${1 - hMet * 0.1})`}} /><I.plus x={342} y={207} s={16} w={2} />
          <T x={551} y={207} s={17} b={700}>Intervals</T>
          <Abs x={632} y={195} w={24} h={24} style={{borderRadius: 12, background: C.gray, filter: `brightness(${1 - hInt * 0.1})`}} /><I.plus x={644} y={207} s={16} w={2} />
          <T x={842} y={208} s={17} b={700}>Filters</T>
          <T x={1133} y={208} s={17} b={700}>Grouping</T>
          <Chip x={260} y={247} w={110} label="Gross sales" />
          {qty ? <Chip x={260} y={279} w={164} label="Products sold QTY" /> : null}
          <Chip x={551} y={247} w={114} label="Last month" cal />
          <Abs x={674} y={246.5} w={22} h={2} style={{background: C.ink}} />
          <Abs x={702} y={236} w={22} h={22} style={{borderRadius: 11, background: C.gray}} /><I.x x={713} y={247} s={12} c="#8b8b88" w={2} />
          {march ? (
            <>
              <Chip x={551} y={279} w={114} label="Nov 2025" cal />
              <Abs x={673} y={278.5} w={24} h={2} style={{backgroundImage: `radial-gradient(circle, ${C.ink} 1px, transparent 1.2px)`, backgroundSize: '4px 2px'}} />
              <Abs x={702} y={268} w={22} h={22} style={{borderRadius: 11, background: C.gray}} /><I.x x={713} y={279} s={12} c="#8b8b88" w={2} />
            </>
          ) : null}
          {[842, 1133].map((x, i) => (
            <React.Fragment key={x}>
              <Abs x={x} y={236} w={266} h={23} style={{background: C.gray, borderRadius: 4}} />
              <I.plus x={x + 12} y={247.5} s={15} c="#9a9a97" />
              <T x={x + 258} y={247.5} s={13} al="right" w={120}>{i ? 'Grouping' : 'Filter'}</T>
            </React.Fragment>
          ))}
          <Abs x={260} y={308} w={1140} h={3} style={{background: C.gray}} />
          {/* панель графика */}
          <Abs x={260} y={328} w={93} h={24} style={{background: C.gray, borderRadius: 6}} />
          <Abs x={bars ? 307 : 261} y={329} w={23} h={22} style={{background: C.yel, borderRadius: 5}} />
          {!bars && hBar > 0 ? <Abs x={307} y={329} w={23} h={22} style={{background: `rgba(18,19,15,${0.08 * hBar})`, borderRadius: 5}} /> : null}
          <I.line x={272} y={340} s={15} w={2} /><I.area x={295} y={340} s={15} w={2} /><I.colbars x={318} y={340} s={15} w={2} /><I.pie x={341} y={340} s={15} w={2} />
          <Abs x={1284} y={329} w={116} h={23} style={{background: C.gray, borderRadius: 5}} />
          <T x={1292} y={340.5} s={13}>Group: by day</T><I.chev x={1388} y={340.5} s={14} c="#8b8b88" />
          {/* оси */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Abs key={i} x={260} y={TOP + i * PH / 8} w={1140} h={1} style={{background: i === 8 ? '#e4e4e2' : '#f1f1ef'}} />)}
          {[4, 3, 2, 1, 0].map((k, i) => <T key={i} x={260} y={TOP - 12 + i * PH / 4} s={13}>{tab2 ? fmt(QMAX * k / 4) : '$' + kfmt(GMAX * k / 4)}</T>)}
          <T x={260} y={Y0 + 28} s={13} c={C.mute}>Day</T>
          {Array.from({length: 30}, (_, i) => <T key={i} x={X(i + 1)} y={Y0 + 28} s={13} al="center" w={30} c={WEEKEND_NOV26.has(i + 1) ? C.red : C.ink}>{i + 1}</T>)}
          {EVENTS.map(([d, k]) => (
            <React.Fragment key={d}>
              <Abs x={X(d) - 11} y={Y0 - 11} w={22} h={22} style={{borderRadius: 11, background: '#ededeb'}} />
              {k === 'mail' ? <I.mail x={X(d)} y={Y0} s={12} c="#9a9a97" /> : k === 'note' ? <I.note x={X(d)} y={Y0} s={12} c="#9a9a97" /> : <T x={X(d)} y={Y0} s={11} al="center" w={22} c="#9a9a97">{k}</T>}
            </React.Fragment>
          ))}
          {/* график */}
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
            <defs><clipPath id="rv"><rect x={330} y={300} width={20 + 1060 * reveal} height={480} /></clipPath></defs>
            {!bars ? (
              <>
                {march ? (
                  <g clipPath="url(#rv)">
                    <polyline points={pts(pre)} fill="none" stroke={lc} strokeWidth={2} strokeDasharray="0.1 4.4" strokeLinecap="round" />
                    {pre.map((y, i) => <circle key={i} cx={X(i + 1)} cy={y} r={3} fill="#fff" stroke={lc} strokeWidth={1.6} />)}
                  </g>
                ) : null}
                <polyline points={pts(cur)} fill="none" stroke={lc} strokeWidth={2} strokeLinejoin="round" />
                {cur.map((y, i) => <circle key={i} cx={X(i + 1)} cy={y} r={3} fill="#fff" stroke={lc} strokeWidth={1.6} />)}
              </>
            ) : (
              <>
                {cur.map((y, i) => {
                  const h1 = (Y0 - pre[i]) * grow, h2 = (Y0 - y) * grow;
                  return (
                    <React.Fragment key={i}>
                      <rect x={X(i + 1) - 9} y={Y0 - h1} width={8} height={h1} rx={2} fill={tab2 ? QC_L : C.lgrn} />
                      <rect x={X(i + 1) + 1} y={Y0 - h2} width={8} height={h2} rx={2} fill={tab2 ? QC : C.grn} />
                    </React.Fragment>
                  );
                })}
              </>
            )}
          </svg>
          {/* вкладки метрик */}
          <Abs x={260} y={Y0 + 64} w={tab2 ? 0 : 86} h={2.5} style={{background: C.grn}} />
          <T x={260} y={Y0 + 80} s={13} b={500} c={tab2 ? C.mute : C.ink}>GROSS SALES</T>
          {qty ? (
            <>
              <Abs x={390} y={Y0 + 64} w={tab2 ? 128 : 0} h={2.5} style={{background: QC}} />
              {!tab2 ? <Abs x={390} y={Y0 + 64} w={128} h={2.5} style={{background: '#f3cfd5'}} /> : null}
              <T x={390} y={Y0 + 80} s={13} b={500} c={tab2 ? C.ink : hTab > 0.5 ? C.sub : C.mute} style={{textDecoration: !tab2 && hTab > 0.5 ? 'underline' : undefined}}>PRODUCTS SOLD QTY</T>
            </>
          ) : null}
          {bars && hov(t, 13.0, 14.7) > 0 ? (
            <Abs x={X(TIP_D) - 206} y={Q_CUR[TIP_D - 1] - 40} w={190} h={66} style={{background: C.ink, borderRadius: 8, opacity: hov(t, 13.0, 14.7)}}>
              <T x={12} y={17} s={12} b={600} c="#fff">{DOW_NOV26[TIP_D - 1]}, Nov {TIP_D} · Evening</T>
              <T x={12} y={35} s={11.5} c="#fff"><span style={{display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: QC, marginRight: 6}} />Nov 2026: {QTY[TIP_D - 1]} items</T>
              <T x={12} y={52} s={11.5} c="#fff"><span style={{display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: QC_L, marginRight: 6}} />Nov 2025: {QTY_PREV[TIP_D - 1]} items</T>
            </Abs>
          ) : null}
          {intOpen ? <Menu x={630} y={222} w={220} items={['This month', 'Last month', 'Last week', 'Same month last year', 'Custom range']} checked={1} hover={t > 2.5 ? 3 : -1} /> : null}
          {metOpen ? <Menu x={328} y={222} w={220} items={['Gross sales', 'Net sales', 'Products sold QTY', 'Tickets', 'Average ticket', 'Discounts']} checked={0} hover={t > 8.1 ? 2 : -1} /> : null}
          <Cursor t={t} path={PATH} clicks={CLICKS} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
