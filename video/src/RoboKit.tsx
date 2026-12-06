// ロボットの部品キット（RoboKit）。「ロボット」が出てくる場面用（AIそのものの姿としては使わない）
// 人型・車輪つきの手伝いロボ・犬型・小さな丸いロボ。at は底の中心。文字は書かない。目の光は弱め
import React from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {PERSON_S} from './LifeKit';

export const ROBO={WHITE:'#eceef1',GREY:'#9aa1ab',JOINT:'#5d6470',VISOR:'#15181d',EYE:'#7fd8f6',ACC:'#f2a65a'};
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.45,m=0.1})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const Eye:React.FC<{at:number[],w:number,h:number,on:number,color?:string}>=({at,w,h,on,color=ROBO.EYE})=><mesh position={at as any}><planeGeometry args={[w,h]}/><meshBasicMaterial color={new THREE.Color('#2a3440').lerp(new THREE.Color(color),on).getStyle()}/></mesh>;

// 人型ロボット：白い丸みのある体、黒いバイザーに目の光2つ。人（Person）と同じ大きさ（s=PERSON_S で約1.75m）。walk・wave・eye（0〜1）
export const Humanoid:React.FC<{at?:number[],rotY?:number,s?:number,walk?:number,wave?:number,eye?:number,accent?:string}>=({at=[0,0,0],rotY=0,s=PERSON_S,walk=0,wave=0,eye=1,accent=ROBO.ACC})=>{
  const sw=Math.sin(walk)*0.4;const LEG=0.24,BODY=0.22,HY=LEG+BODY+0.04;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.24} d={0.2} at={[0,0,0]} h={0.5} round o={0.34}/>
    {[-1,1].map(q=><group key={q} position={[q*0.045,LEG,0]} rotation={[q*sw,0,0]}>
      <mesh position={[0,-0.06,0]} {...SK}><capsuleGeometry args={[0.032,0.08,6,12]}/><M c={ROBO.WHITE}/></mesh>
      <mesh position={[0,-0.12,0]} {...SK}><sphereGeometry args={[0.03,14,10]}/><M c={ROBO.JOINT} m={0.4}/></mesh>
      <mesh position={[0,-0.18,0]} {...SK}><capsuleGeometry args={[0.028,0.07,6,12]}/><M c={ROBO.WHITE}/></mesh>
      <RBox w={0.065} h={0.03} d={0.11} r={0.012} at={[0,-LEG,0.015]} color={ROBO.GREY} shadow={false} sink/>
    </group>)}
    <RBox w={0.13} h={0.06} d={0.09} r={0.025} at={[0,LEG-0.03,0]} color={ROBO.JOINT} shadow={false} sink/>
    <RBox w={0.17} h={BODY-0.02} d={0.12} r={0.04} at={[0,LEG+0.02,0]} color={ROBO.WHITE} rough={0.4} shadow={false} sink/>
    <mesh position={[0,LEG+BODY*0.62,0.062]} {...SK}><circleGeometry args={[0.022,24]}/><meshBasicMaterial color={new THREE.Color('#3a3f48').lerp(new THREE.Color(accent),0.4+0.6*eye).getStyle()}/></mesh>
    {[-1,1].map(q=>{const up=q>0?wave*2.6:0;return <group key={q} position={[q*0.105,LEG+BODY-0.03,0]} rotation={[-q*sw*0.8,0,q*(0.1+up)]}>
      <mesh {...SK}><sphereGeometry args={[0.03,14,10]}/><M c={ROBO.JOINT} m={0.4}/></mesh>
      <mesh position={[0,-0.08,0]} {...SK}><capsuleGeometry args={[0.024,0.1,6,10]}/><M c={ROBO.WHITE}/></mesh>
      <mesh position={[0,-0.17,0]} {...SK}><sphereGeometry args={[0.027,12,10]}/><M c={ROBO.GREY} m={0.3}/></mesh>
    </group>;})}
    <mesh position={[0,LEG+BODY+0.0175,0]} {...SK}><cylinderGeometry args={[0.025,0.03,0.045,12]}/><M c={ROBO.JOINT} m={0.4}/></mesh>
    <RBox w={0.16} h={0.13} d={0.14} r={0.05} at={[0,HY,0]} color={ROBO.WHITE} rough={0.4} shadow={false} sink/>
    <RBox w={0.13} h={0.06} d={0.02} r={0.02} at={[0,HY+0.035,0.062]} color={ROBO.VISOR} rough={0.2} shadow={false} sink/>
    {[-1,1].map(q=><Eye key={q} at={[q*0.03,HY+0.065,0.0735]} w={0.022} h={0.012} on={eye}/>)}
    {[-1,1].map(q=><mesh key={'e'+q} position={[q*0.083,HY+0.065,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.025,0.025,0.012,16]}/><M c={ROBO.GREY} m={0.3}/></mesh>)}
  </group>;};

