// 奥行きの層（2.5D）：生成した絵と、その奥行きの地図（深度。白=手前）から、凹凸のある板を作り、
// カメラが絵の中へ入り込むように動かす。止まった絵を「紙芝居」に見せないための背景。
// 時間は useCurrentFrame から計算（useFrame は使わない）。
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,staticFile,interpolate,Easing,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {z} from 'zod';
import {SoftCam} from '../SoftKit';
import {Grain} from './AmbientStage';

export const depthSceneSchema=z.object({
  src:z.string(), depth:z.string(),
  amount:z.number().default(1.6),            // 凹凸の強さ（板の幅 16 に対して）
  cam0:z.tuple([z.number(),z.number(),z.number()]).default([0,0,10.6]), // カメラの始め [x,y,z]
  cam1:z.tuple([z.number(),z.number(),z.number()]).default([0.8,0.2,8.4]),
  look:z.tuple([z.number(),z.number(),z.number()]).default([0,0,0]),
  shade:z.number().default(0.15),
  brightness:z.number().default(1.25),
  dur:z.number().optional(),                 // カメラが動ききるまでのコマ数（省略で場面の長さ）
});

const vert=`uniform sampler2D dmap;uniform float amt;varying vec2 vUv;
void main(){vUv=uv;vec3 p=position;float d=texture2D(dmap,uv).r;p.z+=d*amt;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`;
const frag=`uniform sampler2D cmap;uniform float bri;varying vec2 vUv;
void main(){vec3 c=texture2D(cmap,vUv).rgb*bri;gl_FragColor=vec4(c,1.0);}`;

// 絵と深度を読み終わるまで書き出しを待つ（読み込み前の空のコマを出さない）
const useTex=(src:string,depth:string)=>{
  const [tx,setTx]=React.useState<THREE.Texture[]|null>(null);
  const [h]=React.useState(()=>delayRender('depth '+src,{timeoutInMilliseconds:120000}));
  React.useEffect(()=>{const L=new THREE.TextureLoader();Promise.all([staticFile(src),staticFile(depth)].map(u=>L.loadAsync(u))).then(a=>{a[0].colorSpace=THREE.SRGBColorSpace;a[0].anisotropy=8;setTx(a);continueRender(h);});},[src,depth]);
  return tx;};
const Plate:React.FC<{tx:THREE.Texture[],amount:number,brightness:number}>=({tx,amount,brightness})=>{
  const mat=useMemo(()=>new THREE.ShaderMaterial({uniforms:{cmap:{value:tx[0]},dmap:{value:tx[1]},amt:{value:amount},bri:{value:brightness}},vertexShader:vert,fragmentShader:frag}),[tx,amount,brightness]);
  // 板は絵より少し大きく（端が見えないように）
  return <mesh material={mat} scale={[1.12,1.12,1]}><planeGeometry args={[16,9,480,270]}/></mesh>;};

export const DepthScene:React.FC<z.infer<typeof depthSceneSchema>>=({src,depth,amount=1.6,cam0=[0,0,10.6],cam1=[0.8,0.2,8.4],look=[0,0,0],shade=0.15,brightness=1.25,dur})=>{
  const f=useCurrentFrame();const {durationInFrames,width,height}=useVideoConfig();const tx=useTex(src,depth);
  const k=interpolate(f,[0,dur??durationInFrames],[0,1],{extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
  const pos=(cam0 as number[]).map((v,i)=>v+((cam1 as number[])[i]-v)*k);
  // 見る先もカメラと少し一緒に動かす（真横へずれすぎて絵の端が見えないように）
  const lk=(look as number[]).map((v,i)=>v+(pos[i]-(cam0 as number[])[i])*(i===2?0:0.55));
  return <AbsoluteFill style={{background:'#0b1419'}}>
    <ThreeCanvas width={width} height={height} camera={{fov:45,position:[0,0,10.6],near:0.1,far:100}} gl={{antialias:true}}>
      <SoftCam pos={pos} look={lk} fov={45}/>
      {tx&&<Plate tx={tx} amount={amount} brightness={brightness}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:`linear-gradient(180deg,rgba(5,10,14,${shade*0.6}) 0%,rgba(5,10,14,${shade*0.2}) 40%,rgba(5,10,14,${shade+0.15}) 100%)`}}/>
    <Grain/>
  </AbsoluteFill>;};
