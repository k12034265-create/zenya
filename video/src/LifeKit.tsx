// 暮らしと「閉じこめる・守る」の部品キット（LifeKit）
// 人と暮らし：座る人・ソファ・いす・食卓・台所・冷蔵庫・学校の机・病院のベッド・会議の机・ATM
// 子ども：ぬいぐるみ・積み木・ボール・月めくりカレンダー
// 閉じこめる・守る：鉄格子の部屋・金庫の扉・見張り塔・金網の柵・手錠・バリケード
// 工場と手：コンベア・ロボットアーム（工場の機械。AIの姿としては使わない）・手・姿見
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明なし。文字は3Dに書かない
// 大きさは実寸（m）。TownKit の Person は小さい人形なので、家具と並べるときは s=2.6 前後にする（PERSON_S）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';
import {TOWN,Face,FaceKind,Hair,HairStyle} from './TownKit';

export const LIFE={WOOD:'#c99560',WOOD2:'#8f5f38',DARK:'#3b3f4a',STEEL:'#b9bfc7',IRON:'#6b727c',WHITE:'#f7f5f0',RED:'#d9483d',BLUE:'#4f86c6',YELLOW:'#f2c14e',GREEN:'#5fb36f',SOFA:'#7fa3b8',BEAR:'#b98a5a'};
export const PERSON_S=2.6;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const SK={userData:{allowSink:true}};

// =====================================================================
// 1) 人と暮らし
// =====================================================================
// 座る人：at は「座面の中心」（いすの座面の高さに置く）。顔なしの丸い人形（TownKit の Person と同じ姿）
// 作りの決まり：ももと胴の底は座面（y=0）より下に出さない。ひざは座面の前のへりより前に出す（すねが座面に刺さらない）
// arm：0 ひざの上、1 前（机の上）に手を出す。大きさは s（家具に合わせるなら PERSON_S）
export const Sitter:React.FC<{at?:number[],rotY?:number,s?:number,cloth?:string,pants?:string,skin?:string,hair?:string,arm?:number,kid?:boolean,legGap?:number,face?:FaceKind,hairStyle?:HairStyle,skirt?:string,seatPose?:'type'|'phone'|'book'|'think'|'coverFace',t?:number,nod?:number}>=({at=[0,0.45,0],rotY=0,s=PERSON_S,cloth=TOWN.CLOTH[1],pants='#3b4252',skin=TOWN.SKIN[0],hair=TOWN.HAIR[0],arm=0,kid=false,legGap=0.042,face='smile',hairStyle='short',skirt,seatPose,t=0,nod=0})=>{
  const k=kid?0.72:1;const TH=0.15*k,SH=0.12*k,BODY=0.22*k,HEAD=0.085*k,R=0.03*k;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {[-1,1].map(q=><group key={q} position={[q*legGap*k,R,0]}>
      {/* もも（前へ）・すね（下へ）・靴 */}
      <mesh position={[0,0.002,TH/2+0.01*k]} rotation={[Math.PI/2,0,0]} {...SK}><capsuleGeometry args={[R,TH-0.02*k,6,12]}/><M c={pants} r={0.8}/></mesh>
      <mesh position={[0,-SH/2,TH+0.005*k]} {...SK}><capsuleGeometry args={[R*0.95,SH-0.03*k,6,12]}/><M c={pants} r={0.8}/></mesh>
      <RBox w={0.06*k} h={0.035*k} d={0.1*k} r={0.015*k} at={[0,-SH-0.02*k,TH+0.02*k]} color="#2b2e34" shadow={false} sink/>
    </group>)}
    <mesh position={[0,BODY/2+0.03*k+0.002,-0.01]} {...SK}><capsuleGeometry args={[0.07*k,BODY-0.08*k,8,16]}/><M c={cloth} r={0.75}/></mesh>
    {!seatPose&&[-1,1].map(q=><group key={q} position={[q*0.088*k,R+BODY-0.03,-0.01]} rotation={[-0.5-arm*0.9,0,q*0.1]}>
      <mesh position={[0,-0.075*k,0]} {...SK}><capsuleGeometry args={[0.024*k,0.11*k,6,10]}/><M c={cloth} r={0.75}/></mesh>
      <mesh position={[0,-0.15*k,0]} {...SK}><sphereGeometry args={[0.026*k,12,10]}/><M c={skin} r={0.7}/></mesh>
    </group>)}
    {seatPose&&[-1,1].map(q=>{const SP={type:[-0.6,-0.05,-1.0,-0.15],phone:[-0.95,-0.05,-1.6,-0.55],book:[-0.8,-0.05,-1.5,-0.5],think:q>0?[-0.9,0,-2.4,-0.3]:[-0.45,-0.35,-1.9,-0.9],coverFace:[-0.85,0,-2.6,-0.5]}[seatPose] as number[];
      const w=seatPose==='type'?Math.sin(t*22+(q>0?0:2.4))*0.07:0;
      return <group key={q} position={[q*0.088*k,R+BODY-0.03,-0.01]} rotation={[SP[0]+w*0.5,0,q*(0.1+SP[1])]}>
        <mesh position={[0,-0.045*k,0]} {...SK}><capsuleGeometry args={[0.024*k,0.05*k,6,10]}/><M c={cloth} r={0.75}/></mesh>
        <group position={[0,-0.09*k,0]} rotation={[SP[2]+w,0,q*SP[3]]}>
          <mesh position={[0,-0.04*k,0]} {...SK}><capsuleGeometry args={[0.022*k,0.04*k,6,10]}/><M c={skin} r={0.7}/></mesh>
          <mesh position={[0,-0.085*k,0]} {...SK}><sphereGeometry args={[0.026*k,12,10]}/><M c={skin} r={0.7}/></mesh>
        </group></group>;})}
    {seatPose==='phone'&&<group position={[0,R+BODY-0.03,0.13*k]} rotation={[-0.5,0,0]}><RBox w={0.05} h={0.01} d={0.09} r={0.006} at={[0,0,0]} color="#2b2e34" shadow={false} sink/><mesh position={[0,0.0062,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.043,0.082]}/><meshStandardMaterial color="#8fc4e8" roughness={0.25} emissive="#5aa8d8" emissiveIntensity={0.25}/></mesh></group>}
    {seatPose==='book'&&<group position={[0,R+BODY-0.04,0.14*k]} rotation={[-0.6,0,0]}><RBox w={0.11} h={0.014} d={0.08} r={0.004} at={[0,0,0]} color="#c8553d" shadow={false} sink/><mesh position={[0,0.0145,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.1,0.07]}/><meshStandardMaterial color="#f4efe0" roughness={0.8}/></mesh></group>}
    {skirt&&<RBox w={0.155*k} h={2*R+0.012} d={TH*0.75} r={0.02*k} at={[0,-0.006,TH*0.3]} color={skirt} shadow={false} sink/>}
    <mesh position={[0,R+BODY+0.01,-0.01]} {...SK}><cylinderGeometry args={[0.025*k,0.028*k,0.04*k,10]}/><M c={skin}/></mesh>
    <group position={[0,R+BODY+0.02+HEAD,-0.01]} rotation={[nod+(seatPose==='phone'||seatPose==='book'||seatPose==='type'?0.33:0),0,0]}><mesh {...SK}><sphereGeometry args={[HEAD,24,18]}/><M c={skin} r={0.7}/><Face kind={face} H={HEAD}/></mesh>
    <Hair style={hairStyle} H={HEAD} color={hair}/></group>
  </group>;};
