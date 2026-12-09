// 電波・宇宙・寝室の部品キット（SpaceKit）。2色の図解キット（MonoKit）の色と決まりに合わせた汎用部品
// ・枕元のラジオ（RadioSet：周波数ダイヤルと雑音の波）・電波望遠鏡の皿（RadioDish）・電子レンジ（Microwave）
// ・窓（WindowWall：朝の光つき）・留守番電話（AnswerPhone）・星空（StarField）・否定の小物（Ufo / Siren / Megaphone / RedCross）
// 決まり（MonoKit と同じ）: at は底の中心。物はすべて底を床（または載せる物の上面）にそろえる。影は Shade。文字は3Dに書かない
//   ラジオの目盛りは文字でなく線。赤は意味のある1か所（針・特別な波・×）。発光は使わない
import React,{useMemo,useLayoutEffect,useRef} from 'react';
import * as THREE from 'three';
import {Shade,RBox} from './SoftKit';
import {MONO,clamp01,ease} from './MonoKit';

const SK={userData:{allowSink:true}};
const FLT={userData:{float:1,allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number,side?:THREE.Side}>=({c,r=0.85,m=0,side})=><meshStandardMaterial color={c} roughness={r} metalness={m} side={side}/>;
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const mixc=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp01(k)).getHexString();

// =====================================================================
// 1) 枕元のラジオ：本体は角丸の箱。左にスピーカーの穴、右に周波数の窓（目盛りは線）と赤い針、下に2つのつまみ、うしろにアンテナ
//    needle: 針の位置 0〜1（窓の左端〜右端）  wave: 雑音の波の大きさ 0〜1（0で平らな線）  redFrom/redTo: 波のうち赤くする範囲 0〜1
//    t: 秒（波の動き）  at は底の中心（正面は +z）
// =====================================================================
export const RADIO_W=0.46,RADIO_H=0.25,RADIO_D=0.15;
export const RadioSet:React.FC<{at?:number[],rotY?:number,s?:number,needle?:number,wave?:number,t?:number,redFrom?:number,redTo?:number,showWave?:boolean}>=
({at=[0,0,0],rotY=0,s=1,needle=0.62,wave=1,t=0,redFrom=0.5,redTo=0.5,showWave=true})=>{
  const W=RADIO_W,H=RADIO_H,D=RADIO_D,front=D/2;
  const grille=useMemo(()=>{const a:number[][]=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)a.push([-W/2+0.045+c*0.0285,0.055+r*0.0285]);return a;},[]);
  const ticks=useMemo(()=>Array.from({length:21},(_,i)=>i),[]);
  const dialW=0.2,dialH=0.07,dialX=0.105,dialY=0.15;
  const nx=dialX-dialW/2+0.012+needle*(dialW-0.024);
  const N=56,waveW=0.4;
  const ref=useRef<THREE.InstancedMesh>(null);
  const m4=useMemo(()=>new THREE.Matrix4(),[]),col=useMemo(()=>new THREE.Color(),[]);
  useLayoutEffect(()=>{const im=ref.current;if(!im)return;
    for(let i=0;i<N;i++){const u=i/(N-1);
      const n=0.5+0.5*Math.sin(i*1.9+t*7+Math.sin(i*0.8+t*2.3)*2.2)*Math.sin(i*0.37-t*3.1+1.3);
      const h=0.004+wave*(0.012+0.05*n);
      m4.makeScale(1,h/0.01,1);m4.setPosition(-waveW/2+u*waveW,0,0);im.setMatrixAt(i,m4);
      const red=u>=redFrom&&u<=redTo;col.set(red?MONO.RED:MONO.BAR);im.setColorAt(i,col);}
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;});
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W*1.05} d={D*1.4} at={[0,0,0]} h={H} o={0.34}/>
    {/* アンテナ（うしろの角から斜め上へ。底は本体の上面） */}
    <mesh position={[W/2-0.06,H+0.11,-0.03]} rotation={[0,0,-0.18]} {...SK}><cylinderGeometry args={[0.004,0.005,0.22,8]}/><M c={MONO.LIGHT} r={0.5} m={0.3}/></mesh>
    <RBox w={W} h={H} d={D} r={0.03} color={MONO.OBJ} rough={0.8} shadow={false} sink/>
    {/* スピーカーの穴（正面から3mm手前の小さな円板） */}
    <group position={[0,0,front+0.003]}>
      {grille.map((p,i)=><mesh key={i} position={[p[0],p[1],0]} {...SK}><circleGeometry args={[0.0095,12]}/><meshStandardMaterial color="#1d2430" roughness={1}/></mesh>)}
    </group>
    {/* 周波数の窓：暗い板→目盛りの線→赤い針（面を3mmずつずらす） */}
    <mesh position={[dialX,dialY,front+0.003]} {...SK}><planeGeometry args={[dialW,dialH]}/><meshStandardMaterial color="#1b2230" roughness={0.7}/></mesh>
    {ticks.map(i=>{const x=dialX-dialW/2+0.012+i/20*(dialW-0.024);const big=i%5===0;
      return <mesh key={i} position={[x,dialY-0.012+(big?0.004:0.0),front+0.0062]} {...SK}><boxGeometry args={[0.0018,big?0.032:0.02,0.001]}/><M c={MONO.LIGHT} r={0.6}/></mesh>;})}
    <mesh position={[nx,dialY,front+0.0095]} {...SK}><boxGeometry args={[0.0032,dialH*0.86,0.0014]}/><M c={MONO.RED} r={0.5}/></mesh>
    {/* つまみ2つ（円柱を正面向きに寝かせる） */}
    {[0.07,0.145].map((x,i)=><mesh key={i} position={[x,0.07,front+0.011]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.024,0.026,0.022,24]}/><M c={MONO.LIGHT} r={0.6}/></mesh>)}
    {/* 雑音の波：本体の上に浮く細い棒の列。中心は上面から 0.09 上。底を持たないので float */}
    {showWave&&<instancedMesh ref={ref} args={[undefined as any,undefined as any,N]} frustumCulled={false} position={[0,H+0.1,0]} userData={{float:1,allowSink:true,lintSkip:true}}>
      <boxGeometry args={[0.0042,0.01,0.004]}/><meshStandardMaterial color="#ffffff" roughness={0.7}/></instancedMesh>}
  </group>;};

