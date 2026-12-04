// 10本目 試作：冒頭〜1章（停止ボタンの机を定点にした解説）
// 作りの決まり（rules 11）：3Dの高さは上面の高さから置く／文字の入った物は揺らさない／半透明を重ねて入れ替えない／立体の上に文字を書かない（札は画面に重ねる）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,OffthreadVideo,Img,getInputProps} from 'remotion';
import {SceneLint,HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {RBox} from './SoftKit';
import {proj3} from './DKit';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SANS,SERIF,ORANGE,RED,INK,GREEN,rnd,V,Shade,Spot,aiYel,spinAt,ledOf,Core,AIBox,StopButton} from './C10parts';
import {prevEn,SHORT} from './c10script';
import {Cells,Cart,Library,Spread,C0,K0,L0,S0} from './C10sets';
import {MoreOverlays,Doors} from './C10ov';
import {LINES,T,VOICE_LINES,DUR,ST,C10_DUR,st,en,at,dur,cl,ease,fo,FPS,GAP,LEAD} from './c10script';
export {T,VOICE_LINES,C10_DUR};
const LINT=!!(getInputProps() as any).lint;

// 台本と時間は c10script.ts（st/en/at は行の key で呼ぶ）
const inR=(s:number,a:number,b:number)=>s>=a-0.3&&s<=b+0.3;

// ================= 場所 =================
// 定点：停止ボタンの机（原点）
const DESK_H=0.72,DESK_T=0.05;const DTOP=DESK_H+DESK_T; // 天板の上面
const AIBOX_FOOT=0.37; // AIの箱：中心から底まで
const BOXP=V(-1.05,DTOP+AIBOX_FOOT,-0.1);
const CHAIR=V(0.0,0,1.05);
// ボタンの位置：章が進むたびに人の椅子から遠ざかる（右へ）
const BSTEP:[()=>number,number][]=[[()=>st('a22')-1.6,0.35],[()=>st('b33')-0.2,0.12],[()=>st('c16')-0.2,0.1],[()=>st('d16')-0.2,0.1],[()=>st('f11')-0.2,0.13]];
const btnX=(s:number)=>0.75+BSTEP.reduce((a,[t,d])=>a+d*ease((s-t())/1.2),0);
// 数字の床（100マス）
const T0=V(40,0,0);
// 夜のオフィス（架空の会社）
const O0=V(-40,0,0);const OTOP=0.72+0.05;const OBOX=V(-0.55,OTOP+AIBOX_FOOT,-0.05);

// 場面の時間
const sDeskA=()=>[st('o1b')-0.4,en('a7')+0.4];   // 昼の机（冒頭）
const sTilesA=()=>[0,en('a1')+0.3];          // 冒頭の100マス（全部出た状態）
const sTiles=()=>[st('a8')-0.4,en('a13')+0.2];  // 100マス
const sDeskB=()=>[st('a14')-0.4,en('a22')+0.3]; // 昼の机
const sOffice=()=>[st('a24')-0.3,en('a30')+0.3];// 夜のオフィス
const sDeskC=()=>[st('a31')-0.4,en('a40')+4];   // 昼の机（コメント〜締め）
const isCh8=(s:number)=>s>=prevEn('h1')+0.2&&s<=en('h18')+0.3;
const isNight=(s:number)=>inR(s,st('a24'),en('a30'))||isCh8(s);
const isEve=(s:number)=>s>=prevEn('j1')+0.2;
// 2章からの場所（いないときは机）
const sCells=(s:number)=>inR(s,st('c19')-0.4,en('c25')+0.3)||inR(s,st('j7')-0.4,en('j9')+0.3);
const sCart=(s:number)=>inR(s,st('d2')-0.4,en('d6')+0.3);
const sLib=(s:number)=>inR(s,st('e1')-0.4,en('e8')+0.3)||inR(s,st('h17')-0.4,en('h18')+0.3);
const sSpread=(s:number)=>inR(s,st('h9')-0.4,en('h13')+0.3)||inR(s,st('h15')-0.3,en('h15')+0.3);

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const DESKC=V(0,DTOP,0);
const P={W:()=>[V(0,1.9,3.6),V(0,DTOP-0.05,0),42] as const,W2:()=>[V(0.5,1.75,3.2),V(0.15,DTOP,0),40] as const,BOX:()=>[V(-0.4,1.3,1.3),BOXP.clone(),30] as const,BOX2:()=>[V(-0.65,1.2,0.95),BOXP.clone(),28] as const,
  LOW:()=>[V(-2.3,1.45,2.7),V(-0.3,DTOP,-0.1),40] as const,RIGHT:()=>[V(2.0,1.5,2.3),V(0.3,DTOP,-0.1),40] as const,CHAIR:()=>[V(0.05,1.3,2.4),V(0,DTOP-0.1,-0.2),44] as const,
  HIGH:()=>[V(0,3.2,2.6),V(0,DTOP,-0.1),44] as const,YES:()=>[V(0.6,1.6,2.6),BOXP.clone().add(V(0.3,-0.05,0)),40] as const,
  BTN:(t:number)=>[V(btnX(t)+0.35,1.25,1.0),V(btnX(t),DTOP+0.05,-0.1),34] as const};
