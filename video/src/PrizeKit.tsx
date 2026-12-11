// PrizeKit：賞・証明・落とし物の部品（ep22「リーマン予想の賞金」で作った精密版）。
// 既存の部品を作り直した物（2段目の精密版）：
//  PrizeTrophy   … StoryKit の Trophy の精密版。くびれた杯（縁の折り返し・胴の帯）、飾りの付いた取っ手2本、あふれる金貨、
//                   赤いリボンの蝶結び（垂れ2本）、段の台座と無地の銘板。s=1 で高さ約0.95（人 s≈1.15 の約1.4倍）
//  StonePedestal … IdeaKit の Pedestal の精密版。石の台座：上下の縁の段、4面の月桂樹の浮き彫り（葉の列）、角の面取り。高さ h
// 新しい部品：
//  PaperTower    … 証明の紙の塔：束ねた紙の層を少しずつずらして積む（各層に紙の端の線）。grow 0〜1 で下から伸びる。
//                   ledges で途中の段（人が立てる張り出し）を作る。頂上の高さ h
//  FlyingSheets  … 舞い上がる紙：n 枚が回りながら上へ（宙に浮く映像なので検査の対象外）
//  CoinPile      … 金貨の山：平らに積んだ山＋縁に立てかけた数枚
//  DataHall      … データセンターの建物（外観）：DKit/InfraKit の DataCenter はラックの列（中身）なので、外から見た建物を新しく作った。
//                   銀の縦ルーバーの壁・黒いガラスの窓の帯（中に小さな光の粒＝動くAI）・屋上の冷却塔3基（湯気）・横の室外機・入口。lights 0〜1 で光の粒が増える
// どれも at は底の中心。正面は +z。文字は入れない（言葉は2Dで重ねる）。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {CoolingTower,OutdoorUnit} from './InfraKit';

const GOLD='#e2b347',GOLD2='#f3d27a',GOLDD='#b8862e',RED='#d23a3a',REDD='#a82a2e';
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const lathe=(pts:number[][],seg=48)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg);
// 環境マップが無い舞台でも金に見えるよう、金属感は控えめ＋わずかに自分で光らせる（茶色く沈まない）
const Gold:React.FC<{c?:string,r?:number}>=({c=GOLD,r=0.22})=><meshStandardMaterial color={c} roughness={r+0.08} metalness={0.35} emissive={c} emissiveIntensity={0.2}/>;

// ---------- 金貨 ----------
const Coin:React.FC<{at:number[],rot?:number[],r?:number,sink?:boolean}>=({at,rot=[0,0,0],r=0.045,sink=true})=><group position={at as any} rotation={rot as any}>
  <mesh userData={sink?{allowSink:true}:{}}><cylinderGeometry args={[r,r,r*0.22,28]}/><Gold c={GOLD}/></mesh>
  <mesh position={[0,r*0.111,0]} rotation={[-Math.PI/2,0,0]} userData={{allowSink:true}}><ringGeometry args={[r*0.62,r*0.78,28]}/><Gold c={GOLD2} r={0.3}/></mesh>
</group>;

