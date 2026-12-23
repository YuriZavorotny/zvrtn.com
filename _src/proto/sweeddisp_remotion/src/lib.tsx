import React from 'react';
import {Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
export const IO = Easing.bezier(0.65, 0, 0.35, 1), OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const useT = () => useCurrentFrame() / useVideoConfig().fps;
// 0..1 between a and b seconds
export const k = (t: number, a: number, b: number, e = IO) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const mix = (a: number, b: number, x: number) => a + (b - a) * x;
export const col = (x: number, a: string, b: string) => interpolateColors(x, [0, 1], [a, b]);
export const C = {k: '#14140f', y: '#ffbf00', r: '#f0264b', g: '#56b870', b: '#0ca9d9', w: '#ffffff'};
export type P = [number, number];
export const len = (p: P[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
export const at = (p: P[], d: number): P => { let r = Math.max(0, d); for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (r <= l) return [mix(p[i - 1][0], p[i][0], r / l), mix(p[i - 1][1], p[i][1], r / l)]; r -= l; } return p[p.length - 1]; };
export const Line: React.FC<{p: P[]; from?: number; to: number; c: string; w: number; o?: number}> = ({p, from = 0, to, c, w, o = 1}) => {
  const L = len(p); if (to - from <= .5) return null;
  if (c === '#fff') return <g opacity={o}>{[[C.k, w + 8], [c, w]].map(([f, q]) => <polyline key={f} points={p.map(z => z.join(',')).join(' ')} fill="none" stroke={f as string} strokeWidth={q} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${to - from} ${L * 2}`} strokeDashoffset={-from} />)}</g>;
  return <polyline points={p.map(q => q.join(',')).join(' ')} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={o} strokeDasharray={`${to - from} ${L * 2}`} strokeDashoffset={-from} />;
};
export const Fonts = () => <style>{[400, 500, 600, 700].map(w => `@font-face{font-family:Mont;font-weight:${w};src:url(${staticFile(`montserrat-latin-${w}-normal.woff2`)})}`).join('') + [400, 600, 700].map(w => `@font-face{font-family:Spart;font-weight:${w};src:url(${staticFile(`spartan-latin-${w}-normal.woff2`)})}`).join('')}</style>;

export const Cursor: React.FC<{x: number; y: number; down?: number; s?: number}> = ({x, y, down = 0, s = 2.6}) => <div style={{position: 'absolute', left: x, top: y, zIndex: 50}}>
  <div style={{position: 'absolute', left: -34, top: -34, width: 68, height: 68, borderRadius: 99, background: 'rgba(20,20,15,.22)', scale: String(mix(.3, 1, down)), opacity: down * .9}} />
  <svg width={16 * s} height={22 * s} viewBox="0 0 16 22" style={{position: 'absolute', left: -2, top: -2, scale: String(1 - down * .1), transformOrigin: '0 0', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,.3))'}}><path d="M1 1v16.5l4.2-4 2.8 6.6 3-1.3-2.8-6.4H14z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg></div>;
// a short press: up at c-.12, down at c, released at c+.3
export const press = (t: number, c: number) => k(t, c - .1, c, OUT) * (1 - k(t, c + .08, c + .4));

export const Pin: React.FC<{x: number; y: number; f: string; check?: number; ch?: string; badge?: boolean; o?: number; s?: number}> = ({x, y, f, check = 0, ch, badge, o = 1, s = 1}) =>
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}><path d="M0 0C0 0-21-22-21-38A21 21 0 1 1 21-38C21-22 0 0 0 0Z" transform="translate(0,-2)" fill={f} stroke={C.k} strokeWidth={6} strokeLinejoin="round" />
    {check > 0 && <><circle cx={0} cy={-39} r={12 * check} fill={C.k} /><path d="M-5-39l4 4 7-8" fill="none" stroke={C.y} strokeWidth={3.4} opacity={check} /></>}
    {ch && <text x={0} y={-31} textAnchor="middle" fontFamily="Mont" fontWeight={700} fontSize={22} fill="#fff">{ch}</text>}
    {badge && <><circle cx={20} cy={-60} r={18} fill="#fff" stroke={C.k} strokeWidth={4} /><rect x={18} y={-70} width={4} height={12} rx={2} fill={C.k} /><circle cx={20} cy={-52} r={2.6} fill={C.k} /></>}</g>;
export const Sq: React.FC<{x: number; y: number; f: string; o?: number; ring?: number; s?: number; badge?: boolean}> = ({x, y, f, o = 1, ring = -1, s = 1, badge}) =>
  <g transform={`translate(${x},${y})`} opacity={o}>{ring >= 0 && [0, .5].map(d => { const w = ring - d; if (w < 0) return null; const r = w % 1, e = 1 - (1 - r) ** 2; return <circle key={d} r={mix(24, 130, e)} fill={C.r} fillOpacity={.08 * (1 - r)} stroke={C.r} strokeWidth={mix(5, 2, r)} strokeOpacity={.5 * (1 - r)} />; })}
    <g transform={`scale(${s})`}><rect x={-20.5} y={-20.5} width={41} height={41} rx={4} fill={f} stroke={C.k} strokeWidth={7} />
      {badge && <g transform="translate(20,-20)"><circle r={18} fill="#fff" stroke={C.k} strokeWidth={4} /><rect x={-2} y={-10} width={4} height={12} rx={2} fill={C.k} /><circle cy={7} r={2.6} fill={C.k} /></g>}</g></g>;
export const Home: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => <g transform={`translate(${x},${y})`} opacity={o}><circle r={40} fill="#1f7470" /><path d="M-15-1L0-15L15-1M-10-5V13H10V-5" fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" /><path d="M-3 13V4H4V13" fill="none" stroke="#fff" strokeWidth={3} /></g>;

/* ---------- dispatch panel ---------- */
const T: React.CSSProperties = {fontFamily: 'Mont', fontWeight: 500, fontSize: 24, lineHeight: '32px', color: C.k, whiteSpace: 'nowrap'};
const Dots: React.FC<{c?: string}> = ({c = '#a9a9a9'}) => <svg width={34} height={8} style={{flex: 'none'}}>{[4, 17, 30].map(x => <circle key={x} cx={x} cy={4} r={4} fill={c} />)}</svg>;
const Pill: React.FC<{t: string; bg?: string; c?: string}> = ({t, bg = '#e6e6e6', c = C.k}) => <span style={{...T, background: bg, color: c, borderRadius: 16, padding: '0 9px', fontVariantNumeric: 'tabular-nums'}}>{t}</span>;
export const Head: React.FC<{t: string; n: string; bg?: string; c?: string; s?: number}> = ({t, n, bg = '#f2f2f2', c = C.k, s = 1}) => <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 48, marginBottom: 28}}><span style={{...T, fontWeight: 700, fontSize: 32}}>{t}</span><span style={{...T, minWidth: 48, height: 48, lineHeight: '48px', borderRadius: 24, textAlign: 'center', padding: n.length > 1 ? '0 14px' : 0, boxSizing: 'border-box', background: bg, color: c, scale: String(s)}}>{n}</span></div>;
const Late = ({c = C.y}) => <svg width={32} height={32}><circle cx={16} cy={16} r={16} fill={c} /><rect x={14} y={6} width={4} height={13} rx={2} fill="#fff" /><circle cx={16} cy={24} r={2.6} fill="#fff" /></svg>;
export const SqI: React.FC<{f: string}> = ({f}) => <svg width={32} height={32}><rect x={5.5} y={5.5} width={21} height={21} rx={3} fill={f} stroke={C.k} strokeWidth={5} /></svg>;
export const PinI: React.FC<{f: string}> = ({f}) => <svg width={32} height={34} viewBox="-26 -64 52 66"><path d="M0-2C0-2-20-23-20-39A20 20 0 1 1 20-39C20-23 0-2 0-2Z" fill={f} stroke={C.k} strokeWidth={7} /></svg>;
// open: 0..1 reveals the row (height and margin), hi: selected yellow
export const Row: React.FC<{icon: React.ReactNode; a: string; b?: string; bc?: string; d?: string; n?: string; open?: number; hi?: number; hov?: number}> = ({icon, a, b, bc = '#a9a9a9', d, n, open = 1, hi = 0, hov = 0}) => {
  const h = 32 + (b ? 32 : 0) + (d ? 40 : 0) + 32;
  return <div style={{height: h * open, marginBottom: 32 * open, opacity: open > .999 ? 1 : k(open, .35, 1, x => x), overflow: open > .999 ? 'visible' : 'hidden', borderRadius: 16}}><div style={{height: h, boxSizing: 'border-box', padding: 16, borderRadius: 16, background: hi > 0 ? col(hi, '#f2f2f2', C.y) : col(hov, '#f2f2f2', '#e7e7e7'), display: 'flex', gap: 16}}>
    <div style={{width: 32, flex: 'none'}}>{icon}</div><div style={{flex: 1}}><div style={{display: 'flex', alignItems: 'center', gap: 16}}><span style={{...T, flex: 1}}>{a}</span>{n && <Pill t={n} />}<Dots c={hi > .5 ? '#7a5c00' : undefined} /></div>
      {b && <div style={{...T, color: hi > 0 && bc === '#a9a9a9' ? col(hi, '#a9a9a9', '#7a5c00') : bc}}>{b}</div>}{d && <div style={{...T, marginTop: 8}}>{d}</div>}</div></div></div>;
};
export const LateRow: React.FC<{a: string; b: string; n?: string; open?: number; hi?: number}> = p => <Row icon={<Late />} {...p} />;
const Box = () => <svg width={32} height={32}><rect x={1.5} y={1.5} width={29} height={29} rx={6} fill="#fff" stroke="#1f7470" strokeWidth={2} /></svg>;
export const Windows = () => <><Head t="Dispatch" n="71" />
  <Row icon={<Box />} a="#2 (11:00 AM - 01:00 PM)" b="current / closed" bc={C.g} n="55/56" /><Row icon={<Box />} a="ASAP" b="open" bc="#f0b000" n="3/4" /><Row icon={<Box />} a="#3 (01:00 PM - 03:00 PM)" b="full / closed" bc={C.r} n="3/4" /><Row icon={<Box />} a="#4 (03:00 PM - 05:00 PM)" b="open" bc="#f0b000" n="4/4" />
  <div style={{height: 24}} /><Head t="Orders" n="250" />{[['Approval', '5'], ['Packing', '8'], ['Ready for dispatch', '91']].map(([a, b]) => <div key={a} style={{height: 64, background: C.k, borderRadius: 16, marginBottom: 12, display: 'flex', alignItems: 'center', padding: '0 24px 0 16px', gap: 16}}><svg width={32} height={32}><rect x={2} y={2} width={28} height={28} rx={4} fill="none" stroke="#8f8f8a" strokeWidth={3} /><path d="M16 9V23M9 16H23" stroke="#8f8f8a" strokeWidth={3} /></svg><span style={{...T, color: '#fff', flex: 1}}>{a}</span><span style={{...T, color: '#fff'}}>{b}</span></div>)}</>;
export {T as TX, Dots, Pill};

/* ---------- courier card ---------- */
export type CS = {pill: string; bg: string; fg: string; bd: string; line: string; segs: [number, string][]; a: string; b: string};
const GR = '#5a5a56';
export const CARD: Record<string, CS> = {
  idle: {pill: 'IDLE', bg: '#fff', fg: C.k, bd: '#fff', line: '1 hour 46 minutes in status', segs: [[.68, '#fff'], [.32, GR]], a: '09:00 AM', b: '11:30 AM'},
  way: {pill: 'ON THE WAY', bg: C.y, fg: C.k, bd: C.y, line: '7 minutes late', segs: [[.3, C.g], [.21, C.y], [.21, GR], [.05, GR], [.2, GR]], a: '09:12 AM', b: 'ETA: 10:34 AM'},
  stop: {pill: 'STOPPED', bg: C.k, fg: '#fff', bd: '#9a9a96', line: '20 minutes in status', segs: [[1, C.k]], a: '10:33 AM', b: ''},
  emerg: {pill: 'EMERGENCY', bg: C.r, fg: '#fff', bd: C.r, line: '3 minutes in status', segs: [[1, C.r]], a: '10:04 AM', b: ''},
  rove: {pill: 'ROVE', bg: C.b, fg: '#fff', bd: C.b, line: '12 minutes left', segs: [[1, C.b]], a: '10:04 AM', b: '10:46 AM'},
  ret: {pill: 'RETURNING', bg: C.g, fg: '#fff', bd: C.g, line: 'In time', segs: [[.3, C.g], [.21, C.g], [.21, C.g], [.05, C.g], [.2, C.y]], a: '09:12 AM', b: 'ETA: 10:34 AM'},
};
const CardTop: React.FC<{s: CS; x: number}> = ({s, x}) => <div style={{position: 'absolute', inset: 0}}>
  <div style={{...T, position: 'absolute', right: 32, top: 32, height: 48, lineHeight: '44px', padding: '0 15px', boxSizing: 'border-box', borderRadius: 24, border: `2px solid ${s.bd}`, background: s.bg, color: s.fg}}>{s.pill}</div>
  <div style={{...T, position: 'absolute', left: 0, right: 0, top: 176, textAlign: 'center', color: '#fff'}}>{s.line}</div>
  <div style={{position: 'absolute', left: 32, right: 32, top: 224, height: 8, display: 'flex', gap: 8}}>{s.segs.map(([w, c], i) => <div key={i} style={{flex: `${w * 100} 0 0`, borderRadius: 4, background: GR, overflow: 'hidden', border: c === C.k ? '2px solid #9a9a96' : undefined, boxSizing: 'border-box'}}>{c !== C.k && <div style={{height: '100%', width: `${100 * k(x, i / s.segs.length * .7, i / s.segs.length * .7 + .3 + .7 / s.segs.length * .6, OUT)}%`, background: c, borderRadius: 4}} />}</div>)}</div>
  <div style={{...T, position: 'absolute', left: 32, top: 248, color: '#fff'}}>{s.a}</div><div style={{...T, position: 'absolute', right: 32, top: 248, color: '#fff'}}>{s.b}</div></div>;
// from -> to with x 0..1
export const Card: React.FC<{from?: string; to: string; x?: number; bar?: number; who?: [string, string, string]}> = ({from, to, x = 1, bar = 1, who}) => <div style={{position: 'relative', width: 640, height: 824, borderRadius: 32, overflow: 'hidden', background: C.k}}>
  <Img src={staticFile('sweed-cp-way.png')} style={{position: 'absolute', left: 0, top: 0, width: 640}} />
  {(to === 'idle' || from === 'idle') && <Img src={staticFile('sweed-cp-idle.png')} style={{position: 'absolute', left: 0, top: 0, width: 640, opacity: to === 'idle' ? k(x, .2, .9) : 1 - k(x, .2, .9)}} />}
  <div style={{position: 'absolute', left: 400, right: 3, top: 3, height: 120, background: '#13130e'}} /><div style={{position: 'absolute', left: 3, right: 3, top: 160, height: 136, background: '#13130e'}} />
  {who && <div style={{position: 'absolute', left: 3, top: 3, width: 400, height: 124, background: '#13130e'}}><div style={{...T, position: 'absolute', left: 25, top: 25, width: 86, height: 86, lineHeight: '86px', borderRadius: 99, background: '#3b3b37', color: '#8f8f8a', textAlign: 'center', fontSize: 32}}>{who[0]}</div><div style={{...T, position: 'absolute', left: 141, top: 28, color: '#fff', fontWeight: 600, fontSize: 32, lineHeight: '40px'}}>{who[1]}<br />{who[2]}</div></div>}
  {from && x < 1 && <div style={{position: 'absolute', inset: 0, opacity: 1 - k(x, 0, .45), translate: `0 ${-10 * x}px`}}><CardTop s={CARD[from]} x={1} /></div>}
  <div style={{position: 'absolute', inset: 0, opacity: from ? k(x, .35, 1) : 1, translate: `0 ${from ? 12 * (1 - x) : 0}px`}}><CardTop s={CARD[to]} x={bar} /></div></div>;
