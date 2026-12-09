// 商店街の部品キット（StreetKit）。TownKit と同じ大きさ（人の背 0.62 ≒ 1.65m、1m ≒ 0.375）
// ・ShopHouse：1階が店、上が住まいの2〜4階建て（店の種類：花屋・パン屋・カフェ・ふつう）
// ・FlowerStand：花屋の店先のひな段（鉢とバケツの花）
// ・CafeSet：丸テーブルと椅子2つ
// ・Umbrella：開いた傘（人の手に持たせる位置で置く）
// ・StreetGround：車道・歩道（タイル）・縁石をまとめた道
// ・WindowBox：窓の下の花のプランター
// 決まり（rules 11）：物は底の高さで置く。影は Shade（形を決めた影）。グローなし。看板に字は入れない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {TOWN} from './TownKit';
import {FlowerPot} from './PropKit';

export const STREET={
  WALL:['#f7f6f2','#f1ebe0','#eaf0f3','#f8f1e6','#eef1ea'],TRIM:'#ffffff',CORNICE:'#d4d7d9',
  AWN:['#5d7f9a','#6f9a7a','#c9cfd4','#7f8fa6','#a7b79a'],WOOD:'#9a6c45',WOOD2:'#7a5232',IRON:'#5f666e',
  TILE:'#d8d6d0',TILE2:'#c9c6bf',CURB:'#bdbab3',ROAD:'#8d9298',LINE:'#f4f1e8',
  FLOWER:['#f3a6c0','#f6d36b','#f7f5f0','#b79be0','#f2b880'],LEAF:['#6fa86a','#5f9b58','#86bd76'],
};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.8,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
// しっくいの壁：うすいむら
const plasterTex=(c:string)=>canvasTex('pl'+c,256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);
  for(let i=0;i<900;i++){const v=rnd(i)>0.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${0.02+rnd(i*7)*0.03})`;g.fillRect(rnd(i*3)*256,rnd(i*5)*256,3+rnd(i*11)*5,3+rnd(i*13)*5);}},[2,2]);
const awnTex=(c:string)=>canvasTex('saw'+c,256,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f7f5f0':c;g.fillRect(i*32,0,32,64);}
  g.fillStyle='rgba(0,0,0,0.08)';g.fillRect(0,56,256,8);});
const tileTex=(rep:[number,number])=>canvasTex('tile',256,256,g=>{g.fillStyle=STREET.TILE;g.fillRect(0,0,256,256);
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const k=rnd(y*17+x*3);g.fillStyle=k>0.7?STREET.TILE2:k>0.35?'#d2d0c9':STREET.TILE;g.fillRect(x*64+2,y*64+2,60,60);}},rep);
const roadTex=(rep:[number,number])=>canvasTex('sroad',128,512,g=>{g.fillStyle=STREET.ROAD;g.fillRect(0,0,128,512);
  for(let i=0;i<300;i++){g.fillStyle=`rgba(255,255,255,${0.03+rnd(i)*0.05})`;g.fillRect(rnd(i*3)*128,rnd(i*5)*512,2,2);}},rep);

// 道：車道（幅 rw）＋両側の歩道（幅 sw）＋縁石。z 方向に len の長さ。中央線は点線
export const StreetGround:React.FC<{len?:number,rw?:number,sw?:number,at?:number[]}>=({len=30,rw=2.2,sw=1.2,at=[0,0,0]})=>
  <group position={at as any}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><planeGeometry args={[rw,len]}/><meshStandardMaterial map={roadTex([1,len/4])} roughness={0.95}/></mesh>
    {Array.from({length:Math.floor(len/1.2)},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,0.006,-len/2+0.6+i*1.2]}><planeGeometry args={[0.05,0.55]}/><M c={STREET.LINE}/></mesh>)}
    {[-1,1].map(q=><group key={q}>
      <RBox w={0.08} h={0.06} d={len} r={0.01} at={[q*(rw/2+0.04),0,0]} color={STREET.CURB} shadow={false}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[q*(rw/2+0.08+sw/2),0.05,0]}><planeGeometry args={[sw,len]}/><meshStandardMaterial map={tileTex([sw/0.5,len/0.5])} roughness={0.9}/></mesh>
      {/* 歩道の厚み（縁石の内側を埋める） */}
      <mesh position={[q*(rw/2+0.08+sw/2),0.025,0]} {...SK}><boxGeometry args={[sw,0.05,len]}/><M c={STREET.TILE2}/></mesh>
    </group>)}
  </group>;
export const SIDEWALK_Y=0.05;

// 窓の下のプランター（葉と小さな花）
export const WindowBox:React.FC<{at?:number[],w?:number,seed?:number}>=({at=[0,0,0],w=0.5,seed=0})=>
  <group position={at as any}>
    <RBox w={w} h={0.08} d={0.12} r={0.015} at={[0,0,0]} color={STREET.WOOD} shadow={false} sink/>
    {Array.from({length:Math.max(3,Math.round(w/0.09))},(_,i)=>{const n=Math.max(3,Math.round(w/0.09));const x=-w/2+0.05+(w-0.1)*i/(n-1);return <group key={i}>
      <mesh position={[x,0.1+rnd(seed+i)*0.02,0]} {...SK}><icosahedronGeometry args={[0.05+rnd(seed*3+i)*0.015,1]}/><meshStandardMaterial color={STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh>
      {rnd(seed*5+i)>0.35&&<mesh position={[x+0.02,0.15,0.03]} {...SK}><sphereGeometry args={[0.022,10,8]}/><M c={STREET.FLOWER[Math.floor(rnd(seed*7+i)*5)]}/></mesh>}
    </group>;})}
  </group>;

// 1階が店の建物。前の面は +z 向き。at は前の面の中央の足もと（底）から D/2 奥が中心
// kind: flower=花屋 bakery=パン屋 cafe=カフェ plain=ふつうの店。看板の板は無地（字は画面に重ねる）
export type ShopKind='flower'|'bakery'|'cafe'|'plain';
export const ShopHouse:React.FC<{at?:number[],rotY?:number,w?:number,floors?:number,wall?:string,awn?:string,kind?:ShopKind,seed?:number,lit?:number,balcony?:boolean}>=({at=[0,0,0],rotY=0,w=2.0,floors=3,wall=STREET.WALL[0],awn=STREET.AWN[0],kind='plain',seed=0,lit=0.2,balcony=true})=>{
  const D=1.8,G=1.2,FH=1.0;const H=G+(floors-1)*FH;
  const nwin=w>1.8?3:2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <group position={[0,0,-D/2]}>
      <Shade w={w*1.04} d={D*1.04} at={[0,0,0]} h={H} o={0.3}/>
      <mesh position={[0,H/2,0]}><boxGeometry args={[w,H,D]}/><meshStandardMaterial map={plasterTex(wall)} color="#ffffff" roughness={0.9}/></mesh>
      {/* 1階の帯と最上部のコーニス */}
      <RBox w={w+0.04} h={0.08} d={D+0.04} r={0.015} at={[0,G-0.04,0]} color={STREET.CORNICE} shadow={false} sink/>
      <RBox w={w+0.1} h={0.1} d={D+0.1} r={0.02} at={[0,H,0]} color={STREET.CORNICE} shadow={false} sink/>
      <RBox w={w+0.02} h={0.12} d={D+0.02} r={0.01} at={[0,H+0.1,0]} color={wall} shadow={false} sink/>
    </group>
    {/* 1階：店の窓・扉・ひさし・看板 */}
    <group position={[0,0,0]}>
      <RBox w={w*0.62} h={0.78} d={0.05} r={0.01} at={[-w*0.14,0.14,0.0]} color={kind==='bakery'?STREET.WOOD2:STREET.IRON} shadow={false} sink/>
      <mesh position={[-w*0.14,0.53,0.027]}><planeGeometry args={[w*0.62-0.06,0.72]}/><meshStandardMaterial color={new THREE.Color(TOWN.GLASS).lerp(new THREE.Color('#f7e3b8'),lit).getStyle()} roughness={0.15} metalness={0.1}/></mesh>
      {/* 窓の中の棚（品物の影） */}
      {[0.32,0.6].map((y,i)=><mesh key={i} position={[-w*0.14,y,0.033]}><planeGeometry args={[w*0.6-0.1,0.03]}/><M c="#8a9aa6"/></mesh>)}
      {Array.from({length:6},(_,i)=><mesh key={'g'+i} position={[-w*0.14-w*0.26+i*w*0.1,0.38+(i%2)*0.28,0.038]}><circleGeometry args={[0.035,12]}/><M c={kind==='flower'?STREET.FLOWER[i%5]:kind==='bakery'?'#d9a066':'#cdd3d8'}/></mesh>)}
      <RBox w={0.36} h={0.86} d={0.05} r={0.01} at={[w*0.32,0,0.0]} color={STREET.WOOD2} shadow={false} sink/>
      <mesh position={[w*0.32,0.55,0.027]}><planeGeometry args={[0.24,0.4]}/><M c={TOWN.GLASS} r={0.2}/></mesh>
      <mesh position={[w*0.32+0.12,0.42,0.04]} {...SK}><sphereGeometry args={[0.018,10,8]}/><M c="#c9a24a" r={0.3} m={0.6}/></mesh>
      {/* ひさし（前に傾いた布） */}
      <group position={[0,1.0,0]} rotation={[0.5,0,0]}>
        <mesh position={[0,0,0.24]} rotation={[-Math.PI/2,0,0]} {...SK}><planeGeometry args={[w*0.92,0.5]}/><meshStandardMaterial map={awnTex(awn)} side={THREE.DoubleSide} roughness={0.85}/></mesh>
      </group>
      <mesh position={[0,0.73,0.425]} userData={{allowSink:true,float:1}}><planeGeometry args={[w*0.92,0.08]}/><meshStandardMaterial map={awnTex(awn)} side={THREE.DoubleSide}/></mesh>
      {/* 無地の看板（ひさしの上） */}
      <RBox w={w*0.5} h={0.14} d={0.03} r={0.01} at={[0,1.04,0.0]} color="#fbf7ef" shadow={false} sink/>
    </group>
    {/* 上の階：窓・ベランダ・プランター */}
    {Array.from({length:floors-1},(_,f)=>{const y=G+f*FH+0.22;return <group key={f}>
      {Array.from({length:nwin},(_,i)=>{const x=(i-(nwin-1)/2)*w/nwin;const on=rnd(seed*31+f*7+i)<lit;return <group key={i} position={[x,y,0]}>
        <RBox w={0.42} h={0.6} d={0.04} r={0.01} at={[0,0,0]} color={STREET.TRIM} shadow={false} sink/>
        <mesh position={[0,0.3,0.022]}><planeGeometry args={[0.34,0.52]}/><meshStandardMaterial color={on?'#f3e2b8':TOWN.GLASS} roughness={0.15}/></mesh>
        <mesh position={[0,0.3,0.027]}><planeGeometry args={[0.02,0.52]}/><M c={STREET.TRIM}/></mesh>
        {rnd(seed*13+f*3+i)>0.5&&<mesh position={[-0.1,0.3,0.032]}><planeGeometry args={[0.12,0.5]}/><M c="#ede6da"/></mesh>}
        {/* 窓の下のプランター */}
        {!(balcony&&f===0)&&rnd(seed*17+f+i*5)>0.3&&<WindowBox at={[0,-0.08,0.08]} w={0.42} seed={seed*9+f*3+i}/>}
      </group>;})}
      {balcony&&f===0&&<group position={[0,G+0.02,0]}>
        <RBox w={w*0.9} h={0.04} d={0.32} r={0.01} at={[0,0,0.16]} color={STREET.CORNICE} shadow={false} sink/>
        {Array.from({length:Math.round(w*0.9/0.08)+1},(_,i)=><mesh key={i} position={[-w*0.45+w*0.9*i/Math.round(w*0.9/0.08),0.18,0.31]} {...SK}><cylinderGeometry args={[0.008,0.008,0.28,6]}/><M c={STREET.IRON} r={0.5} m={0.3}/></mesh>)}
        <mesh position={[0,0.32,0.31]} {...SK}><boxGeometry args={[w*0.9,0.02,0.025]}/><M c={STREET.IRON} r={0.5} m={0.3}/></mesh>
        {Array.from({length:Math.round(w/0.5)},(_,i)=><group key={'p'+i}>
          {/* 手すりの内側の鉢植え */}
          <mesh position={[-w*0.38+w*0.76*i/Math.max(1,Math.round(w/0.5)-1),0.09,0.18]} {...SK}><cylinderGeometry args={[0.05,0.04,0.1,12]}/><M c="#c47a52" r={0.9}/></mesh>
          <mesh position={[-w*0.38+w*0.76*i/Math.max(1,Math.round(w/0.5)-1),0.19,0.18]} {...SK}><icosahedronGeometry args={[0.08,1]}/><meshStandardMaterial color={STREET.LEAF[i%3]} roughness={0.85} flatShading/></mesh>
        </group>)}
        {/* つる植物が手すりから垂れる */}
        {Array.from({length:4},(_,i)=><mesh key={'v'+i} position={[-w*0.35+i*w*0.23,0.05,0.33]} scale={[1,1.8,0.6]} {...SK}><icosahedronGeometry args={[0.06,1]}/><meshStandardMaterial color={STREET.LEAF[(i+1)%3]} roughness={0.85} flatShading/></mesh>)}
      </group>}
    </group>;})}
  </group>;};

// 花屋の店先：3段のひな段に鉢、手前に花のバケツ
export const FlowerStand:React.FC<{at?:number[],rotY?:number,w?:number,seed?:number}>=({at=[0,0,0],rotY=0,w=0.9,seed=0})=>{
  const LV=[[0.1,0.42],[0.2,0.28],[0.3,0.14]];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={0.6} at={[0,0,0.2]} h={0.3} o={0.28}/>
    {LV.map(([h,z],i)=><group key={i}>
      <RBox w={w} h={h} d={0.14} r={0.01} at={[0,0,z]} color={i%2?STREET.WOOD:STREET.WOOD2} shadow={false}/>
      {Array.from({length:Math.round(w/0.15)},(_,j)=><FlowerPot key={j} at={[-w/2+0.08+(w-0.16)*j/Math.max(1,Math.round(w/0.15)-1),h,z]} s={0.32} color={STREET.FLOWER[(i*3+j+seed)%5]}/>)}
    </group>)}
    {/* バケツの花（背の高い花束） */}
    {[-1,0,1].map((q,i)=><group key={'b'+i} position={[q*w*0.32,0,0.68]}>
      <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.06,0.05,0.14,14]}/><M c="#9aa3ab" r={0.4} m={0.4}/></mesh>
      {Array.from({length:6},(_,k)=>{const a=k/6*Math.PI*2;return <group key={k} position={[Math.cos(a)*0.025,0.14,Math.sin(a)*0.025]} rotation={[Math.sin(a)*0.25,0,-Math.cos(a)*0.25]}>
        <mesh position={[0,0.09,0]} {...SK}><cylinderGeometry args={[0.004,0.004,0.18,5]}/><M c="#5f9b58"/></mesh>
        <mesh position={[0,0.19,0]} {...SK}><sphereGeometry args={[0.028,10,8]}/><M c={STREET.FLOWER[(i+k+seed)%5]}/></mesh>
      </group>;})}
    </group>)}
  </group>;};

// カフェの丸テーブルと椅子2つ
export const CafeSet:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.4} at={[0,0,0]} h={0.3} round o={0.26}/>
    <mesh position={[0,0.13,0]}><cylinderGeometry args={[0.012,0.012,0.26,8]}/><M c={STREET.IRON}/></mesh>
    <mesh position={[0,0.005,0]} {...SK}><cylinderGeometry args={[0.06,0.07,0.01,16]}/><M c={STREET.IRON}/></mesh>
    <mesh position={[0,0.265,0]}><cylinderGeometry args={[0.11,0.11,0.014,24]}/><M c="#f7f5f0" r={0.5}/></mesh>
    <mesh position={[0.03,0.283,0.02]} {...SK}><cylinderGeometry args={[0.018,0.014,0.03,12]}/><M c="#ffffff" r={0.4}/></mesh>
    {[-1,1].map(q=><group key={q} position={[q*0.2,0,0]} rotation={[0,q*Math.PI/2,0]}>
      <RBox w={0.12} h={0.015} d={0.12} r={0.005} at={[0,0.155,0]} color={STREET.IRON} shadow={false} sink/>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><mesh key={i} position={[x*0.05,0.078,z*0.05]}><cylinderGeometry args={[0.006,0.006,0.155,6]}/><M c={STREET.IRON}/></mesh>)}
      <RBox w={0.12} h={0.13} d={0.012} r={0.005} at={[0,0.17,-0.06]} color={STREET.IRON} shadow={false} sink/>
    </group>)}
  </group>;

// 開いた傘：at は持つ手の位置（人の右手の横あたり）。h は手から傘の頂点まで
export const Umbrella:React.FC<{at?:number[],color?:string,r?:number,h?:number,tilt?:number}>=({at=[0,0,0],color='#d9423b',r=0.26,h=0.34,tilt=0.15})=>
  <group position={at as any} rotation={[tilt,0,-tilt*0.6]} userData={{float:1}}>
    <mesh position={[0,h/2,0]} {...SK}><cylinderGeometry args={[0.005,0.005,h,6]}/><M c="#3b3f4a"/></mesh>
    <mesh position={[0,h-0.06,0]} {...SK}><coneGeometry args={[r,0.12,8,1,true]}/><meshStandardMaterial color={color} side={THREE.DoubleSide} roughness={0.6} flatShading/></mesh>
    <mesh position={[0,h+0.015,0]} {...SK}><sphereGeometry args={[0.01,8,6]}/><M c="#3b3f4a"/></mesh>
  </group>;

// =====================================================================
// 駅の改札（TownKit の人と同じ大きさ）
// =====================================================================
// 改札機の列：n 台。前後は z 方向（人は z 方向に通る）。at は列の中央の床。開いたフラップ open 0〜1
export const TicketGates:React.FC<{at?:number[],n?:number,gap?:number,open?:number}>=({at=[0,0,0],n=5,gap=0.3,open=1})=>
  <group position={at as any}>
    {Array.from({length:n+1},(_,i)=>{const x=(i-n/2)*gap;return <group key={i} position={[x,0,0]}>
      <Shade w={0.1} d={0.52} at={[0,0,0]} h={0.36} o={0.26}/>
      <RBox w={0.08} h={0.34} d={0.5} r={0.02} at={[0,0,0]} color="#e9ecef" shadow={false}/>
      <RBox w={0.085} h={0.04} d={0.5} r={0.015} at={[0,0.34,0]} color="#9aa3ab" shadow={false} sink/>
      {/* 読み取り部（青い板）とランプ */}
      <mesh position={[0,0.385,0.14]} rotation={[-Math.PI/2+0.3,0,0]} {...SK}><planeGeometry args={[0.07,0.09]}/><M c="#4f86c6" r={0.3}/></mesh>
      <mesh position={[0,0.36,-0.2]} {...SK}><sphereGeometry args={[0.012,10,8]}/><M c={i%2?'#7cc47f':'#7cc47f'} r={0.3}/></mesh>
      {/* フラップ（左右に開く） */}
      {i<n&&<mesh position={[0.04+0.05*(1-open)*0.6,0.22,0]} {...SK}><boxGeometry args={[0.1*(1-open)+0.004,0.08,0.02]}/><M c="#d9584a"/></mesh>}
    </group>;})}
  </group>;
// 駅のコンコース：床（白いタイル）、奥の壁、柱、壁の大時計、上の案内板（無地）。奥の壁は z=-D/2
export const Concourse:React.FC<{w?:number,d?:number,h?:number,hour?:number}>=({w=7,d=6,h=2.2,hour=7})=>{
  const ha=-(hour%12)/12*Math.PI*2,ma=-(hour%1)*Math.PI*2;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,0]}><planeGeometry args={[w,d]}/><meshStandardMaterial map={tileTex([w/0.4,d/0.4])} roughness={0.6}/></mesh>
    <mesh position={[0,h/2,-d/2]}><boxGeometry args={[w,h,0.1]}/><meshStandardMaterial map={plasterTex('#eef1f3')} color="#ffffff" roughness={0.9}/></mesh>
    {/* 天井の梁と照明の帯 */}
    {[-2,-1,0,1].map(i=><mesh key={i} position={[0,h,-d/2+0.8+i*1.4+1.2]} userData={{allowSink:true,float:1}}><boxGeometry args={[w,0.08,0.12]}/><M c="#cfd4d9"/></mesh>)}
    {/* 柱 */}
    {[-1,1].map(q=><RBox key={q} w={0.22} h={h} d={0.22} r={0.03} at={[q*w*0.32,0,-d/2+0.6]} color="#e6e9ec"/>)}
    {/* 大時計（奥の壁の中央）：文字盤・12の目盛・針 */}
    <group position={[0,1.45,-d/2+0.055]}>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0.02]}><cylinderGeometry args={[0.36,0.36,0.05,48]}/><M c="#3b3f4a" r={0.4}/></mesh>
      <mesh position={[0,0,0.047]}><circleGeometry args={[0.32,48]}/><M c="#fbf7ef" r={0.6}/></mesh>
      {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*0.27,Math.cos(a)*0.27,0.052]} rotation={[0,0,-a]}><planeGeometry args={[0.018,i%3?0.04:0.07]}/><M c="#3b3f4a"/></mesh>;})}
      <group rotation={[0,0,ha]}><mesh position={[0,0.08,0.057]}><planeGeometry args={[0.03,0.17]}/><M c="#3b3f4a"/></mesh></group>
      <group rotation={[0,0,ma]}><mesh position={[0,0.12,0.061]}><planeGeometry args={[0.018,0.25]}/><M c="#3b3f4a"/></mesh></group>
      <mesh position={[0,0,0.066]}><circleGeometry args={[0.02,16]}/><M c="#d9423b"/></mesh>
    </group>
    {/* 案内板（無地。字は画面に重ねる） */}
    {[-1,1].map(q=><group key={'s'+q} position={[q*1.8,1.75,-d/2+0.07]}>
      <RBox w={1.2} h={0.3} d={0.04} r={0.02} at={[0,0,0]} color="#2f3a4a" shadow={false} sink/>
      <mesh position={[-0.42,0.15,0.022]}><circleGeometry args={[0.08,20]}/><M c={q<0?'#7cc47f':'#f2a65a'}/></mesh>
      <mesh position={[0.12,0.15,0.022]}><planeGeometry args={[0.7,0.05]}/><M c="#e9ecef"/></mesh>
    </group>)}
  </group>;};