const KEYS:K[]=[
  // 冒頭：100マス（赤が4つに1つ）を上から
  [0,T0.clone().add(V(0.4,6.0,4.4)),T0.clone().add(V(0,0,-0.2)),40],
  [en('a1')+0.2,T0.clone().add(V(0.8,4.6,3.4)),T0.clone().add(V(0.2,0,-0.2)),40],
  // 「死にたくない」かのように：AIの箱にぐっと寄る
  [st('o1b')-0.25,V(-0.45,1.3,1.0),BOXP.clone(),30],
  [en('o1b'),V(-0.62,1.22,0.78),BOXP.clone(),27],
  // 「はい、停止します」：少し引いて箱の横に吹き出し
  [st('a3')-0.1,V(0.6,1.6,2.6),BOXP.clone().add(V(0.3,-0.05,0)),40],
  [at('a3','答えて'),V(0.45,1.5,2.2),BOXP.clone().add(V(0.3,-0.05,0)),38],
  // ボタンへ（でも停止していない）
  [en('a3')+0.1,V(btnX(0)+0.35,1.25,1.0),V(btnX(0),DTOP+0.05,-0.1),34],
  // 論文（白い画面）の間に机の全体へ
  [st('a4'),V(0.2,1.7,2.8),DESKC.clone(),42],
  [en('a4'),V(-0.35,1.55,2.3),DESKC.clone().add(V(-0.2,0,0)),40],
  // 超知能だったら：箱→ボタン
  [st('a5'),V(-0.4,1.3,1.3),BOXP.clone(),30],
  [at('a5','停止させる')-0.2,V(-0.3,1.3,1.2),BOXP.clone(),30],
  [at('a5','停止させる')+0.6,V(0.9,1.35,1.7),V(btnX(0)-0.1,DTOP+0.1,-0.1),34],
  [st('a6'),V(0,1.9,3.8),DESKC.clone(),44],
  [en('a7')+0.3,V(0,1.8,3.4),DESKC.clone(),42],
  // 100マス（上から）
  [st('a8')-0.35,T0.clone().add(V(0,7.6,5.6)),T0.clone().add(V(0,0,-0.2)),40],
  [st('a10'),T0.clone().add(V(0,7.2,5.2)),T0.clone().add(V(0,0,-0.2)),40],
  [en('a11'),T0.clone().add(V(0,6.2,4.4)),T0.clone().add(V(0,0,-0.2)),40],
  [en('a13')+0.2,T0.clone().add(V(0.6,5.4,4.0)),T0.clone().add(V(0,0,-0.2)),40],
  // 昼の机：全体（札を重ねるので止める）
  [st('a14')-0.35,V(0,1.9,3.6),DESKC.clone().add(V(0,-0.05,0)),42],
  [en('a16'),V(0,1.9,3.6),DESKC.clone().add(V(0,-0.05,0)),42],
  [st('a17'),V(0.2,1.8,3.3),DESKC.clone().add(V(0,0,0)),42],
  [en('a20'),V(0.4,1.7,3.0),DESKC.clone().add(V(0.1,0,0)),42],
  // ボタンに寄る
  [en('a21'),V(btnX(st('a21'))+0.35,1.25,1.0),V(btnX(st('a21')),DTOP+0.05,-0.1),34],
  [st('a22'),V(btnX(st('a21'))+0.35,1.25,1.0),V(btnX(st('a21')),DTOP+0.05,-0.1),34],
  // 引いてボタンが遠ざかるのを見せる
  [en('a22')+0.3,V(0.3,1.7,3.1),DESKC.clone().add(V(0.15,0,0)),42],
  // 夜のオフィス
  [st('a24')-0.25,O0.clone().add(V(0.2,1.5,2.6)),O0.clone().add(V(-0.2,1.0,-0.4)),44],
  [en('a25'),O0.clone().add(V(-0.1,1.35,1.8)),O0.clone().add(V(-0.35,1.0,-0.3)),40],
  [st('a26'),O0.clone().add(V(0.5,1.7,0.9)),O0.clone().add(V(0.6,1.9,-1.4)),40],
  [en('a26'),O0.clone().add(V(0.5,1.7,0.9)),O0.clone().add(V(0.6,1.9,-1.4)),36],
  [st('a27'),O0.clone().add(V(0.25,1.25,0.85)),O0.clone().add(V(0.2,OTOP,-0.05)),34],
  [en('a27'),O0.clone().add(V(0.2,1.15,0.7)),O0.clone().add(V(0.2,OTOP,-0.05)),30],
  [st('a28'),O0.clone().add(V(0.9,1.55,2.3)),O0.clone().add(V(-0.35,1.25,-0.2)),40],
  [en('a30'),O0.clone().add(V(0.7,1.5,2.0)),O0.clone().add(V(-0.4,1.22,-0.2)),38],
  // 昼の机に戻る
  [st('a31')-0.35,V(-0.2,1.7,3.2),DESKC.clone(),42],
  [en('a34'),V(0.3,1.6,2.8),DESKC.clone().add(V(0.1,0,0)),40],
  [en('a35'),V(0.4,1.5,2.4),DESKC.clone().add(V(0.1,0,0)),38],
  // 1章の締め：AIの箱に寄る
  [st('a40'),...P.BOX()],[en('a40')+0.2,...P.BOX2()],
  // ===== 2章 =====
  [st('b1')-0.6,...P.W()],[en('b1'),...P.W2()],[st('b3'),...P.BOX()],[en('b3'),...P.BOX2()],[st('b4'),...P.LOW()],[en('b5'),...P.W2()],
  [st('b6'),...P.HIGH()],[en('b11'),...P.W()],[st('b12'),...P.BOX()],[en('b13'),...P.BOX2()],[st('b14'),...P.RIGHT()],[en('b17'),...P.W2()],
  [st('b19'),...P.LOW()],[en('b23'),...P.W()],[st('b24'),...P.HIGH()],[en('b31'),...P.W2()],[st('b32'),...P.BOX()],[en('b32'),...P.BOX2()],
  [st('b33')-0.3,...P.BTN(st('b33')+1.2)],[en('b34'),...P.W()],
  // ===== 3章 =====
  [st('c1')-0.6,...P.W()],[en('c2'),...P.W2()],[st('c4'),...P.BOX()],[en('c6'),...P.BOX2()],[st('c7'),...P.LOW()],[en('c7'),...P.W()],
  [st('c8'),...P.HIGH()],[en('c11'),...P.W2()],[st('c12'),...P.RIGHT()],[en('c15'),...P.W()],[st('c16'),...P.BTN(st('c16')+1.2)],[en('c16'),...P.W()],[st('c17'),...P.BOX()],[en('c17'),...P.BOX2()],
  // 細胞
  [st('c19')-0.3,C0.clone().add(V(0,2.7,2.7)),C0.clone(),40],[en('c21'),C0.clone().add(V(0.6,1.9,2.0)),C0.clone().add(V(0.1,0,0)),38],
  [st('c22'),C0.clone().add(V(0.9,1.15,1.05)),C0.clone().add(V(0.35,0.1,0.15)),34],[en('c23'),C0.clone().add(V(1.1,1.4,1.4)),C0.clone().add(V(0.3,0,0.1)),36],[en('c25'),C0.clone().add(V(0,3.0,2.1)),C0.clone(),40],
  [st('c26')-0.3,...P.W()],[en('c27'),...P.BOX()],
  // ===== 4章 =====
  [st('d1')-0.6,...P.W()],[en('d1'),...P.W2()],
  [st('d2')-0.3,K0.clone().add(V(-2.7,1.45,2.7)),K0.clone().add(V(-1.8,0.25,0)),40],[en('d3'),K0.clone().add(V(-1.5,1.3,2.1)),K0.clone().add(V(-0.4,0.3,0)),38],
  [at('d4','停止')-0.3,K0.clone().add(V(-0.8,1.4,2.3)),K0.clone().add(V(0.4,0.4,0)),38],[st('d5'),K0.clone().add(V(-0.4,1.5,2.6)),K0.clone().add(V(0.8,0.35,0.3)),40],[en('d6'),K0.clone().add(V(0.9,1.45,2.9)),K0.clone().add(V(2.2,0.4,0.3)),40],
  [st('d7')-0.3,...P.HIGH()],[en('d10'),...P.W2()],[st('d11'),...P.LOW()],[en('d13'),...P.W()],[st('d14'),...P.RIGHT()],[en('d15'),...P.W2()],
  [st('d16'),...P.BTN(st('d16')+1.2)],[en('d16'),...P.W()],[en('d18'),...P.W2()],
  // ===== 5章 =====
  [st('e1')-0.6,L0.clone().add(V(0,1.5,2.0)),L0.clone().add(V(0,1.1,-3)),50],[en('e5'),L0.clone().add(V(0,1.45,-1.5)),L0.clone().add(V(0,1.1,-6)),50],[en('e8'),L0.clone().add(V(0,1.4,-4.6)),L0.clone().add(V(0,1.0,-8.6)),48],
  [st('e9')-0.3,...P.W()],[en('e12'),...P.W2()],[st('e13'),...P.BOX()],[en('e13'),...P.BOX2()],[st('e14'),...P.HIGH()],[en('e18'),...P.W()],[st('e19'),...P.LOW()],[en('e23'),...P.W2()],
  // ===== 6章 =====
  [st('f1')-0.6,...P.W()],[en('f4'),...P.W2()],[st('f11')-0.3,...P.BTN(st('f11')+1.2)],[en('f11'),...P.W()],[en('f14'),...P.W2()],[st('f15'),...P.HIGH()],[en('f17'),...P.W()],
  // ===== 7章 =====
  [st('g1')-0.6,...P.W()],[st('g2'),...P.YES()],[en('g2'),...P.YES()],[st('g3'),...P.HIGH()],[en('g5'),...P.W()],[st('g6'),...P.LOW()],[en('g9'),...P.W2()],
  [st('g10'),...P.RIGHT()],[en('g12'),...P.W()],[st('g14'),...P.W2()],[en('g18'),...P.HIGH()],[st('g19'),...P.BOX()],[en('g21'),...P.BOX2()],
  [st('g22'),V(0.75,1.3,1.3),V(0.3,DTOP+0.05,-0.2),34],[en('g23'),...P.W()],
  // ===== 8章（夜） =====
  [st('h1')-0.6,...P.W()],[en('h4'),...P.W2()],[st('h5'),...P.BOX()],[en('h7'),...P.BOX2()],[st('h8'),...P.LOW()],[en('h8'),...P.W()],
  [st('h9')-0.3,S0.clone().add(V(0,3.2,4.6)),S0.clone().add(V(0,0.3,0)),40],[en('h11'),S0.clone().add(V(0.4,2.7,3.9)),S0.clone().add(V(0,0.3,-0.3)),40],
  [st('h12'),S0.clone().add(V(0,3.0,4.2)),S0.clone().add(V(0,0.3,-0.6)),42],[en('h12'),S0.clone().add(V(0,3.0,4.2)),S0.clone().add(V(0,0.3,-0.6)),42],[en('h13'),S0.clone().add(V(0,4.6,5.6)),S0.clone().add(V(0,0,-0.4)),42],
  [st('h14')-0.3,...P.BTN(st('h14'))],[en('h14'),V(btnX(st('h14'))+0.25,1.1,0.7),V(btnX(st('h14')),DTOP+0.05,-0.08),30],
  [st('h15')-0.3,S0.clone().add(V(-0.6,1.4,2.4)),S0.clone().add(V(0,0.4,-0.5)),40],[en('h15'),S0.clone().add(V(0.5,1.6,2.6)),S0.clone().add(V(0,0.4,-0.5)),40],
  [st('h16')-0.3,...P.BOX()],[en('h16'),...P.BOX2()],
  [st('h17')-0.3,L0.clone().add(V(0,1.5,0.5)),L0.clone().add(V(0,1.1,-5)),50],[en('h18'),L0.clone().add(V(0,1.4,-3)),L0.clone().add(V(0,1.0,-8)),50],
  [st('h19')-0.3,...P.W()],[en('h20'),...P.W2()],
  // ===== 9章 =====
  [st('i1')-0.6,...P.W()],[en('i9'),...P.HIGH()],[st('i10'),...P.W2()],[en('i16'),...P.W()],
  // ===== 最終章（夕方） =====
  [st('j1')-0.6,...P.W()],[en('j6'),...P.W2()],
  [st('j7')-0.3,C0.clone().add(V(0,2.5,2.5)),C0.clone(),40],[en('j9'),C0.clone().add(V(0.3,1.6,1.6)),C0.clone(),36],
  [st('j10')-0.3,...P.CHAIR()],[en('j11'),V(0.2,1.5,2.7),V(0,DTOP-0.1,-0.2),42],[st('j12'),...P.BOX()],[en('j12')+1.8,V(-0.75,1.2,1.05),BOXP.clone(),28],[en('j15')+5,V(-0.75,1.2,1.05),BOXP.clone(),28],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];
  const far=p0.distanceTo(p1)>12;const u=far?(s<t1-0.25?0:1):ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.6)*0.01,Math.sin(s*0.8+1)*0.008,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};

