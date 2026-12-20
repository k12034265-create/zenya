import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Person2} from '../../Person2';
import {PS, Chair} from './Art';
const views: [number, number, number][] = [[3, 0.8, 0], [0, 0.8, 3], [2.2, 1.6, 2.2], [0.001, 4, 0]];
const T: React.FC<{dx: number; sit: number}> = ({dx, sit}) => {
  const f = useCurrentFrame();
  const v = views[f % 4];
  return (
    <ThreeCanvas width={1000} height={1000} linear={false} camera={{fov: 22, position: v, near: 0.05, far: 50}} onCreated={({camera}) => camera.lookAt(0, 0.55, 0)}>
      <color attach="background" args={['#eee']} />
      <hemisphereLight intensity={1.2} />
      <directionalLight position={[2, 4, 3]} intensity={1.5} />
      <Chair at={[0, 0, 0]} rotY={Math.PI / 2} w={1.2} />
      <Person2 at={[dx, 0, 0]} rotY={Math.PI / 2} s={PS} sit={sit} pose={'none' as any} outfit="cardigan" top="#5f7d9a" hairStyle="dad" hair="#6a4e3c" skin="#e2b48e" t={0} />
    </ThreeCanvas>
  );
};
registerRoot(() => <Composition id="SIT" component={T as any} width={1000} height={1000} fps={30} durationInFrames={4} defaultProps={{dx: 0.1, sit: 0.505}} />);