// ---------- トロフィー（精密版） ----------
// PrizeTrophy：賞金のトロフィー（Trophy の精密版）：くびれた杯・飾りの取っ手・あふれる金貨・赤いリボン・段の台座
export const PrizeTrophy:React.FC<{at?:number[],rotY?:number,s?:number,ribbon?:boolean,coins?:boolean,shade?:boolean}>=({at=[0,0,0],rotY=0,s=1,ribbon=true,coins=true,shade=true})=>{
  // 杯：外側の輪郭（r,y）。くびれた足→胴→縁の折り返し→内側
  const cup=useMemo(()=>lathe([[0.0,0.40],[0.05,0.40],[0.07,0.43],[0.15,0.50],[0.205,0.60],[0.225,0.70],[0.232,0.80],[0.25,0.835],[0.252,0.85],[0.236,0.852],[0.215,0.82],[0.205,0.72],[0.18,0.60],[0.12,0.52],[0.0,0.50]]),[]);
  const stem=useMemo(()=>lathe([[0,0.16],[0.085,0.16],[0.09,0.175],[0.05,0.2],[0.034,0.24],[0.03,0.30],[0.05,0.33],[0.03,0.36],[0.045,0.40],[0.0,0.40]]),[]);
  // 取っ手：S字の管（外へふくらんで下で巻く）
  const handle=useMemo(()=>{const c=new THREE.CatmullRomCurve3([new THREE.Vector3(0.215,0.78,0),new THREE.Vector3(0.33,0.80,0),new THREE.Vector3(0.36,0.70,0),new THREE.Vector3(0.30,0.60,0),new THREE.Vector3(0.20,0.56,0),new THREE.Vector3(0.24,0.52,0)]);return new THREE.TubeGeometry(c,40,0.016,10,false);},[]);
  const band=useMemo(()=>new THREE.TorusGeometry(0.212,0.008,8,56),[]);
  const COINS=useMemo(()=>Array.from({length:16},(_,i)=>{const a=i*2.39,d=Math.sqrt((i+0.5)/16)*0.19;return [Math.cos(a)*d,0.835+0.012*Math.sin(i*1.7)+(1-d/0.19)*0.035,Math.sin(a)*d,(rnd(i)-0.5)*0.6,(rnd(i+9)-0.5)*0.6];}),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {shade&&<Shade w={0.5} d={0.5} at={[0,0,0]} h={0.6} round o={0.3}/>}
    {/* 台座：2段＋銘板 */}
    <RBox w={0.34} h={0.07} d={0.34} r={0.012} at={[0,0,0]} color="#3b2a22" rough={0.45} shadow={false}/>
    <RBox w={0.27} h={0.09} d={0.27} r={0.012} at={[0,0.07,0]} color="#4a3428" rough={0.45} shadow={false}/>
    <mesh position={[0,0.115,0.1352]} userData={{allowSink:true}}><boxGeometry args={[0.16,0.05,0.004]}/><Gold c={GOLD2} r={0.3}/></mesh>
    <mesh geometry={stem}><Gold/></mesh>
    <mesh geometry={cup}><meshStandardMaterial color={GOLD} roughness={0.2} metalness={0.78} side={THREE.DoubleSide}/></mesh>
    <mesh geometry={band} position={[0,0.70,0]} rotation={[Math.PI/2,0,0]} scale={[1.035,1.035,1]} userData={{allowSink:true}}><Gold c={GOLDD} r={0.3}/></mesh>
    {[1,-1].map(q=><group key={q} scale={[q,1,1]}>
      <mesh geometry={handle} userData={{allowSink:true}}><Gold/></mesh>
      <mesh position={[0.24,0.52,0]} userData={{allowSink:true}}><sphereGeometry args={[0.024,16,12]}/><Gold c={GOLD2}/></mesh>
    </group>)}
    {/* あふれる金貨 */}
    {coins&&COINS.map((c,i)=><Coin key={i} at={[c[0],c[1],c[2]]} rot={[c[3],0,c[4]]} r={0.04}/>)}
    {/* 赤いリボン：右の取っ手に蝶結び＋垂れ2本 */}
    {ribbon&&<group position={[0.33,0.78,0.02]}>
      {[1,-1].map(q=><mesh key={q} position={[0.04*q,0.025,0]} rotation={[0,0,q*0.5]} scale={[1,0.55,0.35]} userData={{allowSink:true}}><sphereGeometry args={[0.05,16,12]}/><meshStandardMaterial color={RED} roughness={0.55}/></mesh>)}
      <mesh userData={{allowSink:true}}><sphereGeometry args={[0.022,12,10]}/><meshStandardMaterial color={REDD} roughness={0.55}/></mesh>
      {[[0.02,-0.11,0.25],[-0.03,-0.13,-0.2]].map((t,i)=><mesh key={i} position={[t[0],t[1]+0.03,0]} rotation={[0,0,t[2]]} userData={{allowSink:true}}><boxGeometry args={[0.035,0.2,0.006]}/><meshStandardMaterial color={RED} roughness={0.55}/></mesh>)}
    </group>}
  </group>;};

// ---------- 石の台座（精密版） ----------
// StonePedestal：石の台座（Pedestal の精密版）：縁の段・4面の月桂樹の浮き彫り。children を上に載せる
export const StonePedestal:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,color?:string,children?:any}>=({at=[0,0,0],rotY=0,w=0.62,h=0.62,color='#cfc6b4',children})=>{
  const dark='#b3a993';const leaf='#9f9682';
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.3} d={w*1.3} at={[0,0,0]} h={h} o={0.32}/>
    <RBox w={w+0.14} h={0.07} d={w+0.14} r={0.015} at={[0,0,0]} color={dark} rough={0.9} shadow={false}/>
    <RBox w={w+0.06} h={0.05} d={w+0.06} r={0.012} at={[0,0.07,0]} color={color} rough={0.9} shadow={false}/>
    <RBox w={w} h={h-0.24} d={w} r={0.02} at={[0,0.12,0]} color={color} rough={0.92} shadow={false}/>
    <RBox w={w+0.06} h={0.05} d={w+0.06} r={0.012} at={[0,h-0.12,0]} color={color} rough={0.9} shadow={false}/>
    <RBox w={w+0.12} h={0.07} d={w+0.12} r={0.015} at={[0,h-0.07,0]} color={dark} rough={0.9} shadow={false}/>
    {/* 4面の浮き彫り：月桂樹の輪（左右の枝に葉の列） */}
    {[0,1,2,3].map(k=><group key={k} rotation={[0,k*Math.PI/2,0]}><group position={[0,0.12+(h-0.24)/2,w/2+0.003]}>
      <mesh userData={{allowSink:true}}><torusGeometry args={[w*0.2,0.006,6,40,Math.PI*1.6]}/><meshStandardMaterial color={dark} roughness={0.9}/></mesh>
      {Array.from({length:14},(_,i)=>{const a=-Math.PI*0.3+i/13*Math.PI*1.6;const R=w*0.2;return <mesh key={i} position={[Math.cos(a)*R,Math.sin(a)*R,0.004]} rotation={[0,0,a+Math.PI/2+(i%2?0.5:-0.5)]} scale={[0.6,1.4,0.35]} userData={{allowSink:true}}><sphereGeometry args={[0.018,10,8]}/><meshStandardMaterial color={leaf} roughness={0.9}/></mesh>;})}
    </group></group>)}
    <group position={[0,h,0]}>{children}</group>
  </group>;};

