// ep22「100万ドルは誰のもの」本番（約9分18秒、61行）。
// 作り方（KOH 2026-12-11）：舞台は章ごとに1つ・1行に1つ出来事・大事な情報は全画面の紙芝居の板・カメラは露骨に動かさない・人は置く。
// 冒頭と1章＝大学の広場（夕方→夜）／2章＝駅前の朝と交番／3章＝役所の通り（くもりの昼）／4章＝田舎の丘のデータセンター（昼）／
// 5章＝大学の雨上がり→港の夕方／結び＝夕方の広場→夜の交番。
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,Sequence,Audio,Img,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import TF from './timeline_full.json';
import {CARD_TOP,Plaza2,Hook2,Duo,Counter3,Board,Tag,BoardBBC,BoardQuote,BoardDoors,BoardMemo} from './Ep22Proto';
import {Diorama} from '../dio/Dioramas';
import {PoliceBox} from '../CivicKit';
import {NoticeBoard} from '../WorkKit';
import {Podium} from '../StoryKit';
import {TOWN,Person} from '../TownKit';
import {Sitter} from '../LifeKit';
import {PrizeTrophy,StonePedestal,CoinPile,DataHall} from '../PrizeKit';
import {DateTag,KindLine,Sub} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {DayStage} from '../hyb/World3D';
import {RoomShell,Desk,OfficeChair,Plant,DESK_TOP} from '../RoomKit';
import {CHAIR_SEAT,PERSON_S} from '../LifeKit';
import {ServerHall} from '../InfraKit';
import {LabBench,Microscope,Blackboard,DeskSetup} from '../InteriorKit';
import {CeilingLights} from '../OfficeKit';
import {Conveyor} from '../DKit2';
import {RobotArm} from '../DKit3';
import {shotAt,Shot,ez,NetBall,paper,SUBC,COL,io,Veil,NAVY,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
const FPS=30;
const LN=TF.lines;
export const EP22_DUR=Math.ceil(TF.total*FPS)+45;
const BY:Record<string,typeof LN[number]>=Object.fromEntries(LN.map(l=>[l.id,l]));
const ST=(id:string|number)=>BY[String(id)].start;
const SF=(id:string|number)=>Math.round(ST(id)*FPS);
const EF=(id:string|number)=>Math.round((BY[String(id)].start+BY[String(id)].dur)*FPS);
const RED='#d9604f',GOLD='#b8862e',GREEN='#2f7d5b',BLUE='#3a6fc0';

// 行の中で、ある語から始まる字幕のかたまりの開始コマ
const chunkStart=(id:string,word:string)=>{const l=BY[id];const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){if(c.includes(word))return Math.round(t*FPS);t+=l.dur*c.length/tot;}return Math.round(l.start*FPS);};

// ======================= 3D：章ごとの舞台 =======================
// 1章の夜：紙の塔に緑のチェックが1段ずつ灯る（機械の審判）・5本の小さな紙の塔（3週間の5つの主張）・落とし物の荷札
const NightBits:React.FC<{f:number,c13:number}>=({f,c13})=>{const s=f/FPS;const tw=[1.95,0,-1.35];
  const k10=Math.max(0,Math.min(1,(s-ST(10)-1.0)/9));const rows=14;
  const r13=[0,1,2,3,4].map(i=>ez(f,c13+40+i*72,c13+40+i*72+24));
  return <group>
    {s>ST(10)&&Array.from({length:rows},(_,i)=>{const on=k10*rows>i;if(!on)return null;const y=0.35+i*0.47;
      return <group key={i} position={[tw[0],y,tw[2]+0.67]} userData={{float:true,lintSkip:true}}>
        <mesh userData={{lintSkip:true,float:true}}><planeGeometry args={[1.2,0.05]}/><meshBasicMaterial color="#5ee08a" toneMapped={false} transparent opacity={0.85}/></mesh>
        <mesh position={[0.66,0,0.01]} userData={{lintSkip:true,float:true}}><circleGeometry args={[0.07,20]}/><meshBasicMaterial color="#5ee08a" toneMapped={false}/></mesh></group>;})}
    {s>ST(10)&&k10>0&&<pointLight position={[tw[0],0.5+k10*6,tw[2]+1.4]} intensity={4} distance={4} decay={1.3} color="#7dffa8"/>}
    {/* 13行：5つの主張＝5本の小さな紙の塔が日付の順に建つ */}
    {[3.0,3.45,3.9,4.35,4.8].map((x,i)=>r13[i]<=0.001?null:<group key={i} position={[x,0,-0.95]} scale={[1,r13[i],1]}>
      {Array.from({length:6+i},(_,j)=><mesh key={j} position={[0,0.0325+j*0.06,0]} rotation={[0,(j*0.37)%0.3-0.15,0]}><boxGeometry args={[0.3,0.065,0.38]}/><meshStandardMaterial color={j%2?'#f6f2e8':'#fbf8f0'} roughness={0.9}/></mesh>)}
      <mesh position={[0,0.06*(6+i)+0.08,0]} userData={{lintSkip:true,float:true}}><sphereGeometry args={[0.05,16,12]}/><meshBasicMaterial color={i===0?'#ffd36a':i===4?'#ff8a6a':'#9fd0ff'} toneMapped={false}/></mesh></group>)}
  </group>;};

// 2章：駅前の朝。交番の前の台にトロフィー、規則の掲示板（地図に道が書き足される）
const StationScene:React.FC=()=>{const f=useCurrentFrame();const b=ST(16);const s=f/FPS+b;const F=(t:number)=>(t-b)*FPS;
  const K=[3.8,0,0.3];
  const shots:Shot[]=[
    {t:ST(16)-b,cam:[5.7,1.25,2.45],cam2:[5.55,1.22,2.4],look:[3.5,0.6,0.6]},
    {t:ST(18)-b,cam:[0.2,1.25,2.4],cam2:[0.5,1.2,2.3],look:[1.4,1.3,1.2]},                 // 時計の柱と年号
    {t:ST(19)-b,cam:[-1.2,1.35,2.45],cam2:[-0.8,1.3,2.4],look:[3.5,0.45,3.3]},             // 前の道を車が通る
    {t:ST(21)-b,cam:[5.6,1.25,2.6],cam2:[5.5,1.22,2.5],look:[4.4,0.75,1.1]},               // 掲示板
    {t:ST('22b')-b,cam:[-3.0,1.9,2.4],cam2:[-2.8,1.95,2.3],look:[-0.6,1.2,-1.6]},             // 駅舎
  ];
  const {cam,look}=shotAt(shots,s-b);
  const up=ez(f,F(ST(16)+0.6),F(ST(16)+1.6));
  const strings=Math.max(0,Math.min(6,Math.floor((s-ST(21)-0.4)/0.7)+1));
  return <Diorama id="station" time="morning" weather="clear" cam={cam} look={look} fov={44}>
    <PoliceBox at={K} rotY={-0.4} glow={0.2}/>
    <group position={[3.45,(up-1)*0.8,1.2]}><StonePedestal w={0.4} h={0.42}><PrizeTrophy s={0.5} shade={false}/></StonePedestal></group>
    <pointLight position={[3.0,1.4,2.0]} intensity={3} distance={3} decay={1.2} color="#fff1cc"/>
    <NoticeBoard at={[4.65,0,1.25]} rotY={-0.4} w={0.8} h={0.6} n={6} strings={s>ST(21)?strings:0} seed={4}/>
    <Person at={[4.25,0,0.95]} rotY={-2.2} s={1.15} cloth="#2f4a7a" pants="#2f4a7a" hair={TOWN.HAIR[0]} face="flat"/>
  </Diorama>;};

// 3章：役所の通り、くもりの昼。窓口の前にアカツキ、表彰台
const CivicScene:React.FC=()=>{const f=useCurrentFrame();const b=ST(23);const s=f/FPS+b;const F=(t:number)=>(t-b)*FPS;
  const shots:Shot[]=[
    {t:0,cam:[2.5,3.1,1.0],cam2:[2.65,3.05,0.9],look:[3.1,1.0,-2.3]},
    {t:ST(25)-b,cam:[2.4,3.2,1.1],cam2:[2.5,3.25,1.0],look:[3.4,1.6,-2.8]},
    {t:ST(28)-b,cam:[3.35,2.6,0.45],cam2:[3.4,2.55,0.35],look:[3.0,0.6,-1.85]},
    {t:ST('29b')-b,cam:[2.5,3.1,1.0],cam2:[2.4,3.15,1.05],look:[3.2,1.1,-2.4]},
  ].sort((p,q)=>p.t-q.t);
  const {cam,look}=shotAt(shots,s-b);
  const ai=ez(f,F(ST(23)+0.3),F(ST(23)+1.5));const tilt=ez(f,F(ST(29)+0.4),F(ST(29)+1.4))*(1-ez(f,F(ST(29)+3.2),F(ST(29)+4.2)));
  const pod=ez(f,F(ST(28)+0.5),F(ST(28)+1.6));
  return <Diorama id="civic" time="day" weather="cloudy" cam={cam} look={look} fov={50}>
    {ai>0&&<group position={[2.55,1.2+0.03*Math.sin(f*0.06)-0.12*tilt,-1.4]} scale={ai}><NetBall f={f} p={[0,0,0]} s={0.16}/></group>}
    {pod>0.001&&<group position={[3.0,(pod-1)*1.1,-1.85]}><group scale={0.8}><Podium at={[0,0,0]} rotY={0} mic={false}/></group></group>}
  </Diorama>;};

