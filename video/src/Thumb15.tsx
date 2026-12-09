// ep15A サムネ（1280×720）。1本目の型：左に大きな字、右に主役（鍵束と玄関のドア）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam} from './SoftKit';
import {KeyRing,FrontDoor,HouseKey,HOME} from './HomeKit';
import {Stage} from './Cine15f';
import {ZSANS} from './zfonts';

const V:{[k:string]:{a:string,b:string,c:string}}={
  A:{a:'7日で',b:'鍵7本',c:'ぜんぶAIへ'},
  B:{a:'最後の1本だけ',b:'渡すな',c:'超知能の最初の1週間'},
};
export const Thumb15:React.FC<{v:string}>=({v})=>{const T=V[v];
  return <AbsoluteFill style={{background:'#f0c9a8'}}>
    <ThreeCanvas width={1280} height={720} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8]}}>
      <SoftCam pos={[-1.3,1.35,2.6]} look={[0.55,1.0,-0.4]} fov={38}/>
      <Stage eve>
        <RBoxWall/>
        <FrontDoor at={[0.9,0,-0.52]} n={7} ai={v==='A'?7:6}/>
        <group position={[0.55,1.0,0.35]} rotation={[Math.PI/2.4,0,0.2]}><KeyRing n={7} ai={v==='A'?7:6} s={1.5}/></group>
        
      </Stage>
    </ThreeCanvas>
    <div style={{position:'absolute',left:44,top:70,fontFamily:ZSANS,fontWeight:900,color:'#fff',textShadow:'0 0 14px #1d2742,0 6px 0 #1d2742'}}>
      <div style={{fontSize:v==='A'?96:72,lineHeight:1.05,whiteSpace:'nowrap'}}>{T.a}</div>
      <div style={{fontSize:v==='A'?190:170,lineHeight:1.05,color:v==='A'?'#ffe27a':'#ff6b5a',whiteSpace:'nowrap'}}>{T.b}</div>
      <div style={{fontSize:v==='A'?92:44,lineHeight:1.2,whiteSpace:'nowrap',marginTop:10,display:'inline-block',background:v==='A'?HOME.AI2:'transparent',borderRadius:14,padding:v==='A'?'0 20px':0}}>{T.c}</div>
    </div>
  </AbsoluteFill>;};
const RBoxWall:React.FC=()=><mesh position={[0,1.6,-0.6]}><boxGeometry args={[16,3.2,0.15]}/><meshStandardMaterial color={HOME.WALL}/></mesh>;
export const RootT15=()=>(<>{['A','B'].map(v=><Composition key={v} id={`Thumb15${v}`} component={Thumb15} defaultProps={{v}} durationInFrames={1} fps={30} width={1280} height={720}/>)}</>);
