import React from 'react';
import {Composition} from 'remotion';
import {PC2, FPS} from './PC2';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/pc2/（timeline.json・chars.json・NNN.wav・bgm.m4a）
export const PC2Root: React.FC = () => (
  <Composition
    id="PC2"
    component={PC2 as any}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={1800}
    defaultProps={{lines: [], chars: [], total: 1800, lint: false}}
    calculateMetadata={async ({props}) => {
      const v = await loadVoice('pc2', FPS);
      return {durationInFrames: v.total, props: {...props, ...v}};
    }}
  />
);