// いす（食卓・学校・会議で使う木のいす）。座面の高さ CHAIR_SEAT
export const CHAIR_SEAT=0.45;
export const Chair:React.FC<{at?:number[],rotY?:number,color?:string,seat?:string}>=({at=[0,0,0],rotY=0,color=LIFE.WOOD2,seat=LIFE.WOOD})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.46} d={0.46} at={[0,0,0]} h={0.5} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.04} h={z<0?0.92:CHAIR_SEAT-0.04} d={0.04} r={0.01} at={[x*0.19,0,z*0.19]} color={color} shadow={false}/>)}
    <RBox w={0.44} h={0.04} d={0.44} r={0.015} at={[0,CHAIR_SEAT-0.04,0]} color={seat} shadow={false} sink/>
    {[0.62,0.8].map(y=><RBox key={y} w={0.4} h={0.09} d={0.025} r={0.01} at={[0,y,-0.19]} color={color} shadow={false} sink/>)}
  </group>;
// ソファ：台・座のクッション2つ・背・ひじ掛け。座面の高さ SOFA_SEAT
export const SOFA_SEAT=0.42;
export const Sofa:React.FC<{at?:number[],rotY?:number,w?:number,color?:string}>=({at=[0,0,0],rotY=0,w=1.7,color=LIFE.SOFA})=>{
  const D=0.85;const dark=useMemo(()=>'#'+new THREE.Color(color).multiplyScalar(0.85).getHexString(),[color]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.03} d={D*1.05} at={[0,0,0]} h={0.6} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.06} h={0.08} d={0.06} r={0.015} at={[x*(w/2-0.08),0,z*(D/2-0.08)]} color={LIFE.WOOD2} shadow={false}/>)}
    <RBox w={w} h={0.2} d={D} r={0.05} at={[0,0.08,0]} color={dark} shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={(w-0.36)/2-0.01} h={0.14} d={D-0.26} r={0.06} at={[q*(w-0.36)/4,0.28,0.1]} color={color} shadow={false} sink/>)}
    <RBox w={w-0.3} h={0.55} d={0.22} r={0.08} at={[0,0.28,-D/2+0.13]} color={color} shadow={false} sink/>
    {[-1,1].map(q=><RBox key={'a'+q} w={0.18} h={0.36} d={D} r={0.07} at={[q*(w/2-0.09),0.28,0]} color={dark} shadow={false} sink/>)}
  </group>;};
// 食卓：四角い机＋いす（n 脚）。天板の高さ DINING_TOP
export const DINING_TOP=0.72;
export const DiningTable:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,chairs?:number}>=({at=[0,0,0],rotY=0,w=1.4,d=0.8,chairs=4})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={d} at={[0,0,0]} h={0.7} o={0.28}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.06} h={DINING_TOP-0.04} d={0.06} r={0.015} at={[x*(w/2-0.07),0,z*(d/2-0.07)]} color={LIFE.WOOD2} shadow={false}/>)}
    <RBox w={w} h={0.04} d={d} r={0.015} at={[0,DINING_TOP-0.04,0]} color={LIFE.WOOD} shadow={false} sink/>
    {Array.from({length:chairs},(_,i)=>{const side=i%2?1:-1;const col=Math.floor(i/2);const n=Math.ceil(chairs/2);return <Chair key={i} at={[(col-(n-1)/2)*0.6,0,side*(d/2+0.18)]} rotY={side>0?Math.PI:0}/>;})}
  </group>;
// 皿とコップ（食卓の上）
export const Dish:React.FC<{at?:number[],food?:string}>=({at=[0,0,0],food='#e9b25a'})=>
  <group position={at as any}>
    <mesh position={[0,0.008,0]}><cylinderGeometry args={[0.11,0.08,0.016,32]}/><M c={LIFE.WHITE} r={0.4}/></mesh>
    <mesh position={[0,0.03,0]} scale={[1,0.45,1]} {...SK}><sphereGeometry args={[0.06,20,12]}/><M c={food} r={0.8}/></mesh>
    <mesh position={[0.17,0.045,-0.04]}><cylinderGeometry args={[0.03,0.026,0.09,20]}/><M c="#cfe3f2" r={0.3}/></mesh>
  </group>;
// 台所：下の棚・流し・コンロ（2口）・上の棚・換気の箱
export const Kitchen:React.FC<{at?:number[],rotY?:number,w?:number}>=({at=[0,0,0],rotY=0,w=2.2})=>{
  const D=0.6,H=0.85;const n=Math.round(w/0.55);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={D*1.1} at={[0,0,0]} h={0.9} o={0.3}/>
    <RBox w={w} h={0.08} d={D-0.06} r={0.01} at={[0,0,-0.03]} color={LIFE.DARK} shadow={false}/>
    <RBox w={w} h={H-0.12} d={D} r={0.015} at={[0,0.08,0]} color="#f1ebe0" shadow={false}/>
    <RBox w={w+0.02} h={0.04} d={D+0.03} r={0.012} at={[0,H-0.04,0.005]} color="#8d939b" shadow={false} sink/>
    {/* 扉の線と取っ手（面から3mm） */}
    {Array.from({length:n},(_,i)=>{const x=-w/2+(i+0.5)*w/n;return <group key={i}>
      <mesh position={[x,0.08+(H-0.12)/2,D/2+0.003]}><planeGeometry args={[w/n-0.03,H-0.18]}/><M c="#e6dfd2"/></mesh>
      <RBox w={0.12} h={0.02} d={0.02} r={0.006} at={[x,H-0.2,D/2+0.004]} color={LIFE.IRON} shadow={false} sink/></group>;})}
    {/* 流し（黒っぽいくぼみの面）と蛇口 */}
    <mesh position={[-w*0.25,H+0.003,0.02]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.5,0.36]}/><M c="#6b727c" r={0.3} m={0.4}/></mesh>
    <Strut a={[-w*0.25,H,-0.22]} b={[-w*0.25,H+0.2,-0.22]} r={0.012} color={LIFE.STEEL}/>
    <Strut a={[-w*0.25,H+0.2,-0.22]} b={[-w*0.25,H+0.17,-0.08]} r={0.012} color={LIFE.STEEL}/>
    {/* コンロ */}
    <mesh position={[w*0.25,H+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.6,0.42]}/><M c="#2f3238" r={0.3}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[w*0.25+q*0.14,H+0.012,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.08,0.012,8,24]}/><M c="#5a6068"/></mesh>)}
    {/* 上の棚と換気の箱（壁に付く想定。下の棚の奥の面と同じ位置） */}
    <RBox w={w*0.5-0.05} h={0.5} d={0.34} r={0.015} at={[-w*0.25,1.45,-D/2+0.17]} color="#f1ebe0" shadow={false}/>
    <RBox w={0.7} h={0.14} d={0.44} r={0.02} at={[w*0.25,1.6,-D/2+0.22]} color="#b9bfc7" shadow={false}/>
    <RBox w={0.26} h={0.36} d={0.22} r={0.02} at={[w*0.25,1.74,-D/2+0.11]} color="#b9bfc7" shadow={false} sink/>
    {/* 壁の板（上の棚が宙に浮いて見えないように） */}
    <RBox w={w} h={2.1-H} d={0.03} r={0.008} at={[0,H,-D/2+0.0]} color="#e9e1d2" shadow={false} sink/>
  </group>;};
