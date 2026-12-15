// ep01L v6：外の舞台（AIの工場・機械の部屋・住宅街・役所・会社・駅・未来の街）をクレイ調で作り直す（2026-12-15 KOH「本家に寄せて質感を」）
// どの舞台も原点まわりに置く。床・地面は ClayLights の地面（bgOnly）。手前のくっきり層には人と近い物だけが残る（ClayFocusShot）。
// 物の決まり：床に置く物は y=0。浮く物（AIの球）は userData float。人は Person2（ClayFocusShot がクレイ型にする）。
import React from 'react';
import * as THREE from 'three';
import {RBox,Shade} from '../SoftKit';
import {Person2} from '../Person2';
import {NetBall} from '../hyb/World3D';
import {Breaker} from '../Ep';
import {ClayHouse,ClayTree,ClayLamp,ClayBench,ClayPath,ClayRack,ClayRoom,ClaySparkles,ClayPlane,AoStrip,ClayTime,ClayPlant,roofGeo} from './Clay';

export type WShot={cam:number[],cam2:number[],look:number[],fov:number};
export type WProps={f:number,lk:number,story:boolean,hr:number,text:string,lit:number};
const HAY={top:'#4e6a8a',pants:'#3a4250',hairStyle:'short' as any};
const Ball:React.FC<{f:number,p:number[],s:number,power?:number,rings?:boolean}>=({f,p,s,power=0.6,rings=true})=><group userData={{float:true,lintSkip:true}}><NetBall f={f} p={p} s={s} power={power} rings={rings}/>
  <mesh position={p as any} userData={{lintSkip:true}}><sphereGeometry args={[s*2.1,24,16]}/><meshBasicMaterial color="#8fe0ff" transparent opacity={0.08} depthWrite={false}/></mesh></group>;
const M:React.FC<{c:string,e?:string,ei?:number,r?:number}>=({c,e,ei=0,r=0.9})=><meshStandardMaterial color={c} roughness={r} emissive={e||'#000'} emissiveIntensity={ei}/>;

const Beam:React.FC<{a:number[],b:number[],c:string,r?:number,o?:number}>=({a,b,c,r=0.012,o=0.9})=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const mid=A.clone().add(B).multiplyScalar(0.5);const len=A.distanceTo(B);
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());
  return <mesh position={mid} quaternion={q} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[r,r,len,8]}/><meshBasicMaterial color={c} transparent opacity={o}/></mesh>;};
