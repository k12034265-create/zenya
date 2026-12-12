// 建物の中身の部品キット（InteriorKit）— 教室・店・病院・研究室・駅・住まいの内側
// 黒板、ロッカー、受付、陳列棚、エレベーター、実験台、顕微鏡、ピアノ、洗濯機、カーテン、天井灯、スクリーン、改札、エスカレーター、コーヒーマシン、衣装だんす、本棚つき机など
// 大きさは実寸（m）。人と並べるときは Person/Sitter を s=PERSON_S(2.6) にする。at は底の中心。影は Shade、角は丸める（RBox）。文字は3Dに書かない
import React from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {ROOM} from './RoomKit';
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
type P={at?:number[],rotY?:number};
const G:React.FC<P&{children:any,float?:boolean}>=({at=[0,0,0],rotY=0,children,float})=><group position={at as any} rotation={[0,rotY,0]} userData={float?{float:1}:{}}>{children}</group>;
const Mat=(c:string,r=0.7,m=0)=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;

// 黒板：木の枠・緑の板・チョーク受け・チョークの線・黒板消し
export const Blackboard:React.FC<P&{w?:number,h?:number,lines?:number}>=({at,rotY,w=2.6,h=1.15,lines=4})=><G at={at} rotY={rotY}>
  <RBox w={w+0.1} h={h+0.1} d={0.05} r={0.01} at={[0,1.0,0]} color={ROOM.WOOD2} shadow={false}/>
  <RBox w={w} h={h} d={0.02} r={0.006} at={[0,1.05,0.03]} color="#3f6a56" shadow={false}/>
  <RBox w={w+0.1} h={0.04} d={0.09} r={0.01} at={[0,0.94,0.045]} color={ROOM.WOOD2} shadow={false}/>
  {Array.from({length:lines},(_,i)=><RBox key={i} w={w*(0.25+rnd(i+3)*0.45)} h={0.012} d={0.003} r={0.002} at={[-w/2+0.2+w*0.12*0,1.05+h-0.25-i*0.2,0.043]} color="#eef2ee" shadow={false}/>)}
  <RBox w={0.12} h={0.04} d={0.05} r={0.008} at={[w/2-0.3,1.02,0.075]} color="#e9e3d2" shadow={false}/>
  </G>;
// ロッカー：金属の扉が並ぶ（通気口と取っ手つき）
export const LockerRow:React.FC<P&{n?:number,colors?:string[]}>=({at,rotY,n=5,colors=['#6a8fb5','#6a8fb5','#d9a441','#6a8fb5','#6a8fb5']})=><G at={at} rotY={rotY}>
  <Shade w={n*0.4+0.1} d={0.5} at={[0,0,0]} h={1.8} o={0.28}/>
  {Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)*0.4;return <group key={i}>
    <RBox w={0.39} h={1.8} d={0.45} r={0.01} at={[x,0,0]} color={colors[i%colors.length]} shadow={false}/>
    {[0,1,2].map(k=><RBox key={k} w={0.24} h={0.012} d={0.004} r={0.002} at={[x,1.45+k*0.035,0.228]} color="#3f4a57" shadow={false}/>)}
    <RBox w={0.025} h={0.12} d={0.025} r={0.008} at={[x+0.12,0.95,0.235]} color="#e8e8e8" shadow={false}/></group>;})}
  </G>;
// 受付カウンター：前面パネルと天板、呼び出しベル、小さなモニター
export const ReceptionCounter:React.FC<P&{w?:number,color?:string}>=({at,rotY,w=2.4,color='#e9e4da'})=><G at={at} rotY={rotY}>
  <Shade w={w+0.1} d={0.9} at={[0,0,0]} h={1.1} o={0.28}/>
  <RBox w={w} h={1.0} d={0.6} r={0.03} at={[0,0,0]} color={color} shadow={false}/>
  <RBox w={w+0.1} h={0.05} d={0.72} r={0.02} at={[0,1.0,0.03]} color={ROOM.WOOD2} shadow={false}/>
  <RBox w={w*0.9} h={0.35} d={0.015} r={0.01} at={[0,0.35,0.305]} color="#6a8fb5" shadow={false}/>
  <mesh position={[0.6,1.05,0.12]} {...SK}><sphereGeometry args={[0.045,16,10,0,Math.PI*2,0,Math.PI/2]}/>{Mat('#d9b25a',0.4,0.5)}</mesh>
  <RBox w={0.32} h={0.22} d={0.03} r={0.01} at={[-0.5,1.15,-0.1]} color="#2b2e34" shadow={false}/><RBox w={0.06} h={0.1} d={0.06} r={0.01} at={[-0.5,1.05,-0.1]} color="#4a4f57" shadow={false}/>
  </G>;
