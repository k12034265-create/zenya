// 2色の図解キット 追加部品 その4（MonoKit4）：書類とハンコ・固定電話・動画画面
// ハンコ（Hanko）・朱肉（InkPad）・書類（Sheet）と書類の山（DocStack）・固定電話（Landline）・再生画面（PlayScreen）・声の波（Wave・2D）
// 決まり（MonoKit〜3と同じ）: at は底の中心。文字は3Dに書かない（書類は灰色の線）。赤は意味のある1か所（ハンコの印・着信ランプ・再生の印）。発光は弱く
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {Shade,RBox} from './SoftKit';
import {MONO,clamp01,ease} from './MonoKit';

const mix=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp01(k)).getHexString();
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number}>=({c,r=0.85})=><meshStandardMaterial color={c} roughness={r}/>;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ---------- 書類 ----------
export const SHEET_T=0.012;            // 紙1枚の厚み
export const SHEET_W=0.62,SHEET_D=0.44;
// 紙1枚。at は底の中心。imprint 0→1 でハンコの印が濃くなる（赤は1か所＝印だけ）。lines＝灰色の線の数。fade＝印を薄くする（0〜1）
export const Sheet:React.FC<{at?:number[],rotY?:number,s?:number,lines?:number,imprint?:number,stampAt?:number[],seed?:number,hi?:number,body?:string}>=
({at=[0,0,0],rotY=0,s=1,lines=6,imprint=0,stampAt=[0.18,0.12],seed=1,hi=-1,body=MONO.LIGHT})=>{
  const top=SHEET_T;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <mesh position={[0,SHEET_T/2,0]} {...SK}><boxGeometry args={[SHEET_W,SHEET_T,SHEET_D]}/><M c={body} r={0.9}/></mesh>
    {/* 見出しの線と本文の線：紙の上面から3mm手前（上）に薄い板 */}
    <mesh position={[-0.12,top+0.003,-SHEET_D/2+0.07]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[0.24,0.026]}/><meshBasicMaterial color={MONO.OBJ2}/></mesh>
    {Array.from({length:lines},(_,i)=>{const w=(i===lines-1?0.26:0.42+rnd(i*7+seed*13)*0.12);const z=-SHEET_D/2+0.14+i*0.05;
      return <mesh key={i} position={[-SHEET_W/2+0.06+w/2,top+0.003,z]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}>
        <planeGeometry args={[w,0.014]}/><meshBasicMaterial color={i===hi?MONO.RED:MONO.BAR}/></mesh>;})}
    {/* 署名の線（右下） */}
    <mesh position={[0.1,top+0.003,SHEET_D/2-0.06]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[0.22,0.008]}/><meshBasicMaterial color={MONO.OBJ2}/></mesh>
    {imprint>0&&<group position={[stampAt[0],top+0.005,stampAt[1]]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}>
      {/* 印：外の輪と内側の小さな輪。不透明で、色が紙の色から赤へ変わるだけ（半透明の重ねはしない） */}
      <mesh><ringGeometry args={[0.046,0.06,32]}/><meshBasicMaterial color={mix(body,MONO.RED,imprint)}/></mesh>
      <mesh position={[0,0,0.0005]}><ringGeometry args={[0.012,0.026,24]}/><meshBasicMaterial color={mix(body,MONO.RED,imprint)}/></mesh>
    </group>}
  </group>;};

// 書類の山：n枚を少しずつずらして重ねる。いちばん上の紙の上面＝ n*SHEET_T
export const DocStack:React.FC<{at?:number[],rotY?:number,s?:number,n?:number,imprint?:number,seed?:number,red?:boolean}>=
({at=[0,0,0],rotY=0,s=1,n=8,imprint=0,seed=1,red=false})=>(
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={SHEET_W*1.05} d={SHEET_D*1.05} at={[0,0,0]} h={n*SHEET_T+0.05} o={0.3}/>
    {Array.from({length:n},(_,i)=>{const top=i===n-1;
      return <group key={i} position={[(rnd(i+seed)-0.5)*0.03,i*SHEET_T,(rnd(i*3+seed)-0.5)*0.03]} rotation={[0,(rnd(i*5+seed)-0.5)*0.08,0]}>
        <mesh position={[0,SHEET_T/2,0]} {...SK}><boxGeometry args={[SHEET_W,SHEET_T*0.92,SHEET_D]}/><M c={mix(MONO.LIGHT,MONO.OBJ,i%2?0.12:0)} r={0.9}/></mesh>
        {top&&<Lines top={SHEET_T*0.92} seed={seed} red={red}/>}
        {top&&imprint>0&&<Imprint y={SHEET_T*0.92+0.005} k={imprint}/>}
      </group>;})}
  </group>);
