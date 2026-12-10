// ep21 本編の2章〜結びの3Dの場面（舞台表 /ep21/05_舞台表_全編.md）。
// 章ごとに時間帯と色の組みを変える（白い背景・茶色の机は使わない）。時間は useCurrentFrame だけ。影は Shade。
import React,{useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {FPS,LN,sec,ez,mix,shotAt,Shot,NetBall} from './Ep21Proto';
import {TOWN,Person,Car,Truck,Bus,Hospital,Mountain,Pine,Bush,StreetLamp,Bench,Road,Cloud} from '../TownKit';
import {Sitter} from '../LifeKit';
import {Telescope} from '../StoryKit';
import {RBox,Shade,Magnifier} from '../SoftKit';
import {TimeStage,GlassPlate,PlateField,PlateFan,Observatory,PlateCrate,LampGlow} from '../SkyKit';
import {TownDiorama} from '../TownSetKit';
import {Sakura,Ginkgo,Maple,BareTree,Palm,Cypress,StreetTree,Birch,Willow} from '../NatureKit';
import {Library,CityHall,ConveniStore,PostOffice,GlassOffice,LowOffice,Apartment,MixedBlock} from '../CivicKit';
import {Volcano,TempleBank} from '../IdeaKit';
import {MarketStall} from '../MarketKit';
import {Envelope,RoomShell} from '../RoomKit';

const L=(n:number)=>LN[n-1].start;
const useScene=(base:number)=>{const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS;return {f,s,F};};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ======================= 2章：雪の丘の天文台（15〜21行） =======================
// 色の組み：空＝冬の夕焼けの桃と藍→夜／地面＝淡い青の雪／主役＝2枚の写真板と比べる機械／差し色＝金の年号
// 比べる機械（ブリンク）：台の上に2枚の写真板。交互に灯り、1点だけ跳ねる
const Blink:React.FC<{at:number[],rotY?:number,f:number,on:boolean}>=({at,rotY=0,f,on})=>{const ph=on?Math.floor(f/9)%2:0;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={0.9} h={0.72} d={0.55} r={0.03} at={[0,0,0]} color="#46607e"/>
    <RBox w={0.8} h={0.08} d={0.45} r={0.02} at={[0,0.72,0]} color="#8ea3bd" shadow={false} sink/>
    {[-0.2,0.2].map((x,i)=><group key={i}><GlassPlate at={[x,0.82,0]} w={0.32} seed={7} hot={on&&ph===i?1:0}/>
      <mesh position={[x,0.84,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true,float:true}}><planeGeometry args={[0.3,0.3]}/><meshBasicMaterial color="#ffe6a8" transparent opacity={on&&ph===i?0.22:0} depthWrite={false}/></mesh></group>)}
    {/* のぞき口 */}
    <mesh position={[0,0.9,-0.12]} rotation={[0.5,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.05,0.07,0.36,16]}/><meshStandardMaterial color="#2b3a4f" metalness={0.4} roughness={0.4}/></mesh>
  </group>;};
// 雪の丘のこんもりした起伏（地面から少し盛り上げる。地面とは交わるが平らな面は重ねない）
const SnowMound:React.FC<{at:number[],r:number,h:number}>=({at,r,h})=><mesh position={at as any} scale={[r,h,r]} userData={{lintSkip:true}}><sphereGeometry args={[1,32,16,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#dbe5f2" roughness={0.95}/></mesh>;

export const SnowHill:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const night=ez(f,F(L(21)-0.4),F(L(21)+1.0));
  const shots:Shot[]=[
    {t:L(15)-0.9,cam:[-6.5,2.6,8.5],cam2:[-5.6,2.3,7.4],look:[0,1.0,-2],side:1},             // 遠景：雪の丘と木の天文台（右にクイズ）
    {t:L(15)+5.0,cam:[2.6,1.1,3.4],cam2:[2.2,1.05,3.0],look:[-0.4,0.9,-1.0],side:1},          // 中景：天文台の前の3つの札
    {t:L(16),cam:[2.8,1.5,2.0],cam2:[2.45,1.4,1.75],look:[0.6,0.8,0.0],side:1},               // 中景：青年と比べる機械
    {t:L(17),cam:[1.55,1.35,0.85],cam2:[1.35,1.28,0.7],look:[0.6,0.82,0.05]},                 // 寄り：交互に灯る2枚
    {t:L(17)+4.0,cam:[0.2,1.05,1.3],cam2:[0.35,1.0,1.15],look:[0.75,0.85,0.0],side:1},        // 中景：のぞきこむ青年の横顔
    {t:L(18),cam:[-3.0,1.6,4.4],cam2:[-2.6,1.5,3.9],look:[0,1.0,-1.5],side:1},               // 中景：正解（右に年表）
    {t:L(19),cam:[3.8,1.3,0.6],cam2:[4.0,1.5,0.2],look:[7,3.8,-18],side:1},                // 遠景：奥の山の上の天文台（1954）
    {t:L(20),cam:[4.8,2.4,5.2],cam2:[4.2,2.2,4.6],look:[-0.5,1.0,-2.5],side:1},              // 中景：丘全体（右に見出し）
    {t:L(21),cam:[0.8,0.6,5.6],cam2:[0.6,0.7,5.0],look:[0.2,3.2,-4],side:1},                 // 遠景：夜の丘に3つの星が灯る
  ];
  const {cam,look}=shotAt(shots,s);
  const TREES=useMemo(()=>Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2+0.2;const d=4.2+rnd(i)*2.4;return [Math.cos(a)*d,0,Math.sin(a)*d-1.5,i];}).filter(q=>!(q[2]>0.5&&Math.abs(q[0])<2.8)),[]);
  const stars=[[-1.6,3.4,-4.5,'#9fd0ff'],[0.4,3.9,-5.0,'#ffb04a'],[2.2,3.2,-4.4,'#9fe0a8']];
  const blinkOn=s>L(16)+1.0&&s<L(18);
  return <TimeStage time={night>0.5?'night':'evening'} cam={cam} look={look} fov={40} tag="雪の丘" ground="#cbd7e8" lights={[[0.4,1.4,0.5,1,3.2,4],[0,1.6,-1.2,1,2.4,3.5]]}>
    {[[-3,0,-5,3.2,1.2],[4,0,-6,3.6,1.0],[-6,0,1,2.6,0.7],[6,0,2,2.8,0.6]].map((m,i)=><SnowMound key={i} at={[m[0],-0.02,m[2]]} r={m[3]} h={m[4]}/>)}
    {/* 木の天文台（板張りの円柱は Observatory の色を変えず、手前に木の小屋を足す） */}
    <Observatory at={[0,0,-2.2]} r={1.05} h={0.95} slit={0.6} glow={0.6+0.4*night}/>
    <RBox w={1.2} h={0.8} d={0.9} r={0.03} at={[-1.9,0,-1.4]} color="#6d4f3e"/>
    <mesh position={[-1.9,0.95,-1.4]} rotation={[0,Math.PI/4,0]} userData={{allowSink:true}}><coneGeometry args={[0.95,0.4,4]}/><meshStandardMaterial color="#e6edf6" roughness={0.9}/></mesh>
    <mesh position={[-1.9+0.25,0.42,-1.4+0.454]}><planeGeometry args={[0.24,0.22]}/><meshStandardMaterial color="#ffd79a" emissive="#ffb060" emissiveIntensity={0.9}/></mesh>
    {/* 3つの札（A・B・C）。正解のBは18行で金色に */}
    {[-0.9,0,0.9].map((x,i)=>{const hit=i===1&&s>L(18)+0.3;return <group key={i} position={[x,0,1.0]}>
      <mesh position={[0,0.3,0]}><cylinderGeometry args={[0.025,0.03,0.6,10]}/><meshStandardMaterial color="#5a4636"/></mesh>
      <RBox w={0.5} h={0.34} d={0.05} r={0.02} at={[0,0.55,0]} color={hit?'#f2c14e':['#e86a6a','#5fa8d3','#7cc47f'][i]} shadow={false} sink/>
      {hit&&<LampGlow at={[0,0,0.1]} h={0.72} r={0.6} color="#ffd27a" o={0.5}/>}</group>;})}
    <Blink at={[0.6,0,0]} rotY={-0.5} f={f} on={blinkOn}/>
    <Person at={[1.05,0,0.75]} rotY={Math.atan2(-0.45,-0.75)} s={1.15} cloth="#7b5a44" pants="#3a3a46" hair="#2a201a" face={blinkOn?'open':'flat'} hairStyle="short"/>
    <LampGlow at={[0.4,0,0.5]} h={1.4} r={1.1} o={0.4}/>
    {TREES.map((q,i)=>i%3===0?<Pine key={i} at={[q[0],0,q[2]]} s={0.9}/>:<BareTree key={i} at={[q[0],0,q[2]]} s={1.2} seed={i} snow/>)}
    {/* 1954年：奥の山の上の白い天文台 */}
    <Mountain at={[7,0,-18]} h={5.5} r={4.6} snow color="#7d8fa8"/>
    <Mountain at={[-9,0,-24]} h={6.5} r={5.2} snow color="#6f819c"/>
    <Observatory at={[7,5.0,-18]} r={0.6} h={0.5} slit={0.3} glow={0.8}/>
    {/* 21行：夜の丘に3つの星が順に灯る */}
    {stars.map((q,i)=>{const k=ez(f,F(L(21)+1.0+i*1.6),F(L(21)+1.8+i*1.6));return k>0&&<group key={i} userData={{float:true,lintSkip:true}}>
      <mesh position={[q[0] as number,q[1] as number,q[2] as number]} scale={0.12+0.06*k} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,24,16]}/><meshBasicMaterial color={q[3] as string} toneMapped={false}/></mesh>
      <LampGlow at={[q[0] as number,(q[1] as number)-1.2,q[2] as number]} h={1.2} r={0.01} color={q[3] as string} o={0.0}/></group>;})}
  </TimeStage>;};

