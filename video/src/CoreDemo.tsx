// AIの箱だけを見る短い確認用（緑→黄＝気づく・速く回る→赤＝ほぼ止まる→緑）
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AIBox} from './Cine9';
const FPS=30;
const cl=(x:number)=>Math.min(1,Math.max(0,x));
const fo=(s:number,a:number,b:number,f=0.6)=>cl((s-a)/f)*cl((b-s)/f);
const st=(s:number):[number,number]=>[fo(s,4,8.5),fo(s,8.5,12.5)];
const spin=(s:number)=>{let a=0;for(let u=0.05;u<s;u+=0.1){const [y,r]=st(u);a+=0.1*(1+1.8*y)*(1-0.9*r);}return a;};
const Cam:React.FC<{s:number}>=({s})=>{const {camera}=useThree();const a=-0.5+s*0.05;camera.position.set(Math.sin(a)*1.45,1.25,Math.cos(a)*1.45);camera.lookAt(0,0.97,0);return null;};
export const CoreDemo:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const [y,r]=st(s);
  const led=new THREE.Color('#36d27a').lerp(new THREE.Color('#f2c230'),y).lerp(new THREE.Color('#e2554a'),r);
  const lab=r>0.5?'赤：警戒（ほぼ止まる）':y>0.5?'黄：気づいた（速く回る）':'緑：ふだん';
  return <AbsoluteFill style={{background:'#e9e6df'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:34,position:[0,1,1.4],near:0.02,far:50}}>
      <Cam s={s}/><color attach="background" args={['#d9d5cc']}/>
      <hemisphereLight args={['#fbfaf6','#b9a58c',0.8]}/><ambientLight intensity={0.25}/>
      <pointLight position={[0.8,2.2,1.5]} intensity={6} distance={6} decay={1.5} color="#fff4e6"/>
      <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[10,10]}/><meshStandardMaterial color="#a9a49a"/></mesh>
      <mesh position={[0,0.6,0]}><boxGeometry args={[1.0,0.05,0.7]}/><meshStandardMaterial color="#a77b52"/></mesh>
      <AIBox p={new THREE.Vector3(0,0.625+0.37,0)} led={led} rotY={0.25} glow={1} t={spin(s)}/>
    </ThreeCanvas>
    <div style={{position:'absolute',left:40,top:30,fontFamily:'sans-serif',fontWeight:800,fontSize:34,color:'#1d2330',background:'rgba(255,255,255,.85)',padding:'6px 18px'}}>{lab}</div>
  </AbsoluteFill>;};
