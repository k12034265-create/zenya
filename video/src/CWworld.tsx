// 超知能と人類の戦争 試作3分：3Dの場面
// W=作戦室（地図台と武器カード5枚）／N=核の発射盤（横の席にアカツキ）／S=夕方の空（自分で標的を選ぶ無人機）
// U=1983年の警戒センター（緑の画面）／F=2031年の指揮所（もしも）
// 作りの決まり：高さは上面から置く／影は形を決めた影（Shade）／半透明を重ねて入れ替えない／文字は立体に書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import {useThree} from '@react-three/fiber';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {RoomShell,Desk,OfficeChair,DeskLamp,WallClock,DESK_TOP} from './RoomKit';
import {WarTable,WAR_TOP,AttackDrone,ARMY} from './WeaponKit';
import {Person,TOWN} from './TownKit';
import {Sitter,PERSON_S,Hand} from './LifeKit';
import {OldComputer} from './SciKit';
import {Display} from './PropKit';
import {AiNet} from './AIDesign';
import {st,en,at,cl} from './cwscript';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ================= 場所 =================
export const W0=V(0,0,0),N0=V(30,0,0),S0=V(60,0,0),U0=V(90,0,0),F0=V(120,0,0);
// カード：地図台の手前に5枚並べる（台の中心から）
export const CARD_W=0.26,CARD_D=0.36,CARD_T=0.014;
export const cardPos=(i:number)=>[-0.72+i*0.36,WAR_TOP+0.010,0.42];
// 1枚目が表に返る時刻
export const flip1=()=>at('c1','1枚目')+0.15;