// 冷蔵庫：2枚扉・取っ手。open 0〜1 で上の扉が開き、中に棚
export const Fridge:React.FC<{at?:number[],rotY?:number,open?:number,color?:string}>=({at=[0,0,0],rotY=0,open=0,color='#e8ecef'})=>{
  const W=0.7,D=0.66,H=1.75,SPLIT=0.62;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.05} d={D*1.05} at={[0,0,0]} h={1.2} o={0.3}/>
    <RBox w={W} h={H} d={D-0.05} r={0.03} at={[0,0,-0.025]} color={color} rough={0.4} shadow={false}/>
    {/* 中（上の扉の奥）：明るい面と棚 */}
    <mesh position={[0,SPLIT+(H-SPLIT)/2,D/2-0.047]}><planeGeometry args={[W-0.08,H-SPLIT-0.08]}/><M c="#fbfaf6"/></mesh>
    {open>0.02&&[0.35,0.7].map(y=><RBox key={y} w={W-0.1} h={0.015} d={0.1} r={0.004} at={[0,SPLIT+y,D/2-0.1]} color="#cfe3f2" shadow={false} sink/>)}
    {/* 下の扉 */}
    <RBox w={W} h={SPLIT-0.02} d={0.05} r={0.02} at={[0,0.01,D/2-0.025]} color={color} rough={0.4} shadow={false} sink/>
    <RBox w={0.03} h={0.3} d={0.03} r={0.01} at={[W/2-0.07,SPLIT-0.36,D/2+0.012]} color={LIFE.IRON} shadow={false} sink/>
    {/* 上の扉（左のちょうつがいで開く） */}
    <group position={[-W/2,0,D/2-0.05]} rotation={[0,-open*1.9,0]}><group position={[W/2,0,0.025]}>
      <RBox w={W} h={H-SPLIT-0.01} d={0.05} r={0.02} at={[0,SPLIT,0]} color={color} rough={0.4} shadow={false} sink/>
      <RBox w={0.03} h={0.4} d={0.03} r={0.01} at={[W/2-0.07,SPLIT+0.1,0.037]} color={LIFE.IRON} shadow={false} sink/>
    </group></group>
  </group>;};
// 学校の机といす：天板・物入れ・鉄の脚。天板の高さ SCHOOL_TOP
export const SCHOOL_TOP=0.7;
export const SchoolDesk:React.FC<{at?:number[],rotY?:number,chair?:boolean}>=({at=[0,0,0],rotY=0,chair=true})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.66} d={0.46} at={[0,0,0]} h={0.6} o={0.28}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><Strut key={i} a={[x*0.28,0,z*0.18]} b={[x*0.28,SCHOOL_TOP-0.03,z*0.18]} r={0.014} color={LIFE.STEEL}/>)}
    <RBox w={0.6} h={0.1} d={0.4} r={0.012} at={[0,SCHOOL_TOP-0.14,0]} color="#9aa1aa" shadow={false} sink/>
    <mesh position={[0,SCHOOL_TOP-0.09,-0.203]}><planeGeometry args={[0.54,0.06]}/><M c="#3b3f4a"/></mesh>
    <RBox w={0.65} h={0.03} d={0.45} r={0.01} at={[0,SCHOOL_TOP-0.03,0]} color={LIFE.WOOD} shadow={false} sink/>
    {chair&&<Chair at={[0,0,-0.42]} color="#8d939b" seat={LIFE.WOOD}/>}
  </group>;
// 病院のベッド：車輪つきの台・上がった背・柵・まくら・点滴スタンド
export const HospitalBed:React.FC<{at?:number[],rotY?:number,raise?:number,iv?:boolean}>=({at=[0,0,0],rotY=0,raise=0.5,iv=true})=>{
  const W=0.95,L=2.0,Hh=0.55;const a=raise*0.9;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.05} d={L*1.03} at={[0,0,0]} h={0.6} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><group key={i}>
      <mesh position={[x*(W/2-0.06),0.04,z*(L/2-0.1)]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.04,0.04,0.03,16]}/><M c={LIFE.DARK}/></mesh>
      <Strut a={[x*(W/2-0.06),0.04,z*(L/2-0.1)]} b={[x*(W/2-0.06),Hh-0.1,z*(L/2-0.1)]} r={0.016} color={LIFE.STEEL}/></group>)}
    <RBox w={W} h={0.08} d={L} r={0.02} at={[0,Hh-0.1,0]} color="#cfd4d9" shadow={false} sink/>
    {/* 足側のマット（平ら）と頭側のマット（上がる） */}
    <RBox w={W-0.06} h={0.12} d={L*0.58} r={0.04} at={[0,Hh-0.02,L*0.21]} color={LIFE.WHITE} shadow={false} sink/>
    <RBox w={W-0.04} h={0.05} d={L*0.5} r={0.02} at={[0,Hh+0.09,L*0.24]} color="#bfe0d6" shadow={false} sink/>
    <group position={[0,Hh-0.02,-L*0.08]} rotation={[a,0,0]}>
      <RBox w={W-0.06} h={0.12} d={L*0.42} r={0.04} at={[0,0,-L*0.21]} color={LIFE.WHITE} shadow={false} sink/>
      <RBox w={W*0.55} h={0.08} d={0.3} r={0.04} at={[0,0.1,-L*0.28]} color="#fbfaf6" shadow={false} sink/>
    </group>
    <RBox w={W} h={0.62} d={0.04} r={0.02} at={[0,Hh-0.1,-L/2-0.02]} color="#cfd4d9" shadow={false} sink/>
    <RBox w={W} h={0.4} d={0.04} r={0.02} at={[0,Hh-0.1,L/2+0.02]} color="#cfd4d9" shadow={false} sink/>
    {[-1,1].map(q=><group key={q}>{[0,1].map(j=><Strut key={j} a={[q*(W/2+0.01),Hh-0.05,0.1+j*0.5]} b={[q*(W/2+0.01),Hh+0.28,0.1+j*0.5]} r={0.012} color={LIFE.STEEL}/>)}
      <Strut a={[q*(W/2+0.01),Hh+0.28,0.1]} b={[q*(W/2+0.01),Hh+0.28,0.6]} r={0.012} color={LIFE.STEEL}/></group>)}
    {iv&&<group position={[W/2+0.3,0,-L/2+0.25]}>
      <Shade w={0.3} d={0.3} at={[0,0,0]} h={1.0} round o={0.26}/>
      <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.16,0.18,0.04,5]}/><M c={LIFE.DARK}/></mesh>
      <Strut a={[0,0.04,0]} b={[0,1.75,0]} r={0.012} color={LIFE.STEEL}/>
      <Strut a={[-0.1,1.75,0]} b={[0.1,1.75,0]} r={0.008} color={LIFE.STEEL}/>
      <RBox w={0.1} h={0.18} d={0.03} r={0.012} at={[0.08,1.56,0]} color="#dfeef5" shadow={false} sink/>
      <Strut a={[0.08,1.56,0]} b={[0.08,1.3,0]} r={0.004} color="#dfeef5"/>
    </group>}
  </group>;};
