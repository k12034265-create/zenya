import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {VoiceS} from './VoiceS';
const Root: React.FC = () => React.createElement(Composition, {id: 'VoiceS', component: VoiceS as any, fps: 30, width: 1920, height: 1080, durationInFrames: 3, defaultProps: {subs: ['', '', ''], sent: ''}});
registerRoot(Root);
