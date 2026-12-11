// SkyKit：空の写真と天文台の部品（町の模型の大きさ。TownKit の Person s≈1.15 と並べる）
// 新しく作った物だけを置く。人・木・建物・ベンチ・望遠鏡は TownKit / StoryKit / LifeKit の既存部品を使う。
//  GlassPlate   … 空の写真板（ガラスの乾板）。黒地に白い星の点。hot で1点だけ橙色に灯る
//  PlateField   … 芝生に敷きつめた写真板（行×列）
//  PlateFan     … 宙で少しずつずれて並ぶ写真板の列（ずらして重ねる＝shift and stack）。k 0→1 でそろう
//  Observatory  … 白い天文台（円柱の建物＋丸屋根。slit 0〜1 で屋根のすき間が開く）
//  DomeRoom     … 天文台の中（床・丸い壁・丸天井。天井のすき間から空が見える）
//  PlateCrate   … 写真板の入った木箱
//  TimeStage    … 時間帯の舞台（morning 朝焼け / day 昼 / evening 夕焼け / night 夜）。TIME_LOOK に色と光と窓明かりの強さ
//  NightStage   … TimeStage time="night"（群青の空・星・天の川・月・月明かり・街の灯りの点光源）
//  NightSky / LampGlow … 星空と月／街灯の足もとの光だまり
// 時間は呼ぶ側の useCurrentFrame から渡す（useFrame は使わない）。影は形を決めた Shade。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame,useVideoConfig,AbsoluteFill,getInputProps} from 'remotion';
import {RBox,Shade,SoftCam} from './SoftKit';

const rnd=(s:number)=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};
const texCache:{[k:string]:THREE.Texture}={};