// ======================= 3章前半：チリの山頂（22〜25行） =======================
// 色の組み：空＝薄暮の紫と橙／地面＝赤茶の岩肌／主役＝白い大きな天文台／差し色＝トラックの黄
export const ChileTop:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const shots:Shot[]=[
    {t:L(22)-0.9,cam:[-9,5.5,12],cam2:[-7.5,4.6,10],look:[0,1.5,-2]},                      // 遠景：山の上の天文台へ飛ぶ
    {t:L(23),cam:[6.5,2.2,6.0],cam2:[5.6,2.0,5.0],look:[0,1.0,-1],side:1},                   // 中景：天文台と下りるトラック（右に20TB）
    {t:L(23)+4.2,cam:[3.4,0.7,5.8],cam2:[2.4,0.65,5.4],look:[-2,0.5,3.5]},                   // 中景：トラックの列を追う
    {t:L(24),cam:[-3.5,6.5,9.5],cam2:[-3.0,7.0,10.5],look:[0,0,1],side:1},                   // 遠景：列の全体（右に6万台）
    {t:L(25),cam:[-5.3,1.0,9.6],cam2:[-5.1,0.95,9.2],look:[-6.3,0.7,7.6],side:1},            // 寄り：列の先の1人と虫めがね
  ];
  const {cam,look}=shotAt(shots,s);
  // 道：天文台(0,0,-1)から手前左へ下りる道。トラックは同じ速さで同じ向き（前は+x、道の向きにそろえる）
  const A=[0.5,0,0.8],B=[-7.5,0,8.0];const dir=Math.atan2(-(B[2]-A[2]),B[0]-A[0]);const len=Math.hypot(B[0]-A[0],B[2]-A[2]);
  return <TimeStage time="evening" cam={cam} look={look} fov={40} tag="チリの山頂" ground="#8a5d4c" lights={[[-6.3,1.5,7.6,1,2.6,3.5]]}>
    {[[-14,0,-20,9,6],[12,0,-24,11,7],[-26,0,-6,8,5],[24,0,-4,8,5.5]].map((m,i)=><Mountain key={i} at={[m[0],0,m[2]]} h={m[4]} r={m[3]} snow={i%2===0} color="#7a5a5a"/>)}
    <Observatory at={[0,0,-1.5]} r={1.7} h={1.4} slit={0.9} glow={0.6}/>
    <Observatory at={[4.2,0,-3.2]} r={0.8} h={0.7} slit={0.2} glow={0.5}/>
    <RBox w={2.4} h={0.9} d={1.2} r={0.03} at={[-3.2,0,-2.6]} color="#e8e4ef"/>
    <Road len={len+1.5} w={1.0} at={[(A[0]+B[0])/2,0,(A[2]+B[2])/2]} rotY={dir} walk={0}/>
    {[0,1,2,3,4].map(i=>{const u=((s-base)*0.05+i*0.2)%1;const p=mix(A,B,u);return <Truck key={i} at={[p[0],0,p[2]]} rotY={dir} color={i%2?'#f2c14e':'#e8a33a'} box="#eef2f6" dist={(s-base)*1.2}/>;})}
    {/* 列の先の1人：台の上の写真板を虫めがねで1枚ずつ */}
    <RBox w={0.9} h={0.7} d={0.55} r={0.03} at={[-6.3,0,7.6]} color="#4f6b8a"/>
    {[-0.25,0.05,0.32].map((x,i)=><GlassPlate key={i} at={[-6.3+x,0.71,7.6]} w={0.24} seed={20+i}/>)}
    <Magnifier at={[-6.25+0.1*Math.sin(s*0.8),0.72,7.6]} s={0.45}/>
    <Person at={[-6.3,0,8.15]} rotY={Math.PI} s={1.15} cloth="#2f7f8a" pants="#2b3242" hair={TOWN.HAIR[2]} face="flat" glasses/>
    <LampGlow at={[-6.3,0,7.6]} h={1.5} r={1.2} o={0.45}/>
    {[[-1.4,0,5.0],[1.6,0,3.0],[-4.5,0,2.4],[3.8,0,1.2]].map((q,i)=><mesh key={i} position={q as any} scale={[0.6+0.2*i%1,0.35,0.5]} userData={{lintSkip:true}}><dodecahedronGeometry args={[1,0]}/><meshStandardMaterial color="#7a4e40" roughness={0.95} flatShading/></mesh>)}
  </TimeStage>;};