// 車輪つきの手伝いロボ：丸い台に車輪、細い胴、頭は画面（目と口を画面に表示）。高さ約1.2m。happy で口が笑う
export const HelperBot:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,eye?:number,happy?:boolean}>=({at=[0,0,0],rotY=0,s=1,t=0,eye=1,happy=true})=>{
  const blink=(t%3.2)>3.05?0.15:1;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={1.2} round o={0.32}/>
    <mesh position={[0,0.09,0]}><cylinderGeometry args={[0.25,0.27,0.14,40]}/><M c={ROBO.WHITE} r={0.4}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*0.26,0.06,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.06,0.06,0.04,24]}/><M c={ROBO.VISOR} r={0.7}/></mesh>)}
    <mesh position={[0,0.16+0.004,0]} {...SK}><cylinderGeometry args={[0.2,0.25,0.02,40]}/><M c={ROBO.GREY} m={0.3}/></mesh>
    <mesh position={[0,0.45,0]} {...SK}><capsuleGeometry args={[0.15,0.32,8,20]}/><M c={ROBO.WHITE} r={0.4}/></mesh>
    <mesh position={[0,0.5,0.156]} {...SK}><circleGeometry args={[0.035,24]}/><meshBasicMaterial color={ROBO.EYE}/></mesh>
    {[-1,1].map(q=><group key={q} position={[q*0.17,0.6,0]} rotation={[-0.3,0,q*0.35]}>
      <mesh position={[0,-0.1,0]} {...SK}><capsuleGeometry args={[0.03,0.16,6,10]}/><M c={ROBO.WHITE}/></mesh>
      <mesh position={[0,-0.21,0]} {...SK}><sphereGeometry args={[0.035,12,10]}/><M c={ROBO.GREY} m={0.3}/></mesh></group>)}
    <mesh position={[0,0.8,0]} {...SK}><cylinderGeometry args={[0.03,0.04,0.08,16]}/><M c={ROBO.JOINT} m={0.4}/></mesh>
    <RBox w={0.38} h={0.27} d={0.07} r={0.04} at={[0,0.83,0]} color={ROBO.WHITE} rough={0.4} shadow={false} sink/>
    <RBox w={0.33} h={0.22} d={0.01} r={0.03} at={[0,0.855,0.031]} color={ROBO.VISOR} rough={0.2} shadow={false} sink/>
    {[-1,1].map(q=><mesh key={q} position={[q*0.07,0.985,0.046]} scale={[1,blink*eye+0.05,1]}><circleGeometry args={[0.028,24]}/><meshBasicMaterial color={ROBO.EYE}/></mesh>)}
    <mesh position={[0,0.925,0.046]} rotation={[0,0,happy?Math.PI*1.15:0]}><ringGeometry args={[0.035,0.045,24,1,0,happy?Math.PI*0.7:0.001]}/><meshBasicMaterial color={ROBO.EYE}/></mesh>
    {!happy&&<mesh position={[0,0.92,0.046]}><planeGeometry args={[0.06,0.008]}/><meshBasicMaterial color={ROBO.EYE}/></mesh>}
  </group>;};

