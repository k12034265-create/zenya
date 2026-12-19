import React from 'react';
import {Composition} from 'remotion';
import {Sky, FPS} from './Sky';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/sky/（timeline.json・chars.json・NNN.wav・bgm.m4a）
export const SkyRoot: React.FC = () => (
  <Composition
    id="Sky"
    component={Sky as any}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={1800}
    defaultProps={{lines: [], chars: [], total: 1800, lint: false}}
    calculateMetadata={async ({props}) => {
      const v = await loadVoice('sky', FPS);
      return {durationInFrames: v.total, props: {...props, ...v}};
    }}
  />
);