// ======================= 3章後半：写真板の地下書庫（26〜30行） =======================
// 色の組み：棚＝藍緑／床＝青灰／主役＝乾板の箱／差し色＝光の玉の金。天井の吊り灯りの暖色
const Rack:React.FC<{at:number[],rotY?:number,seed:number,open?:number}>=({at,rotY=0,seed,open=0})=>{const W=2.4,H=2.0,D=0.5;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.02} d={D*1.3} at={[0,0,0]} h={H*0.5} o={0.32}/>
    {[-W/2,W/2].map(x=><RBox key={x} w={0.06} h={H} d={D} r={0.01} at={[x,0,0]} color="#2f5f66" shadow={false}/>)}
    {[0.08,0.56,1.04,1.52,1.96].map((y,j)=><RBox key={j} w={W} h={0.04} d={D} r={0.01} at={[0,y,0]} color="#3d7880" shadow={false} sink/>)}
    {[0.12,0.6,1.08,1.56].map((y,j)=>Array.from({length:7},(_,i)=>{const lit=open>0&&(i+j+seed)%4===0;const c=['#c9b48a','#9db3c4','#b9a6c6','#a9c4a6'][(i+j+seed)%4];
      return <group key={j+'_'+i}><RBox w={0.28} h={0.34} d={0.38} r={0.015} at={[-W/2+0.22+i*0.33,y,0]} color={c} shadow={false} sink/>
        {lit&&<mesh position={[-W/2+0.22+i*0.33,y+0.34+0.08+0.25*open,0]} scale={0.04+0.03*open} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,16,12]}/><meshBasicMaterial color="#ffd27a" toneMapped={false}/></mesh>}</group>;}))}
  </group>;};
export const Archive:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const openK=ez(f,F(L(30)+0.5),F(L(30)+4.0));
  const shots:Shot[]=[
    {t:L(26)-0.3,cam:[0,1.3,7.5],cam2:[0,1.25,4.5],look:[0,1.1,-8]},                        // 中景：奥まで続く棚の通路を進む
    {t:L(26)+4.6,cam:[-1.0,0.9,1.2],cam2:[-0.9,0.92,0.8],look:[0.9,0.9,-0.6],side:1},        // 寄り：箱の並ぶ棚（右に50万枚）
    {t:L(27),cam:[3.6,2.6,5.0],cam2:[3.2,2.5,4.4],look:[0,0.9,-2],side:1},                   // 中景：通路を上から（ポール・ハーツの札）
    {t:L(28),cam:[0.4,0.6,3.6],cam2:[0.2,0.65,3.0],look:[0,2.6,-6],side:1},                  // 中景：見上げる（右に空の図）
    {t:L(29),cam:[-0.3,1.6,6.0],cam2:[-0.3,1.6,4.2],look:[0,1.4,-6]},                        // 中景：アカツキが通路を滑る
    {t:L(30),cam:[0.7,1.5,3.4],cam2:[0.55,1.55,2.7],look:[-1.3,1.0,0.6],side:1},              // 中景：箱が開き光る玉がこぼれる
    {t:L(30)+5.5,cam:[0,3.4,7.8],cam2:[0,3.8,9.0],look:[0,1.0,-6]},                         // 遠景：書庫いっぱいの光
  ];
  const {cam,look}=shotAt(shots,s);
  const ai=mix([0,1.4,4.0],[0,1.4,-7],ez(f,F(L(29)),F(L(30)+2.0)));
  const rows=[-10,-7,-4,-1,2];
  return <TimeStage time="night" sky={false} cam={cam} look={look} fov={42} tag="地下の書庫" ground="#4d6a86" lights={rows.map(z=>[0,2.4,z+0.5,1,5.2,6.5])}>
    <ambientLight intensity={0.55} color="#cfe0ff"/>
    {rows.map((z,j)=>[-1.45,1.45].map((x,i)=><Rack key={j+'_'+i} at={[x,0,z]} rotY={x<0?Math.PI/2:-Math.PI/2} seed={j*2+i} open={openK}/>))}
    {/* 吊り灯り */}
    {rows.map(z=><group key={z}><mesh position={[0,2.55,z+0.5]} userData={{float:true,lintSkip:true}}><coneGeometry args={[0.18,0.14,20,1,true]}/><meshStandardMaterial color="#2a3d4a" side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,2.47,z+0.5]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.05,12,8]}/><meshBasicMaterial color="#ffe0a8" toneMapped={false}/></mesh>
      <LampGlow at={[0,0,z+0.5]} h={2.45} r={1.4} o={0.38}/></group>)}
    {/* 奥の壁 */}
    <mesh position={[0,1.6,-13]} userData={{lintSkip:true}}><planeGeometry args={[8,3.2]}/><meshStandardMaterial color="#3d6a80"/></mesh>
    {s>L(29)-0.4&&<NetBall f={f} p={ai} s={0.26}/>}
  </TimeStage>;};

