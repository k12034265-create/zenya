// 「超知能に育てられる、最初の子どもたち」の部品：ぬいぐるみ・おもちゃ・ベビーベッドなど
// 決まり：at は底の中心。影は形を決めた影（Shade）。文字は立体に書かない
import React from 'react';
import * as THREE from 'three';
import {RBox} from './SoftKit';
import {V,Shade,rnd} from './C10parts';
export {V,Shade,rnd};
export const BLUE='#4aa8e8';export const YEL='#e9b320';export const CREAM='#efe6d8';

const Ball:React.FC<{p:number[],r:number,sc?:number[],c:string,rough?:number}>=({p,r,sc=[1,1,1],c,rough=1})=><mesh position={p as any} scale={sc as any}><sphereGeometry args={[r,28,20]}/><meshStandardMaterial color={c} roughness={rough}/></mesh>;
const Cap:React.FC<{p:number[],r:number,l:number,rot?:number[],c:string}>=({p,r,l,rot=[0,0,0],c})=><mesh position={p as any} rotation={rot as any}><capsuleGeometry args={[r,l,8,20]}/><meshStandardMaterial color={c} roughness={1}/></mesh>;

// ぬいぐるみ。kind: rabbit（片耳が折れている）/ bear。lit＝目の小さな光（0〜1、AIが聞いているしるし）。tilt＝首をかしげる
export const PLUSH_H=0.74;
export const Plush:React.FC<{at:number[],s?:number,rotY?:number,lit?:number,kind?:'rabbit'|'bear',tilt?:number,lean?:number,color?:string,shadow?:boolean}>=({at,s=1,rotY=0,lit=0,kind='rabbit',tilt=0,lean=0,color,shadow=true})=>{
  const c=color||(kind==='bear'?'#b98a5e':CREAM);const c2=kind==='bear'?'#e3c9a4':'#f8f2e8';const pink='#e9b3b0';
  const eye=new THREE.Color('#1d2330').lerp(new THREE.Color('#7fd0ff'),lit);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{one:1}}>
    {shadow&&<Shade at={[0,0,0]} w={0.6} d={0.5} o={0.34}/>}
    <group rotation={[lean,0,0]}>
      {/* 体・おなか */}
      <Ball p={[0,0.19,0]} r={0.17} sc={[1,1.1,0.92]} c={c}/>
      <Ball p={[0,0.17,0.075]} r={0.115} sc={[1,1.05,0.6]} c={c2}/>
      {/* 足（前に投げ出して座る）・腕 */}
      {[-1,1].map(k=><group key={k}><Cap p={[k*0.1,0.06,0.13]} r={0.052} l={0.09} rot={[Math.PI/2,0,k*0.25]} c={c}/><Ball p={[k*0.115,0.065,0.215]} r={0.04} sc={[1,1,0.5]} c={c2}/>
        <Cap p={[k*0.165,0.22,0.04]} r={0.042} l={0.1} rot={[0.5,0,k*0.55]} c={c}/></group>)}
      {kind==='rabbit'&&<Ball p={[0,0.1,-0.16]} r={0.045} c={'#fbf7ef'}/>}
      {/* 頭 */}
      <group position={[0,0.47,0.01]} rotation={[0,0,tilt]}>
        <Ball p={[0,0,0]} r={0.14} sc={[1.05,0.95,0.95]} c={c}/>
        <Ball p={[0,-0.035,0.105]} r={0.06} sc={[1.1,0.75,0.7]} c={c2}/>
        <Ball p={[0,-0.012,0.152]} r={0.016} sc={[1.2,0.8,0.8]} c={kind==='bear'?'#3a2a22':pink} rough={0.6}/>
        {[-1,1].map(k=><group key={k}>
          <mesh position={[k*0.058,0.028,0.118]}><sphereGeometry args={[0.019,20,14]}/><meshBasicMaterial color={eye} toneMapped={false}/></mesh>
          <mesh position={[k*0.052,0.036,0.134]}><sphereGeometry args={[0.005,10,8]}/><meshBasicMaterial color={'#ffffff'} toneMapped={false}/></mesh></group>)}
        {kind==='rabbit'?<>
          {/* 左耳はまっすぐ、右耳は途中で前に折れている */}
          <Cap p={[-0.06,0.22,-0.01]} r={0.036} l={0.2} rot={[0,0,0.12]} c={c}/><Cap p={[-0.06,0.22,0.016]} r={0.02} l={0.17} rot={[0,0,0.12]} c={pink}/>
          <Cap p={[0.065,0.17,-0.01]} r={0.036} l={0.1} rot={[0,0,-0.15]} c={c}/>
          <Cap p={[0.09,0.255,0.045]} r={0.035} l={0.1} rot={[1.15,0,-0.2]} c={c}/>
        </>:<>{[-1,1].map(k=><group key={k}><Ball p={[k*0.105,0.105,0]} r={0.052} sc={[1,1,0.6]} c={c}/><Ball p={[k*0.105,0.105,0.018]} r={0.03} sc={[1,1,0.5]} c={c2}/></group>)}</>}
      </group>
    </group>
  </group>;};

