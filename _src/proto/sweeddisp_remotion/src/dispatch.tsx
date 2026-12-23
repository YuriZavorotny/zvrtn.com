import React from 'react';
import {AbsoluteFill, Img, staticFile, useVideoConfig} from 'remotion';
import {at, C, Card, col, Cursor, Dots, Fonts, Head, Home, k, LateRow, len, Line, mix, OUT, P, Pill, Pin, PinI, press, Row, Sq, SqI, TX, useT, Windows, IO} from './lib';
const W = 2880, H = 1724, S0 = 2000 / W;
// on phones the camera is closer and follows the action: keys are [seconds, x, y, width]
type Key = [number, number, number, number];
const Stage: React.FC<{z: number; t: number; keys: Key[]; children: React.ReactNode}> = ({z, t, keys, children}) => { const {width} = useVideoConfig(), m = width < 1500;
  let s = S0 * mix(1, 1.28, z), x = mix(0, 630, z), y = mix(0, 175, z);
  if (m) { let c = keys[0]; for (let i = 1; i < keys.length; i++) { const q = k(t, keys[i][0] - 1, keys[i][0]); c = [0, mix(c[1], keys[i][1], q), mix(c[2], keys[i][2], q), mix(c[3], keys[i][3], q)]; } s = width / c[3]; x = c[1]; y = c[2]; }
  return <AbsoluteFill style={{background: '#fff'}}><Fonts /><div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: `scale(${s}) translate(${-x}px,${-y}px)`}}>{children}</div></AbsoluteFill>; };
const Base = () => <Img src={staticFile('dbase.png')} style={{position: 'absolute', left: 0, top: 0, width: W, height: H}} />;
const Panel: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', left: 2302, top: 222, width: 576, height: 1500, overflow: 'hidden', background: '#fff'}}><div style={{padding: '30px 30px 0 28px'}}>{children}</div><div style={{position: 'absolute', right: 12, top: 14, width: 8, height: 400, borderRadius: 4, background: '#e2e2e2'}} /></div>;
const MapL: React.FC<{children: React.ReactNode}> = ({children}) => <svg style={{position: 'absolute', left: 0, top: 126}} width={2298} height={H - 126} viewBox={`0 126 2298 ${H - 126}`}>{children}</svg>;
const LOOP1: P[] = [[600, 358], [600, 820], [261, 820], [261, 358], [600, 358]], LOOP2: P[] = [[941, 587], [1283, 587], [1283, 820], [941, 820], [941, 587]], LOOP3: P[] = [[430, 1051], [773, 1051], [773, 1507], [430, 1507], [430, 1051]];
const loop = (p: P[], t: number, d: number, o = 0) => at(p, (((t / d + o) % 1) + 1) % 1 * len(p));
const Shade = () => <div style={{position: 'absolute', inset: 0, borderRadius: 32, boxShadow: '0 30px 60px rgba(0,0,0,.34)'}} />;
const Rest: React.FC<{t: number; d: number; o: number; blue?: boolean}> = ({t, d, o, blue = true}) => <>
  <Pin x={172} y={280} f="#fff" o={o} /><Pin x={892} y={310} f={C.b} o={o} /><Pin x={1516} y={544} f="#fff" o={o} /><Pin x={1196} y={708} f="#fff" o={o} />
  <Pin x={312} y={716} f={C.k} o={o} /><Pin x={92} y={796} f={C.k} o={o} /><Pin x={444} y={828} f={C.k} o={o} /><Pin x={214} y={1600} f={C.g} o={o} /><Pin x={1860} y={1660} f={C.r} o={o} /><Pin x={2158} y={1398} f={C.k} ch="?" o={o} />
  <g opacity={o}><circle cx={934} cy={764} r={40} fill={C.k} /><text x={934} y={772} textAnchor="middle" fontFamily="Mont" fontWeight={600} fontSize={22} fill="#fff">12</text></g>
  <Sq x={86} y={484} f={C.g} o={o} /><Sq x={2076} y={914} f="#fff" o={o} />
  {[[LOOP1, C.y, 0], [LOOP2, C.b, .3], [LOOP3, C.y, .55]].filter((_, i) => blue || i !== 1).map(([p, f, q], i) => { const [x, y] = loop(p as P[], t, d, q as number); return <Sq key={i} x={x} y={y} f={f as string} o={o} />; })}</>;

