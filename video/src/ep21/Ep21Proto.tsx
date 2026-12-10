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
import {TOWN,Car,Bus,Person,House,Building,Shop,School,Tree,Pine,Bush,Bench,StreetLamp,Road,Mountain,Cloud,Crowd} from '../TownKit';
import {Sitter} from '../LifeKit';
import {Telescope,Satellite} from '../StoryKit';
import {AiNet2} from '../AiNet2';
import {RBox,Shade} from '../SoftKit';
import {GlassPlate,PlateField,PlateFan,Observatory,DomeRoom,PlateCrate,NightStage,LampGlow} from '../SkyKit';
import {DateTag,PersonCard,PaperCard,KindLine,Sub,FACT} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TownDiorama} from '../TownSetKit';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP21P_DUR=Math.ceil(T.total*FPS);
export const LN=T.lines;
export const S=(n:number)=>Math.round(LN[n-1].start*FPS);
export const sec=(f:number)=>f/FPS;
export const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
export const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
export const NAVY='#14284b';
// カメラは「ショット」をつなぐ（3〜5秒ごとに切り替え、遠景→中景→寄り）。1ショットの中ではゆっくり漂う（止まらない）。
// side=1 のショットは主役を画面の左1/3に置く（右側に図を出すため）。注視点を右へずらして実現する
export type Shot={t:number,cam:number[],cam2:number[],look:number[],look2?:number[],side?:number};
export const shotAt=(shots:Shot[],s:number)=>{let i=0;while(i<shots.length-1&&s>=shots[i+1].t)i++;const a=shots[i];const end=i<shots.length-1?shots[i+1].t:a.t+5;
  const k=Math.min(1,Math.max(0,(s-a.t)/Math.max(0.1,end-a.t)));const e=k*k*(3-2*k)*0.6+k*0.4;
  const cam=mix(a.cam,a.cam2,e);let look=mix(a.look,a.look2||a.look,e);
  if(a.side){const d=look.map((v,j)=>v-cam[j]);const dist=Math.hypot(...d);const rx=d[2],rz=-d[0];const rl=Math.hypot(rx,rz)||1;
    // 右へ dist*0.2 ずらす＝主役が左1/3に来る（横の画角 約63°）
    look=[look[0]-rx/rl*dist*0.2*a.side,look[1],look[2]-rz/rl*dist*0.2*a.side];}
  return {cam,look,shot:i};};

// 昼の空でも見えるよう、アカツキの奥に紺のガラス玉を置く（アカツキ本体は変えない）
export const NetBall:React.FC<{f:number,p:number[],s:number,power?:number}>=({f,p,s,power=0.6})=><group userData={{float:true,lintSkip:true}}>
  <mesh position={p as any} scale={s*1.12} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,48,32]}/><meshBasicMaterial color="#0f2a40" transparent opacity={0.72} side={THREE.BackSide} depthWrite={false}/></mesh>
  <mesh position={p as any} scale={s*1.13} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,48,32]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.1} roughness={0.1} depthWrite={false}/></mesh>
  <AiNet2 f={f} p={p} s={s} power={power} rings/></group>;

// 冬の木（葉の色を枯れ色・常緑を混ぜる）
const WINTER=['#c9a46a','#b8925c','#d6b98a'];

