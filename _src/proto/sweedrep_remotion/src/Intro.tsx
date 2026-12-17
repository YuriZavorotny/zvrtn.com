import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Abs, T, I, C, W, H, FPS, camera, prog, out, ease, fmt} from './ui';
import {DAY_GROSS, DAY_GROSS_PREV, DAY_CH, CHANNEL_NAMES, CATS, CAT_TOTAL, AVG_TICKET_WD, REC_SHARE, BUSY, HOURS, FUNNEL,
  ANY, DAYS, WEEKEND_NOV26, step4, kfmt} from './data';

// Витрина: все типы графиков отчётов и дашбордов на данных одного магазина за ноябрь 2026.
// Камера по очереди наезжает на карточку, график в ней прорисовывается, в конце общий план.
const ST = [0.7, 7.3, 10.4, 13.5]; // старт карточек: линия идёт долго, дальше переключения быстрее
const MOVE = 0.7, N = 4;
export const INTRO_SEC = ST[3] + 3.2 + 1.2;
const CW = 322, CH = 378, GX = 40, GY = 40, GAP = 24;
const pos = (i: number) => ({x: GX + (i % 4) * (CW + GAP), y: GY + Math.floor(i / 4) * (CH + GAP)});
const CAM: [number, number, number, number][] = [[0, 1, 720, 430], [ST[0] - MOVE, 1, 720, 430]];
for (let i = 0; i < N; i++) {
  const {x, y} = pos(i), end = i < N - 1 ? ST[i + 1] - MOVE : ST[i] + 3.2;
  CAM.push([ST[i], 2.05, x + CW / 2, y + CH / 2], [end, 2.05, x + CW / 2, y + CH / 2]);
}
CAM.push([INTRO_SEC - 0.01, 1, 720, 430]);
const draw = (t: number, i: number) => (ST[i] === undefined ? 0 : prog(t, ST[i] - 0.2, ST[i] + 1.7, out));

const PAL = [C.grn, C.yel, C.blue, C.teal, '#9bd3aa', '#c9c9c6'];
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

