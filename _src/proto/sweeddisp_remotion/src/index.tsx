import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Alert, ALERT_D, Trip} from './dispatch';
import {Duo, DuoM, DUR} from './duo';
import {CLIPS} from './phones';
registerRoot(() => <><Composition id="alert" component={Alert} width={2000} height={1196} fps={60} durationInFrames={Math.round(ALERT_D * 60)} /><Composition id="trip" component={Trip} width={2000} height={1196} fps={60} durationInFrames={Math.round(15.4 * 60)} />
  <Composition id="alertm" component={Alert} width={1000} height={1000} fps={60} durationInFrames={Math.round(ALERT_D * 60)} /><Composition id="tripm" component={Trip} width={1000} height={1000} fps={60} durationInFrames={Math.round(15.4 * 60)} />
  <Composition id="alertw" component={Alert} defaultProps={{wide: true}} width={2000} height={1196} fps={60} durationInFrames={Math.round(ALERT_D * 60)} />
  <Composition id="duo" component={Duo} width={2000} height={1126} fps={60} durationInFrames={DUR * 60} /><Composition id="duom" component={DuoM} width={1000} height={1040} fps={60} durationInFrames={DUR * 60} />
  {CLIPS.map(([n, Cm, d]) => <Composition key={n} id={'p-' + n} component={Cm} width={600} height={1300} fps={60} durationInFrames={Math.round(d * 60)} />)}</>);