// 陳列棚：支柱と板に、色とりどりの箱と缶が並ぶ
export const StoreShelf:React.FC<P&{w?:number,h?:number,seed?:number,rows?:number}>=({at,rotY,w=1.6,h=1.8,seed=1,rows=4})=><G at={at} rotY={rotY}>
  <Shade w={w+0.1} d={0.5} at={[0,0,0]} h={h} o={0.26}/>
  <RBox w={w} h={h} d={0.03} r={0.005} at={[0,0,-0.2]} color="#dcd8cf" shadow={false}/>
  {[-1,1].map(s=><RBox key={s} w={0.04} h={h} d={0.45} r={0.008} at={[s*(w/2),0,0]} color="#8d949c" shadow={false}/>)}
  {Array.from({length:rows},(_,r)=>{const y=0.15+r*((h-0.3)/rows);return <group key={r}>
    <RBox w={w} h={0.03} d={0.42} r={0.006} at={[0,y,0]} color="#b9bec4" shadow={false}/>
    {Array.from({length:Math.floor(w/0.14)},(_,i)=>{const x=-w/2+0.1+i*0.14;const k=rnd(seed*13+r*17+i);const cyl=k>0.55;const col=['#d9423b','#e6b53c','#3f8fb5','#5d9a5a','#c26a3a','#f2efe8','#7a5a8f'][Math.floor(rnd(seed*7+r*5+i)*7)];
      return cyl?<mesh key={i} position={[x,y+0.03+0.07,0.02]} {...SK}><cylinderGeometry args={[0.04,0.04,0.14,12]}/>{Mat(col,0.5)}</mesh>:<RBox key={i} w={0.1} h={0.1+k*0.08} d={0.08} r={0.008} at={[x,y+0.03,0.02]} color={col} shadow={false} sink/>;})}</group>;})}
  </G>;
// エレベーターの扉：金属の2枚扉・枠・呼び出しボタン・階数表示（色だけ）
export const ElevatorDoor:React.FC<P&{open?:number}>=({at,rotY,open=0})=><G at={at} rotY={rotY}>
  <RBox w={1.5} h={2.3} d={0.08} r={0.01} at={[0,0,-0.04]} color="#c8ccd2" shadow={false}/>
  {[-1,1].map(s=><RBox key={s} w={0.55} h={2.1} d={0.04} r={0.006} at={[s*(0.29+open*0.45),0.0,0.01]} color="#a9aeb6" shadow={false}/>)}
  <RBox w={0.4} h={0.12} d={0.02} r={0.006} at={[0,2.2,0.03]} color="#2b2e34" shadow={false}/><RBox w={0.1} h={0.05} d={0.01} r={0.004} at={[0,2.235,0.045]} color="#e6733b" shadow={false}/>
  <RBox w={0.1} h={0.22} d={0.03} r={0.012} at={[0.95,0.95,0.0]} color="#8d949c" shadow={false}/><mesh position={[0.95,1.1,0.02]} {...SK}><sphereGeometry args={[0.018,10,8]}/>{Mat('#e6b53c',0.4)}</mesh><mesh position={[0.95,1.02,0.02]} {...SK}><sphereGeometry args={[0.018,10,8]}/>{Mat('#e6b53c',0.4)}</mesh>
  </G>;
