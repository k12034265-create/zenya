import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ShopS} from './ShopS';
const Root: React.FC = () => React.createElement(Composition, {id: 'ShopS', component: ShopS as any, fps: 30, width: 1920, height: 1080, durationInFrames: 3, defaultProps: {l: {}}});
registerRoot(Root);
