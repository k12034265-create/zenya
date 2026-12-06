// 兵器の部品キット（WeaponKit）。戦争・軍事の話の場面用。やわらかい模型の雰囲気で、こわすぎない形にする
// 戦車・戦闘機・無人機・ミサイル・ミサイル発射車・軍艦・兵士・作戦室の地図台。at は底の中心（宙に浮く物は中心）。文字・国旗・国の印は付けない
import React,{useMemo,useEffect} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';
import {Person,TOWN} from './TownKit';
import {PERSON_S} from './LifeKit';

export const ARMY={OLIVE:'#6f7d52',OLIVE2:'#56623f',SAND:'#c8b48a',NAVY:'#8792a0',NAVY2:'#646e7c',DARK:'#2f343b',STEEL:'#a9b0b8',GLASS:'#33414f',FIRE:'#ffb35a'};
const SK={userData:{allowSink:true}};
const FL={userData:{float:1,allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0.1})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const useGeo=<T extends THREE.BufferGeometry>(f:()=>T,deps:any[])=>{const g=useMemo(f,deps);useEffect(()=>()=>g.dispose(),[g]);return g;};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
// 炎：不透明の円すい2つ（外がだいだい、内が黄色）。k で長さ
const Flame:React.FC<{k:number,r:number,t:number}>=({k,r,t})=>{if(k<=0.01)return null;const L=r*4*k*(0.9+0.1*Math.sin(t*30));
  return <group><mesh position={[0,-L/2,0]} rotation={[Math.PI,0,0]} {...FL}><coneGeometry args={[r,L,16]}/><meshBasicMaterial color={ARMY.FIRE}/></mesh>
    <mesh position={[0,-L*0.3,0]} rotation={[Math.PI,0,0]} {...FL}><coneGeometry args={[r*0.55,L*0.6,12]}/><meshBasicMaterial color="#fff1b8"/></mesh></group>;};

// 戦車：車体・キャタピラ（転輪つき）・砲塔・砲身。turret で砲塔が回る、aim で砲身が上がる、t でキャタピラの模様が流れる
export const Tank:React.FC<{at?:number[],rotY?:number,s?:number,turret?:number,aim?:number,t?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,turret=0,aim=0.05,t=0,color=ARMY.OLIVE})=>{
  const L=1.5,W=0.95,TH=0.32;
  const tread=canvasTex('tread',64,16,g=>{g.fillStyle='#2b2f34';g.fillRect(0,0,64,16);g.fillStyle='#3e434a';for(let i=0;i<8;i++)g.fillRect(i*8,0,4,16);});
  const tr=useMemo(()=>{const t2=tread.clone();t2.wrapS=t2.wrapT=THREE.RepeatWrapping;t2.repeat.set(6,1);t2.needsUpdate=true;return t2;},[tread]);tr.offset.x=-(t*0.6)%1;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W*1.2} d={L*1.15} at={[0,0,0]} h={0.6} o={0.34}/>
    {[-1,1].map(q=><group key={q} position={[q*(W/2-0.12),0,0]}>
      <RBox w={0.22} h={TH} d={L} r={0.12} at={[0,0,0]} color="#2b2f34" shadow={false}/>
      <mesh position={[q*0.112,TH/2,0]} rotation={[0,q*Math.PI/2,0]}><planeGeometry args={[L-0.2,TH-0.08]}/><meshStandardMaterial map={tr} roughness={0.8}/></mesh>
      {[-2,-1,0,1,2].map(i=><mesh key={i} position={[q*0.117,0.13,i*0.27]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.07,0.07,0.012,18]}/><M c={ARMY.OLIVE2}/></mesh>)}
    </group>)}
    <RBox w={W-0.1} h={0.2} d={L-0.1} r={0.05} at={[0,TH-0.04,0]} color={color} shadow={false} sink/>
    <group position={[0,TH+0.16,-0.08]} rotation={[0,turret,0]}>
      <RBox w={0.6} h={0.2} d={0.62} r={0.08} at={[0,0,0]} color={color} shadow={false} sink/>
      <mesh position={[0.15,0.215,-0.12]} {...SK}><cylinderGeometry args={[0.08,0.09,0.04,16]}/><M c={ARMY.OLIVE2}/></mesh>
      <group position={[0,0.1,0.3]} rotation={[Math.PI/2-aim,0,0]}>
        <mesh position={[0,0.4,0]} {...SK}><cylinderGeometry args={[0.035,0.04,0.8,16]}/><M c={ARMY.OLIVE2} r={0.5}/></mesh>
        <mesh position={[0,0.8,0]} {...SK}><cylinderGeometry args={[0.05,0.05,0.08,16]}/><M c={ARMY.DARK}/></mesh>
      </group>
    </group>
  </group>;};

