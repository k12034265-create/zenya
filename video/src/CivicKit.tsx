// CivicKit：町の施設（TownKit の House・Building と同じ大きさ。家は幅1.4・壁の高さ0.9、人 s≈1.15 で身長約0.7）
// どれも at は建物の底の中心、正面は +z。glow 0〜1 で夜に窓・看板・灯りがともる（TimeStage の TIME_LOOK.win を渡す）。
// 文字・ロゴ・実在の店の色の組みは入れない（看板は無地の板。言葉は画面の2Dで重ねる）。
//  Library      … 図書館：白い壁に大きなアーチ窓3つ、開いた本の形の印、低い階段
//  CityHall     … 市役所：まん中の時計塔と左右の翼、旗ざお
//  Station      … 駅：三角屋根の駅舎・正面の時計・ホームの屋根と線路
//  FireStation  … 消防署：赤い車庫の扉2つ・訓練の塔・赤い灯
//  PoliceBox    … 交番：小さな建物・とがった屋根・入口の上の赤い丸灯
//  PostOffice   … 郵便局：白い壁に赤い帯・前に丸いポスト
//  Shrine       … 神社：朱の鳥居・石灯籠2つ・小さな社殿
//  Temple       … お寺：三重の塔
//  Church       … 教会：白い礼拝堂・とがった塔・丸い窓
//  Hotel        … ホテル：高い建物・ベランダの帯・入口のひさし
//  ConveniStore … コンビニ：ガラスの正面・色の帯（どこの店でもない色）
//  Supermarket  … スーパー：横に長い店・ひさし・前の駐車場の白線
//  Museum       … 美術館：3段の階段・6本の柱・三角の破風
//  Gym          … 体育館：丸い屋根・高い窓の帯
// 会社・ビルの形のバリエーション（TownKit の Building に加えて）
//  GlassOffice  … ガラス張りのオフィス（青い窓の格子・屋上の冠）。h で高さ
//  SteppedTower … 段々に細くなる高層ビル（3段）
//  LowOffice    … 横長の窓の帯が続く低い会社（3階）＋ひさし＋無地の社名板
//  MixedBlock   … 細長い雑居ビル（れんが色・縦の袖看板の無地の板）
//  RoundTower   … 円柱のガラスのタワー
//  TwinBridge   … 2本のビルを空中の渡り廊下でつなぐ
//  Apartment    … マンション（ベランダの手すりの帯と仕切り）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {TOWN} from './TownKit';

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const texCache:{[k:string]:THREE.Texture}={};
const ctex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
// 窓の並び（壁の色の上に窓）。mask=true は灯る窓だけ黄色の夜用
const winTex=(cols:number,rows:number,wall:string,lit:number,seed:number,mask=false,arch=false)=>ctex(`cw${cols}_${rows}_${wall}_${lit}_${seed}_${mask}_${arch}`,cols*64,rows*80,g=>{
  g.fillStyle=mask?'#000':wall;g.fillRect(0,0,cols*64,rows*80);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*64+12,y=r*80+14,w=40,h=52;const on=rnd(seed*31+r*7+c*13)<lit;
    if(mask){if(on){g.fillStyle='#ffd88a';g.fillRect(x,y,w,h);}continue;}
    g.fillStyle='#ffffff';g.fillRect(x-3,y-3,w+6,h+6);g.fillStyle=on?'#f7e3a8':'#9fc1d8';
    if(arch){g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w/2);g.arc(x+w/2,y+w/2,w/2,Math.PI,0);g.lineTo(x+w,y+h);g.fill();}else g.fillRect(x,y,w,h);
    g.fillStyle='rgba(255,255,255,0.4)';g.fillRect(x+4,y+4,6,h-8);}});
// 壁の正面に貼る窓の板（面から4mm）。glow で灯る
const Facade:React.FC<{w:number,h:number,at:number[],rotY?:number,cols:number,rows:number,wall:string,lit?:number,seed?:number,glow?:number,arch?:boolean}>=({w,h,at,rotY=0,cols,rows,wall,lit=0.5,seed=1,glow=0,arch=false})=>
  <mesh position={at as any} rotation={[0,rotY,0]}><planeGeometry args={[w,h]}/>
    <meshStandardMaterial map={winTex(cols,rows,wall,lit,seed,false,arch)} roughness={0.5} emissiveMap={glow>0?winTex(cols,rows,wall,lit,seed,true,arch):null} emissive={glow>0?'#ffffff':'#000000'} emissiveIntensity={1.3*glow}/></mesh>;
// 三角屋根（x 方向に伸びる）。at は屋根の下の辺の中心
const Gable:React.FC<{w:number,d:number,h:number,at:number[],color:string,over?:number}>=({w,d,h,at,color,over=0.08})=>{
  const g=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-(d/2+over),0);sh.lineTo(0,h);sh.lineTo(d/2+over,0);sh.closePath();const e=new THREE.ExtrudeGeometry(sh,{depth:w+over*2,bevelEnabled:false});e.translate(0,0,-(w+over*2)/2);return e;},[w,d,h,over]);
  return <mesh geometry={g} position={at as any} rotation={[0,Math.PI/2,0]} userData={{allowSink:true}}><meshStandardMaterial color={color} roughness={0.75}/></mesh>;};