// =====================================================================
// 2) 電波望遠鏡の皿：台座（底が at）・首・放物面の皿・給電部。az: 向き（ラジアン）  el: 上向き角（0 水平〜1.4 ほぼ真上）
// =====================================================================
export const RadioDish:React.FC<{at?:number[],s?:number,az?:number,el?:number,r?:number}>=({at=[0,0,0],s=1,az=0,el=0.9,r=0.5})=>{
  const geo=useMemo(()=>{const pts:THREE.Vector2[]=[];const f=r*0.8; // 焦点距離
    for(let i=0;i<=20;i++){const x=r*i/20;pts.push(new THREE.Vector2(x,(x*x)/(4*f)));}
    const g=new THREE.LatheGeometry(pts,40);return g;},[r]);
  const f=r*0.8,depth=(r*r)/(4*f);
  const PH=r*0.9; // 台座の高さ
  return <group position={at as any} scale={s}>
    <Shade w={r*1.0} d={r*1.0} at={[0,0,0]} h={PH+r} round o={0.34}/>
    <mesh position={[0,0.02,0]} {...SK}><cylinderGeometry args={[r*0.34,r*0.4,0.04,24]}/><M c={MONO.OBJ2}/></mesh>
    <mesh position={[0,0.04+PH/2,0]} {...SK}><cylinderGeometry args={[r*0.1,r*0.13,PH,16]}/><M c={MONO.OBJ}/></mesh>
    <group position={[0,0.04+PH,0]} rotation={[0,az,0]}>
      <mesh rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[r*0.07,r*0.07,r*0.5,16]}/><M c={MONO.OBJ2}/></mesh>
      {/* 皿：軸まわりに el だけ起こす。皿の開く向きを +z、そこから上へ */}
      <group rotation={[-(Math.PI/2-el)*1,0,0]}>
        <group rotation={[Math.PI/2,0,0]}>
          <mesh geometry={geo} position={[0,0,0]} rotation={[0,0,0]} {...SK}><M c={MONO.LIGHT} r={0.55} side={THREE.DoubleSide}/></mesh>
          {/* 給電部：皿のふちの3点から焦点の位置へ3本の支柱。先に赤い小さな円柱 */}
          {[0,1,2].map(i=>{const an=i*Math.PI*2/3+0.5;const A=new THREE.Vector3(Math.cos(an)*r*0.92,(r*0.92)**2/(4*f),Math.sin(an)*r*0.92),B=new THREE.Vector3(0,f*0.9,0);
            const mid=A.clone().add(B).multiplyScalar(0.5),dir=B.clone().sub(A),len=dir.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());
            return <mesh key={i} position={mid} quaternion={q} {...SK}><cylinderGeometry args={[0.005,0.005,len,6]}/><M c={MONO.OBJ2}/></mesh>;})}
          <mesh position={[0,f*0.9,0]} {...SK}><cylinderGeometry args={[r*0.05,r*0.05,r*0.12,12]}/><M c={MONO.RED} r={0.5}/></mesh>
        </group>
      </group>
    </group>
  </group>;};

