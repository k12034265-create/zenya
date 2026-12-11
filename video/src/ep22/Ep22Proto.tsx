// ep22「100万ドルは誰のもの」冒頭1分の試作（台本v1の1・2・4〜9行。3行は本編の1章へ移した）
// 方針C：題材に合う時間帯の屋外ジオラマを物で埋める3D＋数字・原文・札は2Dで重ねる。
// 舞台：夕方（金色の時間）の大学の広場（1〜7行）→ 夜の図書館の前、ビルより高い紙の塔（8〜9行）。見本は ep22/見本 A1・A2。
// 2段階：既存の部品で組む（人・木・施設・町）→ 目立つ物を精密版に作り直す（PrizeKit：トロフィー・石の台座・紙の塔・舞う紙・金貨の山）。
// 時間はすべて useCurrentFrame から。影は形を決めた Shade。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {TOWN,Person,Bench,StreetLamp,Bush,Crowd} from '../TownKit';
import {Sitter} from '../LifeKit';
import {Maple,Ginkgo,Cypress} from '../NatureKit';
import {Library,Museum,Church,PoliceBox,CityHall,GlassOffice} from '../CivicKit';
import {PillBottle} from '../SciKit';
import {Gears} from '../AIKit';
import {AiNet2} from '../AiNet2';
import {TimeStage,LampGlow,TimeOfDay} from '../SkyKit';
import {TownDiorama} from '../TownSetKit';
import {PrizeTrophy,StonePedestal,PaperTower,FlyingSheets,CoinPile} from '../PrizeKit';
import {Ladder} from '../PropKit';
import {PersonCard,PaperCard,KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {shotAt,Shot,ez,mix,NetBall,paper,SUBC,COL,io,Veil,NAVY,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP22P_DUR=Math.ceil(T.total*FPS);
export const LN=T.lines;
const LI=(n:number)=>LN.find(l=>l.n===n)!;
export const S=(n:number)=>Math.round(LI(n).start*FPS);
const L=(n:number)=>LI(n).start;
const sec=(f:number)=>f/FPS;

// ======================= 場面1：夕方の大学の広場（1〜7行） =======================
// 色の組み：空＝青→金の地平／地面＝石畳の生成り・芝の黄緑／主役＝金のトロフィー／差し色＝赤いリボン。木は紅葉と銀杏。
export const MATH=[-1.05,0,0.55];   // 数学者（トロフィーへ手をのばす）
export const AI0=[1.15,1.35,0.45];   // アカツキ（右から）
const OLD=[2.5,0,2.0];        // 薬の袋を持つお年寄り
export const Plaza:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS;
  const shots:Shot[]=[
    {t:0,cam:[0.55,0.32,2.7],cam2:[0.45,0.3,2.25],look:[0,1.35,0],side:1},                    // 寄り：下から見上げるトロフィー
    {t:4.4,cam:[3.4,4.6,9.2],cam2:[2.8,4.1,8.2],look:[0,0.8,-1],side:1},                      // 遠景：夕方の広場と大学の建物
    {t:L(2),cam:[0,1.45,4.3],cam2:[0,1.4,3.7],look:[0,1.05,0]},                               // 中景：左右から手がのびる
    {t:L(4),cam:[1.6,3.2,6.4],cam2:[1.2,3.0,5.9],look:[0,0.8,0]},                             // 遠景（全画面の報告の後ろ）
    {t:L(5),cam:[-2.5,1.15,3.5],cam2:[-2.2,1.15,3.15],look:[0,1.25,0],side:1},                 // 中景：数学者の肩ごしにトロフィー
    {t:L(6),cam:[0.4,5.2,8.2],cam2:[0.4,6.4,10.6],look:[0,0.5,-9],side:1},                    // 遠景：広場の向こうの町へ
    {t:L(6)+3.6,cam:[3.6,1.2,-7.2],cam2:[2.9,1.2,-7.4],look:[-0.5,0.5,-10.8],side:1},          // 中景：町の通りの車
    {t:L(7),cam:[0,0.95,3.0],cam2:[0,2.6,4.8],look:[0,1.35,0],side:1},                        // 中景→引き：トロフィーから上がる（右に4人の候補）
    {t:L(7)+5.0,cam:[-1.2,1.05,1.3],cam2:[-1.0,1.0,1.1],look:[-3.4,0.55,-2.0],side:1},         // 中景：広場の隅の交番
  ];
  const {cam,look}=shotAt(shots,s);
  // 2行：両側から手をのばし、途中で止まる（数学者は指さし、アカツキは寄ってきて止まる）
  const reach=ez(f,F(L(2)+0.2),F(L(2)+1.6));
  const ai=mix([2.6,1.6,0.9],AI0,ez(f,F(L(2)-0.8),F(L(2)+1.4)));
  const lift=ez(f,F(L(7)+0.3),F(L(7)+3.0));
  const TREES=useMemo(()=>{const a:number[][]=[];for(let i=0;i<16;i++){const ang=i/16*Math.PI*2+0.2;const d=5.2+((i*37)%10)/10*0.9;a.push([Math.cos(ang)*d*1.2,0,Math.sin(ang)*d*0.75-0.6,i]);}
    return a.filter(q=>q[2]<4.2&&!(Math.abs(q[0]+3.4)<1.0&&Math.abs(q[2]+2.0)<1.0));},[]);
  return <TimeStage time="golden" cam={cam} look={look} fov={38} tag="夕方の大学の広場" ground="#9db56b">
    {/* 石畳の広場（丸）と外周の小道 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]} userData={{lintSkip:true}}><circleGeometry args={[3.4,72]}/><meshStandardMaterial color="#d9cdb4" roughness={0.95}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.010,0]} userData={{lintSkip:true}}><ringGeometry args={[1.0,1.08,72]}/><meshStandardMaterial color="#b9ab90" roughness={0.95}/></mesh>
    {/* 主役：石の台座の上の100万ドルのトロフィー（精密版）。7行で少し持ち上がって光る */}
    {/* トロフィーを前から照らす光（夕日が逆光なので、金が茶色く沈まないように） */}
    <pointLight position={[0.5,1.9,1.7]} intensity={5+3*lift} distance={4.5} decay={1.2} color="#fff1cc"/>
    <pointLight position={[0.3,0.95,1.3]} intensity={3} distance={2.5} decay={1.2} color="#ffe6b0"/>
    <StonePedestal at={[0,0,0]} w={0.62} h={0.62}>
      <PrizeTrophy s={1} shade={false}/>
    </StonePedestal>
    <CoinPile at={[0.62,0,0.5]} r={0.2} n={34}/>
    <CoinPile at={[-0.55,0,-0.62]} r={0.16} n={24} seed={5}/>
    {/* 数学者（ツイードの上着・眼鏡）：トロフィーを指さして手をのばす */}
    <Person at={MATH} rotY={Math.atan2(-MATH[0],-MATH[2])} s={1.15} cloth="#8a6a4a" pants="#3b3a44" hair={TOWN.HAIR[1]} glasses face={s>L(4)?'flat':'open'} pose={reach>0.05?'point':'none'}/>
    {/* アカツキ（AI）：右から寄ってきて止まる */}
    {s>L(2)-1.0&&<NetBall f={f} p={ai} s={0.26}/>}
    {/* 見物の人たち（後ろの列はトロフィーの方を向く） */}
    <Crowd n={8} cols={4} at={[-0.4,0,-2.4]} rotY={0} s={1.05} seed={7} t={f*0.05}/>
    {/* 家族（親子）と薬の袋のお年寄り */}
    <Person at={[-2.55,0,1.9]} rotY={Math.atan2(2.55,-1.9)} s={1.12} cloth="#5fa8d3" pants="#34425a" hair={TOWN.HAIR[0]} skirt="#3f5f8a" hairStyle="long" face="smile"/>
    <Person at={[-2.15,0,2.15]} rotY={Math.atan2(2.15,-2.15)} s={1.12} kid cloth="#f2c14e" hair={TOWN.HAIR[2]} face="happy"/>
    <Person at={OLD} rotY={Math.atan2(-OLD[0],-OLD[2])} s={1.12} old bag cloth="#7f8fa6" face="flat"/>
    {/* 外周の小道を同じ向き（左回り）に歩く学生。向きは円の接線 */}
    {[0,1,2,3].map(i=>{const th=f*0.004+base*0.12+i*Math.PI*2/4+0.4;const R=4.0;const x=Math.cos(th)*R,z=Math.sin(th)*R*0.75-0.3;const dx=-Math.sin(th)*R,dz=Math.cos(th)*R*0.75;
      return <Person key={i} at={[x,0,z]} rotY={Math.atan2(dx,dz)} s={1.1} walk={f*0.2+i} cloth={['#e0604f','#6fbf8a','#8c6bc7','#5fa8d3'][i]} hair={TOWN.HAIR[(i+1)%4]} skin={TOWN.SKIN[i%3]} face="smile" bag={i===1}/>;})}
    <Bench at={[2.9,0,-0.9]} rotY={-Math.PI/2}/>
    {/* 広場の隅の交番（たとえの伏線）。正面は広場の方 */}
    <PoliceBox at={[-3.4,0,-2.0]} rotY={0.5} glow={0.4}/>
    {/* 大学の古い建物 */}
    <Museum at={[-3.6,0,-5.6]} rotY={0.25}/>
    <Library at={[3.4,0,-5.4]} rotY={-0.25}/>
    <Church at={[0.2,0,-6.6]}/>
    <CityHall at={[-6.6,0,-5.4]} rotY={0.6} hour={4}/>
    {/* 紅葉と銀杏、糸杉 */}
    {TREES.map((q,i)=><group key={i} position={[q[0],0,q[2]]} rotation={[0.01*Math.sin(f*0.06+i),0,0.015*Math.sin(f*0.05+i*1.7)]}>
      {i%4===0?<Cypress at={[0,0,0]} s={0.9}/>:i%2?<Maple at={[0,0,0]} s={0.95} seed={i}/>:<Ginkgo at={[0,0,0]} s={0.95} seed={i}/>}</group>)}
    {[[-5.4,0,0.9],[5.5,0,0.7],[-1.9,0,-3.6],[2.0,0,-3.6]].map((q,i)=><Bush key={i} at={q} seed={i}/>)}
    {/* 舞う紙（1行：答えの紙が風に舞う） */}
    <FlyingSheets at={[0,1.4,0]} n={14} t={s} spread={1.6} rise={2.2} o={0.9}/>
    {/* 広場の外の町（夕方） */}
    <TownDiorama s={s} time="golden"/>
  </TimeStage>;};

// ======================= 場面2：夜の図書館の前、紙の塔（8〜9行） =======================
// 色の組み：空＝藍／地面＝濡れた石の青灰／主役＝白い紙の塔／差し色＝窓と街灯の橙。
const LAMP2=[[-3.2,0,1.6],[3.6,0,1.8],[-1.4,0,3.4],[1.8,0,3.6]];
export const PaperNight:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS;
  const shots:Shot[]=[
    {t:L(8),cam:[-5.2,2.2,9.0],cam2:[-4.4,2.4,8.0],look:[0.6,2.6,-2]},                      // 遠景：夜の図書館とビルより高い紙の塔
    {t:L(8)+5.6,cam:[-1.4,0.9,3.6],cam2:[-1.2,1.0,3.2],look:[1.6,1.5,-1.4],side:1},          // 中景：塔の足もと（右に7つの扉）
    {t:L(9),cam:[1.2,0.7,3.2],cam2:[1.1,1.0,2.9],look:[2.2,5.5,-1.6],side:1},                 // 下から：塔を見上げる（右に人物）
    {t:L(9)+6.2,cam:[-2.6,6.6,4.6],cam2:[-2.2,7.0,4.0],look:[2.2,5.8,-1.6],side:1},           // 高い所：塔のてっぺんのアカツキ（右にメモ）
  ];
  const {cam,look}=shotAt(shots,s);
  const grow=0.55+0.45*ez(f,F(L(8)+0.5),F(L(9)+4));
  const top=6.4*grow;
  const lights=[...LAMP2.map(q=>[q[0]+0.26*(q[0]<0?1:-1),1.6,q[2],1,2.6,4.2]),[0,1.4,-2.2,1,3.0,4.5]];
  return <TimeStage time="night" cam={cam} look={look} fov={40} tag="夜の図書館と紙の塔" ground="#33404f" lights={lights}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0.6]} userData={{lintSkip:true}}><planeGeometry args={[12,6]}/><meshStandardMaterial color="#56627a" roughness={0.55} metalness={0.15}/></mesh>
    {/* 図書館（既存の部品を2倍）と、その横の紙の塔（精密の新部品） */}
    <group scale={2}><Library at={[-0.8,0,-1.6]} glow={1}/></group>
    <PaperTower at={[2.2,0,-1.6]} h={6.4} w={1.7} grow={grow} ledges={[0.3,0.62]}/>
    <Ladder at={[2.2,0,-0.75]} n={10} lean={0.18}/>
    {/* てっぺんのアカツキと、舞い上がる紙 */}
    <NetBall f={f} p={[2.2,top+0.55,-1.6]} s={0.36}/>
    <FlyingSheets at={[2.2,top-0.6,-1.6]} n={26} t={s} spread={1.4} rise={2.6}/>
    {/* 見上げる人たち・階段で読む人 */}
    <Person at={[0.6,0,1.2]} rotY={Math.atan2(1.6,-2.8)} s={1.15} cloth="#3f6fb5" pants="#2b3242" hair={TOWN.HAIR[0]} face="surprised" glasses/>
    <Person at={[1.3,0,1.75]} rotY={Math.atan2(0.9,-3.3)} s={1.12} cloth="#c76b5a" skirt="#3b3a52" hairStyle="long" hair={TOWN.HAIR[1]} face="open" pose="phone"/>
    <Person at={[3.6,0,0.9]} rotY={Math.atan2(-1.4,-2.5)} s={1.12} cloth="#6fbf8a" hair={TOWN.HAIR[2]} face="flat" pose="think"/>
    <Sitter at={[-2.2,0.255,1.2]} rotY={0.3} s={1.1} cloth="#8c6bc7" pants="#2b3242" hair={TOWN.HAIR[3]} seatPose="book" face="flat"/>
    <Bench at={[-2.2,0,1.2]} rotY={0.3}/>
    {LAMP2.map((q,i)=><group key={i}><StreetLamp at={q} rotY={q[0]<0?0:Math.PI} on/><LampGlow at={[q[0]+0.26*(q[0]<0?1:-1),0,q[2]]} h={1.57}/></group>)}
    {[[-5.0,0,-2.6],[5.4,0,-2.2],[-5.6,0,0.6],[5.8,0,1.0]].map((q,i)=><Maple key={i} at={q} s={1.0} seed={i+3}/>)}
    <TownDiorama s={s} time="night"/>
  </TimeStage>;};