const Door:React.FC<{at:number[],w?:number,h?:number,color?:string,glow?:number}>=({at,w=0.26,h=0.42,color='#5d7896',glow=0})=><mesh position={[at[0],at[1]+h/2,at[2]+0.004]}><planeGeometry args={[w,h]}/><meshStandardMaterial color={glow>0?'#ffe2a8':color} emissive={glow>0?'#ffc070':'#000000'} emissiveIntensity={1.2*glow}/></mesh>;
const Lamp:React.FC<{at:number[],color?:string,r?:number,glow?:number}>=({at,color='#ffdca0',r=0.035,glow=0})=><mesh position={at as any} userData={{allowSink:true}}><sphereGeometry args={[r,12,8]}/>{glow>0?<meshBasicMaterial color={color} toneMapped={false}/>:<meshStandardMaterial color="#e8e2d4"/>}</mesh>;
const Steps:React.FC<{w:number,n?:number,at:number[],color?:string}>=({w,n=3,at,color='#d8d2c6'})=><group position={at as any}>{Array.from({length:n},(_,i)=><RBox key={i} w={w-i*0.08} h={0.035} d={0.12*(n-i)} r={0.008} at={[0,i*0.035,0.06*(n-i)]} color={color} shadow={false} sink/>)}</group>;
const G:React.FC<{at:number[],rotY:number,children:any}>=({at,rotY,children})=><group position={at as any} rotation={[0,rotY,0]}>{children}</group>;
type P={at?:number[],rotY?:number,glow?:number};

// Library：図書館：白い壁に大きなアーチ窓3つ、開いた本の形の印、低い階段
export const Library:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=>{const W=2.6,D=1.3,H=1.0;return <G at={at} rotY={rotY}>
  <Shade w={W*1.1} d={D*1.15} at={[0,0,0]} h={H} o={0.3}/>
  <RBox w={W} h={H} d={D} r={0.07} at={[0,0,0]} color="#f2efe6" shadow={false}/>
  <RBox w={W+0.08} h={0.07} d={D+0.08} r={0.02} at={[0,H,0]} color="#5f7f9e" shadow={false} sink/>
  <Facade w={W-0.3} h={0.6} at={[0,0.45,D/2+0.004]} cols={3} rows={1} wall="#f2efe6" lit={1} seed={3} glow={glow} arch/>
  {/* 開いた本の印（屋根の上） */}
  <group position={[0,H+0.07+0.14,0.3]}>{[-1,1].map(q=><mesh key={q} position={[q*0.11,0,0]} rotation={[0,-q*0.35,0]}><boxGeometry args={[0.22,0.28,0.02]}/><meshStandardMaterial color={q<0?'#e8604a':'#4f86c6'}/></mesh>)}</group>
  <Door at={[0,0.0,D/2+0.004]} w={0.34} h={0.32} glow={glow}/>
  <Steps w={0.8} at={[0,0,D/2]}/>
</G>;};

// CityHall：市役所：まん中の時計塔と左右の翼、旗ざお
export const CityHall:React.FC<P&{hour?:number}>=({at=[0,0,0],rotY=0,glow=0,hour=10})=>{const ha=-(hour%12)/12*Math.PI*2;return <G at={at} rotY={rotY}>
  <Shade w={3.6} d={1.5} at={[0,0,0]} h={1.6} o={0.3}/>
  {[-1,1].map(q=><group key={q}><RBox w={1.25} h={1.3} d={1.2} r={0.03} at={[q*1.05,0,0]} color="#e7ddcc" shadow={false}/>
    <Facade w={1.05} h={0.95} at={[q*1.05,0.68,0.6+0.004]} cols={4} rows={3} wall="#e7ddcc" lit={0.6} seed={q+5} glow={glow}/></group>)}
  <RBox w={0.9} h={2.5} d={1.0} r={0.03} at={[0,0,0.05]} color="#d9cdb8" shadow={false}/>
  <Facade w={0.6} h={1.2} at={[0,0.95,0.55+0.004]} cols={2} rows={3} wall="#d9cdb8" lit={0.7} seed={9} glow={glow}/>
  <mesh position={[0,2.5+0.22,0.05]}><coneGeometry args={[0.6,0.44,4]}/><meshStandardMaterial color="#4f6a7e" roughness={0.6}/></mesh>
  <group position={[0,2.1,0.55+0.004]}><mesh><circleGeometry args={[0.2,32]}/><meshStandardMaterial color="#fbfaf6" emissive={glow>0?'#fff2d0':'#000'} emissiveIntensity={0.6*glow}/></mesh>
    <group position={[0,0,0.004]} rotation={[0,0,ha]}><mesh position={[0,0.05,0]}><planeGeometry args={[0.022,0.11]}/><meshStandardMaterial color="#2b2e34"/></mesh></group>
    <mesh position={[0,0.065,0.008]}><planeGeometry args={[0.014,0.15]}/><meshStandardMaterial color="#2b2e34"/></mesh></group>
  <Door at={[0,0,0.55+0.004]} w={0.4} h={0.36} glow={glow}/>
  <Steps w={1.0} at={[0,0,0.55]}/>
  {/* 旗ざお（旗は無地の色） */}
  <mesh position={[1.9,0.9,0.85]}><cylinderGeometry args={[0.015,0.02,1.8,8]}/><meshStandardMaterial color="#d9d4cc"/></mesh>
  <mesh position={[2.08,1.65,0.85]} userData={{allowSink:true}}><planeGeometry args={[0.34,0.22]}/><meshStandardMaterial color="#3f7fd0" side={THREE.DoubleSide}/></mesh>
</G>;};