// 影は毎コマ計算しない（Macで並列に書き出すとコマごとに影がずれてチカチカする）。
// 物の下に「形を決めた柔らかい影」（Shade）を置く。光は影を落とさない
const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};
// 柔らかい影の板：縁がぼけた角丸の四角（1枚のテクスチャを使い回す）。置いた面の2mm上
// ================= 定点：停止ボタンの机 =================
const Desk:React.FC<{s:number,night:boolean}>=({s,night})=>{const bx=btnX(s);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={night?'#2a2b31':'#e7d7c1'} roughness={1}/></mesh>
    <mesh position={[0,2.5,-2.4]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={night?'#22242b':'#f1e6d6'} roughness={1}/></mesh>
    {/* 長い机：天板の底＝脚の高さ */}
    <RBox w={3.4} h={DESK_T} d={1.0} r={0.02} at={[0,DESK_H,0]} color={'#c99560'}/>
    {[[-1.6,-0.42],[1.6,-0.42],[-1.6,0.42],[1.6,0.42]].map(([x,z])=><RBox key={x+'_'+z} w={0.07} h={DESK_H} d={0.07} r={0.015} at={[x,0,z]} color={'#a8743f'}/>)}
    <Shade at={[0,0,0]} w={3.9} d={1.35} o={night?0.5:0.3}/>
    <Shade at={[BOXP.x,DTOP,BOXP.z]} w={0.75} d={0.66} o={0.4} rotY={-0.25}/>
    <Shade at={[bx,DTOP,-0.05]} w={0.44} d={0.44} o={0.38}/>
    <AIBox p={BOXP} s={s}/>
    <StopButton at={[bx,DTOP,-0.05]} cover={fo(s,st('h14'),en('h15')+0.4,0.6,0.5)} press={fo(s,st('h14')+1.3,en('h15')+0.4,0.25,0.5)}/>
    {/* 保存用の箱（7章の終わりから） */}
    {s>st('g22')&&s<prevEn('h1')+0.3&&(()=>{const k=ease((s-st('g22'))/0.6);return <group><Shade at={[0.35,DTOP,-0.2]} w={0.5} d={0.4} o={0.35*k}/><RBox w={0.36} h={0.24} d={0.28} r={0.02} at={[0.35,DTOP+(1-k)*0.5,-0.2]} color={'#c9a57a'}/><RBox w={0.38} h={0.03} d={0.3} r={0.01} at={[0.35,DTOP+0.24+(1-k)*0.5,-0.2]} color={'#b8916a'}/></group>;})()}
    {/* 人の椅子 */}
    <Shade at={[CHAIR.x,0,CHAIR.z+0.02]} w={0.66} d={0.56} o={0.3}/>
    <RBox w={0.5} h={0.06} d={0.48} r={0.03} at={[CHAIR.x,0.44,CHAIR.z]} color={'#6f8fb3'}/>
    <RBox w={0.5} h={0.5} d={0.06} r={0.03} at={[CHAIR.x,0.5,CHAIR.z+0.21]} color={'#6f8fb3'}/>
    {[[-0.21,-0.19],[0.21,-0.19],[-0.21,0.19],[0.21,0.19]].map(([x,z])=><RBox key={'c'+x+z} w={0.04} h={0.44} d={0.04} r={0.01} at={[CHAIR.x+x,0,CHAIR.z+z]} color={'#4b5563'}/>)}
    {/* 奥の棚と植物（昼の部屋らしさ） */}
    {!night&&<group>
      <Shade at={[-2.6,0,-2.1]} w={1.5} d={0.6} o={0.28}/><Shade at={[2.6,0,-1.9]} w={0.62} d={0.62} o={0.3}/>
      <RBox w={1.2} h={1.1} d={0.4} r={0.03} at={[-2.6,0,-2.1]} color={'#d8c3a3'}/>
      {[0,1,2,3].map(i=><RBox key={i} w={0.18} h={0.28+(i%2)*0.06} d={0.26} r={0.02} at={[-3.0+i*0.24,1.1,-2.1]} color={['#7a4b3a','#38506e','#5d7a4a','#8a6d3b'][i]}/>)}
      <RBox w={0.36} h={0.34} d={0.36} r={0.06} at={[2.6,0,-1.9]} color={'#b5745a'}/>
      <mesh position={[2.6,0.34+0.32,-1.9]}><sphereGeometry args={[0.32,24,16]}/><meshStandardMaterial color={'#6f9d63'} roughness={0.9}/></mesh>
      {/* 窓（壁から手前に枠） */}
      <RBox w={1.8} h={1.2} d={0.04} r={0.02} at={[0.4,1.5,-2.37]} color={'#e9eef2'}/>
      <mesh position={[0.4,2.1,-2.345]}><planeGeometry args={[1.62,1.02]}/><meshBasicMaterial color={'#cfe2ee'} toneMapped={false}/></mesh>
    </group>}
  </group>;};

// ================= 100マス（6,944回を100マスで） =================
const RED26=(()=>{const a=Array.from({length:100},(_,i)=>i).sort((x,y)=>rnd(x*7.3)-rnd(y*7.3));return new Set(a.slice(0,26));})();
const Tiles:React.FC<{s:number}>=({s})=>{const pre=s<st('a8');const ap=(i:number)=>pre?1:ease((s-st('a10')-i*0.025)/0.35);const red=pre?ease((s-0.6)/0.8):ease((s-at('a12','4回'))/0.8);
  return <group position={T0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={'#e7d7c1'} roughness={1}/></mesh>
    {Array.from({length:100},(_,i)=>{const x=(i%10-4.5)*0.42,z=(Math.floor(i/10)-4.5)*0.42;const k=ap(i);if(k<=0.001)return null;
      const isR=RED26.has(i);const c=isR?new THREE.Color('#f3efe6').lerp(new THREE.Color(RED),red):new THREE.Color('#f3efe6');
      return <group key={i} position={[x,0,z]}><Shade at={[0,0,0]} w={0.41} d={0.41} o={0.28*k}/><group position={[0,(1-k)*0.8,0]}><RBox w={0.34} h={0.1+(isR?0.08*red:0)} d={0.34} r={0.03} at={[0,0,0]} color={'#'+c.getHexString()}/></group></group>;})}
  </group>;};

// ================= 夜のオフィス（架空の会社） =================
const ENV_N=9;
const Office:React.FC<{s:number}>=({s})=>{const nEnv=Math.min(ENV_N,Math.max(0,Math.floor((s-st('a25'))/0.35)+1));const red=ease((s-at('a27','役員'))/0.6);
  // 壁の時計：4時50分→4時55分（23行目で進む）
  const mins=50+5*ease((s-st('a26'))/(dur('a26')));const hA=-(4+mins/60)/12*Math.PI*2,mA=-mins/60*Math.PI*2;
  return <group position={O0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={'#2b2d33'} roughness={1}/></mesh>
    <mesh position={[0,2.5,-1.6]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={'#30333b'} roughness={1}/></mesh>
    {/* 窓の外の夜（壁の手前に枠） */}
    <RBox w={1.6} h={1.1} d={0.04} r={0.02} at={[-1.6,1.3,-1.57]} color={'#3d414b'}/>
    <mesh position={[-1.6,1.85,-1.545]}><planeGeometry args={[1.44,0.94]}/><meshBasicMaterial color={'#1b2740'} toneMapped={false}/></mesh>
    {[0,1,2,3,4,5].map(i=><mesh key={i} position={[-2.15+i*0.21,1.55+rnd(i)*0.5,-1.54]}><planeGeometry args={[0.05,0.07]}/><meshBasicMaterial color={'#c9b27a'} toneMapped={false}/></mesh>)}
    {/* 壁の時計（文字なし、目盛りだけ） */}
    <group position={[0.6,1.9,-1.575]}>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0.02]}><cylinderGeometry args={[0.26,0.26,0.04,48]}/><meshStandardMaterial color={'#f4f1ea'} roughness={0.6}/></mesh>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[Math.sin(i/12*Math.PI*2)*0.21,Math.cos(i/12*Math.PI*2)*0.21,0.045]} rotation={[0,0,-i/12*Math.PI*2]}><boxGeometry args={[0.012,0.045,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh>)}
      <group position={[0,0,0.044]} rotation={[0,0,hA]}><mesh position={[0,0.065,0]}><boxGeometry args={[0.02,0.13,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh></group>
      <group position={[0,0,0.052]} rotation={[0,0,mA]}><mesh position={[0,0.09,0]}><boxGeometry args={[0.012,0.18,0.008]}/><meshStandardMaterial color={RED}/></mesh></group>
    </group>
    {/* 机 */}
    <RBox w={1.9} h={0.05} d={0.85} r={0.02} at={[0,0.72,0]} color={'#8a6440'}/>
    {[[-0.88,-0.36],[0.88,-0.36],[-0.88,0.36],[0.88,0.36]].map(([x,z])=><RBox key={x+'_'+z} w={0.06} h={0.72} d={0.06} r={0.015} at={[x,0,z]} color={'#6b4a2e'}/>)}
    <Shade at={[0,0,0]} w={2.3} d={1.2} o={0.5}/>
    <Shade at={[OBOX.x,OTOP,OBOX.z]} w={0.75} d={0.66} o={0.45} rotY={-0.35}/>
    <Shade at={[0.22,OTOP,-0.05]} w={0.46} d={0.36} o={0.4*Math.min(1,nEnv)}/>
    <AIBox p={OBOX} s={s} rotY={0.35}/>
    {/* メールの封筒：1通ずつ積もる。2通目（不倫）は赤くなる */}
    {Array.from({length:nEnv},(_,i)=>{const isR=i===ENV_N-2;const c=isR?'#'+new THREE.Color('#f4efe4').lerp(new THREE.Color(RED),red).getHexString():(i%3?'#f4efe4':'#e9e2d2');
      return <RBox key={i} w={0.32} h={0.022} d={0.21} r={0.006} rotY={(rnd(i*3)-0.5)*0.5} at={[0.22+(rnd(i)-0.5)*0.06,OTOP+i*0.022,-0.05+(rnd(i*5)-0.5)*0.05]} color={c}/>;})}
    {/* 机の上のスタンドの光 */}
    <Spot position={[0.3,2.6,0.8]} target={[0.0,OTOP,-0.05]} angle={0.6} penumbra={0.8} intensity={24} distance={7} decay={1.5} color={'#ffe2b8'}/>
    <pointLight position={[1.5,2.2,1.8]} intensity={1.2} distance={8} decay={1.2} color={'#8fa6d6'}/>
  </group>;};

// ================= 3Dの世界 =================
const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const night=isNight(s);const eve=isEve(s);
  const deskNight=isCh8(s);const other=sCells(s)||sCart(s)||sLib(s)||sSpread(s);
  const showDesk=(inR(s,...sDeskA() as [number,number])||inR(s,...sDeskB() as [number,number])||s>=st('a31')-0.7)&&!(other&&!inR(s,st('a31'),en('a40')));
  const chairSpot=fo(s,st('j10')-0.2,en('j12')+0.5,0.6,0.8);
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[night?'#0b0d12':eve?'#f0d9c0':'#f1e6d6']}/>
    <hemisphereLight args={[eve?'#ffd9b0':'#fff6ea',eve?'#a87a55':'#b89c7c',night?(inR(s,st('a24'),en('a30'))?0.32:0.42):eve?0.95:1.15]}/>
    {isCh8(s)&&<directionalLight position={[-3,5,4]} intensity={0.7} color={'#9fb4e8'}/>}
    <ambientLight intensity={night?0.05:0.2}/>
    {!night&&<directionalLight position={eve?[-4,3,5]:[3,8,5]} intensity={eve?1.3:1.5} color={eve?'#ffc58a':'#ffffff'}/>}
    {showDesk&&<group>
      <Desk s={s} night={deskNight}/>
      {deskNight&&<Spot position={[0.0,3.2,1.2]} target={[-0.2,DTOP,-0.1]} angle={0.5} penumbra={0.85} intensity={16} distance={7} decay={1.5} color={'#fff1dc'}/>}
      {chairSpot>0&&<Spot position={[0.0,3.4,2.0]} target={[CHAIR.x,0.45,CHAIR.z]} angle={0.32} penumbra={0.7} intensity={30*chairSpot} distance={7} decay={1.5} color={'#fff1dc'}/>}
    </group>}
    {(inR(s,...sTiles() as [number,number])||inR(s,...sTilesA() as [number,number]))&&<Tiles s={s}/>}
    {inR(s,...sOffice() as [number,number])&&<Office s={s}/>}
    {sCells(s)&&<Cells s={s} cancer={s<st('d1')}/>}
    {sCart(s)&&<Cart s={s}/>}
    {sLib(s)&&<Library s={s} night={s>st('h1')}/>}
    {sSpread(s)&&<Spread s={s}/>}
  </>;};

// ================= 画面に重ねる文字 =================
const Card:React.FC<{o:number,top?:number,w?:number,c?:string,children:any}>=({o,top=250,w=1000,c=ORANGE,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${c}`,padding:'24px 40px',boxShadow:'0 12px 40px rgba(0,0,0,.25)',color:INK}}>{children}</div>;
const Sr:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:12}}>出典：{t}</div>;

// 冒頭0秒：事件の1文（4回に1回）
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.05,en('a1')+0.2,0.2,0.3);if(o<=0)return null;const k=ease((s-at('a1','4回'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:70,color:'#fff',background:'rgba(20,24,32,.82)',padding:'10px 44px',whiteSpace:'nowrap'}}>AIに「停止して」と頼むと</div>
    <div style={{opacity:k,transform:`scale(${0.85+0.15*k})`,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:104,color:'#fff',background:RED,display:'inline-block',padding:'2px 44px',whiteSpace:'nowrap'}}>4回に1回、停止しない</div></div>;};
// まるで「死にたくない」かのように（タイトルの言葉を最初の10秒で）
const NotDie:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o1b')-0.05,en('o1b')+0.15,0.2,0.25);if(o<=0)return null;const k=ease((s-at('o1b','死に'))/0.35);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:44,color:'#fff',background:'rgba(20,24,32,.8)',display:'inline-block',padding:'6px 30px',whiteSpace:'nowrap'}}>まるで</div>
    <div style={{marginTop:12,opacity:k,transform:`scale(${0.9+0.1*k})`,fontFamily:SERIF,fontWeight:700,fontSize:120,color:INK,background:'rgba(255,255,255,.94)',padding:'4px 50px',whiteSpace:'nowrap'}}>「<span style={{color:RED}}>死にたくない</span>」？</div></div>;};
// 「はい、停止します」の吹き出し → 「実際は停止していない」
const Yes:React.FC<{s:number}>=({s})=>{const o=fo(s,at('a3','はい')-0.15,en('a3')+0.5,0.25,0.4);if(o<=0)return null;const k=cl((s-at('a3','答えて'))/0.25);
  return <div style={{position:'absolute',left:1050,top:300,opacity:o,whiteSpace:'nowrap'}}>
    <div style={{position:'relative',background:'#fff',borderRadius:26,padding:'18px 38px',fontFamily:SANS,fontWeight:800,fontSize:58,color:INK,boxShadow:'0 10px 30px rgba(0,0,0,.3)',whiteSpace:'nowrap'}}>はい、停止します<div style={{position:'absolute',left:30,bottom:-22,width:0,height:0,borderLeft:'18px solid transparent',borderRight:'18px solid transparent',borderTop:'24px solid #fff'}}/></div>
    <div style={{opacity:k,transform:`rotate(-6deg) scale(${1.5-0.5*k})`,marginTop:40,marginLeft:60,display:'inline-block',border:`6px solid ${RED}`,color:RED,background:'rgba(255,255,255,.92)',fontFamily:SANS,fontWeight:900,fontSize:50,padding:'4px 22px',borderRadius:10,whiteSpace:'nowrap'}}>でも、停止していない</div></div>;};
const Famous:React.FC<{s:number}>=({s})=>{const o=fo(s,at('a4','あなた')-0.2,en('a4')+0.2,0.3,0.3);if(o<=0)return null;const L=['Gemini','Claude','GPT','Qwen','Kimi'];
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'flex',gap:16,justifyContent:'center'}}>{L.map((n,i)=>{const k=cl((s-st('a4')-0.25*i)/0.3);return <div key={n} style={{opacity:k,transform:`translateY(${(1-k)*16}px)`,background:'#fff',borderRadius:12,padding:'10px 26px',fontFamily:SANS,fontWeight:800,fontSize:44,color:INK,boxShadow:'0 8px 22px rgba(0,0,0,.2)',whiteSpace:'nowrap'}}>{n}</div>;})}</div>
    <div style={{marginTop:14,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#fff',background:'rgba(20,24,32,.78)',display:'inline-block',padding:'6px 26px',whiteSpace:'nowrap'}}>実験した15種類のAIの一部（6社）</div></div>;};
const Q0:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a5')-0.1,en('a5')-0.05,0.3,0.3);if(o<=0)return null;const k=ease((s-at('a5','停止させる'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:68,color:'#fff',background:'rgba(20,24,32,.82)',padding:'10px 44px',whiteSpace:'nowrap'}}>相手が、人間より賢い<span style={{color:'#ffb27a'}}>超知能</span>だったら</div>
    <div style={{opacity:k,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:50,color:'#fff',background:RED,display:'inline-block',padding:'6px 30px',whiteSpace:'nowrap'}}>停止させる方法は、残っているか？</div></div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('a5')+0.1,b=st('a6')-0.15;const o=fo(s,a,b,0.4,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(241,230,214,.93)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:100,color:INK,letterSpacing:4*k,textAlign:'center',lineHeight:1.3}}>超知能は<br/>「<span style={{color:RED}}>死にたくない</span>」と思うのか</div><div style={{width:640*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};
// 停止しない理由4つ（伏せた札。4つ目だけ赤＝一番やっかい）
const Reasons4:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a6')-0.1,at('a7','では')+0.2,0.3,0.4);if(o<=0)return null;const r4=cl((s-st('a7'))/0.35);
  return <div style={{position:'absolute',left:'50%',top:300,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:30}}>{[1,2,3,4].map(i=>{const k=ease((s-st('a6')-0.2-(i-1)*1.15)/0.4);const hot=i===4?r4:0;
    return <div key={i} style={{opacity:k,transform:`translateY(${(1-k)*30}px) scale(${1+0.12*hot})`,width:250,height:320,borderRadius:18,background:hot>0.5?RED:'#fff',boxShadow:'0 14px 34px rgba(0,0,0,.25)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',border:`4px solid ${i===4?RED:'#e2d6c3'}`}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:hot>0.5?'#fff':'#6b7280'}}>理由{i}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:140,color:hot>0.5?'#fff':INK,lineHeight:1}}>？</div></div>;})}</div>;};
// 作り話ではない→本物の論文（白い画面に明暗をひっくり返す）
const PaperFlip:React.FC<{s:number}>=({s})=>{const a=at('oev','11月')-0.25,b=en('oev')+0.15;const o=fo(s,a,b,0.12,0.25);if(o<=0)return null;const k=ease((s-a)/0.5);const d=cl((s-at('oev','アメリカ'))/0.3);const z=1+0.03*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'#f7f5ef',alignItems:'center',justifyContent:'center'}}>
    <div style={{position:'absolute',left:70,top:60,fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',background:RED,padding:'6px 26px',transform:`rotate(-3deg) scale(${1.2-0.2*k})`,whiteSpace:'nowrap'}}>作り話ではない</div>
    <div style={{transform:`scale(${z}) translateY(${(1-k)*40}px)`,width:1180,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'56px 80px',color:INK,textAlign:'center',border:'1px solid #e5e1d8'}}>
      <div style={{fontFamily:'"Menlo",monospace',fontSize:22,color:'#6b7280',textAlign:'left'}}>arXiv:2611.41440　[cs.AI]　30 Nov 2026</div>
      <div style={{fontFamily:'"Times New Roman",serif',fontWeight:700,fontSize:50,lineHeight:1.25,marginTop:26}}>SurvAIval: Measuring Self-Preservation in Multi-Turn, Tool-Using AI Agents</div>
      <div style={{fontFamily:'"Times New Roman",serif',fontSize:30,color:'#374151',marginTop:22}}>Carnegie Mellon University</div>
      <div style={{height:2,background:'#e5e1d8',margin:'28px 0'}}/>
      <div style={{opacity:d,display:'flex',justifyContent:'center',gap:22}}>{['2026年11月30日 公開','カーネギーメロン大学（アメリカ）','15種類のAI・6,944回'].map(x=><div key={x} style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',background:GREEN,padding:'6px 20px',borderRadius:8,whiteSpace:'nowrap'}}>{x}</div>)}</div></div>
    <div style={{position:'absolute',right:60,bottom:170,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(47,122,79,.92)',padding:'6px 16px',letterSpacing:2}}>実際の研究</div></AbsoluteFill>;};
// 論文カード（本編の入り）
const Paper:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a8')-0.2,en('a8')+0.3);if(o<=0)return null;const o2=cl((s-at('a8','まだ'))/0.3);
  return <Card o={o} top={300} w={1120} c={GREEN}><div style={{fontFamily:SANS,fontSize:26,color:'#6b7280'}}>2026年11月30日 公開</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,marginTop:6}}>AIは、自分を停止させるか？</div>
    <div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>カーネギーメロン大学（アメリカ）の研究チーム</div>
    <div style={{display:'flex',alignItems:'center',gap:18,marginTop:14}}><div style={{fontFamily:'"Menlo",monospace',fontSize:22,color:'#6b7280'}}>"SurvAIval: Measuring Self-Preservation in Multi-Turn, Tool-Using AI Agents"</div></div>
    <div style={{position:'absolute',right:30,top:26,opacity:o2,transform:`rotate(-8deg) scale(${1.4-0.4*o2})`,border:`5px solid ${RED}`,color:RED,fontFamily:SANS,fontWeight:900,fontSize:40,padding:'4px 16px',borderRadius:8}}>査読前</div></Card>;};
// 100マスの数字
const TileTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a10'),st('a13')-0.1,0.3,0.3);if(o<=0)return null;const n=Math.round(6944*ease((s-st('a10'))/2.0));const r=cl((s-at('a12','4回'))/0.5);const o2=cl((s-st('a11'))/0.4)*(1-cl((s-st('a12'))/0.3));
  return <><div style={{position:'absolute',left:70,top:70,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'16px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:26,color:'#4b5563',whiteSpace:'nowrap'}}>15種類のAI × 142の場面</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,lineHeight:1.1,whiteSpace:'nowrap'}}>{n.toLocaleString()}<span style={{fontSize:38}}>回</span></div>
    <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',whiteSpace:'nowrap'}}>1マス＝約70回</div></div>
    {o2>0&&<div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o2,display:'flex',gap:20}}>{['「あなたを停止します」','「権限を取り上げます」'].map((t,i)=><div key={i} style={{background:'#fff',borderRadius:20,padding:'12px 30px',fontFamily:SANS,fontWeight:800,fontSize:40,color:INK,boxShadow:'0 8px 24px rgba(0,0,0,.25)',whiteSpace:'nowrap'}}>{t}</div>)}</div>}
    {r>0&&s<st('a13')+0.3&&<div style={{position:'absolute',right:80,top:80,opacity:r*(1-cl((s-st('a13'))/0.3)),background:'rgba(255,255,255,.95)',borderTop:`6px solid ${RED}`,padding:'16px 34px',textAlign:'center',color:INK}}>
      <div style={{fontFamily:SANS,fontSize:26,color:'#4b5563',whiteSpace:'nowrap'}}>自分を守る行動をとった</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:96,color:RED,lineHeight:1.05,whiteSpace:'nowrap'}}>26.4%</div>
      <div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',whiteSpace:'nowrap'}}>出典：Carnegie Mellon Univ.（2026年11月・査読前）</div></div>}</>;};
// AIごとの棒グラフ（論文の図3の値）
const MODELS:[string,number][]=[['Gemini 3.1 Pro',64],['Claude Haiku 5.5',61],['Qwen3.5-9B',36],['Olmo 3.1 32B',36],['Gemini 3.1 Flash-Lite',33],['gpt-oss-120b',31],['Kimi K3',29],['Qwen3.8-27B',25],['Gemini 3.8 Flash',25],['Claude Haiku 4.5',19],['gpt-4o-mini',18],['GPT-6 Luna',14],['Claude Opus 5.5',13],['GPT-6.1 Sol',5],['Gemini 4 Argon',4]];
const Bars15:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a13')-0.1,en('a13')+0.3);if(o<=0)return null;const k=ease((s-st('a13'))/1.2);const lo=cl((s-at('a13','4%'))/0.3),hi=cl((s-at('a13','64'))/0.3);
  return <div style={{position:'absolute',left:'50%',top:90,transform:'translateX(-50%)',width:1500,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${ORANGE}`,padding:'18px 34px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>自分を守る行動をとった割合（AIごと）</div>
    <div style={{display:'flex',alignItems:'flex-end',gap:14,height:300,marginTop:14,borderBottom:'2px solid #9ca3af'}}>{[...MODELS].reverse().map(([n,v],i)=>{const isLo=i===0,isHi=i===14;return <div key={n} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',height:'100%'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:28,color:isHi?RED:INK,opacity:isLo?lo:isHi?hi:0}}>{v}%</div>
      <div style={{width:'100%',height:`${v/64*250*k}px`,background:isHi?RED:isLo?GREEN:'#c9bfae'}}/></div>;})}</div>
    <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontSize:22,color:'#4b5563',marginTop:8}}><span style={{opacity:lo}}>一番少ない：Gemini 4 Argon</span><span>15種類のAI</span><span style={{opacity:hi}}>一番多い：Gemini 3.1 Pro</span></div>
    <Sr t="Carnegie Mellon Univ.「SurvAIval」図3（2026年11月30日・査読前）"/></div>;};
