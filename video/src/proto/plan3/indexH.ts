import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {HairTest} from './HairTest';
const Root: React.FC = () => React.createElement(Composition, {id: 'HairTest', component: HairTest as any, fps: 30, width: 1920, height: 1080, durationInFrames: 3});
registerRoot(Root);