// 会議の机：長い机＋いす（n 脚）
export const MeetingTable:React.FC<{at?:number[],rotY?:number,w?:number,chairs?:number}>=({at=[0,0,0],rotY=0,w=2.6,chairs=6})=>{
  const d=1.0;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={d} at={[0,0,0]} h={0.7} o={0.28}/>
    {[-1,1].map(q=><RBox key={q} w={0.5} h={DINING_TOP-0.05} d={0.1} r={0.02} at={[q*(w/2-0.5),0,0]} rotY={Math.PI/2} color={LIFE.DARK} shadow={false}/>)}
    <RBox w={w} h={0.05} d={d} r={0.02} at={[0,DINING_TOP-0.05,0]} color="#e6dccb" shadow={false} sink/>
    {Array.from({length:chairs},(_,i)=>{const side=i%2?1:-1;const col=Math.floor(i/2);const n=Math.ceil(chairs/2);return <Chair key={i} at={[(col-(n-1)/2)*(w-0.6)/Math.max(1,n-1),0,side*(d/2+0.2)]} rotY={side>0?Math.PI:0} color={LIFE.DARK} seat="#5d636b"/>;})}
  </group>;};
// ATM：箱・ななめの画面・ボタン・カードとお金の口。文字は画面に重ねる
export const ATM:React.FC<{at?:number[],rotY?:number,screen?:string}>=({at=[0,0,0],rotY=0,screen='#4f86c6'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.75} d={0.65} at={[0,0,0]} h={1.2} o={0.3}/>
    <RBox w={0.7} h={1.0} d={0.6} r={0.03} at={[0,0,0]} color="#dfe3e8" shadow={false}/>
    <RBox w={0.7} h={0.6} d={0.4} r={0.03} at={[0,1.0,-0.1]} color="#dfe3e8" shadow={false} sink/>
    <RBox w={0.74} h={0.1} d={0.46} r={0.03} at={[0,1.6,-0.08]} color={LIFE.BLUE} shadow={false} sink/>
    <mesh position={[0,1.3,0.103]}><planeGeometry args={[0.5,0.36]}/><M c="#2f3238"/></mesh>
    <mesh position={[0,1.3,0.106]}><planeGeometry args={[0.44,0.3]}/><meshStandardMaterial color={screen} roughness={0.3}/></mesh>
    {/* 手前の台：ボタン・カードの口・お金の口 */}
    <mesh position={[-0.12,1.003,0.2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.2,0.16]}/><meshStandardMaterial map={canvasTex('keys',96,80,g=>{g.fillStyle='#b9bfc7';g.fillRect(0,0,96,80);for(let i=0;i<3;i++)for(let j=0;j<4;j++){g.fillStyle=j===3&&i===2?'#5fb36f':j===3&&i===0?'#d9483d':'#f7f5f0';g.fillRect(i*32+4,j*20+3,24,14);}})}/></mesh>
    <mesh position={[0.18,1.003,0.2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.14,0.03]}/><M c="#2f3238"/></mesh>
    <mesh position={[0,0.8,0.303]}><planeGeometry args={[0.46,0.05]}/><M c="#2f3238"/></mesh>
  </group>;

// =====================================================================
// 2) 子ども
// =====================================================================
// ぬいぐるみ（くま）：座った姿。顔は目と鼻の点だけ
export const Teddy:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color=LIFE.BEAR})=>{
  const light='#e6c9a0';
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={0.3} round o={0.3}/>
    <mesh position={[0,0.13,0]} scale={[1,1.08,0.9]}><sphereGeometry args={[0.12,24,18]}/><M c={color} r={0.95}/></mesh>
    <mesh position={[0,0.12,0.095]} scale={[1,1.1,0.4]} {...SK}><sphereGeometry args={[0.07,18,12]}/><M c={light} r={0.95}/></mesh>
    <mesh position={[0,0.32,0]} {...SK}><sphereGeometry args={[0.095,24,18]}/><M c={color} r={0.95}/></mesh>
    {[-1,1].map(q=><React.Fragment key={q}>
      <mesh position={[q*0.075,0.4,0]} {...SK}><sphereGeometry args={[0.035,14,10]}/><M c={color} r={0.95}/></mesh>
      <mesh position={[q*0.035,0.34,0.086]} {...SK}><sphereGeometry args={[0.011,10,8]}/><M c="#2b2420"/></mesh>
      <mesh position={[q*0.13,0.17,0.03]} rotation={[0.4,0,q*0.9]} {...SK}><capsuleGeometry args={[0.035,0.08,6,10]}/><M c={color} r={0.95}/></mesh>
      <mesh position={[q*0.08,0.045,0.11]} rotation={[Math.PI/2,0,-q*0.3]} {...SK}><capsuleGeometry args={[0.042,0.07,6,10]}/><M c={color} r={0.95}/></mesh>
      <mesh position={[q*0.095,0.045,0.185]} scale={[1,1,0.4]} {...SK}><sphereGeometry args={[0.034,12,10]}/><M c={light} r={0.95}/></mesh>
    </React.Fragment>)}
    <mesh position={[0,0.3,0.085]} scale={[1,0.8,0.7]} {...SK}><sphereGeometry args={[0.04,14,10]}/><M c={light} r={0.95}/></mesh>
    <mesh position={[0,0.31,0.115]} {...SK}><sphereGeometry args={[0.012,10,8]}/><M c="#2b2420"/></mesh>
  </group>;};
