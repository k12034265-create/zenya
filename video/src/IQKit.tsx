// 答案用紙の部品キット（2色の図解キットと同じ色。机の上の紙・鉛筆・点数欄）
// 決まり：3Dの物は机の面に底をそろえて置く（浮かない）。文字は3Dの上に置かず、2Dの板で重ねる。
//        文字の入った板は位置を固定し、出し入れは不透明度だけ。影は物の下に置く平らな丸影（毎コマ計算しない）。
import React from 'react';
import * as THREE from 'three';
import {MONO} from './MonoKit';

const SANS='"ZenyaSans","Hiragino Sans","Noto Sans CJK JP",sans-serif';
export const DESK_TOP=0.8;

// ---------- 画面座標（3Dの点を2Dの位置へ） ----------
export const projectScreen=(pos:[number,number,number],look:[number,number,number],fov:number,p:[number,number,number],W=1920,H=1080)=>{
  const c=new THREE.PerspectiveCamera(fov,W/H,0.05,120);c.position.set(...pos);c.lookAt(...look);c.updateMatrixWorld();c.updateProjectionMatrix();
  const v=new THREE.Vector3(...p).project(c);return [(v.x*0.5+0.5)*W,(-v.y*0.5+0.5)*H] as [number,number];};

// ---------- 3D：机 ----------
export const Desk:React.FC<{w?:number,d?:number}>=({w=18,d=10})=>
  <group>
    <mesh position={[0,DESK_TOP/2,0]}><boxGeometry args={[w,DESK_TOP,d]}/><meshStandardMaterial color={MONO.OBJ2} roughness={1}/></mesh>
    {/* 天板のふち（少し明るい線で面の端を見せる） */}
    <mesh position={[0,DESK_TOP+0.002,d/2-0.04]}><boxGeometry args={[w,0.004,0.08]}/><meshStandardMaterial color={MONO.OBJ} roughness={1}/></mesh>
  </group>;

// 物の下の丸影（平らな板。机の面から4mm上）
export const FlatShade:React.FC<{p:[number,number,number],w:number,d:number,o?:number,rotY?:number}>=({p,w,d,o=0.32,rotY=0})=>
  <mesh position={[p[0],DESK_TOP+0.004,p[2]]} rotation={[-Math.PI/2,0,rotY]}><planeGeometry args={[w,d]}/><meshBasicMaterial color="#000" transparent opacity={o} depthWrite={false}/></mesh>;

