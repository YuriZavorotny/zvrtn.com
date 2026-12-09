import React from 'react';
import {Composition} from 'remotion';
import {Clip, Spec, FPS, W, H, hot} from './Clip';

const C = [W / 2, H / 2];
const at = (s: string, id: string, z: number, t: number): [number, number, number, number] => { const [x, y] = hot(s, id); return [t, x, y, z]; };

// Пейволл: тост на восьмом документе, модалка на десятом, тарифы, оплата, готово
const Limit: Spec = {
  start: [1500, 820], end: 12.6,
  pages: [{s: 'limit', at: 0}, {s: 'limit', at: 3.0, fade: true}, {s: 'plans', at: 5.4}, {s: 'pay', at: 7.9}, {s: 'ok', at: 10.1}],
  ovs: [{s: 'nd', id: 'TOAST', kind: 'toast', in: 0.5, out: 2.95}, {s: 'limit', id: 'M_LIM', kind: 'modal', in: 3.4, out: 5.35}],
  clicks: [{s: 'limit', id: 'bLim', at: 5.15}, {s: 'plans', id: 'bLite', at: 7.6}, {s: 'pay', id: 'bPay', at: 9.85}],
  cam: [[0, C[0], C[1], 1], at('nd', 'TOAST', 1, 0.5), at('nd', 'TOAST', 1.22, 2.4), at('limit', 'M_LIM', 1.0, 3.2), at('limit', 'M_LIM', 1.1, 4.8),
        [5.5, C[0], C[1], 1], at('plans', 'bLite', 1.18, 7.2), [7.9, C[0], C[1], 1], at('pay', 'bPay', 1.16, 9.5), [10.1, C[0], C[1], 1], [10.6, 1000, 560, 1.06], [12.6, 1000, 560, 1.06]],
};

// Триал: Try for free, модалка, старт, статус и счётчик дней
const Trial: Spec = {
  start: [1500, 900], end: 11.6,
  pages: [{s: 'plans', at: 0}, {s: 'trialOn', at: 4.35, fade: true}, {s: 'conTrial', at: 8.0}],
  ovs: [{s: 'trial', id: 'M_TRIAL', kind: 'modal', in: 2.15, out: 4.2}, {s: 'trialOn', id: 'POP', kind: 'pop', in: 5.0, out: 7.7}],
  clicks: [{s: 'plans', id: 'tLite', at: 2.0}, {s: 'trial', id: 'bStart', at: 4.05}],
  cam: [[0, C[0], C[1], 1], [0.4, C[0], C[1], 1], at('plans', 'bLite', 1.2, 1.8), [2.4, 1000, 598, 1.0], at('trial', 'M_TRIAL', 1.06, 3.8), [4.4, C[0], C[1], 1],
        [5.1, 1500, 260, 1.18], [7.4, 1500, 260, 1.2], [8.1, C[0], C[1], 1], at('conTrial', 'CBAN', 1.2, 9.4), at('conTrial', 'CBAN', 1.2, 11.6)],
};

// Конец триала: модалка, выбор плана, честный даунгрейд
const TrialEnd: Spec = {
  start: [1400, 900], end: 10.4,
  pages: [{s: 'expired', at: 0}, {s: 'choose', at: 3.25}],
  ovs: [{s: 'expired', id: 'M_EXP', kind: 'modal', in: 0.5, out: 3.15}, {s: 'down', id: 'M_DOWN', kind: 'modal', in: 5.65}],
  clicks: [{s: 'expired', id: 'bChoose', at: 3.0}, {s: 'choose', id: 'bFree', at: 5.5}],
  cam: [[0, C[0], C[1], 1], [0.5, 1000, 598, 1], at('expired', 'M_EXP', 1.1, 2.6), [3.4, C[0], C[1], 1], at('choose', 'bFree', 1.2, 5.1), [5.9, 1000, 598, 1.0],
        at('down', 'M_DOWN', 1.08, 8.0), at('down', 'M_DOWN', 1.08, 10.4)],
};

const CLIPS: Record<string, Spec> = {Limit, Trial, TrialEnd};
export const Root: React.FC = () => (
  <>
    {Object.entries(CLIPS).map(([id, spec]) => (
      <Composition key={id} id={id} component={Clip} defaultProps={{spec}} width={W} height={H} fps={FPS} durationInFrames={Math.round(spec.end * FPS)} />
    ))}
  </>
);
