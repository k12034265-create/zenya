import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SCROLLF, FPS} from './Full';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/scroll/
const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'SCROLLF',
    component: SCROLLF as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 2100,
    defaultProps: {lines: [], chars: [], total: 2100, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('scroll', FPS, 1.8);
      return {durationInFrames: v.total, props: {...props, ...v}};
    },
  });
registerRoot(Root);