// 4章：田舎の丘の上のデータセンター（昼）
// 4章：会社のAI研究所の中（左＝ガラスの向こうのサーバー室、右＝自動の実験台とベルト、右の壁＝黒板の前の数学者たち、手前＝賞金の金貨）
const LW=16,LD=10,LH=3.4;
// 関節で曲がる部品（ロボットの腕）：関節どうしの重なりは作りどおりなので、めり込み検査から外す
const Jointed:React.FC<{children:any}>=({children})=>{const r=React.useRef<THREE.Group>(null);
  React.useLayoutEffect(()=>{r.current?.traverse(o=>{o.userData.allowSink=true;});});return <group ref={r}>{children}</group>;};
const LabRoom:React.FC<{s:number}>=({s})=>{
  const arm=(ph:number)=>{const k=Math.max(0,Math.min(1,(s-ST(35)-0.5)/1.5));const w=s*0.9+ph;return {a1:0.5*Math.sin(w)*k,a2:0.55+0.25*Math.sin(w*1.3)*k,a3:-1.1+0.3*Math.sin(w*0.8+1)*k};};
  const belt=Math.max(0,Math.min(1,(s-ST(36)-0.3)/1.0));const bx=(i:number)=>((s*0.35+i*0.7)%3.4)-1.7;
  const scr=ez(s*FPS,ST(37)*FPS,ST(37)*FPS+20);
  const rackOn=Math.min(1,Math.max(0.25,(s-ST(31))/3));const gap=ez(s*FPS,ST('37b')*FPS,ST('37b')*FPS+30)*(1-ez(s*FPS,ST('37c')*FPS,ST('37c')*FPS+20));
  return <group>
    <RoomShell w={LW} d={LD} h={LH} open={['front']} floor="tile" lights={false} wall="#eef1f4"/>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,LH,3]}><planeGeometry args={[LW,LD+6]}/><meshStandardMaterial color="#f3f4f2" emissive="#e9ebe8" emissiveIntensity={0.55} side={THREE.DoubleSide}/></mesh>
    <CeilingLights at={[2.6,LH-0.05,-0.5]} len={9} rows={2} gap={3.6}/>
    {/* 左：サーバー室（ガラスの仕切りの向こう） */}
    <group position={[-4.4,0,-1.9]}><ServerHall rows={2} racks={6} t={s} crac={false} air={0}/></group>
    {/* ラックの列ごとの明かり：37bで片方の列だけ暗くなる（計算代を払える所だけが光る） */}
    <pointLight position={[-4.4,1.6,-3.0]} intensity={(1.6+0.8*rackOn)} distance={4.5} color="#9fd0ff"/>
    <pointLight position={[-4.4,1.6,-0.8]} intensity={(1.6+0.8*rackOn)*(1-0.85*gap)} distance={4.5} color="#9fd0ff"/>
    <mesh position={[-1.25,LH/2,-1.9]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[6.2,LH]}/><meshPhysicalMaterial color="#d7ecf7" transparent opacity={0.16} roughness={0.05}/></mesh>
    {[-4.95,1.15].map(z=><mesh key={z} position={[-1.25,LH/2,z]}><boxGeometry args={[0.08,LH,0.08]}/><meshStandardMaterial color="#9aa3ab"/></mesh>)}
    <mesh position={[-1.25,2.35,-1.9]}><boxGeometry args={[0.06,0.05,6.2]}/><meshStandardMaterial color="#9aa3ab"/></mesh>
    {/* 奥の壁の大きな画面（37で「〇〇社のAIが見つけました」） */}
    <mesh position={[0.6,2.05,-LD/2+0.04]}><boxGeometry args={[2.3,1.25,0.06]}/><meshStandardMaterial color="#222831"/></mesh>
    <mesh position={[0.6,2.05,-LD/2+0.075]}><planeGeometry args={[2.16,1.12]}/><meshStandardMaterial color={scr>0.5?'#f4f1e6':'#20344f'} emissive={scr>0.5?'#f4f1e6':'#2a5a8a'} emissiveIntensity={0.25+0.25*scr}/></mesh>
    {/* 右：自動の実験台とロボットの腕 */}
    {[2.4,5.4].map((x,i)=>{const a=arm(i*1.7);return <group key={x}>
      <LabBench at={[x,0,-LD/2+0.5]} w={2.6}/>
      <Jointed><RobotArm p={[x-0.75,0.945,-LD/2+0.45]} s={0.26} c={i?'#3f8fb5':'#e08a3a'} {...a}/></Jointed>
      <group userData={{float:true}}><Microscope at={[x+0.95,0.945,-LD/2+0.45]}/></group>
    </group>;})}
    {/* 右の壁ぎわ：ベルト。36で薬の箱と電池の箱が流れてくる */}
    <Conveyor p={[LW/2-0.9,0,-1.3]} rot={Math.PI/2} len={4.2} s={0.9} n={0} f={s*30*belt}/>
    {belt>0&&[0,1,2,3,4].map(i=>{const z=-1.3+bx(i);const med=i%2===0;return <group key={i} position={[LW/2-0.9,0.9*0.62+0.09,z]}>
      <mesh><boxGeometry args={[0.32,0.18,0.24]}/><meshStandardMaterial color={med?'#f6f6f2':'#2f7d5b'}/></mesh>
      <mesh position={[0,0,0.121]}><planeGeometry args={[0.2,0.05]}/><meshStandardMaterial color={med?'#d9423b':'#e6c24a'}/></mesh></group>;})}
    {/* 右の壁：黒板の前の数学者と、白衣の研究者 */}
    <Blackboard at={[LW/2-0.04,0,2.2]} rotY={-Math.PI/2} w={2.8} lines={5}/>
    <Person at={[6.55,0,1.45]} rotY={-Math.PI/2-0.35} s={PERSON_S} cloth="#5b6f8f" pants="#2f3a4f" skin={TOWN.SKIN[1]} hair={TOWN.HAIR[0]} glasses face="flat" pose="think" t={s}/>
    <Person at={[6.35,0,3.0]} rotY={-Math.PI/2+0.45} s={PERSON_S} cloth="#c9a46a" pants="#3b4252" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[2]} hairStyle="bob" face="flat" pose="point" t={s}/>
    <Person at={[3.75,0,-3.6]} rotY={-0.35} s={PERSON_S} cloth="#f4f4f2" pants="#4a4f57" skin={TOWN.SKIN[2]} hair={TOWN.HAIR[1]} face="flat" pose="tablet" t={s}/>
    {/* 中央：机で画面を見る人 */}
    <Desk at={[2.2,0,0.4]} w={1.6} d={0.8}/><DeskSetup at={[2.2,DESK_TOP,0.6]} rotY={Math.PI} screen="#9ccce0"/>
    <OfficeChair at={[2.2,0,-0.3]} rotY={0} color="#d9dde2"/>
    <Sitter at={[2.2,CHAIR_SEAT,-0.3]} rotY={0} s={PERSON_S} cloth="#8fae96" pants="#3b4252" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[3]} face="flat" seatPose="type" t={s}/>
    {/* 手前：賞金の100万ドル（小さな台の上の金貨） */}
    <StonePedestal at={[-0.6,0,3.6]} w={0.5} h={0.55}><CoinPile r={0.16} n={26} seed={9}/></StonePedestal>
    <Plant at={[-0.6,0,-4.4]} s={1.4} seed={2}/>
  </group>;};
const LabScene:React.FC=()=>{const f=useCurrentFrame();const b=ST(30);const s=f/FPS+b;
  const WIDE={cam:[3.4,2.3,8.6],cam2:[3.0,2.3,8.4],look:[0.6,1.2,-2.2]};
  const shots:Shot[]=[
    {t:0,...WIDE},
    {t:ST(31)-b,cam:[-0.6,1.7,3.6],cam2:[-0.8,1.7,3.4],look:[-4.4,1.0,-1.9]},              // ガラス越しのサーバー室
    {t:ST(32)-b,cam:[1.2,1.2,5.8],cam2:[1.1,1.2,5.65],look:[-3.6,0.8,-1.0]},             // 手前の金貨と奥のサーバー
    {t:ST(35)-b,cam:[3.7,1.75,0.4],cam2:[3.5,1.75,0.3],look:[3.6,1.0,-LD/2+0.5]},          // 実験台のロボットの腕
    {t:ST(36)-b,cam:[4.6,1.6,2.0],cam2:[4.7,1.6,1.8],look:[LW/2-0.9,0.7,-1.3]},            // ベルトの薬と電池
    {t:ST(37)-b,cam:[1.4,1.65,2.6],cam2:[1.3,1.65,2.4],look:[0.6,1.8,-LD/2]},              // 奥の画面
    {t:ST('37b')-b,cam:[0.2,2.2,4.2],cam2:[0.0,2.2,4.0],look:[-4.4,1.0,-1.9]},             // サーバーの列
    {t:ST(38)-b,cam:[3.4,1.6,2.6],cam2:[3.55,1.6,2.45],look:[LW/2-0.4,1.25,2.2]},         // 黒板の前の数学者
  ];
  const {cam,look}=shotAt(shots,s-b);
  return <DayStage cam={cam} look={look} fov={50} tag="ep22 研究所" ground="#cfd5da"><LabRoom s={s}/></DayStage>;};

