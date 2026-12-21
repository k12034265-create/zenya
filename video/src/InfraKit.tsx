// 電気とデータセンターの部品キット（InfraKit）
// サーバーラック／サーバー室／ケーブル棚／冷やす機械（室外機・冷却塔・室内の冷やす箱・空気の流れ）／
// 電柱と電線／送電の鉄塔／発電所／机のパソコン／GPU
// 決まり（rules 11）:
//  ・1つの部品は1つの関数。at は「底の中心」、高さは底から書く
//  ・影は形を決めた影（Shade）。毎コマ計算する影は使わない
//  ・角は丸める（RBox）。表面の模様の板は面から3mm手前。同じ面に2枚重ねない
//  ・半透明は使わない（空気の流れも不透明の矢印）。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

// ---------- 色 ----------
export const INFRA={
  RACK:'#353b47',RACK2:'#2a2f39',RACKSIDE:'#3e4552',STEEL:'#9aa1aa',STEEL2:'#7d848e',ZINC:'#b9c0c8',
  UNIT:'#e3e6e9',UNIT2:'#cfd4d9',CONCRETE:'#d6d2ca',POLE:'#cbc7bf',PORCELAIN:'#f4f1ea',
  TRAY:'#a7aeb7',COLD:'#4f9be0',WARM:'#ef8a4a',CABLE:['#3c6fc4','#e0b53a','#5a5f69','#d9663a','#3f9a6a'],
  LED_G:'#3ee08a',LED_B:'#4aa3ff',LED_A:'#ffb43a',LED_R:'#ff4a3a',
  PCB:'#2f7a52',PCB2:'#255f41',FIN:'#c9ced4',FAN:'#30343c',
};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// ---------- 模様（キャンバス） ----------
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const rr=(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number)=>{g.beginPath();(g as any).roundRect(x,y,w,h,r);g.fill();};

// サーバーの前面：扉の枠＋1台ずつの機械（通気の穴とドライブ）
const rackFront=(units:number)=>canvasTex('rackFront'+units,240,800,g=>{
  g.fillStyle='#262b34';g.fillRect(0,0,240,800);
  g.fillStyle='#1d2129';rr(g,10,10,220,780,10);
  const top=30,uh=(740)/units;
  for(let i=0;i<units;i++){const y=top+i*uh;
    g.fillStyle=i%5===2?'#3a414d':'#323844';rr(g,22,y+3,196,uh-6,5);
    // 通気の穴（細い横長の穴を並べる）
    g.fillStyle='#1a1e25';for(let k=0;k<9;k++)for(let r=0;r<2;r++)rr(g,32+k*15,y+uh*0.28+r*uh*0.26,10,uh*0.14,2);
    // ドライブの差し込み口
    g.fillStyle='#4a5260';for(let k=0;k<2;k++)rr(g,172,y+uh*0.18+k*uh*0.36,34,uh*0.26,2);}
});
// サーバーの背面：網目の扉（丸い穴の並び）
const rackBack=()=>canvasTex('rackBack',240,800,g=>{
  g.fillStyle='#2b3039';g.fillRect(0,0,240,800);g.fillStyle='#22262e';rr(g,10,10,220,780,10);
  g.fillStyle='#14171c';for(let y=0;y<62;y++)for(let x=0;x<16;x++)if((x+y)%2===0){g.beginPath();g.arc(26+x*12.5,30+y*12,3.6,0,7);g.fill();}});
// 網目（室外機・冷却塔の横のルーバー）
const louver=(key:string,base:string,line:string,n:number)=>canvasTex('louv'+key,256,256,g=>{
  g.fillStyle=base;g.fillRect(0,0,256,256);
  for(let i=0;i<n;i++){const y=(i+0.5)*256/n;g.fillStyle=line;g.fillRect(8,y-256/n*0.22,240,256/n*0.36);g.fillStyle='rgba(255,255,255,0.35)';g.fillRect(8,y+256/n*0.14,240,2);}
  g.strokeStyle=line;g.lineWidth=8;g.strokeRect(4,4,248,248);});
// 上げ床のタイル（ところどころ穴あきの冷気タイル）
const floorTiles=(rep:number)=>canvasTex('floorT',256,256,g=>{
  g.fillStyle='#e9ecef';g.fillRect(0,0,256,256);
  g.fillStyle='#d5dadf';g.fillRect(0,0,256,4);g.fillRect(0,0,4,256);g.fillRect(128,0,3,256);g.fillRect(0,128,256,3);
  g.fillStyle='#b9c1ca';for(let x=0;x<10;x++)for(let y=0;y<10;y++)rr(g,140+x*11,12+y*11,6,6,2); // 右上のタイルだけ穴あき
},[rep,rep]);
// 基板
const pcbTex=()=>canvasTex('pcb',512,256,g=>{
  g.fillStyle=INFRA.PCB;g.fillRect(0,0,512,256);g.strokeStyle='#4fa477';g.lineWidth=2;
  for(let i=0;i<40;i++){const y=6+rnd(i)*244,x=rnd(i+9)*300;g.beginPath();g.moveTo(x,y);g.lineTo(x+40+rnd(i+3)*120,y);g.lineTo(x+60+rnd(i+3)*140,y+(rnd(i+5)-0.5)*40);g.stroke();}
  g.fillStyle='#d8b54a';for(let i=0;i<28;i++)g.fillRect(14+i*17,240,10,16);});
// 画面（パソコン）：明るい窓と線
const screenTex=(key:string,accent:string)=>canvasTex('scr'+key,320,200,g=>{
  g.fillStyle='#f4f6f8';g.fillRect(0,0,320,200);g.fillStyle='#dfe4ea';g.fillRect(0,0,320,22);
  g.fillStyle=accent;rr(g,16,38,120,70,6);g.fillStyle='#c7ced6';for(let i=0;i<6;i++)rr(g,152,40+i*16,140-i*12,7,3);
  g.fillStyle='#c7ced6';for(let i=0;i<4;i++)rr(g,16,126+i*16,280-i*30,7,3);});

// ---------- 小さな道具 ----------
const geo=new Map<string,THREE.BufferGeometry>();
const G=<T extends THREE.BufferGeometry>(k:string,f:()=>T):T=>{if(!geo.has(k))geo.set(k,f());return geo.get(k) as T;};
// 2点を結ぶ棒（円柱）
export const Strut:React.FC<{a:number[],b:number[],r?:number,color?:string,seg?:number}>=({a,b,r=0.012,color=INFRA.STEEL,seg=8})=>{
  const A=V(a[0],a[1],a[2]),B=V(b[0],b[1],b[2]);const d=A.distanceTo(B);if(d<1e-4)return null;
  const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} userData={{allowSink:true}}><cylinderGeometry args={[r,r,d,seg]}/><meshStandardMaterial color={color} roughness={0.6} metalness={0.2}/></mesh>;};
