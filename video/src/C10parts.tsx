// 10本目で使う共通の部品（色・影・AIの箱・停止ボタン）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox} from './SoftKit';
import {st,en,at,fo,ease,C10_DUR,FPS} from './c10script';
export const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';export const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
export const ORANGE='#f08a3c';export const RED='#d9423b';export const INK='#1d2330';export const GREEN='#2f7a4f';

export const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
export let SHADE_TEX:THREE.Texture|null=null;
export const shadeTex=()=>{if(SHADE_TEX)return SHADE_TEX;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.filter='blur(22px)';g.fillStyle='#000';const r=40,m=44;g.beginPath();(g as any).roundRect(m,m,256-2*m,256-2*m,r);g.fill();SHADE_TEX=new THREE.CanvasTexture(c);return SHADE_TEX;};
export const Shade:React.FC<{at:number[],w:number,d:number,o?:number,rotY?:number}>=({at,w,d,o=0.35,rotY=0})=><mesh position={[at[0],at[1]+0.002,at[2]]} rotation={[-Math.PI/2,0,rotY]} renderOrder={1} userData={{shadow:1}}><planeGeometry args={[w,d]}/><meshBasicMaterial map={shadeTex()} transparent opacity={o} depthWrite={false} color={'#000'} toneMapped={false}/></mesh>;
export const Spot:React.FC<any>=({position,target,...rest})=>{const t=useMemo(()=>new THREE.Object3D(),[]);t.position.set(target[0],target[1],target[2]);return <><primitive object={t}/><spotLight position={position} target={t} {...rest}/></>;};

// ================= AIの箱（9本目で決めた絵：ガラスの箱と回る輪） =================
// yel＝止められそう（輪が速くなる・ふちが黄）。0〜1
export const aiYel=(s:number)=>Math.max(fo(s,st('o1b')-0.2,en('o1b')+0.3,0.3,0.4),fo(s,at('a3','はい')-0.2,en('a3')+0.6,0.3,0.6),fo(s,st('a5'),en('a5')+0.3,0.5,0.5),fo(s,st('a26'),en('a30')+0.3,0.4,0.5),fo(s,at('a40','嫌が')-0.2,en('a40')+1.2,0.4,0.6),fo(s,st('b8'),en('b11')+0.4,0.4,0.6),fo(s,st('c15'),en('c16')+0.4,0.4,0.6),fo(s,st('d5'),en('d5')+0.3,0.3,0.5),fo(s,st('h9'),en('h16')+0.4,0.5,0.6),fo(s,st('g2'),en('g2')+0.3,0.3,0.5));
// 最後：輪がゆっくり止まる…と思ったら、もう一度だけ小さく回る
export const spinMul=(s:number)=>{const a=st('j12'),b=en('j12')+0.4;if(s<a)return 1;const slow=1-0.96*ease((s-a)/(b-a));const kick=Math.exp(-Math.pow((s-b-0.7)/0.25,2))*1.6;return slow+kick;};
export let SPIN:number[]|null=null;
export const spinAt=(s:number)=>{if(!SPIN){SPIN=[0];let a=0;for(let k=1;k*0.1<C10_DUR/FPS+5;k++){const y=aiYel((k-0.5)*0.1);a+=0.1*(1+1.8*y)*spinMul((k-0.5)*0.1);SPIN.push(a);}}
  const k=Math.max(0,s/0.1),i=Math.min(SPIN.length-2,Math.floor(k));return SPIN[i]+(SPIN[i+1]-SPIN[i])*(k-i);};
export const ledOf=(s:number)=>new THREE.Color('#36d27a').lerp(new THREE.Color('#f2c230'),aiYel(s));
export const Core:React.FC<{t:number,led:THREE.Color}>=({t,led})=><group>
  <mesh><cylinderGeometry args={[0.006,0.006,0.58,8]}/><meshStandardMaterial color="#8d939c" metalness={0.8} roughness={0.3}/></mesh>
  <mesh><sphereGeometry args={[0.045,24,16]}/><meshStandardMaterial color="#2a2f3a" metalness={0.7} roughness={0.25}/></mesh>
  {[[0.195,0.7,0,0.3],[0.155,0,0.9,1.1],[0.115,0.5,0.4,0]].map(([r,a,b,c],i)=><group key={i} rotation={[a*t+(i?0:0.4),b*t+i,c]}>
    <mesh><torusGeometry args={[r,0.008,12,72]}/><meshStandardMaterial color="#c9ccd2" metalness={0.85} roughness={0.25}/></mesh>
    <mesh><torusGeometry args={[r+0.0095,0.003,6,72]}/><meshBasicMaterial color={led} toneMapped={false}/></mesh></group>)}
</group>;
export const AIBox:React.FC<{p:THREE.Vector3,s:number,rotY?:number}>=({p,s,rotY=0.25})=>{const led=ledOf(s);return <group position={p} rotation={[0,rotY,0]}>
  {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45}/></mesh>)}
  {[[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]].map(([x,z],i)=><mesh key={i} position={[x,0,z]}><boxGeometry args={[0.02,0.58,0.02]}/><meshStandardMaterial color="#d9d6ce" roughness={0.4}/></mesh>)}
  <mesh position={[0,0,-0.2]}><boxGeometry args={[0.46,0.58,0.012]}/><meshStandardMaterial color="#161a22" roughness={0.7}/></mesh>
  <mesh position={[0,0,0.205]}><boxGeometry args={[0.44,0.58,0.006]}/><meshStandardMaterial color="#b9c7d4" transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/></mesh>
  {[-0.242,0.242].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[0.006,0.58,0.36]}/><meshStandardMaterial color="#b9c7d4" transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/></mesh>)}
  <Core t={spinAt(s)} led={led}/>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
</group>;};

// ================= 停止ボタン（透明なカバー付き） =================
// at＝台の底の中心（机の上面に置く）。cover 0＝閉、1＝開
export const StopButton:React.FC<{at:number[],cover?:number,press?:number}>=({at,cover=0,press=0})=><group position={at as any}>
  <RBox w={0.3} h={0.06} d={0.3} r={0.02} at={[0,0,0]} color={'#3a3d45'}/>
  <RBox w={0.22} h={0.02} d={0.22} r={0.01} at={[0,0.06,0]} color={'#f2c230'}/>
  <mesh position={[0,0.08+0.03-0.028*press,0]}><cylinderGeometry args={[0.07,0.075,0.06,40]}/><meshStandardMaterial color={RED} roughness={0.45}/></mesh>
  {/* カバー：奥のふちを軸に開く。半透明はこの1枚だけ */}
  <group position={[0,0.08,-0.12]} rotation={[-1.9*ease(cover),0,0]}>
    <mesh position={[0,0.055,0.12]} userData={{ns:1}}><boxGeometry args={[0.24,0.11,0.24]}/><meshStandardMaterial color={'#cfe3f2'} transparent opacity={0.22} roughness={0.08} depthWrite={false}/></mesh>
  </group>
</group>;

