// StageKit：ジオラマの舞台パターン集（Dioramas.tsx）のために新しく作った部品。町の大きさ（TownKit：家の幅1.4・壁0.9、人 s≈1.15 で身長約0.75）。
// 目録（zenya-notes rules/05、node tools/parts_catalog.mjs --find）で探して無かった物だけを置く。人・家・ビル・店・車・木・施設は既存のキットを使う。
// どれも at は底の中心。建物・遊具の正面は +z、乗り物の前は +x（左側通行）。時間は呼ぶ側の useCurrentFrame から t（秒）で渡す。
//  JHouse       … 日本の2階建ての家（寄棟の瓦屋根・1階のひさし・ベランダ・窓）。glow で夜に窓が灯る
//  BlockWall    … 家のまわりの低いブロック塀（上に笠木）
//  FlowerBed    … 花壇（れんがのふち・土・色とりどりの花）
//  SwingSet     … ぶらんこ（A字の柱・座板2つ。swing で揺れる）
//  KidSlide     … すべり台（はしご・台・すべる面）
//  Sandbox      … 砂場（木のふち・砂・小さな山）
//  Bicycle      … 自転車（タイヤ・フレーム・ハンドル。dist で車輪が回る）。人を乗せるなら Rider
//  Rider        … 自転車をこぐ人（TownKit の Person を自転車の上に座らせて足をこぐ）
//  Minivan      … 軽のワゴン車（背の高い箱の車）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from '../SoftKit';
import {TOWN,Person,Car} from '../TownKit';
import {Strut} from '../InfraKit';
import {Sitter} from '../LifeKit';
import {Drone as DroneS} from '../SciKit';

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const M:React.FC<{c:string,r?:number,m?:number,e?:string,ei?:number}>=({c,r=0.8,m=0,e,ei=0})=><meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e||'#000000'} emissiveIntensity={ei}/>;
const texCache:{[k:string]:THREE.Texture}={};
const ctex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
export {ctex};
// 時代：'near'＝少し先の未来（既定）、'now'＝今の町。Diorama が配る。JHouse の屋根の太陽光などがこれを見る
export type Era='now'|'near';
export const EraCtx=React.createContext<Era>('near');
// 舞台ごとの未来の物の濃さ（0〜1）。pod＝自動運転の車の割合、solar＝太陽光のまとまり、edge＝車道のふちの光の線を出すか
export const DensityCtx=React.createContext<{pod:number,solar:number,edge:boolean}>({pod:0.4,solar:0.3,edge:false});

// ---------------- 家 ----------------
// 寄棟の屋根（四方に傾く）。w×d の箱の上、高さ h。over は軒の出
const hipGeo=(w:number,d:number,h:number,over:number)=>{const W=w/2+over,D=d/2+over;const r=Math.min(W,D)*0.95;const rx=Math.max(0.001,W-r);
  const v=[-W,0,-D, W,0,-D, W,0,D, -W,0,D, -rx,h,0, rx,h,0];
  const idx=[0,4,5, 0,5,1, 1,5,2, 2,5,4, 2,4,3, 3,4,0, 0,1,2, 0,2,3];
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);const n=g.toNonIndexed();n.computeVertexNormals();return n;};
// 瓦の筋の模様
const tileTex=(c:string)=>ctex('tile'+c,128,128,g=>{g.fillStyle=c;g.fillRect(0,0,128,128);g.fillStyle='rgba(0,0,0,0.16)';for(let y=0;y<128;y+=16)g.fillRect(0,y,128,3);g.fillStyle='rgba(255,255,255,0.08)';for(let y=6;y<128;y+=16)g.fillRect(0,y,128,2);});
const winT=(lit:boolean)=>ctex('jw'+lit,64,64,g=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,64,64);g.fillStyle=lit?'#ffd890':'#8fb3cf';g.fillRect(6,6,52,52);g.fillStyle='#f4f1ea';g.fillRect(30,6,4,52);g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(10,10,6,44);});
const solarT=()=>ctex('jsolar',128,128,g=>{g.fillStyle='#e8edf2';g.fillRect(0,0,128,128);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#2f4f86':'#35589a';g.fillRect(i*32+2,j*32+2,28,28);}});
const Win:React.FC<{at:number[],w?:number,h?:number,rotY?:number,glow?:number}>=({at,w=0.26,h=0.22,rotY=0,glow=0})=><mesh position={at as any} rotation={[0,rotY,0]}><planeGeometry args={[w,h]}/>
  <meshStandardMaterial map={winT(glow>0)} roughness={0.4} emissive={glow>0?'#ffc870':'#000000'} emissiveIntensity={1.4*glow}/></mesh>;
// JHouse：日本の2階建ての家。w 幅・d 奥行き・roof 屋根の色・wall 壁の色。正面(+z)に玄関とひさし、2階にベランダ
export const JHouse:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,roof?:string,wall?:string,glow?:number,balcony?:boolean,solar?:boolean}>=({at=[0,0,0],rotY=0,w=1.5,d=1.15,roof='#c8644a',wall='#f3e7d6',glow=0,balcony=true,solar})=>{
  const era=React.useContext(EraCtx);const dn=React.useContext(DensityCtx);const sol=solar??(era==='near'&&rnd(Math.floor(at[0]/4.5)*7+Math.floor(at[2]/4.5)*13+3)<dn.solar&&rnd(Math.round(at[0]*13+at[2]*7))<0.85);
  const F=0.48,B=0.06;const H=B+F*2;
  const rg=useMemo(()=>hipGeo(w,d,0.42,0.12),[w,d]);const eg=useMemo(()=>hipGeo(w*0.62,0.3,0.12,0.03),[w]);
  const tt=tileTex(roof);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.15} d={d*1.18} at={[0,0,0]} h={1.2} o={0.3}/>
    <RBox w={w+0.05} h={B} d={d+0.05} r={0.015} at={[0,0,0]} color="#c9c1b4" shadow={false}/>
    <RBox w={w} h={F*2} d={d} r={0.025} at={[0,B,0]} color={wall} shadow={false} sink/>
    {/* 2階との境の帯 */}
    <RBox w={w+0.02} h={0.025} d={d+0.02} r={0.008} at={[0,B+F,0]} color="#d8cdbd" shadow={false} sink/>
    <mesh geometry={rg} position={[0,H-0.005,0]} userData={{allowSink:true}}><meshStandardMaterial map={tt} roughness={0.7} side={THREE.DoubleSide}/></mesh>
    {sol&&(()=>{const D=d/2+0.12,a=Math.atan2(0.42,D),n=Math.hypot(D,0.42);const L=n*0.52;return <group position={[0,H-0.005+0.21+0.007*D/n,D/2+0.007*0.42/n]} rotation={[a,0,0]}>
      <mesh userData={{allowSink:true}}><boxGeometry args={[w*0.5,0.016,L]}/><meshStandardMaterial color="#d9dde2" roughness={0.4} metalness={0.3}/></mesh>
      <mesh position={[0,0.0085+0.006,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w*0.5-0.03,L-0.03]}/><meshStandardMaterial map={solarT()} roughness={0.25} metalness={0.2}/></mesh></group>;})()}
    {/* 1階：玄関の扉・小さなひさし・窓 */}
    <RBox w={0.24} h={0.36} d={0.02} r={0.01} at={[w*0.26,B,d/2+0.004]} color="#7a5232" shadow={false} sink/>
    <mesh geometry={eg} position={[w*0.26,B+0.4,d/2+0.12]} scale={[0.5,1,1]} userData={{allowSink:true}}><meshStandardMaterial map={tt} roughness={0.7}/></mesh>
    <Win at={[-w*0.2,B+0.24,d/2+0.004]} w={0.42} h={0.24} glow={glow}/>
    {/* 2階：窓2つ（夜は片方だけ灯る）とベランダ */}
    <Win at={[-w*0.25,B+F+0.22,d/2+0.004]} glow={glow}/><Win at={[w*0.22,B+F+0.22,d/2+0.004]} glow={glow*0.3}/>
    {balcony&&<group position={[-w*0.25,B+F+0.02,d/2]}>
      <RBox w={0.5} h={0.025} d={0.16} r={0.006} at={[0,0,0.08]} color="#e9e4da" shadow={false} sink/>
      <RBox w={0.5} h={0.12} d={0.015} r={0.004} at={[0,0.025,0.155]} color="#e9e4da" shadow={false} sink/>
    </group>}
    {/* 裏の窓（後ろから見ても家に見えるように） */}
    <Win at={[-w*0.22,B+0.24,-d/2-0.004]} rotY={Math.PI} w={0.3} glow={glow*0.5}/><Win at={[w*0.24,B+F+0.22,-d/2-0.004]} rotY={Math.PI} glow={glow*0.7}/><Win at={[-w*0.22,B+F+0.22,-d/2-0.004]} rotY={Math.PI} w={0.2} glow={0}/>
    {/* 横の窓 */}
    {[-1,1].map(q=><Win key={q} at={[q*(w/2+0.004),B+F+0.22,0]} rotY={q*Math.PI/2} w={0.2} glow={glow*0.6}/>)}
    {/* 夜の玄関灯 */}
    {glow>0&&<mesh position={[w*0.26+0.17,B+0.32,d/2+0.02]} userData={{allowSink:true}}><sphereGeometry args={[0.018,10,8]}/><meshBasicMaterial color="#ffe0a0" toneMapped={false}/></mesh>}
  </group>;};

// ブロック塀：local x に len、高さ h。上に笠木
export const BlockWall:React.FC<{at?:number[],rotY?:number,len?:number,h?:number,color?:string}>=({at=[0,0,0],rotY=0,len=1.6,h=0.22,color='#d6d1c6'})=>{
  const tex=ctex('blk'+color,128,32,g=>{g.fillStyle=color;g.fillRect(0,0,128,32);g.strokeStyle='rgba(0,0,0,0.12)';g.lineWidth=2;for(let y=0;y<=32;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(128,y);g.stroke();}for(let r=0;r<2;r++)for(let x=(r?16:0);x<128;x+=32){g.beginPath();g.moveTo(x,r*16);g.lineTo(x,r*16+16);g.stroke();}});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len} d={0.12} at={[0,0,0]} h={0.2} o={0.25}/>
    <mesh position={[0,h/2,0]}><boxGeometry args={[len,h,0.06]}/><meshStandardMaterial map={tex} roughness={0.9}/></mesh>
    <RBox w={len+0.02} h={0.02} d={0.08} r={0.006} at={[0,h,0]} color="#bdb6aa" shadow={false} sink/>
  </group>;};

// 花壇：れんがのふち・土・花
export const FlowerBed:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=1.0,d=0.3,seed=1})=>{
  const C=['#e8546a','#f2c14e','#f7f3ea','#b06ad9','#ff8a3d'];
  const P=useMemo(()=>Array.from({length:Math.round(w*d*90)},(_,i)=>[(rnd(seed*13+i)-0.5)*(w-0.08),(rnd(seed*7+i)-0.5)*(d-0.08),Math.floor(rnd(seed*3+i)*5)]),[w,d,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={0.07} d={d} r={0.012} at={[0,0,0]} color="#b8644a"/>
    <mesh position={[0,0.071,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.05,d-0.05]}/><meshStandardMaterial color="#6a4a32" roughness={1}/></mesh>
    {P.map((p,i)=><group key={i} position={[p[0],0.07,p[1]]}>
      <mesh position={[0,0.025,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.004,0.004,0.05,4]}/><M c="#4f8a3f"/></mesh>
      <mesh position={[0,0.055,0]} userData={{allowSink:true}}><icosahedronGeometry args={[0.018,0]}/><M c={C[p[2]]} r={0.7}/></mesh></group>)}
  </group>;};

// ---------------- 公園の遊具 ----------------
const BAR='#3f86c8',BAR2='#e3a530';
// ぶらんこ：A字の柱2組・上の横棒・座板2つ。swing は揺れの角度（ラジアン、時間で渡す）
export const SwingSet:React.FC<{at?:number[],rotY?:number,swing?:number[],color?:string}>=({at=[0,0,0],rotY=0,swing=[0,0],color=BAR})=>{
  const H=0.72,W=0.9,S=0.32;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.2} d={0.7} at={[0,0,0]} h={0.5} o={0.25}/>
    {[-1,1].map(q=><group key={q}>
      <Strut a={[q*W/2,0,-S]} b={[q*W/2,H,0]} r={0.018} color={color}/><Strut a={[q*W/2,0,S]} b={[q*W/2,H,0]} r={0.018} color={color}/>
    </group>)}
    <Strut a={[-W/2-0.03,H,0]} b={[W/2+0.03,H,0]} r={0.02} color={color}/>
    {[-0.2,0.2].map((x,i)=><group key={x} position={[x,H,0]} rotation={[swing[i]||0,0,0]}>
      {[-0.07,0.07].map(dx=><Strut key={dx} a={[dx,0,0]} b={[dx,-0.5,0]} r={0.004} color="#7a7f88"/>)}
      <RBox w={0.18} h={0.02} d={0.08} r={0.006} at={[0,-0.52,0]} color={BAR2} shadow={false} sink/>
    </group>)}
  </group>;};
// すべり台：後ろにはしご、上に台と手すり、前に傾いたすべる面
export const KidSlide:React.FC<{at?:number[],rotY?:number,color?:string}>=({at=[0,0,0],rotY=0,color='#e0483d'})=>{
  const P=0.42,L=0.75;const ang=Math.atan2(P,L);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.4} d={1.3} at={[0,0,0.1]} h={0.4} o={0.25}/>
    {[[-0.11,-0.28],[0.11,-0.28],[-0.11,-0.08],[0.11,-0.08]].map((p,i)=><Strut key={i} a={[p[0],0,p[1]]} b={[p[0],P,p[1]]} r={0.014} color={color}/>)}
    <RBox w={0.28} h={0.03} d={0.26} r={0.01} at={[0,P,-0.18]} color={color} shadow={false} sink/>
    {/* はしご（後ろへ傾ける） */}
    {[-0.09,0.09].map(x=><Strut key={x} a={[x,0,-0.52]} b={[x,P+0.02,-0.3]} r={0.012} color="#9aa1ac"/>)}
    {[0.1,0.2,0.3].map(y=><Strut key={y} a={[-0.09,y,-0.52+y*0.52]} b={[0.09,y,-0.52+y*0.52]} r={0.008} color="#9aa1ac"/>)}
    {[-0.13,0.13].map(x=><Strut key={'h'+x} a={[x,P+0.03,-0.28]} b={[x,P+0.16,-0.18]} r={0.009} color="#f2c14e"/>)}
    {/* すべる面（両わきに低い壁） */}
    <group position={[0,P/2+0.02,-0.05+L/2]} rotation={[ang,0,0]}>
      <RBox w={0.24} h={0.02} d={Math.hypot(P,L)+0.06} r={0.008} at={[0,0,0]} color="#f2c14e" shadow={false} sink/>
      {[-0.12,0.12].map(x=><RBox key={x} w={0.02} h={0.05} d={Math.hypot(P,L)+0.06} r={0.006} at={[x,0,0]} color="#f2c14e" shadow={false} sink/>)}
    </group>
  </group>;};