// ---------- 紙の塔 ----------
// 1層＝紙の束（白〜生成りの箱）。端に紙の線のテクスチャ。層ごとに少し回してずらす
let sideTex:THREE.Texture|null=null;
const paperSide=()=>{if(sideTex)return sideTex;const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d')!;
  g.fillStyle='#f4f1ea';g.fillRect(0,0,64,256);for(let y=0;y<256;y+=3){g.fillStyle=`rgba(120,110,95,${0.12+0.18*rnd(y)})`;g.fillRect(0,y,64,1);}
  sideTex=new THREE.CanvasTexture(c);sideTex.wrapS=sideTex.wrapT=THREE.RepeatWrapping;sideTex.colorSpace=THREE.SRGBColorSpace;return sideTex;};
// PaperTower：証明の紙の塔：ずらして積んだ紙の束。grow で下から伸びる、ledges で途中の張り出し
export const PaperTower:React.FC<{at?:number[],rotY?:number,h?:number,w?:number,grow?:number,ledges?:number[],seed?:number}>=({at=[0,0,0],rotY=0,h=6,w=1.6,grow=1,ledges=[0.25,0.5,0.75],seed=1})=>{
  const layers=useMemo(()=>{const a:{y:number,hh:number,w:number,d:number,r:number,x:number,z:number,c:string}[]=[];let y=0;let i=0;
    while(y<h){const t=y/h;const ledge=ledges.some(l=>Math.abs(t-l)<0.02);const hh=0.16+rnd(seed*7+i)*0.12;const ww=w*(1-0.45*t)*(ledge?1.25:1);
      a.push({y,hh,w:ww,d:ww*0.78,r:(rnd(seed*3+i)-0.5)*0.22,x:(rnd(seed*5+i)-0.5)*0.06*w,z:(rnd(seed*11+i)-0.5)*0.05*w,c:['#f6f3ec','#efe9dc','#f8f6f0','#ebe4d4'][i%4]});y+=hh;i++;}
    return a;},[h,w,seed,ledges.join(',')]);
  const top=h*Math.max(0,Math.min(1,grow));
  const tex=paperSide();
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.5} d={w*1.3} at={[0,0,0]} h={Math.min(top,2)} o={0.3}/>
    {layers.filter(l=>l.y<top).map((l,i)=>{const t=tex.clone();t.needsUpdate=true;t.repeat.set(1,l.hh*6);
      return <mesh key={i} position={[l.x,l.y+l.hh/2,l.z]} rotation={[0,l.r,0]} userData={{allowSink:true}}>
        <boxGeometry args={[l.w,l.hh,l.d]}/>
        {[0,1,2,3,4,5].map(k=>k===2?<meshStandardMaterial key={k} attach={`material-${k}`} color={l.c} roughness={0.95}/>:k===3?<meshStandardMaterial key={k} attach={`material-${k}`} color="#d9d2c2" roughness={0.95}/>:<meshStandardMaterial key={k} attach={`material-${k}`} map={t} color="#ffffff" roughness={0.95}/>)}
      </mesh>;})}
  </group>;};