// 積み木：n 個を積む（下から順に at の上へ）。色ばらばら、少し回す
export const Blocks:React.FC<{at?:number[],n?:number,seed?:number,size?:number}>=({at=[0,0,0],n=4,seed=0,size=0.12})=>{
  const C=[LIFE.RED,LIFE.BLUE,LIFE.YELLOW,LIFE.GREEN,'#b79be0','#f2a65a'];
  return <group position={at as any}>
    <Shade w={size*1.2} d={size*1.2} at={[0,0,0]} h={size*n*0.6} o={0.3}/>
    {Array.from({length:n},(_,i)=><RBox key={i} w={size} h={size} d={size} r={size*0.12} at={[(rnd(seed+i)-0.5)*size*0.2,i*size,(rnd(seed*3+i)-0.5)*size*0.2]} rotY={(rnd(seed*5+i)-0.5)*0.7} color={C[Math.floor(rnd(seed*7+i)*6)]} rough={0.5} shadow={false} sink/>)}
  </group>;};
// ボール：2色のしま
export const Ball:React.FC<{at?:number[],r?:number,spin?:number}>=({at=[0,0,0],r=0.11,spin=0})=>
  <group position={at as any}>
    <Shade w={r*2} d={r*2} at={[0,0,0]} h={r*2} round o={0.3}/>
    <mesh position={[0,r,0]} rotation={[0.4,spin,0.3]}><sphereGeometry args={[r,32,20]}/><meshStandardMaterial map={canvasTex('ball',128,64,g=>{const C=['#d9483d','#f7f5f0','#4f86c6','#f7f5f0','#f2c14e','#f7f5f0'];for(let i=0;i<6;i++){g.fillStyle=C[i];g.fillRect(i*128/6,0,128/6+1,64);}})} roughness={0.5}/></mesh>
  </group>;
// 月めくりカレンダー（壁掛け）：at は下の辺の中心で、壁の面に置く。torn 枚めくれた分だけ薄くなる。数字や月の名前は画面に重ねる
export const WallCalendar:React.FC<{at?:number[],rotY?:number,sheets?:number,torn?:number,flip?:number,hi?:number}>=({at=[0,1.2,0],rotY=0,sheets=12,torn=0,flip=0,hi=-1})=>{
  const W=0.42,H=0.5;const left=Math.max(1,sheets-torn);const T=0.004*left;
  const page=canvasTex('cal'+hi,210,250,g=>{g.fillStyle='#fbfaf6';g.fillRect(0,0,210,250);g.fillStyle='#d9483d';g.fillRect(0,0,210,46);
    for(let r=0;r<5;r++)for(let c=0;c<7;c++){const i=r*7+c;g.fillStyle=i===hi?'#d9483d':c===0?'#e9b3ad':'#c9ced4';g.fillRect(14+c*27,64+r*35,19,i===hi?26:5);}});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={W+0.03} h={H+0.06} d={0.012} r={0.006} at={[0,0,0.006]} color="#8d939b" shadow={false}/>
    <RBox w={W} h={H} d={T} r={0.002} at={[0,0.015,0.012+T/2]} color="#f1ede3" shadow={false} sink/>
    <mesh position={[0,0.015+H/2,0.012+T+0.003]}><planeGeometry args={[W-0.006,H-0.006]}/><meshStandardMaterial map={page} roughness={0.9}/></mesh>
    {/* めくっている途中の1枚（上の辺を軸に手前へ） */}
    {flip>0.01&&flip<0.99&&<group position={[0,0.015+H,0.012+T+0.006]} rotation={[-flip*2.4,0,0]} userData={{float:1}}><mesh position={[0,-H/2,0]} userData={{lintSkip:true}}><planeGeometry args={[W-0.006,H-0.006]}/><meshStandardMaterial map={page} side={THREE.DoubleSide} roughness={0.9}/></mesh></group>}
    <RBox w={W+0.03} h={0.04} d={0.03} r={0.008} at={[0,H+0.01,0.015]} color={LIFE.DARK} shadow={false} sink/>
  </group>;};

// =====================================================================
// 3) 閉じこめる・守る
// =====================================================================
// 鉄格子の部屋：床・奥と横の壁・前の鉄格子・引き戸（open 0〜1）。children を中に（床の上が y=0.06）
export const JAIL_FLOOR=0.06;
export const JailCell:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number,open?:number,bed?:boolean,children?:any}>=({at=[0,0,0],rotY=0,w=2.4,d=2.0,h=2.2,open=0,bed=true,children})=>{
  const DW=0.8;const n=Math.round(w/0.12);const bar=(x:number,k:string|number)=><mesh key={k} position={[x,JAIL_FLOOR+(h-0.1)/2,0]} {...SK}><cylinderGeometry args={[0.016,0.016,h-0.1,10]}/><M c={LIFE.IRON} r={0.4} m={0.5}/></mesh>;
  const doorX0=w/2-DW-0.12; // 戸口の左端
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.03} d={d*1.03} at={[0,0,0]} h={1.2} o={0.3}/>
    <RBox w={w} h={JAIL_FLOOR} d={d} r={0.012} at={[0,0,0]} color="#b8b2a6" shadow={false}/>
    <RBox w={w} h={h} d={0.1} r={0.012} at={[0,JAIL_FLOOR,-d/2+0.05]} color="#cfc8ba" shadow={false} sink/>
    {[-1,1].map(q=><RBox key={q} w={0.1} h={h} d={d-0.1} r={0.012} at={[q*(w/2-0.05),JAIL_FLOOR,0.05]} color="#c4bcae" shadow={false} sink/>)}
    {/* 前の鉄格子（戸口のところは空ける）と上下の横棒 */}
    <group position={[0,0,d/2-0.03]}>
      {Array.from({length:n+1},(_,i)=>{const x=-w/2+0.06+i*(w-0.12)/n;return (x>doorX0+0.02&&x<doorX0+DW-0.02)?null:bar(x,i);})}
      {[JAIL_FLOOR+0.03,h*0.5,h+JAIL_FLOOR-0.06].map((y,i)=><React.Fragment key={i}>
        <RBox w={doorX0+w/2-0.04} h={0.04} d={0.04} r={0.008} at={[(-w/2+doorX0)/2,y,0]} color={LIFE.IRON} shadow={false} sink/>
        <RBox w={w/2-doorX0-DW-0.04} h={0.04} d={0.04} r={0.008} at={[(doorX0+DW+w/2)/2,y,0]} color={LIFE.IRON} shadow={false} sink/></React.Fragment>)}
      <RBox w={w-0.1} h={0.05} d={0.05} r={0.008} at={[0,h+JAIL_FLOOR-0.02,0]} color={LIFE.IRON} shadow={false} sink/>
      {/* 引き戸：戸口の前（5cm 手前）を横にすべる */}
      <group position={[doorX0+DW/2-open*(DW-0.05),0,0.05]}>
        {Array.from({length:7},(_,i)=>bar(-DW/2+0.04+i*(DW-0.08)/6,'d'+i))}
        {[JAIL_FLOOR+0.03,h*0.5,h+JAIL_FLOOR-0.1].map((y,i)=><RBox key={i} w={DW} h={0.04} d={0.04} r={0.008} at={[0,y,0]} color={LIFE.IRON} shadow={false} sink/>)}
        <RBox w={0.1} h={0.14} d={0.05} r={0.012} at={[-DW/2+0.07,h*0.5-0.05,0.01]} color={LIFE.DARK} shadow={false} sink/>
      </group>
    </group>
    {bed&&<group position={[-w/2+0.45,JAIL_FLOOR,-0.1]}>
      <RBox w={0.7} h={0.06} d={1.6} r={0.015} at={[0,0.3,0]} color={LIFE.IRON} shadow={false} sink/>
      {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.04} h={0.3} d={0.04} r={0.008} at={[x*0.31,0,z*0.74]} color={LIFE.IRON} shadow={false} sink/>)}
      <RBox w={0.66} h={0.08} d={1.56} r={0.03} at={[0,0.36,0]} color="#d9d4c7" shadow={false} sink/>
      <RBox w={0.4} h={0.06} d={0.26} r={0.03} at={[0,0.44,-0.6]} color="#f1ede3" shadow={false} sink/>
    </group>}
    <group position={[0,JAIL_FLOOR,0]}>{children}</group>
  </group>;};
