// 時間の回の部品キット（TimeKit）。TownKit と同じ大きさ（人の背 0.62 ≒ 1.65m）
// ・ParabolaAntenna：屋上のパラボラアンテナ（台・腕・皿・受信部）。aim で皿の向き（上下の角度）
// ・RooftopDeck：ビルの屋上（床・手すり壁・配管・空調の箱）
// ・ShogiBoard：将棋盤（脚つき）と駒、駒台
// ・TatamiRoom：畳の和室（畳・障子・床の間・掛け軸は無地）
// ・Futon：布団で眠る人（頭と掛け布団のふくらみ。breath で上下）
// ・MorningGlory：朝顔の垣根（竹の格子・つる・花）。grow 0〜1 でつるが伸びて花が開く
// ・RamenCounter：ラーメン屋のカウンター（板・丸いす・どんぶり・のれん無地）
// ・Greenhouse：ガラスの温室（鉄骨の骨組み・ガラスはうすい1枚ずつ）
// ・MonitorWall：管制室のモニターの壁（rows×cols、画面の色は時間で少し変わる）
// 決まり：物は底の高さで置く。影は Shade（形を決めた影）。グローなし。字は入れない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number,e?:string,ei?:number}>=({c,r=0.8,m=0,e,ei=0})=><meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e??'#000000'} emissiveIntensity={ei}/>;
export const TIME={METAL:'#c9ced3',DARK:'#4a5058',TATAMI:'#c9c08e',TATAMI2:'#bdb37f',SHOJI:'#f4efe2',WOOD:'#a77b4f',WOOD2:'#7a5232',BAMBOO:'#b9a36a',
  LEAF:['#5f8a55','#6e9a60','#7faa6c'],GLORY:['#6a7fd6','#8a6cc8','#d978a8','#f2f0f4'],FUTON:'#e9e2d2',FUTON2:'#9fb4c8'};

export const ParabolaAntenna:React.FC<{at?:number[],rotY?:number,s?:number,aim?:number}>=({at=[0,0,0],rotY=0,s=1,aim=0.7})=>{
  const dish=useMemo(()=>{const pts:THREE.Vector2[]=[];for(let i=0;i<=16;i++){const r=i/16*0.55;pts.push(new THREE.Vector2(r,r*r*0.55));}return new THREE.LatheGeometry(pts,40);},[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.9} d={0.9} at={[0,0,0]} h={1} round o={0.3}/>
    <RBox w={0.5} h={0.12} d={0.5} r={0.02} at={[0,0,0]} color={TIME.DARK} shadow={false}/>
    <mesh position={[0,0.45,0]} {...SK}><cylinderGeometry args={[0.05,0.07,0.7,14]}/><M c={TIME.METAL} r={0.4} m={0.5}/></mesh>
    <group position={[0,0.82,0]} rotation={[-aim,0,0]}>
      <mesh position={[0,0,0.02]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.06,0.06,0.16,12]}/><M c={TIME.DARK} r={0.5}/></mesh>
      <mesh geometry={dish} position={[0,0,0.1]} rotation={[Math.PI/2,0,0]} {...SK}><meshStandardMaterial color="#eef0f2" roughness={0.45} side={THREE.DoubleSide}/></mesh>
      {[0,1,2].map(i=>{const a=i/3*Math.PI*2+0.3;return <mesh key={i} position={[Math.cos(a)*0.24,Math.sin(a)*0.24,0.36]} rotation={[0,0,a]} {...SK}><boxGeometry args={[0.012,0.012,0.6]}/><M c={TIME.METAL} r={0.4} m={0.5}/></mesh>;})}
      <mesh position={[0,0,0.62]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.035,0.025,0.1,12]}/><M c={TIME.DARK}/></mesh>
    </group>
  </group>;};

export const RooftopDeck:React.FC<{w?:number,d?:number,at?:number[]}>=({w=7,d=5,at=[0,0,0]})=>
  <group position={at as any}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><planeGeometry args={[w,d]}/><M c="#9da3a8" r={0.95}/></mesh>
    {/* 手すり壁（前は開ける） */}
    {[[0,-d/2,w,0.12],[-w/2,0,0.12,d],[w/2,0,0.12,d]].map(([x,z,ww,dd],i)=><RBox key={i} w={ww} h={0.32} d={dd} r={0.02} at={[x,0,z]} color="#b8bcc0" shadow={false}/>)}
    {/* 配管と空調の箱 */}
    {[-1,1].map(q=><group key={q}><RBox w={0.9} h={0.55} d={0.6} r={0.03} at={[q*2.2,0,-1.6]} color="#d5d8db"/>
      <mesh position={[q*2.2,0.4,-1.29]}><circleGeometry args={[0.18,24]}/><M c="#6b7178"/></mesh></group>)}
    <mesh position={[0,0.18,-2.1]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.05,0.05,w-0.4,12]}/><M c="#a3a9af" r={0.5} m={0.3}/></mesh>
    {[-2.6,-1.2,0.4,1.8].map((x,i)=><RBox key={'p'+i} w={0.08} h={0.14} d={0.08} r={0.01} at={[x,0,-2.1]} color="#8a9096" shadow={false} sink/>)}
  </group>;

