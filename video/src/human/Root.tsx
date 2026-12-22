import React from 'react';
import {Composition} from 'remotion';
import {StairTest, planOf, type P} from './StairTest';

export const Root: React.FC = () => (
  <>
    {(['A', 'B'] as const).flatMap((who) => (['up', 'down'] as const).map((dir) => (
      <Composition key={who + dir} id={`Stair-${who}-${dir}`} component={StairTest as React.FC<any>} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(planOf({who, dir}).total * 30)} defaultProps={{who, dir} as P} />
    )))}
  </>
);