// 5章前半：大学の雨上がり（傘の人・読む人）
const CampusScene:React.FC=()=>{const f=useCurrentFrame();const b=ST(39);const s=f/FPS+b;
  const shots:Shot[]=[
    {t:0,cam:[5.5,1.05,5.2],cam2:[5.1,1.05,5.0],look:[0.5,0.95,-2.5]},
    {t:ST(40)-b,cam:[-0.4,0.95,2.6],cam2:[-0.55,0.95,2.5],look:[-2.2,0.5,0.8]},            // ベンチで読む人
    {t:ST(42)-b,cam:[5.3,1.1,5.1],cam2:[5.0,1.12,4.9],look:[0.5,1.0,-2.5]},
  ];
  const {cam,look}=shotAt(shots,s-b);
  return <Diorama id="campus" time="day" weather="rain" cam={cam} look={look} fov={46}>
    <Sitter at={[-2.62,0.245,0.62]} rotY={0.6} s={1.15} cloth="#c8873e" pants="#2b3242" hair={TOWN.HAIR[0]} seatPose="book" face="flat"/>
  </Diorama>;};

// 5章後半：港の夕方（2030年代の説明係）
const PortScene:React.FC=()=>{const f=useCurrentFrame();const b=ST(44);const s=f/FPS+b;
  const shots:Shot[]=[
    {t:0,cam:[6.0,0.85,-0.9],cam2:[5.7,0.85,-0.95],look:[-3,1.1,-2.2]},
    {t:ST(46)-b,cam:[9.0,3.9,4.0],cam2:[8.6,4.0,3.8],look:[-1.5,0.6,-2.0]},
    {t:ST(49)-b,cam:[4.5,1.4,-9.5],cam2:[4.2,1.45,-9.3],look:[-1,1.0,0]},
  ];
  const {cam,look}=shotAt(shots,s-b);
  return <Diorama id="port" time="evening" weather="clear" cam={cam} look={look} fov={48}/>;};

// ======================= 2D：右の列の札 =======================
// 事実・予測・たとえの札：要点カードの上辺タブ（Geminiの案Aに沿う）。出てから3.4秒でフェードアウト
const KIND_C={fact:['実際にあったこと','#22c55e','#0d2b1d','#d1fae5'],pred:['予測','#a855f7','#241238','#ede0fb'],meta:['たとえ','#f97316','#331a08','#fde4cf']} as any;
const KindTab:React.FC<{kind:'fact'|'pred'|'meta',src?:string,t:number}>=({kind,src='',t})=>{const L=KIND_C[kind];const a=io(t,6)*(1-io(t-102,9));if(a<=0.001)return null;
  return <div style={{position:'absolute',left:COL.left,top:CARD_TOP-58,height:58,maxWidth:COL.width,display:'flex',alignItems:'center',gap:14,padding:'0 18px 0 0',background:L[2],borderRadius:'10px 10px 0 0',borderLeft:`8px solid ${L[1]}`,opacity:a,transform:`translateY(${(1-a)*10}px)`,fontFamily:'"Noto Sans JP",sans-serif',boxShadow:'0 2px 8px rgba(0,0,0,.25)'}}>
    <span style={{marginLeft:12,color:L[1],fontWeight:900,fontSize:34,whiteSpace:'nowrap'}}>{L[0]}</span>
    {src&&<span style={{color:L[3],fontWeight:600,fontSize:23,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>出典：{src}</span>}</div>;};
const Card:React.FC<{t:number,top?:number,w?:number,children:any,left?:number}>=({t,top=170,w=COL.width,children,left=COL.left})=>{const a=io(t,10);
  return <div style={{position:'absolute',left,width:w,top,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'24px 34px'})}}>{children}</div>;};
const Small:React.FC<{children:any,c?:string}>=({children,c=SUBC})=><div style={{fontSize:28,fontWeight:800,color:c}}>{children}</div>;
const Big:React.FC<{children:any,c?:string,size?:number}>=({children,c=NAVY,size=64})=><div style={{fontSize:size,fontWeight:900,color:c,lineHeight:1.2}}>{children}</div>;
const PredTag:React.FC<{children:any}>=({children})=><span style={{background:'#7a4fc0',color:'#fff',fontWeight:900,fontSize:24,padding:'3px 12px',borderRadius:6}}>{children}</span>;
const Photo:React.FC<{src?:string,name:string,size?:number}>=({src,name,size=150})=><div style={{width:size,height:size*1.2,borderRadius:12,overflow:'hidden',background:'#e9e2d6',flex:'none',display:'flex',alignItems:'center',justifyContent:'center',fontSize:size*0.45,fontWeight:900,color:'#8a7a64',border:'6px solid #fff',boxShadow:'0 4px 12px rgba(0,0,0,.2)'}}>
  {src?<Img src={staticFile(src)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:name.slice(0,1)}</div>;
// 実在の人：顔写真（ない人は頭文字）＋名前・肩書き＋本人の言葉
const PersonQ:React.FC<{t:number,src?:string,name:string,role:string,quote?:string,en?:string,credit?:string}>=({t,src,name,role,quote,en,credit})=>
  <Card t={t} top={CARD_TOP}>
    <div style={{display:'flex',gap:24,alignItems:'center'}}><Photo src={src} name={name}/>
      <div><div style={{fontSize:24,fontWeight:800,color:SUBC}}>{role}</div><div style={{fontSize:46,fontWeight:900,color:NAVY,lineHeight:1.15}}>{name}</div></div></div>
    {quote&&<div style={{fontSize:36,fontWeight:900,color:NAVY,marginTop:18,lineHeight:1.35,opacity:io(t-20,10)}}>「{quote}」</div>}
    {en&&<div style={{fontFamily:'Georgia,serif',fontStyle:'italic',fontSize:22,color:'#5a6378',marginTop:6,opacity:io(t-20,10)}}>{en}</div>}
    {credit&&<div style={{fontSize:15,color:'#7a8296',marginTop:10,textAlign:'right'}}>写真：{credit}</div>}
  </Card>;

// 持ち主の候補（右上の定点）：章ごとに1枚ずつ表になる。q＝「？」がついた札
const NAMES=['人間','AI','会社','読む人'];
const OwnersF:React.FC<{t:number,open:number,lit:number,q:number[],big?:number}>=({t,open,lit,q,big=0})=>{const a=io(t,12);const sc=0.42+0.4*big;
  return <div style={{position:'absolute',right:30,top:22,transform:`scale(${sc})`,transformOrigin:'right top',opacity:a}}>
    <div style={{...paper({padding:'16px 18px 18px',width:560})}}>
      <div style={{fontSize:30,fontWeight:900,marginBottom:10,color:NAVY}}>100万ドルの持ち主の候補</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {NAMES.map((c,i)=>{const shown=i<open;const on=i===lit;return <div key={i} style={{height:92,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:46,fontWeight:900,position:'relative',
          background:!shown?'#5d7aa6':on?'rgba(255,209,102,.92)':'rgba(255,255,255,.75)',border:`2px solid ${i===3?RED:'rgba(20,40,75,.25)'}`,color:!shown?'rgba(255,255,255,.6)':i===3?RED:NAVY}}>
          {shown?c:'？'}{shown&&q.includes(i)&&<span style={{position:'absolute',right:10,top:2,fontSize:44,color:RED}}>？</span>}</div>;})}
      </div>
      <div style={{fontSize:32,fontWeight:900,marginTop:12,textAlign:'center',color:NAVY}}>受け取った人：<span style={{color:RED}}>0人</span></div>
    </div></div>;};

// 章の見出し（章の頭に2.5秒）
const ChapterTitle:React.FC<{t:number,no:string,title:string}>=({t,no,title})=>{if(t<0||t>80)return null;const a=io(t,8)*(1-io(t-70,10));
  return <div style={{position:'absolute',left:110,top:380,opacity:a,transform:`translateX(${(1-io(t,10))*-30}px)`}}>
    <div style={{fontSize:34,fontWeight:900,color:'#fff',WebkitTextStroke:'6px #14284b',paintOrder:'stroke fill'}}>{no}</div>
    <div style={{fontSize:110,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #14284b',paintOrder:'stroke fill',lineHeight:1.1}}>{title}</div></div>;};

// ======================= 紙芝居の板（全画面） =======================
const BoardCenter:React.FC<{children:any,pad?:string}>=({children,pad='50px 90px'})=><div style={{position:'absolute',inset:0,padding:pad,display:'flex',flexDirection:'column',justifyContent:'center'}}>{children}</div>;
const Head:React.FC<{tags:[string,string][],children:any}>=({tags,children})=><div><div style={{display:'flex',gap:12}}>{tags.map(([c,x],i)=><Tag key={i} c={c}>{x}</Tag>)}</div>
  <div style={{fontSize:54,fontWeight:900,color:NAVY,marginTop:18,lineHeight:1.25}}>{children}</div></div>;
// 11：「読めない大惨事」
const BTravesty:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[[NAVY,'2026年11月20日'],[GREEN,'アルポゲのメモ']]}>人間向けに書くと…</Head>
  <div style={{fontFamily:'Georgia,serif',fontStyle:'italic',fontSize:40,color:'#5a6378',marginTop:30,opacity:io(t-10,10)}}>“a massive unreadable travesty”</div>
  <div style={{fontSize:120,fontWeight:900,color:RED,marginTop:10,opacity:io(t-24,10),transform:`scale(${0.9+0.1*io(t-24,10)})`,transformOrigin:'left'}}>「読めない大惨事」</div>
  <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:16,opacity:io(t-40,10)}}>だから、機械が確かめる「Lean」のコードだけを公開した</div></BoardCenter>;
// 12・13：3択クイズ→正解C
const BQuiz:React.FC<{t:number,ans:number}>=({t,ans})=>{const C=[['A','1つ'],['B','3つ'],['C','5つ']];
  return <BoardCenter pad="40px 90px"><div style={{display:'flex',gap:12}}><Tag c={RED}>クイズ</Tag></div>
    <div style={{fontSize:50,fontWeight:900,color:NAVY,marginTop:16,lineHeight:1.3}}>この3週間で、AIが関わった<br/>「数学の大問題を解いた」という主張は、いくつ？</div>
    <div style={{display:'flex',gap:40,marginTop:44}}>{C.map(([k,v],i)=>{const a=io(t-20-i*12,8);const hit=ans>0&&i===2;const dim=ans>0&&i!==2;
      return <div key={i} style={{flex:1,height:200,borderRadius:22,background:hit?'#ffd166':'#fff',border:`6px solid ${hit?RED:NAVY}`,opacity:a*(dim?0.35:1),display:'flex',alignItems:'center',justifyContent:'center',gap:24,transform:`scale(${hit?1+0.06*ans:1})`}}>
        <span style={{fontSize:90,fontWeight:900,color:hit?RED:NAVY}}>{k}</span><span style={{fontSize:80,fontWeight:900,color:NAVY}}>{v}</span></div>;})}</div>
    {ans>0&&<div style={{fontSize:40,fontWeight:900,color:RED,marginTop:30,opacity:ans}}>正解は C、5つ</div>}</BoardCenter>;};
// 13：5つの主張の年表（右の列）
const CLAIMS=[['11/20','リーマン予想','Claude','#ffd36a','外部が確認中'],['11/23','VP対VNP','Claude','#9fd0ff','投稿'],['12/2','不変部分空間問題','Claude','#9fd0ff','反例を発表'],['12/4','4次元ポアンカレ予想','OpenAI','#9fd0ff','外部が一部確認'],['12/7','abc予想ほか8問','Claude','#ff8a6a','本人の主張・証明なし']];
const Claims:React.FC<{t:number,base:number}>=({t,base})=><Card t={t} top={CARD_TOP} w={720} left={1140}>
  <Small>3週間で5つ（AIが関わった大問題の主張）</Small>
  {CLAIMS.map((c,i)=>{const a=io(t-base-i*72,8);return <div key={i} style={{display:'flex',alignItems:'center',gap:14,marginTop:12,opacity:a,transform:`translateY(${(1-a)*-14}px)`}}>
    <span style={{width:92,fontSize:30,fontWeight:900,color:NAVY,fontVariantNumeric:'tabular-nums'}}>{c[0]}</span>
    <span style={{width:14,height:14,borderRadius:'50%',background:c[3]}}/>
    <div style={{flex:1}}><div style={{fontSize:32,fontWeight:900,color:NAVY}}>{c[1]}</div><div style={{fontSize:20,fontWeight:800,color:i===4?RED:SUBC}}>{c[2]}　{c[4]}</div></div></div>;})}
</Card>;
// 17：クレイ研究所の規則（3つの条件、チェック欄は空）
const BRules:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[[NAVY,'2018年9月26日'],[GOLD,'クレイ数学研究所 懸賞の規則']]}>100万ドルを受け取る3つの条件</Head>
  {['評価の高い専門誌に載る','世界の数学者の検証に、最低2年耐える','数学の世界で広く認められる'].map((x,i)=>{const a=io(t-16-i*30,8);
    return <div key={i} style={{display:'flex',alignItems:'center',gap:26,marginTop:30,opacity:a}}>
      <div style={{width:70,height:70,border:`6px solid ${NAVY}`,borderRadius:10,background:'#fff'}}/>
      <div style={{fontSize:56,fontWeight:900,color:NAVY}}>{x}</div></div>;})}
  <div style={{fontSize:30,fontWeight:800,color:RED,marginTop:30,opacity:io(t-120,10)}}>規則の中に「AI」「コンピューター」の言葉はない</div></BoardCenter>;
