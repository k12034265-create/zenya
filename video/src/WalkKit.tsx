// 「ハヤトの45年」用の部品キット（WalkKit）：動く歩道／見守りカメラ／投票はがき／机の5つの物（ハンコ・朱肉・日報・地図・ペン）
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明・グローなし。文字は3Dに書かない（札は画面に重ねる）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade,SOFT} from './SoftKit';

export const WK={
  DESK:'#4f3829',DESK2:'#42301f',PAPER:'#f4efe3',INK:'#c4373d',INK2:'#9e2a30',WOOD:'#b07a48',WOOD2:'#8c5c30',
  RUBBER:'#2c2f36',RAIL:'#c9ced4',STEEL:'#9aa3ae',PLATE:'#4a4f58',CREAM:'#f3ede0',BLUE:'#5f9be0',DARK:'#23262c',
  MAP:['#cfe2c4','#e8dcb8','#bcd5e6'],ROAD:'#e9a35a',RED:'#c4373d',
};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.7,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const tcache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{
  if(tcache[key])return tcache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;tcache[key]=t;return t;};

// ---------- 机 ----------
export const DESK_TOP=0.72;
export const Desk:React.FC<{w?:number,d?:number,at?:number[]}>=({w=3.2,d=1.2,at=[0,0,0]})=>{
  const T=0.05,LG=0.06;
  return <group position={at as any}>
    <Shade w={w+0.1} d={d+0.1} at={[0,0,0]} h={0.7} o={0.4}/>
    <RBox w={w} h={T} d={d} r={0.02} at={[0,DESK_TOP-T,0]} color={WK.DESK} rough={0.7} shadow={false}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b],i)=><RBox key={i} w={LG} h={DESK_TOP-T} d={LG} r={0.012} at={[a*(w/2-0.1),0,b*(d/2-0.1)]} color={WK.DESK2} shadow={false} sink/>)}
  </group>;};

// ---------- ハンコ・朱肉・日報 ----------
export const HANKO_H=0.15;
// ハンコ：at は印面（底）の中心。lift で持ち上げる（0=押している）。印面は赤い丸
export const Hanko:React.FC<{at?:number[],rotY?:number,s?:number,lift?:number}>=({at=[0,0,0],rotY=0,s=1,lift=0})=>
  <group position={[at[0],at[1]+lift*0.14,at[2]]} rotation={[0,rotY,0]} scale={s}>
    <mesh position={[0,0.012,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.032,0.032,0.024,28]}/><M c={WK.INK} r={0.5}/></mesh>
    <mesh position={[0,0.082,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.027,0.03,0.116,28]}/><M c="#1d1f24" r={0.35} m={0.2}/></mesh>
    <mesh position={[0,0.148,0]} userData={{allowSink:true}}><sphereGeometry args={[0.03,20,14]}/><M c="#1d1f24" r={0.35} m={0.2}/></mesh>
  </group>;
export const INK_TOP=0.03;
export const InkPad:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.12} h={INK_TOP} d={0.09} r={0.012} at={[0,0,0]} color="#2a2d33" rough={0.5}/>
    <mesh position={[0,INK_TOP+0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.095,0.065]}/><M c={WK.INK} r={0.9}/></mesh>
  </group>;