// 実験台：天板・引き出し・ビーカーやフラスコ・試験管立て
export const LabBench:React.FC<P&{w?:number}>=({at,rotY,w=2.2})=><G at={at} rotY={rotY}>
  <Shade w={w+0.1} d={0.9} at={[0,0,0]} h={0.95} o={0.28}/>
  <RBox w={w} h={0.9} d={0.75} r={0.02} at={[0,0,0]} color="#e4e1d8" shadow={false}/>
  <RBox w={w+0.06} h={0.045} d={0.8} r={0.01} at={[0,0.9,0]} color="#4a5058" shadow={false}/>
  {[-1,0,1].map(i=><RBox key={i} w={w/3-0.06} h={0.3} d={0.01} r={0.004} at={[i*w/3,0.5,0.38]} color="#c9c5bb" shadow={false}/>)}
  {[[-0.7,'#5aa8d8'],[-0.45,'#d9423b'],[0.5,'#6fae6a']].map(([x,c]:any,i)=><group key={i} position={[x,0.945,0.05]}><mesh position={[0,0.06,0]} {...SK}><cylinderGeometry args={[0.05,0.07,0.12,16]}/>{Mat('#e8f1f4',0.2)}</mesh><mesh position={[0,0.04,0]} {...SK}><cylinderGeometry args={[0.046,0.064,0.07,16]}/>{Mat(c,0.3)}</mesh></group>)}
  <group position={[0.15,0.945,0.0]}>{[-0.07,0,0.07].map((x,i)=><mesh key={i} position={[x,0.07,0]} {...SK}><cylinderGeometry args={[0.014,0.014,0.14,10]}/>{Mat(['#d9423b','#e6b53c','#3f8fb5'][i],0.3)}</mesh>)}<RBox w={0.22} h={0.02} d={0.07} r={0.006} at={[0,0.06,0]} color="#b08a5a" shadow={false}/></group>
  </G>;
// 顕微鏡
export const Microscope:React.FC<P&{s?:number}>=({at,rotY,s=1})=><G at={at} rotY={rotY}><group scale={s}>
  <RBox w={0.16} h={0.025} d={0.22} r={0.008} at={[0,0,0]} color="#2b2e34" shadow={false}/>
  <RBox w={0.035} h={0.22} d={0.04} r={0.01} at={[0,0.025,-0.07]} color="#e8e6e0" shadow={false}/>
  <mesh position={[0,0.2,-0.02]} rotation={[0.5,0,0]} {...SK}><cylinderGeometry args={[0.022,0.022,0.14,12]}/>{Mat('#2b2e34',0.4,0.3)}</mesh>
  <RBox w={0.1} h={0.01} d={0.09} r={0.004} at={[0,0.1,0.02]} color="#8d949c" shadow={false}/></group></G>;
// 衣装だんす：2枚扉・取っ手・脚
export const Wardrobe:React.FC<P&{w?:number,color?:string}>=({at,rotY,w=1.1,color=ROOM.WOOD})=><G at={at} rotY={rotY}>
  <Shade w={w+0.1} d={0.7} at={[0,0,0]} h={1.9} o={0.28}/>
  <RBox w={w} h={1.9} d={0.55} r={0.02} at={[0,0,0]} color={color} shadow={false}/>
  {[-1,1].map(s=><RBox key={s} w={w/2-0.04} h={1.7} d={0.015} r={0.006} at={[s*w/4,0.1,0.28]} color={ROOM.WOOD2} shadow={false}/>)}
  {[-1,1].map(s=><RBox key={s} w={0.02} h={0.18} d={0.02} r={0.006} at={[s*0.05,0.95,0.3]} color="#d9b25a" shadow={false}/>)}
  </G>;
