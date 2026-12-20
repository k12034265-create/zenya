import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {WX10, FPS} from './Full10';
import {loadVoice} from '../cue';
// 台本・声・写真・BGMは git に入れない：public/wx10/
const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'WX10',
    component: WX10 as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 17000,
    defaultProps: {lines: [], chars: [], total: 17000, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('wx10', FPS, 3.5);
      return {durationInFrames: v.total, props: {...props, ...v}};
    },
  });
registerRoot(Root);
