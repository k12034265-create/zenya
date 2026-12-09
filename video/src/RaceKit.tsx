// RaceKit：超知能レース回（18本目）用の部品。夜の地球儀・Y字の線路・時計・2Dの投影ヘルパー
import React from 'react';
import * as THREE from 'three';
import {mkTex,earthTex} from './DKit';

const rnd=(seed:number)=>{let s=seed;return ()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};};

// ---- 夜の地球儀：陸地に弱い暖色の点（発光は弱め） ----
const landMask=()=>{const c:any=earthTex().image as HTMLCanvasElement;const x=c.getContext('2d')!;return x.getImageData(0,0,c.width,c.height);};
export const nightBaseTex=()=>mkTex('nightEarthBase',1024,512,x=>{
  x.fillStyle='#1a2a48';x.fillRect(0,0,1024,512);
  const im=landMask();const g=x.getImageData(0,0,1024,512);
  for(let i=0;i<1024*512;i++){const r=im.data[i*4],gg=im.data[i*4+1],b=im.data[i*4+2];
    const ocean=Math.abs(r-0x7d)<24&&Math.abs(gg-0xb9)<24&&Math.abs(b-0xe2)<24;
    if(!ocean){g.data[i*4]=62;g.data[i*4+1]=84;g.data[i*4+2]=122;}}
  x.putImageData(g,0,0);});
export const nightLightsTex=()=>mkTex('nightEarthLights',1024,512,x=>{
  x.fillStyle='#000';x.fillRect(0,0,1024,512);
  const im=landMask();const r=rnd(77);x.fillStyle='#ffc47a';
  for(let n=0,t=0;n<2600&&t<60000;t++){const px=Math.floor(r()*1024),py=Math.floor(60+r()*340);const k=(py*1024+px)*4;
    const ocean=Math.abs(im.data[k]-0x7d)<24&&Math.abs(im.data[k+1]-0xb9)<24&&Math.abs(im.data[k+2]-0xe2)<24;
    if(!ocean){x.globalAlpha=0.35+r()*0.5;x.fillRect(px,py,2+(r()<0.2?1:0),2);n++;}}
  x.globalAlpha=1;});
export const NightEarth:React.FC<{p?:number[],s?:number,spin?:number}>=({p=[0,0,0],s=1,spin=0})=>
  <group position={p as any} scale={s}><group rotation={[0.35,0,0.25]}><mesh rotation={[0,spin,0]}>
    <sphereGeometry args={[1.05,64,48]}/>
    <meshStandardMaterial map={nightBaseTex()} emissiveMap={nightLightsTex()} emissive="#ffffff" emissiveIntensity={1.3} roughness={0.9}/>
  </mesh></group></group>;