// 金庫の扉：壁の枠・丸い厚い扉・回すハンドル・かんぬき。open 0〜1 で左のちょうつがいを軸に開く。奥は暗い面
export const VaultDoor:React.FC<{at?:number[],rotY?:number,open?:number,spin?:number}>=({at=[0,0,0],rotY=0,open=0,spin=0})=>{
  const R=0.8,WW=2.4,WH=2.3,CY=1.15;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={WW} d={0.5} at={[0,0,0]} h={1.2} o={0.3}/>
    <RBox w={WW} h={WH} d={0.4} r={0.03} at={[0,0,-0.2]} color="#9aa1aa" shadow={false}/>
    <mesh position={[0,CY,0.003]}><circleGeometry args={[R-0.04,48]}/><M c="#23262c"/></mesh>
    <mesh position={[0,CY,0.02]} {...SK}><torusGeometry args={[R,0.06,12,48]}/><M c="#7d8590" r={0.35} m={0.5}/></mesh>
    <group position={[-R-0.04,CY,0.09]} rotation={[0,-open*1.9,0]}>
      {[-1,1].map(q=><mesh key={q} position={[0,q*0.4,0]} {...SK}><cylinderGeometry args={[0.05,0.05,0.22,14]}/><M c="#5d636b" r={0.4} m={0.5}/></mesh>)}
      <group position={[R+0.04,0,0]}>
        <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[R+0.02,R+0.02,0.16,48]}/><M c="#b9bfc7" r={0.35} m={0.5}/></mesh>
        <mesh position={[0,0,0.085]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[R*0.72,R*0.72,0.03,48]}/><M c="#9aa1aa" r={0.35} m={0.5}/></mesh>
        {Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*R*0.88,Math.sin(a)*R*0.88,0.082]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.035,0.035,0.02,12]}/><M c="#5d636b" r={0.4} m={0.5}/></mesh>;})}
        <group position={[0,0,0.11]} rotation={[0,0,spin]}>
          <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.07,0.07,0.06,20]}/><M c="#5d636b" r={0.4} m={0.5}/></mesh>
          <mesh position={[0,0,0.03]} {...SK}><torusGeometry args={[0.26,0.022,10,36]}/><M c="#d8b45a" r={0.3} m={0.6}/></mesh>
          {[0,1,2].map(i=><mesh key={i} position={[0,0,0.03]} rotation={[0,0,i*Math.PI/3]} {...SK}><boxGeometry args={[0.52,0.03,0.022]}/><M c="#d8b45a" r={0.3} m={0.6}/></mesh>)}
        </group>
      </group>
    </group>
  </group>;};
// 見張り塔：4本の足・すじかい・小屋・屋根・ライト（lamp が向く角度）
export const GuardTower:React.FC<{at?:number[],rotY?:number,h?:number,lamp?:number,on?:boolean}>=({at=[0,0,0],rotY=0,h=3.2,lamp=0,on=true})=>{
  const B=0.75;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={2.0} d={2.0} at={[0,0,0]} h={2.0} o={0.28}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><Strut key={i} a={[x*B*1.15,0,z*B*1.15]} b={[x*B,h,z*B]} r={0.05} color={LIFE.WOOD2}/>)}
    {[0,1,2,3].map(i=>{const a=i*Math.PI/2;const p=(q:number,y:number,k:number)=>[Math.cos(a)*B*k-q*Math.sin(a)*B*k,y,Math.sin(a)*B*k+q*Math.cos(a)*B*k];
      return <React.Fragment key={i}><Strut a={p(-1,0.3,1.13)} b={p(1,h*0.55,1.07)} r={0.025} color={LIFE.WOOD2}/><Strut a={p(1,h*0.55,1.07)} b={p(-1,h-0.1,1.0)} r={0.025} color={LIFE.WOOD2}/></React.Fragment>;})}
    <RBox w={B*2+0.5} h={0.1} d={B*2+0.5} r={0.02} at={[0,h,0]} color={LIFE.WOOD} shadow={false} sink/>
    <RBox w={B*2+0.3} h={0.5} d={B*2+0.3} r={0.02} at={[0,h+0.1,0]} color="#a8743f" shadow={false} sink/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.08} h={0.7} d={0.08} r={0.015} at={[x*(B+0.1),h+0.6,z*(B+0.1)]} color={LIFE.WOOD2} shadow={false} sink/>)}
    <mesh position={[0,h+1.3+0.25,0]} rotation={[0,Math.PI/4,0]} {...SK}><coneGeometry args={[B*1.9,0.5,4]}/><M c="#6b727c" r={0.6}/></mesh>
    <group position={[0,h+0.72,B+0.2]} rotation={[0.35,lamp,0]}>
      <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.16,0.11,0.22,20]}/><M c={LIFE.DARK}/></mesh>
      <mesh position={[0,0,0.113]}><circleGeometry args={[0.145,24]}/><meshBasicMaterial color={on?'#fff3c8':'#8d939b'} toneMapped={false}/></mesh>
    </group>
    <Strut a={[0,h+0.6,B+0.15]} b={[0,h+0.72,B+0.2]} r={0.02} color={LIFE.DARK}/>
  </group>;};