// 砂場：木のふち・砂・小さな山とバケツ
export const Sandbox:React.FC<{at?:number[],rotY?:number,w?:number,d?:number}>=({at=[0,0,0],rotY=0,w=0.9,d=0.7})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    {[[0,d/2,w,0.05],[0,-d/2,w,0.05],[w/2,0,0.05,d],[-w/2,0,0.05,d]].map((q,i)=><RBox key={i} w={q[2]+0.05} h={0.06} d={q[3]+(q[3]<0.1?0:-0.0)} r={0.01} at={[q[0],0,q[1]]} color="#b98757"/>)}
    <mesh position={[0,0.03,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.04,d-0.04]}/><meshStandardMaterial color="#e6cf9a" roughness={1}/></mesh>
    <mesh position={[0.15,0.03,-0.05]} scale={[1,0.45,1]} userData={{allowSink:true}}><sphereGeometry args={[0.13,16,10,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#dcc38c" roughness={1}/></mesh>
    <mesh position={[-0.2,0.06,0.12]} userData={{allowSink:true}}><cylinderGeometry args={[0.045,0.035,0.06,14]}/><M c="#e0483d" r={0.5}/></mesh>
  </group>;

// ---------------- 乗り物 ----------------
const Tire:React.FC<{p:number[],r:number,spin:number,w?:number}>=({p,r,spin,w=0.012})=><group position={p as any} rotation={[0,0,-spin]}>
  {/* 輪は進む向き(x)と上(y)の面に立てる。torus はもともと XY 面なので回さない（2026-12-15 寝た輪が回っていたのを直す） */}<mesh userData={{allowSink:true}}><torusGeometry args={[r,w,8,24]}/><M c="#2b2e34"/></mesh>
  {[0,1,2].map(k=><mesh key={k} rotation={[0,0,k*Math.PI/3]} userData={{allowSink:true}}><boxGeometry args={[r*2,0.004,0.004]}/><M c="#c9ced4" m={0.5}/></mesh>)}
</group>;
// 自転車：前は +x。dist は走った距離
export const Bicycle:React.FC<{at?:number[],rotY?:number,color?:string,dist?:number}>=({at=[0,0,0],rotY=0,color='#3f86c8',dist=0})=>{
  const r=0.085;const sp=dist/r;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.45} d={0.1} at={[0,0,0]} h={0.2} o={0.25}/>
    <Tire p={[0.16,r+0.012,0]} r={r} spin={sp}/><Tire p={[-0.16,r+0.012,0]} r={r} spin={sp}/>
    <Strut a={[-0.16,r,0]} b={[0.0,r+0.01,0]} r={0.008} color={color}/>
    <Strut a={[0.0,r+0.01,0]} b={[-0.04,r+0.16,0]} r={0.008} color={color}/>
    <Strut a={[-0.16,r,0]} b={[-0.04,r+0.16,0]} r={0.008} color={color}/>
    <Strut a={[0.0,r+0.01,0]} b={[0.12,r+0.17,0]} r={0.008} color={color}/>
    <Strut a={[-0.04,r+0.16,0]} b={[0.12,r+0.17,0]} r={0.008} color={color}/>
    <Strut a={[0.16,r,0]} b={[0.12,r+0.2,0]} r={0.008} color={color}/>
    <Strut a={[0.12,r+0.2,-0.07]} b={[0.12,r+0.2,0.07]} r={0.007} color="#2b2e34"/>
    <RBox w={0.07} h={0.015} d={0.035} r={0.006} at={[-0.05,r+0.17,0]} color="#2b2e34" shadow={false} sink/>
    {/* かご */}
    <RBox w={0.07} h={0.05} d={0.08} r={0.006} at={[0.19,r+0.15,0]} color="#c9ced4" shadow={false} sink/>
  </group>;};
// 自転車をこぐ人：LifeKit の Sitter（顔つきの座る人）をサドルに座らせ、手はハンドルへ（arm=1）。前は +x
export const Rider:React.FC<{at?:number[],rotY?:number,dist?:number,bike?:string,cloth?:string,hair?:string,skin?:string,face?:any,hairStyle?:any,kid?:boolean,skirt?:string}>=({at=[0,0,0],rotY=0,dist=0,bike,cloth=TOWN.CLOTH[2],hair=TOWN.HAIR[0],skin=TOWN.SKIN[0],face='smile',hairStyle='short',kid=false,skirt})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Bicycle at={[0,0,0]} color={bike} dist={dist}/>
    <Sitter at={[-0.05,0.27,0]} rotY={Math.PI/2} s={1.0} arm={1} cloth={cloth} hair={hair} skin={skin} face={face} hairStyle={hairStyle} kid={kid} skirt={skirt} legGap={0.03}/>
  </group>;
// 軽ワゴン：背の高い箱の車。前は +x
export const Minivan:React.FC<{at?:number[],rotY?:number,color?:string,dist?:number}>=({at=[0,0,0],rotY=0,color='#f2efe8',dist=0})=>{
  const L=0.8,W=0.42,R=0.08;const sp=dist/R;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L*1.05} d={W*1.15} at={[0,0,0]} h={0.4} o={0.34}/>
    <RBox w={L} h={0.42} d={W} r={0.07} at={[0,R*0.7,0]} color={color} shadow={false}/>
    {[-1,1].map(q=><mesh key={q} position={[-0.02,R*0.7+0.3,q*(W/2+0.003)]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[L*0.8,0.12]}/><M c="#4d6a85" r={0.2}/></mesh>)}
    <mesh position={[L/2+0.003,R*0.7+0.29,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[W*0.82,0.13]}/><M c="#4d6a85" r={0.2}/></mesh>
    {[-1,1].map(q=><mesh key={'l'+q} position={[L/2+0.004,R*0.7+0.12,q*W*0.32]} rotation={[0,Math.PI/2,0]}><circleGeometry args={[0.028,14]}/><meshBasicMaterial color="#fff6d8" toneMapped={false}/></mesh>)}
    {[-1,1].map(q=><mesh key={'r'+q} position={[-L/2-0.004,R*0.7+0.12,q*W*0.34]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[0.04,0.04]}/><M c="#c8322a"/></mesh>)}
    {[[L*0.32,1],[L*0.32,-1],[-L*0.32,1],[-L*0.32,-1]].map(([x,z],i)=><group key={i} position={[x,R,z*(W/2-0.015)]} rotation={[0,0,-sp]}><mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[R,R,0.06,20]}/><M c="#2b2e34"/></mesh></group>)}
  </group>;};

// ---------------- 商店街 ----------------
//  ShopHouse    … 2階建ての店（1階は店先・しまのひさし・品物の棚、2階は住まいの窓と小さな屋根）。goods で品物の色が変わる
//  LanternString… 2点の間に張った線に、紙の提灯を並べる（lit で灯る）
//  Nobori       … のぼり旗（細い柱に縦長の無地の布。wave で布がゆれる）
//  Paving       … 石畳の道（れんが色のタイル模様の板）
const AWN=[['#d9483d','#f7f3ea'],['#3f8a5a','#f7f3ea'],['#3f6aa0','#f7f3ea'],['#e0a040','#f7f3ea'],['#7a4fa0','#f7f3ea']];
const awnTex=(a:string,b:string)=>ctex('awn'+a+b,128,32,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?b:a;g.fillRect(i*16,0,16,32);}});
const GOODS:{[k:string]:string[]}={bread:['#d9a35a','#c48a45','#e8c07a'],fruit:['#e0483d','#f2a43a','#7cc47f','#f2d34e'],flower:['#f2a6c8','#e8546a','#f7f3ea','#b06ad9','#f2c14e'],cafe:['#8a5a35','#f7f3ea','#d9a35a'],book:['#3f6aa0','#d9483d','#3f8a5a','#e0a040'],none:['#cfd4d9']};
// 2階建ての店（1階は店先・しまのひさし・品物の棚、2階は住まいの窓と小さな屋根）。goods で品物の色が変わる
export const ShopHouse:React.FC<{at?:number[],rotY?:number,w?:number,awn?:number,goods?:string,wall?:string,roof?:string,glow?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=1.3,awn=0,goods='fruit',wall='#efe3d0',roof='#4d5a6a',glow=0,seed=1})=>{
  const D=0.9,F1=0.55,F2=0.5;const H=F1+F2;const A=AWN[awn%AWN.length];const G=GOODS[goods]||GOODS.none;
  const eg=useMemo(()=>hipGeo(w,D,0.26,0.08),[w]);
  const items=useMemo(()=>Array.from({length:18},(_,i)=>[(rnd(seed*7+i)-0.5)*(w*0.7),Math.floor(rnd(seed*3+i)*3),rnd(seed*11+i)]),[w,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={D*1.3} at={[0,0,0.1]} h={1.0} o={0.28}/>
    <RBox w={w} h={H} d={D} r={0.02} at={[0,0,0]} color={wall} shadow={false}/>
    <mesh geometry={eg} position={[0,H-0.004,0]} userData={{allowSink:true}}><meshStandardMaterial map={tileTex(roof)} roughness={0.7}/></mesh>
    {/* 店先：奥の明るい店内の面・品物の台（3段）・入口 */}
    <mesh position={[0,0.3,D/2+0.003]}><planeGeometry args={[w*0.86,0.46]}/><meshStandardMaterial color={glow>0?'#ffe6b8':'#f3ead8'} emissive={glow>0?'#ffc070':'#000000'} emissiveIntensity={0.9*glow} roughness={0.7}/></mesh>
    <RBox w={w*0.8} h={0.16} d={0.2} r={0.01} at={[0,0,D/2+0.1]} color="#b98757" shadow={false} sink/>
    {items.map((q,i)=><mesh key={i} position={[q[0],0.155+0.024+q[2]*0.01,D/2+0.04+q[1]*0.06]} userData={{allowSink:true}}><sphereGeometry args={[0.024+q[2]*0.01,10,8]}/><M c={G[i%G.length]} r={0.6}/></mesh>)}
    {/* しまのひさし（前に傾いた板） */}
    <mesh position={[0,F1+0.02,D/2+0.17]} rotation={[-1.0,0,0]} userData={{allowSink:true}}><planeGeometry args={[w+0.06,0.4]}/><meshStandardMaterial map={awnTex(A[0],A[1])} side={THREE.DoubleSide} roughness={0.8}/></mesh>
    {/* 看板の板（無地。言葉は画面に重ねる） */}
    <RBox w={w*0.7} h={0.12} d={0.025} r={0.008} at={[0,F1+0.2,D/2+0.004]} color="#fbf7ef" shadow={false} sink/>
    {/* 2階：窓2つと花のプランター */}
    {[-1,1].map(q=><group key={q}><Win at={[q*w*0.24,F1+F2*0.55,D/2+0.004]} w={0.3} h={0.22} glow={glow*(q>0?1:0.4)}/>
      <RBox w={0.32} h={0.05} d={0.07} r={0.01} at={[q*w*0.24,F1+F2*0.28,D/2+0.035]} color="#8a5a35" shadow={false} sink/>
      {[-0.1,0,0.1].map(x=><mesh key={x} position={[q*w*0.24+x,F1+F2*0.28+0.07,D/2+0.035]} userData={{allowSink:true}}><icosahedronGeometry args={[0.03,0]}/><M c={x?'#e8546a':'#5f9b58'}/></mesh>)}</group>)}
    {[-1,1].map(q=><Win key={'s'+q} at={[q*(w/2+0.004),F1+F2*0.55,0]} rotY={q*Math.PI/2} w={0.2} glow={glow*0.5}/>)}
    <Win at={[0,F1+F2*0.55,-D/2-0.004]} rotY={Math.PI} w={0.3} glow={glow*0.6}/>
  </group>;};
// 提灯の列：a→b の線（たるみ sag）に n 個。lit 0〜1 で灯る
export const LanternString:React.FC<{a:number[],b:number[],n?:number,sag?:number,lit?:number,color?:string}>=({a,b,n=7,sag=0.12,lit=0,color='#f29a3a'})=>{
  const P=Array.from({length:n+2},(_,i)=>{const k=i/(n+1);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-sag*4*k*(1-k),a[2]+(b[2]-a[2])*k];});
  return <group userData={{float:true}}>
    {P.slice(1).map((p,i)=><Strut key={'w'+i} a={P[i]} b={p} r={0.004} color="#3b3f4a"/>)}
    {P.slice(1,-1).map((p,i)=><group key={i} position={[p[0],p[1]-0.06,p[2]]}>
      <Strut a={[0,0.06,0]} b={[0,0.035,0]} r={0.003} color="#3b3f4a"/>
      <mesh scale={[1,1.25,1]} userData={{allowSink:true}}><sphereGeometry args={[0.04,14,10]}/>{lit>0?<meshStandardMaterial color="#ffd9a0" emissive={color} emissiveIntensity={1.3*lit} roughness={0.6}/>:<M c={color} r={0.6}/>}</mesh>
      {[-1,1].map(q=><mesh key={q} position={[0,q*0.048,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.022,0.012,12]}/><M c="#2b2e34"/></mesh>)}
    </group>)}
  </group>;};
// のぼり旗：柱の横に縦長の布。wave（ラジアン）で布の先がゆれる
export const Nobori:React.FC<{at?:number[],rotY?:number,color?:string,wave?:number,h?:number}>=({at=[0,0,0],rotY=0,color='#d9483d',wave=0,h=0.8})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.08} d={0.08} at={[0,0,0]} h={0.3} round o={0.25}/>
    <RBox w={0.07} h={0.04} d={0.07} r={0.01} at={[0,0,0]} color="#6b727c" shadow={false}/>
    <Strut a={[0,0.03,0]} b={[0,h,0]} r={0.008} color="#c9ced4"/>
    <Strut a={[0,h-0.02,0]} b={[0.16,h-0.02,0]} r={0.005} color="#c9ced4"/>
    <group position={[0.085,h-0.03,0]} rotation={[0,wave*0.3,0]}><mesh position={[0,-0.23,0]}><boxGeometry args={[0.15,0.44,0.006]}/><M c={color} r={0.85}/></mesh>
      <mesh position={[0,-0.03,0.004]}><boxGeometry args={[0.15,0.03,0.004]}/><M c="#f7f3ea"/></mesh></group>
  </group>;
// 石畳の道：w×len（local z 方向に len）
export const Paving:React.FC<{at?:number[],rotY?:number,w?:number,len?:number,color?:string}>=({at=[0,0,0],rotY=0,w=2.2,len=20,color='#c9a07a'})=>{
  const tex=useMemo(()=>{const t=ctex('pave'+color,128,128,g=>{g.fillStyle=color;g.fillRect(0,0,128,128);for(let y=0;y<8;y++)for(let x=0;x<4;x++){const o=(y%2)*16;g.fillStyle=`rgba(${rnd(x*7+y)>0.5?255:0},${rnd(x*7+y)>0.5?255:0},${rnd(x*7+y)>0.5?255:0},${0.04+rnd(x*3+y*5)*0.06})`;g.fillRect(x*32+o+1,y*16+1,30,14);}
    g.strokeStyle='rgba(60,40,30,0.25)';g.lineWidth=2;for(let y=0;y<=128;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(128,y);g.stroke();}for(let y=0;y<8;y++)for(let x=0;x<=4;x++){const xx=x*32+(y%2)*16;g.beginPath();g.moveTo(xx,y*16);g.lineTo(xx,y*16+16);g.stroke();}}).clone();
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w*2,len*2);t.needsUpdate=true;return t;},[w,len,color]);
  return <mesh position={[at[0],at[1]+0.004,at[2]]} rotation={[-Math.PI/2,0,rotY]}><planeGeometry args={[w,len]}/><meshStandardMaterial map={tex} roughness={0.95}/></mesh>;};