export const SHOGI_TOP=0.2;
// table=true で脚なしの薄い盤（机の上に置く）。上の面の高さは shogiTop(table)
export const shogiTop=(table?:boolean)=>table?0.03:SHOGI_TOP;
export const ShogiBoard:React.FC<{at?:number[],rotY?:number,moved?:number,table?:boolean}>=({at=[0,0,0],rotY=0,moved=0,table=false})=>{
  const B=0.34,cell=B/9;const T=shogiTop(table);
  const P=useMemo(()=>{const a:[number,number,number][]=[];for(let side=0;side<2;side++){const sg=side?-1:1;
    for(let i=0;i<9;i++)a.push([i,side?2:6,sg]);for(let i=0;i<9;i++)if(i===0||i===8||i===1||i===7||i===2||i===6||i===3||i===5||i===4)a.push([i,side?0:8,sg]);a.push([1,side?1:7,sg]);a.push([7,side?1:7,sg]);}return a;},[]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={B*1.1} d={B*1.1} at={[0,0,0]} h={0.2} o={0.3}/>
    {!table&&[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><mesh key={i} position={[x*B*0.35,0.04,z*B*0.35]} {...SK}><cylinderGeometry args={[0.025,0.02,0.08,10]}/><M c={TIME.WOOD2}/></mesh>)}
    <RBox w={B} h={table?0.03:0.12} d={B} r={0.006} at={[0,table?0:0.08,0]} color="#e0b36a" shadow={false} sink/>
    {Array.from({length:10},(_,i)=><group key={i}>
      <mesh position={[-B/2+i*cell,T+0.001,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.0025,B]}/><M c="#3b2f22"/></mesh>
      <mesh position={[0,T+0.0015,-B/2+i*cell]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[B,0.0025]}/><M c="#3b2f22"/></mesh></group>)}
    {P.map(([x,z,sg],i)=>{const mv=i===4&&moved>0;const zz=z-(mv?moved:0);return <group key={i} position={[-B/2+cell*(x+0.5),T,-B/2+cell*(zz+0.5)]} rotation={[0,sg>0?0:Math.PI,0]}>
      <mesh position={[0,0.006,0]} {...SK}><boxGeometry args={[cell*0.62,0.012,cell*0.72]}/><M c="#e9d3a2" r={0.6}/></mesh>
      <mesh position={[0,0.0125,0.0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[cell*0.22,cell*0.3]}/><M c="#2b2420"/></mesh></group>;})}
  </group>;};

export const TatamiRoom:React.FC<{w?:number,d?:number,h?:number}>=({w=5,d=4,h=2.3})=>{
  const mats=useMemo(()=>{const a:[number,number,number,number][]=[];const tw=0.9,tl=1.8;for(let x=-w/2;x<w/2-0.01;x+=tl)for(let z=-d/2;z<d/2-0.01;z+=tw){const r=rnd(x*7+z*3)>0.5;a.push([x+Math.min(tl,w/2-x)/2,z+Math.min(tw,d/2-z)/2,Math.min(tl,w/2-x),Math.min(tw,d/2-z)]);}return a;},[w,d]);
  return <group>
    {mats.map(([x,z,mw,md],i)=><group key={i}>
      <mesh position={[x,0.008,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[mw-0.02,md-0.02]}/><M c={i%2?TIME.TATAMI:TIME.TATAMI2} r={0.95}/></mesh>
      </group>)}
    <mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.07,d-0.07]}/><M c="#4a5a4a"/></mesh>
    {/* 奥の壁：障子（格子）と床の間 */}
    <mesh position={[0,h/2,-d/2]}><boxGeometry args={[w,h,0.06]}/><M c="#e8dfcc" r={0.95}/></mesh>
    <group position={[-w*0.2,0,-d/2+0.035]}>
      <mesh position={[0,1.0,0.0]}><planeGeometry args={[2.2,1.8]}/><M c={TIME.SHOJI} e="#fff3d6" ei={0.25}/></mesh>
      {Array.from({length:9},(_,i)=><mesh key={'v'+i} position={[-1.1+i*0.275,1.0,0.006]}><planeGeometry args={[0.018,1.8]}/><M c={TIME.WOOD}/></mesh>)}
      {Array.from({length:7},(_,i)=><mesh key={'h'+i} position={[0,0.1+i*0.3,0.01]}><planeGeometry args={[2.2,0.018]}/><M c={TIME.WOOD}/></mesh>)}
    </group>
    <group position={[w*0.32,0,-d/2+0.03]}>
      <RBox w={1.2} h={0.1} d={0.5} r={0.01} at={[0,0,0.25]} color={TIME.WOOD2} shadow={false} sink/>
      <mesh position={[0,1.25,0.012]}><planeGeometry args={[0.4,0.9]}/><M c="#efe6d0"/></mesh>
      <mesh position={[0,1.25,0.009]}><planeGeometry args={[0.46,1.0]}/><M c="#6d5a45"/></mesh>
      <mesh position={[0.3,0.2,0.25]} {...SK}><cylinderGeometry args={[0.06,0.05,0.2,14]}/><M c="#3f4f5f" r={0.3}/></mesh>
      <mesh position={[0.3,0.37,0.25]} {...SK}><icosahedronGeometry args={[0.09,1]}/><meshStandardMaterial color={TIME.LEAF[1]} roughness={0.85} flatShading/></mesh>
    </group>
    {/* 左右の壁と柱 */}
    {[-1,1].map(q=><group key={q}><mesh position={[q*w/2,h/2,0]}><boxGeometry args={[0.06,h,d]}/><M c="#e8dfcc" r={0.95}/></mesh>
      <RBox w={0.1} h={h} d={0.1} r={0.01} at={[q*(w/2-0.06),0,-d/2+0.06]} color={TIME.WOOD} shadow={false} sink/></group>)}
    <mesh position={[0,h-0.08,-d/2+0.05]} userData={{allowSink:true,float:1}}><boxGeometry args={[w,0.1,0.08]}/><M c={TIME.WOOD}/></mesh>
  </group>;};

// 布団で眠る人（1m＝1 の室内の大きさ。LifeKit と同じ）。at は布団の足もと中央（床）、頭は -z 側
export const Futon:React.FC<{at?:number[],rotY?:number,breath?:number,skin?:string,hair?:string,cover?:string}>=({at=[0,0,0],rotY=0,breath=0,skin='#f2d3b8',hair='#2b2420',cover=TIME.FUTON2})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.05} d={2.05} at={[0,0,-1.0]} h={0.1} o={0.22}/>
    <RBox w={1.0} h={0.08} d={2.0} r={0.035} at={[0,0,-1.0]} color={TIME.FUTON} shadow={false}/>
    <RBox w={0.5} h={0.1} d={0.3} r={0.04} at={[0,0.075,-1.78]} color="#f6f3ea" shadow={false} sink/>
    <mesh position={[0,0.25,-1.72]} {...SK}><sphereGeometry args={[0.11,20,16]}/><M c={skin}/></mesh>
    <mesh position={[0,0.29,-1.76]} scale={[1,0.85,1]} {...SK}><sphereGeometry args={[0.118,20,16,0,Math.PI*2,0,Math.PI*0.55]}/><M c={hair}/></mesh>
    <mesh position={[0,0.1,-0.85]} scale={[0.48,0.13+breath*0.02,0.82]} {...SK}><sphereGeometry args={[1,28,18]}/><M c={cover} r={0.9}/></mesh>
  </group>;