export const SHEET_T=0.012;
// 日報：紙。lines=灰色の線の本数（文字の代わり）。imprint=赤い丸い印影の濃さ
export const Report:React.FC<{at?:number[],rotY?:number,s?:number,lines?:number,imprint?:number,imprintAt?:number[]}>=({at=[0,0,0],rotY=0,s=1,lines=7,imprint=0,imprintAt=[0.16,0.1]})=>{
  const W=0.3,D=0.42;
  const tex=useMemo(()=>canvasTex('rep'+lines,300,420,g=>{g.fillStyle='#f4efe3';g.fillRect(0,0,300,420);g.fillStyle='#b9b2a6';
    g.fillRect(24,26,150,16);for(let i=0;i<lines;i++){g.fillRect(24,70+i*36,i%3===2?170:252,10);}
    g.strokeStyle='#8f897d';g.lineWidth=3;g.strokeRect(190,320,86,60);}),[lines]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={W} h={SHEET_T} d={D} r={0.004} at={[0,0,0]} color={WK.PAPER} rough={0.95}/>
    <mesh position={[0,SHEET_T+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.01,D-0.01]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>
    {imprint>0&&<mesh position={[imprintAt[0],SHEET_T+0.006,imprintAt[1]]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.036,32]}/><meshStandardMaterial color={WK.INK} roughness={0.9} opacity={1} transparent={false}/></mesh>}
  </group>;};

// ---------- 地図（紙の地図カード）：灰色のエリアが広がる ----------
export const MAP_T=0.014;
export const MapCard:React.FC<{at?:number[],rotY?:number,s?:number,gray?:number}>=({at=[0,0,0],rotY=0,s=1,gray=0})=>{
  const W=0.38,D=0.28;
  const tex=useMemo(()=>canvasTex('map'+Math.round(gray*10),380,280,g=>{
    g.fillStyle='#e8dcb8';g.fillRect(0,0,380,280);g.fillStyle='#cfe2c4';g.fillRect(0,0,150,120);g.fillRect(230,150,150,130);
    g.fillStyle='#bcd5e6';g.beginPath();g.moveTo(0,180);g.quadraticCurveTo(120,150,200,280);g.lineTo(0,280);g.fill();
    g.strokeStyle='#e9a35a';g.lineWidth=9;g.beginPath();g.moveTo(0,70);g.lineTo(380,200);g.stroke();g.beginPath();g.moveTo(190,0);g.lineTo(250,280);g.stroke();
    g.strokeStyle='#ffffff';g.lineWidth=4;g.beginPath();g.moveTo(40,0);g.lineTo(120,280);g.stroke();
    g.fillStyle='#c4373d';g.beginPath();g.arc(190,140,10,0,7);g.fill();
    if(gray>0){g.fillStyle='#7d838d';g.fillRect(380*(1-gray),0,380*gray,280);}
  }),[gray]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={W} h={MAP_T} d={D} r={0.006} at={[0,0,0]} color="#efe6cf" rough={0.95}/>
    <mesh position={[0,MAP_T+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.012,D-0.012]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>
  </group>;};

// ---------- 投票はがき ----------
export const POST_T=0.006;
export const VoteCard:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>{
  const W=0.3,D=0.2;
  const tex=useMemo(()=>canvasTex('vote',300,200,g=>{g.fillStyle='#f6f0e0';g.fillRect(0,0,300,200);
    g.fillStyle='#c4373d';g.fillRect(0,0,300,26);g.fillStyle='#d9d2c0';
    for(let i=0;i<3;i++)g.fillRect(24,60+i*30,150,9);
    g.strokeStyle='#c4373d';g.lineWidth=4;for(let i=0;i<6;i++)g.strokeRect(190+i*0,60,86,86);g.beginPath();g.moveTo(205,103);g.lineTo(233,131);g.lineTo(262,78);g.stroke();
  }),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={W} h={POST_T} d={D} r={0.003} at={[0,0,0]} color={WK.CREAM} rough={0.95}/>
    <mesh position={[0,POST_T+0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W-0.008,D-0.008]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>
  </group>;};

// ---------- 見守りカメラ：机に置く小さなドーム型。青い輪は目 ----------
export const WatchCam:React.FC<{at?:number[],rotY?:number,s?:number,look?:number}>=({at=[0,0,0],rotY=0,s=1,look=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.16} d={0.16} at={[0,0,0]} h={0.2} round o={0.4}/>
    <mesh position={[0,0.012,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.075,0.024,32]}/><M c="#e9e6df" r={0.5}/></mesh>
    <mesh position={[0,0.024,0]} userData={{allowSink:true}}><sphereGeometry args={[0.058,32,20,0,Math.PI*2,0,Math.PI/2]}/><M c="#f4f2ec" r={0.35}/></mesh>
    <group rotation={[0,look,0]}>
      <mesh position={[0,0.052,0.036]} rotation={[0.9,0,0]} userData={{allowSink:true}}><torusGeometry args={[0.024,0.006,10,28]}/><M c={WK.BLUE} r={0.4}/></mesh>
      <mesh position={[0,0.052,0.0385]} rotation={[0.9,0,0]} userData={{allowSink:true}}><circleGeometry args={[0.019,24]}/><M c="#10131a" r={0.3}/></mesh>
    </group>
  </group>;

// ---------- ペン ----------
export const Pen:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.2} d={0.04} at={[0,0,0]} h={0.05} o={0.35}/>
    <mesh position={[0,0.011,0]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.011,0.011,0.15,16]}/><M c="#23262c" r={0.35} m={0.2}/></mesh>
    <mesh position={[-0.052,0.011,0]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.0125,0.0125,0.05,16]}/><M c={WK.RED} r={0.4}/></mesh>
    <mesh position={[0.088,0.011,0]} rotation={[0,0,-Math.PI/2]} userData={{allowSink:true}}><coneGeometry args={[0.0105,0.026,16]}/><M c={WK.STEEL} r={0.3} m={0.6}/></mesh>
  </group>;

// ---------- 机の上の5つの物 ----------
// 5つの物の置き場所：手前（k=0）から奥の光の側（k=1）へすべる。奥は机の中心線より後ろ（-z）。並びは左から ハンコ・地図・投票はがき・見守りカメラ・ペン
export const FIVE_X=[-0.9,-0.45,0,0.45,0.9];
export const FIVE_Z0=0.22,FIVE_Z1=-0.42;
export const fiveAt=(i:number,k:number)=>[FIVE_X[i]*1.0,DESK_TOP,FIVE_Z0+(FIVE_Z1-FIVE_Z0)*Math.min(1,Math.max(0,k))] as number[];
export const FiveThings:React.FC<{k?:number[],gray?:number}>=({k=[0,0,0,0,0],gray=0})=>{
  const p=(i:number)=>fiveAt(i,k[i]);
  return <group>
    <group position={p(0) as any}><InkPad at={[0,0,0.07]} s={0.85}/><Hanko at={[0,INK_TOP*0.85,0.07]} s={0.9}/></group>
    <MapCard at={p(1)} rotY={0.12} s={0.8} gray={gray}/>
    <VoteCard at={p(2)} rotY={-0.1} s={0.9}/>
    <WatchCam at={p(3)} s={1.1}/>
    <Pen at={p(4)} rotY={0.5}/>
  </group>;};
// 奥の光：机の奥側の床・壁にあたる暖かい光の溜まり（発光ではなく、薄い色の板）
export const BackLight:React.FC<{at?:number[],w?:number,o?:number}>=({at=[0,DESK_TOP+0.004,-0.42],w=2.2,o=1})=>{
  const tex=useMemo(()=>canvasTex('bl',256,128,g=>{const r=g.createRadialGradient(128,64,4,128,64,128);r.addColorStop(0,'rgba(255,214,150,0.55)');r.addColorStop(1,'rgba(255,214,150,0)');g.setTransform(1,0,0,0.5,0,32);g.fillStyle=r;g.fillRect(0,0,256,256);}),[]);
  return <mesh position={at as any} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}} renderOrder={1}><planeGeometry args={[w,w*0.5]}/><meshBasicMaterial map={tex} transparent opacity={0.7*o} depthWrite={false}/></mesh>;};

// ---------- 動く歩道 ----------
// 長さ len（z方向、+zが手前＝流れる向きは -z）。ベルトは暗いゴムで、横溝の筋が t（秒）で流れる。両側に手すり（支柱つき）。at は歩道の床面（ベルト上面）の中心
export const BELT_W=1.0,BELT_TOP=0.14;
export const Travelator:React.FC<{at?:number[],len?:number,t?:number,speed?:number}>=({at=[0,0,0],len=30,t=0,speed=1.0})=>{
  const tex=useMemo(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d')!;
    g.fillStyle='#5b616c';g.fillRect(0,0,64,64);g.fillStyle='#2a2d34';for(let i=0;i<4;i++)g.fillRect(0,i*16+10,64,6);
    const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.colorSpace=THREE.SRGBColorSpace;return tx;},[]);
  tex.repeat.set(BELT_W*5,len*5/4);tex.offset.set(0,(t*speed*5/4)%1);
  const n=Math.floor(len/2.4);
  return <group position={at as any}>
    <Shade w={BELT_W+0.9} d={len} at={[0,-BELT_TOP,0]} h={0.3} o={0.35}/>
    {/* 本体の箱（床に埋まった縁） */}
    <RBox w={BELT_W+0.5} h={BELT_TOP-0.02} d={len} r={0.03} at={[0,-BELT_TOP,0]} color={WK.PLATE} rough={0.6} shadow={false}/>
    <mesh position={[0,0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[BELT_W,len]}/><meshStandardMaterial map={tex} roughness={0.9}/></mesh>
    {[-1,1].map(q=><group key={q}>
      {/* 手すり（黒いゴム）と、その下の金属の側板。人の腰の高さ */}
      <RBox w={0.09} h={0.06} d={len} r={0.025} at={[q*(BELT_W/2+0.12),0.44,0]} color="#16181d" rough={0.5} shadow={false}/>
      <RBox w={0.12} h={0.44} d={len} r={0.02} at={[q*(BELT_W/2+0.1),0,0]} color="#aeb6c2" rough={0.35} shadow={false} sink/>
      {Array.from({length:n+1},(_,i)=><RBox key={i} w={0.1} h={0.5} d={0.05} r={0.01} at={[q*(BELT_W/2+0.1),0,-len/2+i*2.4]} color={WK.STEEL} shadow={false} sink/>)}
    </group>)}
  </group>;};

// ---------- 議事堂（やわらかい色・文字なし）：階段・柱6本・三角屋根・小さなドーム。幅約3 高さ約1.7 ----------
export const Diet:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>{
  const STONE='#d9d3c6',STONE2='#c4bcaa';
  const tri=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-1.35,0);sh.lineTo(1.35,0);sh.lineTo(0,0.42);sh.closePath();return new THREE.ExtrudeGeometry(sh,{depth:0.8,bevelEnabled:false});},[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={3.4} d={2.0} at={[0,0,0.1]} h={1.4} o={0.4}/>
    <RBox w={3.2} h={0.1} d={1.9} r={0.02} at={[0,0,0.1]} color={STONE2} shadow={false}/>
    <RBox w={2.9} h={0.1} d={1.6} r={0.02} at={[0,0.1,0.1]} color={STONE} shadow={false}/>
    <RBox w={2.4} h={1.15} d={0.9} r={0.03} at={[0,0.2,-0.35]} color={STONE} shadow={false}/>
    {Array.from({length:6},(_,i)=><mesh key={i} position={[-1.1+i*0.44,0.2+0.5,0.5]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.075,1.0,18]}/><M c="#ece7da" r={0.6}/></mesh>)}
    <RBox w={2.7} h={0.14} d={0.85} r={0.02} at={[0,1.2,0.5]} color={STONE2} shadow={false}/>
    <mesh geometry={tri} position={[0,1.34,0.1]} userData={{allowSink:true}}><M c={STONE} r={0.7}/></mesh>
    <mesh position={[0,1.36,-0.35]} userData={{allowSink:true}}><sphereGeometry args={[0.38,28,16,0,Math.PI*2,0,Math.PI/2]}/><M c="#6f8f8b" r={0.5}/></mesh>
    <RBox w={0.5} h={0.08} d={0.5} r={0.02} at={[0,1.35,-0.35]} color={STONE2} shadow={false}/>
  </group>;};

