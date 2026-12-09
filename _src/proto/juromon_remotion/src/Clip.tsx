import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import HOTJ from '../public/hot.json';

// Движок роликов кейса монетизации Juro. Кадр 2000x1196 (вьюпорт 1440x861), 60 fps.
// Экраны снимает juromon_src/shot.py: <s>.png без оверлеев и <s>_ov.png только с модалкой/тостом/поповером.
export const FPS = 60, W = 2000, H = 1196;
const HOT = HOTJ as Record<string, Record<string, number[]>>;
export const hot = (s: string, id: string) => HOT[s][id];
const io = Easing.bezier(0.65, 0, 0.35, 1);
const outE = Easing.bezier(0.16, 1, 0.3, 1);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const k = (t: number, a: number, b: number, e = io) => interpolate(t, [a, b], [0, 1], {...cl, easing: e});

export type Page = {s: string; at: number; fade?: boolean};             // смена экрана: сдвиг (или мягкая смена состояния)
export type Ov = {s: string; in: number; out?: number; kind: 'modal' | 'toast' | 'pop'; id: string};
export type Click = {s: string; id: string; at: number; link?: boolean}; // link: текстовая ссылка, без подсветки нажатия               // клик по кнопке экрана s
export type Cam = [number, number, number, number];                    // [t, cx, cy, zoom]
export type Spec = {end: number; pages: Page[]; ovs: Ov[]; clicks: Click[]; cam: Cam[]; start: number[]};

const camAt = (cam: Cam[], t: number) => {
  let c = cam[0];
  for (let i = 0; i < cam.length - 1; i++) {
    const [t0, x0, y0, z0] = cam[i], [t1, x1, y1, z1] = cam[i + 1];
    if (t >= t0 && t <= t1) { const e = k(t, t0, t1); return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e, z0 + (z1 - z0) * e]; }
    if (t > t1) c = cam[i + 1];
  }
  return [c[1], c[2], c[3]];
};

const Full: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
  <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, ...style}} />
);

export const Clip: React.FC<{spec: Spec}> = ({spec}) => {
  const f = useCurrentFrame(), t = f / FPS;
  const {pages, ovs, clicks, cam, end} = spec;
  // камера
  let [cx, cy, z] = camAt(cam, t);
  cx = Math.min(Math.max(cx, W / (2 * z)), W - W / (2 * z));
  cy = Math.min(Math.max(cy, H / (2 * z)), H - H / (2 * z));
  const tf = `translate(${W / 2}px, ${H / 2}px) scale(${z}) translate(${-cx}px, ${-cy}px)`;

  // курсор: едет к каждой кнопке за 0.8 с до клика
  let px = spec.start[0], py = spec.start[1];
  let prev: [number, number, number] = [0, px, py];
  for (const c of clicks) {
    const [x, y] = hot(c.s, c.id);
    const t0 = Math.max(prev[0], c.at - 0.85), t1 = c.at - 0.06;
    if (t < t0) break;
    const e = k(t, t0, t1);
    px = prev[1] + (x - prev[1]) * e; py = prev[2] + (y - prev[2]) * e;
    prev = [c.at, x, y];
  }
  const press = clicks.reduce((m, c) => Math.max(m, interpolate(t, [c.at - 0.06, c.at, c.at + 0.12], [0, 1, 0], cl)), 0);
  const curO = 1 - k(t, end - 0.5, end - 0.15);

  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: '0 0', transform: tf}}>
        {pages.map((p, i) => {
          const next = pages[i + 1];
          if (next && t > next.at + 0.6) return null;
          if (t < p.at && i > 0) return null;
          const a = i === 0 ? 1 : k(t, p.at, p.at + 0.55, outE);
          const leave = next && !next.fade ? k(t, next.at, next.at + 0.55, outE) : 0;
          const x = p.fade || i === 0 ? 0 : (1 - a) * W * 0.14;
          return (
            <div key={i} style={{position: 'absolute', inset: 0, transform: `translateX(${x - leave * W * 0.05}px)`, opacity: p.fade ? a : Math.min(1, a * 1.6),
              boxShadow: i > 0 && !p.fade && a < 1 ? `-30px 0 60px rgba(0,0,0,${0.18 * (1 - a)})` : 'none'}}>
              <Full src={`${p.s}.png`} />
              {leave > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(20,20,22,${0.12 * leave})`}} />}
            </div>
          );
        })}
        {ovs.map((o, i) => {
          if (t < o.in) return null;
          const a = k(t, o.in, o.in + 0.42, outE) * (o.out ? 1 - k(t, o.out, o.out + 0.22) : 1);
          if (a <= 0) return null;
          const [ox, oy] = hot(o.s, o.id);
          let tr = '';
          if (o.kind === 'modal') tr = `translate(${ox}px,${oy}px) scale(${0.94 + 0.06 * a}) translate(${-ox}px,${-oy + (1 - a) * 18}px)`;
          if (o.kind === 'toast') tr = `translateY(${(1 - a) * 90}px)`;
          if (o.kind === 'pop') tr = `translate(${ox}px,${oy - 120}px) scale(${0.96 + 0.04 * a}) translate(${-ox}px,${-oy + 120 - (1 - a) * 10}px)`;
          return (
            <React.Fragment key={i}>
              {o.kind === 'modal' && <div style={{position: 'absolute', inset: 0, background: 'rgba(30,30,32,.38)', opacity: a}} />}
              <Full src={`${o.s}_ov.png`} style={{opacity: Math.min(1, a * 1.4), transform: tr}} />
            </React.Fragment>
          );
        })}
        {/* нажатие: затемнение кнопки и круг */}
        {clicks.map((c, i) => {
          const [x, y, w, h] = hot(c.s, c.id);
          const fl = interpolate(t, [c.at - 0.04, c.at + 0.02, c.at + 0.25], [0, 1, 0], cl);
          const p = interpolate(t, [c.at, c.at + 0.45], [0, 1], cl);
          return (
            <React.Fragment key={i}>
              {fl > 0 && !c.link && <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 7, background: `rgba(0,0,0,${0.14 * fl})`}} />}
              {p > 0 && p < 1 && <div style={{position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: 'rgba(18,19,15,.16)',
                transform: `scale(${0.3 + p * 1.1})`, opacity: 1 - outE(p)}} />}
            </React.Fragment>
          );
        })}
        <svg width="36" height="36" viewBox="0 0 24 24" style={{position: 'absolute', left: px - 6, top: py - 4, opacity: curO,
          transform: `scale(${(1 - press * 0.14) / z})`, transformOrigin: '6px 4px', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.28))'}}>
          <path d="M5 2.5l13.5 12.2-6.1.6 3.6 7.2-2.7 1.3-3.5-7.3-4.8 4.2z" fill="#12130f" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
      {/* бесшовный цикл: в конце возвращаемся к первому кадру */}
      <Full src={`${pages[0].s}.png`} style={{opacity: k(t, end - 0.5, end)}} />
    </AbsoluteFill>
  );
};
