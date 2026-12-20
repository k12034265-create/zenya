import React from 'react';
import {Composition} from 'remotion';
import {PC1, FPS} from './PC1';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/pc1/（timeline.json・chars.json・NNN.wav・bgm.m4a）
export const PC1Root: React.FC = () => (
  <Composition
    id="PC1"
    component={PC1 as any}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={1800}
    defaultProps={{lines: [], chars: [], total: 1800, lint: false}}
    calculateMetadata={async ({props}) => {
      const v = await loadVoice('pc1', FPS);
      return {durationInFrames: v.total, props: {...props, ...v}};
    }}
  />
);