// =====================================================================
// 3) 電子レンジ：本体（底が at、正面は +z）。open: ドアの開き 0〜1（左の蝶番で開く）  run: 動作中（庫内が少し明るい）
// =====================================================================
export const MW_W=0.5,MW_H=0.3,MW_D=0.36;
export const Microwave:React.FC<{at?:number[],rotY?:number,s?:number,open?:number,run?:number,t?:number}>=({at=[0,0,0],rotY=0,s=1,open=0,run=0,t=0})=>{
  const W=MW_W,H=MW_H,D=MW_D,wall=0.02,front=D/2;
  const doorW=0.34,doorX=-W/2+wall+doorW/2; // ドアは左の蝶番
  const hinge=-W/2+wall;
  const ang=-ease(open)*1.75;
  const cavity=mixc('#232b38','#9a8f78',run*0.5);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W*1.06} d={D*1.12} at={[0,0,0]} h={H} o={0.34}/>
    {/* 殻：底・天井・うしろ・左右。庫内は暗い色の板を奥に（面を重ねない） */}
    <RBox w={W} h={wall} d={D} r={0.004} at={[0,0,0]} color={MONO.OBJ2} shadow={false} sink/>
    <RBox w={W} h={wall} d={D} r={0.004} at={[0,H-wall,0]} color={MONO.LIGHT} shadow={false} sink/>
    <RBox w={W} h={H-2*wall} d={wall} r={0.003} at={[0,wall,-front+wall/2]} color={MONO.LIGHT} shadow={false} sink/>
    <RBox w={wall} h={H-2*wall} d={D} r={0.003} at={[-W/2+wall/2,wall,0]} color={MONO.LIGHT} shadow={false} sink/>
    <RBox w={0.14} h={H-2*wall} d={D} r={0.004} at={[W/2-0.07,wall,0]} color={MONO.LIGHT} shadow={false} sink/>
    <mesh position={[(hinge+ (W/2-0.14))/2,H/2,-front+wall+0.004]} {...SK}><planeGeometry args={[W/2-0.14-hinge,H-2*wall-0.004]}/><meshStandardMaterial color={cavity} roughness={0.9}/></mesh>
    {/* 回転皿（庫内の底から3mm上） */}
    <mesh position={[(hinge+(W/2-0.14))/2,wall+0.004,0]} {...SK}><cylinderGeometry args={[0.1,0.1,0.006,28]}/><M c={MONO.BAR}/></mesh>
    {/* 操作パネル（右の柱の正面から3mm手前）：表示（赤）とボタン */}
    <mesh position={[W/2-0.07,H*0.75,front+0.003]} {...SK}><planeGeometry args={[0.09,0.05]}/><meshStandardMaterial color="#1b2230" roughness={0.7}/></mesh>
    <mesh position={[W/2-0.07,H*0.75,front+0.0062]} {...SK}><boxGeometry args={[0.05,0.012,0.001]}/><M c={MONO.RED} r={0.5}/></mesh>
    {[0.5,0.38,0.26].map((y,i)=><mesh key={i} position={[W/2-0.07,H*y*1.0-0.01,front+0.006]} {...SK}><boxGeometry args={[0.07,0.022,0.006]}/><M c={MONO.OBJ} r={0.6}/></mesh>)}
    {/* ドア：蝶番の位置で回る。ガラスは濃い板（半透明にしない） */}
    <group position={[hinge,0,front]} rotation={[0,ang,0]}>
      <RBox w={doorW} h={H-2*wall} d={0.022} r={0.006} at={[doorW/2,wall,0.011]} color={MONO.OBJ} shadow={false} sink/>
      <mesh position={[doorW/2,H/2,0.0245]} {...SK}><planeGeometry args={[doorW-0.06,H-0.1]}/><meshStandardMaterial color="#161c26" roughness={0.5}/></mesh>
      <mesh position={[doorW-0.02,H/2,0.03]} {...SK}><boxGeometry args={[0.012,0.1,0.012]}/><M c={MONO.LIGHT} r={0.5}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 4) 窓つきの壁：壁（底が at、正面は +z、窓は壁の中央）。dawn: 0 夜〜1 朝（外の色と、床に伸びる光の帯）