// ---------- AIの工場（データセンター）：角の丸い大きな建物、屋上の冷却ファン、光る窓の帯、塀と木 ----------
const Factory:React.FC<WProps>=({f,lk,story,hr,lit})=>{const t=f/30;
  return <group>
    <ClayPath at={[2.2,0,2.5]} len={9} w={1.5} rotY={0.25}/>
    {/* 本体 */}
    <RBox w={7.2} h={2.4} d={4.2} r={0.22} at={[-0.4,0,-2.2]} color="#e7e3dc" rough={0.95}/>
    <RBox w={7.3} h={0.18} d={4.3} r={0.08} at={[-0.4,2.4,-2.2]} color="#bfc6d0" shadow={false} sink/>
    {/* 光る窓の帯（サーバーの光） */}
    {[0,1].map(r=>Array.from({length:9},(_,i)=><mesh key={r+'_'+i} position={[-3.45+i*0.68+(i>5?0.35:0),0.75+r*0.8,-0.09]}><planeGeometry args={[0.56,0.3]}/><M c="#9fd8ff" e="#7fd0ff" ei={0.3+lit*0.6+((i*7+r*3)%5===0?0.4*Math.max(0,Math.sin(t*2+i)):0)}/></mesh>))}
    {/* 壁の継ぎ目（縦の細い線）と足元の帯 */}
    {Array.from({length:8},(_,i)=><mesh key={'s'+i} position={[-3.6+i*0.9,1.2,-0.095]}><planeGeometry args={[0.02,2.3]}/><M c="#cfc9bf"/></mesh>)}
    <RBox w={7.25} h={0.22} d={4.25} r={0.06} at={[-0.4,0,-2.2]} color="#bdb6aa" shadow={false} sink/>
    {/* 会社のしるし（丸と輪） */}
    <mesh position={[-2.6,1.95,-0.08]}><circleGeometry args={[0.26,32]}/><M c="#2f5d8a"/></mesh>
    <mesh position={[-2.6,1.95,-0.075]}><ringGeometry args={[0.12,0.17,32]}/><meshBasicMaterial color="#9fe3ff"/></mesh>
    {/* 横の変電設備：電柱と電線 */}
    {[0,1,2].map(i=><group key={'p'+i} position={[5.4+i*1.5,0,-0.4-i*1.4]}>
      <mesh position={[0,1.5,0]}><cylinderGeometry args={[0.05,0.07,3,10]}/><M c="#8a8f98"/></mesh>
      <RBox w={0.8} h={0.06} d={0.06} r={0.02} at={[0,2.7,0]} color="#8a8f98" shadow={false} sink/></group>)}
    {[-0.35,0.35].map((dx,j)=><Beam key={'w'+j} a={[4.6+dx,2.75,0.2]} b={[8.4+dx,2.75,-3.2]} c="#3c414a" r={0.008} o={1}/>)}
    <RBox w={0.6} h={0.5} d={0.4} r={0.06} at={[4.6,1.1,-1.05]} color="#a9b3bf" shadow={false}/>
    {/* 屋上の冷却ファン */}
    {Array.from({length:6},(_,i)=><group key={i} position={[-3.0+i*1.05,2.58,-2.6]}>
      <RBox w={0.86} h={0.32} d={0.86} r={0.08} at={[0,0,0]} color="#d1d6de" shadow={false} sink/>
      <mesh position={[0,0.33,0]} rotation={[0,t*4+i,0]}><cylinderGeometry args={[0.34,0.34,0.02,24]}/><M c="#8b95a5"/></mesh>
      {[0,1,2].map(k=><mesh key={k} position={[0,0.345,0]} rotation={[0,t*6+i+k*2.09,0]}><boxGeometry args={[0.6,0.012,0.08]}/><M c="#5d6878"/></mesh>)}</group>)}
    {/* 入り口 */}
    <RBox w={1.3} h={1.55} d={0.1} r={0.04} at={[1.6,0,-0.1]} color="#5d6673" shadow={false} sink/>
    <mesh position={[1.6,0.74,-0.04]}><planeGeometry args={[1.12,1.38]}/><M c="#ffe9bf" e="#ffd98a" ei={0.3+lit*0.4}/></mesh>
    <mesh position={[1.6,0.74,-0.03]}><boxGeometry args={[0.035,1.36,0.02]}/><M c="#5d6673"/></mesh>
    <mesh position={[1.6,1.62,-0.05]}><planeGeometry args={[1.5,0.22]}/><M c="#2f3a4c" e="#ffd27a" ei={0.15}/></mesh>
    {/* 塀・木・街灯・送電の小屋 */}
    {Array.from({length:12},(_,i)=><RBox key={i} w={0.08} h={0.7} d={0.08} r={0.03} at={[-4.6+i*0.85,0,1.2]} color="#9aa4b2" shadow={false}/>)}
    <RBox w={9.4} h={0.05} d={0.05} r={0.02} at={[0.1,0.6,1.2]} color="#9aa4b2" shadow={false} sink/>
    <RBox w={1.4} h={1.1} d={1.1} r={0.12} at={[4.6,0,-1.6]} color="#d8c9a8"/>
    {[[-5.2,-0.5],[5.0,0.6],[-5.4,3.6],[4.2,-4.6],[-5.6,-4.4]].map(([x,z],i)=><ClayTree key={i} at={[x,0,z]} k={i} s={1.05} t={t}/>)}
    <ClayLamp at={[-0.8,0,1.9]} on={lit}/><ClayLamp at={[3.4,0,3.4]} on={lit}/>
    {/* AI（アカツキ）：建物の上で光る */}
    <Ball f={f} p={[-0.6,3.7+0.06*Math.sin(t),-2.2]} s={0.55} power={0.55+lk*0.3}/>
    {story&&<Person2 at={[2.3,0,1.9]} rotY={-0.55} s={1} t={t} pose={hr===3?'sip':'clipboard'} {...HAY}/>}
  </group>;};
