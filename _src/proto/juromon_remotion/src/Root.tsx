import React from 'react';
import {Composition} from 'remotion';
import {Clip, Spec, FPS, W, H, hot} from './Clip';

const C = [W / 2, H / 2];
const at = (s: string, id: string, z: number, t: number): [number, number, number, number] => { const [x, y] = hot(s, id); return [t, x, y, z]; };

// Темп: наезд 1.2-1.3 с, удержание крупного плана 1.5-2 с, клик, отъезд 0.8 с. Зум 1.35-1.6, чтобы был заметен.
// Пейволл: тост на восьмом документе, модалка на десятом, тарифы, оплата, готово
const Limit: Spec = {
  start: [1500, 900], end: 19.2,
  pages: [{s: 'limit', at: 0}, {s: 'plans', at: 8.5}, {s: 'pay', at: 12.6}, {s: 'ok', at: 16.2}],
  ovs: [{s: 'nd', id: 'TOAST', kind: 'toast', in: 0.6, out: 4.4}, {s: 'limit', id: 'M_LIM', kind: 'modal', in: 5.0, out: 8.4}],
  clicks: [{s: 'limit', id: 'bLim', at: 8.25}, {s: 'plans', id: 'bLite', at: 12.35}, {s: 'pay', id: 'bPay', at: 15.95}],
  cam: [[0, C[0], C[1], 1], [1.0, C[0], C[1], 1], at('nd', 'TOAST', 1.6, 2.3), at('nd', 'TOAST', 1.6, 4.0), [4.9, C[0], C[1], 1],
        [5.4, 1000, 598, 1], at('limit', 'M_LIM', 1.45, 6.6), at('limit', 'M_LIM', 1.45, 8.3), [9.2, C[0], C[1], 1],
        [9.5, C[0], C[1], 1], at('plans', 'bLite', 1.6, 10.8), at('plans', 'bLite', 1.6, 12.4), [13.2, C[0], C[1], 1],
        [13.4, C[0], C[1], 1], at('pay', 'bPay', 1.5, 14.6), at('pay', 'bPay', 1.5, 16.0), [16.9, C[0], C[1], 1], [19.2, C[0], C[1], 1]],
};

// Триал: Try for free, модалка, старт, статус и счётчик дней
const Trial: Spec = {
  start: [1500, 950], end: 17.4,
  pages: [{s: 'plans', at: 0}, {s: 'trialOn', at: 7.0, fade: true}, {s: 'conTrial', at: 12.4}],
  ovs: [{s: 'trial', id: 'M_TRIAL', kind: 'modal', in: 3.35, out: 6.95}, {s: 'trialOn', id: 'POP', kind: 'pop', in: 7.8, out: 11.9}],
  clicks: [{s: 'plans', id: 'tLite', at: 3.2, link: true}, {s: 'trial', id: 'bStart', at: 6.8}],
  cam: [[0, C[0], C[1], 1], [0.6, C[0], C[1], 1], [1.9, 1126, 560, 1.6], [3.3, 1126, 560, 1.6], [4.2, 1000, 598, 1],
        [4.4, 1000, 598, 1], at('trial', 'M_TRIAL', 1.35, 5.5), at('trial', 'M_TRIAL', 1.35, 6.9), [7.8, C[0], C[1], 1],
        [8.2, C[0], C[1], 1], [9.4, 1500, 230, 1.6], [11.6, 1500, 230, 1.6], [12.4, C[0], C[1], 1],
        [12.9, C[0], C[1], 1], [14.1, 900, 150, 1.6], [16.0, 900, 150, 1.6], [16.8, C[0], C[1], 1], [17.4, C[0], C[1], 1]],
};

// Конец триала: модалка, выбор плана, честный даунгрейд
const TrialEnd: Spec = {
  start: [1500, 950], end: 15.4,
  pages: [{s: 'expired', at: 0}, {s: 'choose', at: 4.7}],
  ovs: [{s: 'expired', id: 'M_EXP', kind: 'modal', in: 0.6, out: 4.6}, {s: 'down', id: 'M_DOWN', kind: 'modal', in: 8.15}],
  clicks: [{s: 'expired', id: 'bChoose', at: 4.45, link: true}, {s: 'choose', id: 'bFree', at: 8.0}],
  cam: [[0, C[0], C[1], 1], [1.1, 1000, 598, 1], at('expired', 'M_EXP', 1.35, 2.4), at('expired', 'M_EXP', 1.35, 4.5), [5.4, C[0], C[1], 1],
        [5.6, C[0], C[1], 1], at('choose', 'bFree', 1.6, 6.8), at('choose', 'bFree', 1.6, 8.1), [8.9, 1000, 598, 1],
        [9.2, 1000, 598, 1], at('down', 'M_DOWN', 1.35, 10.4), at('down', 'M_DOWN', 1.35, 13.8), [14.6, C[0], C[1], 1], [15.4, C[0], C[1], 1]],
};

const CLIPS: Record<string, Spec> = {Limit, Trial, TrialEnd};
export const Root: React.FC = () => (
  <>
    {Object.entries(CLIPS).map(([id, spec]) => (
      <Composition key={id} id={id} component={Clip} defaultProps={{spec}} width={W} height={H} fps={FPS} durationInFrames={Math.round(spec.end * FPS)} />
    ))}
  </>
);
