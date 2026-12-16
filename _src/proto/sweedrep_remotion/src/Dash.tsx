import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Abs, T, I, C, W, H, FPS, Sidebar, Topbar, Menu, Cursor, camera, hov, prog, lerp, fmt, out} from './ui';
import {ANY, EMAIL, CHANNELS, CH_COLOR, DAYS, LINKS, CONTACTS, niceMax, View} from './data';

// Дашборд кампаний за неделю 19–25 декабря 2026: загрузка, фильтр Any → Email, подсказка над столбцом,
// сортировка контактов по кликам. Все числа выводятся из src/data.ts.
export const DASH_SEC = 15;
const TL = {ffClick: 3.2, emailClick: 4.3, morph: [4.35, 5.05], tip: [6.45, 8.55], sortClick: 11.3};
const PATH: [number, number, number][] = [
  [0, 900, 700], [1.9, 900, 700], [2.9, 1312, 145], [3.35, 1312, 145], [3.95, 1252, 231], [4.6, 1252, 231],
  [5.6, 470, 520], [6.3, 391, 452], [8.6, 391, 452], [10.6, 1356, 611], [12.6, 1356, 611], [14.4, 900, 700], [15, 900, 700],
];
const CLICKS = [TL.ffClick, TL.emailClick, TL.sortClick];
const CAM: [number, number, number, number][] = [
  [0, 1, 720, 430], [5.3, 1, 720, 430], [6.5, 1.55, 445, 450], [8.6, 1.55, 445, 450], [9.4, 1, 720, 430],
  [10.0, 1, 720, 430], [11.1, 1.5, 1215, 700], [12.9, 1.5, 1215, 700], [13.7, 1, 720, 430],
];
// изменение к прошлой неделе в п.п.: [Any, Email]; цвет по смыслу (рост отписок плохо)
const DELTA: Record<string, [[number, boolean], [number, boolean]]> = {
  del: [[0.4, true], [0.2, true]], bounce: [[-0.3, true], [-0.1, true]], opt: [[0.12, false], [-0.04, true]], spam: [[-0.01, true], [-0.01, true]],
};
const DOW = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']; // 19 декабря 2026 — суббота

const pct = (v: number, d = 1) => `${fmt(v * 100, d)}%`;
const kfmt = (v: number) => v >= 1000 ? `${fmt(v / 1000)}K` : fmt(v);
const mix = (k: number, f: (v: View) => number) => lerp(f(ANY), f(EMAIL), k);

const Card: React.FC<{x: number; y: number; w: number; h: number; label: string; value: string; children?: React.ReactNode}> = ({x, y, w, h, label, value, children}) => (
  <Abs x={x} y={y} w={w} h={h} style={{borderRadius: 12, border: '1px solid #ececea', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
    <Abs x={0} y={0} w={w} h={63} style={{background: C.gray}} />
    <T x={16} y={19} s={11.5} up c={C.sub}>{label}</T>
    <T x={16} y={43} s={17} b={500}>{value}</T>
    <I.dots x={w - 22} y={16} s={16} c={C.sub} />
    {children}
  </Abs>
);
const Delta: React.FC<{x: number; y: number; v: number; good: boolean}> = ({x, y, v, good}) => (
  <>
    <T x={x} y={y} s={11.5} b={500} al="right" w={70} c={good ? '#3f9a55' : C.red}>{fmt(Math.abs(v), 2)} pp</T>
    <I.arrow x={x - 62} y={y} s={11} w={2.4} c={good ? '#3f9a55' : C.red} down={v < 0} />
  </>
);
const Axis: React.FC<{y0: number; top: number; max: number; f: (v: number) => string}> = ({y0, top, max, f}) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => <Abs key={i} x={16} y={top + (y0 - top) * i / 4} w={330} h={1} style={{background: i === 4 ? '#e4e4e2' : '#f1f1ef'}} />)}
    <T x={16} y={top - 10} s={12.5}>{f(max)}</T>
    <T x={16} y={top + (y0 - top) / 2 - 10} s={12.5}>{f(max / 2)}</T>
    <T x={16} y={y0 - 12} s={12.5}>{f(0)}</T>
  </>
);
// столбец из двух частей с зазором 2px: низ зелёный, верх жёлтый
const Stack: React.FC<{x: number; y0: number; hpx: number; lowFrac: number; dim?: number}> = ({x, y0, hpx, lowFrac, dim = 0}) => {
  const lo = hpx * lowFrac, rest = hpx - lo, split = rest > 3;
  const st = {filter: dim ? `brightness(${1 - dim * 0.12})` : undefined};
  return (
    <>
      {split ? <Abs x={x - 3.5} y={y0 - hpx} w={7} h={rest - 2} style={{background: C.yel, borderRadius: '3.5px 3.5px 1px 1px', ...st}} /> : null}
      <Abs x={x - 3.5} y={y0 - (split ? lo : hpx)} w={7} h={split ? lo : hpx} style={{background: C.grn, borderRadius: split ? '1px 1px 3.5px 3.5px' : 3.5, ...st}} />
    </>
  );
};