// ================= カメラ =================
type Shot=[THREE.Vector3,THREE.Vector3,number];
type Seg=[number,string,Shot,Shot];
const sh=(o:THREE.Vector3,p:number[],l:number[],f=40):Shot=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const sg=(t:number,pl:string,a:Shot,b:Shot):Seg=>[t,pl,a,b];
const TT=WAR_TOP;
const WIDE:Shot=sh(W0,[0.2,2.6,3.6],[0,TT,0],42);
// 場所：W 作戦室／N 発射盤／S 空／U 1983年／F 2031年／-=2Dの画面（後ろは作戦室）
export const SEG=():Seg[]=>[
  sg(0,'W',sh(W0,[0.0,2.35,1.45],[0,TT,0.25],40),sh(W0,[0.0,2.0,1.15],[0,TT,0.3],38)),           // カード5枚を上から
  sg(st('o2')-0.1,'N',sh(N0,[1.3,1.35,1.9],[0.1,0.9,0],38),sh(N0,[0.9,1.25,1.4],[0.15,0.9,0],36)),
  sg(st('o3')-0.1,'S',sh(S0,[0,1.6,6],[0,2.2,0],44),sh(S0,[0.3,1.5,5.2],[0,2.2,0],42)),
  sg(st('o4')-0.1,'-',WIDE,WIDE),                                                              // 計算所（実写）〜証拠〜スマホ
  sg(st('o8')-0.15,'W',sh(W0,[0.0,1.85,1.35],[0,TT,0.35],40),sh(W0,[0.05,1.75,1.25],[0,TT,0.35],38)),
  sg(st('o9')-0.1,'W',sh(W0,[2.4,2.4,3.0],[0,TT,0],42),sh(W0,[2.0,2.3,2.7],[0,TT,0],42)),          // 台を囲む人
  sg(en('o9')+0.3,'-',WIDE,WIDE),                                                              // タイトル
  sg(st('r1')-0.4,'W',sh(W0,[-2.6,2.2,2.4],[0,TT+0.2,0],42),sh(W0,[-2.2,2.0,2.1],[0,TT+0.2,0],42)),
  sg(st('r2')-0.15,'-',WIDE,WIDE),                                                             // 年表パネル
  sg(st('r4')-0.1,'W',sh(W0,[0.4,1.75,1.55],[-0.5,TT,0.4],40),sh(W0,[0.0,1.55,1.05],[-0.72,TT,0.42],36)),
  sg(st('c1')-0.1,'W',sh(W0,[-0.72,1.45,0.95],[-0.72,TT,0.42],36),sh(W0,[-0.72,1.35,0.85],[-0.72,TT,0.42],34)),
  sg(st('c2')-0.15,'U',sh(U0,[0.6,1.55,2.6],[0,1.05,-0.6],40),sh(U0,[0.35,1.45,2.0],[0,1.05,-0.8],38)),
  sg(st('c4')-0.15,'-',WIDE,WIDE),                                                             // 太陽と雲の図
  sg(st('f1')-0.2,'F',sh(F0,[2.6,1.8,3.2],[0,1.1,-0.4],44),sh(F0,[2.1,1.65,2.6],[0,1.1,-0.5],42)),
  sg(st('f3')-0.1,'F',sh(F0,[0.9,1.35,1.55],[0.15,1.0,-0.2],38),sh(F0,[0.75,1.3,1.3],[0.2,1.0,-0.2],36)),
  sg(st('f4')-0.1,'F',sh(F0,[-0.2,1.5,2.4],[0,1.45,-1.6],44),sh(F0,[-0.15,1.48,2.1],[0,1.45,-1.6],44)),
  sg(st('f6')-0.1,'F',sh(F0,[-1.08,1.52,-0.7],[-0.3,1.3,0.1],46),sh(F0,[-1.0,1.5,-0.64],[-0.3,1.3,0.1],43)),   // 将校の顔（赤い光）
  sg(st('f7')-0.1,'F',sh(F0,[1.1,1.2,0.9],[0.55,1.1,-0.05],34),sh(F0,[0.95,1.18,0.75],[0.55,1.1,-0.05],32)),
  sg(st('f8')-0.1,'-',WIDE,WIDE),                                                              // 97%だけの黒い画面
  sg(st('f9')-0.4,'W',sh(W0,[2.6,2.5,3.1],[0,TT,0],42),sh(W0,[2.3,2.4,2.8],[0,TT,0],42)),
  sg(st('k1')-0.15,'-',WIDE,WIDE),                                                             // 締め切りの図
  sg(st('k2')-0.15,'N',sh(N0,[0.55,1.25,0.95],[0.1,0.88,0],34),sh(N0,[0.45,1.2,0.8],[0.1,0.88,0],32)),
];
let _seg:Seg[]|null=null;const segs=()=>_seg??(_seg=SEG());
export const place=(s:number)=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;return S[i][1];};
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const [a,,A,B]=S[i];const b=i<S.length-1?S[i+1][0]:a+20;const u=sm((s-a)/(b-a));
  return {pos:A[0].clone().lerp(B[0],u),look:A[1].clone().lerp(B[1],u),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2)];};
const Rig:React.FC<{p:Pose}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 絵のテクスチャ（カードの表・裏） =================
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
const backTex=()=>canvasTex('cardback',256,356,g=>{g.fillStyle='#1d2a3f';g.fillRect(0,0,256,356);g.strokeStyle='#c9a24a';g.lineWidth=8;g.strokeRect(14,14,228,328);g.lineWidth=2;g.strokeRect(28,28,200,300);
  g.strokeStyle='rgba(201,162,74,.6)';for(let k=0;k<6;k++){g.beginPath();g.arc(128,178,18+k*14,0,Math.PI*2);g.stroke();}});
// 表の絵：1 核ミサイル（ほかの4枚はこの試作では伏せたまま）
const faceTex=(i:number)=>canvasTex('cardface'+i,256,356,g=>{g.fillStyle='#f3ecdc';g.fillRect(0,0,256,356);g.strokeStyle='#1d2a3f';g.lineWidth=8;g.strokeRect(14,14,228,328);
  if(i===0){g.save();g.translate(128,190);g.rotate(-0.5);g.fillStyle='#e8e2d4';g.strokeStyle='#2a3242';g.lineWidth=6;
    g.beginPath();g.moveTo(-20,90);g.lineTo(-20,-60);g.quadraticCurveTo(0,-120,20,-60);g.lineTo(20,90);g.closePath();g.fill();g.stroke();
    g.fillStyle='#d9423b';g.beginPath();g.moveTo(-20,-60);g.quadraticCurveTo(0,-120,20,-60);g.closePath();g.fill();
    g.fillStyle='#2a3242';[[-1],[1]].forEach(([q])=>{g.beginPath();g.moveTo(q*20,50);g.lineTo(q*46,96);g.lineTo(q*20,90);g.closePath();g.fill();});
    g.fillStyle='#f0a64a';g.beginPath();g.moveTo(-14,92);g.lineTo(0,140);g.lineTo(14,92);g.closePath();g.fill();g.restore();}});