// ======================= 4章：朝の町の健診（31〜39行） =======================
// 色の組み：空＝朝焼けの水色と桃／地面＝イチョウの黄と歩道の灰青／主役＝健診のテント／差し色＝心臓の赤
const EyeCam:React.FC<{at:number[],rotY?:number}>=({at,rotY=0})=><group position={at as any} rotation={[0,rotY,0]}>
  <RBox w={0.7} h={0.72} d={0.5} r={0.02} at={[0,0,0]} color="#e4eef2"/>
  <RBox w={0.34} h={0.3} d={0.3} r={0.03} at={[0,0.72,-0.04]} color="#3f7fd0" shadow={false} sink/>
  <mesh position={[0,0.88,0.13]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.08,0.12,20]}/><meshStandardMaterial color="#1f2a3a" metalness={0.4} roughness={0.3}/></mesh>
  {/* あご台 */}
  {[-0.13,0.13].map(x=><mesh key={x} position={[x,0.86,0.2]} userData={{allowSink:true}}><cylinderGeometry args={[0.012,0.012,0.28,8]}/><meshStandardMaterial color="#c9ccd2"/></mesh>)}
  <RBox w={0.3} h={0.03} d={0.06} r={0.01} at={[0,0.86,0.2]} color="#f7f5f0" shadow={false} sink/>
</group>;
export const HealthTown:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const shots:Shot[]=[
    {t:L(31)-0.9,cam:[-7,4.5,9],cam2:[-6,3.8,7.8],look:[0,0.8,-1]},                         // 遠景：朝の町の通り
    {t:L(31)+2.6,cam:[4.2,1.1,4.0],cam2:[3.6,1.0,3.5],look:[0.4,0.8,0]},                     // 中景：健診のテントと列
    {t:L(32),cam:[1.2,1.05,1.6],cam2:[1.0,1.0,1.35],look:[0.1,0.9,0.15]},                    // 寄り：目のカメラにあごを乗せる男性
    {t:L(33),cam:[1.9,1.3,2.0],cam2:[1.7,1.25,1.8],look:[0.1,0.85,0.1],side:1},              // 中景（右に71%）
    {t:L(34),cam:[-1.6,1.0,3.0],cam2:[-1.4,1.0,2.7],look:[-2.0,0.7,1.1],side:1},             // 中景：並ぶ2人（右に70%）
    {t:L(35),cam:[2.4,1.6,3.4],cam2:[2.1,1.5,3.1],look:[0,0.8,0],side:1},                    // 中景（右に目→心臓）
    {t:L(36),cam:[-5.0,1.8,3.0],cam2:[-4.5,1.7,2.6],look:[-6.5,0.8,-1.5],side:1},            // 中景：病院の裏に積まれたカルテの箱
    {t:L(37),cam:[5.5,2.6,7.0],cam2:[5.0,2.4,6.4],look:[0,1.0,-2],side:1},                   // 遠景：町（名前札）
    {t:L(38),cam:[3.6,0.9,3.2],cam2:[3.3,0.88,2.9],look:[2.4,0.6,1.8]},                      // 寄り：封筒を開ける母と子
    {t:L(39),cam:[4.6,1.4,4.6],cam2:[4.2,1.35,4.0],look:[2.4,0.8,1.2],side:1},               // 中景：受付前（右に通知）
  ];
  const {cam,look}=shotAt(shots,s);
  const envOpen=ez(f,F(L(38)+0.6),F(L(38)+2.2));
  const ai=mix([5,2.2,-1],[2.45,0.75,1.7],ez(f,F(L(38)+2.0),F(L(38)+4.5)));
  // 列：テントに向かって並ぶ人（向きは -x、テントの方）
  const Q=[[1.1,0.4],[1.6,0.45],[2.1,0.5],[2.6,0.42],[3.1,0.48]];
  return <TimeStage time="morning" cam={cam} look={look} fov={40} tag="朝の町の健診" ground="#86a874" lights={[]}>
    {/* 歩道の帯と車道 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,1.5]} userData={{lintSkip:true}}><planeGeometry args={[30,4.2]}/><meshStandardMaterial color="#a9b4c8" roughness={0.95}/></mesh>
    <Road len={30} w={1.6} at={[0,0,4.6]} rotY={0} walk={0}/>
    {[0,1].map(i=>{const x=-14+(((s-base)*1.6+i*13)%28);return <Car key={i} at={[x,0,4.25]} rotY={0} color={TOWN.CAR[i+2]}/>;})}
    <Bus at={[10-(((s-base)*1.6)%24),0,4.95]} rotY={Math.PI} color="#5fb38a"/>
    {/* 健診のテントと目のカメラ */}
    {[[-0.85,-0.45],[0.85,-0.45],[-0.85,1.15],[0.85,1.15]].map((q,i)=><mesh key={i} position={[q[0],0.85,q[1]]}><cylinderGeometry args={[0.03,0.03,1.7,10]}/><meshStandardMaterial color="#eef2f4"/></mesh>)}
    <RBox w={1.9} h={0.06} d={1.8} r={0.02} at={[0,1.7,0.35]} color="#5fb38a" shadow={false} sink/>
    <RBox w={1.95} h={0.14} d={0.04} r={0.01} at={[0,1.58,1.25]} color="#f4f1ea" shadow={false} sink/>
    <EyeCam at={[0,0,0.05]} rotY={0}/>
    <Sitter at={[0,0.45,0.62]} rotY={Math.PI} s={1.15} cloth="#4a6fa5" pants="#2b3242" hair={TOWN.HAIR[1]} face="flat"/>
    <RBox w={0.3} h={0.45} d={0.3} r={0.02} at={[0,0,0.65]} color="#3f7fd0"/>
    {Q.map((q,i)=><Person key={i} at={[q[0],0,q[1]+0.3]} rotY={-Math.PI/2} s={1.1} cloth={TOWN.CLOTH[(i*3+2)%8]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[i%3]} face={i%2?'smile':'flat'} old={i===3} bag={i===1}/>)}
    {/* 34行：並ぶ2人の片方の足もとに赤い輪 */}
    <Person at={[-2.4,0,1.2]} rotY={0.3} s={1.1} cloth="#e0604f" hair={TOWN.HAIR[0]} face="smile"/>
    <Person at={[-1.6,0,1.1]} rotY={-0.3} s={1.1} cloth="#6fbf8a" hair={TOWN.HAIR[3]} face="smile" old/>
    {s>L(34)+1.2&&s<L(36)&&<mesh rotation={[-Math.PI/2,0,0]} position={[-1.6,0.006,1.1]} userData={{lintSkip:true}}><ringGeometry args={[0.28,0.34,40]}/><meshBasicMaterial color="#e0463a"/></mesh>}
    {/* 町の建物（新しい施設と会社） */}
    <Hospital at={[-6.5,0,-2.5]}/>
    <CityHall at={[-1.5,0,-3.2]}/>
    <ConveniStore at={[3.0,0,-2.4]}/>
    <PostOffice at={[6.2,0,-2.4]}/>
    <GlassOffice at={[9.5,0,-3.5]} h={3.4}/>
    <LowOffice at={[-10.5,0,-2.6]}/>
    <Apartment at={[0,0,-8]} floors={7}/>
    <MixedBlock at={[4.6,0,-7.5]} h={2.8}/>
    {/* 36行：病院の裏のカルテの箱の山（3%だけ光る） */}
    {Array.from({length:18},(_,i)=>{const c=i%6,r=Math.floor(i/6);const lit=i===7&&s>L(36)+2;return <group key={i}><RBox w={0.4} h={0.3} d={0.32} r={0.015} at={[-7.6+c*0.42,r*0.3,-0.4]} color={lit?'#ffd27a':'#9fb6c8'} shadow={r===0} sink={r>0}/></group>;})}
    {/* イチョウと街路樹の並木 */}
    {[-11,-8.5,-4,4.5,7.5,11].map((x,i)=>i%2?<Ginkgo key={i} at={[x,0,2.9]} s={0.9} seed={i}/>:<StreetTree key={i} at={[x,0,2.9]} s={1.0} color="#e0b03a"/>)}
    {/* 38〜39行：ベンチで封筒を開ける母と子 */}
    <Bench at={[2.4,0,1.85]} rotY={Math.PI}/>
    <Sitter at={[2.2,0.255,1.9]} rotY={Math.PI} s={1.1} cloth="#d9604f" hair={TOWN.HAIR[2]} face="open" hairStyle="bob" skirt="#3f4a6a"/>
    <Sitter at={[2.7,0.255,1.9]} rotY={Math.PI} s={0.8} cloth="#f2c14e" hair={TOWN.HAIR[0]} face="smile" kid/>
    <Envelope at={[2.45,0.272,1.85]} rotY={0} open={envOpen}/>
    {s>L(38)+1.5&&<NetBall f={f} p={ai} s={0.16}/>}
  </TimeStage>;};

