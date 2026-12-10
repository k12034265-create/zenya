// ep21「AIが5時間で見つけた"誰も知らない星"」冒頭1分の試作（台本v1の1〜10行）
// 方針C：明るい昼の世界を既存キットの物で埋める3D＋数字・原文・札は2Dで重ねる。
// 舞台：冬の昼のキャンパスの芝生（1〜7行）→ 天文台のドームの中（8〜10行）。見本は ep21/見本 A1・D1。
// 新しい部品は SkyKit（写真板・天文台・ドームの中・木箱）だけ。人は TownKit の Person（顔つき）と LifeKit の Sitter。
// 時間はすべて useCurrentFrame から（useFrame は使わない）。影は形を決めた Shade。
import React,{useMemo} from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import * as THREE from 'three';
import T from './timeline.json';
import {DayStage} from '../hyb/World3D';
import {TOWN,Car,Person,House,Building,Shop,School,Tree,Pine,Bush,Bench,StreetLamp,Road,Mountain,Cloud,Crowd} from '../TownKit';
import {Sitter} from '../LifeKit';
import {Telescope} from '../StoryKit';
import {AiNet2} from '../AiNet2';
import {RBox,Shade} from '../SoftKit';
import {GlassPlate,PlateField,PlateFan,Observatory,DomeRoom,PlateCrate} from '../SkyKit';
import {DateTag,PersonCard,PaperCard,KindLine,Sub,FACT} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

const LINT=!!(getInputProps() as any).lint;
const FPS=30;
export const EP21P_DUR=Math.ceil(T.total*FPS);
const LN=T.lines;
const S=(n:number)=>Math.round(LN[n-1].start*FPS);
const sec=(f:number)=>f/FPS;
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const NAVY='#14284b';
// カメラは「ショット」をつなぐ（3〜5秒ごとに切り替え、遠景→中景→寄り）。1ショットの中ではゆっくり漂う（止まらない）。
// side=1 のショットは主役を画面の左1/3に置く（右側に図を出すため）。注視点を右へずらして実現する
type Shot={t:number,cam:number[],cam2:number[],look:number[],look2?:number[],side?:number};
const shotAt=(shots:Shot[],s:number)=>{let i=0;while(i<shots.length-1&&s>=shots[i+1].t)i++;const a=shots[i];const end=i<shots.length-1?shots[i+1].t:a.t+5;
  const k=Math.min(1,Math.max(0,(s-a.t)/Math.max(0.1,end-a.t)));const e=k*k*(3-2*k)*0.6+k*0.4;
  const cam=mix(a.cam,a.cam2,e);let look=mix(a.look,a.look2||a.look,e);
  if(a.side){const d=look.map((v,j)=>v-cam[j]);const dist=Math.hypot(...d);const rx=d[2],rz=-d[0];const rl=Math.hypot(rx,rz)||1;
    // 右へ dist*0.2 ずらす＝主役が左1/3に来る（横の画角 約63°）
    look=[look[0]-rx/rl*dist*0.2*a.side,look[1],look[2]-rz/rl*dist*0.2*a.side];}
  return {cam,look,shot:i};};

// 昼の空でも見えるよう、アカツキの奥に紺のガラス玉を置く（アカツキ本体は変えない）
const NetBall:React.FC<{f:number,p:number[],s:number,power?:number}>=({f,p,s,power=0.6})=><group userData={{float:true,lintSkip:true}}>
  <mesh position={p as any} scale={s*1.12} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,48,32]}/><meshBasicMaterial color="#0f2a40" transparent opacity={0.72} side={THREE.BackSide} depthWrite={false}/></mesh>
  <mesh position={p as any} scale={s*1.13} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,48,32]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.1} roughness={0.1} depthWrite={false}/></mesh>
  <AiNet2 f={f} p={p} s={s} power={power} rings/></group>;

// 冬の木（葉の色を枯れ色・常緑を混ぜる）
const WINTER=['#c9a46a','#b8925c','#d6b98a'];