// 18：年号（2026→2027 論文→2029）
const Years:React.FC<{t:number}>=({t})=>{const k=Math.min(1,Math.max(0,(t-10)/120));
  return <Card t={t} top={CARD_TOP}><Small>受け取れるのは、早くても（試算）</Small>
    <div style={{display:'flex',alignItems:'flex-end',gap:16,marginTop:14}}>{[['2026','いま'],['2027','論文が載る'],['2029','2年の検証']].map(([y,n],i)=>{const a=k*3>i?1:0.2;
      return <div key={i} style={{flex:1,opacity:a,textAlign:'center'}}><div style={{fontSize:i===2?78:56,fontWeight:900,color:i===2?RED:NAVY}}>{y}</div><div style={{fontSize:22,fontWeight:800,color:SUBC}}>{n}</div></div>;})}</div>
    <div style={{height:8,background:'rgba(20,40,75,.15)',borderRadius:4,marginTop:12}}><div style={{height:8,width:`${k*100}%`,background:RED,borderRadius:4}}/></div></Card>;};
// 19：解かれた問題のカウンター
const Solved:React.FC<{t:number}>=({t})=>{const k=Math.min(1,Math.max(0,(t-14)/260));const v=Math.round(5+45*k*k);
  return <Card t={t}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag></div><Small>2029年までにAIが解く大問題</Small>
    <div style={{fontSize:120,fontWeight:900,color:NAVY,fontVariantNumeric:'tabular-nums',lineHeight:1.1}}>{v}<span style={{fontSize:50}}>問以上</span></div>
    <div style={{fontSize:32,fontWeight:900,color:RED,opacity:io(t-200,10)}}>授賞式は、誰も覚えていない？</div></Card>;};
// 20：パラディウム誌
const BPalladium:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[['#5b3e8a','Palladium'],[NAVY,'2026年12月5日']]}>数学者の仕事は、こう変わる</Head>
  <div style={{display:'flex',alignItems:'center',gap:40,marginTop:40}}>
    {[['AIで証明を見つける','🔍'],['磨いて、説明する','✍']].map(([x,ic],i)=><React.Fragment key={i}>{i>0&&<div style={{fontSize:80,color:RED,fontWeight:900,opacity:io(t-50,8)}}>→</div>}
      <div style={{flex:1,background:'#fff',border:`5px solid ${NAVY}`,borderRadius:20,padding:'30px 34px',opacity:io(t-14-i*40,8)}}><div style={{fontSize:60}}>{ic}</div><div style={{fontSize:50,fontWeight:900,color:NAVY}}>{x}</div></div></React.Fragment>)}
  </div><div style={{fontSize:26,fontWeight:800,color:SUBC,marginTop:24}}>論考の要旨（筆者の予想）</div></BoardCenter>;
const Mapper:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',alignItems:'center',gap:20}}>
  <div style={{textAlign:'center'}}><div style={{fontSize:70}}>⛰</div><Big size={44}>登る人</Big></div>
  <div style={{fontSize:70,fontWeight:900,color:RED,opacity:io(t-30,8)}}>→</div>
  <div style={{textAlign:'center',opacity:io(t-40,8)}}><div style={{fontSize:70}}>🗺</div><Big size={44} c={RED}>地図にする人</Big></div></div></Card>;
const FirstWho:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><Small>賞を受けるのは</Small>
  <div style={{fontSize:40,fontWeight:900,color:'#8a93a6',textDecoration:'line-through',marginTop:8}}>最初に解いた人</div>
  <Big c={RED} size={58}>最初に分かるようにした人</Big></Card>;
// 22b：2030年代の数学の授業（時間割の棒）
const Lesson:React.FC<{t:number}>=({t})=>{const k=Math.min(1,Math.max(0,(t-20)/60));
  return <Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag></div><Small>2030年代の数学の授業（50分）</Small>
    {[['いま',[['問題を解く',0.8,NAVY],['説明',0.2,RED]]],['2030年代',[['問題を解く',0.8-0.55*k,NAVY],['AIの証明を読んで説明',0.2+0.55*k,RED]]]].map(([lab,parts]:any,i)=>
      <div key={i} style={{marginTop:16}}><div style={{fontSize:26,fontWeight:900,color:NAVY}}>{lab}</div>
        <div style={{display:'flex',height:56,borderRadius:8,overflow:'hidden',marginTop:6}}>{parts.map(([n,w,c]:any,j:number)=><div key={j} style={{width:`${w*100}%`,background:c,color:'#fff',fontSize:22,fontWeight:900,display:'flex',alignItems:'center',justifyContent:'center',whiteSpace:'nowrap',overflow:'hidden'}}>{w>0.18?n:''}</div>)}</div></div>)}
    <div style={{fontSize:24,fontWeight:800,color:SUBC,marginTop:12}}>「どこがすごいか」を説明する時間が主役に</div></Card>;};
const Hanamaru:React.FC<{t:number}>=({t})=>{const a=io(t-6,12);
  return <Card t={t} top={CARD_TOP}><div style={{display:'flex',alignItems:'center',gap:24}}>
    <svg width="170" height="170" viewBox="0 0 170 170" style={{flex:'none'}}><path d={`M85 20 A65 65 0 1 1 84 20`} fill="none" stroke={RED} strokeWidth="10" strokeDasharray="420" strokeDashoffset={420*(1-a)} strokeLinecap="round"/>
      <text x="85" y="105" textAnchor="middle" fontSize="54" fontWeight="900" fill={RED} opacity={a}>100</text></svg>
    <div><Small>点数になるのは</Small><Big size={52}>答えを<span style={{color:RED}}>人に渡す力</span></Big></div></div></Card>;};
