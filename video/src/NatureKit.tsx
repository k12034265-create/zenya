// NatureKit：町の木のバリエーション（TownKit の Tree・Pine・Bush と同じ大きさ。高さ約1.3、人 s≈1.15 の約2倍）
// どれも at は根元（地面）。s で大きさ。影は形を決めた Shade。葉のかたまりは幹に少し刺さる（allowSink）。
//  Sakura      … 桜：濃い幹が横に広がり、薄桃の花のかたまり。fall 0〜1 で花びらが足もとに散る
//  Ginkgo      … イチョウ：たまご形の黄色い木（秋）。color で夏の緑にもできる
//  Maple       … もみじ：赤〜橙の丸い葉の重なり
//  BareTree    … 冬の枯れ木：幹から枝が2段に分かれる（葉なし）
//  Palm        … ヤシ：反った細い幹と、垂れる7枚の葉
//  Willow      … 柳：丸い頭から細い枝が垂れる
//  Birch       … 白樺：白い幹に黒い節、細長い黄緑の葉
//  StreetTree  … 丸く刈った街路樹：まっすぐな幹＋球の葉＋根元の植えます
//  Cypress     … 細い糸杉：細長い濃緑の炎の形
//  Bamboo      … 竹やぶ：節のある細い竹が n 本、上に細い葉
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {Shade} from './SoftKit';
import {TOWN} from './TownKit';
import {lumpGeo} from './ClayBase';

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const TRUNK='#7a5638';
const Mat:React.FC<{c:string,r?:number,flat?:boolean}>=({c,r=0.92,flat=false})=><meshStandardMaterial color={c} roughness={r} flatShading={flat}/>;
// 2点を結ぶ枝（円柱）
const Branch:React.FC<{a:number[],b:number[],r0:number,r1?:number,c?:string}>=({a,b,r0,r1,c=TRUNK})=>{
  const {pos,q,len}=useMemo(()=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const d=B.clone().sub(A);const len=d.length();
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());return {pos:A.clone().add(B).multiplyScalar(0.5),q,len};},[a.join(),b.join()]);
  return <mesh position={pos} quaternion={q} userData={{allowSink:true}}><cylinderGeometry args={[r1??r0*0.7,r0,len,8]}/><Mat c={c} r={0.9}/></mesh>;};
// 葉のかたまり（いびつな球）
const Blob:React.FC<{p:number[],r:number,c:string,sy?:number}>=({p,r,c,sy=1})=><mesh position={p as any} scale={[1,sy,1]} geometry={lumpGeo(Math.round(r*100)/100,Math.round((p[0]*31+p[2]*17)*10))} userData={{allowSink:true}}><Mat c={c}/></mesh>;

// Sakura：桜：濃い幹が横に広がり、薄桃の花のかたまり。fall 0〜1 で花びらが足もとに散る
export const Sakura:React.FC<{at?:number[],s?:number,seed?:number,fall?:number}>=({at=[0,0,0],s=1,seed=0,fall=0})=>{
  const P=['#f7c6d3','#f3b2c4','#fbd9e2'];
  const B=useMemo(()=>Array.from({length:7},(_,i)=>{const a=i/7*Math.PI*2+rnd(seed+i);const d=0.18+rnd(seed*3+i)*0.22;return {p:[Math.cos(a)*d,1.0+rnd(seed*5+i)*0.3,Math.sin(a)*d],r:0.22+rnd(seed*7+i)*0.1,c:P[i%3]};}),[seed]);
  return <group position={at as any} scale={s}>
    <Shade w={1.0} d={1.0} at={[0,0,0]} h={0.8} round o={0.3}/>
    <Branch a={[0,0,0]} b={[0.02,0.62,0]} r0={0.075} r1={0.06} c="#5a3d2e"/>
    {[[-0.32,0.95,0.1],[0.3,1.0,-0.1],[0.05,1.08,0.28]].map((b,i)=><Branch key={i} a={[0.02,0.58,0]} b={b} r0={0.045} r1={0.025} c="#5a3d2e"/>)}
    {B.map((b,i)=><Blob key={i} p={b.p} r={b.r} c={b.c} sy={0.8}/>)}
    {fall>0&&Array.from({length:14},(_,i)=><mesh key={'f'+i} position={[(rnd(seed+i*3)-0.5)*1.2,0.004,(rnd(seed+i*5)-0.5)*1.2]} rotation={[-Math.PI/2,0,rnd(i)*3]} userData={{lintSkip:true}}><circleGeometry args={[0.035,6]}/><meshStandardMaterial color="#f7c6d3" transparent opacity={fall} depthWrite={false}/></mesh>)}
  </group>;};