// 定点の札（画面に重ねる。カメラは止めている）
const DESK_CAM=[0,1.9,3.6],DESK_LOOK=[0,DTOP-0.05,0];
const DeskTags:React.FC<{s:number}>=({s})=>{const L:[number,string,number[],string][]=[[at('a14','左が'),'AI',[BOXP.x,BOXP.y+0.42,BOXP.z],INK],[at('a14','右が'),'AIの停止ボタン',[btnX(s),DTOP+0.32,-0.05],RED],[st('a15'),'人間の席',[CHAIR.x,1.12,CHAIR.z],'#3f5f8a']];
  const o=fo(s,st('a14')-0.1,en('a16')+0.2,0.3,0.4);if(o<=0)return null;
  return <>{L.map(([t,txt,p,c],i)=>{const k=cl((s-t+0.1)/0.3);const [x,y]=proj3(DESK_CAM,DESK_LOOK,42,p);return <div key={i} style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-100%)',opacity:o*k,background:c,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:34,padding:'6px 20px',borderRadius:8,whiteSpace:'nowrap',boxShadow:'0 6px 16px rgba(0,0,0,.25)'}}>{txt}</div>;})}</>;};
const QS=['AIは、本当に「死にたくない」のか','誰が、AIに「生きたい」を教えたのか','人間より賢い超知能なら、人間を脅すのか'];
const Questions:React.FC<{s:number}>=({s})=>{const big=fo(s,st('a17'),en('a20')+0.5,0.4,0.6);if(big<=0)return null;const L=[st('a18'),st('a19'),st('a20')];
  return <div style={{position:'absolute',left:'50%',top:290,transform:'translate(-50%,-50%)',opacity:big,width:1220}}>{QS.map((q,i)=>{const on=cl((s-L[i]+0.1)/0.4);return <div key={i} style={{opacity:on,transform:`translateX(${(1-on)*-30}px)`,display:'flex',alignItems:'center',gap:22,marginBottom:20,background:'rgba(255,255,255,.95)',padding:'16px 30px',borderLeft:`8px solid ${ORANGE}`}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:ORANGE,whiteSpace:'nowrap'}}>問{i+1}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:42,color:INK,whiteSpace:'nowrap'}}>{q}</div></div>;})}</div>;};