const Card: React.FC<{i: number; label: string; value: string; sub?: string; children: React.ReactNode}> = ({i, label, value, sub, children}) => {
  const {x, y} = pos(i);
  return (
    <Abs x={x} y={y} w={CW} h={CH} style={{borderRadius: 12, border: '1px solid #ececea', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
      <Abs x={0} y={0} w={CW} h={63} style={{background: C.gray}} />
      <T x={16} y={19} s={11.5} up c={C.sub}>{label}</T>
      <T x={16} y={43} s={17} b={500}>{value}</T>
      {sub ? <T x={CW - 16} y={44} s={11.5} b={500} al="right" w={150} c="#3f9a55">{sub}</T> : null}
      <I.dots x={CW - 22} y={16} s={16} c={C.sub} />
      {children}
    </Abs>
  );
};
// оси внутри карточки: plot x 16..306, y 96..300
const PX0 = 44, PX1 = 306, PY0 = 300, PY1 = 100;
const Grid: React.FC<{max: number; f: (v: number) => string}> = ({max, f}) => (
  <>
    {[0, 1, 2, 3, 4].map((k) => <Abs key={k} x={PX0} y={PY1 + (PY0 - PY1) * k / 4} w={PX1 - PX0} h={1} style={{background: k === 4 ? '#e4e4e2' : '#f1f1ef'}} />)}
    {[4, 2, 0].map((k) => <T key={k} x={PX0 - 6} y={PY0 - (PY0 - PY1) * k / 4} s={10.5} al="right" w={40} c={C.sub}>{f(max * k / 4)}</T>)}
  </>
);
const Legend: React.FC<{y: number; items: [string, string, boolean?][]}> = ({y, items}) => {
  let x = 16;
  return <>{items.map(([n, c, dotted]) => {
    const el = (
      <React.Fragment key={n}>
        {dotted ? <Abs x={x} y={y - 1} w={12} h={2} style={{backgroundImage: `radial-gradient(circle, ${c} 1px, transparent 1.2px)`, backgroundSize: '4px 2px'}} />
          : <Abs x={x} y={y - 4} w={8} h={8} style={{background: c, borderRadius: 2}} />}
        <T x={x + 16} y={y} s={11} c={C.sub}>{n}</T>
      </React.Fragment>
    );
    x += 26 + n.length * 7; return el;
  })}</>;
};

export const Intro: React.FC = () => {
  const t = useFrame();
  const days = DAY_GROSS.length;
  const dx = (i: number) => PX0 + 6 + i * (PX1 - PX0 - 12) / (days - 1);

  // 1. Линия: выручка по дням, ноябрь 2026 и ноябрь 2025
  const gMax = step4(Math.max(...DAY_GROSS, ...DAY_GROSS_PREV));
  const gy = (v: number) => PY0 - v / gMax * (PY0 - PY1);
  const p0 = prog(t, ST[0] + 0.1, ST[0] + 5.9, (k) => k); // линия: медленно и ровно
  const line = (a: number[]) => a.map((v, i) => `${dx(i)},${gy(v)}`).join(' ');
  const yoy = sum(DAY_GROSS) / sum(DAY_GROSS_PREV) - 1;
  // кончик линии: точка идёт по значению, а не скачет по краю обрезки
  const tipF = Math.min(days - 1, Math.max(0, (PX0 + (PX1 - PX0 + 10) * p0 - dx(0)) / (dx(1) - dx(0))));
  const tipI = Math.min(days - 2, Math.floor(tipF));
  const tipV = DAY_GROSS[tipI] + (DAY_GROSS[tipI + 1] - DAY_GROSS[tipI]) * (tipF - tipI);

  // 2. Площади с накоплением: выручка по каналам
  const chMax = step4(Math.max(...DAY_CH.map((c) => sum(c))));
  const p1 = draw(t, 1);
  const areas = [0, 1, 2].map((k) => {
    const top = DAY_CH.map((c) => sum(c.slice(0, k + 1)) * p1), bot = DAY_CH.map((c) => sum(c.slice(0, k)) * p1);
    const yy = (v: number) => PY0 - v / chMax * (PY0 - PY1);
    return `M${top.map((v, i) => `${dx(i)},${yy(v)}`).join(' L')} L${bot.map((v, i) => `${dx(i)},${yy(v)}`).reverse().join(' L')} Z`;
  });
  const chTot = [0, 1, 2].map((k) => sum(DAY_CH.map((c) => c[k])));
  const online = (chTot[1] + chTot[2]) / sum(chTot);

  // 3. Столбцы: средний чек по дням недели
  const atMax = 60;
  const p2 = draw(t, 2);

  // 4. Круговая: продажи по категориям
  const p3 = draw(t, 3);
  const catSum = sum(CAT_TOTAL);
  // 5. Стопки: отправлено / доставлено (дашборд)
  const p4 = draw(t, 4);
  const sMax = step4(Math.max(...ANY.days.map((d) => d.sent)));
  // 6. Кольцо: рекреационные и медицинские покупатели
  const p5 = draw(t, 5);
  // 7. Воронка интернет-магазина
  const p6 = draw(t, 6);
  // 8. Тепловая карта загруженности
  const busyMax = Math.max(...BUSY.flat());
  const peak = (() => { let b = [0, 0]; BUSY.forEach((r, i) => r.forEach((v, j) => { if (v > BUSY[b[0]][b[1]]) b = [i, j]; })); return b; })();
  const WDN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
    const p = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`;
  };

  return (
    <AbsoluteFill style={{background: '#f6f6f4', overflow: 'hidden', fontFamily: 'M'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, scale: String(2000 / 1440), transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...camera(t, CAM)}}>
          <Card i={0} label="Gross sales · Nov" value={`$${fmt(sum(DAY_GROSS) * p0)}`} sub={p0 > 0.9 ? `+${fmt(yoy * 100, 1)}% vs Nov 2025` : ''}>
            <Grid max={gMax} f={(v) => '$' + kfmt(v)} />
            <svg width={CW} height={CH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <defs><clipPath id="c0"><rect x={0} y={60} width={PX0 + (PX1 - PX0 + 10) * p0} height={260} /></clipPath></defs>
              <g clipPath="url(#c0)">
                <polyline points={line(DAY_GROSS_PREV)} fill="none" stroke={C.grn} strokeWidth={1.8} strokeDasharray="0.1 4" strokeLinecap="round" />
                <polyline points={line(DAY_GROSS)} fill="none" stroke={C.grn} strokeWidth={2} strokeLinejoin="round" />
              </g>
              {p0 > 0.01 && p0 < 0.995 ? <circle cx={dx(tipF)} cy={gy(tipV)} r={3.6} fill={C.grn} stroke="#fff" strokeWidth={1.5} /> : null}
            </svg>
            {[1, 8, 15, 22, 29].map((d) => <T key={d} x={dx(d - 1)} y={PY0 + 16} s={10.5} al="center" w={30} c={WEEKEND_NOV26.has(d) ? C.red : C.sub}>{d}</T>)}
            <Legend y={352} items={[['Nov 2026', C.grn], ['Nov 2025', C.grn, true]]} />
          </Card>

          <Card i={1} label="Sales by channel" value={`${fmt(online * 100 * p1, 0)}% online`}>
            <Grid max={chMax} f={(v) => '$' + kfmt(v)} />
            <svg width={CW} height={CH} style={{position: 'absolute', left: 0, top: 0}}>
              {areas.map((d, k) => <path key={k} d={d} fill={[C.grn, C.yel, C.blue][k]} stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />)}
            </svg>
            {[1, 8, 15, 22, 29].map((d) => <T key={d} x={dx(d - 1)} y={PY0 + 16} s={10.5} al="center" w={30} c={WEEKEND_NOV26.has(d) ? C.red : C.sub}>{d}</T>)}
            <Legend y={352} items={CHANNEL_NAMES.map((n, k) => [`${n} ${fmt(chTot[k] / sum(chTot) * 100)}%`, [C.grn, C.yel, C.blue][k]] as [string, string])} />
          </Card>

          <Card i={2} label="Average ticket by weekday" value={`$${fmt(sum(AVG_TICKET_WD) / 7 * p2, 2)}`}>
            <Grid max={atMax} f={(v) => '$' + fmt(v)} />
            {AVG_TICKET_WD.map((v, k) => {
              const pk = prog(t, ST[2] - 0.2 + k * 0.08, ST[2] + 0.7 + k * 0.08, out);
              const h = v / atMax * (PY0 - PY1) * pk, x = PX0 + 14 + k * 36;
              return (
                <React.Fragment key={k}>
                  <Abs x={x} y={PY0 - h} w={20} h={h} style={{background: k >= 5 ? C.yel : C.grn, borderRadius: '4px 4px 0 0'}} />
                  <T x={x + 10} y={PY0 - h - 11} s={10.5} al="center" w={44} c={C.sub} style={{opacity: pk}}>${fmt(v, 0)}</T>
                  <T x={x + 10} y={PY0 + 16} s={10.5} al="center" w={36} c={k >= 5 ? C.red : C.sub}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][k]}</T>
                </React.Fragment>
              );
            })}
            <Legend y={352} items={[['Weekdays', C.grn], ['Weekend', C.yel]]} />
          </Card>

          <Card i={3} label="Sales by category" value={`${CATS[0]} ${fmt(CAT_TOTAL[0] / catSum * 100)}%`}>
            <svg width={CW} height={CH} style={{position: 'absolute', left: 0, top: 0}}>
              {(() => {
                let a = 0; const tot = Math.PI * 2 * p3;
                return CAT_TOTAL.map((v, k) => {
                  const da = v / catSum * tot; const d = da > 0.001 ? arc(92, 212, 76, a, a + da) : '';
                  a += da;
                  return <path key={k} d={d} fill={PAL[k]} stroke="#fff" strokeWidth={2} strokeLinejoin="round" />;
                });
              })()}
            </svg>
            {CATS.map((n, k) => (
              <React.Fragment key={n}>
                <Abs x={180} y={146 + k * 27 - 4} w={8} h={8} style={{background: PAL[k], borderRadius: 2, opacity: p3}} />
                <T x={194} y={146 + k * 27} s={11.5} style={{opacity: p3}}>{n}</T>
                <T x={306} y={146 + k * 27} s={11.5} al="right" w={50} c={C.sub} style={{opacity: p3}}>{fmt(CAT_TOTAL[k] / catSum * 100)}%</T>
              </React.Fragment>
            ))}
            <T x={16} y={352} s={11} c={C.sub}>{`$${kfmt(catSum)} in November`}</T>
          </Card>

        </div>
      </div>
    </AbsoluteFill>
  );
};
const useFrame = () => useCurrentFrame() / FPS;