// 24：米特許庁
const BUSPTO:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[[NAVY,'2025年11月26日'],['#3a5a8a','アメリカ特許商標庁（USPTO）の指針']]}>発明者になれるのは、生身の人間だけ</Head>
  <div style={{display:'flex',gap:30,marginTop:40}}>
    <div style={{flex:1,background:'#fff',border:`5px solid ${GREEN}`,borderRadius:18,padding:'24px 30px',opacity:io(t-20,8)}}><div style={{fontSize:30,fontWeight:900,color:GREEN}}>人間</div><div style={{fontSize:56,fontWeight:900,color:NAVY}}>発明者</div></div>
    <div style={{flex:1,background:'#fff',border:`5px solid ${RED}`,borderRadius:18,padding:'24px 30px',opacity:io(t-40,8),position:'relative'}}><div style={{fontSize:30,fontWeight:900,color:RED}}>AI</div><div style={{fontSize:56,fontWeight:900,color:NAVY}}>道具</div>
      <div style={{position:'absolute',right:20,top:20,border:`6px solid ${RED}`,color:RED,fontSize:40,fontWeight:900,padding:'0 12px',borderRadius:8,transform:`rotate(-8deg) scale(${1.6-0.6*io(t-70,6)})`,opacity:io(t-70,6)}}>人間のみ</div></div></div>
  <div style={{fontFamily:'Georgia,serif',fontStyle:'italic',fontSize:26,color:'#5a6378',marginTop:24}}>“only natural persons can be named as inventors”（指針の趣旨）</div></BoardCenter>;
const Plan2050:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}>
  <div style={{display:'flex',gap:24,alignItems:'center'}}><Photo name="北野" size={120}/>
    <div><div style={{fontSize:24,fontWeight:800,color:SUBC}}>ソニーCSL 北野宏明さん（2021年の論文で提案）</div><div style={{fontSize:40,fontWeight:900,color:NAVY}}>ノーベル・チューリング・チャレンジ</div></div></div>
  <div style={{display:'flex',alignItems:'baseline',gap:16,marginTop:14,opacity:io(t-30,8)}}><span style={{fontSize:96,fontWeight:900,color:RED}}>2050</span><span style={{fontSize:30,fontWeight:900,color:NAVY}}>年までに、ノーベル賞級の発見を<br/>自分でするAI科学者を作る</span></div></Card>;
const Form:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP} w={640} left={1180}>
  <div style={{fontSize:30,fontWeight:900,color:NAVY,borderBottom:`3px solid ${NAVY}`,paddingBottom:8}}>受付票　〇〇賞</div>
  {[['発見者の氏名','人間の名前'],['所属',''],['国籍','']].map(([k,v],i)=><div key={i} style={{display:'flex',gap:16,marginTop:16,alignItems:'center'}}>
    <div style={{width:180,fontSize:26,fontWeight:800,color:SUBC}}>{k}</div><div style={{flex:1,height:50,borderBottom:`3px solid ${i===0?RED:'#b8b0a0'}`,fontSize:24,color:'#9aa',fontWeight:700}}>{v}</div></div>)}
  <div style={{fontSize:30,fontWeight:900,color:RED,marginTop:18,opacity:io(t-30,8)}}>AIを書く欄が、ない</div></Card>;
const Team:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag><Tag c={NAVY}>2030年代</Tag></div>
  <Small>表彰台の名前の欄</Small><div style={{fontSize:52,fontWeight:900,color:NAVY,marginTop:10}}>人の名前 ＋ <span style={{color:BLUE}}>AIの商品名</span></div>
  <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10,opacity:io(t-60,8)}}>「人間とAIのチーム」に初めての賞</div></Card>;
const Spend:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><Big size={56}>賞金を、何に使う？</Big>
  <div style={{fontSize:34,fontWeight:800,color:SUBC,marginTop:10,opacity:io(t-30,8)}}>計算代？ 寄付？ それとも…</div></Card>;
// 29b：ネイチャー
const BNature:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[['#b3262e','Nature'],[NAVY,'2023年1月']]}>AIは、論文の著者になれない</Head>
  <div style={{fontSize:40,fontWeight:800,color:SUBC,marginTop:28,opacity:io(t-20,8)}}>著者には、中身への責任があるから</div>
  <div style={{background:'#fff',border:'3px solid #c9c2b2',borderRadius:10,padding:'24px 30px',marginTop:30,fontFamily:'Georgia,serif',fontSize:30,color:NAVY,opacity:io(t-40,8)}}>
    Authors: <b>L. Alpöge</b>{t>60?<span style={{color:RED}}>, <span style={{textDecoration:'line-through'}}>Claude</span></span>:null}</div></BoardCenter>;
const Authors:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag><Tag c={NAVY}>2040年代</Tag></div>
  <Small>論文の著者欄</Small><div style={{fontFamily:'Georgia,serif',fontSize:40,color:NAVY,marginTop:12}}>A. Tanaka, B. Smith,{' '}<span style={{display:'inline-block',width:150,borderBottom:`4px dashed ${RED}`,opacity:io(t-40,10)}}>&nbsp;</span></div>
  <div style={{fontSize:30,fontWeight:900,color:RED,marginTop:12,opacity:io(t-60,8)}}>AIの著者が、初めて認められる</div></Card>;
// 31：NPR（1万のAI・88時間・計算代）
const BNPR:React.FC<{t:number}>=({t})=>{const k=Math.min(1,Math.max(0,(t-90)/40));
  return <BoardCenter><Head tags={[['#2b2b2b','NPR'],[NAVY,'2026年9月22日']]}>OpenAI、ナビエ–ストークスの問題を「解いた」</Head>
    <div style={{display:'flex',gap:60,marginTop:30}}>
      <div style={{opacity:io(t-20,8)}}><div style={{fontSize:30,fontWeight:800,color:SUBC}}>動いたAI</div><div style={{fontSize:90,fontWeight:900,color:NAVY}}>約1万</div></div>
      <div style={{opacity:io(t-45,8)}}><div style={{fontSize:30,fontWeight:800,color:SUBC}}>時間</div><div style={{fontSize:90,fontWeight:900,color:NAVY}}>88時間</div></div></div>
    <div style={{marginTop:26,opacity:io(t-80,8)}}>
      {[['賞金',1,GOLD,'100万ドル'],['計算代（見積もり）',10,RED,'600万〜1,000万ドル']].map(([n,v,c,lab]:any,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:18,marginTop:12}}>
        <div style={{width:280,fontSize:30,fontWeight:900,color:NAVY}}>{n}</div><div style={{height:54,width:`${(i?k:1)*v*6}%`,background:c,borderRadius:6}}/><div style={{fontSize:34,fontWeight:900,color:c}}>{lab}</div></div>)}</div></BoardCenter>;};
const NoPrize:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><Small>OpenAIは</Small><Big size={54}>懸賞金は<span style={{color:RED}}>受け取らない</span></Big>
  <div style={{fontSize:24,fontWeight:800,color:SUBC,marginTop:8}}>（スミソニアン誌、2026年9月）</div></Card>;
// 33：手柄の争い
const BCredit:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[['#2b2b2b','NPR'],[NAVY,'2026年9月22日']]}>手柄の争い</Head>
  <div style={{display:'flex',gap:30,marginTop:34}}>
    <div style={{flex:1,background:'#fff',border:`5px solid ${NAVY}`,borderRadius:18,padding:'24px 30px',opacity:io(t-16,8)}}><Tag c="#a0702a">本人の主張</Tag>
      <div style={{fontSize:28,fontWeight:800,color:SUBC,marginTop:12}}>同じ問題を追っていた数学者（NYU）</div>
      <div style={{fontSize:42,fontWeight:900,color:NAVY,marginTop:8,lineHeight:1.3}}>「アルポゲを外せば、論文に名前を載せる」と言われた</div></div>
    <div style={{flex:1,background:'#fff',border:`5px solid ${RED}`,borderRadius:18,padding:'24px 30px',opacity:io(t-70,8)}}><Tag c={RED}>OpenAI</Tag>
      <div style={{fontSize:60,fontWeight:900,color:NAVY,marginTop:30}}>否定</div></div></div>
  <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:22,opacity:io(t-110,8)}}>フィールズ賞の受賞者25人は「AI企業と数学界の目標がずれている」と声明</div></BoardCenter>;
const AutoLab:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag></div>
  <Small>発見が世の中に出る形</Small><div style={{display:'flex',alignItems:'center',gap:16,marginTop:10}}>
    <span style={{fontSize:36,fontWeight:900,color:'#8a93a6'}}>論文</span><span style={{fontSize:50,color:RED,fontWeight:900}}>→</span><Big size={54} c={RED}>会社の発表</Big></div></Card>;
const Ad:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,top:200,width:COL.width,opacity:a,transform:`scale(${0.94+0.06*a})`}}>
    <div style={{background:'linear-gradient(135deg,#1d3a6e,#2f6bb8)',borderRadius:18,padding:'34px 40px',boxShadow:'0 14px 40px rgba(0,0,0,.3)',color:'#fff'}}>
      <div style={{fontSize:26,fontWeight:800,opacity:0.8}}>新しい薬・新しい電池</div>
      <div style={{fontSize:60,fontWeight:900,lineHeight:1.25,marginTop:8}}>「〇〇社のAIが<br/>見つけました」</div>
      <div style={{fontSize:20,fontWeight:700,opacity:0.7,marginTop:14}}>※ 架空の広告のイメージです</div></div></div>;};
const Gap:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag></div>
  <Small>科学の最前線に立てるのは</Small><Big size={58}>計算代を払える<span style={{color:RED}}>数社</span>だけ</Big></Card>;