// アップライトピアノ：本体・白鍵・黒鍵・いす
export const Piano:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <Shade w={1.7} d={0.8} at={[0,0,0]} h={1.2} o={0.3}/>
  <RBox w={1.5} h={1.15} d={0.55} r={0.03} at={[0,0.05,-0.05]} color="#2b2e34" shadow={false}/>
  <RBox w={1.5} h={0.05} d={0.3} r={0.01} at={[0,0.7,0.2]} color="#2b2e34" shadow={false}/>
  {Array.from({length:14},(_,i)=><RBox key={i} w={0.098} h={0.02} d={0.2} r={0.004} at={[-0.65+i*0.1,0.75,0.2]} color="#f5f2ea" shadow={false}/>)}
  {[0,1,3,4,5,7,8,10,11,12].map(i=><RBox key={i} w={0.055} h={0.025} d={0.12} r={0.004} at={[-0.6+i*0.1,0.77,0.15]} color="#1c1e22" shadow={false}/>)}
  <RBox w={0.5} h={0.05} d={0.3} r={0.01} at={[0,0.44,0.85]} color={ROOM.WOOD2} shadow={false}/>{[[-0.2,-0.12],[0.2,-0.12],[-0.2,0.12],[0.2,0.12]].map(([x,z],i)=><RBox key={i} w={0.03} h={0.44} d={0.03} r={0.008} at={[x,0,0.85+z]} color={ROOM.WOOD2} shadow={false}/>)}
  </G>;
// 洗濯機：箱・丸い窓・つまみ
export const WashingMachine:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <Shade w={0.7} d={0.7} at={[0,0,0]} h={0.9} o={0.26}/>
  <RBox w={0.6} h={0.85} d={0.6} r={0.03} at={[0,0,0]} color="#f2f0ea" shadow={false}/>
  <mesh position={[0,0.42,0.305]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.2,0.2,0.03,28]}/>{Mat('#9aa7b0',0.3,0.3)}</mesh>
  <mesh position={[0,0.42,0.322]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.15,0.15,0.01,28]}/>{Mat('#cfe3ee',0.15)}</mesh>
  {[-0.18,-0.08].map((x,i)=><mesh key={i} position={[x,0.76,0.305]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.025,0.025,0.02,12]}/>{Mat('#6a6f77',0.4)}</mesh>)}
  </G>;
// カーテン：ひだ（縦の細い板を少しずらす）とレール
export const Curtain:React.FC<P&{w?:number,h?:number,color?:string}>=({at,rotY,w=1.0,h=2.2,color='#d9a05a'})=><G at={at} rotY={rotY} float>
  <RBox w={w+0.1} h={0.03} d={0.04} r={0.01} at={[0,h,0]} color="#8d949c" shadow={false}/>
  {Array.from({length:Math.round(w/0.09)},(_,i)=><RBox key={i} w={0.09} h={h-0.1} d={0.03} r={0.012} at={[-w/2+0.05+i*0.09,0.08,(i%2)*0.035]} color={color} shadow={false} sink/>)}
  </G>;
// 天井灯：丸い蛍光灯風の円盤（天井に付ける。ぶら下げるときは吊り棒つき）
export const CeilingLight:React.FC<P&{drop?:number,r?:number}>=({at,rotY,drop=0.4,r=0.35})=><G at={at} rotY={rotY} float>
  {drop>0&&<mesh position={[0,-drop/2,0]} {...SK}><cylinderGeometry args={[0.01,0.01,drop,6]}/>{Mat('#6a6f77')}</mesh>}
  <mesh position={[0,-drop,0]} {...SK}><cylinderGeometry args={[r,r,0.06,28]}/>{Mat('#f7f2e2',0.5)}</mesh>
  <mesh position={[0,-drop-0.032,0]} rotation={[Math.PI/2,0,0]} {...SK}><circleGeometry args={[r*0.88,28]}/><meshBasicMaterial color="#fff4cf" toneMapped={false}/></mesh>
  </G>;
// プロジェクタースクリーン：巻き上げ棒・白い幕・投影機
export const ProjectorScreen:React.FC<P&{w?:number,h?:number}>=({at,rotY,w=2.2,h=1.4})=><G at={at} rotY={rotY} float>
  <RBox w={w+0.1} h={0.06} d={0.08} r={0.02} at={[0,2.2,0]} color="#4a5058" shadow={false}/>
  <RBox w={w} h={h} d={0.01} r={0.004} at={[0,2.2-h,0.02]} color="#f5f3ee" shadow={false}/>
  <RBox w={w+0.04} h={0.03} d={0.03} r={0.008} at={[0,2.2-h-0.03,0.025]} color="#4a5058" shadow={false}/>
  </G>;