// Station：駅：三角屋根の駅舎・正面の時計・ホームの屋根と線路
export const Station:React.FC<P&{hour?:number}>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={3.0} d={2.2} at={[0,0,-0.4]} h={1.2} o={0.28}/>
  <RBox w={2.2} h={0.85} d={1.0} r={0.03} at={[0,0,0]} color="#f3e9d6" shadow={false}/>
  <Gable w={2.2} d={1.0} h={0.5} at={[0,0.85,0]} color="#3f6a8a"/>
  <Facade w={1.8} h={0.42} at={[0,0.38,0.504]} cols={5} rows={1} wall="#f3e9d6" lit={0.8} seed={12} glow={glow}/>
  <Door at={[0,0,0.504]} w={0.5} h={0.34} glow={glow}/>
  {/* 正面のひさしと時計 */}
  <RBox w={1.2} h={0.04} d={0.34} r={0.01} at={[0,0.62,0.67]} color="#3f6a8a" shadow={false} sink/>
  {[-0.55,0.55].map(x=><mesh key={x} position={[x,0.31,0.82]}><cylinderGeometry args={[0.018,0.018,0.62,8]}/><meshStandardMaterial color="#6b727c"/></mesh>)}
  <group position={[0,1.12,0.43]}><mesh><circleGeometry args={[0.12,24]}/><meshStandardMaterial color="#fbfaf6" emissive={glow>0?'#fff2d0':'#000'} emissiveIntensity={0.6*glow}/></mesh><mesh position={[0,0.03,0.004]}><planeGeometry args={[0.014,0.07]}/><meshStandardMaterial color="#2b2e34"/></mesh></group>
  {/* 裏のホーム・屋根・線路 */}
  <RBox w={3.2} h={0.16} d={0.5} r={0.01} at={[0,0,-0.85]} color="#cfc8bc" shadow={false}/>
  <mesh position={[0,0.164,-0.65]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[3.2,0.04]}/><meshStandardMaterial color="#f2c14e"/></mesh>
  <RBox w={3.0} h={0.03} d={0.46} r={0.01} at={[0,0.72,-0.85]} color="#3f6a8a" shadow={false}/>
  {[-1.2,0,1.2].map(x=><mesh key={x} position={[x,0.44,-0.95]}><cylinderGeometry args={[0.018,0.018,0.56,8]}/><meshStandardMaterial color="#6b727c"/></mesh>)}
  {glow>0&&[-0.9,0.9].map(x=><Lamp key={x} at={[x,0.69,-0.85]} glow={glow}/>)}
  {[-1.3,-1.6].map(z=><mesh key={z} position={[0,0.012,z]}><boxGeometry args={[3.4,0.024,0.03]}/><meshStandardMaterial color="#8a8f98" metalness={0.5}/></mesh>)}
</G>;

// FireStation：消防署：赤い車庫の扉2つ・訓練の塔・赤い灯
export const FireStation:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={2.6} d={1.4} at={[0,0,0]} h={1.2} o={0.3}/>
  <RBox w={2.0} h={1.05} d={1.2} r={0.03} at={[0,0,0]} color="#f4f1ea" shadow={false}/>
  <mesh position={[0,0.82,0.604]}><planeGeometry args={[2.0,0.08]}/><meshStandardMaterial color="#d9423b"/></mesh>
  {[-0.45,0.45].map(x=><group key={x}><mesh position={[x,0.33,0.604]}><planeGeometry args={[0.7,0.62]}/><meshStandardMaterial color="#d9423b" roughness={0.6}/></mesh>
    {[0.12,0.24,0.36,0.48].map(y=><mesh key={y} position={[x,y,0.608]}><planeGeometry args={[0.7,0.012]}/><meshStandardMaterial color="#a82e28"/></mesh>)}</group>)}
  <Lamp at={[0,0.96,0.64]} color="#ff4a3a" r={0.05} glow={glow}/>
  <Facade w={1.6} h={0.14} at={[0,0.95,-0.604]} rotY={Math.PI} cols={6} rows={1} wall="#f4f1ea" lit={0.6} seed={21} glow={glow}/>
  {/* 訓練の塔 */}
  <RBox w={0.42} h={2.3} d={0.42} r={0.02} at={[1.25,0,-0.3]} color="#e9e2d6" shadow={false}/>
  <Facade w={0.3} h={1.7} at={[1.25,1.2,-0.3+0.214]} cols={1} rows={5} wall="#e9e2d6" lit={0.3} seed={22} glow={glow}/>
  <RBox w={0.5} h={0.05} d={0.5} r={0.01} at={[1.25,2.3,-0.3]} color="#d9423b" shadow={false} sink/>
</G>;

// PoliceBox：交番：小さな建物・とがった屋根・入口の上の赤い丸灯
export const PoliceBox:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={0.9} d={0.8} at={[0,0,0]} h={0.8} o={0.3}/>
  <RBox w={0.75} h={0.62} d={0.62} r={0.03} at={[0,0,0]} color="#eef0f2" shadow={false}/>
  <mesh position={[0,0.62+0.18,0]}><coneGeometry args={[0.56,0.36,4]}/><meshStandardMaterial color="#3d4f6b" roughness={0.6}/></mesh>
  <Door at={[0,0,0.314]} w={0.26} h={0.4} color="#9fc1d8" glow={glow}/>
  <mesh position={[0.25,0.36,0.314]}><planeGeometry args={[0.16,0.16]}/><meshStandardMaterial color={glow>0?'#ffe2a8':'#9fc1d8'} emissive={glow>0?'#ffc070':'#000'} emissiveIntensity={glow}/></mesh>
  <Lamp at={[0,0.53,0.35]} color="#ff3a2a" r={0.045} glow={Math.max(glow,0.01)}/>
</G>;