//    curtain: カーテンの閉まり具合 0（開）〜1（閉）
// =====================================================================
export const WIN_W=1.1,WIN_H=1.2,WIN_SILL=1.25,WALL_W=3.2,WALL_H=2.8;
export const WindowWall:React.FC<{at?:number[],s?:number,dawn?:number,curtain?:number,wall?:string}>=({at=[0,0,0],s=1,dawn=0,curtain=0.15,wall='#3a4456'})=>{
  const T=0.12,sx=(WALL_W-WIN_W)/2,top=WALL_H-WIN_SILL-WIN_H;
  const sky=mixc('#10141c','#7a879b',ease(dawn));
  const cw=WIN_W/2*clamp01(curtain)+0.12;
  return <group position={at as any} scale={s}>
    {/* 壁を窓の穴のまわりに4枚で作る（穴の奥に外の色の板） */}
    <RBox w={sx} h={WALL_H} d={T} r={0.004} at={[-(WIN_W/2+sx/2),0,0]} color={wall} shadow={false} sink/>
    <RBox w={sx} h={WALL_H} d={T} r={0.004} at={[(WIN_W/2+sx/2),0,0]} color={wall} shadow={false} sink/>
    <RBox w={WIN_W} h={WIN_SILL} d={T} r={0.004} at={[0,0,0]} color={wall} shadow={false} sink/>
    <RBox w={WIN_W} h={top} d={T} r={0.004} at={[0,WIN_SILL+WIN_H,0]} color={wall} shadow={false} sink/>
    <mesh position={[0,WIN_SILL+WIN_H/2,-T/2-0.02]} {...SK}><planeGeometry args={[WIN_W+0.2,WIN_H+0.2]}/><meshBasicMaterial color={sky}/></mesh>
    {/* 窓枠（十字の桟）と窓台 */}
    <mesh position={[0,WIN_SILL+WIN_H/2,0.0]} {...SK}><boxGeometry args={[0.03,WIN_H,0.05]}/><M c={MONO.LIGHT}/></mesh>
    <mesh position={[0,WIN_SILL+WIN_H*0.55,0.0]} {...SK}><boxGeometry args={[WIN_W,0.03,0.05]}/><M c={MONO.LIGHT}/></mesh>
    <RBox w={WIN_W+0.16} h={0.035} d={0.2} r={0.01} at={[0,WIN_SILL-0.0,0.06]} color={MONO.LIGHT} shadow={false} sink/>
    {/* カーテン（左右、ひだは縦の細い箱を並べる） */}
    {[-1,1].map(q=><group key={q} position={[q*(WIN_W/2+0.02-cw/2+0.0),0,T/2+0.04]}>
      {Array.from({length:7},(_,i)=><mesh key={i} position={[(i-3)*cw/7,WIN_SILL+WIN_H/2+0.1,(i%2)*0.012]} {...SK}><boxGeometry args={[cw/7*0.98,WIN_H+0.5,0.02]}/><M c={i%2?MONO.OBJ2:'#4b566a'} r={1}/></mesh>)}
    </group>)}
    {/* 朝の光：窓から床へ伸びる薄い帯（床から3mm上。夜は消える） */}
    <mesh position={[0,0.004,1.4]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}} renderOrder={1}><planeGeometry args={[WIN_W*0.9,2.6]}/><meshBasicMaterial color="#e9edf3" transparent opacity={0.16*ease(dawn)} depthWrite={false}/></mesh>
  </group>;};