// ======================= 5章：イタリアの遺跡（40〜46行） =======================
// 色の組み：空＝濃い青空／地面＝黄土の石畳／主役＝炭の巻物／差し色＝CTの青い輪
const Column:React.FC<{at:number[],h:number,broken?:boolean}>=({at,h,broken})=><group position={at as any}>
  <Shade w={0.5} d={0.5} at={[0,0,0]} h={h} round o={0.3}/>
  <RBox w={0.44} h={0.1} d={0.44} r={0.01} at={[0,0,0]} color="#e6d6b8" shadow={false}/>
  <mesh position={[0,0.1+h/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.15,0.17,h,18]}/><meshStandardMaterial color="#efe2c8" roughness={0.85}/></mesh>
  {!broken&&<RBox w={0.42} h={0.1} d={0.42} r={0.01} at={[0,0.1+h,0]} color="#e6d6b8" shadow={false} sink/>}
</group>;
const Scroll:React.FC<{at:number[],rotY?:number,l?:number,crumble?:number}>=({at,rotY=0,l=0.5,crumble=0})=><group position={at as any} rotation={[0,rotY,0]}>
  <mesh rotation={[0,0,Math.PI/2]} position={[0,0.07,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.075,l*(1-0.15*crumble),14]}/><meshStandardMaterial color="#2d2522" roughness={1}/></mesh>
  {crumble>0&&[0,1,2].map(i=><mesh key={i} position={[l/2-0.02+i*0.05,0.012+0.01*i*crumble,0.03*i-0.03]} userData={{float:true,lintSkip:true}}><dodecahedronGeometry args={[0.018,0]}/><meshStandardMaterial color="#2d2522"/></mesh>)}
