// ep21 サムネ（コードの3D版）：左に大きな文字、右に夜空で灯る星と写真板（World の1コマ）
import React from 'react';
import {AbsoluteFill,Composition,Sequence,useCurrentFrame,getInputProps} from 'remotion';
import {World,NetBall} from './Ep21Proto';
import {NightStage,GlassPlate,Observatory,LampGlow} from '../SkyKit';
import {TownDiorama} from '../TownSetKit';
import {FACT} from '../FactKit';
const P=getInputProps() as any;const AT:number=P.at??80;
const W:React.FC=()=>{const T=Math.round(AT*30);return <AbsoluteFill style={{background:'#0c1a3e'}}>
  <NightStage cam={[-0.4,1.35,3.0]} look={[-0.55,1.3,0]} fov={38} tag="サムネ" ground="#2c4637" lights={[[0.6,1.6,-1,1,3,4]]}>
    <group position={[0.35,1.25,0.6]} rotation={[0,-0.35,0]}><GlassPlate float at={[0,0,0]} rx={Math.PI/2-0.15} w={1.3} seed={44} hot={1}/></group>
    <mesh position={[0.43,1.33,0.62]} userData={{lintSkip:true}}><sphereGeometry args={[0.07,24,16]}/><meshBasicMaterial color="#ffb04a" toneMapped={false}/></mesh>
    <LampGlow at={[0.43,0.1,0.62]} h={1.23} r={0.01} color="#ff9a3a" o={0}/>
    <NetBall f={30} p={[0.25,1.95,-0.9]} s={0.3}/>
    <Observatory at={[0.6,0,-5.2]} r={1.25} h={1.05} slit={1} glow={1}/>
    <TownDiorama s={3} time="night"/>
  </NightStage>
  <AbsoluteFill style={{background:'linear-gradient(90deg,rgba(8,16,40,.92) 0%,rgba(8,16,40,.75) 38%,rgba(8,16,40,0) 62%)'}}/>
  <div style={{position:'absolute',left:70,top:250,fontFamily:FACT.SANS,color:'#fff',fontWeight:900,lineHeight:1.08}}>
    <div style={{fontSize:70,color:'#ffcf8a'}}>AIが5時間で発見</div>
    <div style={{fontSize:150,textShadow:'0 6px 24px rgba(0,0,0,.5)'}}>7年前から</div>
    <div style={{fontSize:150,textShadow:'0 6px 24px rgba(0,0,0,.5)'}}>写っていた<span style={{color:'#ff9a4a'}}>星</span></div>
  </div></AbsoluteFill>;};
export const RootTh=()=><Composition id="Thumb21" component={W} durationInFrames={1} fps={30} width={1920} height={1080}/>;