// ---------- 町の監視カメラ（ポール＋見守りカメラの頭。青い輪が下を向く） ----------
export const StreetCam:React.FC<{at?:number[],rotY?:number,s?:number,look?:number}>=({at=[0,0,0],rotY=0,s=1,look=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.14} d={0.14} at={[0,0,0]} h={0.5} round o={0.4}/>
    <mesh position={[0,0.65,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.03,1.3,14]}/><M c="#6f7780" r={0.5} m={0.3}/></mesh>
    <group position={[0,1.3,0.02]} rotation={[0.5,look,0]}>
      <mesh position={[0,0,0.08]} userData={{allowSink:true}}><capsuleGeometry args={[0.055,0.16,6,14]} /><M c="#f1efe9" r={0.35}/></mesh>
      <mesh position={[0,0,0.19]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[0.032,0.009,10,24]}/><M c={WK.BLUE} r={0.4}/></mesh>
      <mesh position={[0,0,0.192]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><circleGeometry args={[0.026,20]}/><M c="#10131a" r={0.3}/></mesh>
    </group>
  </group>;

// ---------- 柵の囲い（丸い囲い。すき間なし・低い柵）。children は囲いの中に置く ----------
export const PenRing:React.FC<{at?:number[],r?:number,n?:number,h?:number,children?:any,grass?:string}>=({at=[0,0,0],r=1.1,n=22,h=0.34,children,grass='#4f6b45'})=>{
  const seg=2*r*Math.sin(Math.PI/n);
  return <group position={at as any}>
    <mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r,48]}/><M c={grass} r={1}/></mesh>
    {Array.from({length:n},(_,i)=>{const a=(i+0.5)/n*Math.PI*2;const x=Math.cos(a)*r,z=Math.sin(a)*r;
      return <group key={i} position={[x,0,z]} rotation={[0,-a+Math.PI/2,0]}>
        <RBox w={seg*1.02} h={0.03} d={0.03} r={0.008} at={[0,h*0.85,0]} color="#efe9dc" shadow={false}/>
        <RBox w={seg*1.02} h={0.03} d={0.03} r={0.008} at={[0,h*0.5,0]} color="#efe9dc" shadow={false}/>
        <RBox w={0.035} h={h+0.04} d={0.035} r={0.01} at={[0,0,0]} color="#d8cfbd" shadow={false}/>
      </group>;})}
    {children}
  </group>;};