// PostOffice：郵便局：白い壁に赤い帯・前に丸いポスト
export const PostOffice:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={1.9} d={1.3} at={[0,0,0]} h={1.0} o={0.3}/>
  <RBox w={1.7} h={0.9} d={1.1} r={0.03} at={[0,0,0]} color="#f7f5f0" shadow={false}/>
  <mesh position={[0,0.72,0.554]}><planeGeometry args={[1.7,0.1]}/><meshStandardMaterial color="#e0483d"/></mesh>
  <Facade w={1.2} h={0.34} at={[-0.15,0.36,0.554]} cols={3} rows={1} wall="#f7f5f0" lit={0.9} seed={31} glow={glow}/>
  <Door at={[0.6,0,0.554]} w={0.26} h={0.4} glow={glow}/>
  {/* 丸いポスト */}
  <group position={[0.95,0,0.85]}>
    <Shade w={0.16} d={0.16} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh position={[0,0.2,0]}><cylinderGeometry args={[0.07,0.07,0.4,16]}/><meshStandardMaterial color="#d9332b" roughness={0.5}/></mesh>
    <mesh position={[0,0.4,0]} userData={{allowSink:true}}><sphereGeometry args={[0.07,16,8,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#d9332b" roughness={0.5}/></mesh>
    <mesh position={[0,0.3,0.071]}><planeGeometry args={[0.07,0.012]}/><meshStandardMaterial color="#2b2e34"/></mesh>
  </group>
</G>;

// Shrine：神社：朱の鳥居・石灯籠2つ・小さな社殿
export const Shrine:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=>{const V='#d8452f';return <G at={at} rotY={rotY}>
  {/* 鳥居 */}
  <group position={[0,0,1.0]}>
    {[-0.32,0.32].map(x=><group key={x}><Shade w={0.12} d={0.12} at={[x,0,0]} h={0.5} round o={0.3}/><mesh position={[x,0.42,0]}><cylinderGeometry args={[0.035,0.04,0.84,12]}/><meshStandardMaterial color={V}/></mesh></group>)}
    <RBox w={0.92} h={0.05} d={0.08} r={0.01} at={[0,0.82,0]} color="#2b2624" shadow={false} sink/>
    <RBox w={0.82} h={0.04} d={0.07} r={0.01} at={[0,0.78,0]} color={V} shadow={false} sink/>
    <RBox w={0.76} h={0.04} d={0.06} r={0.01} at={[0,0.64,0]} color={V} shadow={false} sink/>
  </group>
  {/* 石灯籠 */}
  {[-0.55,0.55].map(x=><group key={x} position={[x,0,0.45]}><Shade w={0.14} d={0.14} at={[0,0,0]} h={0.3} o={0.3}/>
    <RBox w={0.1} h={0.18} d={0.1} r={0.01} at={[0,0,0]} color="#b9b4aa" shadow={false}/><RBox w={0.13} h={0.08} d={0.13} r={0.01} at={[0,0.18,0]} color="#c9c4ba" shadow={false} sink/>
    <Lamp at={[0,0.22,0.066]} r={0.025} glow={glow}/>
    <mesh position={[0,0.3,0]} userData={{allowSink:true}}><coneGeometry args={[0.1,0.08,4]}/><meshStandardMaterial color="#a9a49a"/></mesh></group>)}
  {/* 社殿 */}
  <Shade w={1.3} d={1.0} at={[0,0,-0.3]} h={0.8} o={0.3}/>
  <RBox w={1.1} h={0.12} d={0.8} r={0.01} at={[0,0,-0.3]} color="#cfc6b6" shadow={false}/>
  <RBox w={0.9} h={0.5} d={0.6} r={0.01} at={[0,0.12,-0.3]} color="#f4efe4" shadow={false} sink/>
  {[-0.42,0,0.42].map(x=><mesh key={x} position={[x,0.37,-0.3+0.304]}><planeGeometry args={[0.05,0.5]}/><meshStandardMaterial color={V}/></mesh>)}
  <mesh position={[0,0.3,-0.3+0.308]}><planeGeometry args={[0.3,0.28]}/><meshStandardMaterial color={glow>0?'#ffd9a0':'#6b4a33'} emissive={glow>0?'#ffb060':'#000'} emissiveIntensity={0.8*glow}/></mesh>
  <Gable w={1.0} d={0.6} h={0.34} at={[0,0.62,-0.3]} color="#3e4a3a" over={0.14}/>
</G>;};

// Temple：お寺：三重の塔
export const Temple:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=>{const T=[{w:0.9,y:0},{w:0.72,y:0.5},{w:0.56,y:0.95}];return <G at={at} rotY={rotY}>
  <Shade w={1.4} d={1.4} at={[0,0,0]} h={1.6} o={0.3}/>
  <RBox w={1.1} h={0.1} d={1.1} r={0.01} at={[0,0,0]} color="#c9c2b4" shadow={false}/>
  {T.map((t,i)=><group key={i} position={[0,0.1+t.y,0]}>
    <RBox w={t.w*0.7} h={0.36} d={t.w*0.7} r={0.01} at={[0,0,0]} color="#c8553d" shadow={false} sink/>
    <mesh position={[0,t.w*0.35*0.7+0.005,t.w*0.35+0.004]}><planeGeometry args={[t.w*0.3,0.2]}/><meshStandardMaterial color={glow>0?'#ffd9a0':'#5a3f2e'} emissive={glow>0?'#ffb060':'#000'} emissiveIntensity={0.7*glow}/></mesh>
    <mesh position={[0,0.42,0]} rotation={[0,Math.PI/4,0]} userData={{allowSink:true}}><coneGeometry args={[t.w*0.92,0.22,4]}/><meshStandardMaterial color="#3a3f48" roughness={0.6}/></mesh></group>)}
  <mesh position={[0,1.75,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.02,0.03,0.5,8]}/><meshStandardMaterial color="#c9a24a" metalness={0.5} roughness={0.4}/></mesh>
</G>;};

// Church：教会：白い礼拝堂・とがった塔・丸い窓
export const Church:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={1.4} d={2.0} at={[0,0,-0.2]} h={1.2} o={0.3}/>
  <RBox w={1.1} h={0.85} d={1.7} r={0.02} at={[0,0,-0.3]} color="#f6f3ec" shadow={false}/>
  <Gable w={1.7} d={1.1} h={0.55} at={[0,0.85,-0.3]} color="#5a4a6a"/>
  {/* 塔 */}
  <RBox w={0.5} h={1.5} d={0.5} r={0.02} at={[0,0,0.55]} color="#f6f3ec" shadow={false}/>
  <mesh position={[0,1.5+0.35,0.55]}><coneGeometry args={[0.36,0.7,4]}/><meshStandardMaterial color="#5a4a6a" roughness={0.6}/></mesh>
  <mesh position={[0,2.25,0.55]} userData={{allowSink:true}}><boxGeometry args={[0.025,0.18,0.025]}/><meshStandardMaterial color="#c9a24a"/></mesh>
  <mesh position={[0,2.27,0.55]} userData={{allowSink:true}}><boxGeometry args={[0.1,0.025,0.025]}/><meshStandardMaterial color="#c9a24a"/></mesh>
  <mesh position={[0,1.15,0.804]}><circleGeometry args={[0.13,24]}/><meshStandardMaterial color={glow>0?'#ffd9a0':'#7fa6d6'} emissive={glow>0?'#ffb060':'#000'} emissiveIntensity={glow}/></mesh>
  <Door at={[0,0,0.804]} w={0.22} h={0.42} color="#7a4f36" glow={glow}/>
  {[-0.6,-0.1,0.4].map(z=><mesh key={z} position={[0.554,0.45,z-0.55]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.16,0.34]}/><meshStandardMaterial color={glow>0?'#ffd9a0':'#a9cbe0'} emissive={glow>0?'#ffb060':'#000'} emissiveIntensity={glow}/></mesh>)}
</G>;

// Hotel：ホテル：高い建物・ベランダの帯・入口のひさし
export const Hotel:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={2.0} d={1.4} at={[0,0,0]} h={3.0} o={0.3}/>
  <RBox w={1.8} h={3.6} d={1.2} r={0.03} at={[0,0,0]} color="#e6d8c8" shadow={false}/>
  <Facade w={1.6} h={3.0} at={[0,2.0,0.604]} cols={5} rows={8} wall="#e6d8c8" lit={0.55} seed={41} glow={glow}/>
  {Array.from({length:8},(_,i)=><RBox key={i} w={1.62} h={0.025} d={0.08} r={0.005} at={[0,0.56+i*0.375,0.64]} color="#ffffff" shadow={false} sink/>)}
  <RBox w={1.0} h={0.04} d={0.4} r={0.01} at={[0,0.42,0.8]} color="#2f4f6a" shadow={false} sink/>
  <Door at={[0,0,0.604]} w={0.5} h={0.38} glow={glow}/>
  <RBox w={0.9} h={0.18} d={0.05} r={0.01} at={[0,3.6,0.35]} color={glow>0?'#ffe8b0':'#fbf7ef'} shadow={false} sink/>
</G>;

// ConveniStore：コンビニ：ガラスの正面・色の帯（どこの店でもない色）
export const ConveniStore:React.FC<P&{band?:string[]}>=({at=[0,0,0],rotY=0,glow=0,band=['#3aa76d','#f2a43a','#4a86c8']})=><G at={at} rotY={rotY}>
  <Shade w={1.8} d={1.2} at={[0,0,0]} h={0.7} o={0.3}/>
  <RBox w={1.6} h={0.62} d={1.0} r={0.02} at={[0,0,0]} color="#f7f7f4" shadow={false}/>
  {band.map((c,i)=><mesh key={i} position={[0,0.56-i*0.04,0.504]}><planeGeometry args={[1.6,0.04]}/><meshStandardMaterial color={c} emissive={glow>0?c:'#000'} emissiveIntensity={0.5*glow}/></mesh>)}
  <mesh position={[0,0.24,0.504]}><planeGeometry args={[1.4,0.4]}/><meshStandardMaterial color={glow>0?'#fff6dc':'#bcd8ea'} emissive={glow>0?'#ffeec8':'#000'} emissiveIntensity={1.4*glow} roughness={0.2}/></mesh>
  {[-0.35,0,0.35].map(x=><mesh key={x} position={[x,0.24,0.508]}><planeGeometry args={[0.015,0.4]}/><meshStandardMaterial color="#dfe3e8"/></mesh>)}
</G>;

// Supermarket：スーパー：横に長い店・ひさし・前の駐車場の白線
export const Supermarket:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={3.2} d={1.8} at={[0,0,0]} h={0.9} o={0.3}/>
  <RBox w={3.0} h={0.8} d={1.6} r={0.03} at={[0,0,0]} color="#f1ebe0" shadow={false}/>
  <mesh position={[0,0.68,0.804]}><planeGeometry args={[3.0,0.12]}/><meshStandardMaterial color="#e2703a" emissive={glow>0?'#e2703a':'#000'} emissiveIntensity={0.4*glow}/></mesh>
  <mesh position={[0,0.27,0.804]}><planeGeometry args={[2.6,0.42]}/><meshStandardMaterial color={glow>0?'#fff3d6':'#bcd8ea'} emissive={glow>0?'#ffe6b8':'#000'} emissiveIntensity={1.2*glow} roughness={0.2}/></mesh>
  <RBox w={2.8} h={0.03} d={0.3} r={0.01} at={[0,0.55,0.95]} color="#3f7f5a" shadow={false} sink/>
  {/* 駐車場（灰色の面と白線。地面から4mm・8mm） */}
  <mesh position={[0,0.004,1.55]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[3.0,1.1]}/><meshStandardMaterial color="#8a8f96" roughness={0.95}/></mesh>
  {[-1.2,-0.6,0,0.6,1.2].map(x=><mesh key={x} position={[x,0.008,1.6]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[0.025,0.7]}/><meshStandardMaterial color="#f4f1e8"/></mesh>)}
</G>;

// Museum：美術館：3段の階段・6本の柱・三角の破風
export const Museum:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=><G at={at} rotY={rotY}>
  <Shade w={3.0} d={1.9} at={[0,0,-0.1]} h={1.2} o={0.3}/>
  <RBox w={2.8} h={0.12} d={1.7} r={0.01} at={[0,0,-0.1]} color="#d6cfc2" shadow={false}/>
  <RBox w={2.4} h={0.9} d={1.1} r={0.02} at={[0,0.12,-0.3]} color="#efe9dc" shadow={false} sink/>
  {Array.from({length:6},(_,i)=><mesh key={i} position={[-1.0+i*0.4,0.12+0.4,0.45]}><cylinderGeometry args={[0.05,0.055,0.8,14]}/><meshStandardMaterial color="#f6f2ea"/></mesh>)}
  <RBox w={2.4} h={0.08} d={0.5} r={0.01} at={[0,0.92,0.3]} color="#e6dfd2" shadow={false} sink/>
  <Gable w={2.4} d={0.5} h={0.28} at={[0,1.0,0.3]} color="#e6dfd2" over={0.02}/>
  <Gable w={2.4} d={1.1} h={0.28} at={[0,1.02,-0.3]} color="#7a8a9a" over={0.04}/>
  <mesh position={[0,0.42,0.254]}><planeGeometry args={[0.4,0.5]}/><meshStandardMaterial color={glow>0?'#ffd9a0':'#5d6878'} emissive={glow>0?'#ffb060':'#000'} emissiveIntensity={glow}/></mesh>
  <Steps w={2.6} at={[0,0,0.6]} n={3}/>
</G>;

// Gym：体育館：丸い屋根・高い窓の帯
export const Gym:React.FC<P>=({at=[0,0,0],rotY=0,glow=0})=>{const W=2.6,D=1.6,H=0.8;return <G at={at} rotY={rotY}>
  <Shade w={W*1.1} d={D*1.1} at={[0,0,0]} h={1.2} o={0.3}/>
  <RBox w={W} h={H} d={D} r={0.07} at={[0,0,0]} color="#e9e4da" shadow={false}/>
  <mesh position={[0,H,0]} rotation={[0,0,Math.PI/2]} scale={[0.45,1,1]} userData={{allowSink:true}}><cylinderGeometry args={[D/2,D/2,W+0.06,32,1,false,0,Math.PI]}/><meshStandardMaterial color="#4f86c6" roughness={0.5} side={THREE.DoubleSide}/></mesh>
  <Facade w={W-0.3} h={0.16} at={[0,0.62,D/2+0.004]} cols={8} rows={1} wall="#e9e4da" lit={0.8} seed={51} glow={glow}/>
  <Door at={[0,0,D/2+0.004]} w={0.5} h={0.36} color="#7f95ab" glow={glow}/>
  <mesh position={[0,0.42,D/2+0.004]}><planeGeometry args={[W,0.03]}/><meshStandardMaterial color="#4f86c6"/></mesh>
</G>;};

// 縦横の格子の窓（ガラス張り）
const gridTex=(cols:number,rows:number,glass:string,frame:string,lit:number,seed:number,mask=false)=>ctex(`gt${cols}_${rows}_${glass}_${frame}_${lit}_${seed}_${mask}`,cols*32,rows*40,g=>{
  g.fillStyle=mask?'#000':frame;g.fillRect(0,0,cols*32,rows*40);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const on=rnd(seed*17+r*11+c*5)<lit;if(mask){if(on){g.fillStyle='#ffd88a';g.fillRect(c*32+3,r*40+3,26,34);}continue;}
    const gr=g.createLinearGradient(c*32,r*40,c*32+32,r*40+40);gr.addColorStop(0,on?'#f7e3a8':glass);gr.addColorStop(1,on?'#efd18a':'#f4f8fb');g.fillStyle=gr;g.globalAlpha=1;g.beginPath();g.roundRect(c*32+5,r*40+6,22,28,7);g.fill(); // 角の丸い窓（2026-12-16）
    if(!on){g.globalAlpha=0.3;g.fillStyle='#ffffff';g.beginPath();g.roundRect(c*32+8,r*40+9,4,20,2);g.fill();g.globalAlpha=1;}}});
