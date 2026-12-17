import React from 'react';
import {AbsoluteFill,Composition,useCurrentFrame,registerRoot} from 'remotion';
import {ClayShot,ClayHouse,ClayTree,ClayRoom,ClayDesk,ClayChair,ClayBed,ClayShelf,ClayPlant,ClayRack,ClayLamp,ClayBench,ClayPath,ClaySparkles,GlowLine,SmallTag,CornerChip,ClayPlane} from './Clay';
import {Truck} from '../TownKit';
import {Person2} from '../Person2';
const W=1920,H=1080;
const Town:React.FC<{t:number,lit?:number}>=({t,lit=0})=><>
  {[[-2.2,-3.5,0],[-0.6,-4.2,1],[1.0,-3.8,2],[2.6,-4.4,3],[-3.6,-5.5,4],[3.9,-5.8,5],[0.2,-6.2,0]].map(([x,z,k],i)=><ClayHouse key={i} at={[x,0,z]} k={k} rotY={(i%3-1)*0.2} h={0.8+(i%2)*0.35} lit={lit}/>)}
  {[[-1.5,-2.3,0],[1.9,-2.6,1],[-3.2,-3.0,2],[3.3,-3.1,3],[0.4,-5.0,1]].map(([x,z,k],i)=><ClayTree key={i} at={[x,0,z]} k={k} s={0.9} t={t}/>)}