// ======================= 場面1：冬の昼のキャンパスの芝生（1〜7行） =======================
const STUDENT=[-2.35,0,2.35];
const Campus:React.FC=()=>{
  const f=useCurrentFrame();const s=sec(f);
  const L=(n:number)=>LN[n-1].start;
  const shots:Shot[]=[
    {t:0,cam:[0.2,10.5,0.9],cam2:[0.2,8.6,0.9],look:[0,0,0],side:1},                          // 遠景：芝生いっぱいの写真板
    {t:3.6,cam:[1.0,0.95,1.45],cam2:[0.8,0.78,1.15],look:[0.35,0,0.15],side:1},               // 寄り：1枚の板の星
    {t:L(2),cam:[-1.6,1.7,4.4],cam2:[-1.3,1.7,4.1],look:[-0.6,1.4,-0.3]},                     // 中景：アカツキが来る
    {t:L(2)+2.7,cam:[1.4,1.45,2.1],cam2:[1.2,1.4,1.85],look:[0.25,1.15,0]},                  // 寄り：板が重なる
    {t:L(3),cam:[-3.3,1.05,3.6],cam2:[-3.05,1.1,3.35],look:[0.2,1.0,0]},                     // 中景：学生の肩ごし
    {t:L(4),cam:[1.4,3.4,6.0],cam2:[1.0,3.2,5.6],look:[0,0.6,0]},                            // 遠景（報告の全画面の後ろ）
    {t:L(4)+3.0,cam:[2.7,1.9,3.7],cam2:[2.45,1.85,3.45],look:[0.2,1.1,0],side:1},            // 中景：重なった板
    {t:L(5),cam:[-0.9,1.05,4.7],cam2:[-1.05,1.0,4.45],look:[-2.3,0.55,2.2],side:1},           // 中景：ベンチの学生
    {t:L(5)+2.8,cam:[-1.8,0.84,3.1],cam2:[-1.85,0.82,3.02],look:[-2.35,0.6,2.3],side:1},       // 寄り：学生の顔
    {t:L(6),cam:[0.5,6.0,12.0],cam2:[0.5,8.2,15.0],look:[0,0,-6.5],side:1},                  // 遠景：キャンパスと町
    {t:L(6)+3.6,cam:[3.4,1.6,-7.4],cam2:[2.6,1.6,-7.6],look:[0,0.5,-12.6],side:1},            // 中景：町の家々
    {t:L(7),cam:[-2.5,7.2,13.5],cam2:[-2.0,6.8,12.8],look:[-0.5,0,-6],side:1},               // 遠景（棚）
    {t:L(7)+3.6,cam:[3.0,1.3,-2.6],cam2:[2.4,1.25,-3.0],look:[0.6,0.9,-6.2]},                // 中景：天文台へ
  ];
  const {cam,look}=shotAt(shots,s);
  // アカツキ：左から板の上を滑ってきて、重ねた板の上に止まる
  const aiK=ez(f,(L(2)-0.6)*FPS,(L(2)+1.6)*FPS);
  const ai=mix([-3.2,0.9,-0.4],[0.25,2.0,-0.5],aiK);
  const fanK=ez(f,(L(2)+0.6)*FPS,(L(2)+3.4)*FPS);
  const glow=ez(f,(L(2)+3.0)*FPS,(L(2)+4.0)*FPS);
  const rise=ez(f,(L(2)+3.6)*FPS,(L(3)+2.5)*FPS);
  const stand=ez(f,(L(3)+0.4)*FPS,(L(3)+1.2)*FPS)>0.5;
  const TREES=useMemo(()=>{const a:number[][]=[];for(let i=0;i<18;i++){const ang=i/18*Math.PI*2;const d=5.0+((i*37)%10)/10*1.4;a.push([Math.cos(ang)*d*1.15,0,Math.sin(ang)*d*0.85,i]);}return a.filter(q=>!(q[2]>2.2&&Math.abs(q[0]+2.4)<1.2));},[]);
  return <DayStage cam={cam} look={look} fov={38} tag="キャンパス" ground="#b7c99a">
    {/* 広場の写真板（中央の4枚ぶんを空けて、そこに重ねた板） */}
    <PlateField cols={12} rows={8} skip={[[5,3],[6,3],[5,4],[6,4]]}/>
    <PlateFan at={[0.25,0.95+0.25*rise,0]} n={8} w={0.36} k={fanK} glow={glow} spread={0.7}/>
    {rise>0.05&&<mesh position={[0.25-1.0*rise,1.3+0.7*rise,0.05]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.09+0.05*rise,24,16]}/><meshStandardMaterial color="#f0a24a" emissive="#ff8a2a" emissiveIntensity={0.35} roughness={0.6}/></mesh>}
    {s>L(2)-0.8&&<NetBall f={f} p={ai} s={0.32}/>}
    {/* 広場のまわりの小道（石畳の帯）と街灯・ベンチ */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]} userData={{lintSkip:true}}><ringGeometry args={[3.6,4.2,72]}/><meshStandardMaterial color="#e7dccb" roughness={0.95}/></mesh>
    <Bench at={STUDENT} rotY={Math.atan2(-STUDENT[0],-STUDENT[2])}/>
    {!stand&&<Sitter at={[STUDENT[0],0.255,STUDENT[2]+0.02]} rotY={Math.atan2(-STUDENT[0],-STUDENT[2])} s={1.15} cloth="#8e99a6" pants="#3b4252" hair={TOWN.HAIR[0]} arm={1} face="flat" hairStyle="short"/>}
    {stand&&<Person at={[STUDENT[0]+0.12,0,STUDENT[2]-0.2]} rotY={Math.atan2(-STUDENT[0],-STUDENT[2])} s={1.15} cloth="#8e99a6" pants="#3b4252" hair={TOWN.HAIR[0]} face="open" bag/>}
    {[[-4.5,0,0.7],[4.5,0,0.7],[-3.6,0,-2.75],[3.6,0,-2.75]].map((q,i)=><StreetLamp key={i} at={q} rotY={q[0]<0?0:Math.PI}/>)}
    <Bench at={[2.25,0,2.4]} rotY={Math.atan2(-2.25,-2.4)}/>
    {/* 奥の天文台と大学の建物 */}
    <Observatory at={[0.6,0,-6.2]} r={1.25} h={1.05} slit={0.3}/>
    <Building at={[-4.4,0,-6.6]} w={2.4} d={1.3} h={1.9} floors={4} wall="#efe3cf"/>
    <Building at={[4.6,0,-6.4]} w={2.2} d={1.3} h={2.2} floors={5} wall="#e9dcc6"/>
    <School at={[-1.9,0,-8.6]}/>
    {/* 広場のまわりの小道を、同じ向き（左回り）に間をあけて歩く学生たち。向きは進む向き（円の接線）にそろえる */}
    {[0,1,2,3,4].map(i=>{const th=f*0.0042+i*Math.PI*2/5;const R=3.9;const x=Math.cos(th)*R,z=Math.sin(th)*R;const dx=-Math.sin(th),dz=Math.cos(th);
      return <Person key={i} at={[x,0,z]} rotY={Math.atan2(dx,dz)} s={1.1} walk={f*0.2+i} cloth={TOWN.CLOTH[(i*3+1)%8]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[i%3]} face="smile" bag={i===2}/>;})}
    {/* 町の道を行き来する車（前は+x。左側通行で2車線） */}
    {[0,1,2].map(i=>{const x=-20+((f*0.03+i*13.3)%40);return <Car key={'c'+i} at={[x,0,-10.95]} rotY={0} dist={f*0.03} color={TOWN.CAR[i%4]}/>;})}
    {[0,1].map(i=>{const x=20-((f*0.026+i*20)%40);return <Car key={'d'+i} at={[x,0,-10.25]} rotY={Math.PI} dist={f*0.026} color={TOWN.CAR[(i+2)%4]}/>;})}
    <Crowd n={6} cols={3} at={[-4.6,0,-4.2]} rotY={0.4} s={1.05} seed={3} t={f*0.05}/>
    {TREES.map((q,i)=><group key={i} position={[q[0],0,q[2]]} rotation={[0.012*Math.sin(f*0.06+i),0,0.018*Math.sin(f*0.05+i*1.7)]}>{i%3===0?<Pine at={[0,0,0]} s={0.95}/>:<Tree at={[0,0,0]} seed={i} s={1.0} color={WINTER[i%3]}/>}</group>)}
    {[[-5.6,0,1.8],[5.7,0,1.6],[-5.2,0,-2.6],[5.4,0,-2.4]].map((q,i)=><Bush key={i} at={q} seed={i}/>)}
    {/* キャンパスの外の町（引いたときに見える家々） */}
    <Road at={[0,0,-10.6]} len={40} w={1.4}/>
    {[-9,-6.6,-4.2,-1.8,0.6,3.0,5.4,7.8,10.2].map((x,i)=><House key={i} at={[x,0,-12.6-(i%2)*0.5]} rotY={0} roof={TOWN.ROOF[i%4]} wall={TOWN.WALL[i%4]}/>)}
    {[-7.8,-3.0,1.8,6.6].map((x,i)=><House key={'b'+i} at={[x,0,-15.2]} rotY={0} roof={TOWN.ROOF[(i+2)%4]} wall={TOWN.WALL[(i+1)%4]}/>)}
    <Shop at={[-10.6,0,-8.6]} rotY={0.3} color="#4f86c6"/><Shop at={[10.4,0,-8.8]} rotY={-0.3} color="#d9584a"/>
    <Mountain at={[-16,0,-34]} h={6} r={7}/><Mountain at={[10,0,-38]} h={8} r={8}/>
    <Cloud at={[-7+f*0.004,8,-20]} s={2.2} seed={1}/><Cloud at={[6+f*0.003,9,-24]} s={2.6} seed={2}/>
  </DayStage>;};