// ---------------- オフィス街・駅前 ----------------
//  Taxi         … タクシー（TownKit の Car に屋根の行灯と、横の帯）。前は +x
//  BusShelter   … バス停の屋根つきの待合（柱・屋根・ベンチ・無地の時刻表の板）
export const Taxi:React.FC<{at?:number[],rotY?:number,dist?:number,color?:string}>=({at=[0,0,0],rotY=0,dist=0,color='#f2c14e'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Car at={[0,0,0]} color={color} dist={dist}/>
    <RBox w={0.12} h={0.05} d={0.06} r={0.012} at={[-0.05,0.418,0]} color="#f7f3ea" shadow={false} sink/>
    {[-1,1].map(q=><mesh key={q} position={[0,0.13,q*0.213]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[0.8,0.025]}/><M c="#2b2e34"/></mesh>)}
  </group>;
// バス停の屋根つきの待合（柱・屋根・ベンチ・無地の時刻表の板）
export const BusShelter:React.FC<{at?:number[],rotY?:number,w?:number,glow?:number}>=({at=[0,0,0],rotY=0,w=1.0,glow=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={0.45} at={[0,0,0]} h={0.5} o={0.25}/>
    {[-w/2+0.04,w/2-0.04].map(x=><Strut key={x} a={[x,0,-0.14]} b={[x,0.62,-0.14]} r={0.014} color="#6b727c"/>)}
    <RBox w={w+0.1} h={0.03} d={0.42} r={0.01} at={[0,0.62,-0.02]} color="#3f6aa0" shadow={false} sink/>
    <mesh position={[0,0.36,-0.15]}><boxGeometry args={[w-0.1,0.5,0.01]}/><meshStandardMaterial color="#cfe2ee" roughness={0.2}/></mesh>
    <RBox w={w*0.6} h={0.025} d={0.12} r={0.006} at={[0,0.2,-0.06]} color="#b9826a" shadow={false}/>
    {[-w*0.25,w*0.25].map(x=><RBox key={x} w={0.03} h={0.2} d={0.08} r={0.006} at={[x,0,-0.06]} color="#6b727c" shadow={false}/>)}
    <group position={[w/2+0.12,0,0.05]}><Strut a={[0,0,0]} b={[0,0.72,0]} r={0.012} color="#6b727c"/>
      <mesh position={[0,0.72,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.07,0.02,20]}/><meshStandardMaterial color="#f7f3ea" emissive="#ffe6b0" emissiveIntensity={glow*0.8}/></mesh></group>
  </group>;

// ---------------- 大学・研究所 ----------------
//  BrickHall    … れんがの本館（左右の3階の翼＋まん中の時計塔。白いふち・アーチの入口・階段）
//  PlazaFountain     … 広場の丸い噴水（石の池・水面・まん中の台から水が上がる。t で水の高さがゆれる）
//  BikeRack     … 自転車置き場（鉄のバー＋自転車 n 台）
const brickTex=(lit:boolean)=>ctex('brick'+lit,256,192,g=>{g.fillStyle='#b5573f';g.fillRect(0,0,256,192);
  for(let y=0;y<192;y+=6){g.fillStyle='rgba(60,20,10,0.18)';g.fillRect(0,y,256,1);}
  for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=10+c*42,yy=14+r*62;g.fillStyle='#f3ece0';g.fillRect(x-3,yy-3,30,44);g.fillStyle=lit&&((r*7+c*3)%5<3)?'#ffd88a':'#8fb3cf';g.fillRect(x,yy,24,38);g.fillStyle='#f3ece0';g.fillRect(x+11,yy,2,38);g.fillRect(x,yy+18,24,2);}});
// れんがの本館（左右の3階の翼＋まん中の時計塔。白いふち・アーチの入口・階段）
export const BrickHall:React.FC<{at?:number[],rotY?:number,glow?:number,hour?:number}>=({at=[0,0,0],rotY=0,glow=0,hour=10})=>{
  const ha=-(hour%12)/12*Math.PI*2;const WH=1.35,WW=1.9,WD=1.0;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={WW*2+1.2} d={1.5} at={[0,0,0]} h={1.6} o={0.3}/>
    {[-1,1].map(q=><group key={q} position={[q*(WW/2+0.42),0,0]}>
      <RBox w={WW} h={WH} d={WD} r={0.02} at={[0,0,0]} color="#b5573f" shadow={false}/>
      <mesh position={[0,WH*0.5,WD/2+0.004]}><planeGeometry args={[WW-0.1,WH-0.18]}/><meshStandardMaterial map={brickTex(false)} emissiveMap={glow>0?brickTex(true):null} emissive={glow>0?'#ffffff':'#000'} emissiveIntensity={glow>0?0.25*glow:0} roughness={0.85}/></mesh>
      <mesh position={[0,WH*0.5,-WD/2-0.004]} rotation={[0,Math.PI,0]}><planeGeometry args={[WW-0.1,WH-0.18]}/><meshStandardMaterial map={brickTex(false)} roughness={0.85}/></mesh>
      <RBox w={WW+0.06} h={0.06} d={WD+0.06} r={0.01} at={[0,WH,0]} color="#efe6d6" shadow={false} sink/>
      <RBox w={WW+0.04} h={0.04} d={WD+0.04} r={0.01} at={[0,0,0]} color="#d9cdb8" shadow={false} sink/>
    </group>)}
    {/* まん中の時計塔 */}
    <RBox w={0.85} h={2.5} d={1.1} r={0.02} at={[0,0,0.03]} color="#a94f39" shadow={false}/>
    {[0.6,1.25,1.9].map(y=><RBox key={y} w={0.89} h={0.04} d={1.14} r={0.008} at={[0,y,0.03]} color="#efe6d6" shadow={false} sink/>)}
    <RBox w={0.62} h={0.5} d={0.84} r={0.02} at={[0,2.5,0.03]} color="#a94f39" shadow={false} sink/>
    <mesh position={[0,3.0+0.26,0.03]} rotation={[0,Math.PI/4,0]} userData={{allowSink:true}}><coneGeometry args={[0.5,0.52,4]}/><M c="#4d5a62" r={0.6}/></mesh>
    <group position={[0,2.75,0.03+0.42+0.004]}>
      <mesh><circleGeometry args={[0.2,32]}/><meshStandardMaterial color="#fbfaf6" emissive={glow>0?'#fff2d0':'#000'} emissiveIntensity={0.7*glow}/></mesh>
      <mesh position={[0,0,-0.006]}><circleGeometry args={[0.235,32]}/><M c="#efe6d6"/></mesh>
      <group position={[0,0,0.006]} rotation={[0,0,ha]}><mesh position={[0,0.05,0]}><planeGeometry args={[0.024,0.11]}/><M c="#2b2e34"/></mesh></group>
      <group position={[0,0,0.010]} rotation={[0,0,-(hour%1)*Math.PI*2]}><mesh position={[0,0.07,0]}><planeGeometry args={[0.014,0.15]}/><M c="#2b2e34"/></mesh></group>
    </group>
    {[0.95,1.6].map(y=><group key={y}><Win at={[-0.18,y+0.1,0.58+0.004]} w={0.16} h={0.3} glow={glow}/><Win at={[0.18,y+0.1,0.58+0.004]} w={0.16} h={0.3} glow={glow}/></group>)}
    {/* アーチの入口と階段 */}
    <mesh position={[0,0.24,0.58+0.005]}><planeGeometry args={[0.36,0.44]}/><meshStandardMaterial color={glow>0?'#ffe2a8':'#5a3a2a'} emissive={glow>0?'#ffc070':'#000'} emissiveIntensity={glow}/></mesh>
    <mesh position={[0,0.46,0.58+0.005]}><circleGeometry args={[0.18,24,0,Math.PI]}/><meshStandardMaterial color={glow>0?'#ffe2a8':'#5a3a2a'} emissive={glow>0?'#ffc070':'#000'} emissiveIntensity={glow}/></mesh>
    {[0,1,2].map(i=><RBox key={i} w={1.2-i*0.12} h={0.04} d={0.4-i*0.12} r={0.008} at={[0,i*0.04,0.58+0.2-i*0.06]} color="#d9d2c6" shadow={false} sink/>)}
  </group>;};
// 広場の丸い噴水（石の池・水面・まん中の台から水が上がる。t で水の高さがゆれる）
export const PlazaFountain:React.FC<{at?:number[],r?:number,t?:number}>=({at=[0,0,0],r=0.7,t=0})=>
  <group position={at as any}>
    <Shade w={r*2.2} d={r*2.2} at={[0,0,0]} h={0.2} round o={0.25}/>
    <mesh position={[0,0.06,0]}><cylinderGeometry args={[r,r+0.03,0.12,48,1,true]}/><meshStandardMaterial color="#d9d2c6" side={THREE.DoubleSide} roughness={0.8}/></mesh>
    <mesh position={[0,0.12,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[r,0.03,10,64]}/><M c="#e6e0d4"/></mesh>
    <mesh position={[0,0.085,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r-0.01,48]}/><meshStandardMaterial color="#6fb6d8" roughness={0.15} metalness={0.1}/></mesh>
    <mesh position={[0,0.2,0]}><cylinderGeometry args={[0.09,0.13,0.24,20]}/><M c="#e6e0d4"/></mesh>
    <mesh position={[0,0.33,0]}><cylinderGeometry args={[0.26,0.18,0.04,28]}/><M c="#e6e0d4"/></mesh>
    {/* 水（不透明の白い水柱と落ちる水の輪） */}
    <mesh position={[0,0.42+0.04*Math.sin(t*5),0]} userData={{allowSink:true}}><cylinderGeometry args={[0.02,0.045,0.18+0.08*Math.sin(t*5),12]}/><meshStandardMaterial color="#e8f4fb" roughness={0.2}/></mesh>
    <mesh position={[0,0.356,0]} rotation={[-Math.PI/2,0,0]} userData={{allowSink:true}}><circleGeometry args={[0.24,28]}/><meshStandardMaterial color="#8fcbe6" roughness={0.15}/></mesh>
  </group>;
// 自転車置き場（鉄のバー＋自転車 n 台）
export const BikeRack:React.FC<{at?:number[],rotY?:number,n?:number,seed?:number}>=({at=[0,0,0],rotY=0,n=6,seed=1})=>{const C=['#3f86c8','#e0483d','#f2efe8','#3f8a5a','#f2c14e','#2b2e34'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Strut a={[-n*0.11,0.12,0.0]} b={[n*0.11,0.12,0.0]} r={0.01} color="#9aa1ac"/>
    {[-n*0.11,n*0.11].map(x=><Strut key={x} a={[x,0,0]} b={[x,0.12,0]} r={0.01} color="#9aa1ac"/>)}
    {Array.from({length:n},(_,i)=><Bicycle key={i} at={[(i-(n-1)/2)*0.2,0,0.02]} rotY={Math.PI/2+(rnd(seed+i)-0.5)*0.15} color={C[(i+seed)%6]}/>)}
  </group>;};

//  ClockPole    … 広場の時計の柱（細い柱の上に両面の丸い時計。hour で針、glow で夜に文字盤が灯る）
export const ClockPole:React.FC<{at?:number[],rotY?:number,hour?:number,glow?:number}>=({at=[0,0,0],rotY=0,hour=10,glow=0})=>{
  const ha=-(hour%12)/12*Math.PI*2,ma=-(hour%1)*Math.PI*2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.14} d={0.14} at={[0,0,0]} h={0.5} round o={0.28}/>
    <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.06,0.07,0.06,16]}/><M c="#3b3f4a"/></mesh>
    <Strut a={[0,0.05,0]} b={[0,1.12,0]} r={0.018} color="#3b3f4a"/>
    <mesh position={[0,1.24,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.13,0.13,0.05,28]}/><M c="#3b3f4a"/></mesh>
    {[-1,1].map(q=><group key={q} position={[0,1.24,q*0.026]} rotation={[0,q>0?0:Math.PI,0]}>
      <mesh><circleGeometry args={[0.11,28]}/><meshStandardMaterial color="#fbfaf6" emissive={glow>0?'#fff2d0':'#000'} emissiveIntensity={0.6*glow}/></mesh>
      <group position={[0,0,0.006]} rotation={[0,0,ha]}><mesh position={[0,0.03,0]}><planeGeometry args={[0.014,0.06]}/><M c="#2b2e34"/></mesh></group>
      <group position={[0,0,0.010]} rotation={[0,0,ma]}><mesh position={[0,0.04,0]}><planeGeometry args={[0.009,0.085]}/><M c="#2b2e34"/></mesh></group>
    </group>)}
  </group>;};

// ---------------- 病院・役所の通り ----------------
//  BigHospital  … 大きな病院（5階の本棟・低い外来棟・ガラスの入口のひさし・救急の車寄せの屋根・緑の看板）。glow で窓が灯る
//  Stroller     … ベビーカー（押す人は Person の pose なしで後ろに立たせる）。前は +x
import {Building} from '../TownKit';
// 大きな病院（5階の本棟・低い外来棟・ガラスの入口のひさし・救急の車寄せの屋根・緑の看板）。glow で窓が灯る
export const BigHospital:React.FC<{at?:number[],rotY?:number,glow?:number}>=({at=[0,0,0],rotY=0,glow=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Building at={[-0.6,0,-0.2]} w={3.0} d={1.5} h={2.3} floors={6} wall="#f6f4ef" lit={0.35} glow={glow} entrance={false}/>
    <Building at={[1.75,0,0.1]} w={1.8} d={1.4} h={1.0} floors={2} wall="#eef2f2" lit={0.4} glow={glow} entrance={false}/>
    {/* 緑の看板（白い十字ではなく無地の丸） */}
    <group position={[-0.6,2.0,0.55+0.012]}><RBox w={0.5} h={0.36} d={0.02} r={0.04} at={[0,-0.18,0]} color="#2f9a6a" shadow={false} sink/>
      <mesh position={[0,0,0.013]}><circleGeometry args={[0.1,24]}/><M c="#ffffff"/></mesh></group>
    {/* 正面のガラスの入口とひさし */}
    <mesh position={[-0.6,0.17,0.55+0.004]}><planeGeometry args={[0.8,0.3]}/><meshStandardMaterial color={glow>0?'#ffe6b8':'#8fb3cf'} emissive={glow>0?'#ffd08a':'#000'} emissiveIntensity={glow} roughness={0.2}/></mesh>
    <RBox w={1.2} h={0.04} d={0.5} r={0.01} at={[-0.6,0.36,0.78]} color="#d9dde2" shadow={false} sink/>
    {[-1.1,-0.1].map(x=><Strut key={x} a={[x,0,0.98]} b={[x,0.36,0.98]} r={0.012} color="#9aa1ac"/>)}
    {/* 救急の車寄せ（外来棟の横） */}
    <RBox w={1.0} h={0.04} d={0.8} r={0.01} at={[1.75,0.88,1.2]} color="#d9483d" shadow={false} sink/>
    {[1.3,2.2].map(x=><Strut key={x} a={[x,0,1.55]} b={[x,0.88,1.55]} r={0.014} color="#c9ced4"/>)}
  </group>;
// ベビーカー（押す人は Person の pose なしで後ろに立たせる）。前は +x
export const Stroller:React.FC<{at?:number[],rotY?:number,color?:string,dist?:number}>=({at=[0,0,0],rotY=0,color='#e8a0b4',dist=0})=>{const r=0.035;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.3} d={0.18} at={[0,0,0]} h={0.2} o={0.22}/>
    {[[0.1,1],[0.1,-1],[-0.1,1],[-0.1,-1]].map(([x,z],i)=><group key={i} position={[x,r,z*0.07]} rotation={[0,0,-dist/r]}><mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[r,r,0.015,14]}/><M c="#2b2e34"/></mesh></group>)}
    <RBox w={0.24} h={0.1} d={0.14} r={0.03} at={[0,0.08,0]} color={color} shadow={false}/>
    <mesh position={[0.06,0.18,0]} rotation={[0,0,0.3]} userData={{allowSink:true}}><sphereGeometry args={[0.08,16,10,0,Math.PI*2,0,Math.PI/2]}/><M c={color}/></mesh>
    <Strut a={[-0.1,0.17,0]} b={[-0.18,0.32,0]} r={0.007} color="#6b727c"/>
    <Strut a={[-0.18,0.32,-0.06]} b={[-0.18,0.32,0.06]} r={0.008} color="#2b2e34"/>
  </group>;};

// ---------------- 港・工場 ----------------
//  PortCrane      … 岸壁のコンテナクレーン（門形の脚・海へ張り出す腕・機械室・動くトロリーと吊り具）。t 0〜1 でトロリーが海側⇔陸側を往復、腕は -z（海側）へ伸びる
//  ContainerStack … コンテナの山（nx×nz×ny、色は seed で混ぜる、ところどころ抜ける）。1個 0.56×0.26×0.26
//  Forklift       … フォークリフト（車体・運転席の柵・マスト・フォーク、荷 load で箱を載せる）。前は +x
//  Tugboat        … タグボート（赤い船体・白い操舵室・黒いタイヤの防舷）。前は +x、bob で揺れる。at の y は水面
//  Worker         … 作業員（TownKit Person にヘルメットとオレンジのベスト）。walk・rotY・pose は Person と同じ
//  Seagulls       … カモメの群れ（白いへの字の翼、c を中心に回る）。宙に浮く印つき
//  Quay           … 岸壁の縁（コンクリの縁石・黄色の線・係船柱）。x に長い、海は -z 側
export const PortCrane:React.FC<{at?:number[],rotY?:number,t?:number,color?:string,reach?:number}>=({at=[0,0,0],rotY=0,t=0,color='#2f6fb3',reach=4.2})=>{
  const H=2.1,W=1.1,D=1.2;const tp=0.5-0.5*Math.cos(t*Math.PI*2);const tz=-reach+0.4+tp*(reach+D-0.6);const drop=0.4+0.6*Math.sin(t*Math.PI*4)**2;
  return <group position={at as any} rotation={[0,rotY,0]} userData={{float:true}}>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><group key={i}>
      <Shade w={0.3} d={0.3} at={[x*W/2,0,z*D/2]} h={0.2} o={0.3}/>
      <RBox w={0.22} h={0.1} d={0.3} r={0.02} at={[x*W/2,0,z*D/2]} color="#3a3f47" shadow={false}/>
      <Strut a={[x*W/2,0.1,z*D/2]} b={[x*W/2,H,z*D/2]} r={0.05} color={color}/></group>)}
    {[-1,1].map(z=><Strut key={'h'+z} a={[-W/2,H*0.55,z*D/2]} b={[W/2,H*0.55,z*D/2]} r={0.04} color={color}/>)}
    {[-1,1].map(x=><Strut key={'s'+x} a={[x*W/2,H*0.55,-D/2]} b={[x*W/2,H*0.55,D/2]} r={0.04} color={color}/>)}
    {/* 腕（2本の桁）と後ろの重り */}
    {[-1,1].map(x=><RBox key={'b'+x} w={0.1} h={0.16} d={reach+D+0.9} r={0.02} at={[x*W*0.36,H,(D+0.9-reach)/2]} color={color} shadow={false} sink/>)}
    <RBox w={W*0.9} h={0.36} d={0.7} r={0.03} at={[0,H+0.16,D/2+0.35]} color="#e9ecef" shadow={false} sink/>
    {/* 腕を吊る三角の柱とワイヤー */}
    {[-1,1].map(x=><Strut key={'p'+x} a={[x*W*0.36,H+0.16,D/2]} b={[x*W*0.2,H+1.0,0.1]} r={0.035} color={color}/>)}
    {[-1,1].map(x=><Strut key={'w'+x} a={[x*W*0.2,H+1.0,0.1]} b={[x*W*0.36,H+0.16,-reach+0.2]} r={0.008} color="#5a6068"/>)}
    {[-1,1].map(x=><Strut key={'w2'+x} a={[x*W*0.2,H+1.0,0.1]} b={[x*W*0.36,H+0.16,D/2+0.7]} r={0.008} color="#5a6068"/>)}
    <mesh position={[0,H+0.42,D/2+0.45]}><boxGeometry args={[0.03,0.08,0.03]}/><M c="#ff5a3c" e="#ff5a3c" ei={0.6}/></mesh>
    {/* トロリー・運転室・吊り具 */}
    <group position={[0,H-0.02,tz]}>
      <RBox w={W*0.82} h={0.12} d={0.36} r={0.02} at={[0,-0.12,0]} color="#d9dde2" shadow={false} sink/>
      <RBox w={0.2} h={0.18} d={0.2} r={0.02} at={[W*0.25,-0.32,0.06]} color="#f2c14e" shadow={false} sink/>
      {[-1,1].map(x=><Strut key={x} a={[x*0.16,-0.12,0]} b={[x*0.16,-0.12-drop,0]} r={0.006} color="#2b2e34"/>)}
      <RBox w={0.6} h={0.04} d={0.28} r={0.01} at={[0,-0.16-drop,0]} color="#f2c14e" shadow={false} sink/>
    </group>
  </group>;};
