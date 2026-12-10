// ep19 サムネ（コード3D）：机の上のAIの光る球と、向かい合って座る人
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {SoftCam} from './SoftKit';
import {Sitter} from './LifeKit';
import {MatchTable,Laptop,WinFlag,TABLE_H} from './ArenaKit';
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const BG:React.FC<{bg:string}>=({bg})=>{const {scene}=useThree();React.useLayoutEffect(()=>{scene.background=new THREE.Color(bg);});return null;};
const Scene:React.FC=()=><>
  <SoftCam pos={[1.2,1.55,4.6]} look={[-1.6,1.0,0]} fov={36}/>
  <BG bg={'#f6e2c8'}/><fog attach="fog" args={['#f6e2c8',12,34]}/>
  <hemisphereLight args={['#fff6ea','#b89c7c',1.3]}/><directionalLight position={[5,9,6]} intensity={1.5}/>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={'#e0bf95'} roughness={1}/></mesh>
  <mesh position={[0,3,-3.1]}><boxGeometry args={[40,6,0.2]}/><meshStandardMaterial color={'#fbefdc'} roughness={1}/></mesh>
  <MatchTable at={[0,0,0]} f={20} aiOn><Laptop at={[-0.45,TABLE_H,0.1]}/></MatchTable>
  <Sitter at={[-1.35,0.52,0]} s={2.2} rotY={Math.PI/2} arm={1} face="happy" cloth="#6fb3d2" hairStyle="short"/>
  <WinFlag at={[2.4,0,0.6]} who="a"/>
</>;
const T:React.FC<{lines:[string,string][],band:string}>=({lines,band})=><div style={{position:'absolute',left:70,top:70,fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'14px #1a1208',paintOrder:'stroke fill' as any,lineHeight:1.1}}>
  {lines.map(([a,b],i)=><div key={i} style={{fontSize:i===0?150:190,marginBottom:6}}>{a}<span style={{color:'#ff3b30'}}>{b}</span></div>)}
  <div style={{marginTop:24,display:'inline-block',background:'#ffd633',color:'#1a1208',WebkitTextStroke:0,fontSize:62,padding:'6px 28px',borderRadius:6}}>{band}</div></div>;
const V:{[k:string]:{lines:[string,string][],band:string}}={
  A:{lines:[['人間が勝てる',''],['最後の','1つ']],band:'早ければ2027年に消える'},
  B:{lines:[['AIに勝てるのは',''],['あと','4つ']],band:'8つの勝負、残りはいつまで？'},
};
export const Thumb19:React.FC<{v:string}>=({v})=><AbsoluteFill>
  <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[1.2,1.55,4.6],near:0.05,far:120}}><Scene/></ThreeCanvas>
  <T {...V[v]}/>
</AbsoluteFill>;