// ======================= 場面1：夜の大学と町（屋外。1〜7行・8行の前半・9〜10行） =======================
// 色の組み：空＝群青→藍／地面＝夜の芝の深緑／主役＝星の写真板（黒に白い点）／差し色＝灯る1点の橙。町は窓明かりと街灯の暖色。
const STUDENT=[-2.35,0,2.35];
// 広場のまわりの街灯（左の列はかさが+x、右の列は-xを向く）
export const LAMPS=[[-4.5,0,0.7],[4.5,0,0.7],[-3.6,0,-2.75],[3.6,0,-2.75],[-3.2,0,3.35],[3.2,0,3.35],[0,0,4.65],[2.3,0,-4.25]];
export const lampHead=(q:number[])=>{const k=q[0]<0?1:q[0]>0?-1:1;return [q[0]+0.26*k,1.6,q[2]];};
export const World:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS; // 全体の秒→この場面のコマ
  const L=(n:number)=>LN[n-1].start;
  const shots:Shot[]=[
    {t:0,cam:[0.2,10.5,0.9],cam2:[0.2,8.6,0.9],look:[0,0,0],side:1},                          // 遠景：夜の芝生いっぱいの写真板
    {t:3.6,cam:[1.0,0.95,1.45],cam2:[0.8,0.78,1.15],look:[0.35,0,0.15],side:1},               // 寄り：1枚の板の星
    {t:L(2),cam:[-1.6,1.7,4.4],cam2:[-1.3,1.7,4.1],look:[-0.6,1.4,-0.3]},                     // 中景：アカツキが来る
    {t:L(2)+2.7,cam:[1.4,1.45,2.1],cam2:[1.2,1.4,1.85],look:[0.25,1.15,0]},                  // 寄り：板が重なる
    {t:L(3),cam:[-3.3,1.05,3.6],cam2:[-3.05,1.1,3.35],look:[0.2,1.0,0]},                     // 中景：学生の肩ごし
    {t:L(4),cam:[1.4,3.4,6.0],cam2:[1.0,3.2,5.6],look:[0,0.6,0]},                            // 遠景（報告の全画面の後ろ）
    {t:L(4)+3.0,cam:[2.7,1.9,3.7],cam2:[2.45,1.85,3.45],look:[0.2,1.1,0],side:1},            // 中景：重なった板
    {t:L(5),cam:[-0.9,1.05,4.7],cam2:[-1.05,1.0,4.45],look:[-2.3,0.55,2.2],side:1},           // 中景：ベンチの学生
    {t:L(5)+2.8,cam:[-1.8,0.84,3.1],cam2:[-1.85,0.82,3.02],look:[-2.35,0.6,2.3],side:1},       // 寄り：学生の顔
    {t:L(6),cam:[0.5,6.0,12.0],cam2:[0.5,8.2,15.0],look:[0,0,-8.5],side:1},                  // 遠景：夜のキャンパスと町の灯り
    {t:L(6)+3.6,cam:[3.4,1.5,-8.0],cam2:[2.6,1.5,-8.2],look:[0,0.6,-12.6],side:1},            // 中景：窓の灯る家々と車
    {t:L(7),cam:[-2.5,7.2,13.5],cam2:[-2.0,6.8,12.8],look:[-0.5,0,-8],side:1},               // 遠景（棚）
    {t:L(7)+3.6,cam:[3.0,1.3,-2.6],cam2:[2.4,1.25,-3.0],look:[0.6,0.9,-6.2]},                // 中景：天文台へ
    {t:L(8),cam:[-0.6,0.95,-2.3],cam2:[-0.3,1.0,-2.7],look:[0.6,1.75,-6.2]},                    // 中景：天文台の屋根が開く（外から）
    {t:L(9),cam:[-7.0,3.0,7.0],cam2:[-6.4,3.2,6.4],look:[1.5,4.0,-12]},                      // 遠景：町の上を人工衛星が渡る
    {t:L(9)+3.4,cam:[-4.5,0.55,-9.65],cam2:[-4.1,0.55,-9.65],look:[0.5,3.4,-15]},             // 中景：町の通りから見上げる
    {t:L(10),cam:[1.95,0.5,1.95],cam2:[1.9,0.45,1.85],look:[1.6,0,1.3]},                     // 寄り：暗い1枚
    {t:L(10)+3.8,cam:[0.1,1.4,1.6],cam2:[0.2,1.55,1.2],look:[0.6,3.2,-6],side:1},             // 中景：天文台の上の夜空に板が並ぶ
    {t:L(10)+7.8,cam:[1.3,3.0,-2.6],cam2:[1.2,3.05,-2.85],look:[0.6,3.4,-6.0],side:1},        // 寄り：重なった板
    {t:L(10)+11.2,cam:[-3.2,2.0,5.2],cam2:[-2.8,2.1,4.8],look:[0.6,2.8,-6]},                // 遠景：灯る点と町と星空
    ...(LN.length>10?[
    {t:L(11),cam:[-1.8,2.5,-2.0],cam2:[-1.3,2.75,-2.5],look:[0.6,3.4,-6],side:1},             // 中景：板が扇のように回る（右に数の札）
    {t:L(11)+4.2,cam:[1.0,3.25,-3.7],cam2:[0.8,3.3,-3.95],look:[0.6,3.4,-6.0]},               // 寄り：回る板
    {t:L(12),cam:[1.9,0.8,2.6],cam2:[1.6,0.95,2.2],look:[0.6,3.4,-6],side:1},                 // 遠景：広場から見上げる橙の星（右に大きさ比べ）
    {t:L(12)+5.4,cam:[-2.6,4.4,-1.2],cam2:[-2.3,4.5,-1.6],look:[0.6,3.4,-6],side:1},          // 中景：星を横から（右に軌道の図）
    {t:L(13),cam:[3.2,1.25,-2.4],cam2:[2.7,1.3,-2.9],look:[0.6,1.6,-6.2],side:1},             // 中景：天文台（名前札）
    {t:L(13)+6.0,cam:[1.3,3.0,-2.6],cam2:[1.2,3.05,-2.85],look:[0.6,3.4,-6.0],side:1},        // 寄り：重なった板の星（すばるの写真の札）
    {t:L(14),cam:[-3.0,2.2,5.0],cam2:[-3.8,2.9,6.4],look:[-1.5,4.5,-14]},                    // 遠景：夜空の奥の影が消える
    ]:[]),
  ];
  const {cam,look}=shotAt(shots,s);
  // アカツキ：左から板の上を滑ってきて、重ねた板の上に止まる（10行では空の板の横へ）
  const aiK=ez(f,F(L(2)-0.6),F(L(2)+1.6));
  const sky10=ez(f,F(L(10)+3.0),F(L(10)+5.5));
  const ai=mix(mix([-3.2,0.9,-0.4],[0.25,2.0,-0.5],aiK),[-0.9,4.65,-6.1],sky10);
  const fanK=ez(f,F(L(2)+0.6),F(L(2)+3.4));
  const glow=ez(f,F(L(2)+3.0),F(L(2)+4.0));
  const rise=ez(f,F(L(2)+3.6),F(L(3)+2.5));
  const stand=ez(f,F(L(3)+0.4),F(L(3)+1.2))>0.5;
  const slit=ez(f,F(L(8)+0.4),F(L(8)+3.4));
  const skyK=ez(f,F(L(10)+4.0),F(L(10)+10.5));
  const skyGlow=ez(f,F(L(10)+10.0),F(L(10)+12.0));
  const sat=Math.min(1,Math.max(0,(s-L(9)+0.5)/8.5));
  const TREES=useMemo(()=>{const a:number[][]=[];for(let i=0;i<18;i++){const ang=i/18*Math.PI*2;const d=5.0+((i*37)%10)/10*1.4;a.push([Math.cos(ang)*d*1.15,0,Math.sin(ang)*d*0.85,i]);}return a.filter(q=>!(q[2]>2.2&&Math.abs(q[0]+2.4)<1.2)&&Math.hypot(q[0]-0.6,q[2]+6.2)>2.2);},[]);
  const lights=[...LAMPS.map(q=>[...lampHead(q),1,2.6,4.2]),[0.6,1.6,-4.6,1,2.2,3.5]];
  return <NightStage cam={cam} look={look} fov={38} tag="夜のキャンパスと町" ground="#2c4637" lights={lights}>
    {/* 広場の写真板（中央の4枚ぶんを空けて、そこに重ねた板） */}
    <PlateField cols={12} rows={8} skip={[[5,3],[6,3],[5,4],[6,4]]}/>
    {s<L(8)&&<PlateFan at={[0.25,0.95+0.25*rise,0]} n={8} w={0.36} k={fanK} glow={glow} spread={0.7}/>}
    {rise>0.05&&s<L(8)&&<mesh position={[0.25-1.0*rise,1.3+0.7*rise,0.05]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.09+0.05*rise,24,16]}/><meshStandardMaterial color="#f0a24a" emissive="#ff8a2a" emissiveIntensity={0.6} roughness={0.6}/></mesh>}
    {s>L(2)-0.8&&(s<L(8)||s>L(10)+2.8)&&<NetBall f={f} p={ai} s={0.32}/>}
    {/* 10行：天文台の上の夜空で、大きな写真板がずれて重なる */}
    {s>L(10)+3.2&&<PlateFan at={[0.6,3.0+0.4*sky10,-6.0]} rotY={LN.length>10?0.5*Math.sin(Math.PI*ez(f,F(L(11)+0.3),F(L(12)-0.3))*2):0} n={8} w={0.85} k={skyK} glow={skyGlow} step={0.12} spread={0.7}/>}
    {/* 14行：探していた第9惑星の影（夜空の奥）。行14で消える */}
    {LN.length>10&&s>L(14)-0.5&&<mesh position={[-6,9,-32]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1.6,32,24]}/><meshStandardMaterial color="#0d1633" transparent opacity={0.85*(1-ez(f,F(L(14)+2.5),F(L(14)+5.0)))} roughness={0.9} depthWrite={false}/></mesh>}
    {/* 広場のまわりの小道と街灯（光だまりつき）・ベンチ */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]} userData={{lintSkip:true}}><ringGeometry args={[3.6,4.2,72]}/><meshStandardMaterial color="#b9b2c4" roughness={0.95}/></mesh>
    <Bench at={STUDENT} rotY={Math.atan2(-STUDENT[0],-STUDENT[2])}/>
    {!stand&&<Sitter at={[STUDENT[0],0.255,STUDENT[2]+0.02]} rotY={Math.atan2(-STUDENT[0],-STUDENT[2])} s={1.15} cloth="#3f6fb5" pants="#2b3242" hair={TOWN.HAIR[0]} arm={1} face="flat" hairStyle="short"/>}
    {stand&&<Person at={[STUDENT[0]+0.12,0,STUDENT[2]-0.2]} rotY={Math.atan2(-STUDENT[0],-STUDENT[2])} s={1.15} cloth="#3f6fb5" pants="#2b3242" hair={TOWN.HAIR[0]} face="open" bag/>}
    {LAMPS.map((q,i)=><group key={i}><StreetLamp at={q} rotY={q[0]<0?0:q[0]>0?Math.PI:0} on/><LampGlow at={[lampHead(q)[0],0,q[2]]} h={1.57}/></group>)}
    <Bench at={[2.25,0,2.4]} rotY={Math.atan2(-2.25,-2.4)}/>
    {/* 奥の天文台と大学の建物（窓が灯る） */}
    <Observatory at={[0.6,0,-6.2]} r={1.25} h={1.05} slit={0.3+0.7*slit} glow={1}/>
    <Building at={[-4.4,0,-6.6]} w={2.4} d={1.3} h={1.9} floors={4} wall="#d9cbb3" lit={0.55} glow={1}/>
    <Building at={[4.6,0,-6.4]} w={2.2} d={1.3} h={2.2} floors={5} wall="#cfc2ad" lit={0.5} glow={1}/>
    <School at={[-1.9,0,-8.6]}/>
    {/* 広場のまわりの小道を、同じ向き（左回り）に間をあけて歩く学生たち。向きは進む向き（円の接線）にそろえる */}
    {[0,1,2,3,4].map(i=>{const th=f*0.0042+base*0.126+i*Math.PI*2/5;const R=3.9;const x=Math.cos(th)*R,z=Math.sin(th)*R;const dx=-Math.sin(th),dz=Math.cos(th);
      return <Person key={i} at={[x,0,z]} rotY={Math.atan2(dx,dz)} s={1.1} walk={f*0.2+i} cloth={['#e0604f','#f2c14e','#5fa8d3','#8c6bc7','#6fbf8a'][i]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[i%3]} face="smile" bag={i===2}/>;})}
    <Crowd n={6} cols={3} at={[-4.6,0,-4.2]} rotY={0.4} s={1.05} seed={3} t={f*0.05}/>
    {TREES.map((q,i)=><group key={i} position={[q[0],0,q[2]]} rotation={[0.012*Math.sin(f*0.06+i),0,0.018*Math.sin(f*0.05+i*1.7)]}>{i%3===0?<Pine at={[0,0,0]} s={0.95}/>:<Tree at={[0,0,0]} seed={i} s={1.0} color={WINTER[i%3]}/>}</group>)}
    {[[-5.6,0,1.8],[5.7,0,1.6],[-5.2,0,-2.6],[5.4,0,-2.4]].map((q,i)=><Bush key={i} at={q} seed={i}/>)}
    {/* キャンパスの外の町（時間帯つきの町のジオラマ部品） */}
    <TownDiorama s={s} time="night"/>
    {/* 人工衛星：町の上の夜空を渡る（9行） */}
    <Satellite at={mix([-9,6.5,-16],[9,7.5,-16],sat)} rotY={0.4+sat*0.6} s={2.2} tilt={0.3}/>
  </NightStage>;};