// 朝顔の垣根：local x 方向に len。grow 0〜1 でつるが上へ伸び、花が開く
export const MorningGlory:React.FC<{at?:number[],rotY?:number,len?:number,h?:number,grow?:number,seed?:number}>=({at=[0,0,0],rotY=0,len=2.4,h=0.75,grow=1,seed=0})=>{
  const V=useMemo(()=>Array.from({length:Math.round(len/0.12)},(_,i)=>({x:-len/2+0.06+i*0.12+(rnd(seed+i)-0.5)*0.04,ph:rnd(seed*3+i)*6.28,top:0.55+rnd(seed*5+i)*0.4,f:rnd(seed*7+i)})),[len,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len} d={0.3} at={[0,0,0]} h={0.4} o={0.24}/>
    {/* 竹の格子 */}
    {Array.from({length:Math.round(len/0.3)+1},(_,i)=><mesh key={'p'+i} position={[-len/2+i*len/Math.round(len/0.3),h/2,0]} {...SK}><cylinderGeometry args={[0.012,0.012,h,8]}/><M c={TIME.BAMBOO}/></mesh>)}
    {[0.25,0.5,0.72].map((y,i)=><mesh key={'r'+i} position={[0,y*h/0.75,0.015]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.008,0.008,len,6]}/><M c={TIME.BAMBOO}/></mesh>)}
    {/* つる（細い茎）・葉・花。葉と花は茎にくっつける */}
    {V.map((v,i)=>{const top=Math.max(0.03,v.top*h*grow);const n=Math.max(1,Math.round(top/0.07));return <group key={i}>
      <mesh position={[v.x,top/2,0.03]}><cylinderGeometry args={[0.005,0.006,top,5]}/><M c="#5f7a45"/></mesh>
      {Array.from({length:n},(_,k)=>{const y=(k+0.5)*top/n;const q=k%2?1:-1;return <mesh key={k} position={[v.x+q*0.022,y,0.03]} rotation={[0,0,q*0.6]} scale={[1,0.75,0.35]} {...SK}><sphereGeometry args={[0.03,8,6]}/><M c={TIME.LEAF[(i+k)%3]} r={0.85}/></mesh>;})}
      {grow>0.6&&v.f>0.35&&<group position={[v.x,top,0.045]} scale={Math.max(0.05,Math.min(1,(grow-0.6)/0.3))}>
        <mesh rotation={[Math.PI/2,0,0]} {...SK}><coneGeometry args={[0.05,0.05,16,1,true]}/><meshStandardMaterial color={TIME.GLORY[Math.floor(v.f*4)%4]} roughness={0.6} side={THREE.DoubleSide}/></mesh>
        <mesh position={[0,0,-0.005]} {...SK}><circleGeometry args={[0.012,10]}/><M c="#f6f1d8"/></mesh></group>}
    </group>;})}
  </group>;};