// 星の写真の模様（黒地に白い点。古い写真らしく少し青み、ふちに紙の白い帯）
const plateTex=(seed:number)=>{const k='plate'+seed;if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d')!;const r=rnd(seed*97+13);
  g.fillStyle='#e9e2d0';g.fillRect(0,0,256,256);
  const grd=g.createLinearGradient(0,0,256,256);grd.addColorStop(0,'#111a2c');grd.addColorStop(1,'#1b2438');g.fillStyle=grd;g.fillRect(12,12,232,232);
  for(let i=0;i<150;i++){const x=14+r()*228,y=14+r()*228,s=r()<0.08?2.4:r()<0.3?1.5:0.9;g.fillStyle=`rgba(255,255,255,${0.55+r()*0.45})`;g.beginPath();g.arc(x,y,s,0,Math.PI*2);g.fill();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[k]=t;return t;};

// 写真板1枚。at は板の中心。rx で前後に傾ける（0＝寝かせる、Math.PI/2＝立てる）。w は1辺
export const GlassPlate:React.FC<{at?:number[],rotY?:number,rx?:number,w?:number,seed?:number,hot?:number,float?:boolean}>=({at=[0,0,0],rotY=0,rx=0,w=0.42,seed=1,hot=0,float=false})=>{
  const tex=plateTex(seed);const T=0.014;
  return <group position={at as any} rotation={[0,rotY,0]} userData={float?{float:true}:{}}>
    <group rotation={[rx,0,0]}>
      <mesh userData={float?{float:true}:{}}><boxGeometry args={[w,T,w]}/><meshStandardMaterial color="#c9d3d8" roughness={0.35} metalness={0.05}/></mesh>
      <mesh position={[0,T/2+0.0015,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[w*0.98,w*0.98]}/><meshStandardMaterial map={tex} roughness={0.5}/></mesh>
      {hot>0&&<mesh position={[w*0.08,T/2+0.006,-w*0.05]} userData={{lintSkip:true,float:true}}><sphereGeometry args={[0.018+0.012*hot,16,12]}/><meshStandardMaterial color="#ffb24a" emissive="#ff9a2e" emissiveIntensity={0.6*hot} roughness={0.4}/></mesh>}
    </group>
  </group>;};

// 芝生に敷きつめた写真板。少しだけ浮かせて（板の厚みの半分）、芝と同じ高さにしない
export const PlateField:React.FC<{at?:number[],cols?:number,rows?:number,gap?:number,w?:number,skip?:number[][]}>=({at=[0,0,0],cols=12,rows=8,gap=0.06,w=0.42,skip=[]})=>{
  const P=useMemo(()=>{const a:any[]=[];for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){if(skip.some(s=>s[0]===i&&s[1]===j))continue;a.push([(i-(cols-1)/2)*(w+gap),(j-(rows-1)/2)*(w+gap),i*31+j*7+3]);}return a;},[cols,rows,gap,w]);
  return <group position={at as any}>
    {P.map((p,i)=><GlassPlate key={i} at={[p[0],0.009,p[1]]} w={w} seed={p[2]}/>)}
  </group>;};

// 宙に並ぶ写真板の列。k=0 でばらばら（ずれ・回転）、k=1 で1列にそろって、glow で重なった1点が灯る
export const PlateFan:React.FC<{at?:number[],rotY?:number,n?:number,w?:number,k?:number,glow?:number,step?:number,spread?:number}>=({at=[0,0,0],rotY=0,n=10,w=0.42,k=0,glow=0,step=0.07,spread=1})=>{
  const R=useMemo(()=>{const r=rnd(77);return Array.from({length:n},()=>[r()-0.5,r()-0.5,r()-0.5]);},[n]);
  return <group position={at as any} rotation={[0,rotY,0]} userData={{float:true}}>
    {R.map((q,i)=>{const c=i-(n-1)/2;const off=1-k;
      // ばらばら（k=0）：横に間をあけて並ぶ（板どうしが交わらない）。そろう（k=1）：同じ向きの板が前後に step ずつ、横に半分ずつずれて重なる（平行なので交わらない）
      const x=c*w*1.18*spread*off+c*w*0.55*k;const z=q[2]*0.2*off-i*step*k;
      return <GlassPlate key={i} float at={[x,q[1]*0.25*off,z]} rotY={q[0]*0.5*off} rx={Math.PI/2-(0.22+q[1]*0.3)*off} w={w} seed={40+i} hot={i===Math.floor(n/2)?glow:0}/>;})}
  </group>;};

// 白い天文台（外から）。at は底の中心。r は円柱の半径。slit は屋根のすき間の開き 0〜1
// glow 0〜1：夜に窓と屋根のすき間の中が灯る
export const Observatory:React.FC<{at?:number[],rotY?:number,r?:number,h?:number,slit?:number,glow?:number}>=({at=[0,0,0],rotY=0,r=1.1,h=1.0,slit=0,glow=0})=>{
  const gap=0.08+0.22*slit; // すき間の角度（ラジアン）
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={r*2.3} d={r*2.3} at={[0,0,0]} h={h} round o={0.3}/>
    <mesh position={[0,h/2,0]}><cylinderGeometry args={[r,r*1.03,h,48]}/><meshStandardMaterial color="#f3f1ec" roughness={0.7}/></mesh>
    <mesh position={[0,h+0.02,0]}><cylinderGeometry args={[r*1.04,r*1.04,0.04,48]}/><meshStandardMaterial color="#c9ccd2" roughness={0.6}/></mesh>
    {/* 丸屋根：すき間（正面の縦の帯）を残して2つの半球の片を回す */}
    <group position={[0,h+0.04,0]}>
      <mesh><sphereGeometry args={[r*0.98,48,24,Math.PI/2+gap/2,Math.PI*2-gap,0,Math.PI/2]}/><meshStandardMaterial color="#e9ecef" roughness={0.35} metalness={0.15} side={THREE.DoubleSide}/></mesh>
      <mesh><sphereGeometry args={[r*0.9,48,24,Math.PI/2-gap/2,gap,0,Math.PI/2]}/><meshStandardMaterial color="#2a3446" emissive="#ff9a4a" emissiveIntensity={0.55*glow} roughness={0.9} side={THREE.DoubleSide}/></mesh>
    </group>
    {/* 扉と窓 */}
    <RBox w={0.34} h={0.55} d={0.05} r={0.02} at={[0,0,r*1.0]} color="#5d7896" shadow={false} sink/>
    {glow>0&&<mesh position={[0,0.62,r*1.0+0.03]} userData={{lintSkip:true,float:true}}><sphereGeometry args={[0.035,12,8]}/><meshBasicMaterial color="#ffd79a" toneMapped={false}/></mesh>}
    {[-0.6,0.6].map(a=><mesh key={a} position={[Math.sin(a)*r*1.005,h*0.62,Math.cos(a)*r*1.005]} rotation={[0,a,0]}><planeGeometry args={[0.16,0.22]}/><meshStandardMaterial color="#a9cbe0" emissive="#ffcf86" emissiveIntensity={1.4*glow} roughness={0.3}/></mesh>)}
  </group>;};

// 天文台の中。原点が床の中心。R は丸い部屋の半径。slit 0〜1 で天井のすき間が開き、空が見える
// col：床・床の線・壁・天井の色（夜は紺の壁と鉄の床など、白と茶色にしない）
export const DomeRoom:React.FC<{R?:number,H?:number,slit?:number,col?:{floor:string,line:string,wall:string,dome:string,rib:string}}>=({R=6,H=3.2,slit=1,col={floor:'#c99b6b',line:'#a77a4f',wall:'#eef0f2',dome:'#dfe3e8',rib:'#b9c0c8'}})=>{
  const gap=0.05+0.3*slit;
  return <group>
    {/* 床（木の板）とふちの台。物の下の影(Shade)と同じ高さにしないよう、床は1cm下げる */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,0]} userData={{lintSkip:true}}><circleGeometry args={[R,64]}/><meshStandardMaterial color={col.floor} roughness={0.7} metalness={0.2}/></mesh>
    {Array.from({length:14},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-R+i*R/7+R/14,-0.008,0]} userData={{lintSkip:true}}><planeGeometry args={[0.02,R*2*Math.sqrt(Math.max(0,1-((-R+i*R/7+R/14)/R)**2))]}/><meshBasicMaterial color={col.line}/></mesh>)}
    {/* 丸い壁（内側を見せる） */}
    <mesh position={[0,H/2,0]} userData={{lintSkip:true}}><cylinderGeometry args={[R,R,H,64,1,true]}/><meshStandardMaterial color={col.wall} roughness={0.75} side={THREE.BackSide}/></mesh>
    {/* 壁の手すりの通路 */}
    <mesh position={[0,H*0.72,0]} rotation={[Math.PI/2,0,0]} userData={{lintSkip:true}}><torusGeometry args={[R-0.25,0.025,8,96]}/><meshStandardMaterial color="#8d939c" metalness={0.4} roughness={0.4}/></mesh>
    <mesh position={[0,H*0.55,0]} userData={{lintSkip:true}}><cylinderGeometry args={[R-0.02,R-0.02,0.06,64,1,true]}/><meshStandardMaterial color="#b8bec6" side={THREE.BackSide}/></mesh>
    {/* 丸天井：すき間（-z 側＝奥の上）を空けて、内側を見せる。骨の線も入れる */}
    <group position={[0,H,0]}>
      <mesh userData={{lintSkip:true}}><sphereGeometry args={[R,64,32,-Math.PI/2+gap/2,Math.PI*2-gap,0,Math.PI/2]}/><meshStandardMaterial color={col.dome} roughness={0.45} metalness={0.2} side={THREE.BackSide}/></mesh>
      {Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;if(Math.abs(((a+Math.PI/2+Math.PI)%(Math.PI*2))-Math.PI)<gap/2+0.05)return null;
        return <mesh key={i} rotation={[0,-a,0]} userData={{lintSkip:true}}><torusGeometry args={[R-0.03,0.022,6,48,Math.PI/2]}/><meshStandardMaterial color={col.rib} metalness={0.3}/></mesh>;})}
    </group>
  </group>;};