// カード：flip=0 で裏、1 で表。up で少し持ち上がる
const WCard:React.FC<{i:number,flip:number,up:number}>=({i,flip,up})=>{const p=cardPos(i);const lift=Math.sin(Math.PI*cl(flip))*0.12+up*0.02;
  return <group position={[p[0],p[1]+lift,p[2]]} userData={{float:lift>0.003?1:0,allowSink:true}}>
    <Shade w={CARD_W*1.1} d={CARD_D*1.1} at={[0,-lift-0.004,0]} h={0.05} o={0.28}/>
    <group rotation={[0,0,Math.PI*cl(flip)]} position={[0,CARD_T/2,0]}>
      <mesh userData={{allowSink:true}}><boxGeometry args={[CARD_W,CARD_T,CARD_D]}/><meshStandardMaterial color={'#1d2a3f'} roughness={0.6}/></mesh>
      <mesh position={[0,CARD_T/2+0.0015,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[CARD_W*0.98,CARD_D*0.98]}/><meshStandardMaterial map={backTex()} roughness={0.6}/></mesh>
      <mesh position={[0,-CARD_T/2-0.0015,0]} rotation={[Math.PI/2,0,Math.PI]}><planeGeometry args={[CARD_W*0.98,CARD_D*0.98]}/><meshStandardMaterial map={faceTex(i)} roughness={0.6}/></mesh>
    </group></group>;};

// ================= W 作戦室 =================
// アカツキの光の網：地図の上をはうように線がのびる（o1）
const WEB=Array.from({length:14},(_,i)=>({a:[(rnd(i*3+1)-0.5)*2.2,(rnd(i*3+2)-0.5)*1.2],b:[(rnd(i*5+7)-0.5)*2.2,(rnd(i*5+9)-0.5)*1.2],d:i*0.18}));
const Web:React.FC<{s:number}>=({s})=>{const t=s-0.4;if(t<0||s>st('o2'))return null;
  return <group position={[0,TT+0.012,0]} userData={{float:1,lintSkip:true}}>{WEB.map((w,i)=>{const k=cl((t-w.d)/0.9);if(k<=0)return null;const x=w.a[0]+(w.b[0]-w.a[0])*k,z=w.a[1]+(w.b[1]-w.a[1])*k;const L=Math.hypot(x-w.a[0],z-w.a[1]);const ang=Math.atan2(z-w.a[1],x-w.a[0]);
    return <group key={i}><mesh position={[(w.a[0]+x)/2,0,(w.a[1]+z)/2]} rotation={[-Math.PI/2,0,-ang]}><planeGeometry args={[Math.max(0.001,L),0.008]}/><meshBasicMaterial color={'#8fe0ff'} toneMapped={false}/></mesh>
      <mesh position={[x,0.004,z]}><sphereGeometry args={[0.012,10,8]}/><meshBasicMaterial color={'#dff6ff'} toneMapped={false}/></mesh></group>;})}</group>;};
const STAFF:[number,number,number,string,any,any][]=[[-1.75,-0.25,Math.PI/2,'#2f3a52','flat',undefined],[1.8,-0.35,-Math.PI/2,'#3a3f4a','smile',undefined],[-0.6,-1.35,0.05,'#2f3a52','flat','bob'],[0.7,-1.35,-0.1,ARMY.OLIVE,'open',undefined]];
const WarRoom:React.FC<{s:number}>=({s})=>{const f1=flip1();const flip=cl((s-f1)/0.7);
  return <group position={W0}>
    <RoomShell w={9} d={7} h={3.0} at={[0,0,-0.6]} open={['front']} wall={'#5b5e66'} floor={'tile'} lights={false}/>
    <WarTable at={[0,0,0]} w={2.6} d={1.6} pieces={10} seed={3}/>
    {[0,1,2,3,4].map(i=><WCard key={i} i={i} flip={i===0?flip:0} up={0}/>)}
    {/* 台を囲む人（作戦室の参謀・架空） */}
    {STAFF.map(([x,z,r,c,fc,hs],i)=><Person key={i} at={[x,0,z]} rotY={r} s={PERSON_S} cloth={c} pants={'#2b2f38'} face={fc} hairStyle={hs} skirt={hs?'#2b2f38':undefined}/>)}
    {/* 壁ぎわの机とスタンド（暖色の灯り） */}
    <Desk at={[-3.3,0,-3.2]} w={1.4} d={0.7}/><DeskLamp at={[-3.7,DESK_TOP,-3.3]} on/>
    <Desk at={[3.3,0,-3.2]} w={1.4} d={0.7}/><DeskLamp at={[3.0,DESK_TOP,-3.3]} on/>
    <WallClock at={[0,2.3,-4.1]} hour={23.2}/>
    {/* 地図の上にアカツキ */}
    <group userData={{float:1}}><AiNet f={s*30} p={[0,TT+0.62,-0.25]} s={0.16} power={0.45} n={46}/></group>
    <Web s={s}/>
  </group>;};

// ================= N 核の発射盤 =================
const Console:React.FC<{s:number}>=({s})=>{const cover=0.0;
  return <group>
    <Shade w={1.9} d={0.9} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={1.8} h={0.78} d={0.7} r={0.03} at={[0,0,-0.1]} color={'#6b737e'} shadow={false}/>
    {/* 斜めの操作面 */}
    <group position={[0,0.78,0.05]} rotation={[-0.35,0,0]}>
      <RBox w={1.7} h={0.04} d={0.45} r={0.01} at={[0,0,0]} color={'#3a414b'} shadow={false} sink/>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[-0.7+(i%6)*0.13,0.043,-0.12+Math.floor(i/6)*0.08]}><cylinderGeometry args={[0.018,0.018,0.012,14]}/><meshStandardMaterial color={['#e6c35a','#7fc28a','#d6dbe2'][i%3]} roughness={0.5}/></mesh>)}
      {/* 赤いボタンと透明でないふたの枠 */}
      <mesh position={[0.45,0.05,0.06]}><cylinderGeometry args={[0.06,0.065,0.03,24]}/><meshStandardMaterial color={'#2a2e34'}/></mesh>
      <mesh position={[0.45,0.075,0.06]}><cylinderGeometry args={[0.045,0.045,0.025,24]}/><meshStandardMaterial color={'#d9423b'} roughness={0.35}/></mesh>
      <mesh position={[0.45,0.11+cover,0.0]} rotation={[0.9,0,0]}><torusGeometry args={[0.07,0.006,8,24]}/><meshStandardMaterial color={'#b9c0c8'} metalness={0.5} roughness={0.3}/></mesh>
    </group>
    {/* 奥の画面 */}
    <RBox w={0.12} h={0.23} d={0.04} r={0.01} at={[0,0.78,-0.42]} color={'#2b3038'} shadow={false}/>
    <RBox w={1.6} h={0.5} d={0.06} r={0.02} at={[0,1.0,-0.42]} color={'#2b3038'} shadow={false}/>
    <mesh position={[0,1.25,-0.385]}><planeGeometry args={[1.48,0.4]}/><meshBasicMaterial color={'#16324a'}/></mesh>
    {Array.from({length:6},(_,i)=><mesh key={i} position={[-0.6+i*0.24,1.25+0.08*Math.sin(i*1.7+s*0.8),-0.378]}><planeGeometry args={[0.16,0.012]}/><meshBasicMaterial color={'#7fd0ff'}/></mesh>)}
  </group>;};