// 箱の4面にガラスの格子を貼る（面から4mm）
const GlassSkin:React.FC<{w:number,d:number,h:number,y0?:number,glass:string,frame:string,lit?:number,seed?:number,glow?:number,fl?:number}>=({w,d,h,y0=0,glass,frame,lit=0.4,seed=1,glow=0,fl=0.46})=>{
  const rows=Math.max(1,Math.round(h/fl));return <>{[0,1,2,3].map(k=>{const a=k*Math.PI/2;const side=k%2===0;const L=side?w:d;const off=(side?d:w)/2+0.004;const cols=Math.max(2,Math.round(L/0.3));
    return <mesh key={k} position={[Math.sin(a)*off,y0+h/2,Math.cos(a)*off]} rotation={[0,a,0]}><planeGeometry args={[L-0.04,h-0.04]}/>
      <meshStandardMaterial map={gridTex(cols,rows,glass,frame,lit,seed+k)} roughness={0.25} metalness={0.15} emissiveMap={glow>0?gridTex(cols,rows,glass,frame,lit,seed+k,true):null} emissive={glow>0?'#ffffff':'#000000'} emissiveIntensity={1.2*glow}/></mesh>;})}</>;};

// GlassOffice：ガラス張りのオフィス（青い窓の格子・屋上の冠）。h で高さ
// ビルごとに色の組みを変える（2026-12-16 クリームばかりにしない）：[本体, 窓の枠, 屋上]
// 位置から選ぶパステルの壁（壁を指定しない時）
const PASTEL_BLD=['#cfe0ec','#d9e9d2','#f4d3c6','#e2d8ef','#f6e2b8','#cfe6e2','#f0dbe4'];
const pastelAt=(at:number[])=>PASTEL_BLD[Math.abs(Math.round(at[0]*2.3+at[2]*3.7))%PASTEL_BLD.length];
const TOWER_SETS=[['#9fc4d8','#b4d3e4','#7fa9c0'],['#b9d6b4','#c9e0c4','#8fb889'],['#f0b9a4','#f5cbbb','#d9927a'],['#c7b8e0','#d6cae9','#a594c8'],['#f2cf8f','#f6dca9','#d9aa5f'],['#a8c9c6','#bcd8d5','#7fa8a4']];
export const GlassOffice:React.FC<P&{w?:number,d?:number,h?:number,glass?:string,tone?:number}>=({at=[0,0,0],rotY=0,glow=0,w=1.5,d=1.2,h=3.4,glass='#a9cde4',tone})=>{
  const T=TOWER_SETS[(tone??Math.abs(Math.round(at[0]*3.1+at[2]*1.7)))%TOWER_SETS.length];
  return <G at={at} rotY={rotY}>
  <Shade w={w*1.1} d={d*1.1} at={[0,0,0]} h={h*0.6} o={0.3}/>
  <RBox w={w} h={h} d={d} r={0.07} at={[0,0,0]} color={T[0]} shadow={false}/>
  <GlassSkin w={w} d={d} h={h-0.35} y0={0.3} glass={glass} frame={T[1]} lit={0.12+glow*0.3} seed={61} glow={glow}/>
  <RBox w={w*0.7} h={0.22} d={d*0.7} r={0.08} at={[0,h,0]} color={T[2]} shadow={false} sink/>
  <mesh position={[0,0.15,d/2+0.004]}><planeGeometry args={[w*0.5,0.26]}/><meshStandardMaterial color={glow>0?'#fff2d0':'#a9cbe0'} emissive={glow>0?'#ffe0a0':'#000'} emissiveIntensity={glow}/></mesh>
</G>;};