// 写真板の入った木箱（ふたなし。中に板が立っている）。at は底の中心
export const PlateCrate:React.FC<{at?:number[],rotY?:number,s?:number,seed?:number}>=({at=[0,0,0],rotY=0,s=1,seed=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.62} d={0.42} at={[0,0,0]} h={0.3} o={0.28}/>
    <RBox w={0.56} h={0.05} d={0.36} r={0.01} at={[0,0,0]} color="#a8774c" shadow={false}/>
    {[[-0.27,0,0.02,0.36],[0.27,0,0.02,0.36]].map((q,i)=><RBox key={i} w={q[2]} h={0.26} d={q[3]} r={0.006} at={[q[0],0,q[1]]} color="#b98757" shadow={false} sink/>)}
    {[-0.17,0.17].map(z=><RBox key={z} w={0.56} h={0.26} d={0.02} r={0.006} at={[0,0,z]} color="#b98757" shadow={false} sink/>)}
    {Array.from({length:7},(_,i)=><GlassPlate key={i} at={[-0.2+i*0.066,0.05+0.15,0]} rotY={Math.PI/2} rx={Math.PI/2} w={0.3} seed={seed*10+i}/>)}
  </group>;

// ======================= 夜の舞台 =======================
// NightStage：星の話の回の夜の屋外。群青の空・星・月・青い月明かり＋暖かい街の灯り。暗くしすぎない（明るさ平均70以上を目安）
// DayStage と同じ呼び方（cam, look, fov, tag, ground）。lights に街灯などの灯りの位置を渡すと点光源と足もとの光だまりを置く
import {SceneLint} from './SceneLint';
const NLINT=!!(getInputProps() as any).lint;

// 空いっぱいの星（上半分の球に散らす）。明るい星は少し大きく、ゆっくりまたたく
export const NightSky:React.FC<{f:number,n?:number,R?:number,band?:boolean,moon?:boolean}>=({f,n=1600,R=95,band=true,moon=true})=>{
  const geo=useMemo(()=>{const r=rnd(4242);const mk=(m:number,bandOnly:boolean)=>{const pos:number[]=[];for(let i=0;i<m;i++){
      let th=r()*Math.PI*2,ph=Math.acos(1-r()*0.95);
      if(bandOnly){th=r()*Math.PI*2;const b=(r()-0.5)*0.35;ph=Math.PI/2-0.15-Math.abs(Math.sin(th))*0.9+b;if(ph<0.05)ph=0.05;if(ph>Math.PI/2-0.02)continue;}
      pos.push(R*Math.sin(ph)*Math.cos(th),R*Math.cos(ph),R*Math.sin(ph)*Math.sin(th));}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));return g;};
    return {small:mk(n,false),big:mk(Math.round(n*0.08),false),band:mk(band?n:0,true)};},[n,R,band]);
  const tw=0.75+0.25*Math.sin(f*0.07);
  return <group userData={{lintSkip:true,float:true}}>
    <points geometry={geo.small} userData={{lintSkip:true}}><pointsMaterial color="#dfe8ff" size={1.6} sizeAttenuation={false} transparent opacity={0.85} depthWrite={false} fog={false}/></points>
    <points geometry={geo.big} userData={{lintSkip:true}}><pointsMaterial color="#fff6e0" size={3.2} sizeAttenuation={false} transparent opacity={tw} depthWrite={false} fog={false}/></points>
    {band&&<points geometry={geo.band} userData={{lintSkip:true}}><pointsMaterial color="#c9d6ff" size={1.2} sizeAttenuation={false} transparent opacity={0.45} depthWrite={false} fog={false}/></points>}
    {/* 月と光のかさ */}
    {moon&&<>
    <mesh position={[-34,30,-72]} userData={{lintSkip:true}}><sphereGeometry args={[2.6,32,24]}/><meshBasicMaterial color="#f6f0da" fog={false} toneMapped={false}/></mesh>
    <mesh position={[-34,30,-73]} userData={{lintSkip:true}}><circleGeometry args={[9,48]}/><meshBasicMaterial map={glowTex()} color="#b9c8ff" transparent opacity={0.55} depthWrite={false} fog={false} blending={THREE.AdditiveBlending}/></mesh></>}
  </group>;};

