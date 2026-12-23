import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Odoshi, FPS} from './Odoshi';
import {loadVoice} from '../cue';
import {ShioriCard} from '../thanks/ShioriCard';
// 台本・声は git に入れない：public/odoshi/
const Root: React.FC = () =>
  React.createElement(React.Fragment, null,
    React.createElement(Composition, {id: 'ShioriCard', component: ShioriCard as any, fps: 30, width: 600, height: 600, durationInFrames: 30, defaultProps: {pose: 'rest', view: 0.35, tone: 'indigo'}}),
    React.createElement(Composition, {
      id: 'Odoshi',
      component: Odoshi as any,
      fps: FPS,
      width: 1920,
      height: 1080,
      durationInFrames: 13000,
      defaultProps: {lines: [], chars: [], total: 13000, lint: false},
      calculateMetadata: async ({props}: any) => {
        const v = await loadVoice('odoshi', FPS, 2.5);
        return {durationInFrames: v.total, props: {...props, ...v}};
      },
    }),
    React.createElement(Composition, {
      id: 'OdoshiV',
      component: Odoshi as any,
      fps: FPS,
      width: 1080,
      height: 1920,
      durationInFrames: 13000,
      defaultProps: {lines: [], chars: [], total: 13000, lint: false, vert: true},
      calculateMetadata: async ({props}: any) => {
        const v = await loadVoice('odoshi', FPS, 2.5);
        return {durationInFrames: v.total, props: {...props, ...v}};
      },}));
registerRoot(Root);