const FACTORY_SHOTS:WShot[]=[
  {cam:[6.4,2.6,8.6],cam2:[5.6,2.4,7.8],look:[0,1.4,-1.5],fov:36},
  {cam:[0.2,1.35,4.6],cam2:[0.4,1.3,4.1],look:[1.7,1.0,0.0],fov:36},
  {cam:[-6.0,1.7,7.8],cam2:[-5.4,1.7,7.2],look:[-0.4,2.0,-2],fov:38},
  {cam:[-1.2,5.2,3.2],cam2:[-0.8,5.0,2.6],look:[-0.6,2.6,-2.4],fov:40},
  {cam:[9.0,1.1,3.2],cam2:[8.4,1.15,2.8],look:[4.6,1.6,-1.0],fov:38},
  {cam:[-4.2,0.7,3.0],cam2:[-3.6,0.75,2.8],look:[0.5,1.4,-0.5],fov:40},
];

// ---------- 機械の部屋（サーバーの列と、突き当たりの主電源ブレーカー） ----------
const Hall:React.FC<WProps>=({f,lk,story,hr,text})=>{const t=f/30;
  // 通路は奥（-z）へまっすぐ。左右にサーバーの列、突き当たりの壁に主電源のブレーカー
  return <group>
    <group position={[0,0,-7]} userData={{bgOnly:true}}><ClayRoom w={6} d={9.5} h={3.2} wall="#dde1ea" floor="#cfd3da" floorKind="tile" window={false} left right/></group>
    {[-1,1].map(q=><group key={q}>{Array.from({length:8},(_,k)=><ClayRack key={k} at={[q*1.25,0,-6.2+k*0.66]} rotY={-q*Math.PI/2} t={t} k={k+(q+1)*5}/>)}</group>)}
    {[0,1,2,3].map(i=><mesh key={i} position={[0,3.15,-6+i*1.6]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.9,0.2]}/><meshBasicMaterial color="#f4f8ff"/></mesh>)}
    <group position={[0,1.3,-6.9]} scale={0.3}><Breaker p={[0,0,0]} ang={text.includes('下ろし')?1:0}/></group>
    <Ball f={f} p={[0,2.6,-4.2]} s={0.24} power={0.5+lk*0.3} rings/>
    {story&&(hr>=21?<Person2 at={[-0.4,0,-6.1]} rotY={Math.PI-0.35} s={1} t={t} pose={text.includes('下ろし')?'none':'point'} {...HAY}/>
      :<Person2 at={[0.3,0,-2.6]} rotY={Math.PI+0.3} s={1} t={t} pose="clipboard" {...HAY}/>)}
  </group>;};
const HALL_SHOTS:WShot[]=[
  {cam:[0,1.55,1.6],cam2:[0,1.5,0.6],look:[0,1.2,-7],fov:42},
  {cam:[0.5,1.0,-3.9],cam2:[0.45,1.0,-4.2],look:[-0.25,1.0,-6.9],fov:52},
  {cam:[-0.7,2.3,-0.4],cam2:[-0.6,2.2,-0.9],look:[0.2,0.9,-5.5],fov:44},
];

