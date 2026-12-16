// 「明るい昼の世界を物で埋める」3D場面（パターンC）。わざと負けている回（ep03）の作り方を、今の部品キットで組む。
// 部品は既存を使う：TownKit（顔つきの人・家・ビル・店・学校・病院・道・木・街灯・車・雲・山）、InfraKit（冷却塔・発電所・鉄塔・サーバー）、AiNet2（アカツキ）。
// 新しく作ったのは OpenBook（開いた大きな本・めくれるページ）と Signpost（分かれ道の標識）だけ。
// 時間はすべて useCurrentFrame から（useFrame は使わない）。影は形を決めた Shade（毎コマ計算する影は使わない）。
import React,{useMemo} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,interpolate,Easing,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,Shade,RBox} from '../SoftKit';
import {TOWN,Person,Crowd,House,Building,Shop,Factory,Hospital,School,Car,Road,StreetLamp,Bench,Fence,Tree,Pine,Bush,Mountain,Cloud} from '../TownKit';
import {PowerPlant,TowerLine} from '../InfraKit';
import {AiNet2} from '../AiNet2';
import {txt} from '../DKit';
import {SceneLint} from '../SceneLint';
import {Grain} from './AmbientStage';

const LINT=!!(getInputProps() as any).lint;
const FPS=30;
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const rnd=(s:number)=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};

// ---------- 舞台：昼の空・草地・光（影は計算しない） ----------
export const DayStage:React.FC<{cam:number[],look:number[],fov?:number,tag:string,ground?:string,children:any}>=({cam,look,fov=38,tag,ground='#a9cd8c',children})=>{
  const {width,height}=useVideoConfig();const f=useCurrentFrame();
  return <AbsoluteFill style={{background:'linear-gradient(180deg,#8ec9ef 0%,#bfe2f6 45%,#e6f3f8 70%,#e6f3f8 100%)'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,alpha:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov,position:cam as any,near:0.05,far:200}}>
      <SoftCam pos={cam} look={look} fov={fov}/>
      <fog attach="fog" args={['#e6f3f8',26,70]}/>
      <hemisphereLight args={['#fff8ec','#9db884',1.45]}/>
      <directionalLight position={[6,11,7]} intensity={1.75} color="#fff2dc"/>
      <directionalLight position={[-7,5,-4]} intensity={0.4} color="#dfeaff"/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.03,0]}><planeGeometry args={[160,160]}/><meshStandardMaterial color={ground} roughness={1}/></mesh>
      {children}
      {LINT&&<SceneLint s={f/FPS} tag={'3D '+tag}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(40,25,10,.14) 100%)'}}/>
    <Grain/>
  </AbsoluteFill>;};

// ---------- 新しい部品：開いた大きな本（台つき）。turn=0→1 で右のページが左へめくれる ----------
const pageTex=(head:string,lines:string[],accent:string)=>{
  const k='pg'+head+lines.join('|')+accent;
  const c=document.createElement('canvas');c.width=640;c.height=860;const x=c.getContext('2d')!;
  x.fillStyle='#fbf6ea';x.fillRect(0,0,640,860);
  x.fillStyle=accent;x.fillRect(60,70,90,10);
  x.fillStyle='#22283a';x.font='900 92px "Noto Sans JP","Noto Sans CJK JP",sans-serif';x.fillText(head,60,190);
  x.font='800 46px "Noto Sans JP","Noto Sans CJK JP",sans-serif';
  lines.forEach((l,i)=>{x.fillStyle=i===0?accent:'#3a4152';x.fillText(l,60,300+i*80);});
  x.fillStyle='#d9d0bd';for(let i=0;i<5;i++)x.fillRect(60,640+i*36,520-((i*67)%140),12);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;(t as any).userData={k};return t;};
