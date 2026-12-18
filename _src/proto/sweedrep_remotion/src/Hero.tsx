import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FPS} from './ui';
import {Dash} from './Dash';
import {Wf, WF_PATH} from './Wf';

// Шапка: дашборд прорисовался, курсор кликает Marketing, дальше Workflows до готовых драфтов.
const CLICK = 2.6, SW = 2.72, WF_END = 11.6;
export const HERO_SEC = SW + WF_END;
const MK: [number, number] = [96, 331];
const DPATH: [number, number, number][] = [[0, 900, 700], [1.5, 900, 700], [2.4, MK[0], MK[1]], [5, MK[0], MK[1]]];
const WPATH: [number, number, number][] = [[0, MK[0], MK[1]], [0.6, MK[0], MK[1]], ...WF_PATH.filter((p) => p[0] >= 2.1)];
export const Hero: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  if (t < SW) return <Dash tt={Math.min(t, 1.8)} ct={t} path={DPATH} clicks={[CLICK]} />;
  return <Wf tt={t - SW} path={WPATH} />;
};