// ======================= v2：広場に固定、1行に1つの出来事（KOH 2026-12-11「ジオラマ一覧にしない」） =======================
// 舞台は夕方の大学の広場だけ。カメラは起きていることを追う。行ごとの出来事は 05_冒頭1分_画面で起きること表_v2.md。
// 3Dの文字札（canvas の板。動かさない）
const texCache:Record<string,THREE.CanvasTexture>={};
export const labelTex=(text:string,bg='#fbf6ea',fg='#14284b',w=256,h=96)=>{const k=text+bg+fg+w+h;if(texCache[k])return texCache[k];const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d')!;
  g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(6,6,c.width-12,c.height-12);
  g.fillStyle=fg;g.font=`900 ${Math.round(h*1.1)}px "Noto Sans CJK JP","Noto Sans JP",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,c.width/2,c.height/2+4);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;texCache[k]=t;return t;};
export const Plate:React.FC<{at:number[],w:number,h:number,text:string,bg?:string,fg?:string,rotY?:number}>=({at,w,h,text,bg,fg,rotY=0})=>
  <mesh position={at as any} rotation={[0,rotY,0]} userData={{allowSink:true}}><planeGeometry args={[w,h]}/><meshStandardMaterial map={labelTex(text,bg,fg,256,Math.round(256*h/w))} roughness={0.8}/></mesh>;
// 吊り札（細い棒＋札）：「発見者：？」
export const HangTag:React.FC<{at:number[],text:string,f:number,k:number}>=({at,text,f,k})=>k<=0.01?null:<group position={at as any} scale={k} userData={{float:true,lintSkip:true}}>
  <mesh position={[0,0.16,0]} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[0.004,0.004,0.32,6]}/><meshStandardMaterial color="#6a5a48"/></mesh>
  <group rotation={[0,0,0.05*Math.sin(f*0.08)]}><Plate at={[0,-0.06,0]} w={0.42} h={0.16} text={text} bg="#fff6dc" fg="#b23a2e"/></group></group>;
// せり上がる台座：k 0→1 で地面から出てくる（地面より下は見えない）
export const Rise:React.FC<{at:number[],k:number,children:any}>=({at,k,children})=>k<=0.001?null:<group position={[at[0],(k-1)*0.9,at[2]]}>{children}</group>;
// 布をかけた台座の上（4人目の候補：まだ見せない）
export const Veiled:React.FC=()=><group>
  <mesh position={[0,0.15,0]} scale={[1,1.25,1]} userData={{allowSink:true}}><sphereGeometry args={[0.2,24,16,0,Math.PI*2,0,Math.PI*0.62]}/><meshStandardMaterial color="#8c2f3a" roughness={0.85}/></mesh>
  <mesh position={[0,0.03,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.2,0.26,0.06,24]}/><meshStandardMaterial color="#7a2733" roughness={0.85}/></mesh></group>;
export const PRIMES=[2,3,5,7,11,13,17,19,23,29,31,37];
export const CANDX=[-1.5,-0.5,0.5,1.5];const CANDZ=1.75;
// 本番（Ep22Full）からも使う：Lt＝行の開始秒（本番の時間割）、time＝時間帯、more＝後ろに足すショット、children＝場面に足す物、lights＝夜の灯り
export const Plaza2:React.FC<{base:number,Lt?:(n:number|string)=>number,time?:TimeOfDay,more?:Shot[],lights?:number[][],children?:any,unveil?:number,fifth?:number,tag15?:number}>=({base,Lt,time='golden',more=[],lights=[],children,unveil=0,fifth=0,tag15=0})=>{
  const L=(n:number|string)=>Lt?Lt(n):LI(Number(n)).start;
  const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS;
  const tw=[1.95,0,-1.35];const TOWER_H=7.0;
  // カメラは露骨に動かさない（KOH「露骨なカメラワークはやめて、情報が命」）：大きな回り込み・急なクレーン・場所の移動はしない。
  // 1カットの中はゆっくり横に流れる・寄る・物の変化を少し追う。切り替えはカット
  const MAIN={cam:[-0.6,1.45,5.0],cam2:[0.4,1.38,4.5],look:[0,0.85,0]};
  const TOWER={cam:[-1.9,2.5,10.4],cam2:[-1.0,2.7,9.8],look:[0.9,2.6,-1.4]};
  const shots:Shot[]=[
    {t:0,cam:[0.6,0.7,3.0],cam2:[-0.1,0.68,2.75],look:[0,1.25,0],side:1},   // 1：トロフィーの寄り（右に答えの札）
    {t:L(2),...MAIN,side:1},                                                // 2：広場のトロフィーとアカツキ
    {t:L(3),...TOWER,look:[0.9,1.6,-1.4],look2:[0.9,3.0,-1.4],side:1},                                               // 3：紙の塔が伸びる（右にカウンター）
    {t:L(4),...TOWER},                                                      // 4・5：板の後ろ（3Dは止める）
    {t:L(6),...MAIN},                                                       // 6：台座が2つせり上がる
    {t:L(7),cam:[0.7,1.6,6.2],cam2:[-0.3,1.5,5.6],look:[0,0.7,0.8]},             // 7：手前に4つの台座
    {t:L(8),cam:[-0.5,6.0,6.4],cam2:[0.4,5.7,5.9],look:[0,0,0.9]},               // 8：上から、石畳に素数が灯る
    {t:L(9),...TOWER,side:1},                                               // 9：塔の上から紙が舞い降りる
    ...more,
  ];
  const {cam,look}=shotAt(shots,s);
  // 2行：歩いてきて止まる
  const walkM=ez(f,F(L(2)-0.2),F(L(2)+1.8));const mpos=mix([-3.3,0,1.4],MATH,walkM);const walking=walkM>0.01&&walkM<0.99;
  const reach=ez(f,F(L(2)+1.7),F(L(2)+2.5));
  const aiIn=ez(f,F(L(2)-0.2),F(L(2)+2.0));
  const aiP=[1.05,1.45+0.04*Math.sin(f*0.05),-0.25];
  // 3行：紙が噴き出して塔になる
  const grow=ez(f,F(L(3)+0.3),F(L(3)+6.8));
  // 6行：台座2つ、7行：台座4つ（1つずつ）
  const r6=[ez(f,F(L(6)+0.6),F(L(6)+1.6)),ez(f,F(L(6)+2.4),F(L(6)+3.4))];
  const tag6=ez(f,F(L(6)+4.0),F(L(6)+4.8));
  const r7=CANDX.map((_,i)=>ez(f,F(L(7)+2.6+i*0.55),F(L(7)+3.4+i*0.55)));
  const lit7=CANDX.map((_,i)=>ez(f,F(L(7)+3.4+i*0.55),F(L(7)+3.8+i*0.55)));
  // 8行：素数が1つずつ灯る
  const pk=Math.max(0,Math.min(PRIMES.length,(s-L(8)-0.6)/0.42));
  // 9行：4枚の紙が塔のてっぺんから舞い降りる
  const fall=[0,1,2,3].map(i=>ez(f,F(L(9)+0.8+i*0.5),F(L(9)+4.4+i*0.5)));
  // 1行：金貨がこぼれる（宙の金貨は落ちている間だけ）
  const coinT=s-1.6;
  const TREES=useMemo(()=>{const a:number[][]=[];for(let i=0;i<16;i++){const ang=i/16*Math.PI*2+0.2;const d=5.2+((i*37)%10)/10*0.9;a.push([Math.cos(ang)*d*1.2,0,Math.sin(ang)*d*0.75-0.6,i]);}
    return a.filter(q=>q[2]<1.6&&!(Math.abs(q[0]-4.0)<1.6&&Math.abs(q[2]+3.6)<1.2));},[]);
  return <TimeStage time={time} cam={cam} look={look} fov={38} tag={"大学の広場v2 "+time} ground={time==="night"?"#5d7a52":"#9db56b"} lights={lights}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]} userData={{lintSkip:true}}><circleGeometry args={[3.4,72]}/><meshStandardMaterial color="#d9cdb4" roughness={0.95}/></mesh>
    <pointLight position={[0.5,1.9,1.7]} intensity={6} distance={4.5} decay={1.2} color="#fff1cc"/>
    <pointLight position={[0.3,0.95,1.3]} intensity={3} distance={2.5} decay={1.2} color="#ffe6b0"/>
    <StonePedestal at={[0,0,0]} w={0.62} h={0.62}><PrizeTrophy s={1} shade={false}/></StonePedestal>
    <CoinPile at={[0.62,0,0.5]} r={0.2} n={34}/>
    <CoinPile at={[-0.55,0,-0.62]} r={0.16} n={24} seed={5}/>
    {coinT>0&&coinT<3.2&&[0,1,2,3,4,5].map(i=>{const tt=coinT-i*0.35;if(tt<0||tt>0.9)return null;const k=tt/0.9;const sx=i%2?1:-1;
      return <mesh key={i} position={[sx*(0.2+0.3*k),1.45-1.4*k*k,0.25+0.2*k]} rotation={[tt*9,0,tt*5]} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[0.045,0.045,0.01,20]}/><meshStandardMaterial color="#e2b347" metalness={0.35} roughness={0.3} emissive="#e2b347" emissiveIntensity={0.2}/></mesh>;})}
    {/* 数学者：トロフィーの左に立って見上げている（歩いて入る・手をのばすなどの目立つ演技はしない） */}
    <Person at={[-1.0,0,0.45]} rotY={Math.atan2(1.0,-0.45)} s={1.15} cloth="#8a6a4a" pants="#3b3a44" hair={TOWN.HAIR[1]} glasses face="open"/>
    {/* アカツキ（AI）：トロフィーの右に浮かぶ */}
    <NetBall f={f} p={aiP} s={0.2}/>
    {/* 3行：紙の塔（アカツキから紙が噴き出す） */}
    {grow>0.001&&<PaperTower at={tw} h={TOWER_H} w={1.3} grow={grow} ledges={[0.3,0.62]}/>}
    {s>L(3)&&s<L(4)+0.5&&<FlyingSheets at={[1.3,1.2,-0.6]} n={22} t={s} spread={0.7} rise={TOWER_H*grow}/>}
    {/* 6行：薬と車の部品の台座 */}
    <Rise at={[-1.25,0,-0.35]} k={r6[0]}><StonePedestal w={0.34} h={0.45}><group scale={2.6}><PillBottle open={false}/></group></StonePedestal><HangTag at={[0.24,0.62,0.16]} text="発見者：？" f={f} k={tag6}/></Rise>
    <Rise at={[1.25,0,-0.35]} k={r6[1]}><StonePedestal w={0.34} h={0.45}><group scale={0.42} position={[0,0,0]}><Gears t={s}/></group></StonePedestal><HangTag at={[-0.24,0.62,0.16]} text="発見者：？" f={f} k={tag6}/></Rise>
    {/* 7行：持ち主の候補の台座4つ（4つ目は布がかかったまま） */}
    {CANDX.map((x,i)=><Rise key={i} at={[x,0,CANDZ]} k={r7[i]}><StonePedestal w={0.4} h={0.5} color={i===3?'#c9bfa8':'#d6ccb8'}>
      {i===3?(unveil>0.5?<Person at={[0,0,0]} s={0.55} cloth="#5f7fb0" pants="#2b3242" hair={TOWN.HAIR[2]} hairStyle="long" pose="readBook" face="smile"/>:<group scale={[1,1-unveil*0.9,1]}><Veiled/></group>):i===1?<group position={[0,0.3,0]} userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0,0,0]} s={0.16}/></group>:i===0?<Person at={[0,0,0]} s={0.55} cloth="#8a6a4a" pants="#3b3a44" hair={TOWN.HAIR[1]} glasses face="smile"/>:<group scale={0.22}><GlassOffice at={[0,0,0]} h={2.4}/></group>}
    </StonePedestal><Plate at={[0,0.27,0.2015]} w={0.34} h={0.12} text={['人間','AI','会社',unveil>0.5?'読む人':'？？？'][i]} fg={i===3?'#b23a2e':'#14284b'}/>
      {lit7[i]>0&&<pointLight position={[0,1.6,0.4]} intensity={3*lit7[i]} distance={2.2} decay={1.2} color="#fff4d0"/>}</Rise>)}
    {/* 結び：5つ目の空の台座（あなた） */}
    <Rise at={[2.5,0,CANDZ]} k={fifth}><StonePedestal w={0.4} h={0.5} color="#e6dcc4"/><Plate at={[0,0.27,0.2015]} w={0.34} h={0.12} text="あなた" fg="#b23a2e"/>
      {fifth>0.5&&<pointLight position={[0,1.6,0.4]} intensity={3} distance={2.2} decay={1.2} color="#fff4d0"/>}</Rise>
    {/* 1章の終わり：トロフィーの台座に「落とし物」の荷札 */}
    <HangTag at={[0.36,0.5,0.34]} text="落とし物" f={f} k={tag15}/>
    {/* 8行：石畳に素数が灯る（手前からトロフィーへ） */}
    {s>L(8)&&s<L(10)&&PRIMES.map((p,i)=>{if(i>=pk)return null;const a=Math.min(1,pk-i);const th=-Math.PI/2+(i-5.5)*0.2;const R=2.6-0.08*i;
      return <group key={i} position={[Math.cos(th+Math.PI)*0+Math.sin(i*0.55)*1.9,0.004,2.9-i*0.2]} userData={{lintSkip:true}}>
        <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[0.22,28]}/><meshBasicMaterial color="#ffd36a" transparent opacity={0.9*a} toneMapped={false}/></mesh>
        <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]} userData={{lintSkip:true}}><planeGeometry args={[0.38,0.29]}/><meshBasicMaterial map={labelTex(String(p),'#ffd36a','#5a3a10',128,96)} transparent opacity={a} toneMapped={false}/></mesh></group>;})}
    {/* 9行：塔のてっぺんから4枚の紙が舞い降りて、トロフィーの前に重なる */}
    {fall.map((k,i)=>k<=0?null:<mesh key={i} position={[mix([tw[0],TOWER_H+0.2],[0.15+i*0.04,0.006+i*0.002],k)[0]+0.5*Math.sin(k*9+i)*(1-k),mix([TOWER_H+0.2],[0.006+i*0.002],k)[0],mix([tw[2]],[0.9+i*0.03],k)[0]]}
      rotation={k<1?[k*7+i,k*5,k*3]:[-Math.PI/2,0,0.2*i]} userData={k<1?{float:true,lintSkip:true}:{allowSink:true,lintSkip:true}}><planeGeometry args={[0.21,0.29]}/><meshStandardMaterial color="#fbf8f0" side={THREE.DoubleSide} roughness={0.9}/></mesh>)}
    {/* 見物の人たち・家族・お年寄り */}
    <Crowd n={8} cols={4} at={[-0.4,0,-2.4]} rotY={0} s={1.05} seed={7} t={f*0.05}/>
    {/* 見物の家族とお年寄り（立って見ているだけ）、ベンチで本を読む学生 */}
    <Person at={[-2.75,0,2.4]} rotY={Math.atan2(2.75,-2.4)} s={1.12} cloth="#5fa8d3" pants="#34425a" hair={TOWN.HAIR[0]} skirt="#3f5f8a" hairStyle="long" face={s>L(7)?'surprised':'smile'}/>
    <Person at={[-2.35,0,2.65]} rotY={Math.atan2(2.35,-2.65)} s={1.12} kid cloth="#f2c14e" hair={TOWN.HAIR[2]} face="happy"/>
    <Person at={[2.8,0,2.4]} rotY={Math.atan2(-2.8,-2.4)} s={1.12} old bag cloth="#7f8fa6" face="flat"/>
    <Sitter at={[3.0,0.255,0.3]} rotY={-Math.PI/2} s={1.1} cloth="#8c6bc7" pants="#2b3242" hair={TOWN.HAIR[3]} seatPose="book" face="flat"/>
    <Bench at={[3.0,0,0.3]} rotY={-Math.PI/2}/>
    <PoliceBox at={[-3.4,0,-1.6]} rotY={0.6} glow={0.4}/>
    <Museum at={[-3.6,0,-5.6]} rotY={0.25}/>
    <CityHall at={[4.0,0,-3.6]} rotY={-0.5}/>
    <Church at={[0.2,0,-6.6]}/>
    <Library at={[-6.4,0,-4.8]} rotY={0.6}/>
    {TREES.map((q,i)=><group key={i} position={[q[0],0,q[2]]} rotation={[0.01*Math.sin(f*0.06+i),0,0.015*Math.sin(f*0.05+i*1.7)]}>
      {i%4===0?<Cypress at={[0,0,0]} s={0.9}/>:i%2?<Maple at={[0,0,0]} s={0.95} seed={i}/>:<Ginkgo at={[0,0,0]} s={0.95} seed={i}/>}</group>)}
    <TownDiorama s={s} time={time}/>
    {children}
  </TimeStage>;};

// 1行目の答え（右の列）：年号が1859→2026へ回る→167年→100万ドル→受け取った人0人のハンコ
export const Hook2:React.FC<{t:number}>=({t})=>{const a=io(t-2,10);const yk=Math.min(1,Math.max(0,(t-6)/40));const y=Math.round(1859+167*(1-Math.pow(1-yk,3)));
  const b=io(t-70,10),st=io(t-170,6);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:CARD_TOP,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'22px 38px'})}}>
      <div style={{display:'flex',alignItems:'baseline',gap:16}}><span style={{fontSize:64,fontWeight:900,fontVariantNumeric:'tabular-nums',color:NAVY}}>{y}年</span>
        <span style={{fontSize:36,fontWeight:900,color:'#d9604f',opacity:io(t-48,8)}}>167年かかった</span></div>
      <div style={{fontSize:120,fontWeight:900,lineHeight:1.05,marginTop:8,color:'#b8862e',opacity:b,transform:`scale(${0.9+0.1*b})`,transformOrigin:'left'}}>100万ドル</div>
      <div style={{position:'relative',height:84,marginTop:8}}>
        <div style={{position:'absolute',left:0,top:0,fontSize:56,fontWeight:900,opacity:st,transform:`scale(${1.6-0.6*st}) rotate(${-4*st}deg)`,transformOrigin:'left center',border:'5px solid #d9604f',color:'#d9604f',padding:'0 16px',borderRadius:10}}>受け取った人：0人</div></div>
    </div></div>;};
// 3行目：行数のカウンターと高さのものさし（右の列）
export const Counter3:React.FC<{t:number}>=({t})=>{const a=io(t,10);const k=Math.min(1,Math.max(0,(t-10)/190));const v=Math.round(17400000*(1-Math.pow(1-k,2)));const h=Math.round(30*k);
  return <div style={{position:'absolute',left:COL.left+20,width:640,top:CARD_TOP,opacity:a,...paper({padding:'22px 34px'})}}>
    <div style={{fontSize:28,fontWeight:800,color:SUBC}}>証明の長さ</div>
    <div style={{fontSize:78,fontWeight:900,fontVariantNumeric:'tabular-nums'}}>{v.toLocaleString('ja-JP')}<span style={{fontSize:40}}>行</span></div>
    <div style={{display:'flex',alignItems:'flex-end',gap:18,marginTop:12}}>
      <div style={{width:26,height:170,background:'rgba(20,40,75,.12)',borderRadius:6,position:'relative'}}><div style={{position:'absolute',bottom:0,left:0,right:0,height:`${k*100}%`,background:'#e2b347',borderRadius:6}}/></div>
      <div><div style={{fontSize:30,fontWeight:800,color:SUBC}}>紙に刷ると</div><div style={{fontSize:72,fontWeight:900,fontVariantNumeric:'tabular-nums'}}>約{h}<span style={{fontSize:40}}>m</span></div>
        <div style={{fontSize:30,fontWeight:900,color:'#d9604f',opacity:io(t-150,10)}}>10階建てのビルほど</div></div></div>
    <div style={{fontSize:20,fontWeight:700,color:'#7a8296',marginTop:10}}>試算：1ページ50行・紙1枚0.09mmで計算</div>
  </div>;};

// ======================= 2Dの札 =======================
// 1行目：答えの1文（右の列）
const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12),b=io(t-150,12);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:CARD_TOP,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'24px 40px'})}}>
      <div style={{fontSize:36,fontWeight:900,color:SUBC}}>167年の難問が解けて3週間</div>
      <div style={{fontSize:118,fontWeight:900,lineHeight:1.05,marginTop:10,color:'#b8862e'}}>100万ドル</div>
      <div style={{fontSize:56,fontWeight:900,marginTop:12,opacity:b}}>受け取った人：<span style={{color:'#d9604f'}}>0人</span></div>
    </div></div>;};

// 2行目：ふたり組（右の列）
export const Duo:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left+30,width:620,top:CARD_TOP,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'22px 34px',textAlign:'center'})}}>
    <div style={{fontSize:28,fontWeight:800,color:SUBC}}>解いたのは</div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:26,marginTop:8}}>
      <div style={{fontSize:66,fontWeight:900}}>人間</div><div style={{fontSize:56,fontWeight:900,color:'#d9604f'}}>＋</div><div style={{fontSize:66,fontWeight:900,color:'#3a6fc0'}}>AI</div></div>
  </div>;};

// 5行目：所長の言葉（右の列）
const Quote:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:CARD_TOP,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'26px 36px'})}}>
    <div style={{fontSize:24,fontWeight:800,color:SUBC}}>クレイ数学研究所 所長（BBCの取材に）</div>
    <div style={{fontSize:30,fontWeight:700,color:'#5a6378',fontStyle:'italic',marginTop:12,lineHeight:1.35}}>“drawn up in a pre-AI era”<br/>“We haven't decided”</div>
    <div style={{fontSize:50,fontWeight:900,lineHeight:1.3,marginTop:14}}>規則は<span style={{color:'#d9604f'}}>AI以前</span>に作られた。<br/>まだ決めていない</div>
  </div>;};

// 6行目：同じ問題が来る所（右の列に2枚）
const Bubbles:React.FC<{t:number}>=({t})=>{const A=[{y:210,at:20,h:'10年後に飲む薬',s:'見つけたのはAI。名前は誰？'},{y:430,at:70,h:'乗る車の部品',s:'設計したのはAI。特許は誰？'}];
  return <>{A.map((b,i)=>{const a=io(t-b.at,10);return <div key={i} style={{position:'absolute',left:COL.left+40,width:580,top:b.y,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'20px 30px'})}}>
    <div style={{fontSize:48,fontWeight:900}}>{b.h}</div><div style={{fontSize:28,fontWeight:700,color:SUBC,marginTop:6}}>{b.s}</div></div>;})}</>;};

// 定点：持ち主の候補（4枚＋受け取った人の数）。big 1＝右の列に大きく、0＝右上の角
export const CANDS=['人間','AI','会社','？？？'];
export const Owners:React.FC<{t:number,big:number,lit:number}>=({t,big,lit})=>{const a=io(t,12);const sc=0.42+0.58*big;
  const x=1920-30-560*0.42+(COL.left+60-(1920-30-560*0.42))*big;const y=22+(200-22)*big;
  return <div style={{position:'absolute',left:x,top:y,transform:`scale(${sc})`,transformOrigin:'left top',opacity:a}}>
    <div style={{...paper({padding:'16px 18px 18px',width:560})}}>
      <div style={{fontSize:30,fontWeight:900,marginBottom:10}}>100万ドルの持ち主の候補</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {CANDS.map((c,i)=>{const on=i===lit;const ai=io(t-12-i*10,8);return <div key={i} style={{height:92,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:46,fontWeight:900,
          background:on?'rgba(255,209,102,.85)':'rgba(255,255,255,.7)',border:`2px solid ${i===3?'#d9604f':'rgba(20,40,75,.25)'}`,color:i===3?'#d9604f':NAVY,opacity:ai,transform:`scale(${0.9+0.1*ai})`}}>{c}</div>;})}
      </div>
      <div style={{fontSize:32,fontWeight:900,marginTop:12,textAlign:'center'}}>受け取った人：<span style={{color:'#d9604f'}}>0人</span></div>
    </div></div>;};

// 8行目：7つの扉（懸賞つきの7問。開いたのは1つ）
const DOORS=[['リーマン\n予想',0],['P対NP\n問題',0],['ナビエ–\nストークス',0],['ヤン–\nミルズ',0],['ホッジ\n予想',0],['BSD\n予想',0],['ポアンカレ\n予想',1]] as const;
const Doors:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:CARD_TOP,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'22px 28px'})}}>
    <div style={{fontSize:30,fontWeight:900}}>100万ドルの懸賞つき「7つの問題」（2000年）</div>
    <div style={{display:'flex',flexDirection:'column',gap:7,marginTop:12}}>
      {DOORS.map(([nm,open],i)=>{const hi=i===0&&t>60;const b=io(t-8-i*5,8);return <div key={i} style={{display:'flex',alignItems:'center',gap:14,height:52,opacity:b}}>
        <div style={{width:34,height:46,borderRadius:'6px 6px 2px 2px',background:open?'#f3e2b8':hi?'#e2b347':'#8a6a4a',border:'2px solid #5a4330',boxShadow:hi?'0 0 14px rgba(226,179,71,.9)':undefined}}/>
        <div style={{fontSize:32,fontWeight:hi?900:800,color:hi?'#b8862e':NAVY}}>{nm}</div>
        {open?<div style={{fontSize:22,fontWeight:800,color:'#2f7d5b'}}>解決（2003年、賞は辞退）</div>:i===0?<div style={{fontSize:22,fontWeight:800,color:'#d9604f',opacity:io(t-60,8)}}>1859年の予想</div>:null}
      </div>;})}
    </div></div>;};


// ======================= 紙芝居の板（大事な情報は3Dにせず、全画面の板で見せる。KOH 2026-12-11） =======================
// 板は右から引き入れ、次の板が来ると左へ抜ける（紙芝居の「抜き」）。下の帯（出典・字幕）と左上の日付は板の外に残す。
export const CARD_TOP=192;
export const BOARD={left:90,right:90,top:96,bottom:200};
export const Board:React.FC<{f:number,a:number,b:number,children:any,bg?:string}>=({f,a,b,children,bg='#fbf6ea'})=>{
  if(f<a-2||f>b+12)return null;const kin=ez(f,a,a+10),kout=ez(f,b,b+10);const x=(1-kin)*1920-kout*1920;
  return <div style={{position:'absolute',left:BOARD.left,right:BOARD.right,top:BOARD.top,bottom:BOARD.bottom,transform:`translateX(${x}px)`,background:bg,borderRadius:18,border:`10px solid ${NAVY}`,boxShadow:'0 18px 50px rgba(0,0,0,.35)',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,backgroundImage:'repeating-linear-gradient(0deg,rgba(120,100,70,.035) 0 2px,transparent 2px 6px)'}}/>
    {children}</div>;};
export const Tag:React.FC<{c:string,children:any}>=({c,children})=><span style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'4px 14px',borderRadius:6}}>{children}</span>;
// 板A：BBCの取材（テレビとマイクの絵＋所長の名札）
export const BoardBBC:React.FC<{t:number}>=({t})=>{const a=io(t-8,10),b=io(t-40,12);
  return <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 70px',gap:60}}>
    <svg width="560" height="440" viewBox="0 0 560 440" style={{flex:'none',opacity:a}}>
      <rect x="20" y="20" width="520" height="320" rx="24" fill="#1d2b4a"/><rect x="44" y="44" width="472" height="272" rx="12" fill="#e9eef7"/>
      <rect x="64" y="64" width="120" height="44" rx="6" fill="#b3262e"/><text x="124" y="96" fontSize="30" fontWeight="900" fill="#fff" textAnchor="middle" fontFamily="sans-serif">BBC</text>
      <circle cx="300" cy="190" r="56" fill="#c9b49a"/><rect x="226" y="246" width="148" height="70" rx="30" fill="#3b4a6b"/>
      <rect x="240" y="350" width="80" height="20" rx="6" fill="#1d2b4a"/><rect x="180" y="370" width="200" height="14" rx="7" fill="#1d2b4a"/>
      <g transform={`translate(430 250) rotate(-18)`}><rect x="-18" y="0" width="36" height="120" rx="12" fill="#2b2f3a"/><circle cx="0" cy="-10" r="34" fill="#5a6378"/></g>
    </svg>
    <div style={{flex:1,opacity:a,transform:`translateY(${(1-a)*20}px)`}}>
      <div style={{display:'flex',gap:12}}><Tag c="#b3262e">BBC News</Tag><Tag c={NAVY}>2026年12月2日</Tag></div>
      <div style={{fontFamily:'Georgia,serif',fontSize:34,fontWeight:700,color:'#1d2b4a',lineHeight:1.3,marginTop:20}}>“AI-assisted mathematician's $1m prize claim leaves institute undecided”</div>
      <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:8}}>（AIと組んだ数学者の100万ドルの請求、研究所は決めかねる）</div>
      <div style={{display:'flex',alignItems:'center',gap:20,marginTop:26}}>
        <div style={{width:150,height:190,borderRadius:10,overflow:'hidden',border:'5px solid #fff',boxShadow:'0 4px 12px rgba(0,0,0,.22)',flex:'none',background:'#d8cdb8'}}><img src={staticFile('ep22ph/bridson.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',transform:'scale(2.05)',transformOrigin:'50% 24%'}}/></div>
        <div><div style={{fontSize:28,fontWeight:800,color:SUBC}}>取材に答えた クレイ数学研究所 所長</div><div style={{fontSize:48,fontWeight:900,color:NAVY}}>マーティン・ブリッドソン</div><div style={{fontSize:16,color:'#7a8296',marginTop:4}}>写真：Duncan.Hull / Wikimedia Commons（CC BY-SA 4.0）</div></div></div>
      <div style={{fontSize:44,fontWeight:900,color:NAVY,lineHeight:1.35,marginTop:22,opacity:b}}>100万ドルを払うかは<span style={{color:'#d9604f'}}>未定</span></div>
    </div></div>;};
// 板B：所長の言葉（引用の板）
export const BoardQuote:React.FC<{t:number}>=({t})=>{const a=io(t-4,10),b=io(t-60,12);
  return <div style={{position:'absolute',inset:0,padding:'60px 110px',display:'flex',flexDirection:'column',justifyContent:'center',opacity:a}}>
    <div style={{fontSize:200,lineHeight:0.6,color:'#e2b347',fontFamily:'serif',fontWeight:900}}>“</div>
    <div style={{fontSize:40,fontWeight:700,color:'#7a8296',fontStyle:'italic'}}>“The rules of the prize were drawn up in a pre-AI era.”　“We haven't decided.”</div>
    <div style={{fontSize:82,fontWeight:900,color:NAVY,lineHeight:1.3,marginTop:26}}>賞の規則は、<span style={{color:'#d9604f'}}>AI以前</span>の時代に作られた。</div>
    <div style={{fontSize:82,fontWeight:900,color:NAVY,lineHeight:1.3,opacity:b}}>まだ、決めていない。</div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:24,textAlign:'right'}}>― クレイ数学研究所 所長 マーティン・ブリッドソン（BBC News、2026年12月2日）</div>
  </div>;};
// 板C：懸賞つきの7つの問題＝7つの扉（開いたのは1つ）
export const BoardDoors:React.FC<{t:number}>=({t})=>{const a=io(t,8);
  return <div style={{position:'absolute',inset:0,padding:'44px 60px',opacity:a}}>
    <div style={{fontSize:46,fontWeight:900,color:NAVY,textAlign:'center'}}>100万ドルの懸賞つき「7つの問題」<span style={{fontSize:30,color:SUBC}}>（2000年）</span></div>
    <div style={{display:'flex',justifyContent:'center',gap:30,marginTop:44}}>
      {DOORS.map(([nm,open],i)=>{const hi=i===0&&t>50;const b=io(t-6-i*4,8);return <div key={i} style={{width:190,textAlign:'center',opacity:b,transform:`translateY(${(1-b)*30}px)`}}>
        <div style={{height:300,borderRadius:'90px 90px 8px 8px',background:open?'#fff4d6':hi?'#e2b347':'#5d7aa6',border:`6px solid ${NAVY}`,position:'relative',boxShadow:hi?'0 0 40px rgba(226,179,71,.95)':undefined,overflow:'hidden'}}>
          {open?<div style={{position:'absolute',inset:0,background:'linear-gradient(90deg,#fffbe8,#ffe9a8)'}}/>:<div style={{position:'absolute',right:24,top:150,width:20,height:20,borderRadius:'50%',background:'#f3d27a'}}/>}
          {open?<div style={{position:'absolute',left:0,top:0,bottom:0,width:60,background:'#5d7aa6',transform:'skewY(-8deg)',transformOrigin:'left'}}/>:null}
        </div>
        <div style={{fontSize:28,fontWeight:900,color:hi?'#b8862e':NAVY,marginTop:14,lineHeight:1.25,height:72,whiteSpace:'pre-line'}}>{nm}</div>
        {open?<div style={{fontSize:22,fontWeight:800,color:'#2f7d5b'}}>解決（2003年）<br/>賞は辞退</div>:i===0?<div style={{fontSize:22,fontWeight:800,color:'#d9604f',opacity:io(t-50,8)}}>1859年の予想</div>:null}
      </div>;})}
    </div></div>;};
// 板D：アルポゲの4ページのメモ（紙の絵＋1文目）
export const BoardMemo:React.FC<{t:number}>=({t})=>{const a=io(t,10),b=io(t-24,14);
  return <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 80px',gap:70,opacity:a}}>
    <div style={{position:'relative',width:440,height:560,flex:'none'}}>
      {[3,2,1,0].map(i=><div key={i} style={{position:'absolute',left:i*16,top:i*14,width:380,height:500,background:'#fff',border:'3px solid #c9c2b2',borderRadius:6,boxShadow:'0 6px 16px rgba(0,0,0,.12)',transform:`rotate(${(i-1.5)*2}deg)`}}>
        {i===0&&<div style={{padding:'40px 34px'}}><div style={{height:16,width:'70%',background:NAVY,borderRadius:4}}/>
          {Array.from({length:12},(_,j)=><div key={j} style={{height:9,width:`${[96,90,84,94,70,92,88,60,95,85,90,50][j]}%`,background:j===0?'#e2b347':'#d8d2c4',borderRadius:4,marginTop:j?14:30}}/>)}</div>}</div>)}
      <div style={{position:'absolute',right:-10,bottom:-6,background:NAVY,color:'#fff',fontWeight:900,fontSize:30,padding:'6px 16px',borderRadius:8}}>4ページ</div>
    </div>
    <div style={{flex:1}}>
      <div style={{display:'flex',gap:12}}><Tag c={NAVY}>2026年11月20日</Tag><Tag c="#2f7d5b">本人のサイト</Tag></div>
      <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:22}}>レヴェント・アルポゲのメモ「Remark」1文目</div>
      <div style={{fontFamily:'Georgia,serif',fontSize:30,fontStyle:'italic',color:'#5a6378',marginTop:10,lineHeight:1.35}}>“I believe I have, working with Claude, discovered a proof of the Riemann Hypothesis.”</div>
      <div style={{fontSize:64,fontWeight:900,color:NAVY,lineHeight:1.3,marginTop:14,opacity:b}}>「Claudeと一緒に、<br/>証明を<span style={{color:'#d9604f'}}>見つけたと思う</span>」</div>
    </div></div>;};

// 字幕
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
const SRC1='クレイ数学研究所・各社報道（2026年11〜12月）';
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={1:{kind:'fact',src:SRC1},2:{kind:'fact',src:'アルポゲのメモ（2026年11月20日）'},3:{kind:'fact',src:'アルポゲの公開したコード（約1,740万行）・高さは試算'},4:{kind:'fact',src:'BBC（2026年12月2日）'},5:{kind:'fact',src:'BBC（2026年12月2日）'},6:{kind:'pred'},7:null,
  8:{kind:'fact',src:'クレイ数学研究所「ミレニアム懸賞問題」（2000年）'},9:{kind:'fact',src:'アルポゲのメモ（2026年11月20日、日本語訳）'}};
const DATE:Record<number,[string,string]>={1:['2026.12.11','いま'],2:['2026.11.20','証明のメモ'],3:['2026.11.20','証明のメモ'],4:['2026.12.2','BBCの取材'],5:['2026.12.2','BBCの取材'],6:['2036?','予測'],7:['2026.12.11','いま'],8:['1859','リーマンの論文'],9:['2026.11.20','証明のメモ']};

// 行の中で、ある語から始まる字幕のかたまりの開始コマ（板の切り替えを声に合わせる）
const chunkStart=(n:number,word:string)=>{const l=LI(n);const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){if(c.includes(word))return Math.round(t*FPS);t+=l.dur*c.length/tot;}return Math.round(l.start*FPS);};
export const Ep22Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  // 紙芝居の板の時間（板が画面を覆っている間は3Dを止める）
  const c8=chunkStart(8,'100万ドル'),c9=chunkStart(9,'1文目');
  const KB=[[S(4)+4,S(5)-2],[S(5)-2,S(6)-6],[c8-4,S(9)-4],[c9-4,EP22P_DUR+20]];
  const covered=KB.some(([a,b])=>f>=a+12&&f<b);
  const on=(a:number,b:number)=>ez(f,a,a+12)*(1-ez(f,b-12,b));
  const veil=Math.max(on(S(1)+2,S(2)-2),on(S(2)+4,S(3)),on(S(3)+4,S(4)),on(S(9)+20,c9-4));
  const dim=Math.max(...KB.map(([a,b])=>ez(f,a,a+10)*(1-ez(f,b,b+10))));
  const d=n?DATE[n]:DATE[1];
  return <AbsoluteFill style={{background:'#14244f'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z22/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP22P_DUR}/>
    {!covered&&<AbsoluteFill><Plaza2 base={0}/></AbsoluteFill>}
    <Veil a={veil}/>
    {dim>0&&<AbsoluteFill style={{background:`rgba(20,36,79,${(dim*0.85).toFixed(3)})`}}/>}
    <TextRoot>
      {n===1&&<Hook2 t={f-S(1)}/>}
      {n===2&&<Duo t={f-S(2)-30}/>}
      {n===3&&<Counter3 t={f-S(3)}/>}
      <Board f={f} a={KB[0][0]} b={KB[0][1]}><BoardBBC t={f-KB[0][0]}/></Board>
      <Board f={f} a={KB[1][0]} b={KB[1][1]} bg="#fff8e6"><BoardQuote t={f-KB[1][0]}/></Board>
      <Board f={f} a={KB[2][0]} b={KB[2][1]} bg="#eef3fb"><BoardDoors t={f-KB[2][0]}/></Board>
      {n===9&&f<c9-4&&<div style={{transform:'translateY(60px)'}}><PersonCard t={f-S(9)-20} name="レヴェント・アルポゲ" role="数学者（AIの会社アンソロピック）" note="リーマン予想の証明をClaudeと発表"/></div>}
      <Board f={f} a={KB[3][0]} b={KB[3][1]}><BoardMemo t={f-KB[3][0]}/></Board>
      {f>S(7)+Math.round(6.2*FPS)&&dim<0.5&&<Owners t={f-S(7)-Math.round(6.2*FPS)} big={0} lit={-1}/>}
      <DateTag date={d[0]} sub={d[1]}/>
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp22P=()=>(<Composition id="Ep22P" component={Ep22Proto} durationInFrames={EP22P_DUR} fps={FPS} width={1920} height={1080}/>);
