import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {VOICEF, FPS} from './Full';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻・画面の文は git に入れない：public/voice/
const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'VOICEF',
    component: VOICEF as any,
    fps: FPS,
    width: 1920,
    height: 1080,
    durationInFrames: 3200,
    defaultProps: {lines: [], chars: [], total: 3200, extra: null, lint: false},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('voice', FPS, 1.8);
      const extra = await (await fetch(staticFile('voice/extra.json'))).json();
      return {durationInFrames: v.total, props: {...props, ...v, extra}};
    },
  });
registerRoot(Root);