// ---------- 3D：答案用紙 ----------
// 点数欄は「文字なしの枠」。数字は2Dの点数欄パネル（ScorePanel）で見せる。hot=赤い枠（今ここ）
const BAR_ROWS=[ [-0.55,2.1],[-0.25,2.3],[0.05,1.7],[0.35,2.2],[0.65,2.0],[0.95,2.3],[1.25,1.4],[1.65,2.2],[1.95,1.9] ];
const Frame:React.FC<{cx:number,cz:number,w:number,d:number,t?:number,color:string,y:number}>=({cx,cz,w,d,t=0.05,color,y})=>
  <group>
    <mesh position={[cx,y,cz-d/2]}><boxGeometry args={[w,0.006,t]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
    <mesh position={[cx,y,cz+d/2]}><boxGeometry args={[w,0.006,t]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
    <mesh position={[cx-w/2,y,cz]}><boxGeometry args={[t,0.006,d]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
    <mesh position={[cx+w/2,y,cz]}><boxGeometry args={[t,0.006,d]}/><meshStandardMaterial color={color} roughness={1}/></mesh>
  </group>;
const PW=3.0,PD=4.2,PT=0.03;
const PaperFace:React.FC<{kind:'front'|'back',hot?:boolean,filled?:boolean,y:number,flipSign:number}>=({kind,hot,filled,y,flipSign})=>
  <group scale={[1,1,flipSign]}>{kind==='front'?<>
      {/* 氏名欄 */}
      <mesh position={[-0.7,y,-1.75]}><boxGeometry args={[1.0,0.006,0.07]}/><meshStandardMaterial color={MONO.BAR} roughness={1}/></mesh>
      {/* 点数欄（右上の枠） */}
      <Frame cx={0.75} cz={-1.5} w={1.15} d={0.75} color={hot?MONO.RED:MONO.LINE} y={y}/>
      {filled&&<mesh position={[0.75,y,-1.5]}><boxGeometry args={[0.95,0.004,0.55]}/><meshStandardMaterial color={MONO.OBJ} roughness={1}/></mesh>}
      {BAR_ROWS.map(([z,l],i)=><mesh key={i} position={[-1.35+l/2,y,z]}><boxGeometry args={[l,0.006,0.09]}/><meshStandardMaterial color={MONO.BAR} roughness={1}/></mesh>)}
    </>:<>
      {/* 裏面：大きな空の枠（目的欄）。赤い枠は「まだ誰も書いていない所」 */}
      <Frame cx={0} cz={-0.3} w={2.5} d={2.4} t={0.07} color={MONO.RED} y={y}/>
      <mesh position={[-0.6,y,-1.9]}><boxGeometry args={[1.2,0.006,0.09]}/><meshStandardMaterial color={MONO.BAR} roughness={1}/></mesh>
    </>}
  </group>;
// 面の模様まで含めた答案（裏返しは x軸まわり）
export const Sheet:React.FC<{p:[number,number,number],rotY?:number,hot?:boolean,filled?:boolean,flip?:number}>=({p,rotY=0,hot,filled,flip=0})=>{
  const a=flip*Math.PI;const up=Math.sin(flip*Math.PI)*0.9;
  return <group>
    <FlatShade p={p} w={PW+0.25} d={PD+0.25} o={0.30*(1-Math.min(1,up*1.2))} rotY={rotY}/>
    <group position={[p[0],DESK_TOP+PT/2+0.002+up,p[2]]} rotation={[0,rotY,0]}>
      <group rotation={[a,0,0]}>
        <mesh><boxGeometry args={[PW,PT,PD]}/><meshStandardMaterial color={MONO.LIGHT} roughness={1}/></mesh>
        {/* 表の模様（上面） */}
        <group position={[0,PT/2+0.004,0]}><PaperFace kind="front" hot={hot} filled={filled} y={0} flipSign={1}/></group>
        {/* 裏の模様（下面。紙といっしょに回る） */}
        <group position={[0,-PT/2-0.004,0]} rotation={[Math.PI,0,0]}><PaperFace kind="back" y={0} flipSign={1}/></group>
      </group>
    </group>
  </group>;};

// ---------- 3D：鉛筆（主役。持ち手は出さない） ----------
export const Pencil:React.FC<{p:[number,number,number],rotY?:number,len?:number,r?:number,press?:number}>=({p,rotY=0,len=2.6,r=0.075,press=0})=>{
  const y=DESK_TOP+r+0.002-press*0.0;
  return <group>
    <FlatShade p={[p[0],0,p[2]]} w={len+0.3} d={0.45} o={0.28} rotY={rotY}/>
    <group position={[p[0],y,p[2]]} rotation={[0,rotY,0]}>
      <group rotation={[0,0,Math.PI/2]}>{/* 長さ方向をx軸にそろえる */}
        <mesh><cylinderGeometry args={[r,r,len,6]}/><meshStandardMaterial color={MONO.LIGHT} roughness={1}/></mesh>
        <mesh position={[0,-len/2-0.13,0]}><coneGeometry args={[r*0.96,0.26,6]}/><meshStandardMaterial color={MONO.LIGHT} roughness={1}/></mesh>
        <mesh position={[0,-len/2-0.265,0]}><coneGeometry args={[r*0.3,0.07,6]}/><meshStandardMaterial color="#0c1016" roughness={1}/></mesh>
        <mesh position={[0,len/2+0.04,0]}><cylinderGeometry args={[r*1.02,r*1.02,0.08,6]}/><meshStandardMaterial color={MONO.LINE} roughness={1}/></mesh>
        <mesh position={[0,len/2+0.12,0]}><cylinderGeometry args={[r*0.95,r*0.95,0.14,6]}/><meshStandardMaterial color={MONO.RED} roughness={1}/></mesh>
      </group>
    </group>
  </group>;};

// ---------- 2D：点数欄パネル（定点装置。左上に出しっぱなし） ----------
// value を桁ごとに回して見せる。digits 桁ぶんの枠。overflow=true なら、枠に入りきらない桁を赤で外にはみ出させる
export const ScorePanel:React.FC<{value:number,digits?:number,o?:number,label?:string,overflow?:boolean,x?:number,y?:number}>=({value,digits=3,o=1,label='IQ',overflow=false,x=64,y=56})=>{
  const s=String(Math.max(0,Math.round(value)));
  const W=96,H=128;
  const inside=s.length>digits&&overflow?s.slice(0,digits):s.padStart(digits,' ');
  const outside=s.length>digits&&overflow?s.slice(digits):'';
  return <div style={{position:'absolute',left:x,top:y,opacity:o,fontFamily:SANS}}>
    <div style={{fontSize:26,fontWeight:800,color:MONO.LIGHT,letterSpacing:'0.12em',marginBottom:8,whiteSpace:'nowrap'}}>点数欄　{label}</div>
    <div style={{position:'relative',display:'flex',height:H,border:`4px solid ${MONO.LINE}`,borderRadius:8,background:'#0f141b',width:W*digits+8,boxSizing:'border-box'}}>
      {inside.split('').map((c,i)=><div key={i} style={{width:W,height:H-8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:92,fontWeight:900,color:MONO.WHITE,borderLeft:i>0?`2px solid ${MONO.GRID}`:'none',boxSizing:'border-box'}}>{c===' '?'':c}</div>)}
      {outside.split('').map((c,i)=><div key={'o'+i} style={{position:'absolute',left:W*digits+8+W*i,top:0,width:W,height:H-8,display:'flex',alignItems:'center',justifyContent:'center',fontSize:92,fontWeight:900,color:MONO.RED}}>{c}</div>)}
    </div>
  </div>;};

// ---------- 2D：大きな見出し ----------
export const BigLine:React.FC<{children:any,y?:number,size?:number,o?:number}>=({children,y=250,size=104,o=1})=>
  <div style={{position:'absolute',left:0,right:0,top:y,textAlign:'center',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',lineHeight:1.2,
    WebkitTextStroke:'10px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap'}}>{children}</div>;
export const Red:React.FC<{children:any}>=({children})=><span style={{color:MONO.RED}}>{children}</span>;

// 札（FACT・創作などの小さな札）
export const Pill:React.FC<{text:string,x:number,y:number,color?:string,o?:number}>=({text,x,y,color='#3f8f6a',o=1})=>
  <div style={{position:'absolute',left:x,top:y,opacity:o,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',background:color,padding:'4px 20px',borderRadius:8,whiteSpace:'nowrap'}}>{text}</div>;

// 赤い×つきの札（否定）
export const NoCard:React.FC<{text:string,x:number,y:number,o?:number}>=({text,x,y,o=1})=>
  <div style={{position:'absolute',left:x,top:y,width:520,height:190,opacity:o,background:'#e8ecf2',borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:84,color:'#222b38',whiteSpace:'nowrap'}}>
    <span>{text}</span>
    <svg width="520" height="190" style={{position:'absolute',left:0,top:0}}><line x1="40" y1="30" x2="480" y2="160" stroke={MONO.RED} strokeWidth="14" strokeLinecap="round"/><line x1="480" y1="30" x2="40" y2="160" stroke={MONO.RED} strokeWidth="14" strokeLinecap="round"/></svg>
  </div>;