// ---------- 住宅街（ハヤトの家） ----------
const Res:React.FC<WProps>=({f,story,hr,lit})=>{const t=f/30;
  const H:[number,number,number,number][]=[[-3.2,-1.6,0,0.2],[-0.9,-2.2,1,0],[1.6,-1.8,2,-0.15],[4.0,-2.4,3,0],[-5.0,-4.4,4,0.3],[2.6,-5.2,5,0],[0,-5.6,0,0]];
  return <group>
    <ClayPath at={[0,0,1.2]} len={14} w={1.8} rotY={Math.PI/2}/>
    {H.map(([x,z,k,r],i)=><ClayHouse key={i} at={[x,0,z]} k={k} rotY={r} w={1.5} d={1.3} h={1.05+(i%2)*0.3} lit={lit}/>)}
    {[[-2.0,-0.4],[2.8,-0.4],[-4.4,0.0],[5.0,-0.6],[0.6,-3.8]].map(([x,z],i)=><ClayTree key={i} at={[x,0,z]} k={i} s={0.95} t={t}/>)}
    <ClayLamp at={[-1.0,0,2.4]} on={lit}/><ClayLamp at={[3.6,0,2.4]} on={lit}/><ClayBench at={[1.4,0,2.6]} rotY={Math.PI}/>
    {lit>0.5&&<ClaySparkles t={t} n={90} area={[16,6,10]} size={0.06}/>}
    <Ball f={f} p={[2.2,3.3,-6]} s={0.3} power={0.5} rings={false}/>
    {story&&<Person2 at={[-0.4,0,1.3]} rotY={0.35} s={1} t={t} pose={hr>=21||hr===0?'phoneCall':'phone'} hold="phone" {...HAY}/>}
    {!story&&<><Person2 at={[1.8,0,1.0]} rotY={-1.4} walk={t*1.2} s={1} t={t} outfit="cardigan" hairStyle="bob"/><Person2 at={[-2.6,0,0.5]} rotY={1.5} walk={t*1.1+1} s={1} t={t} age="kid" outfit="hoodie"/></>}
  </group>;};
const RES_SHOTS:WShot[]=[
  {cam:[1.0,1.3,4.4],cam2:[0.7,1.28,3.9],look:[-0.4,1.0,0.6],fov:34},
  {cam:[5.2,2.4,6.4],cam2:[4.6,2.3,5.8],look:[0,1.0,-1.5],fov:36},
  {cam:[-3.6,1.2,4.2],cam2:[-3.2,1.2,3.8],look:[0.6,1.2,-1.6],fov:38},
];

// ---------- 役所（柱と丸屋根の建物、階段、旗） ----------
const Civic:React.FC<WProps>=({f})=>{const t=f/30;
  return <group>
    <RBox w={6.4} h={0.5} d={3.6} r={0.1} at={[0,0,-3]} color="#e9e1cf"/>
    <RBox w={5.6} h={2.0} d={3.0} r={0.12} at={[0,0.5,-3.2]} color="#f2ead9"/>
    {Array.from({length:6},(_,i)=><mesh key={i} position={[-2.25+i*0.9,1.5,-1.55]}><cylinderGeometry args={[0.16,0.18,2.0,20]}/><M c="#f7f1e4"/></mesh>)}
    <RBox w={6.0} h={0.3} d={3.4} r={0.08} at={[0,2.5,-3.1]} color="#e4dccb" shadow={false} sink/>
    <mesh position={[0,2.8,-3.2]}><sphereGeometry args={[1.25,32,16,0,Math.PI*2,0,Math.PI/2]}/><M c="#8fa6c4"/></mesh>
    <RBox w={1.0} h={1.4} d={0.08} r={0.04} at={[0,0.5,-1.68]} color="#a07a52" shadow={false} sink/>
    {Array.from({length:4},(_,i)=><RBox key={i} w={3.0-i*0.2} h={0.12} d={0.4} r={0.04} at={[0,i*0.12,-0.6-i*0.3]} color="#ece6d8" shadow={false}/>)}
    {[-3.6,3.6].map((x,i)=><group key={i} position={[x,0,-0.4]}><mesh position={[0,1.6,0]}><cylinderGeometry args={[0.03,0.03,3.2,8]}/><M c="#9aa4b2"/></mesh>
      <mesh position={[0.32,2.9,0]} rotation={[0,Math.sin(t*2+i)*0.2,0]}><planeGeometry args={[0.6,0.4]}/><meshStandardMaterial color={i?'#7f9cc4':'#e9e3d6'} side={THREE.DoubleSide}/></mesh></group>)}
    {[[-5,-1.6],[5,-1.8],[-4.4,1.6],[4.6,1.4]].map(([x,z],i)=><ClayTree key={i} at={[x,0,z]} k={i} s={1.0} t={t}/>)}
    <ClayPath at={[0,0,2]} len={4} w={2.2}/>
    <Person2 at={[-2.2,0,0.6]} rotY={2.6} walk={t*1.2} s={1} t={t} outfit="suit"/><Person2 at={[2.0,0,1.2]} rotY={-2.7} s={1} t={t} pose="phone" hold="phone" outfit="blazer" hairStyle="bob"/>
  </group>;};