/* 1. a problem comes to the dispatcher */
const RA: P[] = [[1113, 1279], [1560, 1279], [1795, 1279], [1795, 1507], [1283, 1507], [1283, 1279], [1420, 1279]];
export const ALERT_D = 16.2;
export const Alert: React.FC<{wide?: boolean}> = ({wide}) => { const t = useT();
  const z = wide ? 0 : k(t, 1.3, 2.9) * (1 - k(t, 14.7, 16.1)), stop = 2.4;
  const d = 307 + 140 * k(t, 0, stop, x => 1 - (1 - x) ** 1.6), [x, y] = at(RA, d), em = k(t, stop, stop + .35), row = k(t, 2.75, 3.4, OUT), sel = k(t, 4.75, 5.15) * (1 - k(t, 9.2, 9.7)), pop = k(t, 5.1, 5.75, OUT) * (1 - k(t, 9.1, 9.5));
  // the roving van: same card, another state
  const [bx, by] = loop(LOOP2, t, ALERT_D, 1 - 10.3 / ALERT_D), bs = k(t, 11, 11.4) * (1 - k(t, 14.4, 14.8)), bp = k(t, 11.1, 11.75, OUT) * (1 - k(t, 14.3, 14.7));
  const o = mix(1, .32, Math.max(sel, bs));
  const m1 = k(t, 3.4, 4.5), m2 = k(t, 6.2, 7.6), m3 = k(t, 9.4, 10.9), m4 = k(t, 11.5, 12.7);
  const cx = mix(mix(mix(mix(1980, 2560, m1), 2080, m2), bx + 6, m3), 1760, m4), cy = mix(mix(mix(mix(980, 384, m1), 1180, m2), by + 8, m3), 1010, m4);
  return <Stage z={z} t={t} keys={[[0, 860, 560, 1160], [4.1, 1720, 190, 1160], [5.9, 980, 330, 1160], [10.6, 540, 440, 1160], [15.9, 860, 560, 1160]]}><Base /><MapL><Rest t={t} d={ALERT_D} o={o} blue={false} /><Pin x={1200} y={1262} f={C.g} o={mix(1, .32, bs)} /><Pin x={1845} y={1440} f="#fff" o={mix(1, .32, bs)} /><Pin x={1500} y={1490} f="#fff" o={mix(1, .32, bs)} /><Home x={1113} y={1279} />
    <Line p={RA} from={447} to={447 + 763 * k(t, 5.1, 6, OUT)} c="#fff" w={10} o={sel} /><Line p={RA} to={447 * k(t, 4.8, 5.5, OUT)} c={C.g} w={10} o={sel} />
    <Sq x={bx} y={by} f={C.b} o={mix(1, .32, sel)} s={1 + .25 * press(t, 11)} />
    <Sq x={x} y={y} f={col(em, C.y, C.r)} ring={em > .2 ? (t - stop) / 2.4 : -1} s={1 + .25 * press(t, stop + .15)} /></MapL>
    {pop > 0 && <div style={{position: 'absolute', left: x - 320, top: y - 40 - 824, opacity: k(t, 5.1, 5.5, x => x) * (1 - k(t, 9.1, 9.5, x => x)), scale: String(mix(.94, 1, pop)), transformOrigin: '50% 100%'}}><Shade /><Card to="emerg" bar={k(t, 5.3, 6.6)} /></div>}
    {bp > 0 && <div style={{position: 'absolute', left: bx - 320, top: by + 40, opacity: k(t, 11.1, 11.5, x => x) * (1 - k(t, 14.3, 14.7, x => x)), scale: String(mix(.94, 1, bp)), transformOrigin: '50% 0'}}><Shade /><Card to="rove" bar={k(t, 11.3, 12.6)} who={['DC', 'Devon', 'Carter']} /></div>}
    <Panel><Head t="Alerts" n={t > 2.85 ? '3' : '2'} bg={C.r} c="#fff" s={1 + .28 * press(t, 2.95)} />
      <Row icon={<SqI f={C.r} />} a="Ralph Edwards" b="emergency" d="Mechanical issue" n="2/6" open={row} hi={sel} hov={k(t, 4.2, 4.4) * (1 - k(t, 6.4, 6.8))} />
      <LateRow a="Jacob Jones" b="17 minutes pickup delay" /><LateRow a="Darrell Steward" b="17 minutes late delivery" n="3/5" /><div style={{height: 24}} /><Windows /></Panel>
    <Cursor x={cx} y={cy} down={Math.max(press(t, 4.7), press(t, 11))} /></Stage>; };

