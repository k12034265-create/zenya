// 12本目A 試作：3Dの場面（昼のオフィスの月めくりカレンダー＝定点／研究室のアカツキ／黒塗りの紙）
// 作りの決まり：高さは上面から置く／文字は立体に書かず画面に重ねる／影は形を決めた影（Shade）／半透明を重ねて入れ替えない
import React from 'react';
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import {useThree} from '@react-three/fiber';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {RoomShell,Window,Desk,Bookshelf,PaperStack,Plant,WallClock,Whiteboard,OfficeChair,Mug,DeskLamp,DESK_TOP} from './RoomKit';
import {DesktopPC} from './InfraKit';
import {Person} from './TownKit';
import {AiNet} from './AIDesign';
import {st,en,at,cl,ease,fo} from './c12script';
const LINT=!!(getInputProps() as any).lint;

export const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';export const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
export const ORANGE='#f08a3c';export const RED='#d9423b';export const INK='#1d2330';export const GREEN='#2f7a4f';export const BLUE='#2f5d8a';
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};

// ================= 場所 =================
export const O0=V(0,0,0);    // オフィス（月めくりカレンダー）
export const L0=V(40,0,0);   // 研究室（アカツキと研究者）
// オフィスの奥の壁（内側の面）
export const WZ=-3;
// 月めくりカレンダー：奥の壁にかかる。CAL_* は表の面の中心と大きさ
export const CAL_X=0.2,CAL_Y=1.62,CAL_W=1.2,CAL_H=1.5,CAL_Z=WZ+0.03;
// 付箋（春・夏・秋・冬）：カレンダーの右の余白に縦に並ぶ
export const NOTE=['春','夏','秋','冬'];export const noteXY=(i:number)=>[CAL_X+CAL_W/2+0.26,CAL_Y+0.5-i*0.34];
export const noteAp=(i:number)=>at('o8',['春','夏','秋','冬'][i])-0.1;
// めくれた月（0=2026年12月, 1=2027年3月）
export const calPage=(s:number)=>s>=at('b1','2027年')-0.3?1:0;
export const calFlip=(s:number)=>{const a=at('b1','2027年')-0.75;return cl((s-a)/0.45);};

// ================= カメラ：場面ごとに「ここからここへゆっくり」。場面の間はカット =================
type Shot=[THREE.Vector3,THREE.Vector3,number];
type Seg=[number,string,Shot,Shot];
const sh=(o:THREE.Vector3,p:number[],l:number[],f=40):Shot=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const OW:Shot=sh(O0,[0.2,1.75,3.6],[0.2,1.45,WZ],46);
const OC:Shot=sh(O0,[0.55,1.65,0.2],[0.45,1.6,WZ],40);   // カレンダーに寄る
const LW:Shot=sh(L0,[1.3,1.6,2.6],[0,1.1,-0.3],38);
const LC:Shot=sh(L0,[0.5,1.35,1.5],[-0.15,1.12,-0.2],36);
const sg=(t:number,pl:string,a:Shot,b:Shot):Seg=>[t,pl,a,b];
export const SEG=():Seg[]=>[
  sg(0,'O',sh(O0,[0.2,1.8,4.2],[0.2,1.45,WZ],46),OW),
  sg(st('o2')-0.1,'O',OW,sh(O0,[0.4,1.7,1.4],[0.3,1.55,WZ],42)),
  sg(st('o3')-0.1,'-',OW,OW),                // 2Dのグラフ
  sg(st('o4')-0.1,'L',LW,LC),
  sg(st('o5')-0.1,'N',sh(L0,[0.9,1.9,1.6],[-0.1,0.8,-0.15],38),sh(L0,[0.6,1.7,1.2],[-0.1,0.8,-0.15],36)),
  sg(st('o6')-0.15,'-',OW,OW),               // 証拠（2D）・手帳（実写）
  sg(st('o8')-0.2,'O',OW,OC),
  sg(st('o9')-0.1,'O',OC,sh(O0,[0.95,1.5,-0.9],[0.85,1.25,WZ],36)),
  sg(en('o9')+0.3,'-',OW,OW),                // タイトル
  sg(st('a1')-0.4,'O',sh(O0,[0.3,1.75,3.2],[0.2,1.5,WZ],46),sh(O0,[0.3,1.72,2.6],[0.2,1.5,WZ],44)),
  sg(st('a2')-0.15,'-',OW,OW),               // 実写・2D
  sg(st('a6')-0.1,'O',sh(O0,[-1.2,1.6,1.8],[-1.6,1.1,-1.0],40),sh(O0,[-1.0,1.6,1.4],[-1.6,1.1,-1.0],40)),
  sg(st('a7')-0.1,'-',OW,OW),
  sg(st('a9')-0.15,'L',sh(L0,[1.6,1.45,2.0],[0.1,1.15,-0.2],36),LC),
  sg(st('a10')-0.1,'L',LW,sh(L0,[1.0,1.5,2.0],[0.2,1.0,-0.2],38)),
  sg(st('a11')-0.15,'-',OW,OW),
  sg(st('a16')-0.15,'N',sh(L0,[1.1,1.75,1.9],[0,0.85,-0.15],38),sh(L0,[0.7,1.55,1.3],[0,0.85,-0.15],36)),
  sg(st('a17')-0.15,'-',OW,OW),              // 黒塗りのページ（2D）
  sg(st('a21')-0.2,'O',OW,OC),
  sg(st('b1')-0.4,'O',OC,sh(O0,[0.45,1.65,-0.6],[0.4,1.6,WZ],36)),
];
let _seg:Seg[]|null=null;const segs=()=>_seg??(_seg=SEG());
export const place=(s:number)=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;return S[i][1];};
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const [a,,A,B]=S[i];const b=i<S.length-1?S[i+1][0]:a+20;const u=sm((s-a)/(b-a));
  return {pos:A[0].clone().lerp(B[0],u),look:A[1].clone().lerp(B[1],u),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2)];};
