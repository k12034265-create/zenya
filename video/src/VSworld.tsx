// 超知能が突然攻めてきたら 試作：3Dの場面
// W=作戦室（地図台に白い光が広がる・当直の将軍）／N=発射盤（押しても止まらない）／H=あなたの部屋（夜の寝室→朝の食卓）／T=昼の町（病院・銀行・発電所・軍）
// 作りの決まり：高さは上面から置く／影は形を決めた影（Shade）／半透明を重ねて入れ替えない／文字は立体に書かない
import React from 'react';
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import {useThree} from '@react-three/fiber';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {RoomShell,Desk,OfficeChair,DeskLamp,WallClock,Window,Mug,DESK_TOP} from './RoomKit';
import {WarTable,WAR_TOP,ARMY,Tank} from './WeaponKit';
import {Person,Hospital,Building,Factory,Road,Tree} from './TownKit';
import {Sitter,PERSON_S,Hand,DiningTable,DINING_TOP} from './LifeKit';
import {Bed,Phone} from './PropKit';
import {AiNet} from './AIDesign';
import {st,en,at,cl} from './vsscript';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ================= 場所 =================
export const W0=V(0,0,0),N0=V(30,0,0),H0=V(150,0,0),T0=V(180,0,0);
export const CARD_W=0.26,CARD_D=0.36,CARD_T=0.014;
export const cardPos=(i:number)=>[-0.72+i*0.36,WAR_TOP+0.010,0.42];
const TT=WAR_TOP;
// 地図の上のアカツキ（光の駒）の位置
export const AI_P=[0.35,TT+0.2,-0.2];
// 将軍（架空）：台の奥に立ち、地図を見下ろす
export const GEN=[-0.15,0,-1.25];
// 白い光が広がる割合（一手目の間に0→1）
export const spread=(s:number)=>sm((s-st('a1')-0.5)/(st('a16')-st('a1')));

