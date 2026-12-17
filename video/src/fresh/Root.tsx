import React from 'react';
import {Composition, staticFile} from 'remotion';
import {Fresh, FPS, Line} from './Fresh';
// 台本（声の時刻つき）は git に入れない：public/fresh/timeline.json（公開前の台本を公開リポジトリに置かないため）
const load = async () => {
  const r = await fetch(staticFile('fresh/timeline.json'));
  const j = await r.json();
  const lines: Line[] = (j.lines ?? j).map((x: any) => ({start: x.start, dur: x.dur, text: x.text}));
  const last = lines[lines.length - 1];
  const total = Math.ceil((last.start + last.dur + 1.6) * FPS);
  return {lines, total};
};
export const FreshRoot: React.FC = () => (
  <Composition
    id="Fresh"
    component={Fresh as any}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={1350}
    defaultProps={{lines: [] as Line[], total: 1350, lint: false}}
    calculateMetadata={async ({props}) => {
      const {lines, total} = await load();
      return {durationInFrames: total, props: {...props, lines, total}};
    }}
  />
);