// ---------- 舞い上がる紙 ----------
// FlyingSheets：舞い上がる紙（回りながら上へ。宙に浮くので検査の対象外）
export const FlyingSheets:React.FC<{at?:number[],n?:number,t:number,spread?:number,rise?:number,seed?:number,o?:number}>=({at=[0,0,0],n=40,t,spread=2,rise=4,seed=3,o=1})=>
  <group position={at as any} userData={{float:true,lintSkip:true}}>
    {Array.from({length:n},(_,i)=>{const ph=rnd(seed+i);const k=((t*0.12+ph)%1);const a=ph*6.28+t*0.4*(i%2?1:-1);const r=spread*(0.25+0.75*rnd(seed*2+i))*(0.4+0.6*k);
      return <mesh key={i} position={[Math.cos(a)*r,0.2+k*rise,Math.sin(a)*r]} rotation={[t*1.3+i,t*0.9+i*2,t*0.7]} userData={{float:true,lintSkip:true}}>
        <planeGeometry args={[0.16,0.21]}/><meshStandardMaterial color="#f7f4ec" roughness={0.9} side={THREE.DoubleSide} transparent opacity={o*(k<0.85?1:(1-k)/0.15)}/></mesh>;})}
  </group>;

// ---------- 金貨の山 ----------
// CoinPile：金貨の山：積んだ山と縁に立てかけた数枚
export const CoinPile:React.FC<{at?:number[],r?:number,n?:number,seed?:number}>=({at=[0,0,0],r=0.22,n=40,seed=2})=>{
  const C=useMemo(()=>Array.from({length:n},(_,i)=>{const a=i*2.39996+seed,d=Math.sqrt((i+0.5)/n)*r;const y=(1-d/r)*r*0.55;return [Math.cos(a)*d,y,Math.sin(a)*d,(rnd(seed+i)-0.5)*0.5,(rnd(seed*7+i)-0.5)*0.5];}),[n,r,seed]);
  const mound=useMemo(()=>lathe([[0,0],[r*1.02,0],[r*0.7,r*0.2],[r*0.35,r*0.42],[0,r*0.55]],32),[r]);
  return <group position={at as any}>
    <Shade w={r*2.6} d={r*2.6} at={[0,0,0]} h={r} round o={0.3}/>
    <mesh geometry={mound}><Gold c={GOLDD} r={0.35}/></mesh>
    {C.map((c,i)=><Coin key={i} at={[c[0],c[1]+0.004,c[2]]} rot={[c[3],0,c[4]]} r={0.04}/>)}
    {[0,1,2].map(i=>{const a=i*2.1+seed;return <Coin key={'s'+i} at={[Math.cos(a)*r*1.05,0.04,Math.sin(a)*r*1.05]} rot={[Math.PI/2-0.35,a,0]} r={0.04}/>;})}
  </group>;};