// ======================= 場面2：天文台のドームの中（8〜10行） =======================
const Dome:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base; // base＝この場面の始まりの秒（全体の時計にそろえる）
  const L=(n:number)=>LN[n-1].start;
  const shots:Shot[]=[
    {t:0,cam:[0.0,0.42,2.35],cam2:[-0.4,0.48,2.1],look:[0,1.35,-1.6]},                        // 中景：開く屋根を見上げる
    {t:L(8)+3.6,cam:[-0.35,0.7,1.6],cam2:[-0.4,0.69,1.5],look:[-0.85,0.62,0.95]},     // 寄り：見上げる学生
    {t:L(9),cam:[1.5,1.0,1.5],cam2:[1.4,0.98,1.4],look:[-0.3,0.4,-0.1]},                     // 遠景：ドームの中
    {t:L(9)+3.4,cam:[-0.25,0.7,2.45],cam2:[-0.2,0.68,2.3],look:[0.7,0.25,1.2]},              // 中景：運び込まれる板
    {t:L(10),cam:[-0.1,0.6,0.62],cam2:[-0.12,0.56,0.56],look:[-0.21,0.37,0.2]},               // 寄り：台の上の1枚
    {t:L(10)+3.8,cam:[0.6,0.78,1.45],cam2:[0.5,0.77,1.35],look:[0,0.74,0],side:1},            // 中景：板がそろっていく
    {t:L(10)+7.8,cam:[0.2,0.8,0.95],cam2:[0.15,0.79,0.88],look:[0,0.74,0],side:1},            // 寄り：重なった板
    {t:L(10)+11.2,cam:[-0.4,0.92,1.55],cam2:[-0.35,0.9,1.45],look:[0.15,0.8,-0.1],side:1},    // 中景：灯る点とアカツキ
  ].map(q=>q.t===0?{...q,t:L(8)-0.5}:q);
  const {cam,look}=shotAt(shots,s);
  const slit=ez(f,(L(8)+0.4-base)*FPS,(L(8)+4.5-base)*FPS);
  const cartK=ez(f,(L(9)+0.2-base)*FPS,(L(9)+5.2-base)*FPS);
  const cart=mix([1.2,0,2.2],[0.55,0,0.95],cartK);
  const fanK=ez(f,(L(10)+4.0-base)*FPS,(L(10)+10.5-base)*FPS);
  const glow=ez(f,(L(10)+10.0-base)*FPS,(L(10)+12.0-base)*FPS);
  const aiP=mix([-0.75,1.15,-0.2],[-0.55,1.12,-0.3],ez(f,(L(10)+1.0-base)*FPS,(L(10)+5.0-base)*FPS));
  return <DayStage cam={cam} look={look} fov={44} tag="天文台の中" ground="#b7c99a">
    <DomeRoom R={2.6} H={1.35} slit={slit}/>
    <Telescope at={[1.15,0,-1.55]} rotY={-0.5} s={1.7} up={0.95}/>
    {/* 丸い木の台と、宙で重なっていく写真板 */}
    <group position={[0,0,0.05]}>
      <Shade w={1.0} d={1.0} at={[0,0,0]} h={0.4} round o={0.3}/>
      <mesh position={[0,0.17,0]}><cylinderGeometry args={[0.36,0.4,0.34,40]}/><meshStandardMaterial color="#9a6a42" roughness={0.8}/></mesh>
      <mesh position={[0,0.355,0]}><cylinderGeometry args={[0.5,0.5,0.03,48]}/><meshStandardMaterial color="#c08a58" roughness={0.7}/></mesh>
      {[0,1,2].map(i=><GlassPlate key={i} at={[-0.25+i*0.04,0.372+i*0.007,0.18]} rotY={0.2*i} w={0.14} seed={90+i}/>)}
    </group>
    <PlateFan at={[0,0.74,0.05]} rotY={-0.3} n={10} w={0.17} k={fanK} glow={glow} step={0.05} spread={0.95}/>
    <NetBall f={f} p={aiP} s={0.13}/>
    {/* 壁ぎわの写真板の木箱と、壁の時計 */}
    {[[-2.05,0,-0.9,0.9],[-2.2,0,-0.2,1.3],[-2.1,0,0.5,1.7],[2.05,0,-0.9,-0.9],[2.2,0,-0.2,-1.3]].map((q,i)=><group key={i}><PlateCrate at={[q[0],0,q[2]]} rotY={q[3]} s={0.55} seed={i+1}/><PlateCrate at={[q[0],0.16,q[2]]} rotY={q[3]+0.1} s={0.5} seed={i+7}/></group>)}
    <group position={[1.75,0.95,-1.85]} rotation={[0,-0.75,0]}>
      <mesh userData={{float:true,lintSkip:true}}><cylinderGeometry args={[0.13,0.13,0.03,32]}/><meshStandardMaterial color="#f7f4ee"/></mesh>
    </group>
    {/* 写真板を運び込む台車と人 */}
    <group position={cart as any} rotation={[0,-0.55,0]}>
      <RBox w={0.42} h={0.04} d={0.28} r={0.01} at={[0,0.06,0]} color="#7b8794"/>
      {[[-0.16,-0.1],[0.16,-0.1],[-0.16,0.1],[0.16,0.1]].map((w,i)=><mesh key={i} position={[w[0],0.03,w[1]]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.03,0.03,0.02,16]}/><meshStandardMaterial color="#2b2e34"/></mesh>)}
      <PlateCrate at={[0,0.1,0]} s={0.6} seed={21}/>
    </group>
    <Person at={mix([1.55,0,2.55],[0.9,0,1.3],cartK)} rotY={Math.atan2(-0.65,-1.25)} s={1.15} walk={cartK<1?f*0.25:0} cloth="#7cc47f" pants="#3b4252" hair={TOWN.HAIR[1]} face="smile"/>
    {/* 見上げる大学院生（ノートPCを抱える代わりにかばん） */}
    <Person at={[-0.85,0,0.95]} rotY={Math.atan2(0.85,-0.95)} s={1.15} cloth="#8e99a6" pants="#3b4252" hair={TOWN.HAIR[0]} face="open" bag/>
  </DayStage>;};