// SteppedTower：段々に細くなる高層ビル（3段）
export const SteppedTower:React.FC<P&{h?:number,wall?:string}>=({at=[0,0,0],rotY=0,glow=0,h=4.5,wall:wall0})=>{const wall=wall0??pastelAt(at);const S=[{w:1.8,d:1.4,h:h*0.45},{w:1.4,d:1.1,h:h*0.33},{w:1.0,d:0.8,h:h*0.22}];let y=0;
  return <G at={at} rotY={rotY}><Shade w={2.0} d={1.6} at={[0,0,0]} h={h*0.6} o={0.3}/>
    {S.map((t,i)=>{const y0=y;y+=t.h;return <group key={i}><RBox w={t.w} h={t.h} d={t.d} r={0.02} at={[0,y0,0]} color={wall} shadow={false} sink={i>0}/>
      <GlassSkin w={t.w} d={t.d} h={t.h-0.12} y0={y0+0.06} glass="#8fb0c8" frame={wall} lit={0.45} seed={70+i} glow={glow} fl={0.34}/></group>;})}
    <mesh position={[0,h+0.3,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.012,0.02,0.6,6]}/><meshStandardMaterial color="#c9ccd2"/></mesh>
    <Lamp at={[0,h+0.6,0]} color="#ff4a3a" r={0.025} glow={Math.max(glow,0.01)}/>
  </G>;};

