import React from 'react';
import {Composition} from 'remotion';
import {Clip, Step, duration, FPS} from './Clip';
// три ролика кейса: пейволл на лимите, старт триала, конец триала
const CLIPS: Record<string, Step[]> = {
  Limit: [{s: 'nd', d: 2.8}, {s: 'limit', d: 2.8, click: 'bLim'}, {s: 'plans', d: 2.6, click: 'bLite'}, {s: 'pay', d: 2.6, click: 'bPay'}, {s: 'ok', d: 3.0}],
  Trial: [{s: 'plans', d: 2.6, click: 'tLite'}, {s: 'trial', d: 2.8, click: 'bStart'}, {s: 'trialOn', d: 2.8}, {s: 'conTrial', d: 3.0}],
  TrialEnd: [{s: 'expired', d: 3.0, click: 'bChoose'}, {s: 'choose', d: 2.6, click: 'bFree'}, {s: 'down', d: 3.2}],
};
export const Root: React.FC = () => (
  <>
    {Object.entries(CLIPS).map(([id, steps]) => (
      <Composition key={id} id={id} component={Clip} defaultProps={{steps}} width={2000} height={1248} fps={FPS} durationInFrames={duration(steps)} />
    ))}
  </>
);