</group>;
export const Ruins:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const shots:Shot[]=[
    {t:L(40)-0.9,cam:[-8,3.6,9],cam2:[-6.8,3.0,7.6],look:[0,1.4,-6]},                        // 遠景：遺跡と奥の山
    {t:L(41),cam:[4.0,2.2,5.5],cam2:[3.4,2.0,4.8],look:[0,1.6,-12]},                         // 中景：山の煙
    {t:L(41)+4.0,cam:[0.9,1.05,1.3],cam2:[0.75,1.0,1.1],look:[0,0.8,0]},                     // 寄り：炭の巻物が崩れる
    {t:L(42),cam:[1.4,1.2,1.4],cam2:[1.2,1.15,1.2],look:[0,0.85,0],side:1},                  // 中景：CTの輪（右に「紫」）
    {t:L(43),cam:[-1.6,1.4,2.4],cam2:[-1.4,1.35,2.1],look:[0,0.8,0],side:1},                 // 中景（右に3人）
    {t:L(44),cam:[-3.2,1.2,0.4],cam2:[-3.0,1.15,-0.2],look:[-3.2,0.8,-2.4]},                 // 中景：巻物の棚
    {t:L(45),cam:[3.0,2.0,4.0],cam2:[2.6,1.9,3.6],look:[0,1.2,-2],side:1},                   // 中景（右に線文字A）
    {t:L(46),cam:[0,5.5,9.0],cam2:[0,6.4,10.5],look:[0,0.8,-4],side:1},                      // 遠景（右に世界の地図）
  ];
  const {cam,look}=shotAt(shots,s);
  const crumble=ez(f,F(L(41)+5.0),F(L(41)+7.0));
  const ct=ez(f,F(L(42)+0.3),F(L(42)+4.5));
  return <TimeStage time="day" cam={cam} look={look} fov={40} tag="イタリアの遺跡" ground="#d8b27a" lights={[]}>
    <Volcano at={[2,0,-26]} s={6} erupt={0.12} t={f/30}/>
    {/* 列柱の通り */}
    {[-4,-2.6,-1.2,0.2,1.6,3.0,4.4].map((x,i)=><group key={i}><Column at={[x,0,-3.2]} h={i===2?0.9:i===5?1.3:2.0} broken={i===2||i===5}/><Column at={[x,0,-6.0]} h={i===4?1.0:2.0} broken={i===4}/></group>)}
    <TempleBank at={[0,0,-10]} w={3.2} cols={6}/>
    {[[-6.5,0,-2],[6.4,0,-1.5],[-7.5,0,-7],[7.2,0,-8]].map((q,i)=>i%2?<Cypress key={i} at={q} s={1.3}/>:<Palm key={i} at={q} s={1.2} sway={Math.sin(f*0.04+i)}/>)}
    {/* 展示台の炭の巻物とCTの輪 */}
    <RBox w={0.8} h={0.72} d={0.5} r={0.02} at={[0,0,0]} color="#2f5b7a"/>
    <Scroll at={[0,0.72,0]} l={0.5} crumble={crumble}/>
    {ct>0&&ct<1&&<group position={[-0.35+0.7*ct,0.8,0]} rotation={[0,0,Math.PI/2]} userData={{float:true,lintSkip:true}}><mesh userData={{float:true,lintSkip:true}}><torusGeometry args={[0.2,0.025,10,40]}/><meshStandardMaterial color="#6fc3ff" emissive="#3aa0ff" emissiveIntensity={0.9}/></mesh></group>}
    <Person at={[0.9,0,0.4]} rotY={-Math.PI/2+0.3} s={1.15} cloth="#f4f1ea" pants="#3a4a6a" hair={TOWN.HAIR[1]} face="open" glasses/>
    {/* 44行：巻物の棚（石の壁ぎわ） */}
    <group position={[-3.2,0,-2.4]}>
      {[0,0.4,0.8,1.2].map((y,j)=><RBox key={j} w={1.6} h={0.04} d={0.4} r={0.01} at={[0,y,0]} color="#d7ccb6" shadow={j===0} sink={j>0}/>)}
      {[-0.82,0.82].map(x=><RBox key={x} w={0.05} h={1.3} d={0.4} r={0.01} at={[x,0,0]} color="#c9bda4" shadow={false} sink/>)}
      {[0,0.4,0.8].map((y,j)=>Array.from({length:7},(_,i)=><mesh key={j+'_'+i} position={[-0.66+i*0.22,y+0.04+0.07,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.07,0.34,12]}/><meshStandardMaterial color={(i+j)%3?'#2d2522':'#3a302a'} roughness={1}/></mesh>))}
    </group>
    {[0,1,2].map(i=>{const x=-3+((s-base)*0.35+i*2.2)%7;return <Person key={i} at={[x,0,-4.6]} rotY={Math.PI/2} s={1.05} walk={f*0.2+i} cloth={TOWN.CLOTH[(i*2+1)%8]} hair={TOWN.HAIR[i%4]} face="smile"/>;})}
  </TimeStage>;};

// ======================= 6章：天文台の受付前の中庭（47〜51行） =======================
// 色の組み：空＝夕焼けの橙／地面＝石の灰青／主役＝箱の山／差し色＝判子の赤
export const Queue:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const shots:Shot[]=[
    {t:L(47)-0.9,cam:[-5.5,3.0,6.5],cam2:[-4.6,2.6,5.6],look:[0.5,0.8,-0.5],side:1},          // 遠景：改札口と箱の山
    {t:L(48),cam:[-0.7,1.25,1.9],cam2:[-0.55,1.2,1.7],look:[0.15,0.85,0.1]},                     // 寄り：箱を開けて判子
    {t:L(48)+4.6,cam:[2.6,1.5,2.8],cam2:[2.3,1.45,2.5],look:[0.2,0.8,0],side:1},              // 中景（右に MITは任せなかった）
    {t:L(49),cam:[3.5,2.6,-1.5],cam2:[5.5,3.0,-2.0],look:[8,0.6,1.2]},                        // 中景：画面の外まで伸びる行列
    {t:L(50),cam:[-2.3,1.15,2.5],cam2:[-2.1,1.1,2.3],look:[-0.8,0.5,0.9],side:1},              // 中景：判子の箱は小さく積まれる
    {t:L(51),cam:[10.9,0.95,2.3],cam2:[10.7,0.9,2.1],look:[9.8,0.3,0.85]},                    // 寄り：行列の端の家族の写真の箱
  ];
  const {cam,look}=shotAt(shots,s);
  const stamped=Math.min(4,Math.floor(Math.max(0,s-L(48)-0.8)/1.6));
  // 行列：改札（x=1）に向かって -x を向いて並ぶ。少しずつ進む
  const N=16;const shift=((s-base)*0.12)%0.55;
  return <TimeStage time="evening" cam={cam} look={look} fov={40} tag="受付前の行列" ground="#7d8796" lights={[[0.2,1.5,0.2,1,3,4]]}>
    <Observatory at={[-1.5,0,-4.2]} r={1.4} h={1.2} slit={0.4} glow={0.7}/>
    {/* 改札口 */}
    {[-0.4,0.4].map(z=><RBox key={z} w={0.5} h={0.9} d={0.18} r={0.03} at={[1.0,0,z+0.6]} color="#3f5f8a"/>)}
    {/* 受付の台と研究者 */}
    <RBox w={1.0} h={0.72} d={0.55} r={0.03} at={[0.1,0,0.1]} color="#2f6f78"/>
    <Person at={[-0.45,0,0.1]} rotY={Math.PI/2} s={1.15} cloth="#f4f1ea" pants="#2b3242" hair={TOWN.HAIR[2]} face="flat" glasses/>
    <RBox w={0.32} h={0.24} d={0.28} r={0.015} at={[0.15,0.72,0.1]} color="#d9a66a" shadow={false} sink/>
    {/* 判子を押した小さな箱の山（50行で目立つ） */}
    {Array.from({length:stamped},(_,i)=><group key={i}><RBox w={0.26} h={0.2} d={0.24} r={0.015} at={[-0.9,i*0.2,1.0]} color="#d9a66a" shadow={i===0} sink={i>0}/>
      <mesh position={[-0.9,i*0.2+0.1,1.0+0.124]} userData={{lintSkip:true}}><circleGeometry args={[0.05,20]}/><meshBasicMaterial color="#d9372a"/></mesh></group>)}
    {/* 箱の大きな山（受付の横） */}
    {Array.from({length:30},(_,i)=>{const c=i%6,r=Math.floor(i/6);if(r>4-Math.floor(c/2))return null;return <RBox key={i} w={0.34} h={0.26} d={0.3} r={0.015} at={[-0.3+c*0.36,r*0.26,-1.0]} color={['#d9a66a','#c9955c','#e0b47a'][(i*7)%3]} shadow={r===0} sink={r>0}/>;})}
    {/* 行列 */}
    {Array.from({length:N},(_,i)=>{const x=1.8+i*0.55-shift;const z=0.6+0.05*Math.sin(i*1.7);return <group key={i}>
      <Person at={[x,0,z]} rotY={-Math.PI/2} s={1.1} walk={shift>0.45?f*0.2+i:0} cloth={TOWN.CLOTH[(i*5+1)%8]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[i%3]} face={i%3?'flat':'smile'} old={i%7===3} kid={i%9===5}/>
      <RBox w={0.22} h={0.16} d={0.2} r={0.012} at={[x,0,z+0.28]} color={i===N-1?'#f0e6d2':'#d9a66a'}/>
      {i===N-1&&<mesh position={[x,0.165,z+0.28]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[0.16,0.12]}/><meshBasicMaterial color="#8fb3d9"/></mesh>}</group>;})}
    {[[-4.5,0,1.5],[4.5,0,-2.6],[-3.5,0,-1.8]].map((q,i)=><Maple key={i} at={q} s={1.1} seed={i} autumn={1}/>)}
    {[[3.0,0,-0.9],[-2.6,0,2.2]].map((q,i)=><group key={i}><StreetLamp at={q} rotY={q[0]>0?Math.PI:0} on/><LampGlow at={[q[0]+(q[0]>0?-0.26:0.26),0,q[2]]} h={1.57}/></group>)}
  </TimeStage>;};