// Ginkgo：イチョウ：たまご形の黄色い木（秋）。color で夏の緑にもできる
export const Ginkgo:React.FC<{at?:number[],s?:number,seed?:number,color?:string}>=({at=[0,0,0],s=1,seed=0,color='#f2c230'})=><group position={at as any} scale={s}>
  <Shade w={0.7} d={0.7} at={[0,0,0]} h={0.9} round o={0.3}/>
  <Branch a={[0,0,0]} b={[0,0.75,0]} r0={0.065} r1={0.045}/>
  <mesh position={[0,1.08,0]} scale={[0.42,0.62,0.42]} userData={{allowSink:true}}><icosahedronGeometry args={[1,5]}/><Mat c={color}/></mesh>
  {[[0.2,0.85,0.18],[-0.22,0.95,-0.1],[0.05,1.35,-0.15]].map((p,i)=><Blob key={i} p={p} r={0.2} c={i===1?'#e8b020':'#f7d050'}/>)}
</group>;

// Maple：もみじ：赤〜橙の丸い葉の重なり
export const Maple:React.FC<{at?:number[],s?:number,seed?:number,autumn?:number}>=({at=[0,0,0],s=1,seed=0,autumn=1})=>{
  const C=autumn>0.5?['#d9482f','#e8742c','#c93a3a','#f09a3a']:['#6aa65a','#7cb868','#5a9a50','#8cc070'];
  const B=useMemo(()=>Array.from({length:6},(_,i)=>({p:[(rnd(seed*7+i)-0.5)*0.5,0.95+rnd(seed*3+i)*0.4,(rnd(seed*5+i)-0.5)*0.45],r:0.2+rnd(seed*11+i)*0.1})),[seed]);
  return <group position={at as any} scale={s}>
    <Shade w={0.9} d={0.9} at={[0,0,0]} h={0.8} round o={0.3}/>
    <Branch a={[0,0,0]} b={[0,0.7,0]} r0={0.06} r1={0.04}/>
    <Branch a={[0,0.55,0]} b={[0.22,0.9,0.05]} r0={0.03} r1={0.018}/><Branch a={[0,0.6,0]} b={[-0.2,0.95,-0.05]} r0={0.03} r1={0.018}/>
    {B.map((b,i)=><Blob key={i} p={b.p} r={b.r} c={C[i%4]}/>)}
  </group>;};

// BareTree：冬の枯れ木：幹から枝が2段に分かれる（葉なし）
export const BareTree:React.FC<{at?:number[],s?:number,seed?:number,snow?:boolean}>=({at=[0,0,0],s=1,seed=0,snow=false})=>{
  const br=useMemo(()=>{const o:{a:number[],b:number[],r:number}[]=[];const top=[0,0.75,0];
    for(let i=0;i<4;i++){const ang=i/4*Math.PI*2+rnd(seed+i)*0.6;const b=[Math.cos(ang)*0.3,1.05+rnd(seed*3+i)*0.15,Math.sin(ang)*0.3];o.push({a:top,b,r:0.03});
      for(let j=0;j<2;j++){const a2=ang+(j?0.5:-0.5);o.push({a:b,b:[b[0]+Math.cos(a2)*0.17,b[1]+0.2+rnd(seed*7+i*2+j)*0.1,b[2]+Math.sin(a2)*0.17],r:0.014});}}
    return o;},[seed]);
  return <group position={at as any} scale={s}>
    <Shade w={0.7} d={0.7} at={[0,0,0]} h={0.6} round o={0.25}/>
    <Branch a={[0,0,0]} b={[0,0.78,0]} r0={0.065} r1={0.04} c="#6b5444"/>
    {br.map((b,i)=><Branch key={i} a={b.a} b={b.b} r0={b.r} r1={b.r*0.55} c="#6b5444"/>)}
    {snow&&br.filter((_,i)=>i%3===0).map((b,i)=><mesh key={'s'+i} position={[b.b[0],b.b[1]+0.012,b.b[2]]} userData={{allowSink:true}}><sphereGeometry args={[0.035,8,6]}/><meshStandardMaterial color="#f4f6fa"/></mesh>)}
  </group>;};