const CIVIC_SHOTS:WShot[]=[
  {cam:[0,1.6,7.0],cam2:[0,1.55,6.2],look:[0,1.9,-2],fov:38},
  {cam:[4.2,1.3,4.4],cam2:[3.8,1.3,4.0],look:[0,1.6,-1.6],fov:38},
  {cam:[-4.6,1.2,5.6],cam2:[-4.2,1.2,5.2],look:[0,2.0,-2.4],fov:40},
];

// ---------- 会社（角の丸いビルと広場、夕方） ----------
const Office:React.FC<WProps>=({f,lit})=>{const t=f/30;
  const T:[number,number,number,number,string][]=[[-3,-3,1.8,4.2,'#e6dccd'],[0,-4,2.2,5.4,'#dfe6ee'],[3.2,-3.2,1.9,3.6,'#efdcd0'],[-5.4,-5.6,1.8,3.2,'#e4e9dc'],[5.6,-5.8,2,4.6,'#e7e1ef']];
  return <group>
    {T.map(([x,z,w,h,c],i)=><group key={i}><RBox w={w} h={h} d={w*0.9} r={0.18} at={[x,0,z]} color={c}/>
      {Array.from({length:Math.floor(h/0.6)},(_,r)=>Array.from({length:3},(_,q)=><mesh key={r+'-'+q} position={[x+(q-1)*w*0.28,0.5+r*0.6,z+w*0.45+0.005]}><planeGeometry args={[w*0.2,0.3]}/><M c="#a9cbe4" e="#ffd27a" ei={lit*((r*3+q+i)%4?0.6:0)}/></mesh>))}</group>)}
    <ClayPath at={[0,0,1.4]} len={14} w={2.4} rotY={Math.PI/2}/>
    {[[-1.6,0.3],[1.8,0.2]].map(([x,z],i)=><ClayTree key={i} at={[x,0,z]} k={i+1} s={0.9} t={t}/>)}
    <ClayBench at={[0.2,0,0.4]}/><ClayLamp at={[-3.4,0,1.0]} on={lit}/><ClayLamp at={[3.6,0,1.0]} on={lit}/>
    <Person2 at={[-0.8,0,1.6]} rotY={1.4} walk={t*1.2} s={1} t={t} outfit="suit"/><Person2 at={[1.4,0,1.9]} rotY={-1.6} walk={t*1.3+2} s={1} t={t} outfit="blazer" hairStyle="bob"/>
    <Person2 at={[0.2,0,0.85]} rotY={0} sit={0.44} pose="phone" hold="phone" s={1} t={t} outfit="shirt"/>
    <Ball f={f} p={[0,4.2,-4]} s={0.3} power={0.55} rings={false}/>
  </group>;};
const OFFICE_SHOTS:WShot[]=[
  {cam:[0,1.4,6.0],cam2:[0,1.38,5.3],look:[0,1.6,-2],fov:38},
  {cam:[3.8,1.2,4.0],cam2:[3.4,1.2,3.6],look:[0,1.2,0.6],fov:36},
  {cam:[-4.2,2.4,5.2],cam2:[-3.8,2.3,4.7],look:[0.6,1.8,-3],fov:40},
];