// ---- Y字の線路 ----
export const FORK_ANG=0.34;
export const BR_LEN=16;
const Track:React.FC<{len:number,color:string,glow:number,fade?:boolean,gap?:number}>=({len,color,glow,fade=false,gap=0.5})=>{
  const n=Math.floor(len/gap);
  return <group>
    {[-0.6,0.6].map((x,i)=><mesh key={i} position={[x,0.07,-len/2]} userData={{allowSink:true}}><boxGeometry args={[0.07,0.08,len]}/><meshStandardMaterial color="#c4ccdc" metalness={0.2} roughness={0.5}/></mesh>)}
    {Array.from({length:n},(_,i)=>{const d=i*gap+gap/2;const k=fade?Math.max(0,1-Math.max(0,d-4)/6.5):1;
      const c=new THREE.Color(color).multiplyScalar((fade?0.04:0.55)+(fade?0.98:0.75)*k);
      return <mesh key={i} position={[0,0.025,-d]} userData={{allowSink:true}}><boxGeometry args={[1.6,0.05,0.2]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={glow*k} roughness={0.9}/></mesh>;})}
  </group>;};
export const ForkRail:React.FC<{stem?:number}>=({stem=12})=><group>
  <group position={[0,0,stem]}><Track len={stem} color="#9aa5b8" glow={0.05}/></group>
  <group rotation={[0,FORK_ANG,0]}><Track len={BR_LEN} color="#4a78c8" glow={0.28}/></group>
  <group rotation={[0,-FORK_ANG,0]}><Track len={BR_LEN} color="#d9423b" glow={0.3} fade/></group>
</group>;
// 枝の上の点（d=分岐点からの距離。side=-1:左(青) +1:右(赤)）
export const branchPt=(side:number,d:number,y=0.1):[number,number,number]=>[side*Math.sin(FORK_ANG)*d,y,-Math.cos(FORK_ANG)*d];

// ---- 3Dの点を画面(1920x1080)の座標にする ----
export const proj=(pt:number[],pos:number[],look:number[],fov=36):[number,number,boolean]=>{
  const P=new THREE.Vector3(...(pt as [number,number,number])),C=new THREE.Vector3(...(pos as [number,number,number])),T=new THREE.Vector3(...(look as [number,number,number]));
  const f=T.clone().sub(C).normalize(),r=f.clone().cross(new THREE.Vector3(0,1,0)).normalize(),u=r.clone().cross(f);
  const v=P.clone().sub(C);const z=v.dot(f);if(z<=0.05)return [0,0,false];
  const t=Math.tan(fov*Math.PI/360);const asp=1920/1080;
  const nx=v.dot(r)/(z*t*asp),ny=v.dot(u)/(z*t);return [960+nx*960,540-ny*540,Math.abs(nx)<1.2&&Math.abs(ny)<1.2];};

// ---- 壁の時計（3D：リング＋目盛り＋針） ----
export const WallClock:React.FC<{p?:number[],s?:number,t?:number}>=({p=[0,0,0],s=1,t=0})=><group position={p as any} scale={s} rotation={[Math.PI/2,0,0]}>
  <mesh><cylinderGeometry args={[1,1,0.12,64]}/><meshStandardMaterial color="#3a4a6a" roughness={0.8}/></mesh>
  <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[1,0.06,16,64]}/><meshStandardMaterial color="#b9c3d6" metalness={0.6} roughness={0.4}/></mesh>
  <group rotation={[Math.PI/2,0,0]} position={[0,0.07,0]}>
    {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*0.85,Math.cos(a)*0.85,0]} rotation={[0,0,-a]}><boxGeometry args={[0.04,i%3?0.08:0.15,0.02]}/><meshStandardMaterial color="#e8ecf4"/></mesh>;})}
    <group rotation={[0,0,-t*Math.PI*2]}><mesh position={[0,0.34,0]}><boxGeometry args={[0.05,0.7,0.025]}/><meshStandardMaterial color="#ff6b5e" emissive="#ff6b5e" emissiveIntensity={0.25}/></mesh></group>
    <mesh position={[0,0,0.01]}><cylinderGeometry args={[0.06,0.06,0.04,16]} /><meshStandardMaterial color="#e8ecf4"/></mesh>
  </group>
</group>;