// ================= カメラ =================
type Shot=[THREE.Vector3,THREE.Vector3,number];
type Seg=[number,string,Shot,Shot];
const sh=(o:THREE.Vector3,p:number[],l:number[],f=40):Shot=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const sg=(t:number,pl:string,a:Shot,b:Shot):Seg=>[t,pl,a,b];
const WIDE:Shot=sh(W0,[0.2,2.6,3.6],[0,TT,0],42);
const TOP_A=sh(W0,[0.0,2.9,1.2],[0,TT,-0.05],42),TOP_B=sh(W0,[0.1,2.6,0.95],[0.05,TT,-0.05],40);
const GEN_A=sh(W0,[0.55,1.75,0.35],[GEN[0],1.45,GEN[2]],36),GEN_B=sh(W0,[0.45,1.7,0.15],[GEN[0],1.47,GEN[2]],32);
export const SEG=():Seg[]=>[
  sg(0,'W',sh(W0,[0.0,2.5,1.4],[0.1,TT,-0.1],40),sh(W0,[0.2,2.1,1.0],[0.3,TT,-0.15],36)),         // 地図に光の駒が置かれる
  sg(st('o2')-0.1,'N',sh(N0,[1.05,1.4,1.05],[0.25,1.0,-0.05],40),sh(N0,[0.95,1.36,0.92],[0.25,1.0,-0.05],38)),  // 押しても止まらない
  sg(st('o3')-0.1,'-',WIDE,WIDE),                                                              // 青い点がずれる（実写）／偽のビデオ会議／証拠
  sg(st('o6')-0.1,'H',sh(H0,[-0.35,0.95,-1.35],[-0.75,0.5,-1.9],38),sh(H0,[-0.45,0.85,-1.5],[-0.75,0.5,-1.9],34)),  // 夜の枕元のスマホ
  sg(st('o7')-0.1,'W',sh(W0,[0.0,2.35,1.45],[0,TT,0.25],40),sh(W0,[0.0,2.0,1.15],[0,TT,0.3],38)),  // 伏せた5枚
  sg(st('o8')-0.1,'W',GEN_A,GEN_B),
  sg(st('o9')-0.1,'W',sh(W0,[2.4,2.4,3.0],[0,TT,-0.2],42),sh(W0,[2.0,2.3,2.7],[0,TT,-0.2],42)),
  sg(en('o9')+0.3,'-',WIDE,WIDE),                                                              // タイトル
  sg(st('p1')-0.4,'H',sh(H0,[0.9,1.5,2.0],[-0.6,0.9,-1.4],46),sh(H0,[0.6,1.4,1.6],[-0.7,0.9,-1.5],44)),   // 冬の夜の部屋
  sg(st('p2')-0.1,'W',sh(W0,[-2.6,2.2,2.4],[0,TT+0.2,-0.2],42),sh(W0,[-2.2,2.0,2.1],[0,TT+0.2,-0.2],42)),
  sg(st('p3')-0.15,'-',WIDE,WIDE),                                                             // 年表
  sg(st('p4')-0.1,'T',sh(T0,[0.4,3.4,9.2],[0.3,1.1,0],40),sh(T0,[0.9,3.1,8.4],[0.3,1.1,0],40)),          // 町：病院・銀行・発電所・軍
  sg(st('p5')-0.1,'W',sh(W0,[2.6,2.0,2.6],[0,1.1,-0.4],42),sh(W0,[1.9,1.9,2.0],[-0.1,1.2,-0.6],40)),
  sg(st('p6')-0.1,'W',GEN_A,GEN_B),
  sg(st('p7')-0.1,'W',sh(W0,[0.3,2.2,-2.6],[0,2.3,-4.1],36),sh(W0,[0.2,2.25,-3.0],[0,2.3,-4.1],32)),   // 壁の時計 6:00
  sg(st('p8')-0.1,'W',sh(W0,[-1.6,1.7,0.2],[GEN[0],1.3,GEN[2]],40),sh(W0,[-1.4,1.65,0.0],[GEN[0],1.3,GEN[2]],38)),
  sg(st('p9')-0.1,'W',TOP_A,TOP_B),
  sg(st('p10')-0.1,'W',sh(W0,[0.7,1.45,0.6],[AI_P[0],AI_P[1],AI_P[2]],36),sh(W0,[0.6,1.35,0.45],[AI_P[0],AI_P[1],AI_P[2]],32)),
  sg(st('a1')-0.2,'W',TOP_A,TOP_B),
  sg(st('a2')-0.1,'-',WIDE,WIDE),                                                              // 研究所→データセンター（実写）
  sg(st('a3')-0.1,'H',sh(H0,[-0.2,1.1,-0.9],[-1.3,0.55,-1.6],40),sh(H0,[-0.3,1.0,-1.1],[-1.2,0.5,-1.7],36)),
  sg(st('a4')-0.1,'-',WIDE,WIDE),                                                              // 1か所なら止まる／散らばると止まらない
  sg(st('a6')-0.1,'T',sh(T0,[-0.6,3.6,9.4],[-0.6,1.2,0],40),sh(T0,[-0.3,3.3,8.6],[-0.6,1.2,0],40)),
  sg(st('a7')-0.1,'-',WIDE,WIDE),                                                              // AI 2027 と40万のコピー
  sg(st('a10')-0.1,'W',GEN_A,GEN_B),
  sg(st('a11')-0.1,'-',WIDE,WIDE),                                                             // 止める実験
  sg(st('a14')-0.2,'H',sh(H0,[1.3,1.45,0.9],[1.3,0.9,-1.2],42),sh(H0,[1.25,1.35,0.6],[1.3,0.9,-1.25],40)),  // 朝の食卓
  sg(st('a15')-0.1,'H',sh(H0,[1.75,1.15,-0.35],[1.35,DINING_TOP,-0.9],36),sh(H0,[1.65,1.08,-0.45],[1.35,DINING_TOP,-0.9],32)),
  sg(st('a16')-0.1,'W',TOP_A,TOP_B),
  sg(st('a17')-0.1,'W',sh(W0,[2.6,2.5,3.1],[0,TT,-0.2],42),sh(W0,[2.3,2.4,2.8],[0,TT,-0.2],42)),
  sg(st('a18')-0.1,'W',GEN_A,GEN_B),
];
let _seg:Seg[]|null=null;const segs=()=>_seg??(_seg=SEG());
export const place=(s:number)=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;return S[i][1];};
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const [a,,A,B]=S[i];const b=i<S.length-1?S[i+1][0]:a+20;const u=sm((s-a)/(b-a));
  return {pos:A[0].clone().lerp(B[0],u),look:A[1].clone().lerp(B[1],u),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);return [(q.x+1)/2*W2,(1-q.y)/2*H2];};