// ======================= 2Dの札 =======================
// 図の札：明るいすりガラス＋濃紺の字（黒い板は使わない）
const paper=(extra:React.CSSProperties={}):React.CSSProperties=>({background:'rgba(255,255,255,.66)',backdropFilter:'blur(14px) saturate(1.1)',WebkitBackdropFilter:'blur(14px)',border:'1.5px solid rgba(255,255,255,.9)',borderRadius:16,boxShadow:'0 10px 30px rgba(20,40,75,.16)',fontFamily:FACT.SANS,color:NAVY,...extra});
const SUBC='#3d5275';
// 右の図の列（画面の右4割）。主役の3Dは左1/3、図はこの列に置く
const COL={left:1150,width:700};
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);

// 図を出している間、右の列の背景を少しぼかして薄くする（左の主役はくっきり）
const Veil:React.FC<{a:number}>=({a})=>a<=0?null:<div style={{position:'absolute',top:0,bottom:0,right:0,width:860,opacity:a,
  backdropFilter:'blur(5px)',WebkitBackdropFilter:'blur(5px)',background:'linear-gradient(90deg,rgba(240,247,252,0) 0%,rgba(240,247,252,.34) 22%,rgba(240,247,252,.42) 100%)',
  maskImage:'linear-gradient(90deg,transparent 0%,#000 20%)',WebkitMaskImage:'linear-gradient(90deg,transparent 0%,#000 20%)'}}/>;

