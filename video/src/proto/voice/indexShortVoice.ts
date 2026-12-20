import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {FPS} from './Full';
import {ShortVoice, SHORT_FRAMES} from './ShortVoice';
import {loadVoice} from '../cue';
import {ThumbComps} from './ThumbVoice';
const Root: React.FC = () =>
  React.createElement(React.Fragment, null, React.createElement(ThumbComps), React.createElement(Composition, {
    id: 'VOICESHORT',
    component: ShortVoice as any,
    fps: FPS,
    width: 1080,
    height: 1920,
    durationInFrames: SHORT_FRAMES,
    defaultProps: {lines: [], chars: [], total: 3200, extra: null},
    calculateMetadata: async ({props}: any) => {
      const v = await loadVoice('voice', FPS, 1.8);
      const extra = await (await fetch(staticFile('voice/extra.json'))).json();
      return {props: {...props, ...v, extra}};
    },
  }));
registerRoot(Root);