// ======================= 場面2：天文台のドームの中（8行の後半） =======================
// 色の組み：壁＝紺／床＝鉄の青灰／主役＝白い望遠鏡／差し色＝赤い作業灯。屋根のすき間から星空。
export const DomeIn:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base;
  const L=(n:number)=>LN[n-1].start;
  const shots:Shot[]=[
    {t:0,cam:[0.35,0.38,2.2],cam2:[0.1,0.42,2.0],look:[0,1.45,-1.4]},                          // 中景：開いた屋根のすき間と星空を見上げる
    {t:L(8)+6.4,cam:[-0.35,0.7,1.6],cam2:[-0.4,0.69,1.5],look:[-0.85,0.62,0.95]},              // 寄り：見上げる学生
  ];
  const {cam,look}=shotAt(shots,s);
  return <NightStage cam={cam} look={look} fov={44} tag="天文台の中" ground="#2c4637" lights={[[-1.9,0.9,-1.1,2,5,4],[1.6,1.0,0.6,1,6,5],[-1.2,1.1,1.4,1,6,5],[0,1.25,0.4,1,4,4]]}>
    <DomeRoom R={2.6} H={1.35} slit={1} col={{floor:'#56647c',line:'#6a7a96',wall:'#3e5a92',dome:'#4d68a4',rib:'#8fa3cc'}}/>
    <Telescope at={[0.2,0,-1.2]} rotY={-0.3} s={1.7} up={0.95}/>
    {/* 赤い作業灯（壁ぎわ） */}
    <mesh position={[-2.3,0.9,-1.25]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.05,16,10]}/><meshBasicMaterial color="#ff5a3c" toneMapped={false}/></mesh>
    <LampGlow at={[-2.0,0,-1.1]} h={0.9} r={0.9} color="#ff6a4a" o={0.45}/>
    {[[2.05,0,-0.9,-0.9],[2.2,0,-0.2,-1.3]].map((q,i)=><PlateCrate key={i} at={[q[0],0,q[2]]} rotY={q[3]} s={0.55} seed={i+1}/>)}
    <Person at={[-0.85,0,0.95]} rotY={Math.atan2(0.85,-0.95)} s={1.15} cloth="#3f6fb5" pants="#2b3242" hair={TOWN.HAIR[0]} face="open" bag/>
  </NightStage>;};