// 曲がり角を丸めた管（点を直線でつなぎ、角は半径 bend で丸める）
const bentPath=(pts:number[][],bend:number)=>{const P=pts.map(p=>V(p[0],p[1],p[2]));const path=new THREE.CurvePath<THREE.Vector3>();let cur=P[0].clone();
  for(let i=1;i<P.length;i++){const isLast=i===P.length-1;
    if(isLast){path.add(new THREE.LineCurve3(cur,P[i]));break;}
    const inD=P[i].clone().sub(P[i-1]).normalize(),outD=P[i+1].clone().sub(P[i]).normalize();
    const rIn=Math.min(bend,P[i].distanceTo(P[i-1])*0.45),rOut=Math.min(bend,P[i+1].distanceTo(P[i])*0.45);
    const p1=P[i].clone().addScaledVector(inD,-rIn),p2=P[i].clone().addScaledVector(outD,rOut);
    if(cur.distanceTo(p1)>1e-4)path.add(new THREE.LineCurve3(cur,p1));path.add(new THREE.QuadraticBezierCurve3(p1,P[i].clone(),p2));cur=p2;}
  return path;};
export const Pipe:React.FC<{pts:number[][],r?:number,color?:string,bend?:number,flange?:boolean}>=({pts,r=0.05,color=INFRA.COLD,bend=0.18,flange=false})=>{
  const g=useMemo(()=>new THREE.TubeGeometry(bentPath(pts,bend) as any,Math.max(24,pts.length*24),r,14,false),[JSON.stringify(pts),r,bend]);
  return <group>
    <mesh geometry={g}><meshStandardMaterial color={color} roughness={0.55}/></mesh>
    {/* 端の継ぎ手（つば）：管より少し太い短い円柱 */}
    {flange&&[0,pts.length-1].map(i=>{const p=pts[i],q=pts[i===0?1:i-1];const d=V(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();const qt=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d);
      return <mesh key={i} position={[p[0]+d.x*0.03,p[1]+d.y*0.03,p[2]+d.z*0.03]} quaternion={qt}><cylinderGeometry args={[r*1.35,r*1.35,0.04,16]}/><meshStandardMaterial color={INFRA.STEEL} roughness={0.5}/></mesh>;})}
  </group>;};
// たるんだ電線（懸垂線に近い放物線）
const sagPts=(a:number[],b:number[],sag:number,n=24)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return V(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t);});
export const Wire:React.FC<{a:number[],b:number[],sag?:number,r?:number,color?:string}>=({a,b,sag=0.2,r=0.01,color='#2d3036'})=>{
  const g=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sagPts(a,b,sag)),40,r,6,false),[a.join(),b.join(),sag,r]);
  return <mesh geometry={g} userData={{allowSink:true}}><meshStandardMaterial color={color} roughness={0.5}/></mesh>;};