// 丸いぼかしの光（加算で重ねる）
const glowTex=()=>{const k='glow';if(texCache[k])return texCache[k];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;
  const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,0.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  const t=new THREE.CanvasTexture(c);texCache[k]=t;return t;};
// 街灯の足もとの光だまり（地面から4mm、加算）＋電球のまわりのかさ
export const LampGlow:React.FC<{at:number[],h?:number,r?:number,color?:string,o?:number}>=({at,h=1.6,r=1.3,color='#ffc978',o=0.5})=><group position={at as any} userData={{lintSkip:true,float:true}}>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.004,0]} userData={{lintSkip:true}}><planeGeometry args={[r*2,r*2]}/><meshBasicMaterial map={glowTex()} color={color} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
  <sprite position={[0,h,0]} scale={[0.5,0.5,0.5]} userData={{lintSkip:true}}><spriteMaterial map={glowTex()} color={color} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending}/></sprite>
</group>;

// 時間帯ごとの色と光（町の舞台の初期値）。win＝窓明かりの強さ、lamp＝街灯を灯すか、stars＝星の数
export type TimeOfDay='morning'|'day'|'golden'|'evening'|'night';
export const TIME_LOOK:{[k in TimeOfDay]:{bg:string,fog:string,fogNear:number,fogFar:number,hemi:[string,string,number],key:[number[],string,number],fill:[number[],string,number],exp:number,ground:string,win:number,lamp:boolean,stars:number,moon:boolean,sun?:{at:number[],color:string,halo:string},vignette:string}}={
  morning:{bg:'linear-gradient(180deg,#6fa6df 0%,#a9c9ea 35%,#f3d6c4 62%,#ffe6c2 72%,#cfd8c0 100%)',fog:'#f1dccb',fogNear:24,fogFar:85,hemi:['#d6e6ff','#7d8f6a',1.35],key:[[14,5,6],'#ffd9a8',1.9],fill:[[-6,6,-4],'#cfe0ff',0.45],exp:1.08,ground:'#93ad7c',win:0.15,lamp:false,stars:0,moon:false,sun:{at:[60,9,-60],color:'#fff1d0',halo:'#ffcf8a'},vignette:'rgba(60,40,20,.12)'},
  day:{bg:'linear-gradient(180deg,#8ec9ef 0%,#bfe2f6 45%,#e6f3f8 70%,#e6f3f8 100%)',fog:'#e6f3f8',fogNear:26,fogFar:70,hemi:['#fff8ec','#9db884',1.45],key:[[6,11,7],'#fff2dc',1.75],fill:[[-7,5,-4],'#dfeaff',0.4],exp:1.05,ground:'#a9cd8c',win:0,lamp:false,stars:0,moon:false,vignette:'rgba(40,25,10,.14)'},
  // golden：日の入り前（夕方より明るい）。上は青空、地平線が金色、低い横からの暖かい光。窓は少しだけ灯る
  golden:{bg:'linear-gradient(180deg,#5d9ad8 0%,#8fbce6 32%,#f2d3a4 60%,#ffc27a 72%,#e8b07a 100%)',fog:'#f0c99a',fogNear:24,fogFar:80,hemi:['#ffe2b8','#6a5a3e',1.35],key:[[-14,5,6],'#ffb468',2.3],fill:[[7,6,8],'#a9c1ff',0.55],exp:1.1,ground:'#8a9a5c',win:0.25,lamp:false,stars:0,moon:false,sun:{at:[-62,10,-40],color:'#fff0c8',halo:'#ffb35c'},vignette:'rgba(70,35,10,.16)'},
  evening:{bg:'linear-gradient(180deg,#27346f 0%,#5b4a86 30%,#c56b72 55%,#f39a5a 68%,#f7c27a 74%,#6a4a52 100%)',fog:'#c98576',fogNear:20,fogFar:72,hemi:['#ffb59a','#4a3f3a',1.2],key:[[-16,3.5,-8],'#ff9a5a',2.1],fill:[[6,6,8],'#8f9fe0',0.5],exp:1.12,ground:'#5f6e4a',win:0.7,lamp:true,stars:250,moon:false,sun:{at:[-70,5,-55],color:'#ffb070',halo:'#ff8a50'},vignette:'rgba(40,10,30,.2)'},
  night:{bg:'linear-gradient(180deg,#0c1a3e 0%,#1b2f66 38%,#36508f 62%,#4a5f96 72%,#2a3a63 100%)',fog:'#243a6e',fogNear:22,fogFar:75,hemi:['#7f97dc','#2b3a2e',1.25],key:[[-8,12,-6],'#b8c8ff',1.15],fill:[[6,5,9],'#ffd8a8',0.45],exp:1.2,ground:'#2e4a3c',win:1,lamp:true,stars:1600,moon:true,vignette:'rgba(5,10,30,.22)'},
};