export const COUNTER_TOP=0.42;
export const RamenCounter:React.FC<{at?:number[],len?:number,seats?:number,bowls?:number[]}>=({at=[0,0,0],len=3,seats=5,bowls=[0,1,2,3,4]})=>
  <group position={at as any}>
    <Shade w={len} d={0.5} at={[0,0,0]} h={0.42} o={0.3}/>
    <RBox w={len} h={COUNTER_TOP-0.03} d={0.36} r={0.01} at={[0,0,-0.02]} color="#8a5a36"/>
    <RBox w={len+0.04} h={0.03} d={0.46} r={0.008} at={[0,COUNTER_TOP-0.03,0.02]} color="#d9b886" shadow={false} sink/>
    {/* 足をのせる棒 */}
    <mesh position={[0,0.165,0.2]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.015,0.015,len-0.1,10]}/><M c="#9aa3ab" r={0.4} m={0.5}/></mesh>
    {[-1,1].map(q=><mesh key={'fr'+q} position={[q*(len/2-0.08),0.0825,0.2]}><cylinderGeometry args={[0.012,0.012,0.165,8]}/><M c="#9aa3ab" r={0.4} m={0.5}/></mesh>)}
    {/* 奥の一段高い台（調味料） */}
    <RBox w={len} h={0.1} d={0.12} r={0.01} at={[0,COUNTER_TOP,-0.15]} color="#8a5a36" shadow={false} sink/>
    {Array.from({length:seats},(_,i)=>{const x=-len/2+len*(i+0.5)/seats;return <group key={i}>
      <mesh position={[x,0.13,0.42]}><cylinderGeometry args={[0.02,0.03,0.26,10]}/><M c="#5b6168" r={0.4} m={0.4}/></mesh>
      <mesh position={[x,0.27,0.42]} {...SK}><cylinderGeometry args={[0.09,0.09,0.035,20]}/><M c="#b8433b" r={0.5}/></mesh>
      <mesh position={[x,0.005,0.42]} {...SK}><cylinderGeometry args={[0.08,0.08,0.01,16]}/><M c="#5b6168"/></mesh>
      {[0.08,0.11].map((dx,k)=><mesh key={k} position={[x+dx-0.06,COUNTER_TOP+0.1,-0.15]} {...SK}><cylinderGeometry args={[0.012,0.014,0.05,8]}/><M c={k?'#c9302c':'#f2efe6'}/></mesh>)}
      {bowls.includes(i)&&<group position={[x,COUNTER_TOP,0.08]}>
        <mesh position={[0,0.035,0]} {...SK}><cylinderGeometry args={[0.07,0.035,0.07,24]}/><M c="#2f3a4a" r={0.35}/></mesh>
        <mesh position={[0,0.067,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.062,24]}/><M c="#c98b4a" r={0.6}/></mesh>
        <mesh position={[0.02,0.07,0.01]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.02,14]}/><M c="#f3d36b"/></mesh>
        <mesh position={[-0.02,0.071,-0.015]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.018,14]}/><M c="#d9a3a0"/></mesh>
        <mesh position={[0.02,0.1,-0.02]} rotation={[0.5,0,0.3]} {...SK}><cylinderGeometry args={[0.003,0.003,0.16,5]}/><M c="#d9b886"/></mesh>
      </group>}
    </group>;})}
  </group>;