// =====================================================================
// 5) 留守番電話：本体（底が at、正面は +z）。blink: 赤いランプの点滅 0〜1（0で消灯）  t: 秒
// =====================================================================
export const AnswerPhone:React.FC<{at?:number[],rotY?:number,s?:number,blink?:number,t?:number,lifted?:number}>=({at=[0,0,0],rotY=0,s=1,blink=1,t=0,lifted=0})=>{
  const on=blink>0&&Math.sin(t*2*Math.PI*1.4)>0;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.34} d={0.28} at={[0,0,0]} h={0.12} o={0.34}/>
    <RBox w={0.32} h={0.06} d={0.24} r={0.02} color={MONO.OBJ} shadow={false} sink/>
    {/* ボタン（上面から3mm上の小さな箱を3×4） */}
    {Array.from({length:12},(_,i)=><mesh key={i} position={[0.06+(i%3)*0.045-0.0,0.063,-0.03+Math.floor(i/3)*0.04-0.0]} {...SK}><boxGeometry args={[0.032,0.006,0.03]}/><M c={MONO.LIGHT} r={0.6}/></mesh>)}
    {/* テープの窓 */}
    <mesh position={[-0.085,0.0605,0.04]} rotation={[-Math.PI/2,0,0]} {...SK}><planeGeometry args={[0.1,0.06]}/><meshStandardMaterial color="#1b2230" roughness={0.7}/></mesh>
    {/* 受話器：2本の台に載る横長の角丸箱（lifted で持ち上がる） */}
    {[-0.12,0.12].map(x=><mesh key={x} position={[x,0.078,-0.07]} {...SK}><boxGeometry args={[0.05,0.036,0.07]}/><M c={MONO.OBJ2}/></mesh>)}
    <RBox w={0.3} h={0.04} d={0.06} r={0.018} at={[0,0.096+lifted*0.1,-0.07]} color={MONO.LIGHT} shadow={false} sink/>
    {/* ランプ（赤＝意味のある1か所） */}
    <mesh position={[0.11,0.0605,0.09]} rotation={[-Math.PI/2,0,0]} {...SK}><circleGeometry args={[0.014,16]}/><meshStandardMaterial color={on?MONO.RED:'#4a2a2c'} roughness={0.6}/></mesh>
  </group>;};

// =====================================================================
// 6) 星空：遠くの球殻に小さな点を散らす（背景。カメラの動きで視差が出る）。at は球殻の中心
//    n: 点の数  radius: 半径  red: 赤い点の数（意味のある数だけ）
// =====================================================================
export const StarField:React.FC<{at?:number[],n?:number,radius?:number,red?:number,seed?:number,size?:number}>=({at=[0,6,0],n=700,radius=60,red=0,seed=5,size=0.16})=>{
  const ref=useRef<THREE.InstancedMesh>(null);
  const m4=useMemo(()=>new THREE.Matrix4(),[]),col=useMemo(()=>new THREE.Color(),[]);
  useLayoutEffect(()=>{const im=ref.current;if(!im)return;
    for(let i=0;i<n;i++){const u=rnd(i*3+seed),v=rnd(i*5+seed+1);
      const th=u*Math.PI*2,ph=Math.acos(1-v*1.0*0.98); // 上半球寄り（真上〜水平線の少し下）
      const x=Math.sin(ph)*Math.cos(th)*radius,y=Math.cos(ph)*radius*0.9,z=Math.sin(ph)*Math.sin(th)*radius;
      const sc=(0.5+rnd(i*7+seed)*1.0)*size*(i<red?2.2:1);
      m4.makeScale(sc,sc,sc);m4.setPosition(x,y,z);im.setMatrixAt(i,m4);
      col.set(i<red?MONO.RED:mixc('#8d97a8','#eef1f5',rnd(i*11+seed)));im.setColorAt(i,col);}
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;},[n,radius,red,seed,size]);
  return <group position={at as any}><instancedMesh ref={ref} args={[undefined as any,undefined as any,n]} frustumCulled={false} userData={{float:1,allowSink:true,lintSkip:true}}>
    <sphereGeometry args={[1,6,4]}/><meshBasicMaterial color="#ffffff"/></instancedMesh></group>;};

