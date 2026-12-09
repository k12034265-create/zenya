// カメラワークの勉強用デモ（内部用・公開しない）。おもちゃの車2台が丘の道を走るのを、5種類のカメラの動きでつなぐ。約18秒。
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {makeRoad,onRoad,chase,flyby,aerial,sideRise} from './CamRigs';

const FPS=30,DUR=18*FPS;
const road=makeRoad([[0,0],[8,-10],[0,-22],[-10,-32],[0,-45],[12,-58],[0,-72],[-8,-84]]);
const rnd=(s:number)=>()=>{s=(s*16807)%2147483647;return s/2147483647;};

const Cam:React.FC<{cam:number[];look:number[];fov:number}>=({cam,look,fov})=>{const {camera}=useThree();const c=camera as THREE.PerspectiveCamera;c.position.set(cam[0],cam[1],cam[2]);c.fov=fov;c.lookAt(look[0],look[1],look[2]);c.updateProjectionMatrix();c.updateMatrixWorld();return null;};

const Toy:React.FC<{p:number[];yaw:number;c:string;spin:number}>=({p,yaw,c,spin})=>(<group position={[p[0],0,p[2]]} rotation={[0,yaw,0]}>
  <mesh position={[0,0.42,0]}><boxGeometry args={[0.9,0.4,1.9]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
  <mesh position={[0,0.78,-0.1]}><boxGeometry args={[0.8,0.34,0.9]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
  {[[-0.5,0.6],[0.5,0.6],[-0.5,-0.6],[0.5,-0.6]].map(([x,z],i)=><mesh key={i} position={[x,0.3,z]} rotation={[spin,0,Math.PI/2]}><cylinderGeometry args={[0.3,0.3,0.22,18]}/><meshStandardMaterial color="#2b2b2b"/></mesh>)}
  <mesh position={[0,1.2,-0.75]}><boxGeometry args={[0.7,0.4,0.05]}/><meshStandardMaterial color="#f6f1e6"/></mesh>
</group>);

const World:React.FC=()=>{
  const trees=useMemo(()=>{const r=rnd(7);return Array.from({length:150},()=>{const u=r();const q=onRoad(road,u);const side=(r()<0.5?-1:1)*(3+r()*14);return [q.p[0]+Math.cos(q.yaw)*side,q.p[2]-Math.sin(q.yaw)*side,0.8+r()*0.9] as number[];});},[]);
  const ribbon=useMemo(()=>{const g=new THREE.BufferGeometry();const N=240,w=2.3;const pos:number[]=[];for(let i=0;i<N;i++){const a=onRoad(road,i/N),b=onRoad(road,(i+1)/N);const na=[Math.cos(a.yaw),-Math.sin(a.yaw)],nb=[Math.cos(b.yaw),-Math.sin(b.yaw)];const A1=[a.p[0]-na[0]*w,0.02,a.p[2]-na[1]*w],A2=[a.p[0]+na[0]*w,0.02,a.p[2]+na[1]*w],B1=[b.p[0]-nb[0]*w,0.02,b.p[2]-nb[1]*w],B2=[b.p[0]+nb[0]*w,0.02,b.p[2]+nb[1]*w];pos.push(...A1,...A2,...B1,...A2,...B2,...B1);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;},[]);
  return <>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.02,-40]}><planeGeometry args={[400,400]}/><meshStandardMaterial color="#7fb35a" roughness={1}/></mesh>
    <mesh geometry={ribbon}><meshStandardMaterial color="#c9a77a" roughness={1} side={THREE.DoubleSide}/></mesh>
    {trees.map((t,i)=><group key={i} position={[t[0],0,t[1]]} scale={t[2]}><mesh position={[0,0.3,0]}><cylinderGeometry args={[0.08,0.1,0.6,6]}/><meshStandardMaterial color="#7a5a3a"/></mesh><mesh position={[0,1.1,0]}><coneGeometry args={[0.55,1.4,8]}/><meshStandardMaterial color="#3f8a52" roughness={0.9}/></mesh></group>)}
    {[[-40,-90,18],[10,-110,22],[50,-80,16],[-70,-40,14]].map((m,i)=><mesh key={i} position={[m[0],m[2]*0.5-1,m[1]]}><coneGeometry args={[m[2]*1.1,m[2],10]}/><meshStandardMaterial color="#b4bfae" roughness={1}/></mesh>)}
    {[[-20,-20,6],[22,-48,7],[-24,-60,8]].map((h,i)=><mesh key={i} position={[h[0],-h[2]*0.55,h[1]]}><sphereGeometry args={[h[2]*1.4,24,16]}/><meshStandardMaterial color="#8cc16a" roughness={1}/></mesh>)}
  </>;};

// 5ショット（秒）: 0〜2.5 追う / 2.5〜5 回り込み / 5〜7.5 後ろから速く追う / 7.5〜12 高い所からゆっくり進む / 12〜18 低い横から追って上がる
export const SHOTS=[[0,2.5],[2.5,5],[5,7.5],[7.5,12],[12,18]];
export const ChaseStudy:React.FC=()=>{
  const f=useCurrentFrame();const t=f/FPS;
  const uRed=0.03+0.0105*t,uTeal=uRed-0.03;
  const red=onRoad(road,uRed),teal=onRoad(road,uTeal);
  const rp={p:red.p,yaw:red.yaw};
  const mid={p:[(red.p[0]+teal.p[0])/2,0,(red.p[2]+teal.p[2])/2] as [number,number,number],yaw:red.yaw};
  let cr:{cam:number[];look:number[]},fov=40;
  if(t<2.5)cr=chase(mid,{back:[4.2,3.2],up:[1.0,1.3],side:[-0.8,-2.2],ahead:2,lookY:0.6},t/2.5);
  else if(t<5)cr=flyby(rp,{a:[240,40],r:[4.2,2.6],h:[0.9,0.7]},(t-2.5)/2.5);
  else if(t<7.5)cr=chase(mid,{back:[6,5],up:[1.6,1.8],side:[1.5,0.5],ahead:3,lookY:0.8},(t-5)/2.5);
  else if(t<12){const k=(t-7.5)/4.5;const base=onRoad(road,0.22).p;const c0:[number,number,number]=[base[0]+10,26,base[2]+26],c1:[number,number,number]=[base[0]+6,22,base[2]+8];cr=aerial(c0,c1,[base[0],0,base[2]-18],[base[0]-2,0,base[2]-22],k);fov=34;}
  else cr=sideRise(rp,{side:[2.2,3.4],h:[0.5,2.3],along:-0.9,lookY:[0.4,1.1]},(t-12)/6);
  return <AbsoluteFill style={{background:'linear-gradient(to bottom,#e9a58f 0%,#f2cfae 35%,#b9d6e8 100%)'}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov,position:[0,3,6],near:0.1,far:400}}>
      <Cam cam={cr.cam} look={cr.look} fov={fov}/>
      <hemisphereLight args={['#fff1e0','#8fb06a',0.95]}/><directionalLight position={[-20,30,10]} intensity={1.6} color="#ffe2c0"/>
      <fog attach="fog" args={['#f0d7c2',60,230]}/>
      <World/>
      <Toy p={red.p} yaw={red.yaw} c="#d2402f" spin={t*14}/><Toy p={teal.p} yaw={teal.yaw} c="#2f9aa0" spin={t*14}/>
    </ThreeCanvas>
  </AbsoluteFill>;};
export const RootChase=()=>(<Composition id="ChaseStudy" component={ChaseStudy} durationInFrames={DUR} fps={FPS} width={1920} height={1080}/>);
