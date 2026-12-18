import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from './ui';
import {Dash} from './Dash';
import {Wf, WF_PATH} from './Wf';

// Шапка: дашборд прорисовался, курсор кликает Marketing, дальше Workflows до готовых драфтов.
const SLOW = 0.7, LOADED = 1.8 / SLOW, HOLD = 1.6;
const CLICK = LOADED + HOLD + 1.0, SW = CLICK + 0.12, WF_END = 11.6;
export const HERO_SEC = SW + WF_END;
const MK: [number, number] = [96, 331];
const DPATH: [number, number, number][] = [[0, 900, 700], [LOADED + HOLD, 900, 700], [CLICK - 0.15, MK[0], MK[1]], [CLICK + 2, MK[0], MK[1]]];
const WPATH: [number, number, number][] = [[0, MK[0], MK[1]], [0.6, MK[0], MK[1]], ...WF_PATH.filter((p) => p[0] >= 2.1)];
export const Hero: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const ext = <div style={{position: 'absolute', left: 0, top: 1196, width: 220 * 2000 / 1440, height: 60, background: '#0d4660'}} />;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {t < SW ? <Dash tt={Math.min(t * SLOW, 1.8)} ct={t} path={DPATH} clicks={[CLICK]} /> : <Wf tt={t - SW} path={WPATH} />}
      {ext}
    </AbsoluteFill>
  );
};
