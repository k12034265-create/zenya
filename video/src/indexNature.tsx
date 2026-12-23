import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Nature} from './nature/Nature';
import {DUR, FPS} from './nature/timeline';

const Root: React.FC = () => (
  <Composition id="Nature" component={Nature} width={1920} height={1080} fps={FPS} durationInFrames={DUR * FPS} defaultProps={{n: 6, rs: 1}} />
);
registerRoot(Root);