// 積み木（3つ重ね）
export const Blocks:React.FC<{at:number[],lit?:number}>=({at,lit=0})=><group position={at as any}>
  {lit>0&&[-1,1].map(k=><mesh key={k} position={[k*0.035,0.25,0.082]}><sphereGeometry args={[0.014,12,10]}/><meshBasicMaterial color={new THREE.Color('#2a2f3a').lerp(new THREE.Color('#7fd0ff'),lit)} toneMapped={false}/></mesh>)}
  <RBox w={0.16} h={0.16} d={0.16} r={0.02} at={[-0.09,0,0]} color={'#e77f67'}/><RBox w={0.16} h={0.16} d={0.16} r={0.02} at={[0.09,0,0.01]} color={'#6fa8dc'}/>
  <RBox w={0.16} h={0.16} d={0.16} r={0.02} at={[0,0.16,0]} rotY={0.3} color={'#f2c94c'} shadow={false}/></group>;
// 絵本（立てかけた3冊）
export const Books:React.FC<{at:number[],lit?:number}>=({at,lit=0})=><group position={at as any}>
  {lit>0&&[-1,1].map(k=><mesh key={k} position={[0.024,0.2+k*0.035,0.06]}><sphereGeometry args={[0.012,12,10]}/><meshBasicMaterial color={new THREE.Color('#2a2f3a').lerp(new THREE.Color('#7fd0ff'),lit)} toneMapped={false}/></mesh>)}
  {[['#7fb685',0.26,0],['#e9a15b',0.3,0.045],['#8fa6d6',0.24,0.09]].map(([c,h,x],i)=><RBox key={i} w={0.04} h={h as number} d={0.2} r={0.008} at={[(x as number)-0.045,0,0]} color={c as string} shadow={i===0}/>)}</group>;
// おもちゃのロボット（箱の体。棚の飾り）
export const ToyBot:React.FC<{at:number[],lit?:number}>=({at,lit=0})=>{const eye=new THREE.Color('#2a2f3a').lerp(new THREE.Color('#7fd0ff'),lit);return <group position={at as any} userData={{one:1}}>
  <RBox w={0.2} h={0.2} d={0.14} r={0.03} at={[0,0.06,0]} color={'#9fb7c9'} shadow={false}/><RBox w={0.16} h={0.13} d={0.12} r={0.03} at={[0,0.258,0]} color={'#c9d6df'} shadow={false}/>
  {[-1,1].map(k=><group key={k}><RBox w={0.06} h={0.06} d={0.08} r={0.015} at={[k*0.06,0,0]} color={'#6f8799'}/><RBox w={0.04} h={0.14} d={0.05} r={0.015} at={[k*0.118,0.1,0]} color={'#6f8799'} shadow={false}/>
    <mesh position={[k*0.035,0.328,0.062]}><sphereGeometry args={[0.014,14,10]}/><meshBasicMaterial color={eye} toneMapped={false}/></mesh></group>)}
  <mesh position={[0,0.405,0]}><cylinderGeometry args={[0.006,0.006,0.05,8]}/><meshStandardMaterial color={'#6f8799'}/></mesh><mesh position={[0,0.435,0]}><sphereGeometry args={[0.014,12,8]}/><meshStandardMaterial color={'#e77f67'}/></mesh></group>;};

// ベビーベッド（柵つき）。at＝床。中に毛布のふくらみ（赤ちゃんは顔を描かない）
export const CRIB_TOP=0.62;
export const Crib:React.FC<{at:number[],rotY?:number,night?:boolean,children?:any}>=({at,rotY=0,night=false,children})=>{const W=1.15,D=0.62;const wood=night?'#b9a88e':'#f3ead9';
  const bars:number[][]=[];for(let i=0;i<=8;i++){bars.push([-W/2+i*W/8,D/2]);bars.push([-W/2+i*W/8,-D/2]);}for(let i=1;i<4;i++){bars.push([-W/2,-D/2+i*D/4]);bars.push([W/2,-D/2+i*D/4]);}
  return <group position={at as any} rotation={[0,rotY,0]} userData={{one:1}}>
    <Shade at={[0,0,0]} w={W+0.35} d={D+0.3} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b],i)=><RBox key={i} w={0.05} h={0.95} d={0.05} r={0.015} at={[a*W/2,0,b*D/2]} color={wood} shadow={false}/>)}
    <RBox w={W} h={0.06} d={D} r={0.02} at={[0,0.34,0]} color={wood} shadow={false}/>
    <RBox w={W-0.06} h={0.07} d={D-0.06} r={0.03} at={[0,0.4,0]} color={'#fbf8f1'} shadow={false}/>
    {bars.map(([x,z],i)=><mesh key={i} position={[x,0.4+0.25,z]}><cylinderGeometry args={[0.011,0.011,0.5,10]}/><meshStandardMaterial color={wood} roughness={0.8}/></mesh>)}
    {[D/2,-D/2].map(z=><RBox key={z} w={W} h={0.035} d={0.035} r={0.012} at={[0,0.9,z]} color={wood} shadow={false}/>)}
    {[W/2,-W/2].map(x=><RBox key={x} w={0.035} h={0.035} d={D} r={0.012} at={[x,0.9,0]} color={wood} shadow={false}/>)}
    {/* 毛布のふくらみと小さな枕 */}
    <mesh position={[0.08,0.5,0]} scale={[1.6,0.5,0.9]}><sphereGeometry args={[0.16,24,16]}/><meshStandardMaterial color={'#bcd4de'} roughness={1}/></mesh>
    <mesh position={[-0.3,0.49,0]} scale={[1,0.75,1]}><sphereGeometry args={[0.075,20,14]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.8}/></mesh>
    <RBox w={0.26} h={0.04} d={0.3} r={0.02} at={[-0.36,0.45,0]} color={'#ffffff'} shadow={false}/>
    {children}
  </group>;};