// 戦闘機：細い胴体・三角の翼・尾翼2枚・暗い操縦席。宙に浮く印つき（at は中心）。fire で後ろの炎、bank で傾く
export const FighterJet:React.FC<{at?:number[],rotY?:number,s?:number,bank?:number,fire?:number,t?:number,color?:string}>=({at=[0,2,0],rotY=0,s=1,bank=0,fire=0.5,t=0,color=ARMY.NAVY})=>{
  const wing=useGeo(()=>{const sh=new THREE.Shape();sh.moveTo(0,0.35);sh.lineTo(0.95,-0.35);sh.lineTo(0.95,-0.5);sh.lineTo(0,-0.45);sh.lineTo(-0.95,-0.5);sh.lineTo(-0.95,-0.35);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:false});g.rotateX(Math.PI/2);return g;},[]);
  const body=useGeo(()=>new THREE.LatheGeometry([[0,-1.0],[0.1,-0.95],[0.12,-0.4],[0.11,0.4],[0.07,0.85],[0,1.05]].map(p=>new THREE.Vector2(p[0],p[1])),24),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}><group rotation={[0,0,bank]}>
    <mesh geometry={body} rotation={[Math.PI/2,0,0]} {...FL}><M c={color} r={0.45} m={0.3}/></mesh>
    <mesh geometry={wing} position={[0,0.015,0]} {...FL}><M c={ARMY.NAVY2} r={0.5} m={0.3}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*0.1,0.16,-0.8]} rotation={[0,0,q*0.35]} {...FL}><boxGeometry args={[0.02,0.3,0.28]}/><M c={ARMY.NAVY2} r={0.5}/></mesh>)}
    <mesh position={[0,0.1,0.42]} scale={[0.7,0.6,1.6]} {...FL}><sphereGeometry args={[0.12,20,14]}/><M c={ARMY.GLASS} r={0.15} m={0.5}/></mesh>
    <group position={[0,0,-1.0]} rotation={[-Math.PI/2,0,0]}><Flame k={fire} r={0.08} t={t}/></group>
  </group></group>;};