/* 2. a trip built from pins */
const RB: P[] = [[1200, 1279], [1283, 1279], [1283, 1051], [1620, 1051], [1620, 1279], [1795, 1279], [1795, 1420]];
const A1 = 83 + 100, A2 = 83 + 228 + 337 + 120, A3 = len(RB);
const STOPS: [string, string, string, number, number, number][] = [['775 Rolling Green Rd.', '$24.26', '12:10 PM', 1318, 1196, 2.6], ['2099 Walnut Hill Ln.', '$31.80', '12:25 PM', 1655, 1186, 3.5], ['8502 Preston Rd.', '$18.40', '12:40 PM', 1830, 1436, 4.4]];
// opens from the dots of the selected group
const Menu: React.FC<{hov: boolean}> = ({hov}) => <div style={{position: 'absolute', left: 2452, top: 354, width: 396, background: '#fff', borderRadius: 16, padding: '10px 0', boxShadow: '0 4px 12px rgba(0,0,0,.14), 0 24px 60px rgba(0,0,0,.26)', zIndex: 20}}>
  {['Build a route', 'Assign a driver', 'Clear selection'].map((a, i) => <div key={a} style={{height: 72, display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', background: i === 0 && hov ? '#f2f2f2' : undefined}}>
    <svg width={32} height={32} viewBox="0 0 32 32" fill="none" stroke={C.k} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">{[<><circle cx={7} cy={25} r={4} /><circle cx={25} cy={7} r={4} /><path d="M11 25H20A5 5 0 0 0 20 15H12A5 5 0 0 1 12 7H21" /></>, <><circle cx={16} cy={10} r={6} /><path d="M5 28A11 9 0 0 1 27 28" /></>, <path d="M8 8L24 24M24 8L8 24" />][i]}</svg><span style={{...TX, fontSize: 26}}>{a}</span></div>)}</div>;
export const Trip: React.FC = () => { const t = useT();
  const z = k(t, .5, 2.1) * (1 - k(t, 14, 15.4)), asg = k(t, 7.8, 8.2), draw = k(t, 7.8, 9.1), menu = t >= 6.22 && t < 7.72, go = k(t, 9.2, 15.7, x => x < .12 ? x * x / .24 : x - .06) * 1.0;
  const d = go * A3 * 1.02, [x, y] = at(RB, d), n = STOPS.filter(s => t > s[5]).length, done = [A1, A2, A3 - 6].filter(a => d > a).length;
  const op = k(t, 2.7, 3.3, OUT);
  const pts: [number, number, number][] = [[0, 1700, 900], [2.45, 1322, 1168], [2.75, 1322, 1168], [3.35, 1660, 1158], [3.65, 1660, 1158], [4.25, 1834, 1408], [4.6, 1834, 1408], [5.9, 2826, 332], [6.45, 2826, 332], [7.1, 2600, 402], [7.95, 2600, 402], [9.3, 2150, 1060], [17, 2150, 1060]];
  let cx = pts[0][1], cy = pts[0][2]; for (let i = 1; i < pts.length; i++) { const q = k(t, i === 1 ? 1.2 : pts[i - 1][0], pts[i][0]); if (t >= pts[i - 1][0]) { cx = mix(pts[i - 1][1], pts[i][1], q); cy = mix(pts[i - 1][2], pts[i][2], q); } }
  const alt = k(t, 1.6, 2) * (1 - k(t, 4.8, 5.1));
  return <Stage z={z} t={t} keys={[[0, 1010, 560, 1060], [5.7, 1820, 190, 1060], [9.4, 1010, 560, 1060]]}><Base /><MapL><Rest t={t} d={15.4} o={mix(1, .32, asg)} /><Home x={1113} y={1279} />
    <Line p={RB} from={d} to={A3 * draw} c="#fff" w={10} /><Line p={RB} to={d} c={C.g} w={10} />
    {STOPS.map((s, i) => { const h = k(t, s[5], s[5] + .3, OUT), dn = k(d, [A1, A2, A3 - 6][i], [A1, A2, A3 - 6][i] + 30, x => x), cur = i === done; const f = asg < .5 ? col(h, C.k, C.y) : dn > 0 ? col(dn, C.y, C.g) : cur && t > 9.2 ? C.y : col(asg, C.y, '#ffffff'); return <Pin key={i} x={s[3]} y={s[4]} f={f} check={h * (1 - asg)} s={1 + .22 * press(t, s[5] + .1)} />; })}
    <Sq x={x} y={y} f={col(k(t, 8.6, 9.1), '#ffffff', C.y)} s={1 + .2 * press(t, 8.8)} /></MapL>
    <Panel><div style={{height: (48 + 28 + 64 + 32 * asg + n * 96 + 56) * op, overflow: 'hidden', opacity: k(op, .2, 1)}}><Head t="Selected" n={String(n)} bg={C.y} />
        <div style={{borderRadius: 16, overflow: 'hidden'}}><div style={{background: C.k, padding: '16px 16px', display: 'flex', alignItems: 'center', height: 64 + 32 * asg, boxSizing: 'border-box', position: 'relative'}}>
          <div style={{flex: 1, position: 'relative', height: 32 + 32 * asg}}><span style={{...TX, color: '#fff', position: 'absolute', opacity: 1 - k(asg, 0, .5)}}>#2 (11:00 AM - 01:00 PM)</span><div style={{position: 'absolute', opacity: k(asg, .5, 1)}}><div style={{...TX, color: '#fff'}}>Ralph Edwards</div><div style={{...TX, color: '#8f8f8a'}}>{t > 8.9 ? 'on the way' : 'idle'}</div></div></div>
          <Pill t={asg > .5 ? `${done}/3` : String(n)} bg="#4c4c47" c="#fff" /><span style={{width: 16}} /><span style={{padding: '12px 6px', borderRadius: 8, background: `rgba(255,255,255,${.22 * k(t, 5.8, 6) * (1 - k(t, 7.7, 7.75))})`, display: 'flex'}}><Dots c="#c9c9c4" /></span></div>
          <div style={{background: C.y}}>{STOPS.map((s, i) => { const a = k(t, s[5] + .1, s[5] + .5, OUT), dn = d > [A1, A2, A3 - 6][i]; return <div key={i} style={{height: 96 * a, overflow: 'hidden', opacity: a}}><div style={{padding: 16, height: 96, boxSizing: 'border-box', display: 'flex', gap: 16, borderTop: i ? '1px solid rgba(0,0,0,.08)' : undefined}}><div style={{width: 32}}><PinI f={dn ? C.g : asg < .5 ? C.k : i === done && t > 9.2 ? C.y : '#fff'} /></div><div><div style={TX}>{s[0]}</div><div style={{...TX, color: '#8a6800'}}>{s[1]}{asg > .5 ? (dn ? ' / ' : ' / ETA: ') + s[2] : ''}</div></div></div></div>; })}</div></div></div>
      <Head t="Alerts" n="2" bg={C.r} c="#fff" /><LateRow a="Jacob Jones" b="17 minutes pickup delay" /><LateRow a="Darrell Steward" b="17 minutes late delivery" n="3/5" /><div style={{height: 24}} /><Windows /></Panel>
    {alt > 0 && <div style={{position: 'absolute', left: cx + 44, top: cy + 34, ...TX, fontWeight: 600, background: C.k, color: '#fff', borderRadius: 10, padding: '6px 14px', opacity: alt}}>⌥ Alt</div>}
    {menu && <Menu hov={cx < 2790 && cy > 362 && cy < 436} />}
    <Cursor x={cx} y={cy} down={Math.max(...STOPS.map(s => press(t, s[5])), press(t, 6.2), press(t, 7.65))} /></Stage>; };