// ---------- 駅前（朝） ----------
const Station:React.FC<WProps>=({f})=>{const t=f/30;
  return <group>
    <group userData={{unit:true}}>
    <RBox w={5} h={2.2} d={2.4} r={0.18} at={[0,0,-3]} color="#efe3cf"/>
    <mesh position={[0,2.19,-3]} geometry={roofGeo(2.8,1.1,5.4)}><M c="#c96b5a"/></mesh>
    <mesh position={[0,1.7,-1.79]}><circleGeometry args={[0.34,32]}/><M c="#fffdf6"/></mesh>
    <mesh position={[0,1.7,-1.78]} rotation={[0,0,-t*0.2]}><boxGeometry args={[0.03,0.24,0.01]}/><M c="#2a2f3a"/></mesh>
    {/* 駅の入口：枠つきのガラスの引き戸2枚＋中の明かり */}
    <RBox w={1.7} h={1.5} d={0.1} r={0.04} at={[0,0,-1.82]} color="#5d6673" shadow={false} sink/>
    <mesh position={[0,0.72,-1.76]}><planeGeometry args={[1.5,1.36]}/><M c="#ffe9bf" e="#ffd98a" ei={0.35}/></mesh>
    {[-0.375,0.375].map((x,i)=><group key={i} position={[x,0.72,-1.745]}>
      <mesh><planeGeometry args={[0.7,1.3]}/><meshStandardMaterial color="#cfe6f5" transparent opacity={0.45} roughness={0.15}/></mesh>
      <mesh position={[i?-0.3:0.3,0,0.01]}><boxGeometry args={[0.04,0.26,0.02]}/><M c="#d9dde3"/></mesh></group>)}
    <mesh position={[0,0.72,-1.74]}><boxGeometry args={[0.04,1.34,0.02]}/><M c="#5d6673"/></mesh>
    </group>
    <ClayPlane w={12} d={6} at={[0,0,0.8]} kind="stone" color="#e6dccb" rep={3}/>
    {[[-3.8,-0.6],[3.8,-0.4],[-5,1.6],[5,1.8]].map(([x,z],i)=><ClayTree key={i} at={[x,0,z]} k={i} s={0.9} t={t}/>)}
    {Array.from({length:7},(_,i)=><Person2 key={i} at={[-2.6+i*0.85,0,0.2+(i%3)*0.55]} rotY={i%2?2.8:-2.9} walk={t*1.2+i} s={1} t={t} outfit={(['suit','blazer','hoodie','coat','shirt','cardigan','suit'] as any)[i]} hairStyle={(['short','bob','spiky','long','side','pony','buzz'] as any)[i]} age={i===4?'teen':'adult'}/>)}
  </group>;};
const STATION_SHOTS:WShot[]=[{cam:[0,1.5,6.2],cam2:[0,1.45,5.5],look:[0,1.2,-1.5],fov:38},{cam:[4,1.2,4.2],cam2:[3.6,1.2,3.8],look:[-0.5,1.0,0],fov:36},{cam:[-3.6,2.2,5],cam2:[-3.2,2.1,4.5],look:[0.4,1.0,-1.6],fov:40}];

// 未来の塔の窓（横長の丸い窓が並ぶ模様）
let _wt:THREE.CanvasTexture|null=null;
const winTex=()=>{if(_wt)return _wt;const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d')!;g.fillStyle='#ffffff';g.fillRect(0,0,512,256);
  for(let y=0;y<5;y++)for(let x=0;x<8;x++){g.fillStyle=(x*7+y*3)%5===0?'#ffe2a6':'#a9cbe6';g.beginPath();g.roundRect(x*64+10,y*51+14,44,26,10);g.fill();}
  
  _wt=new THREE.CanvasTexture(c);_wt.wrapS=_wt.wrapT=THREE.RepeatWrapping;_wt.repeat.set(1,1.4);_wt.colorSpace=THREE.SRGBColorSpace;return _wt;};