const BRank:React.FC<{t:number}>=({t})=>{const D=[['A社',92],['B社',71],['C社',40],['D社',12],['E社',5]];
  return <BoardCenter><Head tags={[['#7a4fc0','このチャンネルの予測'],['#8a93a6','架空の会社A〜Eのイメージ']]}>発見の数ランキング（会社ごと）</Head>
    <div style={{marginTop:26}}>{D.map(([n,v]:any,i)=>{const k=Math.min(1,Math.max(0,(t-14-i*10)/24));return <div key={i} style={{display:'flex',alignItems:'center',gap:20,marginTop:14}}>
      <div style={{width:110,fontSize:40,fontWeight:900,color:NAVY}}>{n}</div><div style={{height:56,width:`${v*0.8*k}%`,background:i<2?RED:'#8aa0c2',borderRadius:6}}/>
      <div style={{fontSize:36,fontWeight:900,color:NAVY,opacity:k}}>{v}件</div></div>;})}</div></BoardCenter>;};
const OneLine:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><Small>会社にとって大事なのは</Small>
  <div style={{display:'flex',alignItems:'baseline',gap:18}}><span style={{fontSize:40,fontWeight:900,color:'#8a93a6',textDecoration:'line-through'}}>100万ドル</span><Big size={54} c={RED}>広告の一文</Big></div></Card>;
// 41：ルビンスタインの解説
const BRubin:React.FC<{t:number}>=({t})=>{const p=Math.round(164+101*Math.min(1,Math.max(0,(t-60)/60)));const ln=Math.max(0,Math.min(1,(t-200)/90));
  return <BoardCenter><Head tags={[[NAVY,'2026年11月21日〜12月9日'],[GREEN,'ウォータールー大学']]}>証明を、人間の言葉に訳す</Head>
    <div style={{display:'flex',gap:50,marginTop:30}}>
      <div style={{flex:1,background:'#fff',border:`5px solid ${NAVY}`,borderRadius:18,padding:'24px 30px'}}><div style={{fontSize:30,fontWeight:800,color:SUBC}}>ルビンスタインの解説</div>
        <div style={{fontSize:100,fontWeight:900,color:NAVY,fontVariantNumeric:'tabular-nums'}}>{p}<span style={{fontSize:44}}>ページ</span></div><div style={{fontSize:24,fontWeight:800,color:SUBC}}>翌日164ページ → 今は265ページ</div></div>
      <div style={{flex:1,background:'#fff',border:`5px solid ${RED}`,borderRadius:18,padding:'24px 30px',opacity:io(t-180,8)}}><div style={{fontSize:30,fontWeight:800,color:SUBC}}>コードを短く（11月25日）</div>
        <div style={{fontSize:54,fontWeight:900,color:'#8a93a6',textDecoration:'line-through'}}>1,740万行</div><div style={{fontSize:84,fontWeight:900,color:RED,opacity:ln}}>7万6,000行</div></div></div></BoardCenter>;};
// 42：タオ（写真＋引用）
const BTao:React.FC<{t:number}>=({t})=><div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 80px',gap:60}}>
  <div style={{textAlign:'center'}}><Photo src="ep22ph/tao.jpg" name="タオ" size={320}/><div style={{fontSize:15,color:'#7a8296',marginTop:8}}>写真：IPAM / Wikimedia Commons（CC BY 4.0）</div></div>
  <div style={{flex:1}}><div style={{display:'flex',gap:12}}><Tag c={NAVY}>2026年8月</Tag><Tag c={GREEN}>フィールズ賞</Tag></div>
    <div style={{fontSize:56,fontWeight:900,color:NAVY,marginTop:14}}>テレンス・タオ</div>
    <div style={{fontSize:64,fontWeight:900,color:NAVY,lineHeight:1.35,marginTop:22,opacity:io(t-20,10)}}>「誰も説明できない証明は、<span style={{color:RED}}>未完成</span>とみなすべきだ」</div></div></div>;
const Explainer:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag><Tag c={NAVY}>2030年代</Tag></div>
  <Small>いちばん増える仕事</Small><Big size={76} c={RED}>説明係</Big><div style={{fontSize:30,fontWeight:800,color:SUBC}}>AIの答えを、人間の言葉に戻す</div></Card>;
const Three:React.FC<{t:number,base:number[]}>=({t,base})=><Card t={t} top={CARD_TOP}>
  {[['💊','薬が効く理由','医者に'],['🌉','橋が崩れない理由','町に'],['⚖','AIの判決の理由','裁判所で']].map(([ic,x,to],i)=>{const a=io(t-base[i],8);
    return <div key={i} style={{display:'flex',alignItems:'center',gap:18,marginTop:i?18:0,opacity:a}}><span style={{fontSize:54}}>{ic}</span><div><div style={{fontSize:22,fontWeight:800,color:SUBC}}>{to}説明する</div><Big size={44}>{x}</Big></div></div>;})}</Card>;
const Exam:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><PredTag>このチャンネルの予測</PredTag></div>
  <div style={{border:`5px double ${NAVY}`,borderRadius:12,padding:'18px 24px',marginTop:12,textAlign:'center'}}><div style={{fontSize:28,fontWeight:800,color:SUBC}}>第1回</div><Big size={54}>説明係 資格試験</Big></div></Card>;
const Unknown:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}>
  {[['💊','この薬が効く'],['🌉','この橋は崩れない'],['💸','この送金は安全']].map(([ic,x],i)=>{const a=io(t-10-i*16,6);
    return <div key={i} style={{display:'flex',alignItems:'center',gap:16,marginTop:i?14:0,opacity:a}}><span style={{fontSize:46}}>{ic}</span><div style={{flex:1}}><div style={{fontSize:34,fontWeight:900,color:NAVY}}>{x}<span style={{color:GREEN}}>（正しい）</span></div>
      <div style={{fontSize:30,fontWeight:900,color:RED}}>理由：不明</div></div></div>;})}</Card>;
const Age:React.FC<{t:number}>=({t})=>{const k=Math.min(1,Math.max(0,(t-14)/70));const y=Math.round(2026+24*k),a=Math.round(30+24*k);
  return <Card t={t} top={CARD_TOP}><Small>あなたが今30歳なら</Small><div style={{display:'flex',alignItems:'baseline',gap:24,marginTop:8}}>
    <span style={{fontSize:80,fontWeight:900,color:NAVY,fontVariantNumeric:'tabular-nums'}}>{y}年</span><span style={{fontSize:80,fontWeight:900,color:RED,fontVariantNumeric:'tabular-nums'}}>{a}歳</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:6,opacity:io(t-120,8)}}>「人類の大発見」…発見した人の顔は？</div></Card>;};
const You:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><Small>5人目の候補は</Small><Big size={96} c={RED}>あなた</Big></Card>;
const Subscribe:React.FC<{t:number}>=({t})=>{const a=io(t,10);const p=io(t-60,6);
  return <div style={{position:'absolute',left:0,right:0,top:380,display:'flex',justifyContent:'center',opacity:a}}>
    <div style={{background:p>0.5?'#606060':'#cc0000',color:'#fff',fontSize:64,fontWeight:900,padding:'20px 60px',borderRadius:14,transform:`scale(${1-0.06*Math.sin(Math.min(1,p)*Math.PI)})`,boxShadow:'0 10px 30px rgba(0,0,0,.35)'}}>{p>0.5?'登録済み':'チャンネル登録'}</div>
    <div style={{marginLeft:30,background:'#fff',color:NAVY,fontSize:60,fontWeight:900,padding:'20px 40px',borderRadius:14,opacity:io(t-90,8)}}>👍 高評価</div></div>;};
// 55：遺失物法
const BLaw:React.FC<{t:number}>=({t})=><BoardCenter>
  <Head tags={[[NAVY,'日本の法律'],[GOLD,'遺失物法']]}>持ち主が名乗り出ない落とし物は</Head>
  <div style={{display:'flex',alignItems:'center',gap:40,marginTop:40}}>
    <div style={{fontSize:140,fontWeight:900,color:RED,opacity:io(t-20,8)}}>3か月</div>
    <div style={{fontSize:56,fontWeight:900,color:NAVY,lineHeight:1.3,opacity:io(t-50,8)}}>で、拾った人のものになる</div></div>
  <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:24,opacity:io(t-100,8)}}>では、100万ドルを「拾った」のは、誰？</div></BoardCenter>;
const Zero:React.FC<{t:number}>=({t})=>{const st=io(t-30,6);return <div style={{position:'absolute',left:0,right:0,top:300,display:'flex',justifyContent:'center'}}>
  <div style={{fontSize:96,fontWeight:900,opacity:st,transform:`scale(${1.6-0.6*st}) rotate(${-4*st}deg)`,border:`8px solid ${RED}`,color:RED,padding:'0 30px',borderRadius:14,background:'rgba(255,250,240,.85)'}}>受け取った人：0人</div></div>;};
const LeanDef:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><div style={{display:'flex',gap:10}}><Tag c={GREEN}>Lean（リーン）</Tag></div>
  <Big size={44}>コンピューターが1行ずつ正しさを確かめられる言葉</Big>
  <div style={{display:'flex',alignItems:'baseline',gap:14,marginTop:16,opacity:io(t-60,8)}}><span style={{fontSize:30,fontWeight:800,color:SUBC}}>証明の本体</span><span style={{fontSize:80,fontWeight:900,color:NAVY}}>1,740万行</span></div>
  <div style={{fontSize:32,fontWeight:900,color:GREEN,marginTop:6,opacity:io(t-180,8)}}>機械の確認：通った ✓</div></Card>;
