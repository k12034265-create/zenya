// やわらかい粘土調の部品キット（明るい昼の世界用）
// ・角を丸めた箱（RBox）と、影の落ちる明るい舞台（SoftStage）で「箱っぽさ」をなくす
// ・本物の写真・映像を3Dの中の「スクリーン」「額縁」に入れて見せる（TheaterScreen / WallFrame）
// ・机の上で「調べる」場面（DeskStudy：紙・蛍光ペン・虫めがね）
// ・年の札を机に並べて「いま」を示す（YearRow。文字は立体に書かず、画面に重ねる札で出す：yearLabels）
// 決まり（rules 11）:
//  ・物はすべて「底の高さ」で置く（at=[x,底のy,z]）。上に載せる物は下の物の上面の高さから
//  ・壁の物は壁の面から手前に。画面・写真は枠の面から3mm手前。同じ面に2枚重ねない
//  ・半透明は虫めがねのレンズ1枚だけ（入れ替えに使わない）
//  ・グローなし
import React,{useMemo,useState} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useThree} from '@react-three/fiber';
import {delayRender,continueRender,staticFile} from 'remotion';
import {proj3} from './DKit';

// ---------- 色 ----------
export const SOFT={
  SKY:'#f4e9da',FLOOR:'#ead8c0',WALL:'#f3e7d6',WOOD:'#c99560',WOOD2:'#a8743f',PAPER:'#fbf7ef',
  INK:'#3b3f4a',BAR:'#b9b2a6',RED:'#d9423b',CURTAIN:'#b3262e',SEAT:'#c4373d',STAGE:'#7a4a2b',
  FRAME:'#c9a24a',DARK:'#2b2a30',HL:'#f6d64a',
  PEG:['#f2a65a','#6fb3d2','#e86a6a','#7cc47f','#b79be0','#f3d36b'],
};
const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
export const ease=(x:number)=>{x=clamp01(x);return x*x*(3-2*x);};
export const ramp=(t:number,a:number,b:number)=>ease((t-a)/(b-a));

// ---------- 形を決めた影 ----------
// 柔らかい縁の影の板。round=true で丸、false で角丸の四角。下の面から2mm上に置き、深度は書かない（重なっても順番で色が変わらない黒）
// 光は右上手前から来るので、影は左奥へ少しずらす（ずらし量は物の高さ h に比例）
const shadeTex:{[k:string]:THREE.Texture}={};
const getShade=(round:boolean)=>{const k=round?'r':'q';if(shadeTex[k])return shadeTex[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;
  if(round){const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(0.55,'rgba(0,0,0,0.75)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);}
  else{g.filter='blur(10px)';g.fillStyle='#000';g.beginPath();(g as any).roundRect(22,22,84,84,14);g.fill();}
  shadeTex[k]=new THREE.CanvasTexture(c);return shadeTex[k];};
export const Shade:React.FC<{w:number,d:number,at:number[],h?:number,o?:number,round?:boolean,rotY?:number,vertical?:boolean}>=({w,d,at,h=0.3,o=0.32,round=false,rotY=0,vertical=false})=>{
  const tex=getShade(round);const pad=round?1.5:1.45; // テクスチャの外側のぼかし分だけ大きく
  if(vertical)return <mesh position={[at[0]+h*0.06,at[1]-h*0.1,at[2]+0.002]} userData={{lintSkip:true}} renderOrder={1}>
    <planeGeometry args={[w*pad,d*pad]}/><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false}/></mesh>;
  return <mesh position={[at[0]-h*0.08,at[1]+0.002,at[2]-h*0.06]} rotation={[-Math.PI/2,0,rotY]} userData={{lintSkip:true}} renderOrder={1}>
    <planeGeometry args={[w*pad,d*pad]}/><meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false}/></mesh>;};

// ---------- 舞台 ----------
// 明るい昼の床。影は毎コマ計算する影（シャドウマップ）を使わない。
// 並列で書き出すとコマごとに影がずれてチカチカするため、物の下に形を決めた柔らかい影の板（Shade）を置く
export const SoftStage:React.FC<{floor?:string,size?:number,children?:any}>=({floor=SOFT.FLOOR,size=40,children})=>
  <group>
    <color attach="background" args={[SOFT.SKY]}/>
    <fog attach="fog" args={[SOFT.SKY,14,38]}/>
    <hemisphereLight args={['#fff6ea','#b89c7c',1.35]}/>
    <directionalLight position={[5,9,6]} intensity={1.6}/>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[size,size]}/><meshStandardMaterial color={floor} roughness={1}/></mesh>
    {children}
  </group>;