// ---------- 家（箱＋三角屋根＋灯りの窓2つ＋ドア）。窓の灯りは lit 0〜1。幅1 高さ約1.1 ----------
export const House:React.FC<{at?:number[],rotY?:number,s?:number,lit?:number,wall?:string,roof?:string}>=({at=[0,0,0],rotY=0,s=1,lit=1,wall='#e3d9c6',roof='#8a5a4a'})=>{
  const tri=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-0.58,0);sh.lineTo(0.58,0);sh.lineTo(0,0.32);sh.closePath();return new THREE.ExtrudeGeometry(sh,{depth:0.84,bevelEnabled:false});},[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.15} d={0.95} at={[0,0,0]} h={0.9} o={0.35}/>
    <RBox w={1.0} h={0.72} d={0.8} r={0.02} at={[0,0,0]} color={wall} shadow={false}/>
    <mesh geometry={tri} position={[0,0.72,-0.42]} userData={{allowSink:true}}><M c={roof} r={0.8}/></mesh>
    {[-0.27,0.27].map((x,i)=><mesh key={i} position={[x,0.42,0.403]} userData={{allowSink:true}}><planeGeometry args={[0.24,0.24]}/><meshStandardMaterial color={lit>0.5?'#ffd98a':'#2a3040'} emissive={lit>0.5?'#ffb84a':'#000000'} emissiveIntensity={lit>0.5?0.35:0} roughness={0.6}/></mesh>)}
    <RBox w={0.2} h={0.34} d={0.02} r={0.008} at={[0,0,0.405]} color="#6b4a32" shadow={false}/>
  </group>;};