// 改札：左右の本体・フラップ・青い読み取り面
export const TicketGate:React.FC<P&{n?:number}>=({at,rotY,n=2})=><G at={at} rotY={rotY}>
  {Array.from({length:n+1},(_,i)=>{const x=(i-n/2)*0.65;return <group key={i}><Shade w={0.3} d={0.9} at={[x,0,0]} h={1.0} o={0.26}/><RBox w={0.22} h={1.0} d={0.8} r={0.03} at={[x,0,0]} color="#d9dde2" shadow={false}/><RBox w={0.12} h={0.04} d={0.18} r={0.01} at={[x,1.0,0.15]} color="#3f8fb5" shadow={false}/></group>;})}
  {Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)*0.65;return <RBox key={i} w={0.2} h={0.01} d={0.18} r={0.004} at={[x-0.12,0.85,0.2]} color="#e6733b" shadow={false}/>;})}
  </G>;
// エスカレーター：斜めの踏み板・手すり
export const Escalator:React.FC<P&{len?:number,rise?:number}>=({at,rotY,len=4,rise=2.6})=>{const n=Math.round(len/0.3);const a=Math.atan2(rise,len);const L=Math.hypot(len,rise);
  return <G at={at} rotY={rotY}>
  {Array.from({length:n},(_,i)=>{const f=(i+0.5)/n;return <RBox key={i} w={0.8} h={0.05} d={0.3} r={0.008} at={[0,rise*f-0.03,-len/2+len*f]} color={i%2?'#9aa0a8':'#7d838b'} shadow={false}/>;})}
  {[-1,1].map(s=><group key={s}>
    <mesh position={[s*0.46,rise/2+0.22,0]} rotation={[-a,0,0]} {...SK}><boxGeometry args={[0.06,0.5,L]}/>{Mat('#c9ced6',0.5,0.3)}</mesh>
    <mesh position={[s*0.46,rise/2+0.52,0]} rotation={[-a,0,0]} {...SK}><boxGeometry args={[0.09,0.05,L+0.1]}/>{Mat('#2b2e34',0.6)}</mesh></group>)}
  </G>;};
// コーヒーマシン：本体・注ぎ口・カップ・受け皿
export const CoffeeMachine:React.FC<P&{s?:number}>=({at,rotY,s=1})=><G at={at} rotY={rotY}><group scale={s}>
  <RBox w={0.3} h={0.38} d={0.34} r={0.02} at={[0,0,0]} color="#2b2e34" shadow={false}/>
  <RBox w={0.12} h={0.04} d={0.1} r={0.01} at={[0,0.24,0.14]} color="#8d949c" shadow={false}/>
  <RBox w={0.24} h={0.015} d={0.14} r={0.005} at={[0,0.03,0.2]} color="#6a6f77" shadow={false}/>
  <mesh position={[0,0.075,0.2]} {...SK}><cylinderGeometry args={[0.032,0.026,0.06,14]}/>{Mat('#f2efe8',0.5)}</mesh>
  <mesh position={[0.1,0.3,0.17]} {...SK}><sphereGeometry args={[0.014,10,8]}/>{Mat('#6fae6a',0.4)}</mesh></group></G>;
// 病院の受診室の道具：診察台と聴診器の台つき衝立
export const ExamBed:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <Shade w={0.8} d={2.0} at={[0,0,0]} h={0.8} o={0.26}/>
  <RBox w={0.7} h={0.5} d={1.9} r={0.03} at={[0,0,0]} color="#e9eef0" shadow={false}/>
  <RBox w={0.66} h={0.08} d={1.8} r={0.04} at={[0,0.5,0]} color="#6fb0b8" shadow={false}/>
  <RBox w={0.5} h={0.07} d={0.3} r={0.03} at={[0,0.58,-0.7]} color="#f5f3ee" shadow={false}/>
  </G>;