export const isNight=(s:number)=>place(s)==='N';
const Rig:React.FC<{p:Pose}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 月めくりカレンダー（文字は書かず、マス目の線だけ。月の文字は画面に重ねる） =================
const texCache:{[k:string]:THREE.Texture}={};
const calTex=(k:number)=>{const key='cal'+k;if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=480;c.height=600;const g=c.getContext('2d')!;
  g.fillStyle='#fbf8f1';g.fillRect(0,0,480,600);g.fillStyle=k===1?'#7cc47f':'#d9423b';g.fillRect(0,0,480,150);  // 月の帯（文字は重ねる）
  g.strokeStyle='#cfc8bb';g.lineWidth=3;for(let r=0;r<=5;r++){g.beginPath();g.moveTo(24,190+r*76);g.lineTo(456,190+r*76);g.stroke();}
  for(let q=0;q<=7;q++){g.beginPath();g.moveTo(24+q*61.7,190);g.lineTo(24+q*61.7,570);g.stroke();}
  g.fillStyle='#e9e2d4';g.fillRect(24,160,432,26);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
export const Calendar:React.FC<{s:number}>=({s})=>{const pg=calPage(s);const fl=calFlip(s);const now=s>=at('b1','2027年')-0.75&&fl<1;
  return <group position={[CAL_X,0,CAL_Z]}>
    {/* 台紙と、壁に付く釘 */}
    <RBox w={CAL_W+0.06} h={CAL_H+0.06} d={0.012} r={0.004} at={[0,CAL_Y-CAL_H/2-0.03,-0.024]} color={'#e4ddd1'} shadow={false}/>
    <mesh position={[0,CAL_Y+CAL_H/2+0.05,-0.015]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.012,0.012,0.03,10]}/><meshStandardMaterial color="#8d949c" metalness={0.6} roughness={0.3}/></mesh>
    {/* 今の月のページ（めくる途中は上の辺を軸に回る） */}
    <mesh position={[0,CAL_Y,-0.012]}><planeGeometry args={[CAL_W,CAL_H]}/><meshStandardMaterial map={calTex(pg)} roughness={0.9}/></mesh>
    {now&&<group position={[0,CAL_Y+CAL_H/2,-0.008]} rotation={[-Math.PI*0.95*ease(fl),0,0]}><mesh position={[0,-CAL_H/2,0]}><planeGeometry args={[CAL_W,CAL_H]}/><meshStandardMaterial map={calTex(0)} roughness={0.9} side={THREE.DoubleSide}/></mesh></group>}
    {/* とじ金具（リング） */}
    {[-0.4,-0.2,0,0.2,0.4].map(x=><mesh key={x} position={[x,CAL_Y+CAL_H/2-0.02,-0.004]} rotation={[0,0,0]}><torusGeometry args={[0.022,0.005,8,20]}/><meshStandardMaterial color="#6b7280" metalness={0.7} roughness={0.3}/></mesh>)}
  </group>;};