const Pace:React.FC<{t:number}>=({t})=><Card t={t} top={CARD_TOP}><Small>大問題の答えが</Small><Big size={62}>週に<span style={{color:RED}}>1回</span>のペース</Big>
  <div style={{fontSize:32,fontWeight:900,color:NAVY,marginTop:8,opacity:io(t-80,8)}}>受け取り手は、まだ<span style={{color:RED}}>どれも決まっていない</span></div></Card>;
const Cand:React.FC<{t:number,no:string,name:string,c?:string}>=({t,no,name,c=NAVY})=><Card t={t} top={CARD_TOP} w={520} left={1300}><Small>{no}の候補</Small><Big size={86} c={c}>{name}</Big></Card>;

// ======================= 行ごとの表示（事実／予測・出典・日付） =======================
type M={k?:'fact'|'pred'|'meta',src?:string,d:[string,string]};
const META:Record<string,M>={
  '1':{k:'fact',src:'クレイ数学研究所・各社報道（2026年11〜12月）',d:['2026.12.11','いま']},'2':{k:'fact',src:'アルポゲのメモ（2026年11月20日）',d:['2026.11.20','証明のメモ']},
  '3':{k:'fact',src:'アルポゲの公開したコード（約1,740万行）・高さは試算',d:['2026.11.20','証明のメモ']},'4':{k:'fact',src:'BBC（2026年12月2日）',d:['2026.12.2','BBCの取材']},
  '5':{k:'fact',src:'BBC（2026年12月2日）',d:['2026.12.2','BBCの取材']},'6':{k:'pred',d:['2036?','予測']},'7':{d:['2026.12.11','いま']},
  '8':{k:'fact',src:'クレイ数学研究所「ミレニアム懸賞問題」（2000年）',d:['1859','リーマンの論文']},'9':{k:'fact',src:'アルポゲのメモ（2026年11月20日、日本語訳）',d:['2026.11.20','証明のメモ']},
  '10':{k:'fact',src:'アルポゲのサイト・Lean コミュニティの声明（11月21日）',d:['2026.11.21','機械の確認']},'11':{k:'fact',src:'アルポゲのメモ（2026年11月20日）',d:['2026.11.20','証明のメモ']},
  '12':{d:['2026.12.11','クイズ']},'13':{k:'fact',src:'各社報道・本人の投稿（2026年11月20日〜12月7日）',d:['2026.12.7','3週間で5つ']},'15':{d:['2026.12.11','いま']},
  '16':{d:['2026.12.11','1人目']},'17':{k:'fact',src:'クレイ数学研究所 懸賞の規則（2018年9月26日）',d:['2018.9.26','懸賞の規則']},'18':{k:'pred',src:'規則からの試算',d:['2029','早くても']},
  '19':{k:'pred',d:['2029','予測']},'20':{k:'fact',src:'Palladium（2026年12月5日）',d:['2026.12.5','論考']},'21':{k:'meta',d:['2026.12.5','論考']},'22':{k:'pred',d:['2030年代','予測']},
  '22b':{k:'pred',d:['2030年代','予測']},'22c':{k:'pred',d:['2030年代','予測']},
  '23':{d:['2026.12.11','2人目']},'24':{k:'fact',src:'米特許商標庁（2025年11月26日）',d:['2025.11.26','特許庁の指針']},'25':{k:'fact',src:'Times Higher Education（2026年7月23日）',d:['2026.7.23','取材']},
  '26':{k:'fact',src:'北野宏明 npj Systems Biology and Applications（2021年）',d:['2050','目標']},'27':{k:'meta',d:['2050','目標']},'28':{k:'pred',d:['2030年代','予測']},'29':{k:'meta',d:['2030年代','予測']},
  '29b':{k:'fact',src:'Nature 社説（2023年1月）',d:['2023.1','著者の方針']},'29c':{k:'pred',d:['2040年代','予測']},
  '30':{d:['2026.12.11','3人目']},'31':{k:'fact',src:'NPR（2026年9月22日）',d:['2026.9.22','NPRの記事']},'32':{k:'fact',src:'NPR（9月22日）・スミソニアン誌（9月10日）',d:['2026.9','計算代']},
  '33':{k:'fact',src:'NPR（2026年9月22日）※本人の主張',d:['2026.9.22','NPRの記事']},'35':{k:'fact',src:'Times Higher Education（2026年7月23日）',d:['2026.7.23','取材']},
  '36':{k:'pred',d:['2030年代','予測']},'37':{k:'pred',d:['2030年代','予測']},'37b':{k:'pred',d:['2030年代','予測']},'37c':{k:'pred',d:['2030年代','予測']},'38':{k:'pred',d:['2030年代','予測']},
  '39':{d:['2026.12.11','4人目']},'40':{d:['2026.12.11','4人目']},'41':{k:'fact',src:'ルビンスタインの解説ページ（2026年12月9日改訂）',d:['2026.11.21','解説']},
  '42':{k:'fact',src:'The Decoder（2026年8月20日）',d:['2026.8','タオの文章']},'43':{k:'pred',d:['2026.12.11','考え']},
  '44':{k:'pred',d:['2030年代','予測']},'45':{k:'pred',d:['2030年代','予測']},'45b':{k:'pred',d:['2030年代','予測']},'46':{k:'pred',d:['2040年代','予測']},'47':{k:'pred',d:['2040年代','予測']},'48':{k:'pred',d:['2040年代','予測']},
  '49':{k:'fact',src:'MBZUAI（2026年12月9日）',d:['2026.12.9','インタビュー']},'50':{k:'pred',d:['2050','予測']},
  '51':{d:['2026.12.11','いま']},'52':{k:'pred',d:['2026.12.11','いま']},'53':{d:['2026.12.11','あなた']},'54':{d:['2026.12.11','']},'55':{k:'fact',src:'遺失物法（日本）',d:['2026.12.11','いま']},'56':{d:['2026.12.11','今夜']},
};

const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const idAt=(f:number)=>{let id='1';LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)id=l.id;});return id;};