const CC=['#d9584a','#4f86c6','#f2c14e','#6aa07a','#e8833a','#8a6fb8','#3f9aa0','#c9cdd2'];
// コンテナの山（nx×nz×ny、色は seed で混ぜる、ところどころ抜ける）。1個 0.56×0.26×0.26
export const ContainerStack:React.FC<{at?:number[],rotY?:number,nx?:number,nz?:number,ny?:number,seed?:number}>=({at=[0,0,0],rotY=0,nx=4,nz=3,ny=3,seed=1})=>{
  const L=0.56,Hh=0.26,Dd=0.26;
  const items=useMemo(()=>{const a:any[]=[];for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){const top=Math.max(1,ny-Math.floor(rnd(seed*31+i*7+k*13)*ny));for(let j=0;j<top;j++)a.push([i,j,k,CC[Math.floor(rnd(seed*17+i*5+j*3+k*11)*CC.length)]]);}return a;},[nx,nz,ny,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={nx*(L+0.03)+0.1} d={nz*(Dd+0.03)+0.1} at={[0,0,0]} h={0.3} o={0.28}/>
    {items.map(([i,j,k,c],n)=>{const x=(i-(nx-1)/2)*(L+0.03),z=(k-(nz-1)/2)*(Dd+0.03);return <group key={n} position={[x,j*(Hh+0.002),z]}>
      <RBox w={L} h={Hh} d={Dd} r={0.012} at={[0,0,0]} color={c} shadow={false} sink={j>0}/>
      {[-0.18,-0.06,0.06,0.18].map((xx,q)=><mesh key={q} position={[xx,Hh/2,Dd/2+0.002]}><planeGeometry args={[0.012,Hh*0.8]}/><meshBasicMaterial color="#000" transparent opacity={0.15}/></mesh>)}
    </group>;})}
  </group>;};
// フォークリフト（車体・運転席の柵・マスト・フォーク、荷 load で箱を載せる）。前は +x
export const Forklift:React.FC<{at?:number[],rotY?:number,lift?:number,load?:string,dist?:number}>=({at=[0,0,0],rotY=0,lift=0,load,dist=0})=>{const r=0.05;
  return <group position={at as any} rotation={[0,rotY,0]} userData={{float:true}}>
    <Shade w={0.6} d={0.34} at={[0,0,0]} h={0.3} o={0.3}/>
    {[[0.12,1],[0.12,-1],[-0.14,1],[-0.14,-1]].map(([x,z],i)=><group key={i} position={[x,r,z*0.13]} rotation={[0,0,-dist/r]}><mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[r,r,0.04,14]}/><M c="#2b2e34"/></mesh></group>)}
    <RBox w={0.42} h={0.14} d={0.26} r={0.03} at={[-0.02,0.04,0]} color="#f2b32e" shadow={false}/>
    <RBox w={0.12} h={0.1} d={0.24} r={0.03} at={[-0.18,0.18,0]} color="#3a3f47" shadow={false} sink/>
    {[[0.1,1],[0.1,-1],[-0.12,1],[-0.12,-1]].map(([x,z],i)=><Strut key={'c'+i} a={[x,0.18,z*0.1]} b={[x,0.46,z*0.1]} r={0.008} color="#2b2e34"/>)}
    <RBox w={0.26} h={0.02} d={0.24} r={0.005} at={[-0.01,0.46,0]} color="#2b2e34" shadow={false} sink/>
    {[-1,1].map(z=><Strut key={'m'+z} a={[0.22,0.04,z*0.08]} b={[0.22,0.55,z*0.08]} r={0.012} color="#4a4f57"/>)}
    {[-1,1].map(z=><RBox key={'f'+z} w={0.22} h={0.015} d={0.03} r={0.004} at={[0.33,0.03+lift*0.3,z*0.07]} color="#4a4f57" shadow={false} sink/>)}
    {load&&<RBox w={0.22} h={0.14} d={0.2} r={0.01} at={[0.34,0.047+lift*0.3,0]} color={load} shadow={false} sink/>}
  </group>;};
// タグボート（赤い船体・白い操舵室・黒いタイヤの防舷）。前は +x、bob で揺れる。at の y は水面
export const Tugboat:React.FC<{at?:number[],rotY?:number,bob?:number,s?:number}>=({at=[0,0,0],rotY=0,bob=0,s=1})=>{
  const hull=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-0.45,0.17);sh.lineTo(0.3,0.17);sh.quadraticCurveTo(0.55,0.15,0.6,0);sh.quadraticCurveTo(0.55,-0.15,0.3,-0.17);sh.lineTo(-0.45,-0.17);sh.quadraticCurveTo(-0.52,0,-0.45,0.17);
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.16,bevelEnabled:true,bevelSize:0.015,bevelThickness:0.015,bevelSegments:2,curveSegments:10});g.rotateX(-Math.PI/2);return g;},[]);
  return <group position={[at[0],at[1]+Math.sin(bob)*0.012,at[2]]} rotation={[Math.sin(bob*0.8)*0.02,rotY,0]} scale={s}>
    <mesh geometry={hull} position={[0,-0.06,0]} userData={{allowSink:true}}><M c="#c8423a" r={0.6}/></mesh>
    <mesh position={[0.02,0.115,0]} userData={{allowSink:true}}><boxGeometry args={[0.9,0.02,0.3]}/><M c="#3a3f47"/></mesh>
    <RBox w={0.3} h={0.18} d={0.22} r={0.02} at={[0.0,0.12,0]} color="#f4f2ec" shadow={false} sink/>
    <RBox w={0.2} h={0.1} d={0.18} r={0.02} at={[-0.02,0.3,0]} color="#f4f2ec" shadow={false} sink/>
    <mesh position={[0.081,0.36,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.15,0.04]}/><M c="#4a6680" r={0.2}/></mesh>
    <mesh position={[-0.15,0.38,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.03,0.035,0.14,12]}/><M c="#2b2e34"/></mesh>
    {[-0.3,-0.1,0.15].map((x,i)=>[-1,1].map(z=><mesh key={i+'_'+z} position={[x,0.06,z*0.185]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><torusGeometry args={[0.035,0.014,8,16]}/><M c="#1f2226"/></mesh>))}
  </group>;};
// 作業員（TownKit Person にヘルメットとオレンジのベスト）。walk・rotY・pose は Person と同じ
export const Worker:React.FC<{at?:number[],rotY?:number,s?:number,walk?:number,pose?:any,face?:any,skin?:string,vest?:string,helmet?:string}>=({at=[0,0,0],rotY=0,s=1.15,walk=0,pose='none',face='smile',skin=TOWN.SKIN[0],vest='#f08a24',helmet='#f6f2e6'})=>{
  const HY=0.24+0.22+0.03+0.085;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Person s={1} cloth={vest} pants="#3c4a62" skin={skin} hair={TOWN.HAIR[0]} walk={walk} face={face} pose={pose}/>
    <mesh position={[0,HY+0.014,-0.004]} userData={{allowSink:true}}><sphereGeometry args={[0.085*1.2,24,14,0,Math.PI*2,0,Math.PI*0.5]}/><M c={helmet} r={0.5}/></mesh>
    <mesh position={[0,HY+0.014,0.02]} rotation={[-0.15,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.11,0.11,0.006,24,1,false,-Math.PI*0.5,Math.PI]}/><M c={helmet} r={0.5}/></mesh>
  </group>;};
// カモメの群れ（白いへの字の翼、c を中心に回る）。宙に浮く印つき
export const Seagulls:React.FC<{c?:number[],n?:number,r?:number,t?:number}>=({c=[0,3,0],n=5,r=2,t=0})=>
  <group userData={{float:true,lintSkip:true}}>{Array.from({length:n},(_,i)=>{const a=t*0.35+i*(Math.PI*2/n)+rnd(i)*0.6;const rr=r*(0.7+rnd(i*3)*0.6);const fl=Math.sin(t*6+i*2)*0.35;
    return <group key={i} position={[c[0]+Math.cos(a)*rr,c[1]+rnd(i*5)*0.8+Math.sin(t+i)*0.1,c[2]+Math.sin(a)*rr]} rotation={[0,-a,0]}>
      {[-1,1].map(z=><mesh key={z} position={[0,0,z*0.07]} rotation={[z*(0.35+fl),0,0]} userData={{lintSkip:true}}><boxGeometry args={[0.05,0.006,0.14]}/><meshStandardMaterial color="#ffffff" roughness={0.8}/></mesh>)}
      <mesh userData={{lintSkip:true}}><boxGeometry args={[0.09,0.025,0.03]}/><meshStandardMaterial color="#f4f4f2"/></mesh>
    </group>;})}</group>;
// 岸壁の縁（コンクリの縁石・黄色の線・係船柱）。x に長い、海は -z 側
export const Quay:React.FC<{at?:number[],len?:number}>=({at=[0,0,0],len=40})=>
  <group position={at as any}>
    <RBox w={len} h={0.05} d={0.14} r={0.01} at={[0,0,0]} color="#b9b4aa" shadow={false}/>
    <mesh position={[0,0.053,0.03]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len,0.04]}/><M c="#f2c14e"/></mesh>
    {Array.from({length:Math.floor(len/2.5)},(_,i)=><mesh key={i} position={[-len/2+1.25+i*2.5,0.09,0]}><cylinderGeometry args={[0.03,0.04,0.08,12]}/><M c="#3a3f47"/></mesh>)}
  </group>;

// ---------------- 田舎・農地 ----------------
//  RiceField   … 田んぼ1枚（あぜ・水面に空が映る・稲の株の列）。grow 0〜1 で稲が伸びて水が隠れる、gold で黄金色の稲穂
//  Farmhouse   … 古い農家（白い壁・こげ茶の柱・黒い瓦の寄棟屋根・縁側・障子が灯る）。前は +z
//  Kura        … 白い蔵（なまこ壁の下・黒い瓦の切妻・小さな窓）。前は +z
//  KeiTruck    … 軽トラック（白、小さい荷台）。前は +x
//  Farmer      … 麦わら帽子の農家の人（TownKit Person ＋ 帽子・首のタオル）
//  Creek       … 小川（x に流れる細い水の帯・石の岸）と木の橋 bridgeX
//  Kaki        … 柿の木（丸い葉の上にオレンジの実）
export const RiceField:React.FC<{at?:number[],w?:number,d?:number,grow?:number,gold?:boolean,sky?:string}>=({at=[0,0,0],w=3,d=2,grow=0.5,gold=false,sky='#9fc4e0'})=>{
  const rows=Math.floor(d/0.16),cols=Math.floor(w/0.16);const h=0.05+grow*0.14;const col=gold?'#d8b54a':grow>0.7?'#5f9a3e':'#7fbf4f';
  const geo=useMemo(()=>{const g=new THREE.ConeGeometry(0.035,1,5);g.translate(0,0.5,0);return g;},[]);
  const ref=React.useRef<THREE.InstancedMesh>(null);
  const mats=useMemo(()=>{const a:THREE.Matrix4[]=[];for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){const m=new THREE.Matrix4();m.compose(new THREE.Vector3(-w/2+0.12+i*((w-0.24)/(cols-1)),0.02,-d/2+0.12+k*((d-0.24)/(rows-1))),new THREE.Quaternion(),new THREE.Vector3(1,1,1));a.push(m);}return a;},[w,d,rows,cols]);
  React.useLayoutEffect(()=>{const im=ref.current;if(!im)return;const m=new THREE.Matrix4(),s=new THREE.Matrix4();mats.forEach((q,i)=>{s.makeScale(1+grow,h,1+grow);m.copy(q).multiply(s);im.setMatrixAt(i,m);});im.instanceMatrix.needsUpdate=true;},[mats,h,grow]);
  return <group position={at as any}>
    {/* あぜ（四辺の土手） */}
    {[[0,-d/2,w+0.12,0.1],[0,d/2,w+0.12,0.1]].map((q,i)=><RBox key={'a'+i} w={q[2]} h={0.05} d={q[3]} r={0.02} at={[q[0],0,q[1]]} color="#8a9a52" shadow={false}/>)}
    {[[-w/2,0],[w/2,0]].map((q,i)=><RBox key={'b'+i} w={0.1} h={0.05} d={d} r={0.02} at={[q[0],0,q[1]]} color="#8a9a52" shadow={false}/>)}
    <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.04,d-0.04]}/><meshStandardMaterial color={gold?'#a88d3e':sky} roughness={0.15} metalness={0.2}/></mesh>
    <instancedMesh ref={ref} args={[geo,undefined,mats.length]} userData={{allowSink:true}}><meshStandardMaterial color={col} roughness={0.9}/></instancedMesh>
  </group>;};
// 古い農家（白い壁・こげ茶の柱・黒い瓦の寄棟屋根・縁側・障子が灯る）。前は +z
export const Farmhouse:React.FC<{at?:number[],rotY?:number,glow?:number}>=({at=[0,0,0],rotY=0,glow=0})=>{
  const W=2.0,D=1.3,H=0.62;const roof=useMemo(()=>hipGeo(W,D,0.62,0.25),[]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.2} d={D*1.25} at={[0,0,0]} h={H} o={0.3}/>
    <RBox w={W+0.1} h={0.1} d={D+0.1} r={0.02} at={[0,0,0]} color="#9a9488" shadow={false}/>
    <RBox w={W} h={H} d={D} r={0.02} at={[0,0.1,0]} color="#f1ece0" shadow={false} sink/>
    {[-0.9,-0.45,0,0.45,0.9].map(x=><mesh key={x} position={[x,0.1+H/2,D/2+0.004]}><planeGeometry args={[0.05,H]}/><M c="#4a3a2c"/></mesh>)}
    {[-0.67,-0.22,0.22,0.67].map((x,i)=><mesh key={'s'+i} position={[x,0.1+H*0.42,D/2+0.005]}><planeGeometry args={[0.36,H*0.6]}/><M c="#fbf6e6" e="#ffd58a" ei={glow*0.8}/></mesh>)}
    {/* 縁側 */}
    <RBox w={W} h={0.03} d={0.28} r={0.01} at={[0,0.13,D/2+0.14]} color="#8a6a4a" shadow={false} sink/>
    <mesh geometry={roof} position={[0,0.1+H,0]} userData={{allowSink:true}}><meshStandardMaterial color="#ffffff" roughness={0.6} map={tileTex('#5d6672')}/></mesh>
  </group>;};
// 白い蔵（なまこ壁の下・黒い瓦の切妻・小さな窓）。前は +z
export const Kura:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>{const W=0.9,D=0.8,H=0.95;
  const roof=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-W/2-0.12,0);sh.lineTo(0,0.34);sh.lineTo(W/2+0.12,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:D+0.2,bevelEnabled:false});g.translate(0,0,-(D+0.2)/2);return g;},[]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.3} d={D*1.3} at={[0,0,0]} h={H} o={0.3}/>
    <RBox w={W} h={H} d={D} r={0.02} at={[0,0,0]} color="#f6f4ee" shadow={false}/>
    <mesh position={[0,0.16,D/2+0.003]}><planeGeometry args={[W,0.3]}/><meshStandardMaterial map={ctex('namako',64,32,g=>{g.fillStyle='#3e434b';g.fillRect(0,0,64,32);g.strokeStyle='#f2f0ea';g.lineWidth=2;for(let i=-4;i<12;i++){g.beginPath();g.moveTo(i*8,0);g.lineTo(i*8+32,32);g.stroke();g.beginPath();g.moveTo(i*8+32,0);g.lineTo(i*8,32);g.stroke();}})}/></mesh>
    <mesh position={[0,0.72,D/2+0.009]}><planeGeometry args={[0.18,0.16]}/><M c="#3e434b"/></mesh>
    <mesh position={[0,0.36,D/2+0.009]}><planeGeometry args={[0.3,0.36]}/><M c="#5a4636"/></mesh>
    <mesh geometry={roof} position={[0,H,0]} userData={{allowSink:true}}><meshStandardMaterial color="#5d6672" roughness={0.6}/></mesh>
  </group>;};
// 軽トラック（白、小さい荷台）。前は +x
export const KeiTruck:React.FC<{at?:number[],rotY?:number,dist?:number,color?:string,load?:string}>=({at=[0,0,0],rotY=0,dist=0,color='#f4f4f0',load})=>{const R=0.07;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.85} d={0.42} at={[0,0,0]} h={0.3} o={0.32}/>
    {[[0.26,1],[0.26,-1],[-0.24,1],[-0.24,-1]].map(([x,z],i)=><group key={i} position={[x,R,z*0.16]} rotation={[0,0,-dist/R]}><mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[R,R,0.05,14]}/><M c="#2b2e34"/></mesh></group>)}
    <RBox w={0.3} h={0.3} d={0.38} r={0.05} at={[0.24,R*0.7,0]} color={color} shadow={false}/>
    <mesh position={[0.39+0.004,R*0.7+0.21,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.32,0.1]}/><M c="#5a7a94" r={0.2}/></mesh>
    <RBox w={0.5} h={0.05} d={0.38} r={0.01} at={[-0.15,R*0.7+0.02,0]} color={color} shadow={false} sink/>
    {[[-0.4,0,0.02,0.38],[-0.15,0.18,0.5,0.02],[-0.15,-0.18,0.5,0.02]].map((q,i)=><RBox key={i} w={q[2]} h={0.08} d={q[3]} r={0.005} at={[q[0],R*0.7+0.06,q[1]]} color={color} shadow={false} sink/>)}
    {load&&<RBox w={0.4} h={0.1} d={0.3} r={0.02} at={[-0.15,R*0.7+0.07,0]} color={load} shadow={false} sink/>}
  </group>;};
