// 無料(CC0)の3Dモデルと、今のキット・新しく作った部品の並べ比べ（作業用）
import React from 'react';
import {Composition,useCurrentFrame} from 'remotion';
import {DioStage} from './DioStage';
import {Person,Car,Bus,TOWN} from '../TownKit';
import {Model} from '../CC0Kit';
import {SwingSet,KidSlide,Minivan,Taxi} from './StageKit';
const Row:React.FC<{z:number,children:any}>=({z,children})=><group position={[0,0,z]}>{children}</group>;
const P=()=>{useCurrentFrame();return <DioStage time="day" cam={[0,6.5,9.5]} look={[0,0.2,0]} fov={42} tag="cmp" ground="#9cc47e">
  {/* 手前の列：今のキット・新しく作った部品 */}
  <Row z={1.8}>
    <Person at={[-6.4,0,0]} s={1.15}/><SwingSet at={[-5,0,0]}/><KidSlide at={[-3.2,0,0]} rotY={-Math.PI/2}/>
    <Car at={[-1.4,0,0]}/><Minivan at={[0,0,0]}/><Taxi at={[1.4,0,0]}/><Bus at={[3.4,0,0]}/>
  </Row>
  {/* 奥の列：CC0 */}
  <Row z={-0.8}>
    <Person at={[-6.4,0,0]} s={1.15}/>
    <Model name="pg/swing" at={[-5,0,0]} h={0.8}/><Model name="pg/slide" at={[-3.2,0,0]} h={0.55}/>
    <Model name="kenney/sedan" at={[-1.4,0,0]} w={0.95}/><Model name="kenney/van" at={[0,0,0]} w={0.95}/><Model name="kenney/taxi" at={[1.4,0,0]} w={0.95}/>
    <Model name="kenney/ambulance" at={[2.9,0,0]} w={1.1}/><Model name="kenney/tractor" at={[4.4,0,0]} w={0.8}/><Model name="kenney/firetruck" at={[6.0,0,0]} w={1.4}/>
  </Row>
  <Row z={-3.4}>
    <Model name="space/Geodesic_Dome" at={[-5,0,0]} w={2.0}/><Model name="space/Base_Large" at={[-2.2,0,0]} w={2.2}/><Model name="space/House_Cylinder" at={[0.3,0,0]} w={1.2}/>
    <Model name="space/Rover" at={[2.2,0,0]} w={1.0}/><Model name="space/Solar_Panel_Ground" at={[4,0,0]} w={1.2}/><Model name="space/Spaceship" at={[6,0,0]} w={1.6}/>
  </Row>
</DioStage>;};
export const RootCmp=()=><Composition id="Cmp" component={P} durationInFrames={1} fps={30} width={1920} height={1080}/>;