// 1行目：答えの1文（右の列）
const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12),b=io(t-40,12);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:190,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'26px 40px'})}}>
      <div style={{fontSize:38,fontWeight:900,color:SUBC}}>冥王星の3分の1もある星が</div>
      <div style={{fontSize:96,fontWeight:900,lineHeight:1.12,marginTop:8}}><span style={{color:'#d9604f'}}>7年前</span>から、<br/>写っていた</div>
      <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:12,opacity:b}}>誰でも見られる、公開された写真の中に</div>
    </div></div>;};

// 2行目：かかった時間（右上）
const Timer:React.FC<{t:number}>=({t})=>{const a=io(t,8);const k=Math.min(1,Math.max(0,(t-6)/(3.6*FPS)));const m=Math.round(298*(1-Math.pow(1-k,2)));
  return <div style={{position:'absolute',right:60,top:40,opacity:a,...paper({padding:'14px 26px',textAlign:'center'})}}>
    <div style={{fontSize:24,fontWeight:800,color:SUBC}}>AIがかかった時間</div>
    <div style={{fontSize:76,fontWeight:900,fontVariantNumeric:'tabular-nums',letterSpacing:2}}>{Math.floor(m/60)}<span style={{fontSize:44}}>時間</span>{String(m%60).padStart(2,'0')}<span style={{fontSize:44}}>分</span></div>
  </div>;};

