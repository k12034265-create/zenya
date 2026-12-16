import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {LintSelfTest,LINT_TEST_DUR} from './LintSelfTest';
registerRoot(()=><Composition id="LintSelfTest" component={LintSelfTest} durationInFrames={LINT_TEST_DUR} fps={30} width={1920} height={1080}/>);
