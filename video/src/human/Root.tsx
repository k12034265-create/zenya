import React from 'react';
import {Composition} from 'remotion';
import {StairTest, planOf, type P} from './StairTest';
import {Gallery, Page} from './Gallery';

export const Root: React.FC = () => (
  <>
    {(['A', 'B'] as const).flatMap((who) => (['up', 'down'] as const).map((dir) => (
      <Composition key={who + dir} id={`Stair-${who}-${dir}`} component={StairTest as React.FC<any>} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(planOf({who, dir}).total * 30)} defaultProps={{who, dir} as P} />
    )))}
    {(['up', 'down'] as const).map((dir) => <Composition key={dir} id={`Stair-A-wide-${dir}`} component={StairTest as React.FC<any>} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(planOf({who: 'A', dir, wide: true}).total * 30)} defaultProps={{who: 'A', dir, wide: true} as P} />)}
    {(['looks', 'acts', 'faces', 'sit', 'slide', 'lite', 'stones', 'flat', 'compare', 'boys', 'boysBack', 'boysSit', 'boysFlat', 'skirt', 'skirtSit', 'skirtStairs', 'skirtFlat', 'skirtSlide'] as Page[]).map((page) => <Composition key={page} id={`Human-${page}`} component={Gallery as React.FC<any>} width={1600} height={900} fps={30} durationInFrames={page === 'stones' ? 340 : page === 'flat' ? 210 : 90} defaultProps={{page}} />)}
  </>
);