// ======================= 2Dの札 =======================
// 図の札：明るいすりガラス＋濃紺の字（黒い板は使わない）
export const paper=(extra:React.CSSProperties={}):React.CSSProperties=>({background:'rgba(255,255,255,.66)',backdropFilter:'blur(14px) saturate(1.1)',WebkitBackdropFilter:'blur(14px)',border:'1.5px solid rgba(255,255,255,.9)',borderRadius:16,boxShadow:'0 10px 30px rgba(20,40,75,.16)',fontFamily:FACT.SANS,color:NAVY,...extra});
export const SUBC='#3d5275';
// 右の図の列（画面の右4割）。主役の3Dは左1/3、図はこの列に置く
export const COL={left:1150,width:700};
export const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);

// 図を出している間、右の列の背景を少しぼかして薄くする（左の主役はくっきり）
export const Veil:React.FC<{a:number}>=({a})=>a<=0?null:<div style={{position:'absolute',top:0,bottom:0,right:0,width:860,opacity:a,
  backdropFilter:'blur(5px)',WebkitBackdropFilter:'blur(5px)',background:'linear-gradient(90deg,rgba(14,26,58,0) 0%,rgba(14,26,58,.30) 22%,rgba(14,26,58,.38) 100%)',
  maskImage:'linear-gradient(90deg,transparent 0%,#000 20%)',WebkitMaskImage:'linear-gradient(90deg,transparent 0%,#000 20%)'}}/>;

