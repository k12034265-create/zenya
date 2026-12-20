import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Plan3S} from './Plan3';
const Root: React.FC = () => React.createElement(Composition, {id: 'Plan3S', component: Plan3S as any, fps: 30, width: 1920, height: 1080, durationInFrames: 3, defaultProps: {subs: ['', '', ''], sent: ''}});
registerRoot(Root);