// カメラを毎コマ決める
export const SoftCam:React.FC<{pos:number[],look:number[],fov?:number}>=({pos,look,fov=35})=>{
  const {camera}=useThree();
  React.useLayoutEffect(()=>{const c=camera as THREE.PerspectiveCamera;c.position.set(pos[0],pos[1],pos[2]);
    // 縦の画面（ショート）で横の画面と同じ場面を見せるとき：globalThis.__PORTRAIT_FOV=k（横の見える幅の割合）を決めた回だけ、縦の画角を広げる
    const pk=(globalThis as any).__PORTRAIT_FOV;c.fov=(pk&&c.aspect<1)?2*Math.atan(Math.tan(fov*Math.PI/360)*pk*(16/9)/c.aspect)*180/Math.PI:fov;c.updateProjectionMatrix();c.lookAt(look[0],look[1],look[2]);});
  return null;};

// 角の丸い箱。at は「底の中心」。上面の高さは at[1]+h
const geoCache=new Map<string,THREE.BufferGeometry>();
const rgeo=(w:number,h:number,d:number,r:number)=>{const k=[w,h,d,r].join(',');if(!geoCache.has(k))geoCache.set(k,new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2,h/2,d/2)));return geoCache.get(k)!;};
// shadow=true で底の下に形を決めた影を置く（宙に浮いた天板などは false にして、床側に Shade を置く）
export const RBox:React.FC<{w:number,h:number,d:number,r?:number,at?:number[],color:string,rough?:number,rotY?:number,shadow?:boolean,sink?:boolean}>=({w,h,d,r=0.04,at=[0,0,0],color,rough=0.8,rotY=0,shadow=true,sink=false})=>
  <group>
    {shadow&&<Shade w={w*1.08} d={d*1.08} at={at} h={h} rotY={rotY}/>}
    <mesh geometry={rgeo(w,h,d,r)} position={[at[0],at[1]+h/2,at[2]]} rotation={[0,rotY,0]} userData={sink?{allowSink:true}:{}}>
      <meshStandardMaterial color={color} roughness={rough}/></mesh>
  </group>;

// 人のコマ（円柱の体＋丸い頭）。ロボットではなく「人数・立場」を見せる駒。底は at[1]
export const PEG_H=0.36;
export const Peg:React.FC<{at?:number[],color?:string,s?:number}>=({at=[0,0,0],color=SOFT.PEG[0],s=1})=>
  <group position={at as any} scale={s}>
    <Shade w={0.26} d={0.26} at={[0,0,0]} h={PEG_H} round o={0.38}/>
    <mesh position={[0,0.13,0]}><cylinderGeometry args={[0.085,0.11,0.26,24]}/><meshStandardMaterial color={color} roughness={0.7}/></mesh>
    {/* 頭は体の上面に少しめり込ませてつなぐ（首を省かない） */}
    <mesh position={[0,0.26+0.08,0]}><sphereGeometry args={[0.095,24,16]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.7}/></mesh>
  </group>;

// ---------- 写真・映像のテクスチャ ----------
// public の画像を読み込む（読み終わるまで書き出しを待つ）
export const useImg=(src?:string)=>{
  const [tex,setTex]=useState<THREE.Texture|null>(null);
  const [h]=useState(()=>src?delayRender('img '+src):null);
  React.useEffect(()=>{if(!src)return;new THREE.TextureLoader().load(staticFile(src),t=>{t.colorSpace=THREE.SRGBColorSpace;setTex(t);if(h!==null)continueRender(h);},undefined,()=>{if(h!==null)continueRender(h);});},[src]);
  return tex;};

