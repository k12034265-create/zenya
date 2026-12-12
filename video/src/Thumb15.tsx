// 15本目B サムネ（1920x1080）：左に大きな文字、右に主役（数字ろうそく「25」のケーキ）。奥に年齢のものさし
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,Composition,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RBox} from './SoftKit';
import {NumCandle,BirthdayCake,AgeRuler,AGES,rulerX,AGE} from './AgeKit';
const SANS='"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif';
const ST:React.CSSProperties={fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'22px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',lineHeight:1.1};
const Cam:React.FC=()=>{const {camera}=require('@react-three/fiber').useThree();
  React.useLayoutEffect(()=>{const c=camera as THREE.PerspectiveCamera;c.position.set(0.6,1.7,4.3);c.fov=36;c.updateProjectionMatrix();c.lookAt(-0.9,1.1,-0.3);});return null;};
export const Thumb15:React.FC=()=>{
  const lit=AGES.map(a=>a===25?1:0.0);
  return <AbsoluteFill style={{background:'#1d1a28'}}>
  <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:34,position:[1.9,1.45,3.6],near:0.02,far:160}}>
    <Cam/>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color="#4a4256" roughness={1}/></mesh>
    <mesh position={[0,3,-9]}><planeGeometry args={[60,12]}/><meshStandardMaterial color="#2c2840" roughness={1}/></mesh>
    <group position={[rulerX(0)*0+ -rulerX(25)+1.1,0,-2.4]} rotation={[0,0.0,0]}><AgeRuler lit={lit} marks={[25]}/></group>
    <RBox w={2.8} h={0.74} d={1.6} r={0.04} at={[0.2,0,0]} color="#8b5e3c" rough={0.7}/>
    <BirthdayCake at={[0.2,0.74,0]} s={1.0}><NumCandle digits="25" t={0.4} color={AGE.WAX[0]} s={1.3}/></BirthdayCake>
    <hemisphereLight args={['#7a78a0','#2c2838',1.2]}/>
    <spotLight position={[1.2,4.6,2.4]} angle={0.5} penumbra={0.9} intensity={110} color="#ffe2b8" target-position={[0.2,0.9,0]}/>
    <pointLight position={[0.2,2.1,0.6]} intensity={5} distance={3.5} color="#ffb36b"/>
  </ThreeCanvas>
  <div style={{position:'absolute',left:60,top:70,...ST,fontSize:150}}>一番ひどいのは</div>
  <div style={{position:'absolute',left:50,top:240,...ST,fontSize:420,color:'#ffe14a',lineHeight:1}}>25歳</div>
  <div style={{position:'absolute',left:0,right:0,bottom:0,height:200,background:'#ffe14a'}}/>
  <div style={{position:'absolute',left:60,bottom:28,...ST,fontSize:130,color:'#111',WebkitTextStroke:'0px',paintOrder:'normal' as any}}>45歳は、<span style={{color:'#d8261c'}}>守られる</span></div>
  </AbsoluteFill>;};
export const RootT15=()=><Composition id="Thumb15" component={Thumb15} durationInFrames={1} fps={30} width={1920} height={1080}/>;