const NukeRoom:React.FC<{s:number}>=({s})=><group position={N0}>
  <RoomShell w={6} d={5} h={2.8} at={[0,0,-0.8]} open={['front']} wall={'#7c828c'} floor={'tile'}/>
  <Console s={s}/>
  {/* 左の席：人（操作員・架空）／右の席：アカツキ */}
  <OfficeChair at={[-0.35,0,0.55]} rotY={Math.PI}/>
  <Sitter at={[-0.35,0.46,0.55]} rotY={Math.PI} cloth={'#3f4a66'} face={'flat'}/>
  <OfficeChair at={[0.45,0,0.55]} rotY={Math.PI}/>
  <group userData={{float:1}}><AiNet f={s*30} p={[0.45,0.98,0.55]} s={0.12} power={0.5} n={46}/></group>
  {s>=st('k2')-0.3&&<Hand at={[0.45,0.98,0.25]} rot={[-0.9,0,0]} s={1} sleeve={'#3f4a66'}/>}
</group>;

// ================= S 夕方の空 =================
const skyTex=()=>canvasTex('eveSky',16,256,g=>{const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#3d4e74');gr.addColorStop(0.55,'#c9866a');gr.addColorStop(1,'#f2c08a');g.fillStyle=gr;g.fillRect(0,0,16,256);});
const SkyPlace:React.FC<{s:number}>=({s})=>{const t=s-st('o3');
  return <group position={S0}>
    <mesh position={[0,4,-14]}><planeGeometry args={[60,24]}/><meshBasicMaterial map={skyTex()} toneMapped={false}/></mesh>
    {[[-9,-13,3.2],[-3,-12.5,2.2],[4,-13,3.6],[10,-12.6,2.4]].map(([x,z,h],i)=><mesh key={i} position={[x,h/2-0.6,z]}><coneGeometry args={[h*1.4,h,4]}/><meshStandardMaterial color={'#5a5f6e'} roughness={1}/></mesh>)}
    <mesh position={[0,-0.6,-6]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,20]}/><meshStandardMaterial color={'#6e6a62'} roughness={1}/></mesh>
    <AttackDrone at={[-2.2+1.6*t,2.3+0.1*Math.sin(t*2),0]} rotY={-Math.PI/2+0.5*sm((t-1.2)/1.0)} bank={0.4*Math.sin(Math.PI*cl((t-1.0)/1.4))} s={1.1} t={t}/>
    <AttackDrone at={[-3.4+1.5*t,2.9,-1.6]} rotY={-Math.PI/2+0.4*sm((t-1.5)/1.0)} s={0.9} t={t+0.5}/>
  </group>;};

// ================= U 1983年の警戒センター =================
const SovietRoom:React.FC<{s:number}>=({s})=><group position={U0}>
  <RoomShell w={7} d={5} h={2.9} at={[0,0,-0.9]} open={['front']} wall={'#3f4a44'} floor={'tile'} lights={false}/>
  {/* 奥の壁の大きな画面（緑） */}
  <RBox w={3.2} h={1.5} d={0.08} r={0.02} at={[0,0.95,-3.36]} color={'#232a26'} shadow={false}/>
  <mesh position={[0,1.7,-3.315]}><planeGeometry args={[3.0,1.3]}/><meshBasicMaterial color={'#0f2a1a'}/></mesh>
  <mesh position={[0,1.7,-3.31]}><ringGeometry args={[0.52,0.535,64]}/><meshBasicMaterial color={'#3fbf6a'}/></mesh>
  <mesh position={[0,1.7,-3.31]}><ringGeometry args={[0.26,0.27,64]}/><meshBasicMaterial color={'#3fbf6a'}/></mesh>
  {/* 机と昔のコンピューター */}
  <Desk at={[0,0,-0.9]} w={2.4} d={0.8} top={'#6d6455'}/>
  {[-0.75,0,0.75].map((x,i)=><OldComputer key={i} at={[x,DESK_TOP,-1.0]} t={s+i}/>)}
  {/* 当直の将校（後ろ姿の影絵・誰かは特定しない） */}
  <OfficeChair at={[0,0,-0.15]} rotY={Math.PI}/>
  <Sitter at={[0,0.46,-0.15]} rotY={Math.PI} cloth={'#4b5a48'} pants={'#353d33'} face={'flat'}/>
</group>;

// ================= F 2031年の指揮所（もしも） =================
const FutureRoom:React.FC<{s:number}>=({s})=>{const alarm=s>=st('f2')&&s<st('f8');const blink=alarm?(0.5+0.5*Math.sin((s-st('f2'))*6)):0;
  return <group position={F0}>
    <RoomShell w={8} d={6} h={3.0} at={[0,0,-0.9]} open={['front']} wall={'#c9d0d8'} floor={'tile'}/>
    {/* 奥の壁の大きな画面（中身は画面に重ねる2Dで出す） */}
    <RBox w={3.4} h={1.6} d={0.08} r={0.03} at={[0,0.65,-3.86]} color={'#1d232c'} shadow={false}/>
    <mesh position={[0,1.45,-3.815]}><planeGeometry args={[3.2,1.4]}/><meshBasicMaterial color={alarm?new THREE.Color('#3a1418').lerp(new THREE.Color('#5a1c20'),blink):new THREE.Color('#14263a')}/></mesh>
    {/* 長い机と画面 */}
    <Desk at={[0,0,-0.6]} w={2.6} d={0.8} top={'#e7e9ec'} leg={'#9aa3ad'}/>
    <Display at={[-0.55,DESK_TOP,-0.8]} w={0.8} h={0.42} screen={alarm?'#5a1c20':'#1f3550'}/>
    <Display at={[0.55,DESK_TOP,-0.8]} w={0.8} h={0.42} screen={'#1f3550'}/>
    {/* 将校（架空）と、横の席のアカツキ */}
    <OfficeChair at={[-0.35,0,0.1]} rotY={Math.PI}/>
    <Sitter at={[-0.35,0.46,0.1]} rotY={Math.PI} cloth={'#2f3a52'} face={'flat'} hairStyle={'short'}/>
    <OfficeChair at={[0.55,0,0.1]} rotY={Math.PI}/>
    <group userData={{float:1}}><AiNet f={s*30} p={[0.55,1.02,0.1]} s={s>=st('f7')?0.13+0.03*sm((s-st('f7'))/1.5):0.12} power={0.5} n={s>=st('f7')?90:46}/></group>
    {/* 天井の非常灯（警報の間だけ赤く点く。光らせすぎない） */}
    <mesh position={[0,2.98,-1.0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[1.2,0.12]}/><meshBasicMaterial color={alarm?new THREE.Color('#ffd7d0').lerp(new THREE.Color('#e0564a'),blink):new THREE.Color('#f4f6f8')} toneMapped={false}/></mesh>
  </group>;};

export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const pl=place(s);
  const night=pl==='W'||pl==='U'||pl==='-';const fut=pl==='F';
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[pl==='S'?'#c9866a':night?'#101318':'#e9edf1']}/>
    <hemisphereLight args={['#fff6ea',night?'#2a2f42':'#b8b2a8',pl==='W'?0.55:pl==='U'?0.35:1.0]}/>
    <ambientLight intensity={night?0.08:0.2}/>
    {(pl==='N'||fut||pl==='S')&&<directionalLight position={[3,8,5]} intensity={pl==='S'?1.1:1.2} color={pl==='S'?'#ffd8b0':'#ffffff'}/>}
    {pl==='W'&&<><pointLight position={[W0.x,2.6,W0.z+0.2]} intensity={6} distance={5} decay={1.6} color={'#ffe2b8'}/><pointLight position={[-3.4,1.4,-3.0]} intensity={1.2} distance={3} color={'#ffb870'}/><pointLight position={[3.4,1.4,-3.0]} intensity={1.2} distance={3} color={'#ffb870'}/></>}
    {pl==='U'&&<><pointLight position={[U0.x,2.0,U0.z-1.5]} intensity={2.4} distance={5} color={'#9fe0b0'}/><pointLight position={[U0.x+1.5,2.4,U0.z+1.0]} intensity={1.0} distance={5} color={'#ffe0b0'}/></>}
    {(pl==='W'||pl==='-')&&<WarRoom s={s}/>}
    {pl==='N'&&<NukeRoom s={s}/>}
    {pl==='S'&&<SkyPlace s={s}/>}
    {pl==='U'&&<SovietRoom s={s}/>}
    {fut&&<FutureRoom s={s}/>}
  </>;};