// LowOffice：横長の窓の帯が続く低い会社（3階）＋ひさし＋無地の社名板
export const LowOffice:React.FC<P&{wall?:string,accent?:string}>=({at=[0,0,0],rotY=0,glow=0,wall='#eeeae3',accent='#3f7fd0'})=>{const W=2.4,D=1.2,H=1.15;return <G at={at} rotY={rotY}>
  <Shade w={W*1.1} d={D*1.15} at={[0,0,0]} h={H} o={0.3}/>
  <RBox w={W} h={H} d={D} r={0.07} at={[0,0,0]} color={wall} shadow={false}/>
  {[0.42,0.78].map((y,i)=><mesh key={i} position={[0,y,D/2+0.004]}><planeGeometry args={[W-0.16,0.2]}/><meshStandardMaterial map={gridTex(12,1,'#7fa6c8','#dfe6ee',0.5,80+i)} emissiveMap={glow>0?gridTex(12,1,'#7fa6c8','#dfe6ee',0.5,80+i,true):null} emissive={glow>0?'#fff':'#000'} emissiveIntensity={1.2*glow} roughness={0.3}/></mesh>)}
  <mesh position={[0,1.02,D/2+0.004]}><planeGeometry args={[W,0.06]}/><meshStandardMaterial color={accent}/></mesh>
  <RBox w={0.9} h={0.03} d={0.32} r={0.01} at={[-0.5,0.3,D/2+0.16]} color={accent} shadow={false} sink/>
  <Door at={[-0.5,0,D/2+0.004]} w={0.4} h={0.28} glow={glow}/>
  <RBox w={0.6} h={0.2} d={0.06} r={0.01} at={[0.6,0,D/2+0.3]} color="#f7f5f0" shadow={true}/>
</G>;};