// ---------- 劇場のスクリーン ----------
// 舞台の上に枠つきのスクリーン。open 0→1 で幕が左右に開く。img は public の画像
// 舞台の床の高さ＝STAGE_H。スクリーンの枠は床の上に立つ
export const STAGE_H=0.35;
export const TheaterScreen:React.FC<{img?:string,open?:number,at?:number[],seats?:number}>=({img,open=1,at=[0,0,0],seats=1})=>{
  const tex=useImg(img);
  const W=4.2,H=2.4,FT=0.12,FD=0.1;const fy=STAGE_H+0.45; // 枠の下端（台の上に立つ）
  const curtain=useMemo(()=>{const s=new THREE.Shape();const n=10,w=1.6,dep=0.12;s.moveTo(0,0);for(let i=0;i<=n;i++){s.lineTo(w*i/n,Math.sin(i*Math.PI)*0+((i%2)?dep:0));}
    s.lineTo(w,-0.02);s.lineTo(0,-0.02);const g=new THREE.ExtrudeGeometry(s,{depth:3.6,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,3.6,0);return g;},[]);
  const k=ease(open);
  return <group position={at as any}>
    {/* 舞台の床と奥の壁 */}
    <RBox w={7.4} h={STAGE_H} d={2.6} r={0.05} at={[0,0,-0.3]} color={SOFT.STAGE}/>
    <mesh position={[0,2.5,-1.62]}><boxGeometry args={[7.6,5,0.04]}/><meshStandardMaterial color={'#5b2a2c'} roughness={1}/></mesh>
    {/* スクリーンの脚（台の上面から枠の下端まで） */}
    {[-1.6,1.6].map(x=><RBox key={x} w={0.12} h={fy-STAGE_H} d={0.12} r={0.02} at={[x,STAGE_H,-0.9]} color={SOFT.DARK}/>)}
    {/* 枠の影（舞台の床に） */}
    <Shade w={W+0.3} d={0.4} at={[0,STAGE_H,-0.9]} h={1.2} o={0.3}/>
    {/* 枠（黒い板） */}
    <mesh position={[0,fy+H/2+FT,-0.9]}><boxGeometry args={[W+FT*2,H+FT*2,FD]}/><meshStandardMaterial color={SOFT.DARK} roughness={0.6}/></mesh>
    {/* 画面：枠の前面から3mm手前。写真がない間は暗い面 */}
    <mesh position={[0,fy+H/2+FT,-0.9+FD/2+0.003]}><planeGeometry args={[W,H]}/>
      {tex?<meshBasicMaterial map={tex} toneMapped={false} color={'#d9d4cc'}/>:<meshStandardMaterial color={'#141418'}/>}</mesh>
    {/* 幕：舞台の床に立つ。開くと左右へ寄る（足もとに影） */}
    <Shade w={3.7*(1-k*0.7)} d={0.3} at={[-3.7+1.85*(1-k*0.7),STAGE_H,0.1]} h={0.4} o={0.3}/>
    <Shade w={3.7*(1-k*0.7)} d={0.3} at={[3.7-1.85*(1-k*0.7),STAGE_H,0.1]} h={0.4} o={0.3}/>
    <mesh geometry={curtain} position={[-3.7,STAGE_H,0.15]} scale={[(3.7/1.6)*(1-k*0.7),1,1]}><meshStandardMaterial color={SOFT.CURTAIN} roughness={0.9} side={THREE.DoubleSide}/></mesh>
    <mesh geometry={curtain} position={[3.7,STAGE_H,0.15]} scale={[-(3.7/1.6)*(1-k*0.7),1,1]}><meshStandardMaterial color={SOFT.CURTAIN} roughness={0.9} side={THREE.DoubleSide}/></mesh>
    {/* 上の幕（奥の壁から手前へ張り出す。幕の上端を隠す） */}
    <mesh position={[0,STAGE_H+3.6+0.25,-0.65]}><boxGeometry args={[7.6,0.5,1.94]}/><meshStandardMaterial color={'#8e1f26'} roughness={0.9}/></mesh>
    {/* 客席 */}
    {Array.from({length:seats}).map((_,r)=>Array.from({length:9}).map((_,c)=><group key={r+'_'+c}>
      <RBox w={0.5} h={0.3} d={0.45} r={0.06} at={[(c-4)*0.62,0,2.4+r*0.75]} color={SOFT.SEAT}/>
      <RBox w={0.5} h={0.42} d={0.1} r={0.04} at={[(c-4)*0.62,0.3,2.4+r*0.75+0.2]} color={SOFT.SEAT} shadow={false}/>
    </group>))}
  </group>;};

// ---------- 壁の額縁 ----------
// 壁（z=0 の面）に掛ける額縁。枠は壁に接して手前へ厚み、写真は枠の前面から3mm手前
export const WallFrame:React.FC<{img?:string,w?:number,h?:number,at?:number[]}>=({img,w=1.6,h=1.1,at=[0,1.6,0]})=>{
  const tex=useImg(img);const B=0.09,T=0.05;
  return <group position={at as any}>
    {/* 壁に落ちる影（額の下と右に少しのぞく） */}
    <Shade vertical w={w+B*2} d={h+B*2} at={[0,0,0]} h={1.0} o={0.3}/>
    <mesh position={[0,0,T/2]} geometry={rgeo(w+B*2,h+B*2,T,0.015)}><meshStandardMaterial color={SOFT.FRAME} roughness={0.45} metalness={0.3}/></mesh>
    <mesh position={[0,0,T+0.003]}><planeGeometry args={[w,h]}/>{tex?<meshBasicMaterial map={tex} toneMapped={false} color={'#e6e1d8'}/>:<meshStandardMaterial color={'#ddd'}/>}</mesh>
  </group>;};
export const Wall:React.FC<{w?:number,h?:number,color?:string}>=({w=14,h=5,color=SOFT.WALL})=>
  <mesh position={[0,h/2,-0.02]}><boxGeometry args={[w,h,0.04]}/><meshStandardMaterial color={color} roughness={1}/></mesh>;

// ---------- 机の上で調べる ----------
// 机・紙（文字は灰色の線）・蛍光ペンの帯（hl 0→1 で左から伸びる）・虫めがね（mx 0→1 で紙の上をすべる）
export const DESK_H=0.72,DESK_T=0.06;export const DESK_TOP=DESK_H+DESK_T;
const PAPER_T=0.004;
export const DeskStudy:React.FC<{hl?:number,hlLine?:number,mx?:number,at?:number[]}>=({hl=0,hlLine=3,mx=0,at=[0,0,0]})=>{
  const PW=1.1,PD=1.45;const top=DESK_TOP+PAPER_T; // 紙の上面
  const lines=9;const lz=(i:number)=>-PD/2+0.22+i*0.12;
  const mxx=-0.3+mx*0.55;
  return <group position={at as any}>
    {/* 天板の影は床に落とす */}
    <Shade w={2.6} d={1.7} at={[0,0,0]} h={DESK_TOP} o={0.26}/>
    <RBox w={2.6} h={DESK_T} d={1.7} r={0.02} at={[0,DESK_H,0]} color={SOFT.WOOD} shadow={false}/>
    {[[-1.2,-0.75],[1.2,-0.75],[-1.2,0.75],[1.2,0.75]].map(([x,z])=><RBox key={x+'_'+z} w={0.08} h={DESK_H} d={0.08} r={0.02} at={[x,0,z]} color={SOFT.WOOD2}/>)}
    {/* 紙：天板の上面に置く（薄い影を天板に） */}
    <Shade w={1.1} d={1.45} at={[0,DESK_TOP,0]} h={0.05} o={0.18} rotY={-0.06}/>
    <mesh position={[0,DESK_TOP+PAPER_T/2,0]} rotation={[0,-0.06,0]}><boxGeometry args={[PW,PAPER_T,PD]}/><meshStandardMaterial color={SOFT.PAPER} roughness={0.9}/></mesh>
    <group rotation={[0,-0.06,0]}>
      {/* 蛍光ペン：紙の上面から1mm。線より4mm下 */}
      <mesh position={[-PW/2+0.12+0.82*hl/2,top+0.001,lz(hlLine)]} rotation={[-Math.PI/2,0,0]} visible={hl>0.001}><planeGeometry args={[Math.max(0.001,0.82*hl),0.075]}/><meshStandardMaterial color={SOFT.HL} roughness={0.9}/></mesh>
      {/* 文字の代わりの線：紙の上面から5mm */}
      {Array.from({length:lines},(_,i)=>{const len=i===0?0.5:0.6+((i*37)%10)/40;return <mesh key={i} position={[-PW/2+0.12+len/2,top+0.005,lz(i)]} rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[len,i===0?0.045:0.028]}/><meshStandardMaterial color={i===0?SOFT.INK:SOFT.BAR}/></mesh>;})}
      {/* 虫めがね：紙から少し浮かせる（影が紙に落ちて、浮いているのが分かる） */}
      <Magnifier at={[mxx,top+0.005,lz(hlLine)]} lift={0.13} rotY={-0.5}/>
    </group>
  </group>;};

