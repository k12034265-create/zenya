// やわらかいクレイ調の部品（角の丸い家・丸い塊の木・やさしい光・奥のぼけ）
// 人は Person2 を <Person2Clay.Provider value={1}> で包んでクレイ人形ふうにする（新しい人の部品は作らない）
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RBox,Shade} from '../SoftKit';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const roofG=new Map<string,THREE.BufferGeometry>();const roofGeo=(a:number,d:number)=>{const k=a.toFixed(3)+d.toFixed(3);if(!roofG.has(k))roofG.set(k,new RoundedBoxGeometry(d,a,a,4,0.07));return roofG.get(k)!;};
import {Person2Clay} from '../Person2';

export const CLAY={
  day:{sky:['#9fd0ee','#f3efe6'],hemi:['#fff7ec','#c9b79c',1.25],sun:['#fff1dc',1.35],ground:'#b5dc8f',fog:'#eef3ee'},
  dusk:{sky:['#f3b98f','#f7dcc0'],hemi:['#ffe9d6','#a98f86',1.1],sun:['#ffcf9e',1.25],ground:'#c4d79a',fog:'#f2d7c2'},
  night:{sky:['#24305a','#4a5a8c'],hemi:['#b9c6ff','#3a3550',0.75],sun:['#ffe4b8',0.6],ground:'#6f8f78',fog:'#3a4670'},
  room:{sky:['#f3ece2','#f3ece2'],hemi:['#fff6ea','#bfa58a',1.2],sun:['#fff3e2',1.2],ground:'#d9c3a3',fog:'#f3ece2'},
} as const;
export type ClayTime=keyof typeof CLAY;
const PASTEL={wall:['#f4e6cf','#f2d2c4','#dfe8f1','#e9f0dc','#f6dcb5','#e7dcf0'],roof:['#d9705f','#6f8fb8','#7fae8a','#c98b5b','#9b84b8','#e0a14f']};

// 角の丸い家（壁・丸めた屋根・窓・戸）。at は底の中心
export const ClayHouse:React.FC<{at?:number[],w?:number,d?:number,h?:number,k?:number,rotY?:number,lit?:number}>=({at=[0,0,0],w=1.1,d=0.9,h=0.8,k=0,rotY=0,lit=0})=>{
  const wall=PASTEL.wall[k%6],roof=PASTEL.roof[(k*5+1)%6];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={h} d={d} r={0.09} color={wall} rough={0.95}/>
    <group position={[0,h-0.02,0]}><mesh rotation={[Math.PI/4,0,0]} geometry={roofGeo(d*0.8,w*1.12)}><meshStandardMaterial color={roof} roughness={0.9}/></mesh></group>
    {[-1,1].map(q=><mesh key={q} position={[q*w*0.24,h*0.58,d/2+0.006]}><planeGeometry args={[w*0.2,h*0.24]}/><meshStandardMaterial color={lit?'#ffd98a':'#9cc1dc'} emissive={lit?'#ffcf70':'#000'} emissiveIntensity={lit} roughness={0.4}/></mesh>)}
    <RBox w={w*0.2} h={h*0.42} d={0.03} r={0.02} at={[0,0,d/2-0.005]} color="#a8754f" shadow={false} sink/>
  </group>;};

// 丸い塊を3〜4個重ねた木
export const ClayTree:React.FC<{at?:number[],s?:number,k?:number,t?:number}>=({at=[0,0,0],s=1,k=0,t=0})=>{
  const g=['#7fbf72','#8fca7a','#6fb06a','#9ccf82'][k%4];const sw=Math.sin(t*1.3+k)*0.015;
  const B:[number,number,number,number][]=[[0,0.95,0,0.42],[0.24,0.78,0.08,0.3],[-0.22,0.8,-0.05,0.3],[0.02,1.22,0.02,0.28]];
  return <group position={at as any} scale={s}>
    <Shade w={0.7} d={0.7} at={[0,0,0]} h={1} round o={0.28}/>
    <mesh position={[0,0.32,0]}><cylinderGeometry args={[0.06,0.09,0.64,12]}/><meshStandardMaterial color="#9a6b4a" roughness={0.95}/></mesh>
    <group rotation={[0,0,sw]}>{B.map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[r,24,16]}/><meshStandardMaterial color={i%2?g:shadeC(g,0.92)} roughness={0.95}/></mesh>)}</group>
  </group>;};
const shadeC=(c:string,k:number)=>{const o=new THREE.Color(c);o.multiplyScalar(k);return '#'+o.getHexString();};

// 空のグラデーション（カメラの後ろに大きな球）
const SkyDome:React.FC<{top:string,bot:string}>=({top,bot})=>{
  const mat=React.useMemo(()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(bot)}},
    vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){float k=smoothstep(-0.05,0.6,p.y);gl_FragColor=vec4(mix(b,a,k),1.0);}'}),[top,bot]);
  return <mesh material={mat} userData={{lintSkip:true}}><sphereGeometry args={[80,32,16]}/></mesh>;};

const Cam:React.FC<{pos:number[],look:number[],fov:number}>=({pos,look,fov})=>{
  const {camera}=useThree();
  React.useLayoutEffect(()=>{const c=camera as THREE.PerspectiveCamera;c.position.set(pos[0],pos[1],pos[2]);c.fov=fov;c.updateProjectionMatrix();c.lookAt(look[0],look[1],look[2]);});
  return null;};

// 光と空（影は形を決めた板。毎コマ計算する影は使わない）
export const ClayLights:React.FC<{time:ClayTime,sky?:boolean,ground?:boolean}>=({time,sky=true,ground=true})=>{const L=CLAY[time];
  return <>
    {sky&&<SkyDome top={L.sky[0]} bot={L.sky[1]}/>}
    <fog attach="fog" args={[L.fog,9,34]}/>
    <hemisphereLight args={[L.hemi[0],L.hemi[1],L.hemi[2]]}/>
    <directionalLight position={[4,7,5]} color={L.sun[0]} intensity={L.sun[1]}/>
    <directionalLight position={[-5,3,-4]} color="#cfe0ff" intensity={0.25}/>
    {ground&&<mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[40,48]}/><meshStandardMaterial color={L.ground} roughness={1}/></mesh>}
  </>;};

// 奥行きのぼけ：同じカメラで「奥」と「手前」を2枚に描き、奥だけをぼかして重ねる
export const ClayShot:React.FC<{w:number,h:number,time:ClayTime,cam:{pos:number[],look:number[],fov?:number},back:React.ReactNode,front:React.ReactNode,blur?:number}>=({w,h,time,cam,back,front,blur=5})=>{
  const fov=cam.fov??30;
  return <div style={{position:'absolute',inset:0}}>
    <div style={{position:'absolute',inset:-20,filter:`blur(${blur}px) saturate(0.95)`}}>
      <ThreeCanvas width={w+40} height={h+40} gl={{antialias:true}}>
        <Cam pos={cam.pos} look={cam.look} fov={fov}/><ClayLights time={time}/>
        <Person2Clay.Provider value={1}>{back}</Person2Clay.Provider>
      </ThreeCanvas>
    </div>
    <div style={{position:'absolute',inset:-20}}>
      <ThreeCanvas width={w+40} height={h+40} gl={{antialias:true,alpha:true}}>
        <Cam pos={cam.pos} look={cam.look} fov={fov}/><ClayLights time={time} sky={false} ground={false}/>
        <Person2Clay.Provider value={1}>{front}</Person2Clay.Provider>
      </ThreeCanvas>
    </div>
  </div>;};