// Palm：ヤシ：反った細い幹と、垂れる7枚の葉
export const Palm:React.FC<{at?:number[],s?:number,seed?:number,sway?:number}>=({at=[0,0,0],s=1,seed=0,sway=0})=>{
  const pts=[[0,0,0],[0.05,0.4,0],[0.14,0.8,0],[0.26,1.2,0]];
  return <group position={at as any} scale={s}>
    <Shade w={0.7} d={0.7} at={[0.15,0,0]} h={0.8} round o={0.28}/>
    {pts.slice(1).map((p,i)=><Branch key={i} a={pts[i]} b={p} r0={0.06-i*0.008} r1={0.05-i*0.008} c="#a07a52"/>)}
    <group position={[0.26,1.22,0]} rotation={[0,0,sway*0.06]}>
      {Array.from({length:7},(_,i)=>{const a=i/7*Math.PI*2+seed;return <group key={i} rotation={[0,a,0]}>
        <mesh position={[0.28,-0.08,0]} rotation={[0,0,-0.45]} scale={[1,0.12,0.32]} userData={{allowSink:true}}><sphereGeometry args={[0.3,10,6]}/><Mat c={i%2?'#4f9a4a':'#62ad55'}/></mesh></group>;})}
      {[0,1,2].map(i=><mesh key={'c'+i} position={[Math.cos(i*2.1)*0.05,-0.05,Math.sin(i*2.1)*0.05]} userData={{allowSink:true}}><sphereGeometry args={[0.04,8,6]}/><Mat c="#6b4a2a"/></mesh>)}
    </group>
  </group>;};

// Willow：柳：丸い頭から細い枝が垂れる
export const Willow:React.FC<{at?:number[],s?:number,seed?:number,sway?:number}>=({at=[0,0,0],s=1,seed=0,sway=0})=><group position={at as any} scale={s}>
  <Shade w={1.0} d={1.0} at={[0,0,0]} h={0.8} round o={0.3}/>
  <Branch a={[0,0,0]} b={[0,0.85,0]} r0={0.07} r1={0.05} c="#6b5444"/>
  <Blob p={[0,1.1,0]} r={0.34} c="#8cbf6a" sy={0.7}/>
  {Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;const r=0.3+rnd(seed+i)*0.06;const L=0.55+rnd(seed*3+i)*0.25;
    return <mesh key={i} position={[Math.cos(a)*r,1.05-L/2,Math.sin(a)*r]} rotation={[Math.sin(a)*sway*0.05,0,-Math.cos(a)*sway*0.05]} userData={{allowSink:true,float:true}}><cylinderGeometry args={[0.03,0.012,L,5]}/><Mat c={i%2?'#9ccc72':'#7fb560'}/></mesh>;})}
</group>;

// Birch：白樺：白い幹に黒い節、細長い黄緑の葉
export const Birch:React.FC<{at?:number[],s?:number,seed?:number}>=({at=[0,0,0],s=1,seed=0})=><group position={at as any} scale={s}>
  <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.9} round o={0.28}/>
  <Branch a={[0,0,0]} b={[0.03,1.0,0]} r0={0.045} r1={0.032} c="#eeeae2"/>
  {[0.2,0.38,0.55,0.72].map((y,i)=><mesh key={i} position={[0.004*i,y,0]} rotation={[0,i,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.045-y*0.012,0.045-y*0.012,0.025,8,1,false,0,Math.PI*0.7]}/><meshStandardMaterial color="#2f2a26" side={THREE.DoubleSide}/></mesh>)}
  {[[0,1.15,0],[0.12,0.95,0.08],[-0.12,1.0,-0.06]].map((p,i)=><mesh key={'l'+i} position={p as any} scale={[0.2,0.32,0.2]} userData={{allowSink:true}}><icosahedronGeometry args={[1,1]}/><Mat c={['#a8cf6a','#bcd97a','#94c25e'][i]}/></mesh>)}