// ---------- 虫めがね ----------
// 形が崩れないように、部品をすべて1本の軸（ローカルのX軸）にそろえて作る:
//   レンズの輪（中心0）→ 首（輪の外側にくっつく）→ 柄（首の先からまっすぐ）→ 柄の先の丸み
// at はレンズの真下の面の高さ（紙なら紙の上面）。lift だけ浮かせる（わざと浮かせる物なので userData.float）
// tilt は柄の側を少し持ち上げる角度、rotY は柄の向き（0＝右）
export const MAG={R:0.17,TUBE:0.018,NECK_L:0.07,NECK_R:0.017,HANDLE_L:0.27,HANDLE_R:0.028};
// 輪の柔らかい影（下の面に落とす。浮かせた高さが分かる）。輪の形の影で、真ん中は明るい
let ringShadowTex:THREE.Texture|null=null;
const getRingShadow=()=>{if(ringShadowTex)return ringShadowTex;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;
  const r=g.createRadialGradient(128,128,40,128,128,128);r.addColorStop(0,'rgba(0,0,0,0.10)');r.addColorStop(0.62,'rgba(0,0,0,0.16)');r.addColorStop(0.78,'rgba(0,0,0,0.30)');r.addColorStop(0.9,'rgba(0,0,0,0.14)');r.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=r;g.fillRect(0,0,256,256);ringShadowTex=new THREE.CanvasTexture(c);return ringShadowTex;};
