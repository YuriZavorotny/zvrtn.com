import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import HOT from '../public/hot.json';

// Ролик из снятых экранов app.html: шаг = экран, на котором курсор едет к кнопке и кликает.
export type Step = {s: string; d: number; click?: string};
export const FPS = 30;
const ease = Easing.bezier(0.45, 0, 0.2, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MOVE = 0.9, XF = 0.35;
const H = HOT as Record<string, Record<string, number[]>>;

export const duration = (steps: Step[]) => Math.round(steps.reduce((a, b) => a + b.d, 0) * FPS) + Math.round(0.6 * FPS);

export const Clip: React.FC<{steps: Step[]}> = ({steps}) => {
  const f = useCurrentFrame(), t = f / FPS;
  const starts: number[] = []; steps.reduce((a, st) => (starts.push(a), a + st.d), 0);
  const end = starts[starts.length - 1] + steps[steps.length - 1].d;
  // курсор: стоит, затем за MOVE до конца шага едет к цели и кликает в конце шага
  const pts: [number, number, number][] = [];
  let cur: number[] = [1280, 900];
  steps.forEach((st, i) => {
    const c = st.click && H[st.s][st.click];
    const tEnd = starts[i] + st.d;
    pts.push([starts[i], cur[0], cur[1]]);
    if (c) { pts.push([tEnd - MOVE - 0.25, cur[0], cur[1]]); pts.push([tEnd - 0.25, c[0], c[1]]); cur = c; }
  });
  pts.push([end + 1, cur[0], cur[1]]);
  let x = pts[0][1], y = pts[0][2];
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, x0, y0] = pts[i], [t1, x1, y1] = pts[i + 1];
    if (t >= t0 && t <= t1) { const k = t1 === t0 ? 1 : ease((t - t0) / (t1 - t0)); x = x0 + (x1 - x0) * k; y = y0 + (y1 - y0) * k; break; }
    if (t > t1) { x = x1; y = y1; }
  }
  const clicks = steps.map((st, i) => (st.click ? starts[i] + st.d - 0.2 : -1)).filter((c) => c >= 0);
  const press = clicks.reduce((m, c) => Math.max(m, interpolate(f, [c * FPS - 3, c * FPS, c * FPS + 5], [0, 1, 0], cl)), 0);
  const loop = interpolate(t, [end, end + 0.5], [0, 1], {...cl, easing: ease});
  const cursorO = 1 - interpolate(t, [end - 0.4, end], [0, 1], cl);
  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
      {steps.map((st, i) => {
        const o = i === 0 ? 1 : interpolate(t, [starts[i], starts[i] + XF], [0, 1], {...cl, easing: ease});
        if (t < starts[i] - 0.01 && i > 0) return null;
        return <Img key={i} src={staticFile(`${st.s}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 2000, height: 1249, opacity: o}} />;
      })}
      {loop > 0 && <Img src={staticFile(`${steps[0].s}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 2000, height: 1249, opacity: loop}} />}
      {clicks.map((c) => {
        const p = interpolate(f, [c * FPS, c * FPS + 16], [0, 1], cl);
        if (p <= 0 || p >= 1) return null;
        return <div key={c} style={{position: 'absolute', left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: 'rgba(18,19,15,.18)', scale: String(0.3 + p * 1.1), opacity: 1 - out(p)}} />;
      })}
      <svg width="34" height="34" viewBox="0 0 24 24" style={{position: 'absolute', left: x - 5, top: y - 3, scale: String(1 - press * 0.12), opacity: cursorO, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.25))'}}>
        <path d="M5 2.5l13.5 12.2-6.1.6 3.6 7.2-2.7 1.3-3.5-7.3-4.8 4.2z" fill="#12130f" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};