// 麦わら帽子の農家の人（TownKit Person ＋ 帽子・首のタオル）
export const Farmer:React.FC<{at?:number[],rotY?:number,s?:number,walk?:number,pose?:any,bend?:number,cloth?:string,old?:boolean}>=({at=[0,0,0],rotY=0,s=1.15,walk=0,pose='none',bend=0,cloth='#6f8fb0',old=false})=>{
  const HY=0.24+0.22+0.03+0.085;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Person s={1} cloth={cloth} pants="#4a4f3c" walk={walk} pose={pose} bend={bend} old={old} face="smile" cane={false} glasses={false}/>
    <group position={[0,HY+0.05,0]} rotation={[bend*0.5,0,0]}>
      <mesh userData={{allowSink:true}}><cylinderGeometry args={[0.2,0.2,0.008,28]}/><M c="#e6cf8a"/></mesh>
      <mesh position={[0,0.04,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.08,0.095,0.08,20]}/><M c="#e6cf8a"/></mesh>
      <mesh position={[0,0.012,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.097,0.097,0.018,20]}/><M c="#c8423a"/></mesh>
    </group>
  </group>;};
// 小川（x に流れる細い水の帯・石の岸）と木の橋 bridgeX
export const Creek:React.FC<{at?:number[],len?:number,w?:number,t?:number,bridgeX?:number}>=({at=[0,0,0],len=30,w=0.7,t=0,bridgeX=0})=>{
  const tex=useMemo(()=>{const x=ctex('creek',128,64,g=>{g.fillStyle='#6fb0d6';g.fillRect(0,0,128,64);g.strokeStyle='rgba(255,255,255,0.5)';g.lineWidth=2;for(let i=0;i<10;i++){const xx=rnd(i)*128,y=rnd(i*3)*64;g.beginPath();g.moveTo(xx,y);g.lineTo(xx+18,y);g.stroke();}}).clone();x.wrapS=x.wrapT=THREE.RepeatWrapping;x.repeat.set(len/2,1);x.needsUpdate=true;return x;},[len]);
  tex.offset.x=-(t*0.08)%1;
  return <group position={at as any}>
    <mesh position={[0,0.006,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len,w]}/><meshStandardMaterial map={tex} roughness={0.2}/></mesh>
    {Array.from({length:Math.floor(len*1.5)},(_,i)=>[-1,1].map(z=><mesh key={i+'_'+z} position={[-len/2+i/1.5+rnd(i)*0.3,0.02,z*(w/2+0.04)]} scale={[1.4,0.6,1]} userData={{allowSink:true}}><dodecahedronGeometry args={[0.06+rnd(i*7+z)*0.04,0]}/><M c={['#9a958c','#b3ada2','#878279'][i%3]}/></mesh>))}
    <group position={[bridgeX,0,0]}>
      <RBox w={0.5} h={0.04} d={w+0.5} r={0.01} at={[0,0.08,0]} color="#9a7550" shadow={false} sink/>
      {[-1,1].map(x=>[-1,1].map(z=><Strut key={x+'_'+z} a={[x*0.22,0,z*(w/2+0.2)]} b={[x*0.22,0.3,z*(w/2+0.2)]} r={0.015} color="#7a5a3e"/>))}
      {[-1,1].map(x=><Strut key={'r'+x} a={[x*0.22,0.28,-(w/2+0.2)]} b={[x*0.22,0.28,w/2+0.2]} r={0.012} color="#8a6a4a"/>)}
    </group>
  </group>;};
// 柿の木（丸い葉の上にオレンジの実）
export const Kaki:React.FC<{at?:number[],s?:number,seed?:number}>=({at=[0,0,0],s=1,seed=0})=>
  <group position={at as any} scale={s}>
    <Shade w={0.9} d={0.9} at={[0,0,0]} h={0.9} o={0.25}/>
    <Strut a={[0,0,0]} b={[0,0.55,0]} r={0.05} color="#6b4e36"/>
    {[[0,0.85,0,0.42],[0.25,0.72,0.1,0.3],[-0.25,0.75,-0.05,0.3]].map((q,i)=><mesh key={i} position={[q[0],q[1],q[2]]} userData={{allowSink:true}}><icosahedronGeometry args={[q[3],1]}/><M c={['#4f8a3c','#5a9a44','#47803a'][i]}/></mesh>)}
    {Array.from({length:9},(_,i)=>{const a=rnd(seed*9+i)*Math.PI*2,y=0.62+rnd(seed*5+i)*0.4,r=0.34+rnd(i*3)*0.06;return <mesh key={'k'+i} position={[Math.cos(a)*r,y,Math.sin(a)*r]} userData={{allowSink:true}}><sphereGeometry args={[0.045,10,8]}/><M c="#f08a24"/></mesh>;})}
  </group>;

// ---------------- 雪山・スキー場 ----------------
//  SnowPine   … 雪をかぶった松（TownKit Pine と同じ形に白い帽子）
//  LogCabin   … 丸太小屋（横に積んだ丸太・雪の積もった切妻屋根・石の煙突・灯る窓）。前は +z。big で山小屋（ロッジ）
//  Snowman    … 雪だるま（2段・炭の目・にんじんの鼻・バケツ・腕の枝・マフラー）
//  Skier      … スキーをする人（TownKit Person ＋ 板2枚・ストック・帽子）。前は +z。lean で体を傾ける
//  SkiLift    … リフト（斜面 slope(z) に沿って柱が並び、2本のワイヤーに椅子。上りの椅子に Sitter）。t で椅子が動く
//  SnowPlow   … 除雪車（オレンジの車体・前に斜めの排雪板・回転灯）。前は +x
//  IcePond    … 凍った池（水色の氷・白いふち・ひび）
export const SnowPine:React.FC<{at?:number[],s?:number}>=({at=[0,0,0],s=1})=>
  <group position={at as any} scale={s}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.8} o={0.25}/>
    <mesh position={[0,0.15,0]}><cylinderGeometry args={[0.045,0.06,0.3,10]}/><M c="#6b4e36"/></mesh>
    {[[0.55,0.36,0.3],[0.85,0.28,0.55],[1.12,0.2,0.8]].map(([h,r,y],i)=><group key={i}>
      <mesh position={[0,y,0]} userData={{allowSink:true}}><coneGeometry args={[r,h*0.6,10]}/><meshStandardMaterial color={i===1?'#3f7a52':'#2f6a48'} roughness={0.85} flatShading/></mesh>
      <mesh position={[0,y+h*0.12,0]} userData={{allowSink:true}}><coneGeometry args={[r*0.62,h*0.37,10]}/><meshStandardMaterial color="#f6f9fc" roughness={0.9} flatShading/></mesh></group>)}
  </group>;
// 丸太小屋（横に積んだ丸太・雪の積もった切妻屋根・石の煙突・灯る窓）。前は +z。big で山小屋（ロッジ）
export const LogCabin:React.FC<{at?:number[],rotY?:number,glow?:number,big?:boolean,t?:number}>=({at=[0,0,0],rotY=0,glow=0,big=false,t=0})=>{
  const W=big?2.2:1.2,D=big?1.4:1.0,H=big?0.9:0.62;const n=Math.round(H/0.08);
  const roof=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-W/2-0.18,0);sh.lineTo(0,W*0.42);sh.lineTo(W/2+0.18,0);sh.lineTo(W/2+0.18,-0.06);sh.lineTo(0,W*0.42-0.06);sh.lineTo(-W/2-0.18,-0.06);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:D+0.3,bevelEnabled:false});g.translate(0,0.06,-(D+0.3)/2);return g;},[W,D]);
  const cap=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-W/2-0.2,0.04);sh.lineTo(0,W*0.42+0.05);sh.lineTo(W/2+0.2,0.04);sh.lineTo(W/2+0.2,0.0);sh.lineTo(0,W*0.42+0.0);sh.lineTo(-W/2-0.2,0.0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:D+0.34,bevelEnabled:true,bevelSize:0.02,bevelThickness:0.02,bevelSegments:2});g.translate(0,0.06,-(D+0.34)/2);return g;},[W,D]);
  const puffs=Array.from({length:4},(_,i)=>{const ph=(t*0.2+i/4)%1;return {y:H+W*0.42+0.45+ph*0.9,s:0.06+ph*0.14,x:ph*0.4,o:0.7*(1-ph)};});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.25} d={D*1.3} at={[0,0,0]} h={H} o={0.3}/>
    {Array.from({length:n},(_,i)=>[-1,1].map(z=><mesh key={i+'_'+z} position={[0,0.04+i*0.08,z*D/2]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.042,0.042,W+0.1,10]}/><M c={i%2?'#9a6a42':'#8a5c38'}/></mesh>))}
    {Array.from({length:n},(_,i)=>[-1,1].map(x=><mesh key={'s'+i+'_'+x} position={[x*W/2,0.04+i*0.08,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.042,0.042,D+0.1,10]}/><M c={i%2?'#9a6a42':'#8a5c38'}/></mesh>))}
    <RBox w={W-0.04} h={H} d={D-0.04} r={0.01} at={[0,0,0]} color="#7a5232" shadow={false} sink/>
    {/* 窓と扉 */}
    {(big?[-0.65,0.65]:[-0.3]).map(x=><mesh key={x} position={[x,H*0.55,D/2+0.046]}><planeGeometry args={[0.24,0.2]}/><M c="#ffe1a0" e="#ffc060" ei={0.2+glow*1.1}/></mesh>)}
    <mesh position={[big?0:0.25,0.2,D/2+0.046]}><planeGeometry args={[0.2,0.36]}/><M c="#5a3a22"/></mesh>
    <mesh geometry={roof} position={[0,H,0]} userData={{allowSink:true}}><M c="#6b3a2a"/></mesh>
    <mesh geometry={cap} position={[0,H,0]} userData={{allowSink:true}}><M c="#f6f9fc" r={0.9}/></mesh>
    <RBox w={0.18} h={W*0.42+0.4} d={0.18} r={0.02} at={[W*0.28,H,-D*0.2]} color="#8f8a84" shadow={false} sink/>
    <group userData={{float:true,lintSkip:true}}>{puffs.map((p,i)=><mesh key={i} position={[W*0.28+p.x,p.y,-D*0.2]} scale={p.s} userData={{lintSkip:true}}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#ffffff" transparent opacity={p.o} depthWrite={false}/></mesh>)}</group>
  </group>;};
// 雪だるま（2段・炭の目・にんじんの鼻・バケツ・腕の枝・マフラー）
export const Snowman:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.36} d={0.36} at={[0,0,0]} h={0.5} o={0.25}/>
    <mesh position={[0,0.15,0]} userData={{allowSink:true}}><sphereGeometry args={[0.17,20,14]}/><M c="#f8fbff" r={0.95}/></mesh>
    <mesh position={[0,0.38,0]} userData={{allowSink:true}}><sphereGeometry args={[0.12,20,14]}/><M c="#f8fbff" r={0.95}/></mesh>
    {[-1,1].map(x=><mesh key={x} position={[x*0.04,0.41,0.11]}><sphereGeometry args={[0.013,8,6]}/><M c="#1f2226"/></mesh>)}
    <mesh position={[0,0.38,0.14]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><coneGeometry args={[0.018,0.08,10]}/><M c="#f08a24"/></mesh>
    <mesh position={[0,0.3,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[0.105,0.022,8,20]}/><M c="#d9483d"/></mesh>
    <mesh position={[0,0.52,0]} rotation={[0.15,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.07,0.09,0.1,16]}/><M c="#4f86c6"/></mesh>
    {[-1,1].map(x=><Strut key={'a'+x} a={[x*0.12,0.38,0]} b={[x*0.3,0.5,0]} r={0.008} color="#6b4e36"/>)}
  </group>;
// スキーをする人（TownKit Person ＋ 板2枚・ストック・帽子）。前は +z。lean で体を傾ける
export const Skier:React.FC<{at?:number[],rotY?:number,s?:number,lean?:number,cloth?:string,hat?:string,ski?:string,kid?:boolean}>=({at=[0,0,0],rotY=0,s=1.15,lean=0,cloth='#d9483d',hat='#f2c14e',ski='#2f6fb3',kid=false})=>{
  const HY=(kid?0.86:1)*(0.24+0.22+0.03)+0.085;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {[-1,1].map(x=><RBox key={x} w={0.05} h={0.012} d={0.5} r={0.004} at={[x*0.05,0,0.02]} color={ski} shadow={false} sink/>)}
    <group position={[0,0.012,0]} rotation={[0,0,lean*0.25]}>
      <Person s={1} cloth={cloth} pants="#2b3448" walk={0.4} kid={kid} face="happy" glasses={false}/>
      <mesh position={[0,HY*(kid?0.9:1)+0.03,0]} userData={{allowSink:true}}><sphereGeometry args={[0.092,16,10,0,Math.PI*2,0,Math.PI*0.55]}/><M c={hat}/></mesh>
      {[-1,1].map(x=><Strut key={'p'+x} a={[x*0.15,0.3,0.06]} b={[x*0.2,0.0,-0.12]} r={0.005} color="#3a3f47"/>)}
    </group>
  </group>;};
// リフト（斜面 slope(z) に沿って柱が並び、2本のワイヤーに椅子。上りの椅子に Sitter）。t で椅子が動く
export const SkiLift:React.FC<{x?:number,z0?:number,z1?:number,slope:(z:number)=>number,t?:number,n?:number,riders?:number}>=({x=0,z0=-2,z1=-12,slope,t=0,n=12,riders=6})=>{
  const H=1.25,G=0.28;const towers=Array.from({length:5},(_,i)=>z0+(z1-z0)*i/4);const L=Math.abs(z1-z0);
  const yAt=(z:number)=>slope(z)+H;
  return <group>
    {towers.map((z,i)=><group key={i}><Strut a={[x,slope(z),z]} b={[x,yAt(z)+0.05,z]} r={0.04} color="#8a9099"/>
      <RBox w={2*G+0.12} h={0.05} d={0.06} r={0.01} at={[x,yAt(z)+0.02,z]} color="#5f6670" shadow={false} sink/></group>)}
    {[-1,1].map(sd=><Strut key={'c'+sd} a={[x+sd*G,yAt(z0)+0.02,z0]} b={[x+sd*G,yAt(z1)+0.02,z1]} r={0.006} color="#2b2e34"/>)}
    {Array.from({length:n},(_,i)=>{const up=i%2===0;const ph=((t*0.03+i/n)%1);const z=up?z0+(z1-z0)*ph:z1+(z0-z1)*ph;const sd=up?-1:1;const y=yAt(z)+0.02;const rid=up&&i/2<riders&&(i%4===0);
      return <group key={'ch'+i} position={[x+sd*G,y,z]}>
        <Strut a={[0,0,0]} b={[0,-0.42,0]} r={0.006} color="#3a3f47"/>
        <RBox w={0.3} h={0.03} d={0.16} r={0.01} at={[0,-0.47,0.02]} color="#2f6fb3" shadow={false} sink/>
        <RBox w={0.3} h={0.14} d={0.02} r={0.005} at={[0,-0.45,-0.06]} color="#2f6fb3" shadow={false} sink/>
        {rid&&<Sitter at={[0,-0.44,0.0]} rotY={0} s={1.0} cloth={TOWN.CLOTH[(i*3)%8]} face="happy"/>}
      </group>;})}
  </group>;};
// 除雪車（オレンジの車体・前に斜めの排雪板・回転灯）。前は +x
export const SnowPlow:React.FC<{at?:number[],rotY?:number,dist?:number,t?:number}>=({at=[0,0,0],rotY=0,dist=0,t=0})=>{const R=0.1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.4} d={0.6} at={[0,0,0]} h={0.5} o={0.32}/>
    {[[0.35,1],[0.35,-1],[-0.35,1],[-0.35,-1]].map(([x,z],i)=><group key={i} position={[x,R,z*0.24]} rotation={[0,0,-dist/R]}><mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[R,R,0.08,16]}/><M c="#2b2e34"/></mesh></group>)}
    <RBox w={0.42} h={0.42} d={0.5} r={0.05} at={[0.25,R*0.7,0]} color="#f08a24" shadow={false}/>
    <mesh position={[0.46+0.004,R*0.7+0.3,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.42,0.14]}/><M c="#5a7a94" r={0.2}/></mesh>
    <RBox w={0.62} h={0.36} d={0.5} r={0.03} at={[-0.27,R*0.7,0]} color="#e6e8ea" shadow={false}/>
    <mesh position={[0.25,R*0.7+0.44,0]}><cylinderGeometry args={[0.04,0.04,0.05,12]}/><M c="#ffb02e" e="#ffb02e" ei={0.6+0.6*Math.max(0,Math.sin(t*8))}/></mesh>
    <group position={[0.66,0.12,0]} rotation={[0,-0.35,0]}><RBox w={0.06} h={0.2} d={0.78} r={0.02} at={[0,-0.1,0]} color="#f2c14e" shadow={false} sink/></group>
  </group>;};