// =====================================================================
// 7) 否定の小物：円盤（Ufo）・回転灯（Siren）・メガホン（Megaphone）と、その上に重ねる赤い×（RedCross）
// =====================================================================
export const Ufo:React.FC<{at?:number[],s?:number}>=({at=[0,0,0],s=1})=>{
  const geo=useMemo(()=>{const pts=[[0,0],[0.5,0.0],[0.62,0.04],[0.5,0.1],[0.3,0.14],[0.26,0.2],[0.16,0.3],[0.0,0.34]].map(p=>new THREE.Vector2(p[0],p[1]));return new THREE.LatheGeometry(pts,40);},[]);
  return <group position={at as any} scale={s}><Shade w={1.1} d={1.1} at={[0,0,0]} h={0.34} round o={0.32}/>
    <mesh geometry={geo} {...FLT}><M c={MONO.OBJ} r={0.55} m={0.2}/></mesh></group>;};
export const Siren:React.FC<{at?:number[],s?:number}>=({at=[0,0,0],s=1})=>(
  <group position={at as any} scale={s}><Shade w={0.46} d={0.46} at={[0,0,0]} h={0.4} round o={0.34}/>
    <mesh position={[0,0.03,0]} {...SK}><cylinderGeometry args={[0.2,0.22,0.06,28]}/><M c={MONO.OBJ2}/></mesh>
    <mesh position={[0,0.06+0.17,0]} {...SK}><cylinderGeometry args={[0.14,0.16,0.34,28]}/><M c={MONO.LIGHT} r={0.5}/></mesh>
    <mesh position={[0,0.4,0]} {...SK}><sphereGeometry args={[0.14,24,16,0,Math.PI*2,0,Math.PI/2]}/><M c={MONO.OBJ} r={0.5}/></mesh></group>);
export const Megaphone:React.FC<{at?:number[],s?:number,rotY?:number}>=({at=[0,0,0],s=1,rotY=0})=>(
  <group position={at as any} scale={s} rotation={[0,rotY,0]}><Shade w={0.9} d={0.5} at={[0,0,0]} h={0.36} o={0.32}/>
    <mesh position={[0.0,0.28,0]} rotation={[0,0,-Math.PI/2]} {...SK}><cylinderGeometry args={[0.3,0.1,0.55,28,1,true]}/><M c={MONO.LIGHT} r={0.5} side={THREE.DoubleSide}/></mesh>
    <mesh position={[-0.34,0.28,0]} rotation={[0,0,-Math.PI/2]} {...SK}><cylinderGeometry args={[0.1,0.1,0.14,20]}/><M c={MONO.OBJ2}/></mesh>
    <mesh position={[-0.2,0.1,0]} {...SK}><boxGeometry args={[0.06,0.2,0.06]}/><M c={MONO.OBJ2}/></mesh></group>);
// 赤い×：正面（+z）向きの2本の棒。k: 出る度合い 0〜1（大きさだけ変える。位置は動かさない）
export const RedCross:React.FC<{at?:number[],s?:number,k?:number}>=({at=[0,0,0],s=1,k=1})=>(
  <group position={at as any} scale={s*Math.max(0.0001,ease(k))}>
    {[Math.PI/4,-Math.PI/4].map((a,i)=><mesh key={i} rotation={[0,0,a]} position={[0,0,i*0.004]} {...FLT}><boxGeometry args={[0.9,0.1,0.03]}/><M c={MONO.RED} r={0.5}/></mesh>)}
  </group>);