// 6行目：まだ読まれていないデータ（右の列に2枚）
const Bubbles:React.FC<{t:number}>=({t})=>{const A=[{y:230,at:60,h:'スマホの写真',s:'何千枚も、撮ったまま'},{y:450,at:105,h:'健康診断の記録',s:'毎年、封筒にしまったまま'}];
  return <>{A.map((b,i)=>{const a=io(t-b.at,10);return <div key={i} style={{position:'absolute',left:COL.left+40,width:560,top:b.y,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'20px 30px'})}}>
    <div style={{fontSize:46,fontWeight:900}}>{b.h}</div><div style={{fontSize:28,fontWeight:700,color:SUBC,marginTop:6}}>{b.s}</div>
    <div style={{fontSize:22,fontWeight:800,color:'#d9604f',marginTop:8}}>まだ誰も読んでいない</div></div>;})}</>;};

// 定点：積ん読の棚（4段：空・体・過去・あなた）。big 1＝右の列に大きく、0＝左上の角（日付の下）
const ROWS=['空','体','過去','あなた'];
const Shelf:React.FC<{t:number,big:number,lit:number}>=({t,big,lit})=>{const a=io(t,12);const sc=0.55+0.45*big;
  const x=36+(COL.left+90-36)*big,y=84+(220-84)*big;
  return <div style={{position:'absolute',left:x,top:y,transform:`scale(${sc})`,transformOrigin:'left top',opacity:a}}>
    <div style={{...paper({padding:'14px 16px 16px',width:440})}}>
      <div style={{fontSize:26,fontWeight:900,marginBottom:8}}>AIが読み直す「積ん読の棚」</div>
      {ROWS.map((r,i)=>{const on=i===lit;const empty=i===3;
        return <div key={i} style={{display:'flex',alignItems:'center',gap:12,height:62,borderBottom:'8px solid #8a5a3a',marginTop:i?6:0}}>
          <div style={{width:96,fontSize:28,fontWeight:900,color:on?'#d9604f':NAVY}}>{r}</div>
          <div style={{display:'flex',alignItems:'flex-end',gap:3,height:54}}>
            {empty?<div style={{fontSize:20,color:'#6f7f99',fontWeight:700,paddingBottom:6}}>（まだ空っぽ）</div>:
              Array.from({length:12},(_,j)=><div key={j} style={{width:14,height:34+((j*7+i*5)%18),borderRadius:2,background:on?['#f0a24a','#e8c26a','#d9604f'][j%3]:['#9fb3c8','#c8b89a','#a7c3a0','#d1a7a0'][(j+i)%4]}}/>)}
          </div></div>;})}
    </div></div>;};