// 1行目：答えの1文（右の列）
export const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12),b=io(t-40,12);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:190,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'26px 40px'})}}>
      <div style={{fontSize:38,fontWeight:900,color:SUBC}}>冥王星の3分の1もある星が</div>
      <div style={{fontSize:96,fontWeight:900,lineHeight:1.12,marginTop:8}}><span style={{color:'#d9604f'}}>7年前</span>から、<br/>写っていた</div>
      <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:12,opacity:b}}>誰でも見られる、公開された写真の中に</div>
    </div></div>;};

// 2行目：かかった時間（右上）
export const Timer:React.FC<{t:number}>=({t})=>{const a=io(t,8);const k=Math.min(1,Math.max(0,(t-6)/(3.6*FPS)));const m=Math.round(298*(1-Math.pow(1-k,2)));
  return <div style={{position:'absolute',right:60,top:40,opacity:a,...paper({padding:'14px 26px',textAlign:'center'})}}>
    <div style={{fontSize:24,fontWeight:800,color:SUBC}}>AIがかかった時間</div>
    <div style={{fontSize:76,fontWeight:900,fontVariantNumeric:'tabular-nums',letterSpacing:2}}>{Math.floor(m/60)}<span style={{fontSize:44}}>時間</span>{String(m%60).padStart(2,'0')}<span style={{fontSize:44}}>分</span></div>
  </div>;};