// ---------- 玄関のドア（枠＋板＋取っ手）。open 0〜1 で手前へ開く ----------
export const Door:React.FC<{at?:number[],rotY?:number,open?:number}>=({at=[0,0,0],rotY=0,open=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.0} d={0.3} at={[0,0,0.05]} h={1.9} o={0.3}/>
    <RBox w={1.0} h={2.0} d={0.1} r={0.02} at={[0,0,-0.05]} color="#d8d0c0" shadow={false}/>
    <group position={[-0.4,0,0.01]} rotation={[0,open*1.3,0]}>
      <RBox w={0.8} h={1.9} d={0.05} r={0.015} at={[0.4,0,0]} color="#7a5638" shadow={false}/>
      <mesh position={[0.7,0.95,0.04]} userData={{allowSink:true}}><sphereGeometry args={[0.03,14,10]}/><M c="#c9ced4" r={0.3} m={0.5}/></mesh>
    </group>
  </group>;

// ---------- 投票ブース（3面の囲い＋台）。文字なし ----------
export const Booth:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.9} d={0.7} at={[0,0,0]} h={1.2} o={0.3}/>
    <RBox w={0.8} h={1.5} d={0.03} r={0.01} at={[0,0,-0.3]} color="#6f8fb8" shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.03} h={1.5} d={0.6} r={0.01} at={[q*0.4,0,0]} color="#7d9cc4" shadow={false}/>)}
    <RBox w={0.7} h={0.04} d={0.4} r={0.01} at={[0,0.95,-0.1]} color="#e9e3d4" shadow={false}/>
    <RBox w={0.5} h={0.95} d={0.02} r={0.01} at={[0,0,-0.1]} color="#cdbfa5" shadow={false}/>
  </group>;

// ---------- 窓口（カウンター＋仕切り板＋小窓）。手動の列／AIの列で色を変える ----------
export const Counter:React.FC<{at?:number[],rotY?:number,w?:number,accent?:string}>=({at=[0,0,0],rotY=0,w=1.4,accent='#4f9be0'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w+0.1} d={0.6} at={[0,0,0]} h={1.0} o={0.3}/>
    <RBox w={w} h={0.95} d={0.5} r={0.02} at={[0,0,0]} color="#d9d2c2" shadow={false}/>
    <RBox w={w} h={0.05} d={0.56} r={0.015} at={[0,0.95,0]} color="#8c5c30" shadow={false}/>
    <RBox w={0.04} h={0.6} d={0.04} r={0.01} at={[-w/2+0.05,0.95,-0.15]} color="#9aa3ae" shadow={false}/>
    <RBox w={w-0.1} h={0.5} d={0.03} r={0.01} at={[0,1.0,-0.2]} color={accent} shadow={false}/>
  </group>;