// 付箋（春夏秋冬）：壁に貼る薄い紙。文字は画面に重ねる
const NOTE_C=['#f7b7c8','#9fd8a8','#f5c27a','#a9c9ef'];
export const Notes:React.FC<{s:number}>=({s})=><>{[0,1,2,3].map(i=>{const k=s<noteAp(i)?0:ease((s-noteAp(i))/0.3);if(k<=0)return null;const [x,y]=noteXY(i);const win=i===3&&s>=st('o9')-0.1&&s<en('o9')+0.3;const hot=(i===0&&s>=st('b1')-0.4);
  return <group key={i} position={[x,y,WZ+0.004+i*0.0005]} rotation={[0,0,(rnd(i)-0.5)*0.12]} scale={[k,k,1]}>
    <mesh><planeGeometry args={[0.3,0.28]}/><meshStandardMaterial color={win?'#e8574f':hot?'#f29ab2':NOTE_C[i]} roughness={0.85} side={THREE.DoubleSide}/></mesh></group>;})}</>;
// オフィス：窓と机と人。カレンダーは奥の壁
const Office:React.FC<{s:number}>=({s})=><group position={O0}>
  <RoomShell w={9} d={6} h={2.9} at={[0,0,0]} open={['front']}/>
  <Window at={[-4.5,0,-0.6]} rotY={Math.PI/2} w={1.6} h={1.3} sill={0.9}/>
  <Window at={[-4.5,0,1.4]} rotY={Math.PI/2} w={1.6} h={1.3} sill={0.9}/>
  <Calendar s={s}/><Notes s={s}/>
  <WallClock at={[-1.6,2.25,WZ]} hour={10.1+s/3600}/>
  <Whiteboard at={[2.3,0,WZ+0.35]} w={1.6} h={1.0}/>
  <Bookshelf at={[3.7,0,WZ+0.2]} w={0.9} h={1.8} seed={3}/>
  <Plant at={[-3.9,0,-2.4]} s={2.2} seed={2}/>
  {/* 手前の机の島：2つ。人が作業している */}
  {[[-1.6,-1.0],[1.6,0.2]].map(([x,z],j)=><group key={j}>
    <Desk at={[x,0,z]} w={1.8} d={0.8}/>
    <DesktopPC at={[x-0.4,DESK_TOP,z-0.15]} rotY={0} tower={false} accent={j?'#6fb3d2':'#7cc47f'}/>
    <DesktopPC at={[x+0.45,DESK_TOP,z-0.15]} rotY={0} tower={false} accent={'#f2a65a'}/>
    <Mug at={[x+0.82,DESK_TOP,z+0.18]}/>
    <PaperStack at={[x-0.82,DESK_TOP,z+0.12]} n={6} seed={j}/>
    <OfficeChair at={[x+0.45,0,z+0.75]} rotY={Math.PI}/>
    <Person at={[x-0.4,0,z+0.78]} rotY={Math.PI} s={2.6} cloth={j?'#6b8fb3':'#c26a3a'} pants={'#3b4252'} hair={j?'#2b2420':'#5a3a22'}/>
  </group>)}
  <Person at={[-0.1,0,-2.2]} rotY={0.4} s={2.6} cloth={'#5d8a5a'} pants={'#2f3640'} hair={'#1d1a18'} walk={s*4.2}/>
</group>;