export const OpenBook:React.FC<{at?:number[],rotY?:number,s?:number,turn?:number,a:[string,string[]],b:[string,string[]],c:[string,string[]]}>=({at=[0,0,0],rotY=0,s=1,turn=0,a,b,c})=>{
  // a=左ページ、b=右ページ（めくる前）、c=めくった後の右ページ。めくれる紙の裏は a と同じ色の白紙
  const ta=useMemo(()=>pageTex(a[0],a[1],'#c8644a'),[a[0],a[1].join()]);
  const tb=useMemo(()=>pageTex(b[0],b[1],'#c8644a'),[b[0],b[1].join()]);
  const tc=useMemo(()=>pageTex(c[0],c[1],'#2f8f8a'),[c[0],c[1].join()]);
  const PW=1.0,PH=1.34,TILT=0.62,Y=1.05;   // ページ1枚の幅・高さ、台の傾き、台の上面の高さ
  const ang=Math.PI*turn;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {/* 台（書見台）：脚・天板 */}
    <RBox w={0.5} h={0.08} d={0.5} r={0.03} at={[0,0,0]} color="#8a5a3a"/>
    <mesh position={[0,0.5,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.09,0.92,16]}/><meshStandardMaterial color="#8a5a3a" roughness={0.7}/></mesh>
    <group position={[0,Y,0]} rotation={[TILT,0,0]}>
      <RBox w={PW*2+0.16} h={0.06} d={PH+0.12} r={0.025} at={[0,-0.06,0]} color="#7a3f2e" shadow={false} sink/>
      {/* 左右のページ（少し山なり：中央に向かって下がる） */}
      <group position={[-PW/2-0.01,0.012,0]} rotation={[0,0,-0.05]}><mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[PW,PH]}/><meshStandardMaterial map={ta} roughness={0.9}/></mesh>
        <RBox w={PW} h={0.05} d={PH} r={0.01} at={[0,-0.052,0]} color="#efe6d2" shadow={false}/></group>
      <group position={[PW/2+0.01,0.012,0]} rotation={[0,0,0.05]}><mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[PW,PH]}/><meshStandardMaterial map={turn>0.5?tc:tb} roughness={0.9}/></mesh>
        <RBox w={PW} h={0.05} d={PH} r={0.01} at={[0,-0.052,0]} color="#efe6d2" shadow={false}/></group>
      {/* めくれる1枚：背（x=0）を軸に回る。前半は b の面、後半は裏（白紙）が見える */}
      {turn>0&&turn<1&&<group position={[0,0.03,0]} rotation={[0,0,ang]}>
        <mesh position={[PW/2,0,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[PW,PH]}/><meshStandardMaterial map={tb} side={THREE.FrontSide} roughness={0.9}/></mesh>
        <mesh position={[PW/2,-0.002,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[PW,PH]}/><meshStandardMaterial color="#f6efe0" side={THREE.FrontSide} roughness={0.9}/></mesh>
      </group>}
    </group>
  </group>;};

// ---------- 新しい部品：分かれ道の標識（柱と2枚の矢印板） ----------
export const Signpost:React.FC<{at?:number[],rotY?:number,left:string,right:string,s?:number}>=({at=[0,0,0],rotY=0,left,right,s=1})=>{
  const tl=useMemo(()=>txt('← '+left,{w:760,h:180,bg:'#3f8a5a',fg:'#ffffff',size:96}),[left]);
  const tr=useMemo(()=>txt(right+' →',{w:760,h:180,bg:'#b8463a',fg:'#ffffff',size:96}),[right]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.14} d={0.14} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh position={[0,0.62,0]}><cylinderGeometry args={[0.025,0.03,1.24,12]}/><meshStandardMaterial color="#6b4a33"/></mesh>
    <group position={[-0.36,1.08,0.03]} rotation={[0,0.18,0]}><RBox w={0.84} h={0.2} d={0.03} r={0.01} at={[0,-0.1,0]} color="#3f8a5a" shadow={false}/><mesh position={[0,0,0.017]}><planeGeometry args={[0.8,0.19]}/><meshBasicMaterial map={tl}/></mesh></group>
    <group position={[0.36,0.84,0.03]} rotation={[0,-0.18,0]}><RBox w={0.84} h={0.2} d={0.03} r={0.01} at={[0,-0.1,0]} color="#b8463a" shadow={false}/><mesh position={[0,0,0.017]}><planeGeometry args={[0.8,0.19]}/><meshBasicMaterial map={tr}/></mesh></group>
  </group>;};

// 歩く人（道に沿って進む。向き=進む向き。+z が人の前）
const Walker:React.FC<{from:number[],to:number[],f:number,dur:number,i:number,kid?:boolean,old?:boolean}>=({from,to,f,dur,i,kid,old})=>{
  const k=((f/dur)+i*0.137)%1;const p=mix(from,to,k);const rot=Math.atan2(to[0]-from[0],to[2]-from[2]);
  return <Person at={p} rotY={rot} walk={f*0.26+i} cloth={TOWN.CLOTH[i%8]} hair={TOWN.HAIR[i%3]} skin={TOWN.SKIN[i%3]} face={(['smile','happy','open','flat','wink'] as any)[i%5]} kid={kid} old={old} bag={i%3===0}/>;};

// ======================= C1 予言の本がある広場（1行目） =======================
export const BookPlaza:React.FC<{turnAt?:number}>=({turnAt=150})=>{
  const f=useCurrentFrame();
  const k=ez(f,0,280);const k2=ez(f,280,720);
  const cam=mix(mix([9.5,6.4,13.5],[3.4,2.5,6.2],k),[2.6,2.3,5.2],k2);
  const look=mix(mix([0,0.9,0],[0,1.15,0],k),[0.1,1.15,0],k2);
  const turn=ez(f,turnAt,turnAt+28);
  const T=useMemo(()=>{const r=rnd(11);return Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2+r()*0.2;const d=6.6+r()*1.6;return [Math.cos(a)*d,0,Math.sin(a)*d-1.5,r()];});},[]);
  return <DayStage cam={cam} look={look} fov={36} tag="本の広場">
    {/* 広場の石畳（物の下の影 Shade と同じ高さにしない：地面より上・影より1cm下） */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[3.4,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
        <OpenBook at={[0,0,0]} s={1.15} turn={turn} a={['AI 2027',['AIが人類を','追い越す予言']]} b={['2025年4月',['公開された','未来の物語']]} c={['答え合わせ',['2026年12月9日','技術は5か月早い']]}/>
    {/* 本を見に来た人たち（本の方を向く） */}
    {[[-1.6,0,1.5],[-0.9,0,2.1],[0.2,0,2.4],[1.2,0,2.0],[1.9,0,1.2],[-2.2,0,0.4],[2.4,0,0.1]].map((q,i)=><Person key={i} at={q} rotY={Math.atan2(-q[0],-q[2])} s={1.15} cloth={TOWN.CLOTH[(i*3)%8]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[i%3]} face={i%2?'open':'happy'} kid={i===3} old={i===5} wave={i===1?0.6+0.4*Math.sin(f*0.15):0}/>)}
    <Bench at={[-2.6,0,-1.4]} rotY={0.9}/><Bench at={[2.6,0,-1.4]} rotY={-0.9}/>
    <StreetLamp at={[-3.2,0,1.4]}/><StreetLamp at={[3.2,0,1.4]} rotY={Math.PI}/><StreetLamp at={[-3.2,0,-2.2]}/><StreetLamp at={[3.2,0,-2.2]} rotY={Math.PI}/>
    {/* 手前の道（左側通行の車）と歩く人 */}
    <Road at={[0,0,5.2]} len={40} w={1.4} walk={0.45}/>
    <Car at={[((f*0.05)%24)-12,0,4.85]} color={TOWN.CAR[1]} dist={f*0.05}/>
    <Car at={[12-((f*0.04+9)%24),0,5.55]} rotY={Math.PI} color={TOWN.CAR[2]} dist={f*0.04}/>
    <Car at={[((f*0.05+13)%24)-12,0,4.85]} color={TOWN.CAR[3]} dist={f*0.05}/>
    {[0,1,2,3].map(i=><Walker key={i} i={i} f={f} dur={900} from={i%2?[10,0,4.15]:[-10,0,6.25]} to={i%2?[-10,0,4.15]:[10,0,6.25]}/>)}
    {/* まわりの町：家・店・学校・病院・ビル */}
    <House at={[-5.2,0,-3.4]} rotY={0.5}/><House at={[-6.6,0,-1.2]} rotY={1.1} roof={TOWN.ROOF[1]} wall={TOWN.WALL[1]}/>
    <Shop at={[-3.4,0,-4.6]} rotY={0.25} color="#4f86c6"/><Shop at={[3.4,0,-4.6]} rotY={-0.25} color="#d9584a"/>
    <School at={[0,0,-6.4]}/>
    <House at={[5.2,0,-3.4]} rotY={-0.5} roof={TOWN.ROOF[2]} wall={TOWN.WALL[2]}/><Hospital at={[6.9,0,-1.0]} rotY={-1.1}/>
    <Building at={[-4.0,0,-9.5]} h={3.6} floors={9}/><Building at={[-1.8,0,-10.5]} w={1.3} h={2.6} floors={6} wall={TOWN.WALL[1]}/><Building at={[2.4,0,-10.2]} h={4.2} floors={11} wall={TOWN.WALL[3]}/><Building at={[4.6,0,-9.4]} w={1.4} h={2.8} floors={7}/>
    {T.map((q,i)=>q[3]>0.5?<Tree key={i} at={[q[0],0,q[2]]} seed={i} s={0.9+q[3]*0.3}/>:<Bush key={i} at={[q[0],0,q[2]]}/>)}
    <Mountain at={[-14,0,-26]} h={6} r={6}/><Mountain at={[8,0,-30]} h={8} r={7}/><Mountain at={[22,0,-24]} h={5} r={5} snow={false}/>
    <Cloud at={[-6+f*0.004,7.5,-18]} s={2.2} seed={1}/><Cloud at={[7+f*0.003,8.5,-22]} s={2.6} seed={2}/><Cloud at={[16+f*0.003,6.5,-16]} s={1.6} seed={3}/>
  </DayStage>;};

// ======================= C2 アカツキがアカツキを作る研究所の町（9行目） =======================
// 世代ごとに、前の球から次の球が生まれる。間隔はだんだん短く、球はだんだん大きくなる
const GENS=[{at:24,p:[-4.6,2.0,-0.6],s:0.55},{at:96,p:[-2.3,2.6,-1.0],s:0.72},{at:150,p:[0.4,3.2,-1.2],s:0.92},{at:192,p:[3.6,3.9,-1.0],s:1.15},{at:222,p:[7.4,4.7,-0.6],s:1.45}];
// 光の球と光の筋は宙に浮く映像（物にさわらない）なので、浮き・重なりの検査から外す
const Holo:React.FC<{children:any}>=({children})=>{const r=React.useRef<THREE.Group>(null);React.useLayoutEffect(()=>{r.current?.traverse(o=>{o.userData.lintSkip=true;o.userData.float=true;});});return <group ref={r} userData={{float:true,lintSkip:true}}>{children}</group>;};
// 昼の空でも見えるように、球の奥に濃い紺のガラス玉を置く（アカツキ本体は変えない）
export const NetBall:React.FC<{f:number,p:number[],s:number,power:number,rings:boolean}>=({f,p,s,power,rings})=><group>
  <mesh position={p as any} scale={s*1.12}><sphereGeometry args={[1,48,32]}/><meshBasicMaterial color="#0f2a40" transparent opacity={0.72} side={THREE.BackSide} depthWrite={false}/></mesh>
  <mesh position={p as any} scale={s*1.13}><sphereGeometry args={[1,48,32]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.1} roughness={0.1} depthWrite={false}/></mesh>
  <AiNet2 f={f} p={p} s={s} power={power} rings={rings}/></group>;
const Beam:React.FC<{a:number[],b:number[],k:number}>=({a,b,k})=>{if(k<=0)return null;const e=mix(a,b,k);const v=new THREE.Vector3(e[0]-a[0],e[1]-a[1],e[2]-a[2]);const L=v.length();if(L<1e-3)return null;
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  return <mesh position={[(a[0]+e[0])/2,(a[1]+e[1])/2,(a[2]+e[2])/2]} quaternion={q}><cylinderGeometry args={[0.018,0.018,L,8]}/><meshBasicMaterial color="#5cc6e6" transparent opacity={0.7}/></mesh>;};
export const AiCampus:React.FC=()=>{
  const f=useCurrentFrame();
  const k=ez(f,0,300);
  const cam=mix([-6.8,1.5,8.2],[-0.4,2.6,12.6],k);const look=mix([-3.8,2.2,-0.8],[1.6,3.3,-1.2],k);
  const T=useMemo(()=>{const r=rnd(5);return Array.from({length:14},(_,i)=>[-10+i*1.6+r()*0.5,0,3.6+r()*0.8,r()]);},[]);
  return <DayStage cam={cam} look={look} fov={40} tag="研究所の町">
    {/* 研究所（ビル群）と、サーバーの並ぶ囲い、冷却塔・発電所・鉄塔 */}
    <Building at={[-5.5,0,-6.0]} h={2.8} floors={7} wall={TOWN.WALL[3]} lit={0.4}/><Building at={[-3.5,0,-6.6]} w={2.0} h={3.6} floors={9} lit={0.5}/>
    <Building at={[-1.0,0,-7.0]} h={4.4} floors={11} wall={TOWN.WALL[1]} lit={0.45}/><Building at={[1.6,0,-6.8]} w={2.2} h={3.0} floors={8} lit={0.5}/>
    <Factory at={[5.4,0,-6.2]} rotY={-0.3} t={f/FPS}/>
    <group position={[9.5,0,-9]} scale={0.38}><PowerPlant at={[0,0,0]} t={f/FPS}/></group>
    <group position={[-12,0,-12]} scale={0.38}><TowerLine n={4} gap={9} at={[0,0,0]} rotY={0.25}/></group>
    <Building at={[-1.4,0,-3.2]} w={3.2} d={1.4} h={1.0} floors={2} wall="#e4e8ec" lit={0.8} entrance={false}/>
    {/* アカツキの世代（前の球から光の筋が伸びて次が生まれる） */}
    <Holo>{GENS.map((g,i)=>{const born=ez(f,g.at,g.at+18);const prev=i?GENS[i-1]:null;const bk=prev?ez(f,g.at-16,g.at+2):0;
      return <React.Fragment key={i}>{prev&&<Beam a={prev.p} b={g.p} k={bk}/>}{born>0&&<NetBall f={f} p={g.p} s={g.s*(0.3+0.7*born)} power={0.55+0.45*born} rings={i>=2}/>}</React.Fragment>;})}</Holo>
    {/* 見上げる人たち（球の方を向く）と歩く人 */}
    {[[-5.4,0,1.2],[-4.6,0,1.8],[-3.6,0,1.0],[-2.4,0,1.9],[-1.2,0,1.3],[0.4,0,1.8],[1.6,0,1.1]].map((q,i)=><Person key={i} at={q} rotY={Math.atan2(-1-q[0]*0.2,-1)} cloth={TOWN.CLOTH[(i*5)%8]} hair={TOWN.HAIR[i%4]} skin={TOWN.SKIN[(i+1)%3]} face={i%2?'open':'smile'} kid={i===4} wave={i===2?0.5+0.5*Math.sin(f*0.14):0}/>)}
    <Road at={[0,0,2.9]} len={40} w={1.4} walk={0.45}/>
    <Car at={[((f*0.05)%26)-13,0,2.55]} color={TOWN.CAR[0]} dist={f*0.05}/><Car at={[13-((f*0.045+7)%26),0,3.25]} rotY={Math.PI} color={TOWN.CAR[4]} dist={f*0.045}/>
    {[0,1,2].map(i=><Walker key={i} i={i+4} f={f} dur={800} from={i%2?[9,0,1.85]:[-9,0,1.85]} to={i%2?[-9,0,1.85]:[9,0,1.85]}/>)}
    {T.map((q,i)=>q[3]>0.4?<Tree key={i} at={[q[0],0,q[2]]} seed={i+3} s={0.85}/>:<Bush key={i} at={[q[0],0,q[2]]}/>)}
    <StreetLamp at={[-6,0,1.85]}/><StreetLamp at={[2,0,1.85]}/>
    <Mountain at={[-18,0,-30]} h={7} r={7}/><Mountain at={[14,0,-32]} h={9} r={8}/>
    <Cloud at={[-8+f*0.004,8,-20]} s={2.4} seed={4}/><Cloud at={[10+f*0.003,9,-24]} s={2.8} seed={5}/>
  </DayStage>;};

// ======================= C3 2つの結末の分かれ道（15行目） =======================
// 手前から奥（-z）へ1本の道。z=-6 で左（ブレーキの道：家・公園・学校・人）と右（競争の道：工場・発電所・サーバー）に分かれる
const ANG=0.55;
const branchPt=(side:number,d:number)=>[side*Math.sin(ANG)*d,0,-6-Math.cos(ANG)*d];
export const ForkRoad:React.FC=()=>{
  const f=useCurrentFrame();
  const k=ez(f,0,320);const k2=ez(f,320,930);
  // 人の後ろから低く入り、分かれ道の手前で高く上がって両方の道を見せる（前に進むだけ。戻らない）
  const cam=mix(mix([0.3,0.9,5.6],[0,3.6,1.6],k),[0,5.0,0.2],k2);
  const look=mix(mix([0,0.55,-3],[0,0.6,-9],k),[0,0.4,-11],k2);
  const hz=1.2-Math.min(f,300)*0.019;          // 主人公は分かれ道の手前で止まる
  const T=useMemo(()=>{const r=rnd(21);return Array.from({length:12},()=>[r(),r(),r()]);},[]);
  return <DayStage cam={cam} look={look} fov={42} tag="分かれ道">
    <Road at={[0,0,-0.5]} rotY={Math.PI/2} len={11} w={1.4} walk={0}/>
    {[-1,1].map(s=>{const c=branchPt(s,6.4);return <group key={s} position={[0,s>0?0.008:0.016,0]}><Road at={c} rotY={Math.PI/2-s*ANG} len={12.2} w={1.3} walk={0}/></group>;})}
    <Signpost at={[0,0,-7.6]} left="ブレーキの道" right="競争の道" s={1.7}/>
    {/* 主人公（青い服）と、後ろから来る人 */}
    <Person at={[0.15,0,hz]} rotY={Math.PI} walk={f<300?f*0.26:0} cloth="#3f6aa0" hair={TOWN.HAIR[0]} face="flat" bag s={1.1}/>
    {/* 左：ブレーキの道（家・公園・学校・家族） */}
    {[[-3.4,-7.6,0.7],[-5.2,-9.8,0.9],[-3.2,-11.6,0.4],[-6.8,-12.8,1.0]].map((q,i)=><House key={i} at={[q[0],0,q[1]]} rotY={q[2]} roof={TOWN.ROOF[i%4]} wall={TOWN.WALL[i%4]}/>)}
    <School at={[-7.6,0,-7.0]} rotY={1.0}/>
    <Bench at={[-2.0,0,-8.4]} rotY={0.6}/>
    {[[-1.9,-9.4],[-2.4,-10.0],[-1.5,-10.6]].map((q,i)=><Person key={i} at={[q[0],0,q[1]]} rotY={0.4+i} cloth={TOWN.CLOTH[i+2]} hair={TOWN.HAIR[i]} face="happy" kid={i===2} wave={i===2?0.5+0.5*Math.sin(f*0.16):0}/>)}
    {[0,1].map(i=><Walker key={i} i={i} f={f} dur={700} from={branchPt(-1,1.5+i*0.4).map((v,j)=>j===0?v-0.5:v)} to={branchPt(-1,11).map((v,j)=>j===0?v-0.5:v)}/>)}
    {T.map((q,i)=><Tree key={i} at={[-2.4-q[0]*6,0,-6.5-q[1]*8]} seed={i} s={0.8+q[2]*0.4}/>)}
    {[0,1,2,3,4].map(i=><StreetLamp key={i} at={branchPt(-1,1.5+i*2.2).map((v,j)=>j===0?v-0.95:v)} rotY={Math.PI-ANG}/>)}
    {/* 右：競争の道（工場・発電所・サーバー・鉄塔・トラックの列） */}
    <Factory at={[3.6,0,-8.2]} rotY={-0.6} t={f/FPS}/><Factory at={[6.2,0,-10.8]} rotY={-0.6} t={f/FPS}/>
    <group position={[8.6,0,-14.5]} scale={0.38}><PowerPlant at={[0,0,0]} t={f/FPS}/></group>
        <group position={[2,0,-18]} scale={0.38}><TowerLine n={4} gap={9} at={[0,0,0]} rotY={-0.9}/></group>
    <Factory at={[2.6,0,-5.6]} rotY={-0.6} t={f/FPS}/>
    <Building at={[7.6,0,-6.6]} h={3.2} floors={8} wall="#cfd6dc" lit={0.6}/><Building at={[9.4,0,-9.0]} w={1.3} h={4.2} floors={11} wall="#bfc7cf" lit={0.6}/>
    {[0,1].map(i=>{const d=((f*0.035+i*5)%10)+1.5;const p=branchPt(1,d);return <Car key={i} at={[p[0]-Math.cos(ANG)*0.3,0.012,p[2]-Math.sin(ANG)*0.3]} rotY={Math.PI/2-ANG} color={TOWN.CAR[i?3:0]} dist={f*0.035}/>;})}
    <Mountain at={[-16,0,-30]} h={6} r={6}/><Mountain at={[16,0,-34]} h={8} r={7} snow={false} color="#8f9a8a"/>
    <Cloud at={[-7+f*0.003,7,-20]} s={2.2} seed={6}/><Cloud at={[9+f*0.003,8,-24]} s={2.6} seed={7}/>
  </DayStage>;};
