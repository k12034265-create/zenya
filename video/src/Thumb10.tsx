// 10本目のサムネ（1280×720）：左に大きな文字、右に主役の絵（AIの箱と赤い停止ボタン）
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RBox} from './SoftKit';
import {SANS,RED,Shade,Core,StopButton,V} from './C10parts';
const Cam:React.FC=()=>{const {camera,gl}=useThree();gl.shadowMap.enabled=false;camera.position.set(0.15,1.32,1.75);camera.lookAt(0.42,1.02,0);(camera as any).fov=34;camera.updateProjectionMatrix();return null;};
const TOP=0.77;
const Box:React.FC=()=>{const led=new THREE.Color('#f2c230');return <group position={[0.62,TOP+0.37,-0.15]} rotation={[0,-0.3,0]} scale={1.15}>
  {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45}/></mesh>)}
  {[[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]].map(([x,z],i)=><mesh key={i} position={[x,0,z]}><boxGeometry args={[0.02,0.58,0.02]}/><meshStandardMaterial color="#d9d6ce" roughness={0.4}/></mesh>)}
  <mesh position={[0,0,-0.2]}><boxGeometry args={[0.46,0.58,0.012]}/><meshStandardMaterial color="#161a22" roughness={0.7}/></mesh>
  <group scale={1.15}><Core t={2.3} led={led}/></group>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh></group>;};
export const Thumb10:React.FC=()=><AbsoluteFill style={{background:'#16233a'}}>
  <ThreeCanvas width={1280} height={720} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.1}} camera={{fov:34,near:0.02,far:100}}>
    <Cam/><color attach="background" args={['#16233a']}/>
    <hemisphereLight args={['#dfe8ff','#3a3020',0.7]}/><directionalLight position={[2,4,3]} intensity={1.8}/><pointLight position={[0.6,1.6,0.9]} intensity={2.2} distance={4} color={'#ffe2b8'}/>
    <mesh position={[0,2,-1.6]}><boxGeometry args={[20,6,0.05]}/><meshStandardMaterial color={'#1d2c48'} roughness={1}/></mesh>
    <RBox w={4} h={0.05} d={1.2} r={0.02} at={[0,0.72,0]} color={'#c99560'}/>
    <Shade at={[0.62,TOP,-0.15]} w={0.9} d={0.8} o={0.45} rotY={0.3}/><Box/>
    <Shade at={[0.18,TOP,0.32]} w={0.5} d={0.5} o={0.45}/>
    <group position={[0.18,TOP,0.32]} scale={1.25}><StopButton at={[0,0,0]} cover={0}/></group>
    <pointLight position={[0.1,1.25,0.75]} intensity={3.5} distance={2.5} color={'#ffffff'}/>
  </ThreeCanvas>
  <AbsoluteFill style={{background:'linear-gradient(90deg, rgba(10,16,30,.92) 0%, rgba(10,16,30,.6) 30%, rgba(10,16,30,0) 52%)'}}/>
  <div style={{position:'absolute',left:44,top:70,fontFamily:SANS,fontWeight:900,fontSize:212,lineHeight:1.08,color:'#fff',letterSpacing:-4,textShadow:'0 8px 0 #000,0 0 30px rgba(0,0,0,.6)'}}><span style={{color:'#ff4a3d'}}>消</span>さ<br/>ないで</div>
  <div style={{position:'absolute',left:52,top:560,fontFamily:SANS,fontWeight:900,fontSize:64,color:'#1d2330',background:'#f2c230',padding:'6px 26px',whiteSpace:'nowrap'}}>AIの4回に1回が拒否</div>
</AbsoluteFill>;