// 10行目：ずらして重ねるの説明（右の列）
const StackNote:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:250,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'20px 32px'})}}>
      <div style={{fontSize:50,fontWeight:900,lineHeight:1.25}}>何枚もの写真を<br/><span style={{color:'#d9604f'}}>ずらして重ねる</span></div>
      <div style={{display:'flex',gap:6,margin:'16px 0 6px'}}>{[0,1,2,3,4].map(i=><div key={i} style={{width:70,height:70,borderRadius:6,background:'#16213a',position:'relative',marginLeft:i?-34:0,boxShadow:'0 2px 6px rgba(0,0,0,.25)'}}><div style={{position:'absolute',left:26+i*0,top:30,width:10,height:10,borderRadius:5,background:'#f0a24a',opacity:0.35+0.13*i}}/></div>)}</div>
      <div style={{fontSize:28,fontWeight:700,color:SUBC,marginTop:6}}>1区画で、最大2万5千通りのずらし方を試した</div>
    </div></div>;};

// 字幕
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out.map(c=>c.replace(/、$/,''));};
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
const SRC='Anthropic（2026年12月8日）';
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={1:{kind:'fact',src:SRC},2:{kind:'fact',src:SRC},3:{kind:'fact',src:SRC},4:{kind:'fact',src:SRC},5:{kind:'fact',src:SRC},6:null,7:null,
  8:{kind:'fact',src:SRC+'・第9惑星は2016年に予想された未発見の惑星'},9:{kind:'fact',src:SRC+'（TESS・すばる望遠鏡ほかの公開データ）'},10:{kind:'fact',src:SRC}};

export const Ep21Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  const domeFrom=S(8)-12;
  const shelfT=f-S(7);const big=n===7?1-ez(f,S(8)-24,S(8)-2):0;const lit=n>=8?0:-1;
  // 画面の割合は3通り：情景（3Dだけ）／解説（3D6割＋右の図4割、右をぼかす）／細かいデータ（図だけ全画面、3Dを強くぼかす）
  const full=ez(f,S(4)+18,S(4)+30)*(1-ez(f,S(4)+75,S(4)+90));
  const on=(a:number,b:number)=>ez(f,a,a+12)*(1-ez(f,b-12,b));
  const veil=Math.max(on(S(1)+2,S(2)-2),on(S(5),S(6)-2),on(S(6)+50,S(7)-2),big>0?on(S(7),S(8)-10):0,on(S(10)+88,EP21P_DUR+20));
  return <AbsoluteFill style={{background:'#e6f3f8'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z21/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP21P_DUR}/>
    <AbsoluteFill style={{filter:full>0?`blur(${(full*9).toFixed(2)}px) brightness(${(1+full*0.08).toFixed(3)})`:undefined}}>
      <Sequence from={0} durationInFrames={domeFrom} layout="none"><AbsoluteFill><Campus/></AbsoluteFill></Sequence>
      <Sequence from={domeFrom} layout="none"><AbsoluteFill><Dome base={domeFrom/FPS}/></AbsoluteFill></Sequence>
    </AbsoluteFill>
    {full>0&&<AbsoluteFill style={{background:`rgba(238,246,251,${(full*0.35).toFixed(3)})`}}/>}
    <Veil a={veil}/>
    <TextRoot>
      {n>=1&&n<=1&&<Hook t={f-S(1)}/>}
      {n===2||n===3?<Timer t={f-S(2)}/>:null}
      {n===4&&f<S(4)+92&&<div style={{opacity:Math.min(1,full*1.4)}}><PaperCard t={f-S(4)-22} kind="報告" from="Anthropic（AIの会社）" date="2026年12月8日" title="A new dwarf planet, hidden in public data" authors="Nolan Koblischke（トロント大学）" gist="公開データの中から、準惑星の候補をAIと見つけた" y={230}/></div>}
      {n===5&&<PersonCard t={f-S(5)-8} name="ノーラン・コブリシュケ" role="トロント大学 天体物理学の大学院生" note="ふだんの研究は銀河"/>}
      {n===6&&<Bubbles t={f-S(6)-50}/>}
      {n>=7&&<Shelf t={shelfT} big={big} lit={lit}/>}
      {n===10&&f>S(10)+90&&<StackNote t={f-S(10)-90}/>}
      <DateTag date="2026.12.8" sub="Anthropicの報告"/>
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp21P=()=>(<Composition id="Ep21P" component={Ep21Proto} durationInFrames={EP21P_DUR} fps={FPS} width={1920} height={1080}/>);