// 6行目：まだ読まれていないデータ（右の列に2枚）
export const Bubbles:React.FC<{t:number}>=({t})=>{const A=[{y:230,at:60,h:'スマホの写真',s:'何千枚も、撮ったまま'},{y:450,at:105,h:'健康診断の記録',s:'毎年、封筒にしまったまま'}];
  return <>{A.map((b,i)=>{const a=io(t-b.at,10);return <div key={i} style={{position:'absolute',left:COL.left+40,width:560,top:b.y,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'20px 30px'})}}>
    <div style={{fontSize:46,fontWeight:900}}>{b.h}</div><div style={{fontSize:28,fontWeight:700,color:SUBC,marginTop:6}}>{b.s}</div>
    <div style={{fontSize:22,fontWeight:800,color:'#d9604f',marginTop:8}}>まだ誰も読んでいない</div></div>;})}</>;};

// 定点：積ん読の棚（4段：空・体・過去・あなた）。big 1＝右の列に大きく、0＝左上の角（日付の下）
export const ROWS=['空','体','過去','あなた'];
export const Shelf:React.FC<{t:number,big:number,lit:number,filled?:boolean}>=({t,big,lit,filled=false})=>{const a=io(t,12);const sc=0.55+0.45*big;
  const x=36+(COL.left+90-36)*big,y=84+(220-84)*big;
  return <div style={{position:'absolute',left:x,top:y,transform:`scale(${sc})`,transformOrigin:'left top',opacity:a}}>
    <div style={{...paper({padding:'14px 16px 16px',width:440})}}>
      <div style={{fontSize:26,fontWeight:900,marginBottom:8}}>AIが読み直す「積ん読の棚」</div>
      {ROWS.map((r,i)=>{const on=i===lit;const empty=i===3&&!filled&&lit!==3;
        return <div key={i} style={{display:'flex',alignItems:'center',gap:12,height:62,borderBottom:'8px solid #8a5a3a',marginTop:i?6:0}}>
          <div style={{width:96,fontSize:28,fontWeight:900,color:on?'#d9604f':NAVY}}>{r}</div>
          <div style={{display:'flex',alignItems:'flex-end',gap:3,height:54}}>
            {empty?<div style={{fontSize:20,color:'#6f7f99',fontWeight:700,paddingBottom:6}}>（まだ空っぽ）</div>:
              Array.from({length:12},(_,j)=><div key={j} style={{width:14,height:34+((j*7+i*5)%18),borderRadius:2,background:on?['#f0a24a','#e8c26a','#d9604f'][j%3]:['#9fb3c8','#c8b89a','#a7c3a0','#d1a7a0'][(j+i)%4]}}/>)}
          </div></div>;})}
    </div></div>;};

