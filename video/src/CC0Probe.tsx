import React from 'react';
import {Composition} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Model,Char,CC0_PEOPLE} from './CC0Kit';
const Probe:React.FC=()=><DayStage cam={[0,3.2,7.5]} look={[0,0.8,0]} fov={50} tag="probe">
  {CC0_PEOPLE.slice(0,6).map((n,i)=><Char key={n} name={n} at={[-3+i*1.2,0,1.5]} act={i%2?'Walk':'Idle'}/>)}
  <Model name="SimpleCar" at={[-2.5,0,-0.5]} w={1.9} map="CarTexture.png"/>
  <Model name="Truck" at={[0.5,0,-0.5]} w={2.4}/>
  <Model name="2Story_Sign_Mat" at={[3.5,0,-1]} h={2.2}/>
  <Model name="Tree1" at={[-4.5,0,-1]} h={1.8} colors={{"Material.001":"#7a5233","Material.005":"#6fae4f"}}/>
  <Model name="Streetlight_Single" at={[2,0,1.2]} h={1.6}/>
  {/* 向きの目印：+z（カメラ側）に赤い玉 */}
  <mesh position={[0,0.1,3]}><sphereGeometry args={[0.1]}/><meshBasicMaterial color="red"/></mesh>
</DayStage>;
export const RootProbe=()=><Composition id="Probe" component={Probe} durationInFrames={60} fps={30} width={1280} height={720}/>;
