import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MEDS} from './Stills';
const Root: React.FC = () => React.createElement(Composition, {id: 'MEDS', component: MEDS as any, fps: 30, width: 1920, height: 1080, durationInFrames: 3});
registerRoot(Root);
