// SkyKit：空の写真と天文台の部品（町の模型の大きさ。TownKit の Person s≈1.15 と並べる）
// 新しく作った物だけを置く。人・木・建物・ベンチ・望遠鏡は TownKit / StoryKit / LifeKit の既存部品を使う。
//  GlassPlate   … 空の写真板（ガラスの乾板）。黒地に白い星の点。hot で1点だけ橙色に灯る
//  PlateField   … 芝生に敷きつめた写真板（行×列）
//  PlateFan     … 宙で少しずつずれて並ぶ写真板の列（ずらして重ねる＝shift and stack）。k 0→1 でそろう
//  Observatory  … 白い天文台（円柱の建物＋丸屋根。slit 0〜1 で屋根のすき間が開く）
//  DomeRoom     … 天文台の中（床・丸い壁・丸天井。天井のすき間から空が見える）
//  PlateCrate   … 写真板の入った木箱
// 時間は呼ぶ側の useCurrentFrame から渡す（useFrame は使わない）。影は形を決めた Shade。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

const rnd=(s:number)=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
const texCache:{[k:string]:THREE.Texture}={};

// 星の写真の模様（黒地に白い点。古い写真らしく少し青み、ふちに紙の白い帯）
const plateTex=(seed:number)=>{const k='plate'+seed;if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d')!;const r=rnd(seed*97+13);
  g.fillStyle='#e9e2d0';g.fillRect(0,0,256,256);
  const grd=g.createLinearGradient(0,0,256,256);grd.addColorStop(0,'#111a2c');grd.addColorStop(1,'#1b2438');g.fillStyle=grd;g.fillRect(12,12,232,232);
  for(let i=0;i<150;i++){const x=14+r()*228,y=14+r()*228,s=r()<0.08?2.4:r()<0.3?1.5:0.9;g.fillStyle=`rgba(255,255,255,${0.55+r()*0.45})`;g.beginPath();g.arc(x,y,s,0,Math.PI*2);g.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t;};

// 写真板1枚。at は板の中心。rx で前後に傾ける（0＝寝かせる、Math.PI/2＝立てる）。w は1辺
export const GlassPlate:React.FC<{at?:number[],rotY?:number,rx?:number,w?:number,seed?:number,hot?:number,float?:boolean}>=({at=[0,0,0],rotY=0,rx=0,w=0.42,seed=1,hot=0,float=false})=>{
  const tex=plateTex(seed);const T=0.014;
  return <group position={at as any} rotation={[0,rotY,0]} userData={float?{float:true}:{}}>
    <group rotation={[rx,0,0]}>
      <mesh userData={float?{float:true}:{}}><boxGeometry args={[w,T,w]}/><meshStandardMaterial color="#c9d3d8" roughness={0.35} metalness={0.05}/></mesh>
      <mesh position={[0,T/2+0.0015,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[w*0.98,w*0.98]}/><meshStandardMaterial map={tex} roughness={0.5}/></mesh>
      {hot>0&&<mesh position={[w*0.08,T/2+0.006,-w*0.05]} userData={{lintSkip:true,float:true}}><sphereGeometry args={[0.018+0.012*hot,16,12]}/><meshStandardMaterial color="#ffb24a" emissive="#ff9a2e" emissiveIntensity={0.6*hot} roughness={0.4}/></mesh>}
    </group>
  </group>;};

// 芝生に敷きつめた写真板。少しだけ浮かせて（板の厚みの半分）、芝と同じ高さにしない
export const PlateField:React.FC<{at?:number[],cols?:number,rows?:number,gap?:number,w?:number,skip?:number[][]}>=({at=[0,0,0],cols=12,rows=8,gap=0.06,w=0.42,skip=[]})=>{
  const P=useMemo(()=>{const a:any[]=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(skip.some(s=>s[0]===i&&s[1]===j))continue;a.push([(i-(cols-1)/2)*(w+gap),(j-(rows-1)/2)*(w+gap),i*31+j*7+3]);}return a;},[cols,rows,gap,w]);
  return <group position={at as any}>
    {P.map((p,i)=><GlassPlate key={i} at={[p[0],0.009,p[1]]} w={w} seed={p[2]}/>)}
  </group>;};

// 宙に並ぶ写真板の列。k=0 でばらばら（ずれ・回転）、k=1 で1列にそろって、glow で重なった1点が灯る
export const PlateFan:React.FC<{at?:number[],rotY?:number,n?:number,w?:number,k?:number,glow?:number,step?:number,spread?:number}>=({at=[0,0,0],rotY=0,n=10,w=0.42,k=0,glow=0,step=0.07,spread=1})=>{
  const R=useMemo(()=>{const r=rnd(77);return Array.from({length:n},()=>[r()-0.5,r()-0.5,r()-0.5]);},[n]);
  return <group position={at as any} rotation={[0,rotY,0]} userData={{float:true}}>
    {R.map((q,i)=>{const c=i-(n-1)/2;const off=1-k;
      // ばらばら（k=0）：横に間をあけて並ぶ（板どうしが交わらない）。そろう（k=1）：同じ向きの板が前後に step ずつ、横に半分ずつずれて重なる（平行なので交わらない）
      const x=c*w*1.18*spread*off+c*w*0.55*k;const z=q[2]*0.2*off-i*step*k;
      return <GlassPlate key={i} float at={[x,q[1]*0.25*off,z]} rotY={q[0]*0.5*off} rx={Math.PI/2-(0.22+q[1]*0.3)*off} w={w} seed={40+i} hot={i===Math.floor(n/2)?glow:0}/>;})}
  </group>;};

// 白い天文台（外から）。at は底の中心。r は円柱の半径。slit は屋根のすき間の開き 0〜1
export const Observatory:React.FC<{at?:number[],rotY?:number,r?:number,h?:number,slit?:number}>=({at=[0,0,0],rotY=0,r=1.1,h=1.0,slit=0})=>{
  const gap=0.08+0.22*slit; // すき間の角度（ラジアン）
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={r*2.3} d={r*2.3} at={[0,0,0]} h={h} round o={0.3}/>
    <mesh position={[0,h/2,0]}><cylinderGeometry args={[r,r*1.03,h,48]}/><meshStandardMaterial color="#f3f1ec" roughness={0.7}/></mesh>
    <mesh position={[0,h+0.02,0]}><cylinderGeometry args={[r*1.04,r*1.04,0.04,48]}/><meshStandardMaterial color="#c9ccd2" roughness={0.6}/></mesh>
    {/* 丸屋根：すき間（正面の縦の帯）を残して2つの半球の片を回す */}
    <group position={[0,h+0.04,0]}>
      <mesh><sphereGeometry args={[r*0.98,48,24,Math.PI/2+gap/2,Math.PI*2-gap,0,Math.PI/2]}/><meshStandardMaterial color="#e9ecef" roughness={0.35} metalness={0.15} side={THREE.DoubleSide}/></mesh>
      <mesh><sphereGeometry args={[r*0.9,48,24,Math.PI/2-gap/2,gap,0,Math.PI/2]}/><meshStandardMaterial color="#2a3446" roughness={0.9} side={THREE.DoubleSide}/></mesh>
    </group>
    {/* 扉と窓 */}
    <RBox w={0.34} h={0.55} d={0.05} r={0.02} at={[0,0,r*1.0]} color="#5d7896" shadow={false} sink/>
    {[-0.6,0.6].map(a=><mesh key={a} position={[Math.sin(a)*r*1.005,h*0.62,Math.cos(a)*r*1.005]} rotation={[0,a,0]}><planeGeometry args={[0.16,0.22]}/><meshStandardMaterial color="#a9cbe0" roughness={0.3}/></mesh>)}
  </group>;};

// 天文台の中。原点が床の中心。R は丸い部屋の半径。slit 0〜1 で天井のすき間が開き、空が見える
export const DomeRoom:React.FC<{R?:number,H?:number,slit?:number}>=({R=6,H=3.2,slit=1})=>{
  const gap=0.05+0.3*slit;
  return <group>
    {/* 床（木の板）とふちの台。物の下の影(Shade)と同じ高さにしないよう、床は1cm下げる */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,0]} userData={{lintSkip:true}}><circleGeometry args={[R,64]}/><meshStandardMaterial color="#c99b6b" roughness={0.85}/></mesh>
    {Array.from({length:14},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-R+i*R/7+R/14,-0.008,0]} userData={{lintSkip:true}}><planeGeometry args={[0.02,R*2*Math.sqrt(Math.max(0,1-((-R+i*R/7+R/14)/R)**2))]}/><meshBasicMaterial color="#a77a4f"/></mesh>)}
    {/* 丸い壁（内側を見せる） */}
    <mesh position={[0,H/2,0]} userData={{lintSkip:true}}><cylinderGeometry args={[R,R,H,64,1,true]}/><meshStandardMaterial color="#eef0f2" roughness={0.75} side={THREE.BackSide}/></mesh>
    {/* 壁の手すりの通路 */}
    <mesh position={[0,H*0.72,0]} rotation={[Math.PI/2,0,0]} userData={{lintSkip:true}}><torusGeometry args={[R-0.25,0.025,8,96]}/><meshStandardMaterial color="#8d939c" metalness={0.4} roughness={0.4}/></mesh>
    <mesh position={[0,H*0.55,0]} userData={{lintSkip:true}}><cylinderGeometry args={[R-0.02,R-0.02,0.06,64,1,true]}/><meshStandardMaterial color="#b8bec6" side={THREE.BackSide}/></mesh>
    {/* 丸天井：すき間（-z 側＝奥の上）を空けて、内側を見せる。骨の線も入れる */}
    <group position={[0,H,0]}>
      <mesh userData={{lintSkip:true}}><sphereGeometry args={[R,64,32,-Math.PI/2+gap/2,Math.PI*2-gap,0,Math.PI/2]}/><meshStandardMaterial color="#dfe3e8" roughness={0.45} metalness={0.2} side={THREE.BackSide}/></mesh>
      {Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;if(Math.abs(((a+Math.PI/2+Math.PI)%(Math.PI*2))-Math.PI)<gap/2+0.05)return null;
        return <mesh key={i} rotation={[0,-a,0]} userData={{lintSkip:true}}><torusGeometry args={[R-0.03,0.022,6,48,Math.PI/2]}/><meshStandardMaterial color="#b9c0c8" metalness={0.3}/></mesh>;})}
    </group>
  </group>;};

// 写真板の入った木箱（ふたなし。中に板が立っている）。at は底の中心
export const PlateCrate:React.FC<{at?:number[],rotY?:number,s?:number,seed?:number}>=({at=[0,0,0],rotY=0,s=1,seed=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.62} d={0.42} at={[0,0,0]} h={0.3} o={0.28}/>
    <RBox w={0.56} h={0.05} d={0.36} r={0.01} at={[0,0,0]} color="#a8774c" shadow={false}/>
    {[[-0.27,0,0.02,0.36],[0.27,0,0.02,0.36]].map((q,i)=><RBox key={i} w={q[2]} h={0.26} d={q[3]} r={0.006} at={[q[0],0,q[1]]} color="#b98757" shadow={false} sink/>)}
    {[-0.17,0.17].map(z=><RBox key={z} w={0.56} h={0.26} d={0.02} r={0.006} at={[0,0,z]} color="#b98757" shadow={false} sink/>)}
    {Array.from({length:7},(_,i)=><GlassPlate key={i} at={[-0.2+i*0.066,0.05+0.15,0]} rotY={Math.PI/2} rx={Math.PI/2} w={0.3} seed={seed*10+i}/>)}
  </group>;