// 電線の地面の影：細い帯（ぼかし）。光の向きに合わせて少し左奥へずらす
const lineShade=()=>canvasTex('lineShade',64,16,g=>{const r=g.createLinearGradient(0,0,0,16);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(0.5,'rgba(0,0,0,1)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,16);});
export const WireShade:React.FC<{a:number[],b:number[],y?:number,w?:number,o?:number}>=({a,b,y=0,w=0.05,o=0.18})=>{
  const ax=a[0]-a[1]*0.08,az=a[2]-a[1]*0.06,bx=b[0]-b[1]*0.08,bz=b[2]-b[1]*0.06;const len=Math.hypot(bx-ax,bz-az);const ang=Math.atan2(bz-az,bx-ax);
  return <mesh position={[(ax+bx)/2,y+0.002,(az+bz)/2]} rotation={[-Math.PI/2,0,-ang]} userData={{lintSkip:true}} renderOrder={1}><planeGeometry args={[len,w]}/><meshBasicMaterial map={lineShade()} transparent opacity={o} depthWrite={false}/></mesh>;};
// 小さなランプ（光らせすぎない。toneMapped=false で色だけはっきり）
const Led:React.FC<{p:number[],c:string,on:boolean,w?:number,h?:number}>=({p,c,on,w=0.022,h=0.012})=>
  <mesh position={p as any}><planeGeometry args={[w,h]}/><meshBasicMaterial color={on?c:'#1b1f26'} toneMapped={false}/></mesh>;

// =====================================================================
// 1) サーバーラック
// =====================================================================
export const RACK={W:0.6,H:2.0,D:1.0,PLINTH:0.06,UNITS:14};
// t：時間（ランプの点滅）。alert 0〜1：赤いランプが増える。front=+z 向き
export const ServerRack:React.FC<{at?:number[],rotY?:number,t?:number,seed?:number,alert?:number,shadow?:boolean}>=({at=[0,0,0],rotY=0,t=0,seed=0,alert=0,shadow=true})=>{
  const {W,H,D,PLINTH,UNITS}=RACK;const bodyH=H-PLINTH;const fz=D/2;
  const leds=useMemo(()=>{const a:{x:number,y:number,ph:number,rate:number,kind:number}[]=[];const uh=bodyH*0.925/UNITS;const top=PLINTH+bodyH*0.9625;
    for(let i=0;i<UNITS;i++){const y=top-(i+0.5)*uh;for(let k=0;k<3;k++)a.push({x:-W*0.36+k*0.035,y:y+uh*0.18,ph:rnd(seed*97+i*7+k)*6.28,rate:1.5+rnd(seed*31+i*3+k)*5,kind:rnd(seed*13+i*5+k)});}
    return a;},[seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    {shadow&&<Shade w={W*1.06} d={D*1.04} at={[0,0,0]} h={H*0.5} o={0.3}/>}
    {/* 台（少し内側に引っ込めた黒い台座） */}
    <RBox w={W-0.04} h={PLINTH} d={D-0.04} r={0.01} at={[0,0,0]} color={INFRA.RACK2} shadow={false}/>
    {/* 本体 */}
    <RBox w={W} h={bodyH} d={D} r={0.025} at={[0,PLINTH,0]} color={INFRA.RACKSIDE} shadow={false}/>
    {/* 前面の模様：本体の前面から3mm手前 */}
    <mesh position={[0,PLINTH+bodyH/2,fz+0.003]}><planeGeometry args={[W-0.03,bodyH-0.03]}/><meshStandardMaterial map={rackFront(UNITS)} roughness={0.7}/></mesh>
    {/* 背面の網目：本体の背面から3mm */}
    <mesh position={[0,PLINTH+bodyH/2,-fz-0.003]} rotation={[0,Math.PI,0]}><planeGeometry args={[W-0.03,bodyH-0.03]}/><meshStandardMaterial map={rackBack()} roughness={0.8}/></mesh>
    {/* 取っ手：前面から出た縦の棒（支えの小さな箱で前面につなぐ） */}
    {[0.42,0.62].map(y=><mesh key={y} position={[W*0.42,PLINTH+bodyH*y,fz+0.013]}><boxGeometry args={[0.02,0.02,0.016]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
    <mesh position={[W*0.42,PLINTH+bodyH*0.52,fz+0.028]}><boxGeometry args={[0.022,bodyH*0.24,0.014]}/><meshStandardMaterial color={INFRA.ZINC} roughness={0.4} metalness={0.3}/></mesh>
    {/* ランプ：前面の模様から3mm手前 */}
    {leds.map((l,i)=>{const red=l.kind>1-alert*0.6;const on=Math.sin(t*l.rate+l.ph)>(red?-0.2:0.1);
      const c=red?INFRA.LED_R:l.kind<0.55?INFRA.LED_G:l.kind<0.85?INFRA.LED_B:INFRA.LED_A;
      return <Led key={i} p={[l.x,l.y,fz+0.008]} c={c} on={on}/>;})}
    {/* 上の電線の入口（黒いブラシの口）：上面から3mm上 */}
    <mesh position={[0,H+0.003,-D*0.25]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[W*0.5,0.12]}/><meshStandardMaterial color="#15181d"/></mesh>
  </group>;};

// ラックの列：横に並べる（すき間1cm）。両端に少し明るい側板
export const RackRow:React.FC<{n:number,at?:number[],rotY?:number,t?:number,seed?:number,alert?:number}>=({n,at=[0,0,0],rotY=0,t=0,seed=0,alert=0})=>{
  const step=RACK.W+0.01;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={n*step+0.1} d={RACK.D*1.1} at={[0,0,0]} h={1.0} o={0.3}/>
    {Array.from({length:n},(_,i)=><ServerRack key={i} at={[(i-(n-1)/2)*step,0,0]} t={t} seed={seed*50+i} alert={alert} shadow={false}/>)}
  </group>;};
export const rackRowLen=(n:number)=>n*(RACK.W+0.01);

// =====================================================================
// 2) ケーブル棚（はしご形）と、ラックに降りる電線
// =====================================================================
// 棚は local x 方向に len。y は棚の底の高さ。posts=柱の下端の高さ（ラックの上面など）。hang=天井の高さ（吊り棒）
export const CableTray:React.FC<{len:number,y:number,at?:number[],rotY?:number,w?:number,posts?:number,hang?:number,cables?:number,drops?:number[],dropY?:number,dropZ?:number}>=({len,y,at=[0,0,0],rotY=0,w=0.4,posts,hang,cables=5,drops=[],dropY,dropZ=-0.25})=>{
  const RAIL_H=0.07,RAIL_T=0.014,RUNG=0.012;const n=Math.max(2,Math.round(len/0.3));
  const cab=useMemo(()=>Array.from({length:cables},(_,i)=>({z:(i-(cables-1)/2)*(w-0.06)/Math.max(1,cables-1)*0.9,r:0.022+rnd(i*3)*0.01,c:INFRA.CABLE[i%INFRA.CABLE.length]})),[cables,w]);
  const NS=Math.max(2,Math.round(len/1.2)+1);const sup:number[]=Array.from({length:NS},(_,i)=>-len/2+0.15+i*(len-0.3)/(NS-1));
  return <group position={at as any} rotation={[0,rotY,0]}>
    {/* 両側の手すり */}
    {[-1,1].map(s=><RBox key={s} w={len} h={RAIL_H} d={RAIL_T} r={0.004} at={[0,y,s*(w/2)]} color={INFRA.TRAY} shadow={false}/>)}
    {/* 横の段 */}
    {Array.from({length:n},(_,i)=><mesh key={i} position={[-len/2+(i+0.5)*len/n,y+RUNG/2,0]}><boxGeometry args={[0.03,RUNG,w-RAIL_T]}/><meshStandardMaterial color={INFRA.STEEL}/></mesh>)}
    {/* 電線：段の上に寝かせる（段の上面に触れる） */}
    {cab.map((c,i)=><mesh key={i} position={[0,y+RUNG+c.r,c.z]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[c.r,c.r,len-0.04,12]}/><meshStandardMaterial color={c.c} roughness={0.6}/></mesh>)}
    {/* 支え：下から柱、または天井から吊り棒 */}
    {posts!==undefined&&sup.map((x,i)=>[-1,1].map(s=><Strut key={i+'_'+s} a={[x,posts,s*(w/2)]} b={[x,y,s*(w/2)]} r={0.015} color={INFRA.STEEL2}/>))}
    {hang!==undefined&&sup.map((x,i)=><group key={'h'+i}>
      {[-1,1].map(s=><Strut key={s} a={[x,y,s*(w/2+0.02)]} b={[x,hang,s*(w/2+0.02)]} r={0.008} color={INFRA.STEEL2}/>)}
      <mesh position={[x,y-0.012,0]}><boxGeometry args={[0.04,0.024,w+0.08]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh></group>)}
    {/* ラックへ降りる電線（棚の端から曲がって下へ） */}
    {dropY!==undefined&&drops.map((x,i)=>{const c=cab[i%cab.length];const pts=[[x,y+RUNG+c.r,c.z],[x,y-0.05,c.z*0.5+dropZ*0.2],[x,(y+dropY)/2,dropZ],[x,dropY,dropZ]];
      return <Pipe key={'d'+i} pts={pts} r={c.r*0.9} color={c.c} bend={0.12}/>;})}
  </group>;};

// =====================================================================
// 3) サーバー室（上げ床＋ラックの列＋ケーブル棚＋冷やす箱）
// =====================================================================
export const ServerHall:React.FC<{rows?:number,racks?:number,t?:number,alert?:number,air?:number,at?:number[],ceiling?:number,crac?:boolean}>=({rows=2,racks=8,t=0,alert=0,air=1,at=[0,0,0],ceiling,crac=true})=>{
  const aisle=1.2;const len=rackRowLen(racks);const zs=Array.from({length:rows},(_,i)=>(i-(rows-1)/2)*(RACK.D+aisle));
  return <group position={at as any}>
    {/* 上げ床：床から3mm上の模様の板（大きい面） */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><planeGeometry args={[24,24]}/><meshStandardMaterial map={floorTiles(40)} roughness={0.85}/></mesh>
    {zs.map((z,i)=><group key={i}>
      {/* 向かい合わせ：冷たい通路をはさんで前面を向ける */}
      <RackRow n={racks} at={[0,0.003,z]} rotY={i%2===0?0:Math.PI} t={t} seed={i} alert={alert}/>
      <CableTray len={len} y={RACK.H+0.42} at={[0,0.003,z]} w={0.42} posts={RACK.H+0.003} drops={Array.from({length:racks},(_,k)=>(k-(racks-1)/2)*(RACK.W+0.01))} dropY={RACK.H+0.006} dropZ={i%2===0?-0.25:0.25}/>
    </group>)}
    {/* 列の端に室内の冷やす箱 */}
    {crac&&zs.map((z,i)=><CRAC key={'c'+i} at={[len/2+0.85,0.003,z]} rotY={-Math.PI/2} t={t}/>)}
    {/* 冷たい空気：床の穴あきタイルから上へ、ラックの前面へ */}
    {air>0&&rows>=2&&[-0.3,0.3].flatMap(f=>[-1,1].map(side=>{const mid=(zs[0]+zs[1])/2;const x=f*len;return <AirFlow key={f+'_'+side} pts={[[x,0.12,mid],[x,0.7,mid+side*0.05],[x,1.1,mid+side*0.42]]} t={t+f+side*0.5} color={INFRA.COLD} n={3} s={0.8*air} speed={0.3}/>;}))}
    {ceiling!==undefined&&<mesh rotation={[Math.PI/2,0,0]} position={[0,ceiling,0]}><planeGeometry args={[24,24]}/><meshStandardMaterial color="#eef0f2" side={THREE.DoubleSide}/></mesh>}
  </group>;};

// =====================================================================
// 4) サーバーを冷やす機械
// =====================================================================
// 4-1 ファン：枠（筒）＋羽根（回る）＋上の網。at は筒の底の中心。spin は回転の角度（t×速さ）
export const Fan:React.FC<{r?:number,at?:number[],spin?:number,h?:number,color?:string}>=({r=0.32,at=[0,0,0],spin=0,h=0.12,color=INFRA.UNIT2})=>{
  const shroud=G('shroud'+r+h,()=>new THREE.CylinderGeometry(r,r,h,40,1,true));
  const blade=G('blade'+r,()=>{const s=new THREE.Shape();s.moveTo(0,-0.03*r/0.32);s.quadraticCurveTo(r*0.55,-r*0.22,r*0.9,-r*0.12);s.quadraticCurveTo(r*0.95,r*0.08,r*0.8,r*0.16);s.quadraticCurveTo(r*0.4,r*0.12,0,0.03*r/0.32);return new THREE.ExtrudeGeometry(s,{depth:0.008,bevelEnabled:false});});
  return <group position={at as any}>
    <mesh geometry={shroud} position={[0,h/2,0]}><meshStandardMaterial color={color} roughness={0.6} side={THREE.DoubleSide}/></mesh>
    {/* 筒の口の丸い縁 */}
    <mesh position={[0,h,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r,0.014,10,48]}/><meshStandardMaterial color={color} roughness={0.5}/></mesh>
    {/* 底の黒い板（中が暗く見える）：筒の底に接する */}
    <mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[r*0.99,40]}/><meshStandardMaterial color="#1c1f25"/></mesh>
    {/* モーターと羽根 */}
    <mesh position={[0,h*0.3,0]}><cylinderGeometry args={[r*0.16,r*0.18,h*0.6-0.004,20]}/><meshStandardMaterial color={INFRA.FAN}/></mesh>
    <group position={[0,h*0.6,0]} rotation={[0,spin,0]}>
      <mesh><cylinderGeometry args={[r*0.13,r*0.13,0.03,20]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>
      {Array.from({length:5},(_,k)=><group key={k} rotation={[0,k*Math.PI*2/5,0]}><mesh geometry={blade} rotation={[-Math.PI/2+0.32,0,0]} userData={{allowSink:true}}><meshStandardMaterial color={INFRA.FAN} roughness={0.5} side={THREE.DoubleSide}/></mesh></group>)}
    </group>
    {/* 上の網：丸い輪3本と十字の棒（筒の縁にのる） */}
    {[0.33,0.62,0.9].map(k=><mesh key={k} position={[0,h+0.004,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r*k,0.006,6,40]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
    {[0,Math.PI/2].map(a=><mesh key={a} position={[0,h+0.004,0]} rotation={[0,a,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,r*2,6]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
  </group>;};

// 4-2 室外機（チラー）：横にルーバー、上にファン。fans 個。コンクリートの台にのる
export const OutdoorUnit:React.FC<{at?:number[],rotY?:number,fans?:number,t?:number,speed?:number,pipes?:boolean}>=({at=[0,0,0],rotY=0,fans=2,t=0,speed=6,pipes=true})=>{
  const FR=0.34,step=0.86;const W=fans*step+0.2,D=1.0,H=1.05,PAD=0.1,FOOT=0.06;const base=PAD+FOOT;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W+0.5} d={D+0.5} at={[0,0,0]} h={0.6} o={0.3}/>
    <RBox w={W+0.36} h={PAD} d={D+0.36} r={0.02} at={[0,0,0]} color={INFRA.CONCRETE} shadow={false}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.12} h={FOOT} d={0.12} r={0.01} at={[x*(W/2-0.12),PAD,z*(D/2-0.12)]} color={INFRA.RACK2} shadow={false}/>)}
    <RBox w={W} h={H} d={D} r={0.04} at={[0,base,0]} color={INFRA.UNIT} shadow={false}/>
    {/* 前と横のルーバー（面から3mm手前） */}
    <mesh position={[0,base+H*0.5,D/2+0.003]}><planeGeometry args={[W-0.16,H-0.22]}/><meshStandardMaterial map={louver('u',INFRA.UNIT2,'#aab2ba',14)} roughness={0.8}/></mesh>
    {[-1,1].map(s=><mesh key={s} position={[s*(W/2+0.003),base+H*0.5,0]} rotation={[0,s*Math.PI/2,0]}><planeGeometry args={[D-0.16,H-0.22]}/><meshStandardMaterial map={louver('u',INFRA.UNIT2,'#aab2ba',14)} roughness={0.8}/></mesh>)}
    {/* 上のファン */}
    {Array.from({length:fans},(_,i)=><Fan key={i} r={FR} at={[(i-(fans-1)/2)*step,base+H,0]} spin={t*speed+i*0.7}/>)}
    {/* 冷たい水の管（青）と戻りの管（赤）：横から出て地面へ */}
    {pipes&&<>
      <Pipe pts={[[-W/2-0.004,base+0.35,-0.22],[-W/2-0.32,base+0.35,-0.22],[-W/2-0.32,0,-0.22]]} r={0.06} color={INFRA.COLD} flange/>
      <Pipe pts={[[-W/2-0.004,base+0.7,0.2],[-W/2-0.5,base+0.7,0.2],[-W/2-0.5,0,0.2]]} r={0.06} color={INFRA.WARM} flange/>
    </>}
  </group>;};

// 4-3 冷却塔（屋上の四角いタイプ）：横に深いルーバー、上に大きなファンの筒。湯気は不透明の白い玉
export const CoolingTower:React.FC<{at?:number[],rotY?:number,t?:number,speed?:number,steam?:number,ladder?:boolean}>=({at=[0,0,0],rotY=0,t=0,speed=4,steam=0,ladder=true})=>{ // ladder=false：縮めて並べる時（はしごの金具が壁と同じ面になる）
  const W=2.0,H=1.7,BASIN=0.28,STACK_R=0.72,STACK_H=0.5;
  const puffs=Array.from({length:6},(_,i)=>{const ph=((t*0.35+i/6)%1);return {y:H+BASIN+STACK_H+0.1+ph*1.3,s:(0.12+ph*0.26)*(1-Math.max(0,ph-0.7)/0.3),x:Math.sin(i*2.1+ph*2)*0.18,z:Math.cos(i*1.7)*0.15};});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W+0.5} d={W+0.5} at={[0,0,0]} h={1.0} o={0.3}/>
    {/* 下の水受け */}
    <RBox w={W+0.14} h={BASIN} d={W+0.14} r={0.03} at={[0,0,0]} color={INFRA.UNIT2} shadow={false}/>
    <RBox w={W} h={H} d={W} r={0.05} at={[0,BASIN,0]} color={INFRA.UNIT} shadow={false}/>
    {[0,1,2,3].map(k=>{const a=k*Math.PI/2;return <mesh key={k} position={[Math.sin(a)*(W/2+0.003),BASIN+H*0.42,Math.cos(a)*(W/2+0.003)]} rotation={[0,a,0]}><planeGeometry args={[W-0.18,H*0.62]}/><meshStandardMaterial map={louver('ct','#c3cad1','#8e979f',10)} roughness={0.85}/></mesh>;})}
    {/* 上の筒とファン */}
    <Fan r={STACK_R} h={STACK_H} at={[0,BASIN+H,0]} spin={t*speed}/>
    {/* はしごと手すり：横の面につく */}
    {ladder&&[-0.18,0.18].map(x=><mesh key={x} position={[W/2-0.35+x,BASIN+H/2+0.1,W/2+0.06]}><boxGeometry args={[0.03,H+0.2,0.03]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
    {ladder&&Array.from({length:7},(_,i)=><mesh key={'r'+i} position={[W/2-0.35,BASIN+0.25+i*0.24,W/2+0.06]}><boxGeometry args={[0.36,0.02,0.02]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
    {ladder&&[-1,1].map(s=><mesh key={'b'+s} position={[W/2-0.35+s*0.18,BASIN+H/2+0.1,W/2+0.03]}><boxGeometry args={[0.03,0.03,0.06]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
    {/* 管 */}
    <Pipe pts={[[-W/2-0.07,0.14,-0.4],[-W/2-0.5,0.14,-0.4],[-W/2-0.5,0.14,-1.4]]} r={0.08} color={INFRA.COLD} flange/>
    <Pipe pts={[[-W/2-0.004,BASIN+H-0.25,0.4],[-W/2-0.8,BASIN+H-0.25,0.4],[-W/2-0.8,0,0.4]]} r={0.08} color={INFRA.WARM} flange/>
    {/* 湯気：上に上がりながら大きくなって消える（不透明の白い玉、宙に浮く印つき） */}
    {steam>0&&<group userData={{float:1}}>{puffs.map((p,i)=>p.s>0.02&&<mesh key={i} position={[p.x,p.y,p.z]} scale={p.s*steam} userData={{lintSkip:true}}><sphereGeometry args={[1,18,14]}/><meshStandardMaterial color="#ffffff" roughness={1}/></mesh>)}</group>}
  </group>;};

// 4-4 室内の冷やす箱（CRAC）：白っぽい背の高い箱、上が吸い込みのルーバー、下が吹き出し。前に小さな画面（文字なし）
export const CRAC:React.FC<{at?:number[],rotY?:number,t?:number}>=({at=[0,0,0],rotY=0,t=0})=>{
  const W=1.3,H=2.0,D=0.9;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.06} d={D*1.06} at={[0,0,0]} h={1.0} o={0.3}/>
    <RBox w={W-0.04} h={0.06} d={D-0.04} r={0.01} at={[0,0,0]} color={INFRA.RACK2} shadow={false}/>
    <RBox w={W} h={H-0.06} d={D} r={0.03} at={[0,0.06,0]} color={INFRA.UNIT} shadow={false}/>
    <mesh position={[0,1.45,D/2+0.003]}><planeGeometry args={[W-0.14,0.8]}/><meshStandardMaterial map={louver('crac','#d3d8dd','#a3abb3',12)} roughness={0.8}/></mesh>
    <mesh position={[0,0.42,D/2+0.003]}><planeGeometry args={[W-0.14,0.6]}/><meshStandardMaterial map={louver('crac2','#cfd5da','#9aa3ab',8)} roughness={0.8}/></mesh>
    {/* 小さな画面（青く光る四角だけ） */}
    <mesh position={[W*0.28,0.98,D/2+0.003]}><planeGeometry args={[0.22,0.12]}/><meshBasicMaterial color={'#3d86d6'} toneMapped={false}/></mesh>
    <Led p={[W*0.12,0.98,D/2+0.003]} c={INFRA.LED_G} on={Math.sin(t*2)>-0.6} w={0.03} h={0.03}/>
  </group>;};

// 4-5 空気の流れ：線に沿って進む不透明の矢印（冷たい＝青、温かい＝オレンジ）。宙に浮く印つき
export const AirFlow:React.FC<{pts:number[][],t?:number,color?:string,n?:number,s?:number,speed?:number}>=({pts,t=0,color=INFRA.COLD,n=6,s=1,speed=0.25})=>{
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),[JSON.stringify(pts)]);
  const chev=G('chev',()=>{const sh=new THREE.Shape();sh.moveTo(-0.09,0.1);sh.lineTo(0.03,0);sh.lineTo(-0.09,-0.1);sh.lineTo(-0.04,-0.1);sh.lineTo(0.08,0);sh.lineTo(-0.04,0.1);sh.closePath();return new THREE.ExtrudeGeometry(sh,{depth:0.02,bevelEnabled:false});});
  if(s<=0.01)return null;
  return <group userData={{float:1}}>{Array.from({length:n},(_,i)=>{const u=(((t*speed+i/n)%1)+1)%1;const p=curve.getPointAt(u);const tg=curve.getTangentAt(u);
    const k=Math.sin(u*Math.PI); // 端で小さく（消えるのは大きさで。半透明にしない）
    const q=new THREE.Quaternion().setFromUnitVectors(V(1,0,0),tg);
    return <mesh key={i} geometry={chev} position={p} quaternion={q} scale={s*k*1.4} userData={{lintSkip:true}}><meshStandardMaterial color={color} roughness={0.6}/></mesh>;})}</group>;};

// =====================================================================
// 5) 電柱と電線
// =====================================================================
export const POLE={H:3.2,ARM:0.28,ARM_W:1.1};
// 電線をつなぐ点（がいしの上）を返す
export const poleTops=(at:number[],rotY=0,h=POLE.H)=>[-0.45,0,0.45].map(x=>{const y=h-POLE.ARM+0.06+0.11;const c=Math.cos(rotY),s=Math.sin(rotY);return [at[0]+x*c,at[1]+y,at[2]-x*s];});
export const UtilityPole:React.FC<{at?:number[],rotY?:number,h?:number,transformer?:boolean}>=({at=[0,0,0],rotY=0,h=POLE.H,transformer=true})=>{
  const armY=h-POLE.ARM;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.6} round o={0.35}/>
    {/* 柱（上が細い）：上端に丸い帽子 */}
    <mesh position={[0,h/2,0]}><cylinderGeometry args={[0.05,0.075,h,20]}/><meshStandardMaterial color={INFRA.POLE} roughness={0.9}/></mesh>
    <mesh position={[0,h,0]}><sphereGeometry args={[0.05,16,10,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={INFRA.POLE} roughness={0.9}/></mesh>
    {/* 腕木（柱を貫く）と斜めの支え */}
    <RBox w={POLE.ARM_W} h={0.06} d={0.08} r={0.012} at={[0,armY,0]} color={INFRA.STEEL2} shadow={false}/>
    {[-1,1].map(s=><Strut key={s} a={[0,armY-0.28,-0.05]} b={[s*0.32,armY,-0.05]} r={0.012} color={INFRA.STEEL2}/>)}
    {/* がいし：白い瀬戸物の段（腕木の上面にのる） */}
    {[-0.45,0,0.45].map(x=><group key={x} position={[x,armY+0.06,0]}>
      <mesh position={[0,0.015,0]}><cylinderGeometry args={[0.012,0.012,0.03,10]}/><meshStandardMaterial color={INFRA.STEEL}/></mesh>
      {[0,1].map(k=><mesh key={k} position={[0,0.04+k*0.035,0]}><cylinderGeometry args={[0.022,0.045,0.03,20]}/><meshStandardMaterial color={INFRA.PORCELAIN} roughness={0.25}/></mesh>)}
      <mesh position={[0,0.1,0]}><cylinderGeometry args={[0.018,0.022,0.02,14]}/><meshStandardMaterial color={INFRA.PORCELAIN} roughness={0.25}/></mesh>
    </group>)}
    {/* 変圧器：柱の横に金具でつく灰色の缶。上の端子から細い線が腕木の電線へ */}
    {transformer&&<group position={[0,h-1.25,0.2]}>
      {[0.08,0.32].map(y=><mesh key={y} position={[0,y,-0.1]} userData={{allowSink:true}}><boxGeometry args={[0.08,0.04,0.12]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
      <mesh position={[0,0.2,0.02]}><cylinderGeometry args={[0.14,0.14,0.4,24]}/><meshStandardMaterial color="#9aa49c" roughness={0.6}/></mesh>
      <mesh position={[0,0.41,0.02]}><cylinderGeometry args={[0.15,0.15,0.03,24]}/><meshStandardMaterial color="#8a948c"/></mesh>
      {[-0.06,0.06].map(x=><mesh key={x} position={[x,0.46,0.02]}><cylinderGeometry args={[0.014,0.02,0.07,10]}/><meshStandardMaterial color={INFRA.PORCELAIN} roughness={0.3}/></mesh>)}
    </group>}
    {transformer&&[-0.06,0.06].map((x,i)=><Wire key={x} a={[x,h-1.25+0.495,0.22]} b={[i?0.45:-0.45,armY+0.06+0.11,0]} sag={0.03} r={0.006}/>)}
    {/* 足場のボルト（左右交互） */}
    {Array.from({length:6},(_,i)=>{const y=1.0+i*0.28;const s=i%2?1:-1;const rr=0.075-(0.025*y/h);return <mesh key={'s'+i} position={[s*(rr+0.05),y,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.12,6]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>;})}
  </group>;};
// 電柱の列＋3本の電線（たるみ）＋地面の電線の影
export const PowerLine:React.FC<{n?:number,gap?:number,at?:number[],rotY?:number,h?:number,sag?:number}>=({n=3,gap=3.2,at=[0,0,0],rotY=0,h=POLE.H,sag=0.22})=>{
  const c=Math.cos(rotY),s=Math.sin(rotY);const P=Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)*gap;return [at[0]+x*c,at[1],at[2]-x*s];});
  const tops=P.map(p=>poleTops(p,rotY+Math.PI/2,h));
  return <group>
    {P.map((p,i)=><UtilityPole key={i} at={p} rotY={rotY+Math.PI/2} h={h} transformer={i===1}/>)}
    {tops.slice(1).map((tb,i)=>tb.map((b,k)=>{const a=tops[i][k];return <group key={i+'_'+k}><Wire a={a} b={b} sag={sag}/><WireShade a={a} b={b} y={at[1]}/></group>;}))}
  </group>;};

// =====================================================================
// 6) 送電の鉄塔（骨組み）
// =====================================================================
export const TOWER={H:5.0};
const towerGeom=(h:number)=>{const bw=0.7,ww=0.22,tw=0.16,wy=h*0.58;
  const lv=[0,h*0.15,h*0.3,h*0.45,wy,h*0.7,h*0.82,h*0.94];const hw=(y:number)=>y<=wy?bw+(ww-bw)*(y/wy):ww+(tw-ww)*((y-wy)/(h-wy));
  const S:number[][][]=[];const C=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<lv.length-1;i++){const y0=lv[i],y1=lv[i+1],w0=hw(y0),w1=hw(y1);
    for(let k=0;k<4;k++){const [x,z]=C[k],[x2,z2]=C[(k+1)%4];S.push([[x*w0,y0,z*w0],[x*w1,y1,z*w1]]); // 脚
      S.push([[x*w1,y1,z*w1],[x2*w1,y1,z2*w1]]); // 横
      S.push([[x*w0,y0,z*w0],[x2*w1,y1,z2*w1]]);S.push([[x2*w0,y0,z2*w0],[x*w1,y1,z*w1]]);}} // たすき
  // 腕（左右）：3段
  const arms=[[h*0.7,1.15],[h*0.82,1.35],[h*0.94,1.0]] as const;const tips:number[][]=[];
  for(const [y,L] of arms){const w=hw(y);for(const s of [-1,1]){const tip=[s*(w+L),y,0];tips.push(tip);
    for(const z of [-1,1]){S.push([[s*w,y,z*w],[tip[0],y,0]]);S.push([[s*w,y+0.32,z*w*0.8],[tip[0],y,0]]);}
    S.push([[s*w,y,-w],[s*w,y,w]]);}}
  S.push([[-tw,h,-tw],[0,h+0.35,0]]);S.push([[tw,h,tw],[0,h+0.35,0]]);S.push([[tw,h,-tw],[0,h+0.35,0]]);S.push([[-tw,h,tw],[0,h+0.35,0]]);
  return {S,tips,bw,top:[0,h+0.35,0]};};
export const towerPoints=(at:number[],rotY=0,h=TOWER.H)=>{const {tips,top}=towerGeom(h);const c=Math.cos(rotY),s=Math.sin(rotY);
  const tr=(p:number[])=>[at[0]+p[0]*c+p[2]*s,at[1]+p[1],at[2]-p[0]*s+p[2]*c];
  return {wires:tips.map(p=>tr([p[0],p[1]-0.42,p[2]])),earth:tr(top)};};
export const TransmissionTower:React.FC<{at?:number[],rotY?:number,h?:number}>=({at=[0,0,0],rotY=0,h=TOWER.H})=>{
  const T=useMemo(()=>towerGeom(h),[h]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={T.bw*2.6} d={T.bw*2.6} at={[0,0,0]} h={1.2} o={0.28}/>
    {/* 足元のコンクリート */}
    {[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z],i)=><RBox key={i} w={0.18} h={0.1} d={0.18} r={0.02} at={[x*T.bw,0,z*T.bw]} color={INFRA.CONCRETE} shadow={false}/>)}
    {T.S.map((s,i)=><Strut key={i} a={[s[0][0],s[0][1]+0.1,s[0][2]]} b={[s[1][0],s[1][1]+0.1,s[1][2]]} r={i%4===0?0.022:0.01} color={INFRA.ZINC} seg={6}/>)}
    {/* がいしの連（腕の先から下がる円盤の列） */}
    {T.tips.map((p,i)=><group key={'i'+i} position={[p[0],p[1]+0.1,p[2]]}>
      <Strut a={[0,0,0]} b={[0,-0.42,0]} r={0.006} color={INFRA.STEEL2}/>
      {Array.from({length:5},(_,k)=><mesh key={k} position={[0,-0.07-k*0.065,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.04,0.04,0.018,18]}/><meshStandardMaterial color={INFRA.PORCELAIN} roughness={0.3}/></mesh>)}
    </group>)}
  </group>;};
// 鉄塔の列と電線（6本＋上の細い1本）
export const TowerLine:React.FC<{n?:number,gap?:number,at?:number[],rotY?:number,h?:number,sag?:number}>=({n=3,gap=7,at=[0,0,0],rotY=0,h=TOWER.H,sag=0.55})=>{
  const c=Math.cos(rotY),s=Math.sin(rotY);const P=Array.from({length:n},(_,i)=>{const z=(i-(n-1)/2)*gap;return [at[0]+z*s,at[1],at[2]+z*c];});
  const pts=P.map(p=>{const q=towerPoints(p,rotY,h);return {w:q.wires.map(w=>[w[0],w[1]+0.1,w[2]]),e:[q.earth[0],q.earth[1]+0.1,q.earth[2]]};});
  return <group>
    {P.map((p,i)=><TransmissionTower key={i} at={p} rotY={rotY} h={h}/>)}
    {pts.slice(1).map((b,i)=><group key={i}>
      {b.w.map((wb,k)=><group key={k}><Wire a={pts[i].w[k]} b={wb} sag={sag} r={0.014}/><WireShade a={pts[i].w[k]} b={wb} y={at[1]} o={0.12}/></group>)}
      <Wire a={pts[i].e} b={b.e} sag={sag*0.8} r={0.008}/>
    </group>)}
  </group>;};

// =====================================================================
// 7) 発電所：くびれた冷却塔＋湯気、タービンの建屋、煙突、変電所
// =====================================================================
const towerLathe=(r0:number,h:number)=>{const pts:THREE.Vector2[]=[];const y0=h*0.72,a=r0*0.62,c=h*0.42;
  for(let i=0;i<=24;i++){const y=i/24*h;pts.push(new THREE.Vector2(a*Math.sqrt(1+((y-y0)/c)**2),y));}return new THREE.LatheGeometry(pts,48);};
export const CoolingStack:React.FC<{at?:number[],r?:number,h?:number,t?:number,steam?:number}>=({at=[0,0,0],r=1.0,h=2.6,t=0,steam=1})=>{
  const g=useMemo(()=>towerLathe(r,h),[r,h]);const rTop=r*0.62*Math.sqrt(1+((h-h*0.72)/(h*0.42))**2);
  const puffs=Array.from({length:7},(_,i)=>{const ph=((t*0.22+i/7)%1);return {y:h+0.15+ph*1.8,s:(rTop*0.22+ph*rTop*0.4)*(1-Math.max(0,ph-0.75)/0.25),x:Math.sin(i*2.3)*rTop*0.3+ph*0.4,z:Math.cos(i*1.9)*rTop*0.3};});
  return <group position={at as any}>
    <Shade w={r*2.5} d={r*2.5} at={[0,0,0]} h={1.2} round o={0.32}/>
    <mesh geometry={g}><meshStandardMaterial color={INFRA.CONCRETE} roughness={0.95} side={THREE.DoubleSide}/></mesh>
    {/* 下の足（暗い帯＝柱のすき間）：本体の内側に入れた暗い筒 */}
    <mesh position={[0,0.09,0]}><cylinderGeometry args={[r*1.12,r*1.15,0.18,48,1,true]}/><meshStandardMaterial color="#6d6a65" side={THREE.DoubleSide}/></mesh>
    {Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*r*1.16,0.09,Math.sin(a)*r*1.16]}><boxGeometry args={[0.06,0.18,0.06]}/><meshStandardMaterial color={INFRA.CONCRETE}/></mesh>;})}
    <mesh position={[0,h,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[rTop,0.035,10,48]}/><meshStandardMaterial color="#c9c4ba"/></mesh>
    {steam>0&&<group userData={{float:1}}>{puffs.map((p,i)=>p.s>0.02&&<mesh key={i} position={[p.x,p.y,p.z]} scale={p.s*steam} userData={{lintSkip:true}}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#ffffff" roughness={1}/></mesh>)}</group>}
  </group>;};
export const PowerPlant:React.FC<{at?:number[],rotY?:number,t?:number,steam?:number}>=({at=[0,0,0],rotY=0,t=0,steam=1})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <CoolingStack at={[-1.6,0,-0.6]} t={t} steam={steam}/>
    <CoolingStack at={[0.7,0,-1.1]} t={t+1.7} steam={steam}/>
    {/* タービンの建屋：屋根を一段 */}
    <RBox w={2.2} h={1.0} d={1.1} r={0.05} at={[0.4,0,1.0]} color="#e9e4da"/>
    <RBox w={2.0} h={0.12} d={0.9} r={0.04} at={[0.4,1.0,1.0]} color="#c7c1b5" shadow={false}/>
    {/* 窓の帯（面から3mm） */}
    <mesh position={[0.4,0.62,1.553]}><planeGeometry args={[1.8,0.16]}/><meshStandardMaterial color="#8fb3cf" roughness={0.3}/></mesh>
    {/* 煙突：赤白の帯は積み重ね（重ならない） */}
    {Array.from({length:6},(_,i)=><mesh key={i} position={[2.0,0.25+i*0.5,0.3]}><cylinderGeometry args={[0.15-i*0.008,0.15-i*0.008+0.008,0.5,20]}/><meshStandardMaterial color={i%2?'#f2efe8':'#d9463e'} roughness={0.7}/></mesh>)}
    <Shade w={0.4} d={0.4} at={[2.0,0,0.3]} h={2.0} round o={0.3}/>
    {/* 変電所：小さな変圧器2つとフェンス */}
    {[-0.35,0.35].map(x=><group key={x}><RBox w={0.4} h={0.38} d={0.32} r={0.03} at={[-1.3+x,0,1.4]} color="#9aa49c"/>
      {[-0.1,0.1].map(dx=><mesh key={dx} position={[-1.3+x+dx,0.43,1.4]}><cylinderGeometry args={[0.018,0.025,0.1,10]}/><meshStandardMaterial color={INFRA.PORCELAIN}/></mesh>)}</group>)}
    {[[-2.0,0.9,-0.6,0.9],[-2.0,1.9,-0.6,1.9],[-2.0,0.9,-2.0,1.9],[-0.6,0.9,-0.6,1.9]].map(([x0,z0,x1,z1],i)=>{const L=Math.hypot(x1-x0,z1-z0);const n=Math.max(2,Math.round(L/0.25));
      return <group key={'f'+i}>{Array.from({length:n+1},(_,k)=><mesh key={k} position={[x0+(x1-x0)*k/n,0.17,z0+(z1-z0)*k/n]}><boxGeometry args={[0.025,0.34,0.025]}/><meshStandardMaterial color={INFRA.STEEL}/></mesh>)}
        {[0.12,0.3].map(y=><mesh key={y} position={[(x0+x1)/2,y,(z0+z1)/2]} rotation={[0,-Math.atan2(z1-z0,x1-x0),0]}><boxGeometry args={[L,0.015,0.015]}/><meshStandardMaterial color={INFRA.STEEL}/></mesh>)}</group>;})}
  </group>;

// =====================================================================
// 8) 机のパソコン（モニター＋本体）と、小さなサーバー
// =====================================================================
export const DesktopPC:React.FC<{at?:number[],rotY?:number,on?:number,accent?:string,tower?:boolean}>=({at=[0,0,0],rotY=0,on=1,accent='#4f9be0',tower=true})=>{
  const MW=0.56,MH=0.34;const sy=0.12+0.03; // 画面の下端
  return <group position={at as any} rotation={[0,rotY,0]}>
    {/* 台座と首 */}
    <RBox w={0.22} h={0.02} d={0.16} r={0.008} at={[0,0,0.02]} color={INFRA.STEEL2}/>
    <RBox w={0.05} h={0.14} d={0.03} r={0.01} at={[0,0.02,-0.02]} color={INFRA.STEEL2} shadow={false}/>
    {/* 画面の枠と画面（枠の前面から3mm） */}
    <RBox w={MW} h={MH} d={0.03} r={0.012} at={[0,sy,0.01]} color="#2b2f36" shadow={false}/>
    <mesh position={[0,sy+MH/2,0.028]}><planeGeometry args={[MW-0.03,MH-0.03]}/>{on>0.5?<meshBasicMaterial map={screenTex('a'+accent,accent)} toneMapped={false}/>:<meshStandardMaterial color="#14171c" roughness={0.3}/>}</mesh>
    {/* キーボード */}
    <RBox w={0.42} h={0.018} d={0.13} r={0.006} at={[0,0,0.24]} color="#e2e5e8"/>
    {/* 本体（横に立つ箱）と電源ランプ */}
    {tower&&<group><RBox w={0.17} h={0.38} d={0.4} r={0.015} at={[0.44,0,0]} color="#3a3f48"/>
      <Led p={[0.44,0.33,0.203]} c={INFRA.LED_B} on={on>0.5} w={0.018} h={0.018}/></group>}
  </group>;};
// 小さなサーバー（机の下や棚に置く箱）。15台並べる時などに
export const SmallServer:React.FC<{at?:number[],rotY?:number,t?:number,seed?:number,alert?:number}>=({at=[0,0,0],rotY=0,t=0,seed=0,alert=0})=>{
  const W=0.24,H=0.5,D=0.55;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={W} h={H} d={D} r={0.02} at={[0,0,0]} color={INFRA.RACKSIDE}/>
    <mesh position={[0,H/2,D/2+0.003]}><planeGeometry args={[W-0.03,H-0.03]}/><meshStandardMaterial map={rackFront(5)} roughness={0.7}/></mesh>
    {[0,1,2].map(k=>{const red=rnd(seed*7+k)>1-alert*0.7;return <Led key={k} p={[-W*0.3+k*0.03,H*0.86,D/2+0.006]} c={red?INFRA.LED_R:k?INFRA.LED_G:INFRA.LED_B} on={Math.sin(t*(2+k)+seed)>0}/>;})}
  </group>;};

// =====================================================================
// 9) GPU（基板・ヒートシンクのひれ・ファン2つ）。横に寝かせた形。at は底の中心
// =====================================================================
export const GPUCard:React.FC<{at?:number[],rotY?:number,t?:number,speed?:number,s?:number}>=({at=[0,0,0],rotY=0,t=0,speed=8,s=1})=>{
  const L=1.2,W=0.48,PCB_T=0.025,SINK_H=0.12,SHROUD_H=0.05;const y1=PCB_T,y2=y1+SINK_H;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={L*1.05} d={W*1.1} at={[0,0,0]} h={0.3} o={0.3}/>
    {/* 基板（底）：支えの小さな脚で床に立つ */}
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><mesh key={i} position={[x*(L/2-0.05),0.005,z*(W/2-0.05)]}><cylinderGeometry args={[0.015,0.015,0.01,10]}/><meshStandardMaterial color={INFRA.STEEL2}/></mesh>)}
    <mesh position={[0,0.01+PCB_T/2,0]}><boxGeometry args={[L,PCB_T,W]}/><meshStandardMaterial color={INFRA.PCB2}/></mesh>
    <mesh position={[0,0.01+PCB_T+0.01,W/2-0.03]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[L-0.02,0.05]}/><meshStandardMaterial map={pcbTex()}/></mesh>
    {/* 金の端子（基板の手前の縁から下へ） */}
    {/* ヒートシンクのひれ：基板の上に薄い板を並べる */}
    {Array.from({length:30},(_,i)=><mesh key={i} position={[-L/2+0.06+i*(L-0.12)/29,0.01+y1+SINK_H/2,-0.02]}><boxGeometry args={[0.012,SINK_H,W-0.1]}/><meshStandardMaterial color={INFRA.FIN} roughness={0.35} metalness={0.4}/></mesh>)}
    {/* 上のカバー（ファンの枠）：ひれの上にのる */}
    <RBox w={L} h={SHROUD_H} d={W} r={0.02} at={[0,0.01+y2,0]} color="#2c3038" shadow={false}/>
    {[-0.28,0.28].map((x,i)=><group key={x} position={[x,0.01+y2+SHROUD_H,0]}>
      <mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.19,40]}/><meshStandardMaterial color="#15181d"/></mesh>
      <mesh position={[0,0.012,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.195,0.012,8,48]}/><meshStandardMaterial color="#4a505a"/></mesh>
      <group position={[0,0.05,0]} rotation={[0,t*speed+i,0]}>
        <mesh position={[0,-0.022,0]}><cylinderGeometry args={[0.05,0.05,0.056,20]}/><meshStandardMaterial color="#3a3f48"/></mesh>
        {Array.from({length:9},(_,k)=><mesh key={k} position={[Math.cos(k/9*Math.PI*2)*0.105,0,Math.sin(k/9*Math.PI*2)*0.105]} rotation={[0.35,-k/9*Math.PI*2,0]}><boxGeometry args={[0.11,0.005,0.045]}/><meshStandardMaterial color="#3a3f48" roughness={0.5}/></mesh>)}
      </group>
    </group>)}
    {/* 横の銀の帯（光らせない） */}
    <mesh position={[0,0.01+y2+SHROUD_H*0.5,W/2+0.003]}><planeGeometry args={[L*0.6,0.012]}/><meshStandardMaterial color={INFRA.ZINC} metalness={0.4} roughness={0.35}/></mesh>
    {/* 端の金具（ブラケット） */}
    <RBox w={0.02} h={y2+SHROUD_H+0.04} d={W+0.04} r={0.005} at={[-L/2-0.012,0,0]} color={INFRA.ZINC} shadow={false}/>
  </group>;};