// ガラスの温室：w×d、軒の高さ h、屋根は切妻。鉄骨は黒、ガラスはうすい
export const Greenhouse:React.FC<{w?:number,d?:number,h?:number}>=({w=8,d=8,h=2.2})=>{
  const R=1.4;const n=Math.round(d/0.8);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><planeGeometry args={[w,d]}/><M c="#cdbf9f" r={0.95}/></mesh>
    {/* 骨組み：柱・軒・屋根の垂木 */}
    {Array.from({length:n+1},(_,i)=>{const z=-d/2+i*d/n;return <group key={i} position={[0,0,z]} userData={{float:1}}>
      {[-1,1].map(q=><group key={q}>
        <mesh position={[q*w/2,h/2,0]} {...SK}><boxGeometry args={[0.05,h,0.05]}/><M c="#3b4046" r={0.5} m={0.3}/></mesh>
        <mesh position={[q*w/4,h+R/2,0]} rotation={[0,0,-q*Math.atan(R/(w/2))]} {...SK}><boxGeometry args={[Math.hypot(w/2,R),0.045,0.045]}/><M c="#3b4046" r={0.5} m={0.3}/></mesh>
      </group>)}</group>;})}
    {[-1,1].map(q=><mesh key={'e'+q} position={[q*w/2,h,0]} userData={{float:1,allowSink:true}}><boxGeometry args={[0.06,0.06,d]}/><M c="#3b4046"/></mesh>)}
    <mesh position={[0,h+R,0]} userData={{float:1,allowSink:true}}><boxGeometry args={[0.06,0.06,d]}/><M c="#3b4046"/></mesh>
    {/* ガラス（奥と左右の壁、屋根の両面） */}
    {[-1,1].map(q=><mesh key={'g'+q} position={[q*(w/2-0.004),h/2,0]} rotation={[0,Math.PI/2,0]} renderOrder={2} userData={{lintSkip:true}}><planeGeometry args={[d,h]}/><meshStandardMaterial color="#e6f2f0" transparent opacity={0.16} depthWrite={false} side={THREE.DoubleSide}/></mesh>)}
    {[-1,1].map(q=><mesh key={'rg'+q} position={[q*w/4,h+R/2,0]} rotation={[0,0,-q*Math.atan(R/(w/2))]} renderOrder={2} userData={{lintSkip:true}}><boxGeometry args={[Math.hypot(w/2,R),0.002,d]}/><meshStandardMaterial color="#e6f2f0" transparent opacity={0.12} depthWrite={false}/></mesh>)}
  </group>;};

// 管制室のモニターの壁。at は壁の下の中央。画面は前（+z）向き
export const MonitorWall:React.FC<{at?:number[],rows?:number,cols?:number,t?:number,alert?:number}>=({at=[0,0,0],rows=3,cols=5,t=0,alert=-1})=>{
  const W=0.62,H=0.36,G=0.04;
  return <group position={at as any}>
    <RBox w={cols*(W+G)+0.1} h={rows*(H+G)+0.1} d={0.08} r={0.01} at={[0,0.5,-0.04]} color="#2a2e34" shadow={false}/>
    {Array.from({length:rows*cols},(_,i)=>{const r=Math.floor(i/cols),c=i%cols;const x=(c-(cols-1)/2)*(W+G),y=0.55+r*(H+G)+H/2;const k=rnd(i*13);
      const al=i===alert;const col=al?'#d9584a':['#2f6f8f','#2f7a6a','#3a5a8a'][i%3];
      return <group key={i} position={[x,y,0.006]}>
        <mesh><planeGeometry args={[W,H]}/><M c={col} e={col} ei={0.35}/></mesh>
        {Array.from({length:4},(_,j)=><mesh key={j} position={[-W*0.38+((t*0.3+k+j*0.23)%1)*0.0+ j*0.0,H*0.3-j*0.09,0.003]}><planeGeometry args={[W*(0.3+0.5*rnd(i*7+j+Math.floor(t*0.5))),0.025]}/><M c="#e9f1f5" e="#e9f1f5" ei={0.2}/></mesh>)}
      </group>;})}
  </group>;};
