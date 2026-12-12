// KeyKit：鍵の付け替えの回（ep26〜）で足りなかった部品。目録で探して無かった物だけ。
// - CalendarStand：通りに立てる「日めくりの台」（既存 DeskCalendar を大きな木の台座に載せる）。flip でいちばん上の紙がめくれる。blank で紙が白紙
// - KeyMold：鍵の型の板（金属の板に、鍵の形の切り抜きが並ぶ）。hi で縁が赤く光る
// - KeyCrate：外した古い鍵を入れる木箱（中に鍵が n 本）
// 既存の部品（DeskCalendar・Key・RBox）を組み合わせて作る。発光は弱め。
import React from 'react';
import * as THREE from 'three';
import {DeskCalendar} from './IdeaKit';
import {Key} from './StoryKit';
import {RBox} from './SoftKit';

const WOOD='#a8794f',WOOD2='#8a5f3e',STEEL='#b9bec6',STEEL2='#8d939c',RED='#e0463c';

// 通りに立てる日めくりの台：木の台座の上に DeskCalendar（flip でめくれる）
export const CalendarStand:React.FC<{at?:number[],rotY?:number,s?:number,flip?:number,post?:number}>=({at=[0,0,0],rotY=0,s=1,flip=0,post=0.22})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.22} h={0.03} d={0.16} r={0.01} at={[0,0,0]} color={WOOD2} shadow={false}/>
    <RBox w={0.05} h={post} d={0.05} r={0.01} at={[0,0.03,0]} color={WOOD} shadow={false} sink/>
    <RBox w={0.4} h={0.03} d={0.2} r={0.01} at={[0,0.03+post,0]} color={WOOD2} shadow={false} sink/>
    <group position={[0,0.06+post,0]}><DeskCalendar s={1.2} flip={flip}/></group>
  </group>;

// 鍵の形の切り抜き（板の面に暗い形を描く）
const keyShape=()=>{const s=new THREE.Shape();s.absarc(0,0.12,0.05,0,Math.PI*2,false);
  const h=new THREE.Path();h.absarc(0,0.12,0.02,0,Math.PI*2,true);s.holes.push(h);return s;};
const KeyHole:React.FC<{x:number,y:number}>=({x,y})=>{const ring=React.useMemo(()=>new THREE.ShapeGeometry(keyShape(),24),[]);
  return <group position={[x,y,0.0125]}>
    <mesh geometry={ring}><meshStandardMaterial color="#4a4f58" roughness={0.6}/></mesh>
    <mesh position={[0,0.01,0]}><planeGeometry args={[0.022,0.17]}/><meshStandardMaterial color="#4a4f58" roughness={0.6}/></mesh>
    {[-0.02,0.02,-0.055].map((yy,i)=><mesh key={i} position={[0.018,yy,0]}><planeGeometry args={[0.022,0.02]}/><meshStandardMaterial color="#4a4f58" roughness={0.6}/></mesh>)}
  </group>;};
// 鍵の型の板：金属の板に鍵の形の切り抜き4つ。hi で縁が赤く光る
export const KeyMold:React.FC<{at?:number[],rotY?:number,s?:number,hi?:number,tilt?:number}>=({at=[0,0,0],rotY=0,s=1,hi=0,tilt=0.12})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <group rotation={[-tilt,0,0]}>
      {hi>0.01&&<mesh position={[0,0.27,-0.01]}><boxGeometry args={[0.45,0.61,0.01]}/><meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.7*hi} roughness={0.5}/></mesh>}
      <RBox w={0.4} h={0.56} d={0.025} r={0.015} at={[0,0,0]} color={STEEL} rough={0.35} shadow={false} sink/>
      {[[-0.1,0.33],[0.1,0.33],[-0.1,0.1],[0.1,0.1]].map(([x,y],i)=><KeyHole key={i} x={x} y={y}/>)}
      {[[-0.17,0.52],[0.17,0.52],[-0.17,0.03],[0.17,0.03]].map(([x,y],i)=><mesh key={i} position={[x,y,0.0126]}><circleGeometry args={[0.012,12]}/><meshStandardMaterial color={STEEL2}/></mesh>)}
    </group>
  </group>;

// 外した古い鍵を入れる木箱（中に鍵 n 本と鍵の山）
export const KeyCrate:React.FC<{at?:number[],rotY?:number,s?:number,n?:number}>=({at=[0,0,0],rotY=0,s=1,n=4})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <RBox w={0.5} h={0.04} d={0.34} r={0.01} at={[0,0,0]} color={WOOD2} shadow={false}/>
    {[[0,0.17,1],[0,-0.17,1]].map(([x,z],i)=><RBox key={'a'+i} w={0.5} h={0.2} d={0.03} r={0.008} at={[x,0.04,z]} color={WOOD} shadow={false} sink/>)}
    {[-0.235,0.235].map((x,i)=><RBox key={'b'+i} w={0.03} h={0.2} d={0.34} r={0.008} at={[x,0.04,0]} color={WOOD} shadow={false} sink/>)}
    {Array.from({length:n},(_,i)=><group key={i} position={[-0.16+(i%4)*0.1,0.2+Math.floor(i/4)*0.02,-0.06+(i%3)*0.06]} rotation={[-1.35,0.5*i,0.2]}><Key s={0.14}/></group>)}
    {/* 箱の中を鍵の山で満たす（金色の小さな山） */}
    <mesh position={[0,0.13,0]} scale={[1,0.35,0.7]}><sphereGeometry args={[0.2,18,12]}/><meshStandardMaterial color="#c9a24a" roughness={0.45} metalness={0.4}/></mesh>
  </group>;