</group>;

// StreetTree：丸く刈った街路樹：まっすぐな幹＋球の葉＋根元の植えます
export const StreetTree:React.FC<{at?:number[],s?:number,color?:string}>=({at=[0,0,0],s=1,color='#5f9b58'})=><group position={at as any} scale={s}>
  <Shade w={0.5} d={0.5} at={[0,0,0]} h={0.8} round o={0.28}/>
  {/* 植えます（石のふち＋土） */}
  <mesh position={[0,0.025,0]}><boxGeometry args={[0.36,0.05,0.36]}/><meshStandardMaterial color="#b9b2a6" roughness={0.9}/></mesh>
  <mesh position={[0,0.054,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.28,0.28]}/><meshStandardMaterial color="#5a4636"/></mesh>
  <Branch a={[0,0.05,0]} b={[0,0.8,0]} r0={0.035} r1={0.028}/>
  <mesh position={[0,0.98,0]} userData={{allowSink:true}}><icosahedronGeometry args={[0.28,5]}/><Mat c={color}/></mesh>
</group>;

// Cypress：細い糸杉：細長い濃緑の炎の形
export const Cypress:React.FC<{at?:number[],s?:number}>=({at=[0,0,0],s=1})=><group position={at as any} scale={s}>
  <Shade w={0.4} d={0.4} at={[0,0,0]} h={1.0} round o={0.28}/>
  <Branch a={[0,0,0]} b={[0,0.2,0]} r0={0.04}/>
  <mesh position={[0,0.82,0]} scale={[0.17,0.7,0.17]} userData={{allowSink:true}}><sphereGeometry args={[1,12,10]}/><Mat c="#2f6a45"/></mesh>
  <mesh position={[0,1.45,0]} userData={{allowSink:true}}><coneGeometry args={[0.1,0.3,10]}/><Mat c="#2f6a45"/></mesh>
</group>;

// Bamboo：竹やぶ：節のある細い竹が n 本、上に細い葉
export const Bamboo:React.FC<{at?:number[],s?:number,n?:number,seed?:number,sway?:number}>=({at=[0,0,0],s=1,n=7,seed=0,sway=0})=>{
  const C=useMemo(()=>Array.from({length:n},(_,i)=>({x:(rnd(seed+i)-0.5)*0.45,z:(rnd(seed*3+i)-0.5)*0.45,h:1.2+rnd(seed*5+i)*0.5})),[n,seed]);
  return <group position={at as any} scale={s}>
    <Shade w={0.7} d={0.7} at={[0,0,0]} h={1.0} round o={0.25}/>
    {C.map((c,i)=><group key={i} position={[c.x,0,c.z]} rotation={[0,0,sway*0.03*(i%2?1:-1)]}>
      <mesh position={[0,c.h/2,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.026,c.h,8]}/><Mat c="#7fae4e" r={0.6} flat={false}/></mesh>
      {Array.from({length:Math.floor(c.h/0.3)},(_,k)=><mesh key={k} position={[0,0.3*(k+1),0]} userData={{allowSink:true}}><torusGeometry args={[0.025,0.006,5,10]} /><Mat c="#5f8a3a"/></mesh>)}
      {[0,1,2].map(k=><mesh key={'l'+k} position={[Math.cos(k*2.1+i)*0.08,c.h-0.05-k*0.12,Math.sin(k*2.1+i)*0.08]} rotation={[0,k*2.1+i,0.6]} scale={[1,0.12,0.35]} userData={{allowSink:true}}><sphereGeometry args={[0.12,8,5]}/><Mat c="#6fae52"/></mesh>)}
    </group>)}
  </group>;};

export const TREE_KINDS=['Sakura','Ginkgo','Maple','BareTree','Palm','Willow','Birch','StreetTree','Cypress','Bamboo'];