// ======================= 7章：年末の大掃除の家（52〜57行） =======================
// 色の組み：壁＝藍のふすま／床＝畳の緑／主役＝古いアルバム／差し色＝みかんの橙
const Album:React.FC<{at:number[],rotY?:number,open:number}>=({at,rotY=0,open})=><group position={at as any} rotation={[0,rotY,0]}>
  <RBox w={0.32} h={0.03} d={0.24} r={0.008} at={[-0.165,0,0]} color="#8a3a3a" shadow={false}/>
  <group position={[0,0.03,0]} rotation={[0,0,Math.PI*(1-open)*0.98]} userData={{float:true}}>
    <mesh position={[0.165,-0.015,0]} userData={{float:true,allowSink:true}}><boxGeometry args={[0.32,0.03,0.24]}/><meshStandardMaterial color="#8a3a3a" roughness={0.8}/></mesh>
  </group>
  {open>0.5&&[[-0.24,-0.05],[-0.1,0.05],[-0.24,0.06]].map((p,i)=><mesh key={i} position={[p[0],0.032,p[1]]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[0.1,0.08]}/><meshBasicMaterial color={['#c9b48a','#a9c4d8','#d9a6a0'][i]}/></mesh>)}
</group>;
export const HomeClean:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const shots:Shot[]=[
    {t:L(52)-1.4,cam:[3.6,2.4,4.6],cam2:[3.0,2.1,3.9],look:[0,0.5,-0.5]},                    // 遠景：大掃除の和室
    {t:L(53),cam:[1.2,0.8,1.6],cam2:[1.05,0.75,1.4],look:[0,0.35,0.2],side:1},               // 寄り：アルバムを開く祖母と子（右にスマホの写真）
    {t:L(54),cam:[0.7,0.7,1.0],cam2:[0.55,0.62,0.85],look:[0,0.3,0.25]},                     // 寄り：アカツキが寄る
    {t:L(55),cam:[-2.2,1.4,2.8],cam2:[-1.9,1.35,2.5],look:[0,0.5,0],side:1},                 // 中景（右に30歳→50歳）
    {t:L(56),cam:[2.4,1.5,1.2],cam2:[2.2,1.45,0.9],look:[0,0.5,-0.4],side:1},                // 中景（右に写真・録音）
    {t:L(57),cam:[-0.9,0.9,1.3],cam2:[-0.8,0.85,1.15],look:[0.1,0.35,0.2]},                  // 寄り：父がアルバムを閉じかけて止まる
  ];
  const {cam,look}=shotAt(shots,s);
  const open=s<L(53)+0.6?0:s<L(57)+0.5?ez(f,F(L(53)+0.6),F(L(53)+2.0)):1-0.55*ez(f,F(L(57)+0.5),F(L(57)+2.0));
  const ai=mix([1.8,1.4,-1.2],[0.0,0.45,0.25],ez(f,F(L(54)+0.3),F(L(54)+3.0)));
  const W=5.2,D=4.2,H=2.4;
  return <TimeStage time="day" sky={false} cam={cam} look={look} fov={44} tag="大掃除の家" ground="#5c6f5a" lights={[]}>
    <RoomShell w={W} d={D} h={H} at={[0,0,-0.6]} open={['front','right']} floor="tile" wall="#3d5a80"/>
    {/* 畳（床から1.2cm上、2枚ずつ向きを変える） */}
    {Array.from({length:12},(_,i)=>{const c=i%4,r=Math.floor(i/4);return <mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-1.95+c*1.3,0.012,-2.0+r*1.4]} userData={{lintSkip:true}}><planeGeometry args={[1.3,1.4]}/><meshStandardMaterial color={(c+r)%2?'#9fb37a':'#aec286'} roughness={0.9}/></mesh>;})}
    {[0,1,2,3].map(c=><mesh key={'l'+c} rotation={[-Math.PI/2,0,0]} position={[-2.6+c*1.3,0.016,-0.6]} userData={{lintSkip:true}}><planeGeometry args={[0.025,4.2]}/><meshBasicMaterial color="#5e6b4a"/></mesh>)}
    {/* 座布団 */}
    <RBox w={0.42} h={0.08} d={0.42} r={0.03} at={[-0.4,0.012,0.25]} color="#3d5a9a" shadow={false}/>
    <RBox w={0.36} h={0.07} d={0.36} r={0.03} at={[0.38,0.012,0.3]} color="#d9604f" shadow={false}/>
    {/* こたつとみかん */}
    <RBox w={0.9} h={0.36} d={0.9} r={0.03} at={[-1.3,0,0.2]} color="#c84a3a"/>
    <RBox w={1.0} h={0.04} d={1.0} r={0.01} at={[-1.3,0.36,0.2]} color="#e8d8b0" shadow={false} sink/>
    {[0,1,2].map(i=><mesh key={i} position={[-1.35+i*0.09,0.43,0.2+0.03*(i%2)]} userData={{allowSink:true}}><sphereGeometry args={[0.04,14,10]}/><meshStandardMaterial color="#f08a24" roughness={0.6}/></mesh>)}
    {/* 押し入れの前の段ボール */}
    {[[1.6,0,-2.2],[2.0,0,-2.0],[1.8,0.3,-2.1]].map((q,i)=><RBox key={i} w={0.42} h={0.3} d={0.36} r={0.015} at={q} color="#d9a66a" shadow={q[1]===0} sink={q[1]>0}/>)}
    {/* 祖母と子がアルバムを囲む。父は立って見ている */}
    <Sitter at={[-0.38,0.086,0.25]} rotY={Math.PI/2} s={1.05} cloth="#8c6bc7" hair="#cfcfcf" face="smile" hairStyle="bun" legGap={0.2}/>
    <Sitter at={[0.38,0.076,0.3]} rotY={-Math.PI/2} s={0.75} cloth="#f2c14e" hair={TOWN.HAIR[0]} face="open" kid/>
    <Album at={[0,0.0125,0.25]} open={open}/>
    <Person at={[0.5,0,-0.45]} rotY={-0.6} s={1.15} cloth="#3f6fb5" pants="#2b3242" hair={TOWN.HAIR[1]} face={s>L(57)?'flat':'smile'}/>
    {s>L(54)&&<mesh position={[-0.24,0.034,0.06]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true,float:true}}><planeGeometry args={[0.1,0.08]}/><meshBasicMaterial color="#ffd27a" transparent opacity={0.6*ez(f,F(L(54)+2.4),F(L(54)+3.4))} depthWrite={false}/></mesh>}
    {s>L(54)&&s<L(57)&&<NetBall f={f} p={ai} s={0.12}/>}
    {/* 縁側の外の冬の庭 */}
    {[[3.6,0,-1.5],[3.9,0,0.4]].map((q,i)=>i?<Pine key={i} at={q} s={0.9}/>:<BareTree key={i} at={q} s={1.0}/>)}
  </TimeStage>;};