// ---- 昼の世界：空・雲・大地・遠い丘・昼の地球儀 ----
export const skyTex=()=>mkTex('daySky',16,512,x=>{const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#2f86e0');g.addColorStop(0.55,'#7cc2f5');g.addColorStop(0.8,'#d6efff');g.addColorStop(1,'#f2fbff');x.fillStyle=g;x.fillRect(0,0,16,512);});
export const grassTex=()=>mkTex('dayGrass',512,512,x=>{x.fillStyle='#8fd16f';x.fillRect(0,0,512,512);const r=rnd(5);
  for(let i=0;i<1400;i++){x.fillStyle=r()<0.5?'#7fc562':'#a3dc82';x.fillRect(r()*512,r()*512,3+r()*8,2+r()*5);}},[24,24]);
export const Sky:React.FC<{}>=()=><mesh userData={{lintSkip:true}} scale={[1,1,1]}><sphereGeometry args={[90,32,24]}/><meshBasicMaterial map={skyTex()} side={THREE.BackSide} toneMapped={false} fog={false}/></mesh>;
const CL:[number,number,number,number][]=[[-18,9,-40,3],[10,12,-50,4],[26,8,-35,2.6],[-34,13,-60,4.5],[2,16,-70,5],[-8,7,-30,2.2],[40,14,-65,4],[-26,6,10,2.5],[24,7,12,2.8],[-4,11,24,3]];
export const Clouds:React.FC<{}>=()=><group userData={{lintSkip:true}}>
  {CL.map(([x,y,z,s],i)=><group key={i} position={[x,y,z]} scale={s}>
    {[[0,0,0,1.2],[1.1,-0.1,0.2,0.9],[-1.1,-0.15,0,0.85],[0.4,0.45,0,0.8]].map(([a,b,c,r],j)=><mesh key={j} position={[a,b,c]}><sphereGeometry args={[r,16,12]}/><meshBasicMaterial color="#ffffff" toneMapped={false} fog={false}/></mesh>)}</group>)}</group>;
export const DayGround:React.FC<{}>=()=><group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,0]}><planeGeometry args={[400,400]}/><meshStandardMaterial map={grassTex()} roughness={1}/></mesh>
  {[[-30,-45,9],[-10,-60,12],[22,-52,10],[45,-40,8],[-50,-30,7]].map(([x,z,r],i)=><mesh key={i} position={[x,0,z]} userData={{lintSkip:true}}><sphereGeometry args={[r,24,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={i%2?'#6dbb5a':'#7cc968'} roughness={1}/></mesh>)}
</group>;
export const DayEarth:React.FC<{p?:number[],s?:number,spin?:number}>=({p=[0,0,0],s=1,spin=0})=>
  <group position={p as any} scale={s}><group rotation={[0.35,0,0.25]}><mesh rotation={[0,spin,0]}><sphereGeometry args={[1.05,64,48]}/><meshStandardMaterial map={earthTex()} roughness={0.7}/></mesh></group></group>;

// ---- トロッコ（平らな台車に人が立つ。レールの上を走る） ----
// at=台車の中心（x,z）、t=時間（秒。見回すしぐさ）、riders=[x,z,色,種類]。台車の上面は DECK_TOP
import {Person} from './TownKit';
export const DECK_TOP=0.31;
export const Trolley:React.FC<{z:number,x?:number,yaw?:number,t?:number,look?:number}>=({z,x=0,yaw=0,t=0,look=1})=>{
  const R:[number,number,string,string][]=[[-0.38,0.45,'#e0745a','a'],[0.38,0.45,'#6f9fe0','b'],[0,0.0,'#f0c35a','kid'],[-0.38,-0.45,'#9a7ad0','old'],[0.38,-0.45,'#5fb58a','c']];
  return <group position={[x,0,z]} rotation={[0,yaw,0]}>
    <mesh position={[0,0.265,0]} userData={{allowSink:true}}><boxGeometry args={[1.6,0.09,2.3]}/><meshStandardMaterial color="#f2c14e" roughness={0.6}/></mesh>
    {[-1,1].map((sx,i)=><mesh key={i} position={[sx*0.78,0.36,0]} userData={{allowSink:true}}><boxGeometry args={[0.04,0.1,2.3]}/><meshStandardMaterial color="#d99c2b"/></mesh>)}
    {[-1,1].map((sz,i)=><mesh key={i} position={[0,0.36,sz*1.13]} userData={{allowSink:true}}><boxGeometry args={[1.6,0.1,0.04]}/><meshStandardMaterial color="#d99c2b"/></mesh>)}
    {[-0.6,0.6].map(x=>[-0.8,0.8].map(zz=><mesh key={x+'_'+zz} position={[x,0.21,zz]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.1,0.1,0.07,20]}/><meshStandardMaterial color="#3b4252" roughness={0.5}/></mesh>))}
    {R.map(([x,zz,c,k],i)=><Person key={i} at={[x,DECK_TOP,zz]} rotY={Math.PI+Math.sin(t*1.3+i*1.7)*0.6*look} s={0.8} cloth={c} kid={k==='kid'} old={k==='old'} hairStyle={i===0?'bob':i===4?'pony':undefined} skirt={i===0?'#6b4a7a':undefined}/>)}
  </group>;};

// ---- 分岐レバー（青と赤を行ったり来たり：まだ選んでいない） ----
export const SwitchLever:React.FC<{at?:number[],tilt?:number}>=({at=[1.25,0,0.6],tilt=0})=><group position={at as any}>
  <mesh position={[0,0.06,0]} userData={{allowSink:true}}><boxGeometry args={[0.4,0.12,0.3]}/><meshStandardMaterial color="#5a6580"/></mesh>
  <group position={[0,0.12,0]} rotation={[0,0,tilt]}><mesh position={[0,0.3,0]}><boxGeometry args={[0.06,0.6,0.06]}/><meshStandardMaterial color="#cfd6e4"/></mesh>
    <mesh position={[0,0.64,0]}><sphereGeometry args={[0.08,16,12]}/><meshStandardMaterial color={tilt>0?'#ff6b5e':'#6fa0f0'}/></mesh></group>
</group>;