// 凍った池（水色の氷・白いふち・ひび）
export const IcePond:React.FC<{at?:number[],r?:number}>=({at=[0,0,0],r=1.6})=>
  <group position={at as any}>
    <mesh position={[0,0.008,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r,40]}/><meshStandardMaterial color="#bfe0f0" roughness={0.08} metalness={0.15}/></mesh>
    <mesh position={[0,0.026,0]} rotation={[-Math.PI/2,0,0]} userData={{allowSink:true}}><ringGeometry args={[r,r+0.12,40]}/><M c="#f6f9fc"/></mesh>
    {Array.from({length:3},(_,i)=><mesh key={i} position={[Math.cos(i*2.1)*r*0.45,0.013+i*0.003,Math.sin(i*2.1)*r*0.45]} rotation={[-Math.PI/2,0,i]}><planeGeometry args={[r*0.5,0.01]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.6}/></mesh>)}
  </group>;

// ---------------- 海辺 ----------------
//  Beach        … 砂浜の帯（x に長い、海は -z 側）。ぬれた砂の帯と、t で寄せては返す白い波
//  Parasol      … ビーチパラソル（8色の傘・柱）＋ 下に敷いたタオル towel
//  Swimmer      … 泳ぐ人（水面から上の頭・肩・腕だけ。浮き輪 ring つきも）。水面の高さ at[1]
//  FishingBoat  … 漁船（白い船体・青い帯・小さな操舵室・旗竿）。前は +x、bob で揺れる。at の y は水面
//  Pier         … 木の桟橋（-z へ伸びる板と杭）
//  BeachHut     … 海の家（木の小屋・前が開いたカウンター・すだれ・のれん色の屋根）。前は +z
//  Surfer       … サーフィンの人（板の上に立つ Person、t で波に乗って上下）。前は +x
//  Sailboat     … 小さなヨット（白い三角の帆2枚）。前は +x
export const Beach:React.FC<{at?:number[],len?:number,d?:number,t?:number}>=({at=[0,0,0],len=40,d=3.2,t=0})=>{const sw=Math.sin(t*0.9)*0.12;
  return <group position={at as any}>
    <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len,d]}/><meshStandardMaterial color="#f0dcab" roughness={1}/></mesh>
    <mesh position={[0,0.014,-d/2+0.25]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len,0.5]}/><meshStandardMaterial color="#d9c08a" roughness={0.6}/></mesh>
    <mesh position={[0,0.03,-d/2-0.05+sw]} rotation={[-Math.PI/2,0,0]} userData={{allowSink:true}}><planeGeometry args={[len,0.14]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.85}/></mesh>
    <mesh position={[0,0.028,-d/2-0.45+sw*0.6]} rotation={[-Math.PI/2,0,0]} userData={{allowSink:true}}><planeGeometry args={[len,0.06]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.6}/></mesh>
  </group>;};
// ビーチパラソル（8色の傘・柱）＋ 下に敷いたタオル towel
export const Parasol:React.FC<{at?:number[],color?:string,towel?:string,tilt?:number}>=({at=[0,0,0],color='#e8584a',towel='#4f86c6',tilt=0.12})=>
  <group position={at as any}>
    <Shade w={0.9} d={0.9} at={[0,0,0]} h={0.6} round o={0.22}/>
    <group rotation={[tilt,0,tilt*0.6]}>
      <Strut a={[0,0,0]} b={[0,0.78,0]} r={0.012} color="#f4f2ec"/>
      {Array.from({length:8},(_,i)=><mesh key={i} position={[0,0.78,0]} rotation={[0,i*Math.PI/4,0]} userData={{allowSink:true}}><coneGeometry args={[0.45,0.16,2,1,true,0,Math.PI/4]}/><meshStandardMaterial color={i%2?'#ffffff':color} side={THREE.DoubleSide} roughness={0.8}/></mesh>)}
    </group>
    {towel&&<mesh position={[0.25,0.018,0.2]} rotation={[-Math.PI/2,0,0.4]}><planeGeometry args={[0.55,0.25]}/><meshStandardMaterial map={ctex('towel'+towel,32,16,g=>{g.fillStyle=towel;g.fillRect(0,0,32,16);g.fillStyle='rgba(255,255,255,0.7)';for(let x=0;x<32;x+=8)g.fillRect(x,0,3,16);})}/></mesh>}
  </group>;
// 泳ぐ人（水面から上の頭・肩・腕だけ。浮き輪 ring つきも）。水面の高さ at[1]
export const Swimmer:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,ring?:string,skin?:string,hair?:string,kid?:boolean}>=({at=[0,0,0],rotY=0,s=1.15,t=0,ring,skin=TOWN.SKIN[0],hair=TOWN.HAIR[0],kid=false})=>{const k=kid?0.8:1;const st=Math.sin(t*3);
  return <group position={[at[0],at[1]+Math.sin(t*1.7)*0.015,at[2]]} rotation={[0,rotY,0]} scale={s*k}>
    <mesh position={[0,0.13,0]} userData={{allowSink:true}}><sphereGeometry args={[0.085,16,12]}/><M c={skin}/></mesh>
    <mesh position={[0,0.16,-0.01]} userData={{allowSink:true}}><sphereGeometry args={[0.088,16,12,0,Math.PI*2,0,Math.PI*0.5]}/><M c={hair}/></mesh>
    {[-1,1].map(x=><mesh key={x} position={[x*0.03,0.135,0.078]}><sphereGeometry args={[0.009,6,5]}/><M c="#1f2226"/></mesh>)}
    <mesh position={[0,0.02,0]} scale={[1,0.4,0.8]} userData={{allowSink:true}}><sphereGeometry args={[0.11,14,10]}/><M c={skin}/></mesh>
    {!ring&&[-1,1].map(x=><mesh key={'a'+x} position={[x*0.15,0.03+Math.max(0,st*x)*0.08,0.02]} rotation={[0,0,x*0.9]} userData={{allowSink:true}}><capsuleGeometry args={[0.022,0.12,4,8]}/><M c={skin}/></mesh>)}
    {ring&&<mesh position={[0,0.0,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[0.15,0.05,10,24]}/><meshStandardMaterial map={ctex('ring'+ring,32,8,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#ffffff':ring;g.fillRect(i*4,0,4,8);}})}/></mesh>}
  </group>;};
// 漁船（白い船体・青い帯・小さな操舵室・旗竿）。前は +x、bob で揺れる。at の y は水面
export const FishingBoat:React.FC<{at?:number[],rotY?:number,bob?:number,s?:number,band?:string}>=({at=[0,0,0],rotY=0,bob=0,s=1,band='#2f6fb3'})=>{
  const hull=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-0.5,0.16);sh.lineTo(0.35,0.16);sh.quadraticCurveTo(0.62,0.12,0.7,0);sh.quadraticCurveTo(0.62,-0.12,0.35,-0.16);sh.lineTo(-0.5,-0.16);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:0.2,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:2,curveSegments:10});g.rotateX(-Math.PI/2);return g;},[]);
  return <group position={[at[0],at[1]+Math.sin(bob)*0.012,at[2]]} rotation={[Math.sin(bob*0.8)*0.025,rotY,0]} scale={s}>
    <mesh geometry={hull} position={[0,-0.08,0]} userData={{allowSink:true}}><M c="#f6f4ee" r={0.6}/></mesh>
    <mesh position={[0.08,0.06,0]} userData={{allowSink:true}}><boxGeometry args={[1.13,0.035,0.345]}/><M c={band}/></mesh>
    <RBox w={0.22} h={0.2} d={0.2} r={0.02} at={[-0.22,0.12,0]} color="#f6f4ee" shadow={false} sink/>
    <mesh position={[-0.109,0.26,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.16,0.06]}/><M c="#4a6680" r={0.2}/></mesh>
    <Strut a={[-0.25,0.32,0]} b={[-0.25,0.62,0]} r={0.006} color="#8a9099"/>
    <mesh position={[-0.21,0.58,0]}><planeGeometry args={[0.08,0.05]}/><meshStandardMaterial color="#d9483d" side={THREE.DoubleSide}/></mesh>
    {[0.15,0.4].map(x=><mesh key={x} position={[x,0.16,0]} userData={{allowSink:true}}><sphereGeometry args={[0.04,10,8]}/><M c="#f2c14e"/></mesh>)}
  </group>;};
// 木の桟橋（-z へ伸びる板と杭）
export const Pier:React.FC<{at?:number[],len?:number,w?:number}>=({at=[0,0,0],len=4,w=0.5})=>
  <group position={at as any}>
    <RBox w={w} h={0.04} d={len} r={0.005} at={[0,0.16,-len/2]} color="#a8825c" shadow={false} sink/>
    {Array.from({length:Math.floor(len/0.25)},(_,i)=><mesh key={i} position={[0,0.181,-0.12-i*0.25]}><planeGeometry args={[w,0.01]}/><meshBasicMaterial color="#6b4e36"/></mesh>)}
    {Array.from({length:Math.floor(len/0.8)+1},(_,i)=>[-1,1].map(x=><Strut key={i+'_'+x} a={[x*(w/2-0.03),-0.1,-i*0.8]} b={[x*(w/2-0.03),0.2,-i*0.8]} r={0.025} color="#7a5a3e"/>))}
  </group>;
// 海の家（木の小屋・前が開いたカウンター・すだれ・のれん色の屋根）。前は +z
export const BeachHut:React.FC<{at?:number[],rotY?:number,glow?:number,roof?:string}>=({at=[0,0,0],rotY=0,glow=0,roof='#3f9aa0'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.8} d={1.2} at={[0,0,0]} h={0.8} o={0.28}/>
    <RBox w={1.6} h={0.75} d={0.9} r={0.02} at={[0,0,-0.1]} color="#c8a27a"/>
    <mesh position={[0,0.45,0.351]}><planeGeometry args={[1.3,0.3]}/><M c="#3a2a1e" e="#ffb060" ei={glow*0.8}/></mesh>
    <RBox w={1.5} h={0.05} d={0.22} r={0.01} at={[0,0.3,0.42]} color="#e9d8bd" shadow={false} sink/>
    <RBox w={1.9} h={0.04} d={1.4} r={0.01} at={[0,0.82,0.1]} color={roof} shadow={false} sink/>
    {[-0.9,0.9].map(x=><Strut key={x} a={[x,0,0.75]} b={[x,0.82,0.75]} r={0.02} color="#8a6a4a"/>)}
    {Array.from({length:6},(_,i)=><mesh key={'n'+i} position={[-0.75+i*0.3,0.72,0.79]}><planeGeometry args={[0.26,0.16]}/><meshStandardMaterial color={['#e8584a','#f2efe8','#4f86c6'][i%3]} side={THREE.DoubleSide}/></mesh>)}
    {[[-0.5,'#f2c14e'],[0.0,'#6aa07a'],[0.5,'#e8833a']].map(([x,c]:any,i)=><mesh key={'g'+i} position={[x,0.36,0.42]}><cylinderGeometry args={[0.04,0.04,0.08,10]}/><M c={c}/></mesh>)}
  </group>;
// サーフィンの人（板の上に立つ Person、t で波に乗って上下）。前は +x
export const Surfer:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,board?:string,cloth?:string}>=({at=[0,0,0],rotY=0,s=1.15,t=0,board='#f2c14e',cloth='#2b3448'})=>
  <group position={[at[0],at[1]+Math.max(0,Math.sin(t*1.2))*0.06,at[2]]} rotation={[0,rotY,Math.sin(t*1.2)*0.06]} userData={{float:true}}>
    <mesh scale={[1,0.12,0.32]} userData={{allowSink:true}}><sphereGeometry args={[0.32,20,10]}/><M c={board}/></mesh>
    <group position={[0,0.03,0]} rotation={[0,-Math.PI/2,0]}><Person s={s} cloth={cloth} pants={cloth} face="happy" wave={0.6} glasses={false}/></group>
  </group>;
// 小さなヨット（白い三角の帆2枚）。前は +x
export const Sailboat:React.FC<{at?:number[],rotY?:number,s?:number,bob?:number,sail?:string}>=({at=[0,0,0],rotY=0,s=1,bob=0,sail='#ffffff'})=>{
  const tri=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0.1,0, 0,0.9,0, 0.45,0.1,0],3));g.computeVertexNormals();return g;},[]);
  const tri2=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0.04,0.1,0, 0.04,0.8,0, -0.3,0.1,0],3));g.computeVertexNormals();return g;},[]);
  return <group position={[at[0],at[1]+Math.sin(bob)*0.01,at[2]]} rotation={[Math.sin(bob*0.7)*0.03,rotY,0]} scale={s}>
    <mesh scale={[1,0.35,0.35]} userData={{allowSink:true}}><sphereGeometry args={[0.35,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2]}/><M c="#f6f4ee"/></mesh>
    <Strut a={[0,0,0]} b={[0,0.92,0]} r={0.008} color="#8a9099"/>
    <mesh geometry={tri} userData={{allowSink:true}}><meshStandardMaterial color={sail} side={THREE.DoubleSide}/></mesh>
    <mesh geometry={tri2} userData={{allowSink:true}}><meshStandardMaterial color={sail} side={THREE.DoubleSide}/></mesh>
  </group>;};

// ---------------- 月面 ----------------
//  Crater      … クレーター（盛り上がったふちの輪・少し暗いくぼみ）
//  LandingPad  … 着陸台（丸い台・黄色の H の線・ふちの灯り）
//  MoonRocket  … 月の着陸ロケット（白い胴・赤い帯・4本の脚・窓）。fire 0〜1 で下に炎、lift で上がる
//  BigEarth    … 空に浮かぶ地球（青い海と緑と茶の陸、白い雲の帯、薄い大気の輪）。宙に浮く印つき
export const Crater:React.FC<{at?:number[],r?:number,c?:string}>=({at=[0,0,0],r=1,c='#b9b5ac'})=>
  <group position={at as any}>
    <mesh position={[0,0.006,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r,32]}/><meshStandardMaterial color={new THREE.Color(c).multiplyScalar(0.8)} roughness={1}/></mesh>
    <mesh position={[0,0,0]} rotation={[-Math.PI/2,0,0]} scale={[1,1,0.35]} userData={{allowSink:true}}><torusGeometry args={[r,r*0.18,8,32]}/><meshStandardMaterial color={c} roughness={1} flatShading/></mesh>
  </group>;
// 着陸台（丸い台・黄色の H の線・ふちの灯り）
export const LandingPad:React.FC<{at?:number[],r?:number,glow?:number}>=({at=[0,0,0],r=1.4,glow=0})=>
  <group position={at as any}>
    <mesh position={[0,0.03,0]} userData={{allowSink:true}}><cylinderGeometry args={[r,r+0.08,0.06,40]}/><M c="#8f949c"/></mesh>
    {[[-0.3,0,0.08,0.9],[0.3,0,0.08,0.9],[0,0,0.6,0.08]].map((q,i)=><mesh key={i} position={[q[0],0.062,q[1]]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[q[2],q[3]]}/><M c="#f2c14e"/></mesh>)}
    {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={'l'+i} position={[Math.cos(a)*(r-0.06),0.08,Math.sin(a)*(r-0.06)]}><sphereGeometry args={[0.03,8,6]}/><M c="#ff8a3c" e="#ff8a3c" ei={0.4+glow}/></mesh>;})}
  </group>;
// 月の着陸ロケット（白い胴・赤い帯・4本の脚・窓）。fire 0〜1 で下に炎、lift で上がる
export const MoonRocket:React.FC<{at?:number[],s?:number,fire?:number,lift?:number,t?:number}>=({at=[0,0,0],s=1,fire=0,lift=0,t=0})=>
  <group position={[at[0],at[1]+lift,at[2]]} scale={s}>
    <Strut a={[0,0.35,0]} b={[0,1.9,0]} r={0.26} color="#f4f2ec"/>
    <mesh position={[0,2.15,0]} userData={{allowSink:true}}><coneGeometry args={[0.26,0.55,24]}/><M c="#d9483d"/></mesh>
    {[0.9,1.5].map(y=><mesh key={y} position={[0,y,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.265,0.265,0.1,24]}/><M c="#d9483d"/></mesh>)}
    <mesh position={[0,1.7,0.255]}><circleGeometry args={[0.08,20]}/><M c="#6fa8d6" e="#6fa8d6" ei={0.2}/></mesh>
    {[0,1,2,3].map(i=>{const a=i*Math.PI/2+Math.PI/4;return <group key={i}><Strut a={[Math.cos(a)*0.2,0.7,Math.sin(a)*0.2]} b={[Math.cos(a)*0.55,0.02,Math.sin(a)*0.55]} r={0.03} color="#9aa1ac"/>
      <mesh position={[Math.cos(a)*0.55,0.02,Math.sin(a)*0.55]}><cylinderGeometry args={[0.08,0.08,0.03,14]}/><M c="#6b727c"/></mesh></group>;})}
    <mesh position={[0,0.3,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.16,0.24,0.14,20]}/><M c="#4a4f57"/></mesh>
    {fire>0&&<group userData={{lintSkip:true,float:true}}><mesh position={[0,0.05-0.25*fire,0]} rotation={[Math.PI,0,0]} scale={[1,fire*(1+0.15*Math.sin(t*20)),1]} userData={{lintSkip:true}}><coneGeometry args={[0.18,0.7,16]}/><meshBasicMaterial color="#ffb347" transparent opacity={0.9}/></mesh></group>}
  </group>;
