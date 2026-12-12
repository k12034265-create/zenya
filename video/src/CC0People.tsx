// 人のモデル一覧（CC0）：12体を正面から並べる。前半は待つ動き、後半で動き（手を上げる・歩く・拾う・座る）を順に見せる
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Char,CC0_PEOPLE,SKIN} from './CC0Kit';
const ACTS=['Idle','Victory','Walk','PickUp','SitDown','Idle'];
const People:React.FC=()=>{const f=useCurrentFrame();const act=ACTS[Math.min(ACTS.length-1,Math.floor(f/60))];
  return <AbsoluteFill><DayStage cam={[0,1.35,7.2]} look={[0,0.75,0]} fov={34} tag="人の一覧">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[6,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
    {CC0_PEOPLE.map((n,i)=>{const r=Math.floor(i/6),c=i%6;return <Char key={n} name={n} at={[-2.75+c*1.1,0,r?-0.6:0.9]} rotY={0} h={0.82} act={act} t0={i*0.15} skin={SKIN[i%4]}/>;})}
  </DayStage>
  <div style={{position:'absolute',top:40,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:54,color:'#22283a'}}>無料の人のモデル 12体（動き: {({Idle:'待つ',Victory:'手を上げる',Walk:'歩く',PickUp:'拾う',SitDown:'座る'} as any)[act]}）</div>
  </AbsoluteFill>;};
export const RootPeople=()=><Composition id="CC0People" component={People} durationInFrames={360} fps={30} width={1920} height={1080}/>;