// 無人機（軍用の偵察機の形）：長い翼・丸い鼻・後ろのプロペラ・V字の尾翼。宙に浮く印つき。t でプロペラが回る
export const AttackDrone:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,bank?:number}>=({at=[0,2,0],rotY=0,s=1,t=0,bank=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}><group rotation={[0,0,bank]}>
    <mesh rotation={[Math.PI/2,0,0]} {...FL}><capsuleGeometry args={[0.09,0.9,8,20]}/><M c="#c9ced4" r={0.5}/></mesh>
    <mesh position={[0,0.03,0.4]} scale={[1,1.15,1.2]} {...FL}><sphereGeometry args={[0.1,20,14]}/><M c="#c9ced4" r={0.5}/></mesh>
    <mesh position={[0,-0.08,0.42]} {...FL}><sphereGeometry args={[0.045,14,10]}/><M c={ARMY.DARK} r={0.2}/></mesh>
    <RBox w={2.2} h={0.025} d={0.2} r={0.01} at={[0,0.05,0.05]} color="#b9bfc6" shadow={false} sink/>
    {[-1,1].map(q=><mesh key={q} position={[q*0.12,0.1,-0.5]} rotation={[0,0,q*0.75]} {...FL}><boxGeometry args={[0.3,0.015,0.16]}/><M c="#b9bfc6"/></mesh>)}
    {[-1,1].map(q=><group key={'m'+q} position={[q*0.5,0.0,0.08]}><mesh rotation={[Math.PI/2,0,0]} {...FL}><capsuleGeometry args={[0.025,0.18,6,10]}/><M c={ARMY.NAVY2}/></mesh></group>)}
    <group position={[0,0,-0.58]} rotation={[0,0,t*25]}><mesh {...FL}><boxGeometry args={[0.32,0.03,0.01]}/><M c={ARMY.DARK}/></mesh></group>
  </group></group>;

// ミサイル：白い胴・とがった先・後ろの羽根4枚。宙に浮く印つき（at は中心、+z 向きに飛ぶ）。fire で炎
export const Missile:React.FC<{at?:number[],rotY?:number,pitch?:number,s?:number,fire?:number,t?:number}>=({at=[0,1,0],rotY=0,pitch=0,s=1,fire=1,t=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}><group rotation={[Math.PI/2-pitch,0,0]}>
    <mesh {...FL}><cylinderGeometry args={[0.06,0.06,0.7,20]}/><M c="#eceae4" r={0.45}/></mesh>
    <mesh position={[0,0.45,0]} {...FL}><coneGeometry args={[0.06,0.2,20]}/><M c="#d9584a" r={0.45}/></mesh>
    <mesh position={[0,0.2,0]} {...FL}><cylinderGeometry args={[0.062,0.062,0.04,20]}/><M c="#d9584a" r={0.45}/></mesh>
    {[0,1,2,3].map(i=><mesh key={i} position={[0,-0.28,0]} rotation={[0,i*Math.PI/2,0]} {...FL}><boxGeometry args={[0.22,0.12,0.01]}/><M c={ARMY.NAVY2}/></mesh>)}
    <group position={[0,-0.35,0]}><Flame k={fire} r={0.05} t={t}/></group>
  </group></group>;

// ミサイル発射車：6輪のトラックと、荷台の発射筒（4本）。raise 0〜1 で筒が起き上がる
export const MissileLauncher:React.FC<{at?:number[],rotY?:number,s?:number,raise?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,raise=0,color=ARMY.OLIVE})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.1} d={2.6} at={[0,0,0]} h={0.8} o={0.34}/>
    {[-1,1].map(q=>[0.75,-0.25,-0.75].map((z,i)=><mesh key={q+'_'+i} position={[q*0.42,0.16,z]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.16,0.16,0.14,20]}/><M c="#2b2f34" r={0.8}/></mesh>))}
    <RBox w={0.85} h={0.1} d={2.3} r={0.03} at={[0,0.22,0]} color={ARMY.OLIVE2} shadow={false} sink/>
    <RBox w={0.85} h={0.45} d={0.6} r={0.08} at={[0,0.32,0.82]} color={color} shadow={false} sink/>
    <RBox w={0.7} h={0.16} d={0.02} r={0.03} at={[0,0.56,1.12]} color={ARMY.GLASS} rough={0.2} shadow={false} sink/>
    <group position={[0,0.36,-1.05]} rotation={[raise*1.0,0,0]}>
      <RBox w={0.8} h={0.05} d={1.55} r={0.02} at={[0,0,0.775]} color={ARMY.OLIVE2} shadow={false} sink/>
      {[-1,1].map(qx=>[0,1].map(qy=><mesh key={qx+'_'+qy} position={[qx*0.18,0.15+qy*0.26,0.77]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.12,0.12,1.45,20]}/><M c={color}/></mesh>))}
      {[-1,1].map(qx=>[0,1].map(qy=><mesh key={'c'+qx+'_'+qy} position={[qx*0.18,0.15+qy*0.26,1.497]}><circleGeometry args={[0.1,20]}/><M c={ARMY.DARK}/></mesh>))}
    </group>
  </group>;

// 軍艦：灰色の船体（とがった先）、艦橋、砲塔、レーダーの柱。海（StoryKit の Sea）の上に置く。bob でゆれる
export const Warship:React.FC<{at?:number[],rotY?:number,s?:number,bob?:number}>=({at=[0,0,0],rotY=0,s=1,bob=0})=>{
  const hull=useGeo(()=>{const sh=new THREE.Shape();sh.moveTo(-1.6,0.3);sh.lineTo(1.2,0.3);sh.quadraticCurveTo(1.7,0.2,2.0,0);sh.quadraticCurveTo(1.7,-0.2,1.2,-0.3);sh.lineTo(-1.6,-0.3);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.32,bevelEnabled:true,bevelSize:0.02,bevelThickness:0.02,bevelSegments:2,curveSegments:12});g.rotateX(-Math.PI/2);return g;},[]);
  return <group position={[at[0],at[1]+Math.sin(bob)*0.015,at[2]]} rotation={[Math.sin(bob*0.7)*0.012,rotY,0]} scale={s}>
    <mesh geometry={hull} position={[0,-0.08,0]} {...SK}><M c={ARMY.NAVY} r={0.55}/></mesh>
    <mesh position={[0.1,0.268,0]} {...SK}><boxGeometry args={[3.1,0.02,0.56]}/><M c={ARMY.NAVY2}/></mesh>
    <RBox w={0.7} h={0.36} d={0.42} r={0.04} at={[-0.4,0.27,0]} color="#9aa4b1" shadow={false} sink/>
    <RBox w={0.45} h={0.2} d={0.34} r={0.03} at={[-0.45,0.63,0]} color="#9aa4b1" shadow={false} sink/>
    <mesh position={[-0.214,0.74,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.28,0.06]}/><M c={ARMY.GLASS} r={0.2}/></mesh>
    <Strut a={[-0.5,0.82,0]} b={[-0.5,1.35,0]} r={0.025} color={ARMY.NAVY2}/>
    <mesh position={[-0.5,1.2,0]} {...SK}><boxGeometry args={[0.04,0.03,0.3]}/><M c={ARMY.NAVY2}/></mesh>
    <mesh position={[-0.5,1.38,0]} {...SK}><sphereGeometry args={[0.07,14,10]}/><M c="#e6e8ec"/></mesh>
    {[0.75,-1.1].map((x,i)=><group key={i} position={[x,0.28,0]} rotation={[0,i?Math.PI:0,0]}>
      <mesh position={[0,0.06,0]} {...SK}><cylinderGeometry args={[0.15,0.17,0.12,20]}/><M c="#9aa4b1"/></mesh>
      <mesh position={[0.25,0.08,0]} rotation={[0,0,Math.PI/2-0.08]} {...SK}><cylinderGeometry args={[0.025,0.03,0.38,12]}/><M c={ARMY.NAVY2}/></mesh></group>)}
  </group>;};