// 空に浮かぶ地球（青い海と緑と茶の陸、白い雲の帯、薄い大気の輪）。宙に浮く印つき
export const BigEarth:React.FC<{at?:number[],r?:number,spin?:number}>=({at=[0,0,0],r=3,spin=0})=>{
  const tex=useMemo(()=>ctex('bigearth',512,256,g=>{g.fillStyle='#2f78c4';g.fillRect(0,0,512,256);const land=[[80,90,70,50],[120,150,40,60],[260,80,90,45],[290,150,50,55],[400,110,60,40],[440,190,40,25]];
    land.forEach(([x,y,w,h],i)=>{g.fillStyle=i%2?'#6aa046':'#8fae5a';g.beginPath();g.ellipse(x,y,w,h,i*0.5,0,Math.PI*2);g.fill();g.fillStyle='#c9a86a';g.beginPath();g.ellipse(x+w*0.3,y,w*0.35,h*0.3,i,0,Math.PI*2);g.fill();});
    g.fillStyle='#f4f6f8';g.fillRect(0,0,512,14);g.fillRect(0,242,512,14);g.fillStyle='rgba(255,255,255,0.75)';for(let i=0;i<26;i++){g.beginPath();g.ellipse(rnd(i)*512,30+rnd(i*3)*196,30+rnd(i*5)*40,6,0.2,0,Math.PI*2);g.fill();}}),[]);
  return <group position={at as any} userData={{float:true,lintSkip:true}}>
    <mesh rotation={[0.3,spin,0.2]} userData={{lintSkip:true}}><sphereGeometry args={[r,48,32]}/><meshStandardMaterial map={tex} roughness={0.7} emissive="#1a3a66" emissiveIntensity={0.25}/></mesh>
    <mesh userData={{lintSkip:true}}><sphereGeometry args={[r*1.05,48,32]}/><meshBasicMaterial color="#8fd0ff" transparent opacity={0.18} side={THREE.BackSide} depthWrite={false}/></mesh>
  </group>;};

// ---------------- 未来都市 ----------------
//  FutureTower … 未来のタワー（少しずつねじれる階の板・ガラス・ところどころ緑の空中庭園・夜は光の帯）。h 階数、twist ねじれ
//  SkyRail     … 高架のレール（柱と白い桁）。a→b の直線
//  Monorail    … 丸い先頭のモノレール（n 両、白と水色）。前は +x。SkyRail の上に置く
//  FlyingCar   … 空飛ぶ車（丸いカプセル・ガラスの屋根・下の水色の光）。前は +x、宙に浮く印つき
//  HoloRing    … 広場の光の輪（足もとの丸い台と、浮かぶ薄い輪）。宙に浮く印つき
export const FutureTower:React.FC<{at?:number[],h?:number,w?:number,twist?:number,glow?:number,glass?:string,garden?:number[]}>=({at=[0,0,0],h=14,w=1.3,twist=0.04,glow=0,glass='#7fc4e0',garden=[4,9]})=>{const F=0.3,G=3;const n=Math.ceil(h/G);
  return <group position={at as any}>
    <Shade w={w*1.4} d={w*1.4} at={[0,0,0]} h={h*F} o={0.3}/>
    {Array.from({length:n},(_,j)=>{const i=j*G;const k=1-0.25*(i/h);const fl=Math.min(G,h-i);const W=w*k;return <group key={j} position={[0,i*F,0]} rotation={[0,i*twist,0]}>
      <mesh position={[0,fl*F/2,0]} userData={{allowSink:true}}><boxGeometry args={[W,fl*F,W]}/><GlassMat c={glass} rx={W/0.4} ry={fl/2} glow={glow}/></mesh>
      <RBox w={W+0.07} h={0.045} d={W+0.07} r={0.02} at={[0,-0.0225,0]} color="#f4f6f8" shadow={false} sink/>
      {j===n-1&&<RBox w={W+0.07} h={0.06} d={W+0.07} r={0.02} at={[0,fl*F-0.03,0]} color="#f4f6f8" shadow={false} sink/>}
      {garden.some(g=>g>=i&&g<i+G)&&[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z],q)=><mesh key={q} position={[x*(W/2-0.02),0.08,z*(W/2-0.02)]} userData={{allowSink:true}}><icosahedronGeometry args={[0.12,1]}/><M c="#5aa05a"/></mesh>)}
    </group>;})}
    <Strut a={[0,h*F,0]} b={[0,h*F+0.8,0]} r={0.03} color="#d9dde2"/>
    <mesh position={[0,h*F+0.82,0]}><sphereGeometry args={[0.05,10,8]}/><M c="#ff5a3c" e="#ff5a3c" ei={0.8}/></mesh>
  </group>;};