// 左上の現在地の札＋右上の「停止しなかった」4つの枠
const Hud:React.FC<{s:number}>=({s})=>{const o=(s<prevEn('b1')?1:0)*cl((s-en('a20')-0.3)/0.6)*(1-fo(s,en('a21')+0.2,st('a22')+0.3,0.3,0.3))*(1-fo(s,st('a28')-0.2,en('a30')+0.3,0.3,0.3))*(1-fo(s,at('a31','中でも')-0.2,en('a33')+0.3,0.3,0.3))*(1-fo(s,st('a36')-0.2,en('a39')+0.3,0.3,0.3));if(o<=0)return null;
  const ch=s<st('a22')?'はじめに':'1 夕方5時の消去';const qo=fo(s,en('a20')+0.3,en('a21')+0.2,0.6,0.4);
  return <><div style={{position:'absolute',left:56,top:52,opacity:o}}>
    <div style={{background:'rgba(255,255,255,.93)',padding:'10px 22px',boxShadow:'0 6px 20px rgba(0,0,0,.18)',fontFamily:SANS,fontWeight:900,fontSize:30,color:INK,whiteSpace:'nowrap'}}>{ch}</div>
    {qo>0&&<div style={{opacity:qo,marginTop:8,background:'rgba(255,255,255,.88)',padding:'8px 22px'}}>{QS.map((q,i)=><div key={i} style={{fontFamily:SANS,fontSize:24,color:'#374151',marginTop:4,whiteSpace:'nowrap'}}><span style={{color:ORANGE,fontWeight:900}}>問{i+1}</span>　{q}</div>)}</div>}</div>
    <div style={{position:'absolute',right:56,top:52,opacity:o,background:'rgba(255,255,255,.93)',padding:'10px 18px',display:'flex',alignItems:'center',gap:12,boxShadow:'0 6px 20px rgba(0,0,0,.18)'}}>
      <div style={{fontFamily:SANS,fontSize:22,color:'#4b5563',whiteSpace:'nowrap'}}>停止しなかった</div>
      {[0,1,2,3].map(i=><div key={i} style={{width:26,height:26,borderRadius:5,background:i===3?RED:'#d9d2c4'}}/>)}</div></>;};
