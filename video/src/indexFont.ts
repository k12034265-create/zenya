// ショート・サムネの字の確認用（ep19ショートの描き直し・字の見本）
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Short19BG, Short19End} from './ShortEp19H';
import {FontProof} from './FontProof';
import {Short17Ui, Short17UiEnd} from './ShortEp17H';
const Root: React.FC = () =>
  React.createElement(React.Fragment, null,
    React.createElement(Composition, {id: 'Short19BG', component: Short19BG, width: 1080, height: 1920, fps: 30, durationInFrames: 1}),
    React.createElement(Composition, {id: 'Short19End', component: Short19End, width: 1080, height: 1920, fps: 30, durationInFrames: 1}),
    React.createElement(Composition, {id: 'Short17Ui', component: Short17Ui, width: 1080, height: 1920, fps: 30, durationInFrames: 1}),
    React.createElement(Composition, {id: 'Short17UiEnd', component: Short17UiEnd, width: 1080, height: 1920, fps: 30, durationInFrames: 1}),
    React.createElement(Composition, {id: 'FontProof', component: FontProof, width: 1920, height: 400, fps: 30, durationInFrames: 1}),
  );
registerRoot(Root);
