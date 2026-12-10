import React from 'react';
import {Composition} from 'remotion';
import {DepthScene} from './DepthScene';
const P:any={
  book:{src:'hyb/img1.jpg',depth:'hyb/d1.png',cam0:[0,-0.6,10.4],cam1:[0.6,-0.2,7.6],amount:2.0},
  snow:{src:'hyb/img2.jpg',depth:'hyb/d2.png',cam0:[-0.6,0.6,10.6],cam1:[0.9,0,7.8],amount:2.2},
  fork:{src:'hyb/img3.jpg',depth:'hyb/d3.png',cam0:[0,-0.8,10.6],cam1:[0,-0.3,7.2],amount:2.4},
};
export const RootDepth=()=><>{Object.keys(P).map(k=><Composition key={k} id={'Depth-'+k} component={()=> <DepthScene {...P[k]}/>} durationInFrames={300} fps={30} width={1920} height={1080}/>)}</>;