export const Ep22Full:React.FC=()=>{const f=useCurrentFrame();const id=idAt(f);const m=META[id]||{d:['','']};const sub=subAt(f);const s=f/FPS;
  const t=(x:string|number)=>f-SF(x);const at=(x:string|number)=>id===String(x);
  const c8=chunkStart('8','100万ドル'),c9=chunkStart('9','1文目'),c13=chunkStart('13','正解');
  // 紙芝居の板の区間（a〜b、板が覆っている間は3Dを止める）
  const KB:[number,number,string][]=[[SF(4)+4,SF(5)-2,'bbc'],[SF(5)-2,SF(6)-6,'quote'],[c8-4,SF(9)-4,'doors'],[c9-4,SF(10)-4,'memo'],
    [SF(11)+6,SF(12)-4,'trav'],[SF(12)-4,c13+40,'quiz'],[SF(17)+6,SF(18)-4,'rules'],[SF(20)+30,SF(21)-4,'pall'],[SF(24)+6,SF('29b')-4,'uspto'],
    [SF('29b')+6,SF('29c')-4,'nature'],[SF(31)+6,SF(32)-4,'npr'],[SF(33)+6,SF(35)-4,'credit'],[SF('37c')+4,SF(38)-4,'rank'],
    [SF(41)+6,SF(42)-2,'rubin'],[SF(42)-2,SF(43)-4,'tao'],[SF(55)+6,SF(56)-4,'law']];
  const covered=KB.some(([a,b])=>f>=a+12&&f<b);
  const dim=Math.max(0,...KB.map(([a,b])=>ez(f,a,a+10)*(1-ez(f,b,b+10))));
  const on=(a:number,b:number)=>ez(f,a,a+12)*(1-ez(f,b-12,b));
  // 右の列の札を出している間は、右側をぼかす
  const RIGHT=[[SF(1)+2,SF(2)-2],[SF(2)+4,SF(3)],[SF(3)+4,SF(4)],[SF(10)+6,SF(11)],[c13+40,SF(15)+Math.round(5*FPS)],[SF(15)+Math.round(5*FPS),SF(16)],
    [SF(18)+4,SF(20)],[SF(21)+4,SF(23)],[SF(25)+4,SF(29)+60],[SF(29)+60,SF(30)],[SF('29c')+4,SF(25)],[SF(32)+4,SF(33)],[SF(35)+4,SF('37c')],[SF(38)+4,SF(39)],
    [SF(44)+4,SF(46)],[SF(47)+4,SF(48)],[SF(49)+4,SF(51)],[SF(53)+4,SF(54)],[SF(56)+30,EP22_DUR]];
  const veil=Math.max(0,...RIGHT.map(([a,b])=>on(a,b)));
  const ch=s<ST(16)?1:s<ST(23)?2:s<ST(30)?3:s<ST(39)?4:s<ST(51)?5:6;
  const plazaTime=s<ST(10)?'golden':'night';
  const nightLights=[[-3.2,1.6,1.6,1,3.2,4],[3.6,1.6,1.8,1,3.2,4],[-1.4,1.6,3.4,1,3.2,4],[1.8,1.6,3.6,1,3.2,4]];
  const TWV={cam:[-1.9,2.5,10.4],cam2:[-1.0,2.7,9.8],look:[0.9,2.6,-1.4]};
  const more:Shot[]=[
    {t:ST(10),cam:[-0.6,1.2,6.2],cam2:[-0.2,1.25,6.0],look:[1.9,1.2,-1.3],look2:[1.9,4.2,-1.3],side:1},  // 塔に緑のチェックが灯る
    {t:ST(11),cam:[1.2,1.0,2.6],cam2:[1.35,1.0,2.5],look:[3.0,0.6,0.3]},                                  // ベンチの学生（板の前）
    {t:ST(13),cam:[1.6,1.3,3.6],cam2:[1.8,1.28,3.4],look:[3.9,0.4,-0.9],side:1},                          // 5本の小さな紙の塔
    {t:ST(15),cam:[0.35,2.0,3.2],cam2:[0.25,1.95,3.0],look:[0,0.85,0]},                                  // トロフィーに荷札
    {t:ST(51),cam:[0.7,1.6,6.2],cam2:[0.2,1.55,5.8],look:[0.3,0.7,0.8]},                                   // 結び：4つの台座
    {t:ST(53),cam:[3.0,1.25,4.7],cam2:[3.1,1.22,4.5],look:[1.9,0.55,1.6]},                                   // 5つ目の台座
    {t:ST(54),...TWV},
    {t:ST(56),cam:[-1.9,0.95,0.9],cam2:[-1.5,1.15,2.2],look:[-3.0,0.55,-1.3]},                             // 夜の交番：ゆっくり引く
  ];
  const showPlaza=(s<ST(16)||s>=ST(51))&&!covered;
  const ending=s>=ST(51);
  const pTime=ending?(s>=ST(55)?'night':'golden'):plazaTime;
  const unveil=ez(f,SF(52)+20,SF(52)+50);const fifth=ez(f,SF(53)+30,SF(53)+60);const tag15=ez(f,SF(15)+12,SF(15)+30);
  const scene=(from:number,to:number,el:any)=>f>=from-1&&f<to+1&&!covered?<Sequence from={from} durationInFrames={to-from}>{el}</Sequence>:null;
  return <AbsoluteFill style={{background:'#14244f'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z22f/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP22_DUR}/>
    {showPlaza&&<AbsoluteFill><Plaza2 base={0} Lt={(n)=>ST(n)} time={pTime as any} more={more} lights={pTime==='night'?nightLights:[]} unveil={unveil} fifth={fifth} tag15={tag15}>
      {pTime==='night'&&!ending&&<NightBits f={f} c13={c13}/>}
      {s>=ST(55)&&<group position={[-2.55,0,-0.7]}><StonePedestal w={0.3} h={0.32}><PrizeTrophy s={0.38} shade={false}/></StonePedestal><NetBall f={f} p={[0.3,0.55+0.02*Math.sin(f*0.05),0.1]} s={0.07}/>
        <pointLight position={[0.3,0.9,0.7]} intensity={2.5} distance={2.2} decay={1.2} color="#fff0c8"/></group>}
    </Plaza2></AbsoluteFill>}
    {scene(SF(16),SF(23),<StationScene/>)}
    {scene(SF(23),SF(30),<CivicScene/>)}
    {scene(SF(30),SF(39),<LabScene/>)}
    {scene(SF(39),SF(44),<CampusScene/>)}
    {scene(SF(44),SF(51),<PortScene/>)}
    <Veil a={veil}/>
    {dim>0&&<AbsoluteFill style={{background:`rgba(20,36,79,${(dim*0.85).toFixed(3)})`}}/>}
    <TextRoot>
      {at(1)&&<Hook2 t={t(1)}/>}
      {at(2)&&<Duo t={t(2)-30}/>}
      {at(3)&&<Counter3 t={t(3)}/>}
      {at(10)&&<LeanDef t={t(10)-6}/>}
      {at(13)&&f>c13+40&&<Claims t={f-c13-40} base={0}/>}
      {at(15)&&f<SF(15)+150&&<Pace t={t(15)}/>}
      {at(18)&&<Years t={t(18)}/>}
      {at(19)&&<Solved t={t(19)}/>}
      {at(21)&&<Mapper t={t(21)}/>}
      {at(22)&&<FirstWho t={t(22)}/>}
      {at('22b')&&<Lesson t={t('22b')}/>}
      {at('22c')&&<Hanamaru t={t('22c')}/>}
      {at(25)&&<PersonQ t={t(25)} src="ep22ph/yaghi.jpg" name="オマール・ヤギー" role="2025年 ノーベル化学賞" quote="手柄は、AIを作った人に行くだろう" credit="Christopher Michel / Wikimedia Commons（CC BY-SA 2.0 DE）"/>}
      {at(26)&&<Plan2050 t={t(26)}/>}
      {at(27)&&<Form t={t(27)}/>}
      {at(28)&&<Team t={t(28)}/>}
      {at(29)&&<Spend t={t(29)}/>}
      {at('29c')&&<Authors t={t('29c')}/>}
      {at(32)&&<NoPrize t={t(32)}/>}
      {at(35)&&<PersonQ t={t(35)} name="マイケル・レヴィット" role="2013年 ノーベル化学賞" quote="10年以内に、実験はすべて自動になる"/>}
      {at(36)&&<AutoLab t={t(36)}/>}
      {at(37)&&<Ad t={t(37)}/>}
      {at('37b')&&<Gap t={t('37b')}/>}
      {at(38)&&<OneLine t={t(38)}/>}
      {at(40)&&<Cand t={t(40)-10} no="4人目" name="読む人" c={RED}/>}
      {at(44)&&<Explainer t={t(44)}/>}
      {(at(45)||at('45b'))&&s<ST('45b')&&<Three t={t(45)} base={[0,Math.round(3.4*FPS),Math.round(6.6*FPS)]}/>}
      {at('45b')&&<Exam t={t('45b')}/>}
      {at(47)&&<Unknown t={t(47)}/>}
      {at(49)&&<PersonQ t={t(49)} name="ゴ・バオ・チャウ" role="2010年 フィールズ賞" quote="AIの答えは、自然の一部として調べればいい"/>}
      {at(50)&&<Age t={t(50)}/>}
      {at(53)&&<You t={t(53)}/>}
      {at(54)&&<Subscribe t={t(54)}/>}
      {at(56)&&<Zero t={t(56)}/>}
      <Board f={f} a={KB[0][0]} b={KB[0][1]}><BoardBBC t={f-KB[0][0]}/></Board>
      <Board f={f} a={KB[1][0]} b={KB[1][1]} bg="#fff8e6"><BoardQuote t={f-KB[1][0]}/></Board>
      <Board f={f} a={KB[2][0]} b={KB[2][1]} bg="#eef3fb"><BoardDoors t={f-KB[2][0]}/></Board>
      <Board f={f} a={KB[3][0]} b={KB[3][1]}><BoardMemo t={f-KB[3][0]}/></Board>
      <Board f={f} a={KB[4][0]} b={KB[4][1]} bg="#fff8e6"><BTravesty t={f-KB[4][0]}/></Board>
      <Board f={f} a={KB[5][0]} b={KB[5][1]} bg="#eef3fb"><BQuiz t={f-KB[5][0]} ans={ez(f,c13,c13+12)}/></Board>
      <Board f={f} a={KB[6][0]} b={KB[6][1]}><BRules t={f-KB[6][0]}/></Board>
      <Board f={f} a={KB[7][0]} b={KB[7][1]} bg="#f4effa"><BPalladium t={f-KB[7][0]}/></Board>
      <Board f={f} a={KB[8][0]} b={KB[8][1]}><BUSPTO t={f-KB[8][0]}/></Board>
      <Board f={f} a={KB[9][0]} b={KB[9][1]} bg="#fff8e6"><BNature t={f-KB[9][0]}/></Board>
      <Board f={f} a={KB[10][0]} b={KB[10][1]}><BNPR t={f-KB[10][0]}/></Board>
      <Board f={f} a={KB[11][0]} b={KB[11][1]} bg="#fff8e6"><BCredit t={f-KB[11][0]}/></Board>
      <Board f={f} a={KB[12][0]} b={KB[12][1]} bg="#f4effa"><BRank t={f-KB[12][0]}/></Board>
      <Board f={f} a={KB[13][0]} b={KB[13][1]}><BRubin t={f-KB[13][0]}/></Board>
      <Board f={f} a={KB[14][0]} b={KB[14][1]} bg="#fff8e6"><BTao t={f-KB[14][0]}/></Board>
      <Board f={f} a={KB[15][0]} b={KB[15][1]}><BLaw t={f-KB[15][0]}/></Board>
      {/* 章の見出し */}
      <ChapterTitle t={t(16)} no="1人目の候補" title="人間"/>
      <ChapterTitle t={t(23)} no="2人目の候補" title="AI"/>
      <ChapterTitle t={t(30)} no="3人目の候補" title="会社"/>
      <ChapterTitle t={t(39)} no="最後の候補" title="？？？"/>
      <ChapterTitle t={t(44)} no="この先の未来" title="説明係の時代"/>
      {/* 右上の定点：持ち主の候補 */}
      {f>SF(7)+Math.round(6.2*FPS)&&dim<0.5&&!at(54)&&<OwnersF t={f-SF(7)-Math.round(6.2*FPS)} open={ch<=1?0:ch===2?1:ch===3?2:ch===4?3:s>=ST(40)?4:3} lit={ch>=2&&ch<=5?ch-2:-1}
        q={[...(s>ST(22)?[0]:[]),...(s>ST(29)?[1]:[]),...(s>ST(38)?[2]:[]),...(s>ST(51)&&s<ST(52)?[3]:[])]}/>}
      {m.d[0]&&<DateTag date={m.d[0]} sub={m.d[1]}/>}
      {m.k&&dim<0.5&&<KindTab kind={m.k} src={m.src} t={t(id)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp22=()=>(<Composition id="Ep22" component={Ep22Full} durationInFrames={EP22_DUR} fps={FPS} width={1920} height={1080}/>);
