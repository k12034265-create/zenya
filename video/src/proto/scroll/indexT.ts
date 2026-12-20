import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ThumbScroll} from './ThumbScroll';
// サムネ案 A/B/C（1コマ）。字は Mac のヒラギノ W9 が要る
const Root: React.FC = () =>
  React.createElement(React.Fragment, null,
    ['A', 'B', 'C'].map((k) =>
      React.createElement(Composition, {key: k, id: 'THUMB' + k, component: ThumbScroll as any, fps: 30, width: 1920, height: 1080, durationInFrames: 1, defaultProps: {kind: k}}),
    ),
  );
registerRoot(Root);