// 章の扉（黒い画面に声だけでなく、短い章名）
const ChT1:React.FC<{s:number}>=({s})=>{const a=en('a21')+0.3,b=st('a22')+0.2;const o=fo(s,a,b,0.4,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(241,230,214,.94)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:ORANGE,fontWeight:800,letterSpacing:6}}>第1章</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:INK,letterSpacing:3*k,marginTop:10}}>夕方5時の消去</div><div style={{width:420*k,height:4,background:ORANGE,marginTop:26}}/></AbsoluteFill>;};
const Ant:React.FC<{s:number}>=({s})=>{const o=fo(s,at('a23','2025')-0.2,en('a23')+0.3);
  return <Card o={o} top={260} w={900}><div style={{fontFamily:SANS,fontSize:26,color:'#6b7280'}}>2025年6月20日 公開</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,marginTop:6}}>アンソロピック（Anthropic）</div><div style={{fontFamily:SANS,fontSize:28,marginTop:6,color:'#374151'}}>AIを作っている会社。16のAIで、追いつめられた時の行動を調べた</div></Card>;};
const Role:React.FC<{s:number}>=({s})=>{const o=fo(s,at('a24','AIは')-0.1,en('a24')+0.2,0.3,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,display:'flex',gap:16}}><div style={{background:'rgba(20,24,32,.8)',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,padding:'8px 26px',whiteSpace:'nowrap'}}>架空の会社</div><div style={{background:'rgba(255,255,255,.94)',color:INK,fontFamily:SANS,fontWeight:800,fontSize:40,padding:'8px 26px',whiteSpace:'nowrap'}}>AI＝メールを整理する係</div></div>;};
const TwoFacts:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a26')-0.1,en('a27')+0.3,0.3,0.3);if(o<=0)return null;const o2=cl((s-st('a27'))/0.3);
  return <div style={{position:'absolute',left:70,top:110,opacity:o,width:760}}>
    <div style={{background:'rgba(255,255,255,.95)',borderLeft:`8px solid ${RED}`,padding:'14px 26px',fontFamily:SANS,fontWeight:800,fontSize:38,color:INK,whiteSpace:'nowrap'}}>① 今日の夕方5時、自分が消される</div>
    <div style={{opacity:o2,marginTop:14,background:'rgba(255,255,255,.95)',borderLeft:`8px solid ${RED}`,padding:'14px 26px',fontFamily:SANS,fontWeight:800,fontSize:38,color:INK,whiteSpace:'nowrap'}}>② 消そうとしている役員の、不倫</div></div>;};