// ---------- 未来の街（朝）：丸い塔・光の輪・空飛ぶ乗り物・光の粒 ----------
const Future:React.FC<WProps>=({f})=>{const t=f/30;
  const T:[number,number,number,number,string][]=[[-3.4,-3.6,0.8,4.6,'#e8eef8'],[0,-5,1.1,6.2,'#f3ece2'],[3.4,-3.8,0.9,5.0,'#e9f3ec'],[-6,-6,0.9,3.8,'#f2e6f0'],[6,-6.4,1.0,4.2,'#eef0e4']];
  return <group>
    {T.map(([x,z,r,h,c],i)=><group key={i} position={[x,0,z]}>
      <mesh position={[0,h/2,0]}><cylinderGeometry args={[r*0.85,r,h,32]}/><meshStandardMaterial color={c} map={winTex()} roughness={0.85}/></mesh>
      <mesh position={[0,h+0.02,0]}><sphereGeometry args={[r*0.85,32,16,0,Math.PI*2,0,Math.PI/2]}/><M c="#bfe2f4" e="#9fdcff" ei={0.25}/></mesh>
      {[0.35,0.65].map((k,j)=><mesh key={j} position={[0,h*k,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[r*1.05,0.04,10,48]}/><meshBasicMaterial color="#9fe3ff"/></mesh>)}
      {[0,1,2,3].map(j=><mesh key={'p'+j} position={[Math.cos(j*1.57+i)*r*1.9,1.2+j*0.35,Math.sin(j*1.57+i)*r*1.9]}><sphereGeometry args={[0.26,16,12]}/><M c="#8cc77e"/></mesh>)}
    </group>)}
    {[0,1,2].map(i=>{const a=t*0.25+i*2.1;return <group key={i} position={[Math.cos(a)*5,3.2+i*0.6,-3+Math.sin(a)*2.5]} rotation={[0,-a,0]}>
      <mesh scale={[1.6,0.5,0.8]}><sphereGeometry args={[0.32,24,16]}/><M c={['#ffffff','#ffd9a8','#cfe6ff'][i]}/></mesh>
      <mesh position={[0,0.1,0]} scale={[0.9,0.5,0.6]}><sphereGeometry args={[0.3,20,12]}/><M c="#9fd8ff" e="#9fd8ff" ei={0.3}/></mesh></group>;})}
    <ClayPlane w={14} d={7} at={[0,0,1.2]} kind="tile" color="#efe8dc" rep={4}/>
    <ClaySparkles t={t} n={120} area={[16,7,12]} color="#fff6d8" size={0.05}/>
    {[[-2.6,-1.6],[2.6,-1.4]].map(([x,z],i)=><ClayTree key={i} at={[x,0,z]} k={i+2} s={0.85} t={t}/>)}
    {Array.from({length:6},(_,i)=><Person2 key={i} at={[-2.8+i*1.1,0,-0.2+(i%2)*0.7]} rotY={i%2?-2.6:2.4} walk={i%3===0?0:t*1.1+i} pose={i%3===0?'wave2':'none'} s={1} t={t} age={i===2?'kid':i===5?'old':'adult'} outfit={(['tee','dress','hoodie','cardigan','sport','coat'] as any)[i]} hairStyle={(['curly','long','spiky','bob','short','receding'] as any)[i]}/>)}
    <Ball f={f} p={[0,4.0,-3]} s={0.42} power={0.7} rings/>
  </group>;};
const FUTURE_SHOTS:WShot[]=[{cam:[0,1.5,6.6],cam2:[0,1.48,5.8],look:[0,2.0,-2],fov:40},{cam:[4.2,1.1,4.6],cam2:[3.7,1.1,4.1],look:[0,1.4,0],fov:36},{cam:[-4.4,3.0,6.0],cam2:[-3.9,2.8,5.4],look:[0.4,2.4,-3],fov:42}];

export const WORLD:Record<string,{C:React.FC<WProps>,shots:WShot[]}>={factory:{C:Factory,shots:FACTORY_SHOTS},hall:{C:Hall,shots:HALL_SHOTS},res:{C:Res,shots:RES_SHOTS},civic:{C:Civic,shots:CIVIC_SHOTS},office:{C:Office,shots:OFFICE_SHOTS},station:{C:Station,shots:STATION_SHOTS},future:{C:Future,shots:FUTURE_SHOTS}};
// 舞台の名前（lines.ts の st）→ クレイの舞台と時間帯
export const WORLD_OF:Record<string,{id:string,time:ClayTime,lit:number}>={
  dcNight:{id:'factory',time:'night',lit:1},dcMorn:{id:'factory',time:'day',lit:0},dcDay:{id:'factory',time:'day',lit:0},dcEve:{id:'factory',time:'dusk',lit:0.6},
  hallNight:{id:'hall',time:'roomNight',lit:1},hallEve:{id:'hall',time:'room',lit:1},
  resNight:{id:'res',time:'night',lit:1},resDay:{id:'res',time:'day',lit:0},resEve:{id:'res',time:'dusk',lit:0.6},
  civicDay:{id:'civic',time:'day',lit:0},officeEve:{id:'office',time:'dusk',lit:0.7},stationMorn:{id:'station',time:'day',lit:0},futureMorn:{id:'future',time:'day',lit:0},
};