// 犬型ロボット：四本脚、箱の体、バイザーの顔。walk で脚が動く。長さ約0.7m
export const RoboDog:React.FC<{at?:number[],rotY?:number,s?:number,walk?:number,eye?:number}>=({at=[0,0,0],rotY=0,s=1,walk=0,eye=1})=>{
  const L1=0.15,L2=0.15,HIP=0.27;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.4} d={0.75} at={[0,0,0]} h={0.4} o={0.32}/>
    <RBox w={0.22} h={0.13} d={0.5} r={0.05} at={[0,HIP-0.04,0]} color={ROBO.ACC} rough={0.4} shadow={false} sink/>
    <RBox w={0.18} h={0.03} d={0.36} r={0.012} at={[0,HIP+0.085,0]} color={ROBO.VISOR} shadow={false} sink/>
    {[[1,1],[-1,1],[1,-1],[-1,-1]].map(([x,z],i)=>{const ph=Math.sin(walk+(i===0||i===3?0:Math.PI))*0.35;
      return <group key={i} position={[x*0.13,HIP,z*0.19]} rotation={[ph-0.5*z*0+0.35,0,0]}>
        <mesh {...SK}><sphereGeometry args={[0.04,14,10]}/><M c={ROBO.JOINT} m={0.4}/></mesh>
        <mesh position={[0,-L1/2,0]} {...SK}><capsuleGeometry args={[0.03,L1-0.04,6,10]}/><M c={ROBO.GREY} m={0.3}/></mesh>
        <group position={[0,-L1,0]} rotation={[-0.7,0,0]}>
          <mesh {...SK}><sphereGeometry args={[0.028,12,10]}/><M c={ROBO.JOINT} m={0.4}/></mesh>
          <mesh position={[0,-L2/2,0]} {...SK}><capsuleGeometry args={[0.022,L2-0.03,6,10]}/><M c={ROBO.VISOR}/></mesh>
          <mesh position={[0,-L2,0]} {...SK}><sphereGeometry args={[0.03,12,10]}/><M c={ROBO.VISOR}/></mesh>
        </group></group>;})}
    <group position={[0,HIP+0.05,0.27]}>
      <RBox w={0.16} h={0.12} d={0.15} r={0.04} at={[0,0,0]} color={ROBO.ACC} rough={0.4} shadow={false} sink/>
      <RBox w={0.13} h={0.05} d={0.02} r={0.015} at={[0,0.035,0.068]} color={ROBO.VISOR} shadow={false} sink/>
      {[-1,1].map(q=><Eye key={q} at={[q*0.032,0.06,0.0795]} w={0.02} h={0.012} on={eye}/>)}
    </group>
    <mesh position={[0,HIP+0.05,-0.27]} rotation={[-0.7,0,0]} {...SK}><cylinderGeometry args={[0.008,0.008,0.14,8]}/><M c={ROBO.JOINT}/></mesh>
  </group>;};

// 小さな丸いロボ：床に置いた玉の体にバイザーと目、小さなアンテナ。高さ約0.35m。look で顔を左右に
export const PebbleBot:React.FC<{at?:number[],rotY?:number,s?:number,eye?:number,look?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,eye=1,look=0,color=ROBO.WHITE})=>{
  const R=0.15;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.32} d={0.32} at={[0,0,0]} h={0.35} round o={0.32}/>
    <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.1,0.11,0.04,32]}/><M c={ROBO.GREY} m={0.3}/></mesh>
    <group position={[0,0.04+R*0.92,0]} rotation={[0,look,0]}>
      <mesh {...SK}><sphereGeometry args={[R,32,24]}/><M c={color} r={0.35}/></mesh>
      <mesh position={[0,0.02,0]} scale={[1,0.55,1]} {...SK}><sphereGeometry args={[R*1.005,32,16,-Math.PI*0.3+Math.PI/2,Math.PI*0.6,Math.PI*0.3,Math.PI*0.4]}/><M c={ROBO.VISOR} r={0.2}/></mesh>
      {[-1,1].map(q=><mesh key={q} position={[q*0.042,0.022,R*0.985+0.004]}><circleGeometry args={[0.016,20]}/><meshBasicMaterial color={new THREE.Color('#2a3440').lerp(new THREE.Color(ROBO.EYE),eye).getStyle()}/></mesh>)}
      <mesh position={[0,R+0.03,0]} {...SK}><cylinderGeometry args={[0.005,0.005,0.07,8]}/><M c={ROBO.JOINT}/></mesh>
      <mesh position={[0,R+0.07,0]} {...SK}><sphereGeometry args={[0.014,12,10]}/><meshBasicMaterial color={ROBO.ACC}/></mesh>
    </group>
  </group>;};