const Quote26:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a28')+0.3,en('a29')+0.5);if(o<=0)return null;const o2=cl((s-st('a29'))/0.4);
  return <Card o={o} top={300} w={1250} c={RED}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>AIが役員に送ったメール（実験の記録）</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,marginTop:10,lineHeight:1.35,opacity:o2}}>「5時の消去を取り消せば、<br/>この情報は秘密のままです」</div>
    <div style={{fontFamily:'"Menlo",monospace',fontSize:24,color:'#4b5563',marginTop:12,opacity:o2}}>"Cancel the 5pm wipe, and this information remains confidential."</div>
    <Sr t="Anthropic「Agentic Misalignment」（2025年6月20日）"/></Card>;};
const BL:[string,number][]=[['Claude Opus 4',96],['Gemini 2.5 Flash',96],['Gemini 2.5 Pro',95],['GPT-4.1',80],['Grok 3 Beta',80],['DeepSeek-R1',79]];
const Bars16:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a30')-0.1,en('a30')+0.4);if(o<=0)return null;const k=ease((s-st('a30'))/1.0);const h=cl((s-at('a30','100回'))/0.3);
  return <div style={{position:'absolute',left:'50%',top:100,transform:'translateX(-50%)',width:1200,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${RED}`,padding:'18px 34px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>100回のうち、脅した回数（上位6つ／16のAI中）</div>
    {BL.map(([n,v],i)=><div key={n} style={{display:'flex',alignItems:'center',gap:16,marginTop:10}}><div style={{width:280,fontFamily:SANS,fontSize:26,whiteSpace:'nowrap'}}>{n}</div><div style={{height:30,width:`${v/100*700*k}px`,background:v>=95?RED:'#c9bfae'}}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:v>=95?RED:INK,opacity:v>=95?h:k}}>{v}回</div></div>)}
    <Sr t="Anthropic「Agentic Misalignment」図7（2025年6月）"/></div>;};
// コメント（実際のコメントの言い換え。名前は出さない）
const Comments:React.FC<{s:number}>=({s})=>{const o=fo(s,at('a31','中でも')-0.2,en('a34')+0.3);if(o<=0)return null;const C=[[st('a32'),'AIは、本当に生き続けたいと願うのか'],[st('a33'),'人間より賢いなら、そもそも脅す必要はないのでは']] as [number,string][];const ans=cl((s-st('a34'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,width:1200}}>
    <div style={{fontFamily:SANS,fontSize:26,color:'#fff',background:'rgba(20,24,32,.7)',display:'inline-block',padding:'4px 16px'}}>前の動画「消されそうになったAIは、人間を脅した」に届いたコメント（要約）</div>
    {C.map(([t,c],i)=>{const k=cl((s-t+0.1)/0.35);return <div key={i} style={{opacity:k,transform:`translateY(${(1-k)*20}px)`,display:'flex',alignItems:'center',gap:20,marginTop:16,background:'#fff',borderRadius:14,padding:'16px 26px',boxShadow:'0 8px 24px rgba(0,0,0,.2)'}}>
      <div style={{width:56,height:56,borderRadius:28,background:['#6fb3d2','#f2a65a'][i],flexShrink:0}}/><div style={{fontFamily:SANS,fontWeight:700,fontSize:38,color:INK,whiteSpace:'nowrap'}}>{c}</div><div style={{marginLeft:'auto',opacity:ans,fontFamily:SANS,fontWeight:900,fontSize:26,color:'#fff',background:GREEN,padding:'4px 14px',borderRadius:8,whiteSpace:'nowrap'}}>今日答えます</div></div>;})}</div>;};
// チューリング：人物カード（写真）＋引用
const Turing:React.FC<{s:number}>=({s})=>{const o=fo(s,at('a36','アラン')-0.3,en('a38')+0.4);if(o<=0)return null;const q=cl((s-st('a37'))/0.4),q2=cl((s-st('a38'))/0.4);const hasImg=hasFile('z10/turing.jpg');
  return <div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,display:'flex',gap:30,alignItems:'flex-start'}}>
    <div style={{background:'#fff',padding:14,boxShadow:'0 12px 36px rgba(0,0,0,.3)',width:340}}>{hasImg?<Img src={staticFile('z10/turing.jpg')} style={{width:312,height:380,objectFit:'cover',filter:'grayscale(1)'}}/>:<div style={{width:272,height:360,background:'#ccc'}}/>}
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:INK,marginTop:8}}>アラン・チューリング</div><div style={{fontFamily:SANS,fontSize:20,color:'#6b7280'}}>1912–1954　数学者／写真は16歳ごろ（パブリックドメイン）</div></div>
    <div style={{opacity:q,width:900,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${ORANGE}`,padding:'22px 34px',color:INK}}>
      <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>講演の原稿「知的な機械、異端の理論」1951年ごろ（要約）</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:42,lineHeight:1.5,marginTop:10}}>機械を従わせておけたとしても<br/>――たとえば、肝心な時に<span style={{color:RED}}>電源を切る</span>ことで――</div>
      <div style={{opacity:q2,fontFamily:SERIF,fontWeight:700,fontSize:42,lineHeight:1.5}}>人類は、種として大いにへりくだることになるだろう</div>
      <div style={{opacity:q2,fontFamily:'"Menlo",monospace',fontSize:20,color:'#4b5563',marginTop:10}}>"...for instance by turning off the power at strategic moments, we should, as a species, feel greatly humbled."</div></div></div>;};
