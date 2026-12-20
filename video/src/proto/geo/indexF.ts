import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {GEOF, FPS} from './Full';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/geo/
const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'GEOF',
    component: GEOF as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 2200,
    defaultProps: {lines: [], chars: [], total: 2200, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('geo', FPS, 1.8);
      return {durationInFrames: v.total, props: {...props, ...v}};
    },
  });
registerRoot(Root);