let barShadowTex:THREE.Texture|null=null;
const getBarShadow=()=>{if(barShadowTex)return barShadowTex;const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d')!;
  g.filter='blur(9px)';g.fillStyle='rgba(0,0,0,0.30)';g.beginPath();g.roundRect(18,18,220,28,14);g.fill();barShadowTex=new THREE.CanvasTexture(c);return barShadowTex;};
export const Magnifier:React.FC<{at:number[],lift?:number,tilt?:number,rotY?:number,s?:number,shadow?:boolean}>=({at,lift=0.13,tilt=0.12,rotY=0,s=1,shadow=true})=>{
  const {R,TUBE,NECK_L,NECK_R,HANDLE_L,HANDLE_R}=MAG;
  const rim=useMemo(()=>new THREE.TorusGeometry(R,TUBE,20,64),[]);
  const sh=useMemo(()=>getRingShadow(),[]);const bs=useMemo(()=>getBarShadow(),[]);
  // 影は光の向き（右上手前から）と逆へ、浮かせた高さに比例してずらす。高いほど大きく・薄く
  const off=lift*0.55,ss=(R+TUBE)*2*(1+lift*1.2)/0.9;
  const x0=R+TUBE*0.5;            // 首の付け根（輪のチューブの中にくい込ませてつなぐ）
  const x1=x0+NECK_L;             // 首の先＝柄の付け根
  const x2=x1+HANDLE_L;           // 柄の先
  const gold={color:'#d4b04a',metalness:0.55,roughness:0.32};
  return <group>
    {/* 影は本物の影（シャドウマップ）を使わず、光の向きに合わせた柔らかい影の板で描く（輪と柄で向きがずれないように） */}
    {shadow&&<group position={[at[0]-off,at[1]+0.004,at[2]-off*0.7]} rotation={[0,rotY,0]} scale={s} userData={{lintSkip:true}}>
      <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[ss,ss]}/><meshBasicMaterial map={sh} transparent opacity={Math.max(0.35,1-lift*2.5)} depthWrite={false}/></mesh>
      <mesh position={[(x0+x2)/2+lift*0.3,0.0005,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[(x2-x0)*1.15,HANDLE_R*5]}/><meshBasicMaterial map={bs} transparent opacity={Math.max(0.35,1-lift*2.5)} depthWrite={false}/></mesh>
    </group>}
  <group position={[at[0],at[1]+lift,at[2]]} rotation={[0,rotY,0]} scale={s} userData={{float:true}}>
    <group rotation={[0,0,tilt]}>
      {/* レンズの輪：水平に寝かせる */}
      <mesh geometry={rim} rotation={[-Math.PI/2,0,0]} ><meshStandardMaterial {...gold}/></mesh>
      {/* ガラス：輪の内側にぴったり。薄い板1枚だけ半透明 */}
      <mesh ><cylinderGeometry args={[R-TUBE*0.4,R-TUBE*0.4,0.008,64]}/>
        <meshStandardMaterial color={'#dcefff'} transparent opacity={0.22} roughness={0.05} metalness={0} depthWrite={false}/></mesh>
      {/* ガラスのハイライト（縁の少し内側の細い弧。ガラスの上面から3.5mm上・不透明。半透明を重ねない） */}
      <mesh position={[0,0.0075,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[R*0.63,R*0.67,40,1,Math.PI*0.62,Math.PI*0.42]}/><meshBasicMaterial color={'#eef4f8'}/></mesh>
      {/* 首：金色の短い筒 */}
      <mesh position={[(x0+x1)/2,0,0]} rotation={[0,0,Math.PI/2]} ><cylinderGeometry args={[NECK_R,NECK_R*1.15,NECK_L,24]}/><meshStandardMaterial {...gold}/></mesh>
      {/* 柄：少し太くなる黒い筒＋先の丸み */}
      <mesh position={[(x1+x2)/2,0,0]} rotation={[0,0,Math.PI/2]} ><cylinderGeometry args={[HANDLE_R*0.9,HANDLE_R*1.1,HANDLE_L,24]}/><meshStandardMaterial color={'#2f2c33'} roughness={0.55}/></mesh>
      <mesh position={[x2,0,0]} ><sphereGeometry args={[HANDLE_R*1.1,24,16]}/><meshStandardMaterial color={'#2f2c33'} roughness={0.55}/></mesh>
    </group>
  </group></group>;};

// ---------- 年の札を並べる ----------
// 机の上に年のブロックを並べ、now 番目に赤いコマを立てる。ブロックの位置は yearSpots で取れる
export const YEAR_BLOCK_H=0.16;
export const yearSpots=(n:number,gap=0.62,at=[0,DESK_TOP,0])=>Array.from({length:n},(_,i)=>[at[0]+(i-(n-1)/2)*gap,at[1],at[2]]);
export const YearRow:React.FC<{n:number,now:number,gap?:number,at?:number[]}>=({n,now,gap=0.62,at=[0,DESK_TOP,0]})=>{
  const sp=yearSpots(n,gap,at);
  return <group>{sp.map((p,i)=><RBox key={i} w={0.5} h={YEAR_BLOCK_H} d={0.32} r={0.04} at={p} color={i<now?'#e9cfa6':i===now?'#f7e3c4':'#ddc6a5'}/>)}
    <Peg at={[sp[now][0],sp[now][1]+YEAR_BLOCK_H,sp[now][2]]} color={SOFT.RED} s={0.8}/></group>;};
// 年の文字は画面に重ねる札で（立体の上に文字を書かない）。カメラが決まっていれば位置は動かない
export const yearLabels=(years:string[],now:number,cam:number[],look:number[],fov:number,gap=0.62,at=[0,DESK_TOP,0])=>
  yearSpots(years.length,gap,at).map((p,i)=>{const [x,y]=proj3(cam,look,fov,[p[0],p[1],p[2]+0.32]);
    return <div key={i} style={{position:'absolute',left:x,top:y+14,transform:'translateX(-50%)',padding:'4px 12px',borderRadius:6,background:i===now?SOFT.RED:'rgba(255,255,255,0.92)',
      color:i===now?'#fff':SOFT.INK,fontFamily:'"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif',fontWeight:800,fontSize:30,whiteSpace:'nowrap',boxShadow:'0 2px 6px rgba(0,0,0,0.15)'}}>{years[i]}</div>;});
