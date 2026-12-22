import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Thanks, FPS} from './Thanks';
import {loadVoice} from '../cue';
import {ShioriCard} from './ShioriCard';
// 台本・声は git に入れない：public/thanks/
const Root: React.FC = () =>
  React.createElement(React.Fragment, null, React.createElement(Composition, {id: 'ShioriCard', component: ShioriCard as any, fps: 30, width: 600, height: 600, durationInFrames: 30, defaultProps: {pose: 'rest', view: 0}}), React.createElement(Composition, {
    id: 'Thanks',
    component: Thanks as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 14000,
    defaultProps: {lines: [], chars: [], total: 14000, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('thanks', FPS, 2.5);
      return {durationInFrames: v.total, ...(props.vert ? {width: 1080, height: 1920} : {}), props: {...props, ...v}};
    },
  }));
registerRoot(Root);
