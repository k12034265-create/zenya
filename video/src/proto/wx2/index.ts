import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {WX2S} from './Stills';
const Root: React.FC = () => React.createElement(Composition, {id: 'WX2S', component: WX2S as any, fps: 30, width: 1920, height: 1080, durationInFrames: 3});
registerRoot(Root);