// ================= 研究室：机の上のアカツキ、白衣の研究者、増える紙 =================
// 黒塗りの紙：紙（板）＋黒い帯（3mm上）。一番上の面にだけ帯を描く
const redTex=(seed:number)=>{const key='red'+seed;if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=300;c.height=400;const g=c.getContext('2d')!;g.fillStyle='#fbf8f1';g.fillRect(0,0,300,400);
  for(let i=0;i<7;i++){const w=120+rnd(seed*7+i)*130;const black=rnd(seed*13+i)>0.25;g.fillStyle=black?'#0d0f13':'#c9c4ba';g.fillRect(30,50+i*45-(i===0?10:8),w,i===0?20:16);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
// 黒塗りの紙：紙の箱1つ＋上面3mmに模様の板1枚（行ごとの板は作らない）
const Redacted:React.FC<{p:number[],rot:number,seed:number}>=({p,rot,seed})=><group position={p as any} rotation={[0,rot,0]}>
  <RBox w={0.3} h={0.004} d={0.4} r={0.002} at={[0,0,0]} color={'#fbf8f1'} shadow={false}/>
  <mesh position={[0,0.0072,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.296,0.396]}/><meshBasicMaterial map={redTex(seed)}/></mesh>
</group>;
export const AI_P=[-0.35,DESK_TOP+0.42,-0.1];
const Lab:React.FC<{s:number,night:boolean}>=({s,night})=>{
  // 研究の紙：a10で、AIの側に紙が積み上がる
  const n=s<st('a10')-0.2?3:Math.min(18,3+Math.floor((s-st('a10')+0.2)/0.25));
  // 黒塗りの紙：o5 と a16 で上から落ちてくる
  const t0=s<st('a16')-0.3?st('o5'):st('a16');const drops=Array.from({length:6},(_,i)=>{const a=t0+0.25+i*0.42;const k=ease((s-a)/0.45);return {k,i};}).filter(d=>d.k>0);
  return <group position={L0}>
    <RoomShell w={7} d={5} h={2.8} at={[0,0,0]} open={['front']} lights={!night} wall={night?'#3a3f4d':'#eef0ee'}/>
    <Whiteboard at={[0.4,0,-2.1]} w={1.8} h={1.0}/>
    <Bookshelf at={[-2.3,0,-2.3]} w={0.9} h={1.8} seed={7}/>
    <Plant at={[2.6,0,-2.1]} s={2.2} seed={5}/>
    <Desk at={[0,0,0]} w={1.9} d={0.85} drawer/>
    <DesktopPC at={[0.45,DESK_TOP,-0.2]} tower={false} accent={'#6fb3d2'} on={night?0:1}/>
    {night&&<DeskLamp at={[0.85,DESK_TOP,-0.25]} rotY={-0.6}/>}
    <Shade at={[AI_P[0],DESK_TOP,AI_P[2]]} w={0.36} d={0.36} h={0.2} round o={0.3}/>
    <group userData={{float:true}}><AiNet f={s*30} p={AI_P} s={0.2} power={night?0.35:0.5} n={46}/></group>
    {/* 研究の紙（AIの横） */}
    {!night&&<PaperStack at={[-0.75,DESK_TOP,0.15]} n={n} seed={4}/>}
    {/* 白衣の研究者 */}
    {!night&&<Person at={[1.2,0,-0.85]} rotY={-1.9} s={2.6} cloth={'#f4f4f0'} pants={'#4b5563'} hair={'#2b2420'}/>}
    {/* 黒塗りの紙が落ちて重なる */}
    {night&&drops.map(({k,i})=><Redacted key={i} p={[0.05+(rnd(i)-0.5)*0.18,DESK_TOP+0.002+i*0.011+(1-k)*0.9,0.12+(rnd(i+9)-0.5)*0.12]} rot={(rnd(i+3)-0.5)*0.5+(1-k)*0.8} seed={i}/>)}
  </group>;};

export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const pl=place(s);const night=pl==='N';
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[night?'#0e1118':'#f1e6d6']}/>
    <hemisphereLight args={['#fff6ea',night?'#2a2f42':'#b89c7c',night?0.35:1.15]}/>
    <ambientLight intensity={night?0.04:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.35} color={'#ffffff'}/>}
    {night&&<pointLight position={[L0.x+0.8,1.5,0.2]} intensity={2.2} distance={4} color={'#ffd9a0'}/>}
    {(pl==='O'||pl==='-')&&<Office s={s}/>}
    {(pl==='L'||pl==='N')&&<Lab s={s} night={night}/>}
  </>;};