const Lines:React.FC<{top:number,seed:number,red:boolean}>=({top,seed,red})=><group>
  {Array.from({length:5},(_,i)=>{const w=0.4+rnd(i*7+seed)*0.12;return <mesh key={i} position={[-SHEET_W/2+0.06+w/2,top+0.003,-SHEET_D/2+0.1+i*0.055]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}>
    <planeGeometry args={[w,0.014]}/><meshBasicMaterial color={red&&i===2?MONO.RED:MONO.BAR}/></mesh>;})}</group>;
const Imprint:React.FC<{y:number,k:number}>=({y,k})=><group position={[0.18,y,0.1]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}>
  <mesh><ringGeometry args={[0.046,0.06,32]}/><meshBasicMaterial color={mix(MONO.LIGHT,MONO.RED,k)}/></mesh></group>;

// ---------- ハンコと朱肉 ----------
export const HANKO_H=0.15;
// ハンコ：at は印面の底の中心（押した時の高さ）。lift 0→1 で持ち上がる（押す＝0）。印面は赤い
const FL={userData:{float:1,allowSink:true}};
export const Hanko:React.FC<{at?:number[],rotY?:number,s?:number,lift?:number}>=({at=[0,0,0],rotY=0,s=1,lift=0})=>{
  const y=ease(lift)*0.22;const HK=lift>0.02?FL:SK; // 持ち上げている間は「手に持たれている」扱い
  return <group position={[at[0],at[1]+y,at[2]]} rotation={[0,rotY,0]} scale={s}>
    <mesh position={[0,0.02,0]} {...HK}><cylinderGeometry args={[0.058,0.058,0.04,32]}/><M c={MONO.RED} r={0.7}/></mesh>
    <mesh position={[0,0.04+0.05,0]} {...HK}><cylinderGeometry args={[0.042,0.05,0.1,32]}/><M c={MONO.WHITE} r={0.6}/></mesh>
    <mesh position={[0,0.14+0.01,0]} {...HK}><cylinderGeometry args={[0.05,0.042,0.02,32]}/><M c={MONO.LIGHT} r={0.6}/></mesh>
  </group>;};
export const INK_TOP=0.03;
// 朱肉の入れ物：at は底の中心。上面＝INK_TOP。中の赤が朱肉
export const InkPad:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>(
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.2} d={0.2} at={[0,0,0]} h={INK_TOP} o={0.3} round/>
    <mesh position={[0,INK_TOP/2,0]} {...SK}><cylinderGeometry args={[0.085,0.09,INK_TOP,32]}/><M c={MONO.OBJ2} r={0.8}/></mesh>
    <mesh position={[0,INK_TOP+0.003,0]} userData={{lintSkip:true}}><cylinderGeometry args={[0.07,0.07,0.006,32]}/><meshStandardMaterial color={mix(MONO.RED,'#000000',0.35)} roughness={0.9}/></mesh>
  </group>);

// ---------- 固定電話 ----------
export const PHONE_BASE_H=0.07;
const FL0=0;
// 固定電話：at は底の中心。lift 0→1 で受話器が持ち上がる。ring 0→1 で着信（受話器が小さく震え、赤いランプが点く。ランプは1つだけ）。tt は秒
export const Landline:React.FC<{at?:number[],rotY?:number,s?:number,lift?:number,ring?:number,tt?:number}>=({at=[0,0,0],rotY=0,s=1,lift=0,ring=0,tt=0})=>{
  const L=ease(lift);const HS=(L>0.02&&L<0.98)?FL:SK;const sh=ring>0&&lift<0.05?Math.sin(tt*38)*0.012*ring:0;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.36} h={PHONE_BASE_H} d={0.28} r={0.025} color={MONO.OBJ2} sink/>
    {/* ボタン（上面から） */}
    {Array.from({length:12},(_,i)=>{const c=i%3,r=Math.floor(i/3);return <mesh key={i} position={[(c-1)*0.04+0.05,PHONE_BASE_H+0.004,0.02+(r-1.5)*0.036]} userData={{lintSkip:true}}>
      <boxGeometry args={[0.028,0.008,0.026]}/><M c={MONO.LIGHT}/></mesh>;})}
    {/* 着信ランプ（左手前。赤） */}
    <mesh position={[-0.13,PHONE_BASE_H+0.004,0.08]} userData={{lintSkip:true}}><cylinderGeometry args={[0.012,0.012,0.008,16]}/><meshStandardMaterial color={ring>0?MONO.RED:'#3a2a2a'} emissive={MONO.RED} emissiveIntensity={ring>0?0.5*ring:0}/></mesh>
    {/* 受け台の支え2つ */}
    {[-1,1].map(sx=><mesh key={sx} position={[sx*0.115,PHONE_BASE_H+0.015,-0.07]} {...SK}><boxGeometry args={[0.05,0.03,0.05]}/><M c={MONO.OBJ}/></mesh>)}
    {/* 受話器：支えの上に渡す。lift で支えから外れ、机の上（横）に置かれる（空中に浮かせない） */}
    <group position={[L*0.36+sh,PHONE_BASE_H+0.03+0.025+(0.025-(PHONE_BASE_H+0.055))*L+Math.sin(L*Math.PI)*0.07,-0.07+0.19*L]} rotation={[0,L*0.6,0]}>
      <mesh {...HS}><boxGeometry args={[0.3,0.03,0.045]}/><M c={MONO.OBJ}/></mesh>
      {[-1,1].map(sx=><mesh key={sx} position={[sx*0.13,-0.0,0]} {...HS}><boxGeometry args={[0.06,0.05,0.06]}/><M c={MONO.LIGHT}/></mesh>)}
    </group>
  </group>;};