// ---------- データセンターの建物（外観） ----------
// DataHall：データセンターの建物（外観）：銀の縦ルーバー・窓の帯の光の粒（lights 0〜1）・屋上の冷却塔3基と湯気・横の室外機。W=4.4 D=2.0 H=1.05
export const DataHall:React.FC<{at?:number[],rotY?:number,t?:number,lights?:number}>=({at=[0,0,0],rotY=0,t=0,lights=1})=>{
  const W=4.4,D=2.0,H=1.05,P=0.06;
  const dots=useMemo(()=>Array.from({length:96},(_,i)=>({x:-W/2+0.18+(i%32)*((W-0.36)/31),y:P+0.5+Math.floor(i/32)*0.1,r:rnd(i*3.1),c:rnd(i*7.7)})),[]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W+0.6} d={D+0.6} at={[0,0,0]} h={H} o={0.28}/>
    <RBox w={W+0.24} h={P} d={D+0.24} r={0.015} at={[0,0,0]} color="#b9b4aa" shadow={false}/>
    <RBox w={W} h={H} d={D} r={0.03} at={[0,P,0]} color="#dfe3e8" rough={0.45} shadow={false}/>
    {/* 屋根のふち */}
    <RBox w={W+0.06} h={0.05} d={D+0.06} r={0.01} at={[0,P+H,0]} color="#9aa3ad" shadow={false}/>
    {/* 正面と背面の縦ルーバー */}
    {[1,-1].map(sd=>Array.from({length:24},(_,i)=><mesh key={sd+'f'+i} position={[-W/2+0.1+i*((W-0.2)/23),P+H*0.5,sd*(D/2+0.012)]}><boxGeometry args={[0.035,H*0.92,0.03]}/><meshStandardMaterial color="#b8c0c9" metalness={0.5} roughness={0.35}/></mesh>))}
    {/* 窓の帯（黒いガラス）と光の粒 */}
    <mesh position={[0,P+0.6,D/2+0.032]}><planeGeometry args={[W-0.2,0.34]}/><meshStandardMaterial color="#1c2733" roughness={0.15} metalness={0.4}/></mesh>
    {dots.map((d,i)=>d.r>lights?null:<mesh key={i} position={[d.x,d.y,D/2+0.036]}><planeGeometry args={[0.028,0.028]}/><meshBasicMaterial color={d.c>0.75?'#7dffa8':'#8fd0ff'} toneMapped={false}/></mesh>)}
    {/* 入口（ガラスの扉とひさし） */}
    <mesh position={[W/2-0.6,P+0.2,D/2+0.034]}><planeGeometry args={[0.4,0.4]}/><meshStandardMaterial color="#9fc1d8" roughness={0.1} metalness={0.3}/></mesh>
    <RBox w={0.6} h={0.03} d={0.25} r={0.008} at={[W/2-0.6,P+0.42,D/2+0.12]} color="#9aa3ad" shadow={false}/>
    {/* 屋上の冷却塔（湯気） */}
    {[-1.3,0,1.3].map((x,i)=><group key={i} position={[x,P+H+0.05,-0.15]} scale={0.3}><CoolingTower at={[0,0,0]} t={t+i*0.7} steam={1}/></group>)}
    {/* 横の室外機 */}
    {[0.45,-0.45].map((z,i)=><group key={i} position={[-W/2-0.42,0,z]} rotation={[0,Math.PI/2,0]} scale={0.42}><OutdoorUnit at={[0,0,0]} fans={2} t={t+i} pipes={false}/></group>)}
  </group>;};