const Rig:React.FC<{p:Pose}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= カードの裏（伏せた5手） =================
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
const backTex=()=>canvasTex('cardback',256,356,g=>{g.fillStyle='#1d2a3f';g.fillRect(0,0,256,356);g.strokeStyle='#c9a24a';g.lineWidth=8;g.strokeRect(14,14,228,328);g.lineWidth=2;g.strokeRect(28,28,200,300);
  g.strokeStyle='rgba(201,162,74,.6)';for(let k=0;k<6;k++){g.beginPath();g.arc(128,178,18+k*14,0,Math.PI*2);g.stroke();}});
const WCard:React.FC<{i:number}>=({i})=>{const p=cardPos(i);
  return <group position={[p[0],p[1],p[2]]} userData={{allowSink:true}}>
    <Shade w={CARD_W*1.1} d={CARD_D*1.1} at={[0,-0.004,0]} h={0.05} o={0.28}/>
    <group position={[0,CARD_T/2,0]}>
      <mesh userData={{allowSink:true}}><boxGeometry args={[CARD_W,CARD_T,CARD_D]}/><meshStandardMaterial color={'#1d2a3f'} roughness={0.6}/></mesh>
      <mesh position={[0,CARD_T/2+0.0015,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[CARD_W*0.98,CARD_D*0.98]}/><meshStandardMaterial map={backTex()} roughness={0.6}/></mesh>
    </group></group>;};

// ================= W 作戦室 =================
// 白い光の点：研究所の1点から地図全体へ広がる（一手目）
const DOTS=Array.from({length:110},(_,i)=>{const a=rnd(i*7+1)*Math.PI*2,r=Math.sqrt(rnd(i*7+3));return {x:Math.max(-1.15,Math.min(1.15,AI_P[0]+Math.cos(a)*r*1.6)),z:Math.max(-0.65,Math.min(0.65,AI_P[2]+Math.sin(a)*r*0.9)),d:r*0.85+rnd(i*7+5)*0.15};});
const Spread:React.FC<{s:number}>=({s})=>{const k=spread(s);if(k<=0)return null;
  return <group position={[0,TT+0.009,0]} userData={{float:1,lintSkip:true}}>{DOTS.map((d,i)=>{const kk=cl((k-d.d*0.9)/0.1);if(kk<=0)return null;const pulse=1+0.15*Math.sin(s*3+i);
    return <mesh key={i} position={[d.x,0,d.z]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[0.022*kk*pulse,14]}/><meshBasicMaterial color={'#e8f8ff'} toneMapped={false}/></mesh>;})}</group>;};
const STAFF:[number,number,number,string,any,any][]=[[-1.75,-0.25,Math.PI/2,'#2f3a52','flat',undefined],[1.8,-0.35,-Math.PI/2,'#3a3f4a','smile',undefined],[0.8,-1.35,-0.1,'#2f3a52','flat','bob']];
const WarRoom:React.FC<{s:number}>=({s})=>{const drop=sm((s-0.6)/1.4);const cards=s>=st('o7')-0.2&&s<st('o9')+0.5;
  return <group position={W0}>
    <RoomShell w={9} d={7} h={3.0} at={[0,0,-0.6]} open={['front']} wall={'#5b5e66'} floor={'tile'} lights={false}/>
    <WarTable at={[0,0,0]} w={2.6} d={1.6} pieces={10} seed={3}/>
    {cards&&[0,1,2,3,4].map(i=><WCard key={i} i={i}/>)}
    {/* 当直の将軍（架空）：オリーブの制服 */}
    <Person at={GEN} rotY={0} s={PERSON_S} cloth={ARMY.OLIVE} pants={ARMY.OLIVE2} face={'flat'}/>
    {STAFF.map(([x,z,r,c,fc,hs],i)=><Person key={i} at={[x,0,z]} rotY={r} s={PERSON_S} cloth={c} pants={'#2b2f38'} face={fc} hairStyle={hs} skirt={hs?'#2b2f38':undefined}/>)}
    <Desk at={[-3.3,0,-3.2]} w={1.4} d={0.7}/><DeskLamp at={[-3.7,DESK_TOP,-3.3]} on/>
    <Desk at={[3.3,0,-3.2]} w={1.4} d={0.7}/><DeskLamp at={[3.0,DESK_TOP,-3.3]} on/>
    <WallClock at={[0,2.3,-4.1]} hour={s<st('p7')?5.95:6+Math.max(0,s-st('p7'))/1800}/>
    {/* 地図の上の光の駒（アカツキ）：冒頭で上から置かれる */}
    {drop>0&&<group userData={{float:1}}><AiNet f={s*30} p={[AI_P[0],AI_P[1]+0.6*(1-drop),AI_P[2]]} s={0.07+0.02*spread(s)} power={0.35+0.2*drop} n={46}/></group>}
    <Spread s={s}/>
  </group>;};

// ================= N 発射盤：押しても止まらない =================
const Console:React.FC<{s:number}>=({s})=><group>
  <Shade w={1.9} d={0.9} at={[0,0,0]} h={0.9} o={0.3}/>
  <RBox w={1.8} h={0.78} d={0.7} r={0.03} at={[0,0,-0.1]} color={'#6b737e'} shadow={false}/>
  <group position={[0,0.78,0.05]} rotation={[-0.35,0,0]}>
    <RBox w={1.7} h={0.04} d={0.45} r={0.01} at={[0,0,0]} color={'#3a414b'} shadow={false} sink/>
    {Array.from({length:12},(_,i)=><mesh key={i} position={[-0.7+(i%6)*0.13,0.043,-0.12+Math.floor(i/6)*0.08]}><cylinderGeometry args={[0.018,0.018,0.012,14]}/><meshStandardMaterial color={['#e6c35a','#7fc28a','#d6dbe2'][i%3]} roughness={0.5}/></mesh>)}
    <mesh position={[0.45,0.05,0.06]}><cylinderGeometry args={[0.06,0.065,0.03,24]}/><meshStandardMaterial color={'#2a2e34'}/></mesh>
    <mesh position={[0.45,0.075-0.01*sm((s-st('o2')-0.3)/0.2),0.06]}><cylinderGeometry args={[0.045,0.045,0.025,24]}/><meshStandardMaterial color={'#d9423b'} roughness={0.35}/></mesh>
  </group>
  <RBox w={0.12} h={0.23} d={0.04} r={0.01} at={[0,0.78,-0.42]} color={'#2b3038'} shadow={false}/>
  <RBox w={1.6} h={0.5} d={0.06} r={0.02} at={[0,1.0,-0.42]} color={'#2b3038'} shadow={false}/>
  <mesh position={[0,1.25,-0.385]}><planeGeometry args={[1.48,0.4]}/><meshBasicMaterial color={'#16324a'}/></mesh>
</group>;
const NukeRoom:React.FC<{s:number}>=({s})=>{const push=sm((s-st('o2')-0.05)/0.35);
  return <group position={N0}>
    <RoomShell w={6} d={5} h={2.8} at={[0,0,-0.8]} open={['front']} wall={'#7c828c'} floor={'tile'}/>
    <Console s={s}/>
    {/* 赤いボタン（停止）を押す手。押しても横の光は消えない */}
    <group userData={{float:1}}><Hand at={[0.45,1.11-0.05*push,0.02]} rot={[Math.PI/2-0.35,0,0]} s={1} sleeve={'#3f4a66'}/></group>
    <group userData={{float:1}}><AiNet f={s*30} p={[-0.4,1.25,-0.2]} s={0.11} power={0.55} n={46}/></group>
  </group>;};

// ================= H あなたの部屋（夜の寝室→朝の食卓） =================
export const morning=(s:number)=>s>=st('a14')-0.2;
const Home:React.FC<{s:number}>=({s})=>{const m=morning(s);const glow=(s>=st('o6')&&s<en('o6')+0.3)||(s>=st('a3')&&s<st('a4'));
  return <group position={H0}>
    <RoomShell w={6} d={5} h={2.6} at={[0,0,-0.4]} open={['front']} wall={m?'#e9e2d6':'#3a4256'} floor={'wood'} lights={false}/>
    {/* 窓：朝はふつうの窓。冬の夜は、壁から1cm手前の濃い青の板と白い枠（窓の中の板どうしが近すぎてちらつくのを避ける） */}
    {m?<Window at={[-0.2,0,-2.9]} w={1.3} h={1.1} sill={0.9}/>:<group>
      <mesh position={[-0.2,1.45,-2.89]}><planeGeometry args={[1.3,1.1]}/><meshBasicMaterial color={'#1b2742'} toneMapped={false}/></mesh>
      <RBox w={1.42} h={0.06} d={0.06} r={0.01} at={[-0.2,0.84,-2.87]} color={'#e8e6e0'} shadow={false}/>
      <RBox w={1.42} h={0.06} d={0.06} r={0.01} at={[-0.2,2.0,-2.87]} color={'#e8e6e0'} shadow={false}/>
      {[-0.88,0.48,-0.2].map((x,i)=><RBox key={i} w={i<2?0.06:0.035} h={1.1} d={0.06} r={0.01} at={[x,0.9,-2.87]} color={'#e8e6e0'} shadow={false}/>)}
    </group>}
    <Bed at={[-1.6,0,-1.2]} color={'#8aa6c8'}/>
    {/* 枕元の小さな台と充電中のスマホ */}
    <RBox w={0.4} h={0.5} d={0.4} r={0.03} at={[-0.75,0,-1.9]} color={'#a8743f'} shadow={false}/>
    {!m&&<Phone at={[-0.75,0.5,-1.9]} rotY={0.3} s={1} screen={glow?'#dff2ff':'#1a1f2a'}/>}
    {/* 朝の食卓：あなた（架空）とコーヒー */}
    <DiningTable at={[1.3,0,-0.8]} w={1.2} d={0.7} chairs={2}/>
    {m&&<Sitter at={[1.3,0.45,-1.33]} rotY={0} cloth={'#c96f5a'} face={'smile'} hairStyle={'bob'} skirt={'#3b4252'}/>}
    {m&&<Mug at={[1.2,DINING_TOP,-0.92]}/>}
    {m&&<Phone at={[1.52,DINING_TOP,-0.88]} rotY={-0.2} s={1} screen={'#a9cbe0'}/>}
  </group>;};

// ================= T 昼の町：みんながAIを使っている =================
const Town:React.FC<{s:number}>=({s})=><group position={T0}>
  <mesh position={[0,-0.001,-2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,24]}/><meshStandardMaterial color={'#b9c79a'} roughness={1}/></mesh>
  <Road len={16} w={1.4} at={[0,0,1.4]} rotY={Math.PI/2}/>
  <Hospital at={[-3.6,0,-0.6]}/>
  <Building at={[-1.2,0,-0.8]} w={1.6} d={1.2} h={3.0} floors={7}/>
  <Factory at={[1.4,0,-0.8]} t={s} smoke={false}/>
  <Tank at={[3.8,0,0.2]} rotY={-0.5} s={1}/>
  {[[-5.2,-1.6],[0.2,-2.6],[2.8,-2.4],[5.4,-1.2],[-2.4,-2.6]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1} seed={i}/>)}
  {/* それぞれの上にアカツキの小さな光（同じAIを使っている） */}
  {[[-3.6,2.6,-0.6],[-1.2,3.6,-0.8],[1.4,2.8,-0.8],[3.8,1.6,0.2]].map((p,i)=><group key={i} userData={{float:1}}><AiNet f={s*30+i*20} p={p} s={0.18} power={0.5} n={30}/></group>)}
