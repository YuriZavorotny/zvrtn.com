import React from 'react';
import {Composition} from 'remotion';
import {Dash, DASH_SEC} from './Dash';
import {Rep, REP_SEC} from './Rep';
import {Charts, CHARTS_SEC} from './Charts';
import {Wf, WF_SEC} from './Wf';
import {Intro, INTRO_SEC} from './Intro';
import {Hero, HERO_SEC} from './Hero';
import {FPS} from './ui';
export const Root: React.FC = () => (
  <>
    <Composition id="SweedDash" component={Dash} durationInFrames={Math.round(DASH_SEC * FPS)} fps={FPS} width={2000} height={1196} />
    <Composition id="SweedRep" component={Rep} durationInFrames={Math.round(REP_SEC * FPS)} fps={FPS} width={2000} height={1196} />
    <Composition id="SweedCharts" component={Charts} durationInFrames={Math.round(CHARTS_SEC * FPS)} fps={FPS} width={2000} height={1196} />
    <Composition id="SweedWf" component={Wf} durationInFrames={Math.round(WF_SEC * FPS)} fps={FPS} width={2000} height={1196} />
    <Composition id="SweedIntro" component={Intro} durationInFrames={Math.round(INTRO_SEC * FPS)} fps={FPS} width={2000} height={1196} />
    <Composition id="SweedHero" component={Hero} durationInFrames={Math.round(HERO_SEC * FPS)} fps={FPS} width={2000} height={1196} />
  </>
);
