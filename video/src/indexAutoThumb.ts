// 自動サムネ（tools/mac/gen_thumb.mjs から書き出す）
import './zfonts';
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {AutoThumb} from './AutoThumb';

const Root: React.FC = () =>
  React.createElement(Composition, {
    id: 'AutoThumb',
    component: AutoThumb as any,
    durationInFrames: 1,
    fps: 30,
    width: 1920,
    height: 1080,
    defaultProps: {bg: 'fonts/README.txt', lines: ['試しの[文字]'], band: '超知能の前夜'},
  });

registerRoot(Root);