// ---------- 動画の画面 ----------
export const PLAY_W=0.9,PLAY_H=0.54;
// 動画の再生画面：at は台の底の中心。画面の中は暗く、赤い再生の印だけ。p 0→1 で下の進み具合の線が伸びる
export const PlayScreen:React.FC<{at?:number[],rotY?:number,s?:number,p?:number,hot?:number}>=({at=[0,0,0],rotY=0,s=1,p=0,hot=1})=>{
  const tri=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-0.04,-0.055);sh.lineTo(-0.04,0.055);sh.lineTo(0.065,0);sh.lineTo(-0.04,-0.055);return new THREE.ShapeGeometry(sh);},[]);
  const base=0.04,leg=0.12;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.3} at={[0,0,0]} h={0.5} o={0.3}/>
    <mesh position={[0,base/2,0]} {...SK}><boxGeometry args={[0.46,base,0.24]}/><M c={MONO.OBJ2}/></mesh>
    <mesh position={[0,base+leg/2,0]} {...SK}><boxGeometry args={[0.07,leg,0.05]}/><M c={MONO.OBJ2}/></mesh>
    <group position={[0,base+leg+PLAY_H/2,0]}>
      <mesh {...SK}><boxGeometry args={[PLAY_W+0.06,PLAY_H+0.06,0.04]}/><M c={MONO.OBJ}/></mesh>
      <mesh position={[0,0,0.02+0.003]} userData={{lintSkip:true}}><planeGeometry args={[PLAY_W,PLAY_H]}/><meshBasicMaterial color="#10151d"/></mesh>
      <mesh geometry={tri} position={[0,0.03,0.02+0.006]} userData={{lintSkip:true}}><meshBasicMaterial color={mix(MONO.OBJ2,MONO.RED,hot)}/></mesh>
      <mesh position={[0,-PLAY_H/2+0.05,0.02+0.006]} userData={{lintSkip:true}}><planeGeometry args={[PLAY_W-0.1,0.012]}/><meshBasicMaterial color="#2a3240"/></mesh>
      <mesh position={[-(PLAY_W-0.1)/2+(PLAY_W-0.1)*clamp01(p)/2,-PLAY_H/2+0.05,0.02+0.009]} userData={{lintSkip:true}}><planeGeometry args={[Math.max(0.001,(PLAY_W-0.1)*clamp01(p)),0.012]}/><meshBasicMaterial color={MONO.LIGHT}/></mesh>
    </group>
  </group>;};

// ---------- 声の波（2D） ----------
// 縦の棒が並んだ波形。tt（秒）で形が流れる。位置固定、出し入れは o だけ。赤い棒＝今の声（hot 0→1 で中央付近が赤く）
export const Wave:React.FC<{x:number,y:number,w:number,h:number,tt:number,n?:number,o?:number,hot?:number,amp?:number}>=({x,y,w,h,tt,n=40,o=1,hot=0,amp=1})=>{
  const bw=w/n*0.56;
  return <div style={{position:'absolute',left:x,top:y,width:w,height:h,opacity:o}}>
    {Array.from({length:n},(_,i)=>{const u=i/(n-1);const env=Math.sin(u*Math.PI);
      const v=(0.25+0.75*Math.abs(Math.sin(i*0.9+tt*7)*Math.cos(i*0.37-tt*3.1)))*env*amp;const bh=Math.max(6,h*v);
      const isHot=Math.abs(u-0.5)<0.18*hot;
      return <div key={i} style={{position:'absolute',left:i*(w/n),top:(h-bh)/2,width:bw,height:bh,borderRadius:bw,background:isHot?MONO.RED:MONO.LIGHT}}/>;})}
  </div>;};