// 金網の柵（local x 方向に len）：柱・金網（あみ目の模様、すき間は抜ける）・上の有刺鉄線
export const WireFence:React.FC<{at?:number[],rotY?:number,len?:number,h?:number,barbed?:boolean}>=({at=[0,0,0],rotY=0,len=4,h=1.8,barbed=true})=>{
  const n=Math.max(1,Math.round(len/1.3));
  const tex=canvasTex('wire',64,64,g=>{g.clearRect(0,0,64,64);g.strokeStyle='#7d8590';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.moveTo(-32,32);g.lineTo(32,96);g.moveTo(32,-32);g.lineTo(96,32);g.moveTo(96,32);g.lineTo(32,96);g.moveTo(-32,32);g.lineTo(32,-32);g.stroke();},[Math.round(len/0.12),Math.round(h/0.12)]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len} d={0.2} at={[0,0,0]} h={0.5} o={0.22}/>
    {Array.from({length:n+1},(_,i)=>{const x=-len/2+i*len/n;return <React.Fragment key={i}><Strut a={[x,0,0]} b={[x,h+0.02,0]} r={0.028} color={LIFE.IRON}/>
      {barbed&&<Strut a={[x,h,0]} b={[x,h+0.26,0.14]} r={0.018} color={LIFE.IRON}/>}</React.Fragment>;})}
    <mesh position={[0,h/2+0.02,0]} {...SK}><planeGeometry args={[len,h-0.04]}/><meshStandardMaterial map={tex} transparent alphaTest={0.5} side={THREE.DoubleSide} roughness={0.5} metalness={0.3}/></mesh>
    <Strut a={[-len/2,h,0]} b={[len/2,h,0]} r={0.014} color={LIFE.IRON}/><Strut a={[-len/2,0.04,0]} b={[len/2,0.04,0]} r={0.014} color={LIFE.IRON}/>
    {barbed&&[0.09,0.17,0.25].map((y,j)=><React.Fragment key={j}><Strut a={[-len/2,h+y,y*0.54]} b={[len/2,h+y,y*0.54]} r={0.006} color="#5d636b"/>
      {Array.from({length:Math.round(len/0.22)},(_,i)=><mesh key={i} position={[-len/2+0.11+i*0.22+j*0.07,h+y,y*0.54]} rotation={[0.6,0,Math.PI/4]} {...SK}><boxGeometry args={[0.05,0.008,0.008]}/><M c="#5d636b"/></mesh>)}</React.Fragment>)}
  </group>;};
// 手錠：2つの輪と鎖（机に寝かせる）
export const Handcuffs:React.FC<{at?:number[],rotY?:number,s?:number}>=({at=[0,0,0],rotY=0,s=1})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.3} d={0.14} at={[0,0,0]} h={0.03} o={0.3}/>
    {[-1,1].map(q=><group key={q} position={[q*0.095,0.012,0]}>
      <mesh rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.045,0.011,10,28]}/><M c={LIFE.STEEL} r={0.3} m={0.7}/></mesh>
      <RBox w={0.035} h={0.024} d={0.05} r={0.006} at={[-q*0.045,-0.012,0]} color="#8d939b" rough={0.3} shadow={false} sink/>
    </group>)}
    {[-0.022,0,0.022].map((x,i)=><mesh key={i} position={[x,0.012,0]} rotation={[i%2?0:Math.PI/2,0,0]} scale={[1.3,1,1]} {...SK}><torusGeometry args={[0.012,0.004,6,14]}/><M c={LIFE.STEEL} r={0.3} m={0.7}/></mesh>)}
  </group>;
// バリケード：A形の足2つ＋しまの板2枚＋上の黄色い灯
export const Barricade:React.FC<{at?:number[],rotY?:number,w?:number,blink?:boolean}>=({at=[0,0,0],rotY=0,w=1.6,blink=true})=>{
  const stripe=canvasTex('stripe',128,32,g=>{g.fillStyle='#f7f5f0';g.fillRect(0,0,128,32);g.fillStyle='#e0703a';for(let i=-1;i<5;i++){g.beginPath();g.moveTo(i*32,32);g.lineTo(i*32+16,32);g.lineTo(i*32+48,0);g.lineTo(i*32+32,0);g.fill();}},[Math.round(w/0.8),1]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w} d={0.5} at={[0,0,0]} h={0.6} o={0.28}/>
    {[-1,1].map(q=><React.Fragment key={q}><Strut a={[q*(w/2-0.12),0,-0.22]} b={[q*(w/2-0.12),1.0,0]} r={0.022} color={LIFE.DARK}/><Strut a={[q*(w/2-0.12),0,0.22]} b={[q*(w/2-0.12),1.0,0]} r={0.022} color={LIFE.DARK}/>
      <mesh position={[q*(w/2-0.12),1.05,0]} {...SK}><sphereGeometry args={[0.05,14,10]}/><meshBasicMaterial color={blink?'#ffc64a':'#a8843a'} toneMapped={false}/></mesh></React.Fragment>)}
    {[0.5,0.82].map(y=>{const z=0.22*(1-y)+0.028;return <group key={y} position={[0,y,z]} rotation={[-0.22,0,0]}>
      <mesh {...SK}><boxGeometry args={[w,0.16,0.025]}/><M c="#f7f5f0"/></mesh>
      <mesh position={[0,0,0.0155]}><planeGeometry args={[w-0.01,0.15]}/><meshStandardMaterial map={stripe} roughness={0.7}/></mesh></group>;})}
  </group>;};

// =====================================================================
// 4) 工場と手
// =====================================================================
// コンベア（local x 方向に len）：足・枠・黒い帯（t で流れる模様）・ローラー。帯の上面の高さ CONVEYOR_TOP
export const CONVEYOR_TOP=0.8;
export const Conveyor:React.FC<{at?:number[],rotY?:number,len?:number,t?:number,speed?:number}>=({at=[0,0,0],rotY=0,len=4,t=0,speed=0.5})=>{
  const W=0.6;const tex=canvasTex('belt',64,64,g=>{g.fillStyle='#3b3f4a';g.fillRect(0,0,64,64);g.fillStyle='#4a5058';g.fillRect(0,0,6,64);},[Math.round(len/0.25),1]);
  tex.offset.x=-((t*speed/0.25)%1);
  const n=Math.max(2,Math.round(len/1.2)+1);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len} d={W*1.1} at={[0,0,0]} h={0.8} o={0.28}/>
    {Array.from({length:n},(_,i)=>{const x=-len/2+0.15+i*(len-0.3)/(n-1);return [-1,1].map(q=><Strut key={i+'_'+q} a={[x,0,q*(W/2-0.03)]} b={[x,CONVEYOR_TOP-0.1,q*(W/2-0.03)]} r={0.025} color={LIFE.IRON}/>);})}
    {[-1,1].map(q=><RBox key={q} w={len} h={0.1} d={0.04} r={0.01} at={[0,CONVEYOR_TOP-0.1,q*(W/2)]} color="#f2c14e" shadow={false} sink/>)}
    <RBox w={len-0.02} h={0.06} d={W-0.05} r={0.02} at={[0,CONVEYOR_TOP-0.06,0]} color="#2f3238" shadow={false} sink/>
    <mesh position={[0,CONVEYOR_TOP+0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len-0.08,W-0.1]}/><meshStandardMaterial map={tex} roughness={0.9}/></mesh>
    {[-1,1].map(q=><mesh key={'r'+q} position={[q*(len/2-0.02),CONVEYOR_TOP-0.03,0]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.035,0.035,W-0.04,16]}/><M c={LIFE.STEEL} r={0.3} m={0.5}/></mesh>)}
  </group>;};
