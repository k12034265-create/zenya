import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MEDF, FPS} from './Full';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/med/
const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'MEDF',
    component: MEDF as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 1900,
    defaultProps: {lines: [], chars: [], total: 1900, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('med', FPS, 1.6);
      return {durationInFrames: v.total, props: {...props, ...v}};
    },
  });
registerRoot(Root);