export const Dash: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const km = prog(t, TL.morph[0], TL.morph[1]);
  const load = (i: number) => prog(t, 0.05 + i * 0.07, 0.95 + i * 0.07, out);
  const email = t >= TL.emailClick;
  const ffOpen = t >= TL.ffClick && t < TL.emailClick;
  const sorted = t >= TL.sortClick;
  const tipO = hov(t, TL.tip[0], TL.tip[1]);
  const hFF = hov(t, 2.85, TL.ffClick);
  const sentMax = mix(km, (v) => niceMax(Math.max(...v.days.map((d) => d.sent))));
  const openMax = mix(km, (v) => niceMax(Math.max(...v.days.map((d) => d.open))));
  const dayAxis = DAYS.map((d, i) => <T key={d} x={131 + i * 29.5} y={219} s={12.5} al="center" w={30} c={i < 2 ? C.red : C.ink}>{d}</T>);
  const R = 66, CIRC = 2 * Math.PI * R;
  const ctr = mix(km, (v) => v.rate.ctr);
  const sortIdx = sorted ? [1, 3, 4, 0, 2] : [0, 1, 2, 3, 4];
  const di = email ? 1 : 0;
  const tipDay = EMAIL.days[0];
  const linkK = lerp(1, 0.94, km); // почти все клики по ссылкам дают письма

  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden', fontFamily: 'M'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, scale: String(2000 / 1440), transformOrigin: '0 0'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...camera(t, CAM)}}>
          <Sidebar mode="dash" />
          <Topbar />
          <T x={260} y={76} s={12} c={C.mute}>Reports</T>
          <T x={260} y={100} s={26} b={700}>Dashboard</T>
          <Abs x={260} y={128} w={239} h={31} style={{background: C.gray, borderRadius: 6}} />
          <T x={272} y={143.5} s={14.5}>This week: Dec 19 – 25</T>
          <I.x x={458} y={143.5} s={17} c="#8b8b88" /><I.cal x={484} y={143.5} s={17} c="#8b8b88" />
          <Abs x={508} y={128} w={32} h={31} style={{background: C.gray, borderRadius: 6}} /><I.swap x={524} y={143.5} s={17} />
          <Abs x={549} y={128} w={151} h={31} style={{background: C.gray, borderRadius: 6}} />
          <T x={561} y={143.5} s={14.5} c={C.mute}>Compare</T><I.cal x={684} y={143.5} s={17} c={C.mute} />
          <Abs x={1201} y={128} w={199} h={31} style={{background: C.gray, borderRadius: 6, filter: `brightness(${1 - hFF * 0.06})`, boxShadow: ffOpen ? 'inset 0 0 0 1.5px #12130f' : undefined}} />
          <T x={1213} y={143.5} s={14.5}>Fast filter: {email ? 'Email' : 'Any'}</T>
          <I.chev x={1384} y={143.5} s={18} c="#8b8b88" up={ffOpen} />
          <Abs x={260} y={176} w={1140} h={3} style={{background: C.gray}} />

          {/* плитки: ставка, изменение к прошлой неделе, полоса — вклад каналов с зазорами 2px */}
          {([['Delivery rate', 'del'], ['Bounce rate', 'bounce'], ['Opt-out rate', 'opt'], ['Spam rate', 'spam']] as const).map(([lab, k], i) => {
            const x = 260 + i * 291;
            const val = mix(km, (v) => v.rate[k]);
            const parts = CHANNELS.map((_, j) => lerp(ANY.part[k][j], EMAIL.part[k][j], km));
            const sum = parts.reduce((a, b) => a + b, 0) || 1;
            const shown = parts.map((p) => p / sum > 0.004);
            const n = shown.filter(Boolean).length;
            const full = 235 * load(i) - Math.max(0, n - 1) * 2;
            let acc = 0;
            const [dv, good] = DELTA[k][di];
            return (
              <Abs key={i} x={x} y={196} w={267} h={87} style={{background: C.gray, borderRadius: 12}}>
                <T x={16} y={19} s={11.5} up c={C.sub}>{lab}</T>
                <T x={16} y={43} s={16} b={500}>{pct(val, val < 0.01 ? 2 : 1)}</T>
                <Delta x={251} y={43} v={dv} good={good} />
                {CHANNELS.map((c, j) => {
                  if (!shown[j]) return null;
                  const w = Math.max(0, parts[j] / sum * full);
                  const el = <Abs key={c} x={16 + acc} y={62} w={w} h={8} style={{background: CH_COLOR[c], borderRadius: 4}} />;
                  acc += w + 2; return el;
                })}
              </Abs>
            );
          })}

          <Card x={260} y={309} w={363} h={243} label="Sent / Delivered" value={`${fmt(mix(km, (v) => v.tot.sent) * load(0))} / ${fmt(mix(km, (v) => v.tot.del) * load(0))}`}>
            <Axis y0={191} top={96} max={sentMax} f={kfmt} />
            {DAYS.map((_, i) => {
              const L = load(1 + i * 0.4);
              const sent = mix(km, (v) => v.days[i].sent), del = mix(km, (v) => v.days[i].del);
              return <Stack key={i} x={131 + i * 29.5} y0={191} hpx={sent * L / sentMax * 95} lowFrac={del / sent} dim={i === 0 ? tipO : 0} />;
            })}
            {dayAxis}
            <T x={16} y={219} s={12.5} c={C.sub}>December</T>
          </Card>
          <Card x={648} y={309} w={363} h={243} label="Open / Unique open rates" value={`${pct(mix(km, (v) => v.rate.open))} / ${pct(mix(km, (v) => v.rate.uopen))}`}>
            <Axis y0={191} top={96} max={openMax} f={kfmt} />
            {DAYS.map((_, i) => {
              const L = load(2 + i * 0.4);
              const op = mix(km, (v) => v.days[i].open), uo = mix(km, (v) => v.days[i].uopen);
              return <Stack key={i} x={131 + i * 29.5} y0={191} hpx={op * L / openMax * 95} lowFrac={uo / op} />;
            })}
            {dayAxis}
            <T x={16} y={219} s={12.5} c={C.sub}>December</T>
          </Card>
          <Card x={1036} y={309} w={364} h={243} label="Click-through rate" value={pct(ctr, 2)}>
            <T x={16} y={88} s={12.5}>Not clicked</T><T x={16} y={104} s={12.5}>{pct(1 - ctr, 2)}</T>
            <T x={348} y={88} s={12.5} al="right">Clicked</T><T x={348} y={104} s={12.5} al="right">{pct(ctr, 2)}</T>
            <svg width={160} height={160} style={{position: 'absolute', left: 104, top: 73, overflow: 'visible'}}>
              {(() => {
                const L = load(6), gap = 7;
                const yl = CIRC * ctr * L, gr = Math.max(0, CIRC * (1 - ctr) * L - gap * 2);
                return (
                  <>
                    <circle cx={80} cy={80} r={R} fill="none" stroke={C.grn} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${Math.max(0.01, gr - 5)} ${CIRC}`} transform={`rotate(${-90 + (yl + gap) / CIRC * 360} 80 80)`} />
                    <circle cx={80} cy={80} r={R} fill="none" stroke={C.yel} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${Math.max(0.01, yl - 5)} ${CIRC}`} transform="rotate(-90 80 80)" />
                  </>
                );
              })()}
            </svg>
          </Card>
          <Card x={260} y={578} w={363} h={243} label="Click / Delivery / Opt-out rates"
            value={`${pct(mix(km, (v) => v.rate.click))} / ${pct(mix(km, (v) => v.rate.del))} / ${pct(mix(km, (v) => v.rate.opt), 2)}`}>
            <Axis y0={191} top={96} max={1} f={(v) => `${fmt(v * 100)}%`} />
            {(['click', 'del', 'opt'] as const).map((k, i) => {
              const L = load(4 + i * 0.5);
              const rate = mix(km, (v) => v.rate[k]);
              const parts = CHANNELS.map((_, j) => lerp(ANY.part[k][j], EMAIL.part[k][j], km));
              const sum = parts.reduce((a, b) => a + b, 0) || 1;
              const x = [131, 218, 303][i];
              const hpx = Math.max(3, rate * 95) * L;
              const segs = CHANNELS.map((c, j) => ({c, h: parts[j] / sum * hpx})).filter((s) => s.h > 1.2);
              let yy = 191;
              return (
                <React.Fragment key={k}>
                  {segs.length > 1 ? segs.map((s, j) => {
                    const last = j === segs.length - 1;
                    const h = Math.max(0.6, s.h - (last ? 0 : 2)); const y = yy - s.h; yy -= s.h;
                    return <Abs key={s.c} x={x - 3.5} y={last ? y : y + 2} w={7} h={h} style={{background: CH_COLOR[s.c], borderRadius: `${last ? 3.5 : 1}px ${last ? 3.5 : 1}px ${j === 0 ? 3.5 : 1}px ${j === 0 ? 3.5 : 1}px`}} />;
                  }) : <Abs x={x - 3.5} y={191 - hpx} w={7} h={hpx} style={{background: segs[0] ? CH_COLOR[segs[0].c] : CH_COLOR.email, borderRadius: 3.5}} />}
                  <T x={x} y={191 - hpx - 10} s={11} al="center" w={60} c={C.sub} style={{opacity: L}}>{pct(rate, k === 'opt' ? 2 : 1)}</T>
                  <T x={x} y={219} s={12.5} al="center" w={80}>{['Click', 'Delivery', 'Opt-Out'][i]}</T>
                </React.Fragment>
              );
            })}
            <T x={16} y={219} s={12.5} c={C.sub}>Week</T>
          </Card>
          {[0, 1].map((k) => {
            const x = k ? 1036 : 648;
            return (
              <Abs key={k} x={x} y={578} w={364} h={243} style={{borderRadius: 12, border: '1px solid #ececea', overflow: 'hidden', background: '#fff', boxSizing: 'border-box'}}>
                <Abs x={0} y={0} w={364} h={48} style={{background: C.ink}} />
                <T x={20} y={31} s={13} c="#fff">#</T>
                <T x={42} y={31} s={13} b={500} c="#fff">{k ? 'Top engaged contacts' : 'Top clicked links'}</T>
                {k ? (
                  <>
                    <T x={252} y={14} s={12.5} c="#fff">Opens</T>
                    <Arrows x={268} y={33} active={sorted ? -1 : 0} />
                    <T x={312} y={14} s={12.5} c="#fff">Clicks</T>
                    <Arrows x={320} y={33} active={sorted ? 0 : -1} hovIdx={hov(t, 10.7, TL.sortClick) > 0.5 ? 0 : -1} />
                  </>
                ) : (
                  <>
                    <T x={226} y={14} s={12.5} c="#fff">Clicks</T>
                    <Arrows x={240} y={33} active={0} />
                    <T x={300} y={14} s={12.5} c="#fff">Unique</T>
                    <Arrows x={320} y={33} active={-1} />
                  </>
                )}
                {[0, 1, 2, 3, 4].map((r) => {
                  const y = 64 + r * 32;
                  const stripe = r % 2 ? <Abs x={0} y={y - 16} w={364} h={32} style={{background: C.gray}} /> : null;
                  if (!k) {
                    const [p, cl, u] = LINKS[r];
                    return (
                      <React.Fragment key={r}>
                        {stripe}
                        <T x={20} y={y} s={13}>{r + 1}</T>
                        <T x={42} y={y} s={13} c="#3f9a55" w={190} style={{overflow: 'hidden', textOverflow: 'ellipsis'}}>{'shop.example.com' + p}</T>
                        <T x={268} y={y} s={13} al="right" w={60}>{fmt(Math.round(cl * linkK))}</T>
                        <T x={347} y={y} s={13} al="right" w={60}>{fmt(Math.round(u * linkK))}</T>
                      </React.Fragment>
                    );
                  }
                  const [nm, o, c] = CONTACTS[sortIdx[r]];
                  return (
                    <React.Fragment key={r}>
                      {stripe}
                      <T x={20} y={y} s={13}>{r + 1}</T>
                      <T x={42} y={y} s={13} c="#3f9a55">{nm}</T>
                      <T x={295} y={y} s={13} al="right" w={60}>{o}</T>
                      <T x={347} y={y} s={13} al="right" w={60}>{c || '–'}</T>
                    </React.Fragment>
                  );
                })}
                <T x={182} y={222} s={12.5} al="center" w={140}>{k ? '1 - 5 / 2,418' : '1 - 5 / 64'}</T>
                <I.chevR x={250} y={222} s={16} c={C.ink} w={2.2} />
                <I.chevL x={114} y={222} s={16} c="#cfcfcc" w={2.2} />
              </Abs>
            );
          })}
          {tipO > 0 ? (
            <Abs x={405} y={330} w={184} h={66} style={{background: C.ink, borderRadius: 8, opacity: tipO}}>
              <T x={12} y={17} s={12} b={600} c="#fff">{DOW[0]}, Dec 19 · Email</T>
              <T x={12} y={35} s={11.5} c="#fff"><span style={{display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: C.yel, marginRight: 6}} />Sent {fmt(tipDay.sent)}</T>
              <T x={12} y={52} s={11.5} c="#fff"><span style={{display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: C.grn, marginRight: 6}} />Delivered {fmt(tipDay.del)}</T>
            </Abs>
          ) : null}
          {ffOpen ? <Menu x={1201} y={164} w={199} items={['Any', 'Email', 'SMS', 'MMS', 'Push']} checked={0} hover={t > 3.85 ? 1 : -1} /> : null}
          <Cursor t={t} path={PATH} clicks={CLICKS} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Arrows: React.FC<{x: number; y: number; active: number; hovIdx?: number}> = ({x, y, active, hovIdx = -1}) => (
  <>
    {[0, 1].map((i) => (
      <React.Fragment key={i}>
        <Abs x={x + i * 18 - 7} y={y - 7} w={14} h={14} style={{borderRadius: 7, background: active === i ? C.yel : hovIdx === i ? '#8a8a86' : '#5d5e59'}} />
        <I.arrow x={x + i * 18} y={y} s={10} c={active === i ? C.ink : '#fff'} w={2.6} down={i === 0} />
      </React.Fragment>
    ))}
  </>
);
