import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {SCROLLL, FPS} from './Long';
import {loadVoice} from '../cue';
// 長い版。台本・声・キーワード時刻は git に入れない：public/scrollL/
const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'SCROLLL',
    component: SCROLLL as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 6000,
    defaultProps: {lines: [], chars: [], total: 6000, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('scrollL', FPS, 1.8);
      return {durationInFrames: v.total, props: {...props, ...v}};
    },
  });
registerRoot(Root);