// 時間帯の舞台：朝・昼・夕方・夜。DayStage と同じ呼び方（cam, look, fov, tag, ground）＋ time。
// lights に灯りの位置 [x,y,z,種類(1=暖色 2=赤),強さ,届く距離] を渡すと点光源を置く（夜と夕方）
export const TimeStage:React.FC<{time:TimeOfDay,cam:number[],look:number[],fov?:number,tag:string,ground?:string,lights?:number[][],children:any,sky?:boolean}>=({time,cam,look,fov=38,tag,ground,lights=[],children,sky=true})=>{
  const {width,height}=useVideoConfig();const f=useCurrentFrame();const T=TIME_LOOK[time];
  return <AbsoluteFill style={{background:T.bg}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,alpha:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:T.exp}} camera={{fov,position:cam as any,near:0.05,far:220}}>
      <SoftCam pos={cam} look={look} fov={fov}/>
      <fog attach="fog" args={[T.fog,T.fogNear,T.fogFar]}/>
      <hemisphereLight args={T.hemi}/>
      <directionalLight position={T.key[0] as any} intensity={T.key[2]} color={T.key[1]}/>
      <directionalLight position={T.fill[0] as any} intensity={T.fill[2]} color={T.fill[1]}/>
      {T.lamp&&lights.map((p,i)=><pointLight key={i} position={[p[0],p[1],p[2]]} color={p[3]===2?'#ff6a4a':'#ffc57a'} intensity={(p[4]??3.2)*(time==='night'?1:0.6)} distance={p[5]??4.5} decay={1.2}/>)}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.03,0]} userData={{lintSkip:true}}><planeGeometry args={[200,200]}/><meshStandardMaterial color={ground||T.ground} roughness={1}/></mesh>
      {sky&&T.stars>0&&<NightSky f={f} n={T.stars} band={time==='night'} moon={T.moon}/>}
      {sky&&T.sun&&<group userData={{lintSkip:true,float:true}}>
        <mesh position={T.sun.at as any} userData={{lintSkip:true}}><sphereGeometry args={[2.4,32,24]}/><meshBasicMaterial color={T.sun.color} fog={false} toneMapped={false}/></mesh>
        <mesh position={[T.sun.at[0]*1.01,T.sun.at[1],T.sun.at[2]*1.01]} userData={{lintSkip:true}}><circleGeometry args={[14,48]}/><meshBasicMaterial map={glowTex()} color={T.sun.halo} transparent opacity={0.7} depthWrite={false} fog={false} blending={THREE.AdditiveBlending}/></mesh>
      </group>}
      {children}
      {NLINT&&<SceneLint s={f/30} tag={'3D '+tag}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:`radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, ${T.vignette} 100%)`}}/>
  </AbsoluteFill>;};
export const NightStage:React.FC<{cam:number[],look:number[],fov?:number,tag:string,ground?:string,lights?:number[][],children:any,sky?:boolean}>=(p)=><TimeStage time="night" {...p}/>;