</>;
// 1 研究所の部屋（昼）
const Lab:React.FC<{f:number}>=({f})=>{const t=f/30;return <AbsoluteFill>
  <ClayShot w={W} h={H} time="room" cam={{pos:[2.4,1.7,4.6-t*0.04],look:[-0.3,0.8,0.9],fov:34}} blur={4}
    back={<><ClayRoom w={8} d={6} window/><ClayShelf at={[-2.6,0,0.2]}/><ClayRack at={[2.2,0,0.45]} t={t}/><ClayRack at={[2.9,0,0.45]} t={t} k={2}/><ClayPlant at={[-1.4,0,0.4]}/>
      <ClayDesk at={[-1.8,0,1.6]} rotY={0.3}/><ClayChair at={[-1.6,0,2.2]} rotY={2.9}/></>}
    front={<><ClayDesk at={[-0.2,0,1.2]} lamp/><ClayChair at={[-0.2,0,1.8]} rotY={Math.PI}/><Person2 at={[-0.2,0,1.75]} rotY={Math.PI} sit={0.46} pose="typing" outfit="labcoat" hairStyle="short" t={t} s={1.5}/></>}/>
  <SmallTag x={1080} y={300} text="研究所 午前1時" sub="作り話（物語）" o={Math.min(1,f/12)}/>
  <CornerChip top="記録" main="1 / 12" sub="午前1時"/>
</AbsoluteFill>;};
// 2 寝室（夜）
const Bed:React.FC<{f:number}>=({f})=>{const t=f/30;return <AbsoluteFill>
  <ClayShot w={W} h={H} time="night" cam={{pos:[2.2,1.6,4.4],look:[-0.3,0.7,1.0],fov:34}} blur={4}
    back={<><ClayRoom w={7} d={6} wall="#cfc6e6" floor="#b98b62" window night/><ClayShelf at={[2.2,0,0.2]} color="#c9a37a"/><ClayPlant at={[-2.6,0,0.4]}/></>}
    front={<><ClayBed at={[-0.6,0,1.3]}/><Person2 at={[0.0,0,1.5]} rotY={-Math.PI/2+0.4} sit={0.46} pose="phone" hold="phone" outfit="tee" top="#e9e2d0" hairStyle="short" t={t} s={1.5}/>
      <pointLight position={[0.2,1.0,1.6]} color="#9fd3ff" intensity={0.7} distance={2}/></>}/>
  <CornerChip top="記録" main="11 / 12" sub="午後11時"/>
</AbsoluteFill>;};
// 3 夜の町＋光の粒＋光る線
const Night:React.FC<{f:number}>=({f})=>{const t=f/30;return <AbsoluteFill>
  <ClayShot w={W} h={H} time="night" cam={{pos:[0,3.2,5.5-t*0.05],look:[0,0.8,-3],fov:36}} blur={2.5}
    back={<><Town t={t} lit={1.2}/><ClaySparkles t={t} n={220} area={[18,7,14]}/><ClayLamp at={[-1.6,0,-2.0]} on={1}/><ClayLamp at={[2.0,0,-2.2]} on={1}/></>}
    front={<>
      <GlowLine from={[-2.2,1.2,-3.5]} to={[2.6,1.2,-4.4]} p={Math.min(1,t/1.8)} arc={0.9}/><GlowLine from={[-0.6,1.2,-4.2]} to={[3.9,1.2,-5.8]} p={Math.min(1,(t-0.6)/1.8)} color="#9fe3ff" arc={0.7}/></>}/>
  <SmallTag x={960} y={330} text="夜9時、ブレーカーが落ちる" accent="#ff7a7a" o={Math.min(1,f/12)}/>
  <CornerChip top="記録" main="9 / 12" sub="午後9時"/>
</AbsoluteFill>;};
// 4 昼の通り（道・ベンチ・街灯）
const Street:React.FC<{f:number}>=({f})=>{const t=f/30;return <AbsoluteFill>
  <ClayShot w={W} h={H} time="day" cam={{pos:[1.2,1.3,3.2-t*0.04],look:[0,0.8,-1.5],fov:33}} blur={5}
    back={<><Town t={t}/><ClayPath at={[0,0,-1]} len={12} w={1.6}/><ClayBench at={[1.6,0,-1.6]} rotY={-0.4}/><ClayLamp at={[-1.1,0,-1.4]}/>
      <Person2 at={[-0.3,0,-2.4]} rotY={0.2} walk={t*1.3} outfit="cardigan" hairStyle="bob" hair="#5a3a2a" t={t} s={1.2}/></>}
    front={<Person2 at={[0.15,0,0.2]} rotY={-0.25} pose="phone" hold="phone" outfit="shirt" top="#6f9bd1" hairStyle="short" face="surprised" t={t} s={1.6}/>}/>
  <SmallTag x={1250} y={380} text="ハヤト（28）" sub="通知に気づく" o={Math.min(1,f/12)}/>
  <CornerChip top="記録" main="0 / 12" sub="午前0時"/>
</AbsoluteFill>;};
const House:React.FC<{f:number}>=({f})=><AbsoluteFill>
  <ClayShot w={W} h={H} time="day" cam={{pos:[1.2,1.6,3.6],look:[0,0.7,-0.6],fov:48}} blur={0}
    back={<>{[0,1,2,3].map(k=><ClayHouse key={k} at={[-2.4+k*1.6,0,-0.6]} k={k}/>)}</>} front={null}/></AbsoluteFill>;
const TruckT:React.FC<{f:number}>=({f})=><AbsoluteFill>
  <ClayShot w={W} h={H} time="day" cam={{pos:[2.2,1.1,2.4],look:[0,0.35,0],fov:34}} blur={0}
    back={<><Truck at={[-0.6,0,-0.2]} rotY={0.5} color="#4f86c6" box="#f2efe8"/><Truck at={[1.4,0,-1.6]} rotY={2.6} color="#d9584a" box="#e8833a"/></>} front={null}/></AbsoluteFill>;
const C={Lab,Bed,Night,Street,House,TruckT};
export const ClayTest:React.FC<{k?:keyof typeof C}>=({k='Street'})=>{const f=useCurrentFrame();const X=C[k];return <AbsoluteFill style={{background:'#000'}}><X f={f}/></AbsoluteFill>;};
registerRoot(()=><Composition id="ClayTest" component={ClayTest as any} durationInFrames={90} fps={30} width={W} height={H} defaultProps={{k:'Street'}}/>);