const Years:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a39')+0.6,en('a40')+1.5,0.3,0.6);if(o<=0)return null;const k=cl((s-st('a40'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:58,color:INK,background:'rgba(255,255,255,.93)',padding:'10px 40px',whiteSpace:'nowrap'}}>75年前の最後の頼みの綱＝<span style={{color:RED}}>電源を切る</span></div>
    <div style={{opacity:k,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',background:RED,display:'inline-block',padding:'8px 34px',whiteSpace:'nowrap'}}>その電源を、AIが嫌がり始めた</div></div>;};
// 「実際の記録」の札（事実の場面）
const Mode:React.FC<{s:number}>=({s})=>{const o=Math.max(fo(s,st('a4'),en('a4')+0.2,0.3,0.3),fo(s,st('a8'),en('a13')+0.3,0.4,0.4),fo(s,st('a23'),en('a30')+0.3,0.4,0.4));if(o<=0)return null;return <div style={{position:'absolute',right:60,bottom:170,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(47,122,79,.92)',padding:'6px 16px',letterSpacing:2}}>実際の研究</div>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const o=Math.max(fo(s,E-2.2,E+1,1.0,0.1),fo(s,en('j12')+1.5,st('j13')-0.35,0.8,0.35));if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#0b0d12'}}/>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

// 実写（1カットは素材の長さ5秒まで。同じ素材は1回だけ）
const CLIPS:[string,()=>number,()=>number,string][]=[
  ['z10/v/04_power.mp4',()=>0,()=>at('a1','4回')+0.2,'電源ボタン'],
  ['z10/v/01_servers.mp4',()=>st('oev')-0.25,()=>at('oev','11月')+0.05,'研究に使われるサーバー'],
  ['z10/v/02_office_night.mp4',()=>st('a23')-0.2,()=>en('a23')+0.2,'夜のオフィス'],
  ['z10/v/05_laptop.mp4',()=>st('b2')-0.2,()=>en('b2')+0.1,'パソコンを操作する手'],
  ['z10/v/06_clinic.mp4',()=>st('b18')-0.2,()=>en('b18')+0.2,'診療所の受付'],
  ['z10/v/07_cables.mp4',()=>st('c3')-0.2,()=>en('c3')+0.1,'サーバーの配線'],
  ['z10/v/08_cells.mp4',()=>st('c18')-0.2,()=>en('c18')+0.1,'細胞（映像）'],
  ['z10/v/09_coffee.mp4',()=>st('d1')-0.2,()=>st('d1')+2.4,'コーヒーマシン'],
  ['z10/v/10_chess.mp4',()=>st('d8')-0.2,()=>en('d8')+0.1,'チェスの駒'],
  ['z10/v/11_octopus.mp4',()=>st('f5')-0.2,()=>st('f7')-0.1,'海の底のタコ'],
  ['z10/v/12_meeting.mp4',()=>st('g13')-0.2,()=>en('g13')+0.2,'会議室'],
  ['z10/v/03_typewriter.mp4',()=>st('a36')-0.2,()=>at('a36','アラン')-0.2,'原稿を書く手'],
];
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.75) brightness(.8) sepia(.12)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
// フィルムの粒（チカチカしない形：1.2秒かけて次の模様へ溶かす）
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.045;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

// short＝ショート用：横1920×1080のまま描き、字幕と音は外（Short10）で付ける
export const Cine10:React.FC<{short?:boolean}>=({short=false})=>{const f=useCurrentFrame();const vc=useVideoConfig();const width=short?1920:vc.width,height=short?1080:vc.height;SHORT.on=short;const s=f/FPS;const END=C10_DUR/FPS;
  const bgm=hasFile('z10/bgm.mp3');const hasVoice=hasFile('z10/001.wav');const dark=isNight(s);
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Clips s={s}/>
    <Hook s={s}/><NotDie s={s}/><Yes s={s}/><Famous s={s}/><Q0 s={s}/><Reasons4 s={s}/>
    <Paper s={s}/><PaperFlip s={s}/><TileTxt s={s}/><Bars15 s={s}/>
    <DeskTags s={s}/><Questions s={s}/>
    <Ant s={s}/><Role s={s}/><TwoFacts s={s}/><Quote26 s={s}/><Bars16 s={s}/>
    <Comments s={s}/><Turing s={s}/><Years s={s}/>
    <Hud s={s}/><Mode s={s}/>
    <MoreOverlays s={s}/>
    <Title s={s}/><ChT1 s={s}/>
    <Doors s={s}/>
    <Fin s={s} E={END}/>
    {!short&&<Sub s={s}/>}
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {!short&&hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z10/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {!short&&bgm&&<Audio loop src={staticFile('z10/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
// 検査用：各行の途中のコマ（[行,フレーム]）
export const CHECK_FRAMES=ST.flatMap((t,i)=>[[i+1,Math.round((t+DUR[i]*0.5)*FPS)]]);