// 高架のレール（柱と白い桁）。a→b の直線
export const SkyRail:React.FC<{a:number[],b:number[],y?:number,gap?:number}>=({a,b,y=1.6,gap=3})=>{const dx=b[0]-a[0],dz=b[2]-a[2];const L=Math.hypot(dx,dz);const ang=Math.atan2(-dz,dx);const n=Math.floor(L/gap);
  return <group>
    <group position={[(a[0]+b[0])/2,y,(a[2]+b[2])/2]} rotation={[0,ang,0]}><RBox w={L} h={0.16} d={0.34} r={0.05} at={[0,-0.16,0]} color="#f4f6f8" shadow={false} sink/>
      <mesh position={[0,0.005,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[L,0.1]}/><M c="#9aa3ab"/></mesh></group>
    {Array.from({length:n+1},(_,i)=>{const x=a[0]+dx*i/n,z=a[2]+dz*i/n;return <group key={i}><Shade w={0.4} d={0.4} at={[x,0,z]} h={y} o={0.25}/><Strut a={[x,0,z]} b={[x,y-0.16,z]} r={0.08} color="#e6e9ec"/></group>;})}
  </group>;};
// 丸い先頭のモノレール（n 両、白と水色）。前は +x。SkyRail の上に置く
export const Monorail:React.FC<{at?:number[],rotY?:number,n?:number}>=({at=[0,0,0],rotY=0,n=3})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    {Array.from({length:n},(_,i)=>{const x=-i*1.05;const head=i===0,tail=i===n-1;return <group key={i} position={[x,0,0]}>
      <RBox w={1.0} h={0.3} d={0.36} r={0.12} at={[0,0.02,0]} color="#f8fafb" shadow={false} sink/>
      <mesh position={[0,0.22,0.181]}><planeGeometry args={[0.8,0.09]}/><M c="#2f5f80" r={0.2}/></mesh>
      <mesh position={[0,0.22,-0.181]} rotation={[0,Math.PI,0]}><planeGeometry args={[0.8,0.09]}/><M c="#2f5f80" r={0.2}/></mesh>
      <mesh position={[0,0.1,0.181]}><planeGeometry args={[1.0,0.03]}/><M c="#3fb6e0"/></mesh>
      {head&&<mesh position={[0.5,0.17,0]} rotation={[0,0,-Math.PI/2]} scale={[1,0.8,1]} userData={{allowSink:true}}><sphereGeometry args={[0.17,20,12,0,Math.PI*2,0,Math.PI/2]}/><M c="#f8fafb"/></mesh>}
      {tail&&<mesh position={[-0.5,0.17,0]} rotation={[0,0,Math.PI/2]} scale={[1,0.8,1]} userData={{allowSink:true}}><sphereGeometry args={[0.17,20,12,0,Math.PI*2,0,Math.PI/2]}/><M c="#f8fafb"/></mesh>}
    </group>;})}
  </group>;
// 空飛ぶ車（丸いカプセル・ガラスの屋根・下の水色の光）。前は +x、宙に浮く印つき
export const FlyingCar:React.FC<{at?:number[],rotY?:number,color?:string,t?:number}>=({at=[0,2,0],rotY=0,color='#f2c14e',t=0})=>
  <group position={[at[0],at[1]+Math.sin(t*2)*0.04,at[2]]} rotation={[0,rotY,Math.sin(t*1.3)*0.03]} userData={{float:true,lintSkip:true}}>
    <mesh scale={[1.6,0.55,0.9]} userData={{lintSkip:true}}><sphereGeometry args={[0.2,20,14]}/><M c={color} r={0.3}/></mesh>
    <mesh position={[0.04,0.07,0]} scale={[1.0,0.6,0.75]} userData={{lintSkip:true}}><sphereGeometry args={[0.15,18,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#2f5f80" roughness={0.1} metalness={0.3}/></mesh>
    <mesh position={[0,-0.11,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[0.16,20]}/><meshBasicMaterial color="#8fe0ff" transparent opacity={0.8}/></mesh>
  </group>;
// 広場の光の輪（足もとの丸い台と、浮かぶ薄い輪）。宙に浮く印つき
export const HoloRing:React.FC<{at?:number[],r?:number,t?:number}>=({at=[0,0,0],r=1.2,t=0})=>
  <group position={at as any}>
    <mesh position={[0,0.04,0]} userData={{allowSink:true}}><cylinderGeometry args={[r,r+0.06,0.08,48]}/><M c="#e9eef2"/></mesh>
    <mesh position={[0,0.081,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[r*0.75,r*0.85,48]}/><meshBasicMaterial color="#6fd6ff"/></mesh>
    <group userData={{float:true,lintSkip:true}}>{[0,1].map(i=><mesh key={i} position={[0,0.9+i*0.5+Math.sin(t+i)*0.05,0]} rotation={[Math.PI/2+0.1*Math.sin(t*0.7+i),0,t*0.3*(i?-1:1)]} userData={{lintSkip:true}}><torusGeometry args={[r*(0.95-i*0.2),0.015,8,64]}/><meshBasicMaterial color="#8fe0ff" transparent opacity={0.7}/></mesh>)}</group>
  </group>;

// ---------------- 未来都市の追加（2026-12-11 KOH「未来都市いいね、作っておいて」） ----------------
//  TerraceRing  … 丸い段々のガラスの建物（階ごとに少し内へ下がる・白い床のふち・ふちに植え込み・屋上の木）。glow で夜に窓が灯る
//  SpiralTower  … らせんのタワー（細くなるガラスの円柱に白いらせんの帯と緑のらせん・頂上の輪とアンテナ）
//  GeoDome      … 骨組みのあるガラスのドーム（三角の骨組み・低い台・入口）
//  PodCar       … 自動運転の丸い小型車（運転席なし・ぐるりとガラス・前と後ろの光の帯）。前は +x
//  CargoDrone   … 荷物を吊るドローン（SciKit の Drone の下に箱）。宙に浮く印つき
//  GlowPath     … 地面に引く光の線（円弧）。広場の模様や道のふち
//  CurvePlanter … 弧を描く低い植え込み（白いふち・芝・低木と花）
const glassBase=(c:string)=>ctex('fgl3'+c,128,128,g=>{g.fillStyle=c;g.fillRect(0,0,128,128);const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'rgba(255,255,255,0.28)');gr.addColorStop(0.5,'rgba(255,255,255,0.02)');gr.addColorStop(1,'rgba(255,255,255,0.18)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  g.fillStyle='rgba(20,50,80,0.18)';g.fillRect(0,64,128,64);{const sk=g.createLinearGradient(0,0,0,64);sk.addColorStop(0,'rgba(235,248,255,0.42)');sk.addColorStop(1,'rgba(235,248,255,0)');g.fillStyle=sk;g.fillRect(0,0,128,64);const sk2=g.createLinearGradient(0,64,0,128);sk2.addColorStop(0,'rgba(235,248,255,0.42)');sk2.addColorStop(1,'rgba(235,248,255,0)');g.fillStyle=sk2;g.fillRect(0,64,128,64);}g.fillStyle='rgba(255,255,255,0.6)';for(let x=0;x<128;x+=16)g.fillRect(x,0,2,128);g.fillStyle='rgba(255,255,255,0.85)';g.fillRect(0,0,128,4);g.fillRect(0,64,128,4);});
const litMask=()=>ctex('flit2',128,128,g=>{g.fillStyle='#000';g.fillRect(0,0,128,128);let k=0;for(let y of [16,80])for(let x=4;x<128;x+=16){k++;const r=Math.sin(k*91.7+y)*43758.5;const q=r-Math.floor(r);if(q<0.45){g.fillStyle=q<0.15?'#9fe6ff':'#ffc878';g.fillRect(x,y,10,30);}}});
const repCache:{[k:string]:THREE.Texture}={};
const rep=(t:THREE.Texture,rx:number,ry:number,key:string)=>{const k=key+rx+'x'+ry;if(repCache[k])return repCache[k];const c=t.clone();c.wrapS=c.wrapT=THREE.RepeatWrapping;c.repeat.set(rx,ry);c.needsUpdate=true;repCache[k]=c;return c;};
const GlassMat:React.FC<{c:string,rx:number,ry:number,glow:number}>=({c,rx,ry,glow})=>{const R=Math.max(1,Math.round(rx)),Y=Math.max(1,Math.round(ry*2)/2);
  return <meshStandardMaterial map={rep(glassBase(c),R,Y,'g'+c)} roughness={0.18} metalness={0.15} emissive={glow>0?'#ffffff':'#000000'} emissiveMap={glow>0?rep(litMask(),R,Y,'l2'):null} emissiveIntensity={1.1*glow}/>;};
const Shrubs:React.FC<{r:number,y:number,n:number,size?:number,seed?:number}>=({r,y,n,size=0.08,seed=0})=><group>{Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2+rnd(i+seed)*0.2;const k=0.8+rnd(i*3+seed)*0.5;
  return <mesh key={i} position={[Math.cos(a)*r,y+size*k*0.6,Math.sin(a)*r]} scale={k} userData={{allowSink:true}}><icosahedronGeometry args={[size,1]}/><M c={['#5aa05a','#6db45f','#4f9650','#7cc06a'][(i+seed)%4]}/></mesh>;})}</group>;

// 丸い段々のガラスの建物。r は1階の半径、floors 階数、F 1階の高さ
export const TerraceRing:React.FC<{at?:number[],r?:number,floors?:number,F?:number,step?:number,glass?:string,glow?:number,seed?:number}>=({at=[0,0,0],r=2.0,floors=4,F=0.42,step=0.22,glass='#8fc6e2',glow=0,seed=0})=>
  <group position={at as any}>
    <Shade w={r*2.2} d={r*2.2} at={[0,0,0]} h={floors*F} o={0.3}/>
    {Array.from({length:floors},(_,i)=>{const ri=r-i*step;const y=i*F;
      return <group key={i}>
        <mesh position={[0,y+0.035,0]} userData={{allowSink:true}}><cylinderGeometry args={[ri+0.06,ri+0.06,0.07,56]}/><M c="#f4f6f8" r={0.5}/></mesh>
        <mesh position={[0,y+0.07+(F-0.07)/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[ri-0.18,ri-0.18,F-0.07,56,1,true]}/><GlassMat c={glass} rx={(ri*2*Math.PI)/0.45} ry={1} glow={glow}/></mesh>
        {i>0&&<Shrubs r={ri-0.04} y={y+0.07} n={Math.round(ri*9)} seed={seed+i*5}/>}
      </group>;})}
    <mesh position={[0,floors*F+0.035,0]} userData={{allowSink:true}}><cylinderGeometry args={[r-(floors-1)*step+0.06,r-(floors-1)*step+0.06,0.07,56]}/><M c="#f4f6f8" r={0.5}/></mesh>
    <mesh position={[0,floors*F+0.076,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r-(floors-1)*step-0.1,48]}/><M c="#7cbf6a" r={1}/></mesh>
    <Shrubs r={r-(floors-1)*step-0.12} y={floors*F+0.07} n={Math.round((r-(floors-1)*step)*9)} seed={seed+99}/>
    {[0,1,2].map(k=>{const a=k*2.1+seed;const q=(r-(floors-1)*step)*0.45;return <group key={k} position={[Math.cos(a)*q,floors*F+0.07,Math.sin(a)*q]}>
      <mesh position={[0,0.12,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.02,0.025,0.24,8]}/><M c="#7a5a3c"/></mesh>
      <mesh position={[0,0.3,0]} userData={{allowSink:true}}><icosahedronGeometry args={[0.16,1]}/><M c="#5aa05a"/></mesh></group>;})}
  </group>;

// らせんのタワー。h 高さ、r 下の半径
export const SpiralTower:React.FC<{at?:number[],h?:number,r?:number,glass?:string,glow?:number,turns?:number}>=({at=[0,0,0],h=8,r=0.9,glass='#7fb8e6',glow=0,turns=3.2})=>{
  const top=r*0.62;const rad=(y:number)=>r+(top-r)*(y/h);
  const [ribbon,green]=useMemo(()=>{const mk=(off:number,out:number)=>{const p:THREE.Vector3[]=[];for(let i=0;i<=200;i++){const u=i/200;const y=0.3+u*(h-0.6);const a=u*turns*Math.PI*2+off;const q=rad(y)+out;p.push(new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q));}return new THREE.CatmullRomCurve3(p);};
    return [new THREE.TubeGeometry(mk(0,0.05),300,0.045,8,false),mk(Math.PI,0.0)];},[h,r,turns]);
  return <group position={at as any}>
    <Shade w={r*2.4} d={r*2.4} at={[0,0,0]} h={h} o={0.3}/>
    <mesh position={[0,0.06,0]} userData={{allowSink:true}}><cylinderGeometry args={[r+0.15,r+0.2,0.12,48]}/><M c="#eef1f4" r={0.5}/></mesh>
    <mesh position={[0,h/2+0.06,0]} userData={{allowSink:true}}><cylinderGeometry args={[top,r,h,48,1,true]}/><GlassMat c={glass} rx={(r*2*Math.PI)/0.4} ry={h/0.85} glow={glow}/></mesh>
    <mesh geometry={ribbon} position={[0,0.06,0]} userData={{allowSink:true}}><M c="#f6f8fa" r={0.4}/></mesh>
    {Array.from({length:Math.round(turns*14)},(_,i)=>{const p=green.getPoint((i+0.5)/Math.round(turns*14));return <mesh key={i} position={[p.x,p.y+0.06,p.z]} userData={{allowSink:true}}><icosahedronGeometry args={[0.075+0.02*rnd(i),1]}/><M c={i%3?'#5aa05a':'#7cc06a'}/></mesh>;})}
    <mesh position={[0,h+0.1,0]} userData={{allowSink:true}}><cylinderGeometry args={[top+0.08,top+0.08,0.08,40]}/><M c="#f6f8fa" r={0.4}/></mesh>
    <mesh position={[0,h+0.3,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[top*0.7,0.03,8,40]}/><M c="#9fe6ff" e="#9fe6ff" ei={0.4+glow}/></mesh>
    <Strut a={[0,h+0.14,0]} b={[0,h+1.1,0]} r={0.025} color="#d9dde2"/>
    <mesh position={[0,h+1.12,0]}><sphereGeometry args={[0.045,10,8]}/><M c="#ff5a3c" e="#ff5a3c" ei={0.8}/></mesh>
  </group>;};

// 骨組みのあるガラスのドーム。r 半径
export const GeoDome:React.FC<{at?:number[],r?:number,glow?:number,rotY?:number}>=({at=[0,0,0],r=1.6,glow=0,rotY=0})=>{
  const inst=useMemo(()=>{const K=5,N=16;const P=(k:number,j:number)=>{if(k>=K)return new THREE.Vector3(0,r,0);const ph=k/K*Math.PI/2;const th=(j+(k%2)*0.5)/N*Math.PI*2;return new THREE.Vector3(Math.cos(ph)*Math.cos(th)*r,Math.sin(ph)*r,Math.cos(ph)*Math.sin(th)*r);};
    const E:[THREE.Vector3,THREE.Vector3][]=[];for(let k=0;k<K;k++)for(let j=0;j<N;j++){E.push([P(k,j),P(k,j+1)]);if(k<K-1){E.push([P(k,j),P(k+1,j)]);E.push([P(k,j),P(k+1,k%2?j+1:j-1)]);}else E.push([P(k,j),P(K,0)]);}
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);const out:THREE.Matrix4[]=[];
    E.forEach(([a,b])=>{const d=b.clone().sub(a);const L=d.length();q.setFromUnitVectors(up,d.normalize());m.compose(a.clone().add(b).multiplyScalar(0.5),q,new THREE.Vector3(1,L,1));out.push(m.clone());});return out;},[r]);
  const ref=React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(()=>{if(!ref.current)return;inst.forEach((m,i)=>ref.current!.setMatrixAt(i,m));ref.current.instanceMatrix.needsUpdate=true;},[inst]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={r*2.3} d={r*2.3} at={[0,0,0]} h={r} o={0.28}/>
    <mesh position={[0,0.07,0]} userData={{allowSink:true}}><cylinderGeometry args={[r+0.08,r+0.12,0.14,48]}/><M c="#eef1f4" r={0.5}/></mesh>
    <group position={[0,0.14,0]}>
      <mesh userData={{lintSkip:true}}><sphereGeometry args={[r*0.985,48,20,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#cfeaf6" transparent opacity={0.38} roughness={0.05} metalness={0.2} emissive="#ffd9a0" emissiveIntensity={0.35*glow} depthWrite={false} side={THREE.DoubleSide}/></mesh>
      <instancedMesh ref={ref} args={[undefined as any,undefined as any,inst.length]} userData={{lintSkip:true}}><cylinderGeometry args={[0.018,0.018,1,6]}/><M c="#f4f6f8" r={0.4}/></instancedMesh>
    </group>
    <RBox w={0.5} h={0.42} d={0.3} r={0.05} at={[0,0.14,r*0.93]} color="#f4f6f8" shadow={false} sink/>
    <mesh position={[0,0.32,r*0.93+0.156]}><planeGeometry args={[0.32,0.34]}/><M c={glow>0?'#ffd9a0':'#3d6f90'} r={0.2} e={glow>0?'#ffc870':undefined} ei={glow}/></mesh>
  </group>;};

// 自動運転の丸い小型車。前は +x。dist は走った距離
export const PodCar:React.FC<{at?:number[],rotY?:number,color?:string,dist?:number}>=({at=[0,0,0],rotY=0,color='#f4f6f8',dist=0})=>{const L=0.78,W=0.42,R=0.075;const spin=dist/R;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L*1.05} d={W*1.15} at={[0,0,0]} h={0.3} o={0.34}/>
    <RBox w={L} h={0.2} d={W} r={0.09} at={[0,R*0.8,0]} color={color} shadow={false}/>
    <mesh position={[0,R*0.8+0.2,0]} scale={[L*0.5/0.2,0.7,W*0.47/0.2]} userData={{allowSink:true}}><sphereGeometry args={[0.2,28,14,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#2c5676" roughness={0.08} metalness={0.3}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*(L/2+0.006),R*0.8+0.12,0]} rotation={[0,q*Math.PI/2,0]}><planeGeometry args={[W*0.7,0.035]}/><meshBasicMaterial color={q>0?'#bff4ff':'#ff6a5a'} toneMapped={false}/></mesh>)}
    {[-1,1].map(q=><mesh key={'s'+q} position={[0,R*0.8+0.06,q*(W/2+0.006)]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[L*0.7,0.025]}/><meshBasicMaterial color="#6fd6ff" toneMapped={false}/></mesh>)}
    {[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z],i)=><mesh key={'w'+i} position={[x*L*0.3,R,z*(W/2-0.03)]} rotation={[Math.PI/2,spin,0]} userData={{allowSink:true}}><cylinderGeometry args={[R,R,0.07,16]}/><M c="#2b2e34"/></mesh>)}
  </group>;};

// 荷物を吊るドローン。宙に浮く印つき
export const CargoDrone:React.FC<{at?:number[],rotY?:number,t?:number,box?:string}>=({at=[0,2,0],rotY=0,t=0,box='#e0a35a'})=>
  <group position={at as any} rotation={[0,rotY,0]} userData={{float:true,lintSkip:true}}>
    <DroneS at={[0,0,0]} s={1.5} t={t}/>
    <mesh position={[0,-0.17,0]} userData={{lintSkip:true}}><cylinderGeometry args={[0.004,0.004,0.18,4]}/><M c="#3a3f48"/></mesh>
    <RBox w={0.2} h={0.16} d={0.2} r={0.02} at={[0,-0.42,0]} color={box} shadow={false} sink/>
  </group>;

// 地面に引く光の線（円弧）。y は地面からの高さ（下の面と 5mm 以上離す）
export const GlowPath:React.FC<{at?:number[],r:number,a0?:number,len?:number,w?:number,y?:number,color?:string,on?:number}>=({at=[0,0,0],r,a0=0,len=Math.PI*2,w=0.05,y=0.012,color='#7fdcff',on=1})=>
  <mesh position={[at[0],at[1]+y,at[2]]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[r-w/2,r+w/2,96,1,a0,len]}/><meshBasicMaterial color={color} transparent opacity={0.55+0.45*on} toneMapped={false}/></mesh>;

// 弧を描く低い植え込み。r は弧の中心までの半径、a0 から len（ラジアン）
export const CurvePlanter:React.FC<{at?:number[],r?:number,a0?:number,len?:number,w?:number,h?:number,seed?:number}>=({at=[0,0,0],r=2.5,a0=0,len=1.2,w=0.4,h=0.16,seed=0})=>{
  const geo=useMemo(()=>{const s=new THREE.Shape();s.absarc(0,0,r+w/2,a0,a0+len,false);s.absarc(0,0,r-w/2,a0+len,a0,true);const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:40});g.rotateX(-Math.PI/2);return g;},[r,a0,len,w,h]);
  const n=Math.max(3,Math.round(len*r*3.2));
  return <group position={at as any}>
    <mesh geometry={geo} userData={{allowSink:true,lintSkip:true}}>{/* 弧の外箱が広場の内側まで覆い、立つ人と誤検出になるため lint から外す */}<meshStandardMaterial attach="material-0" color="#7cbf6a" roughness={1}/><meshStandardMaterial attach="material-1" color="#f4f6f8" roughness={0.5}/></mesh>
    {Array.from({length:n},(_,i)=>{const a=-(a0+(i+0.5)/n*len);const k=0.8+rnd(i+seed)*0.5;const fl=rnd(i*7+seed)<0.3;
      return <mesh key={i} position={[Math.cos(a)*r,h+0.05*k,Math.sin(a)*r]} scale={k} userData={{allowSink:true,float:true}}>{/* 植え込み(lint外)の上に載る花 */}<icosahedronGeometry args={[0.09,1]}/><M c={fl?['#f28fb0','#f6d04d','#e8584a'][i%3]:['#5aa05a','#6db45f','#4f9650'][i%3]}/></mesh>;})}
  </group>;};

// ---------------- 少し先の未来（2026-12-11 KOH「今の街もすこし未来っぽく」） ----------------
//  HoloSign     … 宙に浮く光の案内板（薄い水色の板・光るふち・中の線と丸）。字は画面に重ねる。宙に浮く印つき
//  ChargeStand  … 電気自動車の充電台（白い細い柱・画面・ケーブル・緑のランプ）
export const HoloSign:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,t?:number,color?:string,on?:number}>=({at=[0,1.6,0],rotY=0,w=0.9,h=0.5,t=0,color='#7fdcff',on=0.6})=>
  <group position={[at[0],at[1]+Math.sin(t*1.3+at[0])*0.02,at[2]]} rotation={[0,rotY,0]} userData={{float:true,lintSkip:true}}>
    <mesh userData={{lintSkip:true}}><planeGeometry args={[w,h]}/><meshBasicMaterial color={color} transparent opacity={0.16+0.14*on} side={THREE.DoubleSide} depthWrite={false} toneMapped={false}/></mesh>
    {[[0,h/2,w,0.018],[0,-h/2,w,0.018],[w/2,0,0.018,h],[-w/2,0,0.018,h]].map((q,i)=><mesh key={i} position={[q[0],q[1],0]} userData={{lintSkip:true}}><planeGeometry args={[q[2],q[3]]}/><meshBasicMaterial color={color} transparent opacity={0.7+0.3*on} side={THREE.DoubleSide} toneMapped={false}/></mesh>)}
    {[0.12,0,-0.12].map((y,i)=><mesh key={'l'+i} position={[w*0.1,y*h/0.5,0.002]} userData={{lintSkip:true}}><planeGeometry args={[w*(0.55-i*0.12),0.03]}/><meshBasicMaterial color="#e8fbff" transparent opacity={0.55+0.3*on} side={THREE.DoubleSide} toneMapped={false}/></mesh>)}
    <mesh position={[-w*0.32,0,0.002]} userData={{lintSkip:true}}><ringGeometry args={[h*0.16,h*0.22,32]}/><meshBasicMaterial color="#e8fbff" transparent opacity={0.6+0.3*on} side={THREE.DoubleSide} toneMapped={false}/></mesh>
  </group>;
export const ChargeStand:React.FC<{at?:number[],rotY?:number,on?:number}>=({at=[0,0,0],rotY=0,on=1})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.2} d={0.16} at={[0,0,0]} h={0.4} o={0.3}/>
    <RBox w={0.14} h={0.46} d={0.1} r={0.03} at={[0,0,0]} color="#f4f6f8" shadow={false}/>
    <mesh position={[0,0.34,0.056]}><planeGeometry args={[0.09,0.07]}/><M c="#2c5676" r={0.2} e="#6fd6ff" ei={0.3*on}/></mesh>
    <mesh position={[0,0.42,0.056]}><circleGeometry args={[0.012,12]}/><meshBasicMaterial color="#5fe08a" toneMapped={false}/></mesh>
    <mesh position={[0.075,0.2,0.0]} rotation={[0,0,0.2]} userData={{allowSink:true}}><torusGeometry args={[0.06,0.008,6,16,Math.PI*1.3]}/><M c="#2b2e34"/></mesh>
  </group>;

// ---------------- 少し未来の追加その2（Geminiの指摘：地面に立つ看板・ドローン発着台・歩道のロボ・遠景の人影） ----------------
//  DigiSign  … 地面に立つ薄いデジタル看板（細い脚・黒い枠・淡い画面）。字は画面に重ねる。前は +z
//  DronePad  … ドローンの小さな発着台（白い四角い台・丸にH・四隅の小さな灯り）
//  CrowdDot  … 遠景用の超簡易な人影（丸い頭と胴だけ）。顔なしだが、近くには置かない（z が遠い所だけ）
export const DigiSign:React.FC<{at?:number[],rotY?:number,color?:string,on?:number}>=({at=[0,0,0],rotY=0,color='#cfeaf0',on=0.5})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.3} d={0.14} at={[0,0,0]} h={0.9} o={0.28}/>
    <RBox w={0.46} h={0.66} d={0.045} r={0.012} at={[0,0.14,0]} color="#2b2f36" shadow={false} sink/>
    <mesh position={[0,0.47,0.0275]}><planeGeometry args={[0.4,0.6]}/><meshStandardMaterial color={color} roughness={0.3} emissive={color} emissiveIntensity={0.25+0.5*on}/></mesh>
    <mesh position={[0,0.62,0.0335]}><planeGeometry args={[0.3,0.035]}/><meshBasicMaterial color="#6b7a86" toneMapped={false}/></mesh>
    <mesh position={[0,0.5,0.0335]}><planeGeometry args={[0.3,0.035]}/><meshBasicMaterial color="#8a98a3" toneMapped={false}/></mesh>
    <mesh position={[-0.08,0.34,0.0335]}><circleGeometry args={[0.05,16]}/><meshBasicMaterial color="#6b7a86" toneMapped={false}/></mesh>
    <Strut a={[-0.12,0,-0.01]} b={[-0.12,0.15,-0.01]} r={0.012} color="#3a3f48"/><Strut a={[0.12,0,-0.01]} b={[0.12,0.15,-0.01]} r={0.012} color="#3a3f48"/>
  </group>;
export const DronePad:React.FC<{at?:number[],s?:number,on?:number}>=({at=[0,0,0],s=1,on=0.5})=>
  <group position={at as any} scale={s}>
    <RBox w={0.5} h={0.03} d={0.5} r={0.01} at={[0,0,0]} color="#e9edf0" shadow={false}/>
    <mesh position={[0,0.0305,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.15,0.18,32]}/><meshBasicMaterial color="#5b6b78"/></mesh>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><mesh key={i} position={[x*0.2,0.05,z*0.2]}><sphereGeometry args={[0.016,8,6]}/><M c="#ffb347" e="#ffb347" ei={0.4+on}/></mesh>)}
  </group>;
export const CrowdDot:React.FC<{at?:number[],c?:string,s?:number}>=({at=[0,0,0],c='#4a6fa5',s=1})=>
  <group position={at as any} scale={s}>
    <mesh position={[0,0.155,0]} userData={{allowSink:true}}><capsuleGeometry args={[0.065,0.18,4,8]}/><M c={c}/></mesh>
    <mesh position={[0,0.34,0]} userData={{allowSink:true}}><sphereGeometry args={[0.055,10,8]}/><M c="#d9b08c"/></mesh>
  </group>;

// 曲がった道（弧）：at は弧の中心、r は道の中心線の半径、a0 から len（ラジアン）。道の面・両わきの歩道・中央の破線。
// 角度は GlowPath と同じ（x=cosθ, z=-sinθ）。他の面とは 5mm 以上離してある
export const CurveRoad:React.FC<{at?:number[],r:number,a0:number,len:number,w?:number,walk?:number}>=({at=[0,0,0],r,a0,len,w=1.2,walk=0.4})=>{
  const n=Math.max(4,Math.round(len*r/0.5));
  return <group position={at as any}>
    <mesh position={[0,0.036,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[r-w/2,r+w/2,96,1,a0,len]}/><meshStandardMaterial color="#4b4f57" roughness={0.95}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[0,0.042,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[r+q*(w/2+walk)-(q>0?walk:0),r+q*(w/2+walk)+(q<0?walk:0),96,1,a0,len]}/><meshStandardMaterial color="#e6ebe8" roughness={0.7}/></mesh>)}
    {Array.from({length:n},(_,i)=>{if(i%2)return null;const t=a0+(i+0.5)/n*len;return <mesh key={i} position={[Math.cos(t)*r,0.048,-Math.sin(t)*r]} rotation={[-Math.PI/2,0,t]}><planeGeometry args={[0.04,0.2]}/><meshBasicMaterial color="#f4f1e8"/></mesh>;})}
  </group>;};