// 机と本棚つきの書斎ブロック（机・モニター・本棚をひとまとめ）
export const StudyCorner:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <RBox w={1.4} h={0.045} d={0.65} r={0.01} at={[0,0.72,0]} color={ROOM.WOOD} shadow={false}/>
  {[[-0.65,-0.28],[0.65,-0.28],[-0.65,0.28],[0.65,0.28]].map(([x,z],i)=><RBox key={i} w={0.04} h={0.72} d={0.04} r={0.008} at={[x,0,z]} color={ROOM.WOOD2} shadow={false}/>)}
  <RBox w={0.5} h={0.3} d={0.025} r={0.01} at={[0,0.88,-0.15]} color="#2b2e34" shadow={false}/><RBox w={0.06} h={0.12} d={0.06} r={0.01} at={[0,0.765,-0.15]} color="#4a4f57" shadow={false}/>
  <RBox w={1.2} h={1.5} d={0.28} r={0.015} at={[0,0,-0.7]} color={ROOM.WOOD2} shadow={false}/>
  {[0.25,0.6,0.95,1.3].map((y,r)=><group key={r}>{Array.from({length:9},(_,i)=><RBox key={i} w={0.07} h={0.2+rnd(r*9+i)*0.08} d={0.2} r={0.004} at={[-0.52+i*0.12,y,-0.66]} color={ROOM.BOOK[(r*3+i)%8]} shadow={false}/>)}</group>)}
  </G>;

// 机の上の一式：モニター（画面は +z 向き）・キーボード・マウス。at は机の天板の上面の中心
export const DeskSetup:React.FC<P&{screen?:string,laptop?:boolean}>=({at,rotY,screen='#9ccce0',laptop=false})=><G at={at} rotY={rotY}>
  {!laptop&&<><RBox w={0.5} h={0.3} d={0.025} r={0.01} at={[0,0.12,-0.12]} color="#2b2e34" shadow={false}/><mesh position={[0,0.27,-0.105]} {...SK}><planeGeometry args={[0.46,0.26]}/>{Mat(screen,0.3)}</mesh>
  <RBox w={0.04} h={0.12} d={0.04} r={0.01} at={[0,0,-0.12]} color="#4a4f57" shadow={false}/><RBox w={0.2} h={0.012} d={0.14} r={0.006} at={[0,0,-0.12]} color="#4a4f57" shadow={false}/></>}
  <RBox w={0.42} h={0.02} d={0.14} r={0.006} at={[0,0,0.12]} color="#e4e4e8" shadow={false}/>
  <RBox w={0.06} h={0.025} d={0.1} r={0.012} at={[0.3,0,0.14]} color="#e4e4e8" shadow={false}/>
  </G>;
// 仕切り板（キュービクル）：布張りの低い壁
export const CubiclePanel:React.FC<P&{w?:number,h?:number,color?:string}>=({at,rotY,w=1.4,h=1.25,color='#8aa7c4'})=><G at={at} rotY={rotY}>
  <RBox w={w} h={h} d={0.05} r={0.012} at={[0,0.05,0]} color={color} shadow={false}/>
  <RBox w={w+0.02} h={0.03} d={0.07} r={0.01} at={[0,h+0.05,0]} color="#6a6f77" shadow={false}/>
  {[-1,1].map(q=><RBox key={q} w={0.05} h={0.05} d={0.3} r={0.01} at={[q*w/2,0,0]} color="#6a6f77" shadow={false}/>)}
  </G>;
// 複合機（プリンター）：本体・操作パネル・出力トレイ・給紙トレイ
export const Printer:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <Shade w={0.9} d={0.8} at={[0,0,0]} h={1.0} o={0.26}/>
  <RBox w={0.7} h={0.9} d={0.6} r={0.03} at={[0,0,0]} color="#dfe2e6" shadow={false}/>
  <RBox w={0.7} h={0.06} d={0.62} r={0.02} at={[0,0.9,0]} color="#c9ced6" shadow={false}/>
  <RBox w={0.22} h={0.1} d={0.06} r={0.01} at={[0.2,0.96,0.15]} rotY={0} color="#2b2e34" shadow={false}/>
  <RBox w={0.5} h={0.02} d={0.2} r={0.006} at={[0,0.5,0.4]} color="#f5f3ee" shadow={false}/>
  <RBox w={0.5} h={0.04} d={0.02} r={0.006} at={[0,0.7,0.31]} color="#6a6f77" shadow={false}/>
  </G>;
