import React from 'react';
import {Composition} from 'remotion';
import {Agents4, FPS} from './Agents4';
import {loadVoice} from '../cue';
// 台本・声・キーワード時刻は git に入れない：public/agents/（timeline.json・chars.json・NNN.wav・bgm.m4a）
export const Agents4Root: React.FC = () => (
  <Composition
    id="Agents4"
    component={Agents4 as any}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={1800}
    defaultProps={{lines: [], chars: [], total: 1800, lint: false}}
    calculateMetadata={async ({props}) => {
      const v = await loadVoice('agents', FPS, 3.0);
      return {durationInFrames: v.total, props: {...props, ...v}};
    }}
  />
);