// 兵士：人（Person）に、緑の服・ヘルメット・背中の荷物。顔は付ける。walk・rotY は Person と同じ
export const Soldier:React.FC<{at?:number[],rotY?:number,s?:number,walk?:number,face?:any,skin?:string}>=({at=[0,0,0],rotY=0,s=PERSON_S,walk=0,face='flat',skin=TOWN.SKIN[0]})=>{
  const HY=0.24+0.22+0.03+0.085;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Person s={1} cloth={ARMY.OLIVE} pants={ARMY.OLIVE2} skin={skin} hair={TOWN.HAIR[0]} walk={walk} face={face}/>
    <mesh position={[0,HY+0.012,-0.004]} {...SK}><sphereGeometry args={[0.085*1.18,24,14,0,Math.PI*2,0,Math.PI*0.5]}/><M c={ARMY.OLIVE2} r={0.7}/></mesh>
    <mesh position={[0,HY+0.012,-0.004]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.085*1.18,0.008,6,32]}/><M c={ARMY.OLIVE2} r={0.7}/></mesh>
    <RBox w={0.13} h={0.15} d={0.07} r={0.02} at={[0,0.29,-0.1]} color="#5b5a44" shadow={false} sink/>
  </group>;};

// 作戦室の地図台：脚つきの大きな台、上に地図（陸と海、線だけ。文字なし）と小さな駒（青と赤）。pieces で駒の数
export const WAR_TOP=0.92;
export const WarTable:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,pieces?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=2.2,d=1.4,pieces=10,seed=1})=>{
  const map=canvasTex('warmap'+seed,512,320,g=>{g.fillStyle='#5f86a8';g.fillRect(0,0,512,320);g.fillStyle='#a9b98a';
    for(let k=0;k<3;k++){g.beginPath();const cx=100+k*160+rnd(seed+k)*40,cy=120+rnd(seed*3+k)*90;for(let a=0;a<=24;a++){const ang=a/24*Math.PI*2;const r=60+30*Math.sin(ang*3+k)+20*rnd(seed*7+a+k*30);const x=cx+Math.cos(ang)*r*1.3,y=cy+Math.sin(ang)*r;a?g.lineTo(x,y):g.moveTo(x,y);}g.fill();}
    g.strokeStyle='rgba(255,255,255,0.25)';g.lineWidth=1;for(let x=0;x<512;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,320);g.stroke();}for(let y=0;y<320;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(512,y);g.stroke();}});
  const P=useMemo(()=>Array.from({length:pieces},(_,i)=>({x:(rnd(seed*11+i)-0.5)*(w-0.4),z:(rnd(seed*13+i)-0.5)*(d-0.3),red:i%2===1})),[pieces,seed,w,d]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={d*1.05} at={[0,0,0]} h={0.9} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.08} h={WAR_TOP-0.06} d={0.08} r={0.015} at={[x*(w/2-0.1),0,z*(d/2-0.1)]} color="#3a3530" shadow={false}/>)}
    <RBox w={w} h={0.06} d={d} r={0.02} at={[0,WAR_TOP-0.06,0]} color="#4a3e33" shadow={false} sink/>
    <mesh position={[0,WAR_TOP+0.004,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.1,d-0.1]}/><meshStandardMaterial map={map} roughness={0.7}/></mesh>
    {P.map((p,i)=><group key={i} position={[p.x,WAR_TOP+0.004,p.z]}>
      <mesh position={[0,0.03,0]} {...SK}><coneGeometry args={[0.035,0.06,12]}/><M c={p.red?'#d9584a':'#4f86c6'} r={0.4}/></mesh>
      <mesh position={[0,0.068,0]} {...SK}><sphereGeometry args={[0.02,12,10]}/><M c={p.red?'#d9584a':'#4f86c6'} r={0.4}/></mesh></group>)}
  </group>;};