// ウォーターサーバー：本体・青いタンク・蛇口・紙コップ
export const WaterCooler:React.FC<P>=({at,rotY})=><G at={at} rotY={rotY}>
  <Shade w={0.5} d={0.5} at={[0,0,0]} h={1.2} round o={0.26}/>
  <RBox w={0.34} h={0.95} d={0.34} r={0.03} at={[0,0,0]} color="#e8ebee" shadow={false}/>
  <mesh position={[0,1.15,0]} {...SK}><cylinderGeometry args={[0.15,0.15,0.4,20]}/>{Mat('#7fc0e0',0.2)}</mesh><mesh position={[0,1.35,0]} {...SK}><sphereGeometry args={[0.15,16,8,0,Math.PI*2,0,Math.PI/2]}/>{Mat('#7fc0e0',0.2)}</mesh>
  <RBox w={0.3} h={0.28} d={0.02} r={0.006} at={[0,0.8,0.175]} color="#c9ced6" shadow={false}/>
  <mesh position={[-0.06,0.88,0.19]} {...SK}><sphereGeometry args={[0.018,10,8]}/>{Mat('#3f8fb5',0.4)}</mesh><mesh position={[0.06,0.88,0.19]} {...SK}><sphereGeometry args={[0.018,10,8]}/>{Mat('#d9423b',0.4)}</mesh>
  </G>;
// 書類キャビネット：3段の引き出し
export const FilingCabinet:React.FC<P&{n?:number,color?:string}>=({at,rotY,n=3,color='#9aa3ab'})=><G at={at} rotY={rotY}>
  <Shade w={0.55} d={0.65} at={[0,0,0]} h={0.5*n} o={0.26}/>
  <RBox w={0.45} h={0.42*n+0.04} d={0.55} r={0.015} at={[0,0,0]} color={color} shadow={false}/>
  {Array.from({length:n},(_,i)=><group key={i}><RBox w={0.4} h={0.36} d={0.01} r={0.006} at={[0,0.04+i*0.42,0.28]} color={color} shadow={false}/><RBox w={0.14} h={0.025} d={0.02} r={0.008} at={[0,0.3+i*0.42,0.295]} color="#3f4a57" shadow={false}/></group>)}
  </G>;
export const INTERIOR_PARTS:{n:string,C:React.FC<any>,p?:any,s?:number}[]=[
  {n:'黒板',C:Blackboard,s:0.7},{n:'ロッカー',C:LockerRow,s:0.8},{n:'受付カウンター',C:ReceptionCounter,s:0.8},{n:'陳列棚',C:StoreShelf,s:0.9},{n:'エレベーター',C:ElevatorDoor,s:0.9},
  {n:'実験台',C:LabBench,s:0.9},{n:'顕微鏡',C:Microscope,p:{s:3},s:1.4},{n:'衣装だんす',C:Wardrobe,s:0.9},{n:'ピアノ',C:Piano,s:0.9},{n:'洗濯機',C:WashingMachine,s:1.2},
  {n:'カーテン',C:Curtain,s:0.9},{n:'天井灯',C:CeilingLight,p:{drop:0.2},s:1.6},{n:'スクリーン',C:ProjectorScreen,s:0.8},{n:'改札',C:TicketGate,s:0.9},{n:'エスカレーター',C:Escalator,p:{len:2.6,rise:1.7},s:0.6},
  {n:'コーヒーマシン',C:CoffeeMachine,p:{s:2.5},s:1.5},{n:'診察台',C:ExamBed,s:0.9},{n:'書斎',C:StudyCorner,s:0.8},
  {n:'机の上の一式',C:DeskSetup,s:2.2},{n:'仕切り板',C:CubiclePanel,s:0.9},{n:'複合機',C:Printer,s:1.1},{n:'ウォーターサーバー',C:WaterCooler,s:1.0},{n:'書類キャビネット',C:FilingCabinet,s:1.1}];