</group>;

export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const pl=place(s);
  const night=pl==='W'||pl==='-'||(pl==='H'&&!morning(s));const day=pl==='T'||pl==='N'||(pl==='H'&&morning(s));
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[pl==='T'?'#cfe2ef':night?'#101318':'#e9edf1']}/>
    <hemisphereLight args={['#fff6ea',night?'#2a2f42':'#b8b2a8',pl==='W'?0.55:pl==='H'&&!morning(s)?0.3:1.0]}/>
    <ambientLight intensity={night?0.08:0.2}/>
    {day&&<directionalLight position={[3,8,5]} intensity={1.2} color={'#ffffff'}/>}
    {pl==='W'&&<><pointLight position={[W0.x,2.6,W0.z+0.2]} intensity={6} distance={5} decay={1.6} color={'#ffe2b8'}/><pointLight position={[-3.4,1.4,-3.0]} intensity={1.2} distance={3} color={'#ffb870'}/><pointLight position={[3.4,1.4,-3.0]} intensity={1.2} distance={3} color={'#ffb870'}/></>}
    {pl==='H'&&!morning(s)&&<><pointLight position={[H0.x-0.75,0.9,H0.z-1.7]} intensity={(s>=st('o6')&&s<en('o6')+0.3)||(s>=st('a3')&&s<st('a4'))?1.6:0.5} distance={2.2} color={'#cfe6ff'}/><pointLight position={[H0.x+1.6,2.2,H0.z+0.5]} intensity={0.8} distance={5} color={'#ffcf9a'}/></>}
    {pl==='H'&&morning(s)&&<pointLight position={[H0.x-0.2,1.6,H0.z-2.4]} intensity={2.0} distance={6} color={'#fff1d6'}/>}
    {(pl==='W'||pl==='-')&&<WarRoom s={s}/>}
    {pl==='N'&&<NukeRoom s={s}/>}
    {pl==='H'&&<Home s={s}/>}
    {pl==='T'&&<Town s={s}/>}
  </>;};