// ======================= 結び：夕方のキャンパス（58〜61行） =======================
// 色の組み：空＝夕焼け→群青／芝／主役＝写真板の束と新しい星／差し色＝橙の星
export const Ending:React.FC<{base:number}>=({base})=>{const {f,s,F}=useScene(base);
  const shots:Shot[]=[
    {t:L(58)-0.9,cam:[-4.5,2.6,6.5],cam2:[-3.6,2.3,5.6],look:[0,0.8,-2]},                    // 遠景：夕方の芝生と町
    {t:L(59),cam:[0.2,10.5,0.9],cam2:[0.2,8.4,0.9],look:[0,0,0]},                            // 冒頭と同じ真上
    {t:L(60),cam:[3.0,1.4,3.6],cam2:[2.6,1.5,3.1],look:[0.3,1.4,0],side:1},                  // 中景（右にコメントの札）
    {t:L(61),cam:[0,1.0,6.5],cam2:[0,1.6,8.5],look:[0,4.0,-8]},                              // 遠景：空に小さな点が瞬く
  ];
  const {cam,look}=shotAt(shots,s);
  const k=ez(f,F(L(59)+0.5),F(L(59)+3.0));const star=ez(f,F(L(59)+3.0),F(L(59)+4.0));
  const blink=s>L(61)+3?0.6+0.4*Math.sin(f*0.25):0;
  const lamps=[[-3.2,0,2.4],[3.2,0,2.4],[-3.6,0,-2.6],[3.6,0,-2.6]];
  return <TimeStage time="evening" cam={cam} look={look} fov={38} tag="夕方のキャンパス" ground="#4f6a42" lights={lamps.map(q=>[q[0]+(q[0]<0?0.26:-0.26),1.6,q[2],1,2.6,4.2])}>
    <PlateField cols={12} rows={8} skip={[[5,3],[6,3],[5,4],[6,4]]}/>
    <PlateFan at={[0.25,1.0+0.1*k,0]} n={8} w={0.36} k={0.6+0.4*k} glow={star} spread={0.7}/>
    <NetBall f={f} p={mix([-2.2,1.9,0.5],[0.25,2.2,-0.6],k)} s={0.3}/>
    {star>0&&<mesh position={[0.6,3.4+0.8*star,-3]} scale={0.1*star} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,20,14]}/><meshBasicMaterial color="#ffb04a" toneMapped={false}/></mesh>}
    {blink>0&&<mesh position={[-4,9,-30]} scale={0.18*blink} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,16,12]}/><meshBasicMaterial color="#fff2c8" toneMapped={false}/></mesh>}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]} userData={{lintSkip:true}}><ringGeometry args={[3.6,4.2,72]}/><meshStandardMaterial color="#c9b9a8" roughness={0.95}/></mesh>
    {lamps.map((q,i)=><group key={i}><StreetLamp at={q} rotY={q[0]<0?0:Math.PI} on/><LampGlow at={[q[0]+(q[0]<0?0.26:-0.26),0,q[2]]} h={1.57}/></group>)}
    <Observatory at={[0.6,0,-6.2]} r={1.25} h={1.05} slit={0.6} glow={0.7}/>
    {[0,1,2,3].map(i=>{const th=f*0.0042+i*Math.PI/2;const R=3.9;return <Person key={i} at={[Math.cos(th)*R,0,Math.sin(th)*R]} rotY={Math.atan2(-Math.sin(th),Math.cos(th))} s={1.1} walk={f*0.2+i} cloth={['#e0604f','#f2c14e','#5fa8d3','#8c6bc7'][i]} hair={TOWN.HAIR[i%4]} face="smile"/>;})}
    {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;const d=5.4+rnd(i)*1.2;const x=Math.cos(a)*d,z=Math.sin(a)*d*0.85;if(Math.hypot(x-0.6,z+6.2)<2.2)return null;const K=i%4;return K===0?<Ginkgo key={i} at={[x,0,z]} s={1.0} seed={i}/>:K===1?<Maple key={i} at={[x,0,z]} s={1.0} seed={i}/>:K===2?<Birch key={i} at={[x,0,z]} s={1.0} seed={i}/>:<Pine key={i} at={[x,0,z]} s={0.95}/>;})}
    <TownDiorama s={s} time="evening"/>
  </TimeStage>;};