// ロボットアーム（工場の機械）：台・回る土台・2本の腕・つかむ先。yaw 向き、a1 肩、a2 ひじ、grip 0（開く）〜1（閉じる）
export const RobotArm:React.FC<{at?:number[],rotY?:number,yaw?:number,a1?:number,a2?:number,grip?:number,color?:string}>=({at=[0,0,0],rotY=0,yaw=0,a1=0.5,a2=1.4,grip=0,color='#e0703a'})=>{
  const L1=0.75,L2=0.65;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.8} round o={0.3}/>
    <mesh position={[0,0.06,0]}><cylinderGeometry args={[0.26,0.3,0.12,32]}/><M c={LIFE.DARK}/></mesh>
    <group position={[0,0.12,0]} rotation={[0,yaw,0]}>
      <mesh position={[0,0.1,0]} {...SK}><cylinderGeometry args={[0.18,0.2,0.2,24]}/><M c={color} r={0.45}/></mesh>
      <group position={[0,0.28,0]} rotation={[0,0,-a1]}>
        <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.11,0.11,0.26,20]}/><M c={LIFE.DARK}/></mesh>
        <mesh position={[0,L1/2,0]} {...SK}><capsuleGeometry args={[0.075,L1-0.1,8,16]}/><M c={color} r={0.45}/></mesh>
        <group position={[0,L1,0]} rotation={[0,0,-a2]}>
          <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.09,0.09,0.22,20]}/><M c={LIFE.DARK}/></mesh>
          <mesh position={[0,L2/2,0]} {...SK}><capsuleGeometry args={[0.058,L2-0.08,8,16]}/><M c={color} r={0.45}/></mesh>
          <group position={[0,L2,0]}>
            <mesh position={[0,0.03,0]} {...SK}><cylinderGeometry args={[0.06,0.06,0.07,16]}/><M c={LIFE.DARK}/></mesh>
            {[-1,1].map(q=><mesh key={q} position={[0,0.13,q*(0.075-grip*0.045)]} {...SK}><boxGeometry args={[0.05,0.14,0.022]}/><M c={LIFE.STEEL} r={0.3} m={0.5}/></mesh>)}
            <mesh position={[0,0.065,0]} {...SK}><boxGeometry args={[0.06,0.02,0.2]}/><M c={LIFE.STEEL} r={0.3} m={0.5}/></mesh>
          </group>
        </group>
      </group>
    </group>
  </group>;};
// 手（人の手）：そで・てのひら・指。point=true で人さし指だけ伸ばす（ボタンを押す・指さす）。宙に浮く印つき。指先は local +z、at は手首
export const Hand:React.FC<{at?:number[],rot?:number[],s?:number,skin?:string,sleeve?:string,point?:boolean}>=({at=[0,1,0],rot=[0,0,0],s=1,skin=TOWN.SKIN[0],sleeve='#3f6aa0',point=true})=>{
  const F=[[-0.03,0.085],[-0.01,0.095],[0.01,0.09],[0.03,0.075]];
  return <group position={at as any} rotation={rot as any} scale={s} userData={{float:1}}>
    <mesh position={[0,0,-0.1]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.045,0.055,0.2,18]}/><M c={sleeve} r={0.8}/></mesh>
    <mesh position={[0,0,-0.005]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.047,0.047,0.02,18]}/><M c={LIFE.WHITE}/></mesh>
    <RBox w={0.085} h={0.03} d={0.09} r={0.014} at={[0,-0.015,0.05]} color={skin} rough={0.7} shadow={false} sink/>
    {F.map(([x,L],i)=>{const ext=!point||i===0;return ext?
      <mesh {...SK} key={i} position={[x,0,0.095+L/2]} rotation={[Math.PI/2,0,0]}><capsuleGeometry args={[0.0105,L,6,10]}/><M c={skin} r={0.7}/></mesh>:
      <mesh {...SK} key={i} position={[x,-0.012,0.1]} rotation={[0.2,0,0]}><capsuleGeometry args={[0.0115,0.012,6,10]}/><M c={skin} r={0.7}/></mesh>;})}
    <mesh {...SK} position={[-0.05,-0.004,0.05]} rotation={[Math.PI/2,0,0.6]}><capsuleGeometry args={[0.012,0.04,6,10]}/><M c={skin} r={0.7}/></mesh>
  </group>;};
// 姿見：木の枠・足・鏡の面（明るい銀色の不透明な面。映りこみは作らない）
export const StandMirror:React.FC<{at?:number[],rotY?:number,h?:number}>=({at=[0,0,0],rotY=0,h=1.7})=>{
  const W=0.6;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.1} d={0.5} at={[0,0,0]} h={1.0} o={0.28}/>
    {[-1,1].map(q=><React.Fragment key={q}><Strut a={[q*(W/2-0.03),0,0.2]} b={[q*(W/2-0.03),0.5,0]} r={0.02} color={LIFE.WOOD2}/><Strut a={[q*(W/2-0.03),0,-0.2]} b={[q*(W/2-0.03),0.5,0]} r={0.02} color={LIFE.WOOD2}/></React.Fragment>)}
    <group position={[0,0.12,0]} rotation={[-0.08,0,0]}>
      <RBox w={W} h={h-0.12} d={0.04} r={0.015} at={[0,0,0]} color={LIFE.WOOD2} shadow={false} sink/>
      <mesh position={[0,(h-0.12)/2,0.023]}><planeGeometry args={[W-0.08,h-0.2]}/><meshStandardMaterial map={canvasTex('mirror',64,128,g=>{const gr=g.createLinearGradient(0,0,64,128);gr.addColorStop(0,'#eef4f7');gr.addColorStop(0.45,'#cfdde6');gr.addColorStop(0.55,'#e6eff4');gr.addColorStop(1,'#bccdd8');g.fillStyle=gr;g.fillRect(0,0,64,128);})} roughness={0.2} metalness={0.2}/></mesh>
    </group>
  </group>;};