// 10行目：ずらして重ねるの説明（右の列）
export const StackNote:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:250,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'20px 32px'})}}>
      <div style={{fontSize:50,fontWeight:900,lineHeight:1.25}}>何枚もの写真を<br/><span style={{color:'#d9604f'}}>ずらして重ねる</span></div>
      <div style={{display:'flex',gap:6,margin:'16px 0 6px'}}>{[0,1,2,3,4].map(i=><div key={i} style={{width:70,height:70,borderRadius:6,background:'#16213a',position:'relative',marginLeft:i?-34:0,boxShadow:'0 2px 6px rgba(0,0,0,.25)'}}><div style={{position:'absolute',left:26+i*0,top:30,width:10,height:10,borderRadius:5,background:'#f0a24a',opacity:0.35+0.13*i}}/></div>)}</div>
      <div style={{fontSize:28,fontWeight:700,color:SUBC,marginTop:6}}>1区画で、最大2万5千通りのずらし方を試した</div>
    </div></div>;};

// 字幕
export const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out.map(c=>c.replace(/、$/,''));};
export const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
export const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
export const SRC='Anthropic（2026年12月8日）';
export const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={1:{kind:'fact',src:SRC},2:{kind:'fact',src:SRC},3:{kind:'fact',src:SRC},4:{kind:'fact',src:SRC},5:{kind:'fact',src:SRC},6:null,7:null,
  8:{kind:'fact',src:SRC+'・第9惑星は2016年に予想された未発見の惑星'},9:{kind:'fact',src:SRC+'（TESS・すばる望遠鏡ほかの公開データ）'},10:{kind:'fact',src:SRC}};

export const Ep21Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  const inFrom=S(8)+Math.round(3.4*FPS),inTo=S(9);
  const shelfT=f-S(7);const big=n===7?1-ez(f,S(8)-24,S(8)-2):0;const lit=n>=8?0:-1;
  // 画面の割合は3通り：情景（3Dだけ）／解説（3D6割＋右の図4割、右をぼかす）／細かいデータ（図だけ全画面、3Dを強くぼかす）
  const full=ez(f,S(4)+18,S(4)+30)*(1-ez(f,S(4)+75,S(4)+90));
  const on=(a:number,b:number)=>ez(f,a,a+12)*(1-ez(f,b-12,b));
  const veil=Math.max(on(S(1)+2,S(2)-2),on(S(5),S(6)-2),on(S(6)+50,S(7)-2),big>0?on(S(7),S(8)-10):0,on(S(10)+88,EP21P_DUR+20));
  return <AbsoluteFill style={{background:'#14244f'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z21/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP21P_DUR}/>
    <AbsoluteFill style={{filter:full>0?`blur(${(full*9).toFixed(2)}px) brightness(${(1+full*0.08).toFixed(3)})`:undefined}}>
      <Sequence from={0} durationInFrames={inFrom} layout="none"><AbsoluteFill><World base={0}/></AbsoluteFill></Sequence>
      <Sequence from={inFrom} durationInFrames={inTo-inFrom} layout="none"><AbsoluteFill><DomeIn base={inFrom/FPS}/></AbsoluteFill></Sequence>
      <Sequence from={inTo} layout="none"><AbsoluteFill><World base={inTo/FPS}/></AbsoluteFill></Sequence>
    </AbsoluteFill>
    {full>0&&<AbsoluteFill style={{background:`rgba(14,26,58,${(full*0.38).toFixed(3)})`}}/>}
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