// 壁の丸い時計（文字なし、目盛りだけ）。hour は 0〜12 の小数
export const WallClock:React.FC<{at:number[],hour:number,r?:number}>=({at,hour,r=0.24})=>{const hA=-(hour%12)/12*Math.PI*2,mA=-(hour%1)*Math.PI*2;return <group position={at as any}>
  <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0.02]}><cylinderGeometry args={[r,r,0.04,48]}/><meshStandardMaterial color={'#f4f1ea'} roughness={0.6}/></mesh>
  {Array.from({length:12},(_,i)=><mesh key={i} position={[Math.sin(i/12*Math.PI*2)*r*0.82,Math.cos(i/12*Math.PI*2)*r*0.82,0.045]} rotation={[0,0,-i/12*Math.PI*2]}><boxGeometry args={[0.012,i%3?0.03:0.05,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh>)}
  <group position={[0,0,0.046]} rotation={[0,0,hA]}><mesh position={[0,r*0.25,0]}><boxGeometry args={[0.022,r*0.5,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh></group>
  <group position={[0,0,0.054]} rotation={[0,0,mA]}><mesh position={[0,r*0.36,0]}><boxGeometry args={[0.013,r*0.72,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh></group></group>;};

// 人のコマ（顔は描かない）。at＝立つ時は床、座る時はおしりの下の面。向きは +z。k＝大きさ（1で身長約1.6m）
export const SKIN='#f3d2b3';
export const Person:React.FC<{at:number[],k?:number,rotY?:number,shirt?:string,pants?:string,hair?:string,pose?:'stand'|'sit'|'chair',long?:boolean,head?:number,shadow?:boolean}>=({at,k=1,rotY=0,shirt='#6fa8dc',pants='#5d6b82',hair='#4a3a30',pose='stand',long=false,head=1,shadow=true})=>{
  const M=(c:string)=><meshStandardMaterial color={c} roughness={0.9}/>;const sit=pose!=='stand';const hip=sit?0.07:0.72;const hr=0.14*head;const hy=hip+0.62+hr*0.75;
  return <group position={at as any} rotation={[0,rotY,0]} userData={{one:1}}>
    {shadow&&<Shade at={[0,pose==='chair'?-at[1]+0:0,sit?0.12*k:0]} w={(sit?0.75:0.6)*k} d={(sit?0.95:0.6)*k} o={0.3}/>}
    <group scale={k}>
      {/* 脚 */}
      {[-1,1].map(q=>sit?<group key={q}><mesh position={[q*0.09,0.07,0.2]} rotation={[Math.PI/2,0,q*0.12]}><capsuleGeometry args={[0.07,0.34,6,14]}/>{M(pants)}</mesh>
          {pose==='chair'&&<mesh position={[q*0.11,-0.13,0.42]}><capsuleGeometry args={[0.06,0.3,6,14]}/>{M(pants)}</mesh>}</group>
        :<mesh key={q} position={[q*0.085,0.37,0]}><capsuleGeometry args={[0.07,0.6,6,14]}/>{M(pants)}</mesh>)}
      {/* 胴 */}
      <mesh position={[0,hip+0.3,0]}><capsuleGeometry args={[0.16,0.3,8,20]}/>{M(shirt)}</mesh>
      {/* 腕 */}
      {[-1,1].map(q=><mesh key={q} position={[q*0.2,hip+0.3,sit?0.07:0.01]} rotation={[sit?-0.5:0,0,q*0.16]}><capsuleGeometry args={[0.05,0.3,6,12]}/>{M(shirt)}</mesh>)}
      {/* 頭と髪 */}
      <mesh position={[0,hy,0]}><sphereGeometry args={[hr,28,20]}/>{M(SKIN)}</mesh>
      <mesh position={[0,hy+hr*0.3,-hr*0.32]} scale={[1.05,0.92,1.02]}><sphereGeometry args={[hr,28,20]}/>{M(hair)}</mesh>
      {long&&<mesh position={[0,hy-hr*0.55,-hr*0.62]} scale={[1.0,1.3,0.6]}><sphereGeometry args={[hr,20,14]}/>{M(hair)}</mesh>}
    </group></group>;};
