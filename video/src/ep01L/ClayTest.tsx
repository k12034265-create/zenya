import React from 'react';
import {AbsoluteFill,Composition,useCurrentFrame,registerRoot} from 'remotion';
import {ClayShot,ClayHouse,ClayTree} from './Clay';
import {Person2} from '../Person2';
const W=1920,H=1080;
const Town:React.FC<{t:number}>=({t})=><>
  {[[-2.2,-3.5,0],[-0.6,-4.2,1],[1.0,-3.8,2],[2.6,-4.4,3],[-3.6,-5.5,4],[3.9,-5.8,5],[0.2,-6.2,0]].map(([x,z,k],i)=><ClayHouse key={i} at={[x,0,z]} k={k} rotY={(i%3-1)*0.2} h={0.8+(i%2)*0.35}/>)}
  {[[-1.5,-2.3,0],[1.9,-2.6,1],[-3.2,-3.0,2],[3.3,-3.1,3],[0.4,-5.0,1]].map(([x,z,k],i)=><ClayTree key={i} at={[x,0,z]} k={k} s={0.9} t={t}/>)}
  <Person2 at={[-0.9,0,-1.9]} rotY={0.5} walk={t*1.3} outfit="cardigan" hairStyle="bob" hair="#5a3a2a" t={t} s={1.2}/>
  <Person2 at={[1.2,0,-2.2]} rotY={-0.6} pose="wave2" outfit="hoodie" top="#e7a35a" t={t} s={1.2} age="kid"/>
</>;
const Front:React.FC<{t:number}>=({t})=><>
  <Person2 at={[0.15,0,0]} rotY={-0.25} pose="phone" hold="phone" outfit="shirt" top="#6f9bd1" hairStyle="short" hair="#2e2420" face="surprised" t={t} s={1.6}/>
</>;
export const ClayTest:React.FC<{time?:'day'|'dusk'|'night'}>=({time='dusk'})=>{const f=useCurrentFrame();const t=f/30;
  const z=2.6-t*0.05;
  return <AbsoluteFill style={{background:'#000'}}>
    <ClayShot w={W} h={H} time={time} cam={{pos:[0.9,1.15,z],look:[0.1,0.95,-1],fov:32}} back={<Town t={t}/>} front={<Front t={t}/>} blur={6}/>
  </AbsoluteFill>;};
registerRoot(()=><>
  <Composition id="ClayTest" component={ClayTest as any} durationInFrames={90} fps={30} width={W} height={H} defaultProps={{time:'dusk'}}/>
</>);