// MixedBlock：細長い雑居ビル（れんが色・縦の袖看板の無地の板）
export const MixedBlock:React.FC<P&{h?:number,wall?:string,signs?:string[]}>=({at=[0,0,0],rotY=0,glow=0,h=2.6,wall='#b8644a',signs=['#f2c14e','#e86a6a','#6fb3d2','#7cc47f']})=>{const W=0.95,D=1.0;return <G at={at} rotY={rotY}>
  <Shade w={W*1.15} d={D*1.15} at={[0,0,0]} h={h*0.6} o={0.3}/>
  <RBox w={W} h={h} d={D} r={0.07} at={[0,0,0]} color={wall} shadow={false}/>
  <Facade w={W-0.16} h={h-0.5} at={[0,0.32+(h-0.5)/2,D/2+0.004]} cols={2} rows={Math.round((h-0.5)/0.34)} wall={wall} lit={0.6} seed={91} glow={glow}/>
  <mesh position={[0,0.15,D/2+0.004]}><planeGeometry args={[W-0.1,0.26]}/><meshStandardMaterial color={glow>0?'#fff0c8':'#c9dbe6'} emissive={glow>0?'#ffd890':'#000'} emissiveIntensity={glow}/></mesh>
  {/* 縦の袖看板（無地の色の板） */}
  {signs.map((c,i)=><RBox key={i} w={0.04} h={0.3} d={0.16} r={0.01} at={[W/2+0.02,0.4+i*0.36,D/2-0.12]} color={c} shadow={false} sink/>)}
  {glow>0&&signs.map((c,i)=><mesh key={'g'+i} position={[W/2+0.042,0.55+i*0.36,D/2-0.12]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.14,0.26]}/><meshBasicMaterial color={c} toneMapped={false}/></mesh>)}
</G>;};

// RoundTower：円柱のガラスのタワー
export const RoundTower:React.FC<P&{h?:number}>=({at=[0,0,0],rotY=0,glow=0,h=4.0})=><G at={at} rotY={rotY}>
  <Shade w={1.6} d={1.6} at={[0,0,0]} h={h*0.6} round o={0.3}/>
  <mesh position={[0,h/2,0]}><cylinderGeometry args={[0.62,0.68,h,40]}/><meshStandardMaterial map={gridTex(24,Math.round(h/0.34),'#6fa0c8','#d6e0ea',0.4,101)} emissiveMap={glow>0?gridTex(24,Math.round(h/0.34),'#6fa0c8','#d6e0ea',0.4,101,true):null} emissive={glow>0?'#fff':'#000'} emissiveIntensity={1.2*glow} roughness={0.25} metalness={0.2}/></mesh>
  <mesh position={[0,h+0.06,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.5,0.62,0.12,40]}/><meshStandardMaterial color="#c9d3dd"/></mesh>
  <mesh position={[0,h+0.32,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.01,0.02,0.5,6]}/><meshStandardMaterial color="#c9ccd2"/></mesh>
</G>;

// TwinBridge：2本のビルを空中の渡り廊下でつなぐ
export const TwinBridge:React.FC<P&{h?:number}>=({at=[0,0,0],rotY=0,glow=0,h=3.6})=><G at={at} rotY={rotY}>
  {[-1,1].map(q=><group key={q} position={[q*0.95,0,0]}>
    <Shade w={1.1} d={1.1} at={[0,0,0]} h={h*0.6} o={0.3}/>
    <RBox w={1.0} h={h} d={1.0} r={0.02} at={[0,0,0]} color="#cfd6de" shadow={false}/>
    <GlassSkin w={1.0} d={1.0} h={h-0.3} y0={0.25} glass="#7fa9cf" frame="#cfd6de" lit={0.45} seed={110+q} glow={glow}/></group>)}
  <RBox w={0.9} h={0.22} d={0.5} r={0.02} at={[0,h*0.62,0]} color="#9fb6cc" shadow={false} sink/>
  <mesh position={[0,h*0.62+0.11,0.254]}><planeGeometry args={[0.86,0.12]}/><meshStandardMaterial color={glow>0?'#fff0c8':'#bcd8ea'} emissive={glow>0?'#ffd890':'#000'} emissiveIntensity={glow}/></mesh>
</G>;

// Apartment：マンション（ベランダの手すりの帯と仕切り）
export const Apartment:React.FC<P&{floors?:number,wall?:string}>=({at=[0,0,0],rotY=0,glow=0,floors=6,wall:wall0})=>{const wall=wall0??pastelAt(at);const W=2.2,D=1.0,FH=0.36,H=floors*FH+0.15;return <G at={at} rotY={rotY}>
  <Shade w={W*1.1} d={D*1.2} at={[0,0,0]} h={H*0.6} o={0.3}/>
  <RBox w={W} h={H} d={D} r={0.07} at={[0,0,0]} color={wall} shadow={false}/>
  <Facade w={W-0.1} h={H-0.2} at={[0,0.1+(H-0.2)/2,D/2+0.004]} cols={5} rows={floors} wall={wall} lit={0.55} seed={121} glow={glow}/>
  {Array.from({length:floors-1},(_,i)=><RBox key={i} w={W-0.06} h={0.1} d={0.16} r={0.01} at={[0,0.1+(i+1)*FH-0.02,D/2+0.08]} color="#f7f5f0" shadow={false} sink/>)}
  {Array.from({length:floors-1},(_,i)=>[-0.44,0,0.44].map(x=><RBox key={i+'_'+x} w={0.02} h={0.1} d={0.16} r={0.004} at={[x,0.1+(i+1)*FH-0.02,D/2+0.08]} color="#d8d2c6" shadow={false} sink/>))}
</G>;};

export const CIVIC_KINDS=['Library','CityHall','Station','FireStation','PoliceBox','PostOffice','Shrine','Temple','Church','Hotel','ConveniStore','Supermarket','Museum','Gym','GlassOffice','SteppedTower','LowOffice','MixedBlock','RoundTower','TwinBridge','Apartment'];
