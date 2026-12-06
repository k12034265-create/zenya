// 11本目 試作：3Dの場面（教室の年表／研究室／薬の棚／発明の机）
// 作りの決まり：高さは上面から置く／文字は立体に書かず画面に重ねる／影は形を決めた影（Shade）／半透明を重ねて入れ替えない
import React from 'react';
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import {useThree} from '@react-three/fiber';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {RoomShell,Window,Desk,Bookshelf,PaperStack,Plant,WallClock,Whiteboard,DESK_TOP} from './RoomKit';
import {Person} from './TownKit';
import {st,en,at,cl,ease,fo} from './c11script';
const LINT=!!(getInputProps() as any).lint;
export const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';export const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
export const ORANGE='#f08a3c';export const RED='#d9423b';export const INK='#1d2330';export const GREEN='#2f7a4f';export const BLUE='#2f5d8a';
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
export const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};

// ================= 場所 =================
export const L0=V(40,0,0);   // 研究室（2028年）
export const M0=V(-40,0,0);  // 薬の棚（2030年代）
export const I0=V(0,0,40);   // 発明の机
export const D0=V(0,0,-40);  // はしご（知能の爆発）
export const F0=V(40,0,40);  // ロボットを作るロボット
// 教室の黒板（奥の壁の内側 z=-3）
export const BZ=-3,BD=0.05,BF=BZ+BD;            // 黒板の表の面
export const BY=1.05,BH=1.6,BW=5.4;              // 黒板の下・高さ・幅
export const TLY=1.75;                           // 年表の線の高さ
export const PLW=0.8,PLH=0.5,PLY=1.95;           // 札の幅・高さ・下の高さ
export const plX=(i:number)=>(i-2)*1.0;
export const PL=['2027年','2028年','知能の爆発','2030年代','最後の発明の日'];
export const plAp=(i:number)=>-9; // 最初から伏せて並んでいる
export const numAp=(i:number)=>st('o8')+0.5+i*0.42; // 予告で①〜⑤を数える
export const plRev=(i:number)=>at('o9',PL[i])-0.1;
export const RESET=()=>st('a1')-1.6; // タイトルの裏で伏せ直す
export const plOpen=(s:number,i:number)=>s<RESET()?Math.max(i===3?fo(s,at('o1','2030年代')-0.15,st('o3')-0.2,0.4,0.1):0,ease((s-plRev(i))/0.45)):ease((s-st(['b1','d1','e1','f1','g1'][i])-0.5)/0.5);
export const plHot=(s:number)=>s<RESET()?ease((s-st('o10')-0.1)/0.4):ease((s-st('g1')-1.1)/0.4);
// 教室の机とAIの箱
export const AIFOOT=0.37;
export const DSK=V(-2.6,0,-1.6);export const BOX=V(-2.95,DESK_TOP+AIFOOT,-1.6);
// 発明の机
export const TT=0.77;export const ITX=[-2.6,-1.9,-1.2,-0.5];
export const BX=[0.6,1.5,2.55],BS=[1,1.3,1.7];
export const boxAp=(i:number)=>i===0?at('a5','発明できたら')-0.9:i===1?at('a6','もっと')-0.1:at('a6','設計')-0.1;
export const itemAp=(i:number)=>at('a3',['火も','車輪','電気','コンピューター'][i])-0.1;
export const isO5=(s:number)=>s<st('o6')||(s>=st('g1')&&s<st('g22')-0.2)||s>=st('i12')-0.9;

// ================= カメラ：場面ごとに「ここからここへゆっくり」。場面の間はカット =================
type Shot=[THREE.Vector3,THREE.Vector3,number];
type Seg=[number,number,Shot,Shot];
const W:Shot=[V(0,1.85,3.3),V(0,1.75,BZ),46];
const B:Shot=[V(0,2.0,0.9),V(0,2.0,BZ),40];
const SEG:Seg[]=[
  // 冒頭の1文：教室の年表（引き→寄り）
  [0,at('o1','2030年代')-0.05,[V(0,1.9,3.6),V(0,1.75,BZ),46],[V(0,1.88,3.2),V(0,1.75,BZ),46]],
  [at('o1','2030年代')-0.05,st('o3')-0.1,[V(1.1,1.7,0.5),V(1.45,1.72,BZ),40],[V(1.3,1.7,0.1),V(1.55,1.72,BZ),40]],
  // 2028年：研究室
  [st('o3')-0.1,st('o4')-0.1,[L0.clone().add(V(1.0,1.55,2.5)),L0.clone().add(V(-0.05,1.05,-0.2)),36],[L0.clone().add(V(0.6,1.4,2.0)),L0.clone().add(V(-0.1,1.05,-0.2)),36]],
  // 2030年代：薬の棚
  [st('o4')-0.1,st('o5')-0.1,[M0.clone().add(V(-0.3,1.3,1.9)),M0.clone().add(V(0.1,1.15,-2.2)),40],[M0.clone().add(V(0.4,1.28,1.5)),M0.clone().add(V(0.3,1.15,-2.2)),40]],
  // その先：発明の机（暗い中で発明が増える）
  [st('o5')-0.1,st('o6')+0.3,[I0.clone().add(V(3.6,1.35,2.4)),I0.clone().add(V(1.6,0.95,0.2)),40],[I0.clone().add(V(1.2,1.5,3.0)),I0.clone().add(V(0.2,0.9,0.2)),40]],
  // （証拠・あなた は全面の画面）→ 予告：黒板の5枚
  [st('o6')+0.3,st('o9')-0.15,W,[V(0,1.9,2.6),V(0,1.8,BZ),46]],
  [st('o9')-0.15,st('o10')-0.1,[V(-0.25,2.0,1.1),V(-0.2,2.0,BZ),46],[V(0.25,2.0,0.9),V(0.2,2.0,BZ),46]],
  [st('o10')-0.1,st('a1')-1.6,[V(1.1,1.9,0.2),V(1.6,1.95,BZ),40],[V(1.3,1.9,-0.3),V(1.75,1.95,BZ),40]],
  // 1章：理屈
  [st('a1')-1.6,st('a2')-0.1,W,[V(0,1.85,3.0),V(0,1.75,BZ),46]],
  [st('a2')-0.1,st('a3')-1.0,[V(-0.9,1.6,1.0),V(-1.3,1.62,BZ),40],[V(-1.1,1.6,0.6),V(-1.45,1.62,BZ),40]],
  // 発明の机：全体は止める（札を重ねる）
  [st('a3')-1.0,st('a5')-0.15,[I0.clone().add(V(-1.5,1.75,3.6)),I0.clone().add(V(-1.5,1.0,0)),40],[I0.clone().add(V(-1.5,1.75,3.6)),I0.clone().add(V(-1.5,1.0,0)),40]],
  [st('a5')-0.15,st('a6')-0.15,[I0.clone().add(V(0.3,1.6,2.9)),I0.clone().add(V(0.4,1.1,0)),38],[I0.clone().add(V(0.5,1.5,2.5)),I0.clone().add(V(0.55,1.12,0)),38]],
  [st('a6')-0.15,st('a7')-0.2,[I0.clone().add(V(1.5,1.95,4.5)),I0.clone().add(V(1.55,1.3,0)),40],[I0.clone().add(V(1.5,1.95,4.5)),I0.clone().add(V(1.55,1.3,0)),40]],
  [st('a7')-0.2,st('a9')-0.2,[I0.clone().add(V(0,2.0,6.2)),I0.clone().add(V(0,1.0,0)),44],[I0.clone().add(V(0,2.0,6.2)),I0.clone().add(V(0,1.0,0)),44]],
  [st('a9')-0.2,st('a10')-0.2,[I0.clone().add(V(0.4,2.1,6.3)),I0.clone().add(V(0,0.95,0)),44],[I0.clone().add(V(-0.4,1.9,5.6)),I0.clone().add(V(0,0.95,0)),44]],
  [st('a10')-0.2,st('a11')-0.2,[I0.clone().add(V(0,2.0,6.2)),I0.clone().add(V(0,1.0,0)),44],[I0.clone().add(V(0,2.0,6.2)),I0.clone().add(V(0,1.0,0)),44]],
  // 年表へ戻る（札を重ねるので止める）
  [st('a11')-0.2,st('b1')-0.6,W,W],
  // ① 2027年：1枚目の札へ
  [st('b1')-0.6,st('b2')-0.15,[V(-1.2,1.9,0.8),V(-1.6,1.9,BZ),40],[V(-1.6,1.9,-0.3),V(-1.85,1.95,BZ),40]],
  // 物差し：机のAIの箱
  [st('b2')-0.15,at('b2','AIが人の')-0.1,[V(-1.6,1.6,1.4),V(-2.7,1.1,-1.6),40],[V(-1.8,1.55,1.0),V(-2.75,1.1,-1.6),40]],
  [at('b2','AIが人の')-0.1,st('b3')-0.2,[V(-1.5,1.45,-0.2),BOX.clone().add(V(0,0.1,0)),34],[V(-1.6,1.42,-0.4),BOX.clone().add(V(0,0.1,0)),34]],
  // （グラフは全面）→ 仕事を渡す
  [st('b3')-0.2,en('b7')+9,[V(-2.2,1.75,2.4),V(-2.3,1.15,-1.6),40],[V(-2.3,1.7,2.0),V(-2.3,1.15,-1.6),40]],
];
SEG[SEG.length-1][0]=st('b7')-0.3;SEG.splice(SEG.length-1,0,[st('b3')-0.2,st('b7')-0.3,W,W]);

// ================= ①後半からの場面（場所と、カメラの「ここからここへ」） =================
const sh=(o:THREE.Vector3,p:number[],l:number[],f=40):Shot=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const Z0=V(0,0,0);
const PQ=(i:number):[Shot,Shot]=>[sh(Z0,[plX(i)+0.4,2.12,0.1],[plX(i)+0.1,2.08,BZ],34),sh(Z0,[plX(i)+0.25,2.12,-0.4],[plX(i),2.1,BZ],34)];
const LAB:[Shot,Shot]=[sh(L0,[1.0,1.55,2.5],[-0.05,1.05,-0.2],36),sh(L0,[0.6,1.4,2.0],[-0.1,1.05,-0.2],36)];
const MED:[Shot,Shot]=[sh(M0,[-0.3,1.3,1.9],[0.1,1.15,-2.2]),sh(M0,[0.4,1.28,1.5],[0.3,1.15,-2.2])];
const LAD:[Shot,Shot]=[sh(D0,[1.9,0.5,4.4],[0,0.75,0],42),sh(D0,[1.5,0.4,4.0],[0,0.8,0],42)];
type Sc=[number,string,Shot,Shot];
const sc=(k:string,pl:string,ab:[Shot,Shot],off=-0.2):Sc=>[st(k)+off,pl,ab[0],ab[1]];
export const SC:Sc[]=[
  sc('c1','R',[W,W]),
  sc('c4','R',[sh(Z0,[0,1.85,2.9],[0,1.75,BZ],46),W]),
  sc('c5','R',[W,W]),
  sc('c7','R',[W,sh(Z0,[0,1.85,2.9],[0,1.75,BZ],46)]),
  sc('c8','R',[W,W]),
  sc('c12','R',[sh(Z0,[-0.6,1.85,2.6],[-0.9,1.7,BZ],46),sh(Z0,[-0.8,1.85,2.3],[-1.0,1.7,BZ],46)]),
  // ② 2028年
  sc('d1','R',PQ(1),-0.7),
  sc('d2','L',LAB),
  sc('d4','L',LAB),
  sc('d6','L',[LAB[1],LAB[1]]),
  sc('d8','L',[sh(L0,[0.2,1.35,1.9],[-0.2,1.08,-0.1],36),sh(L0,[0,1.3,1.6],[-0.25,1.08,-0.1],36)]),
  sc('d9','L',[LAB[1],LAB[1]]),
  sc('d10','L',[sh(L0,[2.0,2.4,4.6],[2.6,0.35,-0.4],44),sh(L0,[2.6,3.1,5.8],[2.9,0.3,-0.5],44)]),
  sc('d11','L',[LAB[1],LAB[1]]),
  sc('d16','L',[sh(L0,[0.3,1.5,2.7],[0.5,1.0,-0.3],40),sh(L0,[0.7,1.45,2.3],[0.7,1.0,-0.3],40)]),
  // ③ 知能の爆発
  sc('e1','R',PQ(2),-0.7),
  sc('e2','I',[sh(I0,[1.5,1.95,4.5],[1.55,1.3,0]),sh(I0,[1.5,1.95,4.5],[1.55,1.3,0])]),
  sc('e3','D',LAD),
  sc('e5','D',[LAD[1],LAD[1]]),
  sc('e27','D',[sh(D0,[-1.7,0.3,4.2],[0,0.8,0],42),sh(D0,[-1.4,0.2,3.8],[0,0.85,0],42)]),
  sc('e29','R',[W,sh(Z0,[0,1.85,2.9],[0,1.75,BZ],46)]),
  // ④ 2030年代
  sc('f1','R',PQ(3),-0.7),
  [at('f1','爆発のあと')-0.15,'M',MED[0],MED[1]],
  sc('f2','M',[MED[1],MED[1]]),
  sc('f5','M',[sh(M0,[-0.9,1.3,2.0],[-0.6,1.15,-2.2]),sh(M0,[-0.6,1.28,1.7],[-0.5,1.15,-2.2])]),
  sc('f8','M',[MED[1],MED[1]]),
  sc('f13','M',[sh(M0,[0.1,1.5,2.6],[1.0,1.5,-1.4]),sh(M0,[0.4,1.5,2.2],[1.2,1.5,-1.4])]),
  sc('f16','M',[MED[1],MED[1]]),
  sc('f19','F',[sh(F0,[-1.2,1.7,5.0],[-0.4,0.75,0]),sh(F0,[0.6,1.6,4.6],[0.5,0.75,0])]),
  sc('f20','R',[W,W]),
  sc('f24','R',[sh(Z0,[1.2,1.85,2.2],[1.9,1.75,BZ],44),sh(Z0,[1.4,1.85,1.8],[2.0,1.75,BZ],44)]),
  sc('f27','M',MED),
  sc('f28','R',[W,sh(Z0,[0,1.85,2.7],[0,1.75,BZ],46)]),
  // ⑤ 最後の発明の日（もしも）
  sc('g1','R',PQ(4),-0.7),
  sc('g2','R',[W,W]),
  sc('g5','I',[sh(I0,[3.6,1.35,2.4],[1.6,0.95,0.2]),sh(I0,[1.2,1.5,3.0],[0.2,0.9,0.2])]),
  sc('g6','L',[LAB[0],LAB[0]]),
  sc('g7','L',[sh(L0,[1.3,1.5,2.4],[0.3,1.05,-0.3],38),sh(L0,[1.0,1.42,2.0],[0.3,1.05,-0.3],38)]),
  sc('g9','L',[LAB[0],LAB[0]]),
  sc('g12','L',[sh(L0,[0.9,1.4,1.7],[0.4,1.15,-0.6],38),sh(L0,[0.8,1.38,1.5],[0.4,1.15,-0.6],38)]),
  sc('g13','M',MED),
  sc('g14','M',[sh(M0,[-0.4,1.5,1.5],[-1.3,1.6,-1.7],40),sh(M0,[-0.5,1.5,1.2],[-1.35,1.6,-1.7],40)]),
  sc('g15','M',[sh(M0,[0.3,1.35,0.2],[0.3,1.25,-2.3],38),sh(M0,[0.3,1.3,-0.9],[0.3,1.25,-2.3],38)]),
  sc('g17','M',[MED[1],MED[0]]),
  sc('g18','I',[sh(I0,[2.9,1.6,3.4],[2.3,1.25,0],38),sh(I0,[2.7,1.55,2.7],[2.4,1.3,0],38)]),
  sc('g20','D',[sh(D0,[1.6,0.2,4.6],[0,0.9,0],42),sh(D0,[1.2,0.1,5.2],[0,1.0,0],42)]),
  sc('g22','R',[W,W],-0.9),
  // 締め
  sc('i1','R',[sh(Z0,[0,1.9,3.6],[0,1.75,BZ],46),sh(Z0,[0,1.88,3.2],[0,1.75,BZ],46)],-0.6),
  sc('i2','R',[W,W]),
  sc('i6','R',[sh(Z0,[0,2.0,3.3],[0,2.2,BZ],46),sh(Z0,[0,2.0,3.0],[0,2.2,BZ],46)]),
  sc('i7','R',[sh(Z0,[0.6,1.9,2.4],[1.6,1.9,BZ],44),sh(Z0,[1.0,1.9,1.4],[1.9,1.95,BZ],44)]),
  sc('i9','R',[W,W]),
  // 最後のオチ：暗い机の上の、3つのAI（右側は終了画面の枠のために空ける）
  sc('i12','I',[sh(I0,[3.9,1.5,5.4],[3.5,1.95,0],40),sh(I0,[3.8,1.5,4.7],[3.5,1.95,0],40)],-0.9),
];
export const place=(s:number)=>{if(s<SC[0][0])return '';let i=0;while(i<SC.length-1&&s>=SC[i+1][0])i++;return SC[i][1];};
// はしご：AIの箱が登った高さ（登るほど速くなる）と、継ぎ足した段の数
export const RUNG=0.32;
export const ladH=(s:number)=>{if(s>=st('g20')-0.2)return 16+0.25*(s-st('g20'));if(s>=st('e27')-0.2)return 9.5+0.7*(s-st('e27'));const u=Math.max(0,s-st('e3')+0.2);return 0.0+0.22*u+0.022*u*u;};
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
export const pose=(s:number):Pose=>{if(s>=SC[0][0]){let j=0;while(j<SC.length-1&&s>=SC[j+1][0])j++;const [a,pl,A,Bq]=SC[j];const b=j<SC.length-1?SC[j+1][0]:a+30;const u=sm((s-a)/(b-a));const up=pl==='D'?V(0,ladH(s),0):V(0,0,0);
    return {pos:A[0].clone().lerp(Bq[0],u).add(up),look:A[1].clone().lerp(Bq[1],u).add(up),fov:A[2]+(Bq[2]-A[2])*u};}
  let i=0;while(i<SEG.length-1&&s>=SEG[i+1][0])i++;const [a,b,A,Bq]=SEG[i];const u=sm((s-a)/(b-a));
  return {pos:A[0].clone().lerp(Bq[0],u),look:A[1].clone().lerp(Bq[1],u),fov:A[2]+(Bq[2]-A[2])*u};};
// 画面の上の位置（札を重ねる用）
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2)];};

const Rig:React.FC<{p:Pose}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= AIの箱（ガラスの箱と回る輪）。p＝箱の中心、k＝大きさ =================
const Core:React.FC<{t:number,led:string}>=({t,led})=><group>
  <mesh><cylinderGeometry args={[0.006,0.006,0.58,8]}/><meshStandardMaterial color="#8d939c" metalness={0.8} roughness={0.3}/></mesh>
  <mesh><sphereGeometry args={[0.045,24,16]}/><meshStandardMaterial color="#2a2f3a" metalness={0.7} roughness={0.25}/></mesh>
  {[[0.195,0.7,0,0.3],[0.155,0,0.9,1.1],[0.115,0.5,0.4,0]].map(([r,a,b,c],i)=><group key={i} rotation={[a*t+(i?0:0.4),b*t+i,c]}>
    <mesh><torusGeometry args={[r,0.008,12,72]}/><meshStandardMaterial color="#c9ccd2" metalness={0.85} roughness={0.25}/></mesh>
    <mesh><torusGeometry args={[r+0.0095,0.003,6,72]}/><meshBasicMaterial color={led} toneMapped={false}/></mesh></group>)}
</group>;
export const AIBox:React.FC<{p:number[],t:number,rotY?:number,k?:number,led?:string,float?:boolean}>=({p,t,rotY=0.25,k=1,led='#36d27a',float=false})=><group position={p as any} rotation={[0,rotY,0]} scale={k} userData={float?{float:true}:{}}>
  {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45}/></mesh>)}
  {[[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]].map(([x,z],i)=><mesh key={i} position={[x,0,z]}><boxGeometry args={[0.02,0.58,0.02]}/><meshStandardMaterial color="#d9d6ce" roughness={0.4}/></mesh>)}
  <mesh position={[0,0,-0.2]}><boxGeometry args={[0.46,0.58,0.012]}/><meshStandardMaterial color="#161a22" roughness={0.7}/></mesh>
  <mesh position={[0,0,0.205]}><boxGeometry args={[0.44,0.58,0.006]}/><meshStandardMaterial color={'#b9c7d4'} transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/></mesh>
  <Core t={t} led={led}/>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
</group>;

// ================= 定点：教室の黒板の年表 =================
const CHALK='#f4f1e6';
const Classroom:React.FC<{s:number}>=({s})=>{const hot=plHot(s);const give=s>st('b7')-0.5;const fk=ease((s-at('b7','やっておいて'))/1.1);
  return <group>
    <RoomShell w={9} d={6} h={3.0}/>
    {/* 黒板：板・木の枠・チョーク受け */}
    <RBox w={BW} h={BH} d={BD} r={0.01} at={[0,BY,BZ+BD/2]} color={'#2f5d4a'} rough={0.95} shadow={false}/>
    <RBox w={BW+0.14} h={0.07} d={0.08} r={0.012} at={[0,BY-0.07,BZ+0.04]} color={'#b98852'} shadow={false}/>
    <RBox w={BW+0.14} h={0.07} d={0.08} r={0.012} at={[0,BY+BH,BZ+0.04]} color={'#b98852'} shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.07} h={BH} d={0.08} r={0.012} at={[q*(BW/2+0.035),BY,BZ+0.04]} color={'#b98852'} shadow={false}/>)}
    <RBox w={2.2} h={0.025} d={0.09} r={0.008} at={[0,BY-0.095,BZ+0.125]} color={'#a8743f'} shadow={false}/>
    {[[-0.3,'#f4f1e6'],[0.1,'#f2c14e'],[0.35,'#e58a8a']].map(([x,c])=><RBox key={x as number} w={0.09} h={0.016} d={0.016} r={0.005} at={[x as number,BY-0.07,BZ+0.13]} color={c as string} shadow={false}/>)}
    {/* 年表の線（チョーク）：左端に1965の小さな印、5つの目盛り、右は矢印 */}
    <mesh position={[0,TLY,BF+0.003]}><boxGeometry args={[5.0,0.026,0.006]}/><meshStandardMaterial color={CHALK} roughness={1}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[2.45,TLY+q*0.045,BF+0.003]} rotation={[0,0,-q*0.7]}><boxGeometry args={[0.16,0.024,0.006]}/><meshStandardMaterial color={CHALK} roughness={1}/></mesh>)}
    {[0,1,2,3,4].map(i=><mesh key={i} position={[plX(i),TLY,BF+0.003]}><boxGeometry args={[0.024,0.14,0.007]}/><meshStandardMaterial color={CHALK} roughness={1}/></mesh>)}
    <mesh position={[-2.4,TLY,BF+0.003]}><boxGeometry args={[0.024,0.2,0.007]}/><meshStandardMaterial color={'#f2c14e'} roughness={1}/></mesh>
    {/* 5枚の札：伏せて並び、めくれる。文字は画面に重ねる */}
    {[0,1,2,3,4].map(i=>{const k=ease((s-plAp(i))/0.35);if(k<=0.001)return null;const o=plOpen(s,i);const red=i===4?hot:0;
      const c='#'+new THREE.Color(o>0.5?'#ffffff':'#ead9b8').lerp(new THREE.Color(RED),red).getHexString();
      return <group key={i} position={[plX(i),PLY+PLH/2,BF]} scale={[k,k,1]}>
        <Shade w={PLW*0.95} d={PLH*0.95} at={[0,0,0.001]} h={0.25} o={0.3} vertical/>
        <RBox w={PLW} h={PLH} d={0.03} r={0.012} at={[0,-PLH/2,0.017]} color={c} rotY={o*Math.PI} shadow={false}/>
        <mesh position={[0,PLH/2+0.02,0.02]}><sphereGeometry args={[0.022,16,12]}/><meshStandardMaterial color={i===4?RED:'#3f6aa0'} roughness={0.4}/></mesh>
      </group>;})}
    {/* 机とAIの箱 */}
    <Desk at={[DSK.x,0,DSK.z]} w={1.6} d={0.8}/>
    <Shade at={[BOX.x,DESK_TOP,BOX.z]} w={0.6} d={0.52} h={0.2} o={0.36}/>
    <AIBox p={[BOX.x,BOX.y,BOX.z]} t={s*1.3}/>
    {!give&&<PaperStack at={[-2.2,DESK_TOP,-1.55]} rotY={0.2} n={10}/>}
    {/* 仕事を渡す：人が、ぶ厚い束を箱のほうへ押し出す */}
    {give&&<group>
      <Person at={[-1.55,0,-1.5]} rotY={-Math.PI/2} s={2.6} cloth={'#4f6fa8'} wave={0.18*fk}/>
      <RBox w={0.32} h={0.11} d={0.24} r={0.012} at={[-2.12-0.36*fk,DESK_TOP,-1.6]} color={'#d9a441'}/>
      <RBox w={0.3} h={0.012} d={0.22} r={0.004} at={[-2.12-0.36*fk,DESK_TOP+0.11,-1.6]} color={'#fbf8f1'} shadow={false}/>
    </group>}
    {/* 先生と生徒（人のいる教室）。札や年表の前には立たせない */}
    <Person at={[3.12,0,-2.35]} rotY={-0.7} s={2.6} cloth={'#7a5a8f'} hair={'#3a2a22'} wave={0.3}/>
    {[[0.2,-1.1,'#e86a6a',0],[1.0,-0.95,'#6fb3d2',1],[1.8,-1.15,'#f2a65a',2]].map(([x,z,c,i])=><Person key={i as number} at={[x as number,0,z as number]} rotY={Math.PI+((i as number)-1)*0.15} s={2.6} kid cloth={c as string} hair={['#2b2420','#5a3a22','#1f1a18'][i as number]} bag={i===1}/>)}
    {/* 部屋の物 */}
    <Window at={[-4.5,0,0.6]} rotY={Math.PI/2} w={1.8} h={1.3}/>
    <Bookshelf at={[3.75,0,BZ+0.17]} w={1.1} h={1.9} seed={3}/>
    <WallClock at={[3.75,2.4,BZ]} hour={8.2+s/600} r={0.2}/>
    <Plant at={[4.0,0,-0.9]} s={2.4} seed={2}/>
  </group>;};

// 小さな場面の背景（床と壁）
const Back:React.FC<{night?:boolean}>=({night})=><group>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={night?'#23262e':'#e7d7c1'} roughness={1}/></mesh>
  <mesh position={[0,2.5,-2.4]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={night?'#1c1f27':'#f1e6d6'} roughness={1}/></mesh>
</group>;

// ================= 2028年：研究室（AIの箱の前に論文が積もっていく） =================
const Lab:React.FC<{s:number}>=({s})=>{const n=Math.max(0,Math.floor((s-st('o3'))/0.22));
  const cpOn=(s>=st('d10')-0.2&&s<st('d11')-0.2)||(s>=st('d16')-0.2&&s<st('e1'));const cpN=!cpOn?0:s>=st('d16')-0.2?48:Math.min(48,Math.floor(Math.pow(2,(s-st('d10')+0.1)/0.42)));
  return <group position={L0}><Back/>
    <Desk at={[0,0,0]} w={1.9} d={0.85} drawer/>
    <Whiteboard at={[0.5,0,-1.5]} w={1.8} h={1.0} drawn={false}/>
    <Shade at={[-0.35,DESK_TOP,-0.05]} w={0.6} d={0.52} h={0.2} o={0.36}/>
    <AIBox p={[-0.35,DESK_TOP+AIFOOT,-0.05]} t={s*2.2} rotY={0.3}/>
    {[0,1,2].map(i=>{const m=Math.min(14,Math.max(0,n-i*5));return m>0?<PaperStack key={i} at={[0.25+i*0.27,DESK_TOP,0.05-(i%2)*0.08]} rotY={(i-1)*0.15} n={m} seed={i}/>:null;})}
    <Plant at={[-1.6,0,-1.6]} s={2.2} seed={5}/>
    {/* コピーされたAIの研究者（床に並ぶ） */}
    {Array.from({length:cpN},(_,j)=>{const c=j%8,r=Math.floor(j/8);const x=1.45+c*0.62,z=1.3-r*0.62;return <group key={j}><Shade at={[x,0,z]} w={0.4} d={0.36} h={0.2} o={0.34}/><AIBox p={[x,AIFOOT*0.62,z]} t={s*(1.5+rnd(j)*1.5)+j} k={0.62} rotY={0.25}/></group>;})}
    {/* 研究者（白衣） */}
    <Person at={[0.4,0,-0.85]} rotY={-0.35} s={2.6} cloth={'#f4f4f0'} pants={'#4b5563'} hair={'#2b2420'}/>
  </group>;};

// ================= 2030年代：薬の棚（瓶が次々に並ぶ） =================
const BC=['#e86a6a','#6fb3d2','#f2a65a','#7cc47f','#b79be0','#f3d36b'];
const Med:React.FC<{s:number}>=({s})=>{const t0=s>=st('f5')-0.25&&s<st('f8')?st('f5')+0.3:st('o4');const n=Math.floor((s-t0+0.3)/0.13);const WF=-2.375;
  return <group position={M0}><Back/>
    {[0,1,2].map(r=><group key={r}>
      <RBox w={2.9} h={0.04} d={0.3} r={0.01} at={[0,0.62+r*0.5,WF+0.15]} color={'#c99560'} shadow={false}/>
      <Shade w={2.9} d={0.14} at={[0,0.62+r*0.5-0.06,WF]} h={0.1} o={0.25} vertical/>
      {Array.from({length:8},(_,i)=>{const idx=(2-r)*8+i;if(idx>=n)return null;const k=ease((s-t0+0.3-idx*0.13)/0.25);const h=0.2+rnd(idx)*0.1,rr=0.06+rnd(idx*3)*0.016;const x=-1.19+i*0.34,y=0.66+r*0.5;
        return <group key={i} position={[x,y,WF+0.15]} scale={[1,k,1]}>
          <mesh position={[0,h/2,0]}><cylinderGeometry args={[rr,rr,h,24]}/><meshStandardMaterial color={BC[idx%6]} roughness={0.35}/></mesh>
          <mesh position={[0,h+0.018,0]}><cylinderGeometry args={[rr*0.7,rr*0.7,0.036,20]}/><meshStandardMaterial color={'#f7f5f0'} roughness={0.5}/></mesh>
          <mesh position={[0,h*0.5,0]}><cylinderGeometry args={[rr+0.002,rr+0.002,h*0.4,24]}/><meshStandardMaterial color={'#fbf8f1'} roughness={0.8}/></mesh>
        </group>;})}
    </group>)}
    <Plant at={[-2.6,0,-2.0]} s={2.4} seed={8}/>
    {/* 薬剤師（白衣）と、薬を受け取りに来た人 */}
    <Person at={[-1.75,0,-1.7]} rotY={1.0} s={2.6} cloth={'#f4f4f0'} pants={'#4b5563'} hair={'#5a3a22'} wave={0.35}/>
    <Person at={[1.65,0,-1.35]} rotY={Math.PI-0.5} s={2.6} cloth={'#5d8a5a'} hair={'#d9d4cc'}/>
  </group>;};

// ================= 発明の机：火・車輪・電球・コンピューター → 賢い頭 → もっと賢い頭 =================
const Item:React.FC<{i:number,k:number,s:number,dim?:number}>=({i,k,s})=><group position={[ITX[i],TT,0]} scale={k}>
  <Shade w={0.42} d={0.34} at={[0,0,0]} h={0.15} o={0.3} round/>
  {i===0&&<group>
    {[0.6,-0.6,1.9].map((r,j)=><mesh key={j} position={[0,0.035+j*0.012,0]} rotation={[0,r,Math.PI/2]}><cylinderGeometry args={[0.03,0.03,0.3,12]}/><meshStandardMaterial color={'#7a4b2e'} roughness={0.9}/></mesh>)}
    {[0,1,2].map(j=>{const w=1+0.1*Math.sin(s*5+j*2.1);return <mesh key={j} position={[(j-1)*0.055,0.07+0.11*w*(j===1?1.25:0.9),j===1?0:0.03]} scale={[1,w,1]}><coneGeometry args={[j===1?0.07:0.05,j===1?0.28:0.2,16]}/><meshBasicMaterial color={j===1?'#ffb347':'#f2672e'} toneMapped={false}/></mesh>;})}
  </group>}
  {i===1&&<group>
    <RBox w={0.26} h={0.03} d={0.14} r={0.008} at={[0,0,0]} color={'#a8743f'} shadow={false}/>
    <mesh position={[0,0.03+0.2,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.2,0.2,0.06,40]}/><meshStandardMaterial color={'#c99560'} roughness={0.8}/></mesh>
    <mesh position={[0,0.03+0.2,0]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.05,0.05,0.09,20]}/><meshStandardMaterial color={'#7a4b2e'} roughness={0.8}/></mesh>
    {[0,1,2].map(j=><mesh key={j} position={[0,0.03+0.2,0.032]} rotation={[0,0,j*Math.PI/3]}><boxGeometry args={[0.34,0.022,0.006]}/><meshStandardMaterial color={'#8a5a35'} roughness={0.8}/></mesh>)}
  </group>}
  {i===2&&<group>
    <RBox w={0.14} h={0.05} d={0.14} r={0.012} at={[0,0,0]} color={'#3b3f4a'} shadow={false}/>
    <mesh position={[0,0.05+0.045,0]}><cylinderGeometry args={[0.04,0.045,0.09,20]}/><meshStandardMaterial color={'#b9bfc7'} metalness={0.6} roughness={0.35}/></mesh>
    <mesh position={[0,0.14+0.105,0]}><sphereGeometry args={[0.115,28,20]}/><meshStandardMaterial color={'#fff0b8'} emissive={'#ffd870'} emissiveIntensity={0.9} roughness={0.2}/></mesh>
  </group>}
  {i===3&&<group>
    <RBox w={0.24} h={0.02} d={0.16} r={0.006} at={[0,0,0]} color={'#b9bfc7'} shadow={false}/>
    <RBox w={0.05} h={0.09} d={0.04} r={0.006} at={[0,0.02,-0.02]} color={'#9aa3ab'} shadow={false}/>
    <RBox w={0.46} h={0.31} d={0.04} r={0.012} at={[0,0.11,-0.02]} color={'#d9d6ce'} shadow={false}/>
    <mesh position={[0,0.11+0.155,0.003]}><planeGeometry args={[0.41,0.26]}/><meshBasicMaterial color={'#9fd0e8'} toneMapped={false}/></mesh>
  </group>}
</group>;
const GC=['#f2a65a','#6fb3d2','#e86a6a','#7cc47f','#b79be0','#f3d36b'];
const Invent:React.FC<{s:number}>=({s})=>{const o5=isO5(s);
  const bk=(i:number)=>o5?1:ease((s-boxAp(i))/0.5);
  // 機械が作る発明（小さな光る物が、机の手前に次々に並ぶ）
  const g0=o5?(s<st('o6')?st('o5')-0.2:s<st('g18')-0.3?st('g5')-0.2:-99):at('a9','全部')-0.3;const gStep=o5?0.16:0.22;const NG=22;const showG=o5||s>st('a9')-0.3;
  const away=o5?1:ease((s-at('a9','全部'))/1.2);
  return <group position={I0}><Back night={o5}/>
    <Shade at={[0,0,0]} w={6.6} d={1.1} h={0.77} o={o5?0.5:0.3}/>
    <RBox w={6.6} h={0.05} d={1.0} r={0.02} at={[0,0.72,0]} color={'#c99560'} shadow={false}/>
    {[[-3.2,-0.42],[3.2,-0.42],[-3.2,0.42],[3.2,0.42],[0,-0.42],[0,0.42]].map(([x,z])=><RBox key={x+'_'+z} w={0.07} h={0.72} d={0.07} r={0.015} at={[x,0,z]} color={'#a8743f'} shadow={false}/>)}
    {[0,1,2,3].map(i=>{const k=o5?1:ease((s-itemAp(i))/0.35);return k>0.001?<Item key={i} i={i} k={k} s={s}/>:null;})}
    {/* 人（発明の工場＝人間の頭）。機械が全部やるようになると、一歩下がる */}
    {!o5&&<Person at={[-1.55,0,-0.85-0.75*away]} s={2.6} cloth={'#4f6fa8'}/>}
    {[0,1,2].map(i=>{const k=bk(i);if(k<=0.001)return null;const S=BS[i];const drop=(1-k)*0.5;
      return <group key={i}><Shade at={[BX[i],TT,0]} w={0.6*S} d={0.52*S} h={0.2} o={0.36*k}/><AIBox p={[BX[i],TT+AIFOOT*S+drop,0]} t={s*(1.2+i*0.9)} k={S} rotY={0.2} led={i===2?'#f2c230':'#36d27a'} float={drop>0.001}/></group>;})}
    {showG&&Array.from({length:NG},(_,j)=>{const k=ease((s-g0-j*gStep)/0.3);if(k<=0.001)return null;const x=2.9-j*0.27,c=GC[j%6];const kind=j%3;
      return <group key={j} position={[x,TT,0.36]} scale={k}>
        <Shade w={0.14} d={0.14} at={[0,0,0]} h={0.05} o={0.3} round/>
        {kind===0&&<mesh position={[0,0.05,0]}><sphereGeometry args={[0.05,20,14]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={o5?0.9:0.35} roughness={0.3}/></mesh>}
        {kind===1&&<mesh position={[0,0.045,0]} rotation={[0,j,0]}><boxGeometry args={[0.09,0.09,0.09]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={o5?0.9:0.35} roughness={0.4}/></mesh>}
        {kind===2&&<mesh position={[0,0.06,0]}><coneGeometry args={[0.05,0.12,18]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={o5?0.9:0.35} roughness={0.4}/></mesh>}
      </group>;})}
    {o5&&<pointLight position={[1.5,2.2,2.0]} intensity={14} distance={9} decay={1.6} color={'#ffe2b8'}/>}
  </group>;};


// ================= はしご（知能の爆発）：登りながら、上の段が継ぎ足される =================
const Ladder:React.FC<{s:number}>=({s})=>{const h=ladH(s);const late=s>=st('g20')-0.2;const top=h+1.5+0.25*h;const nR=Math.max(4,Math.floor(top/RUNG));const railH=nR*RUNG+0.25;const lo=Math.max(0,Math.floor((h-4)/RUNG));
  return <group position={D0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={'#1d2433'} roughness={1}/></mesh>
    {/* 星（遠くの小さな光） */}
    <group userData={{float:true}}>{Array.from({length:150},(_,j)=><mesh key={j} position={[-16+rnd(j)*32,0.6+rnd(j*7+1)*30,-14-rnd(j*3+2)*6]}><sphereGeometry args={[0.022+rnd(j*5)*0.03,8,6]}/><meshBasicMaterial color={j%5===0?'#ffe2b8':'#dfe8ff'} toneMapped={false}/></mesh>)}</group>
    {/* はしご（2本の柱と段） */}
    {[-0.36,0.36].map(x=><mesh key={x} position={[x,railH/2,0]}><boxGeometry args={[0.07,railH,0.07]}/><meshStandardMaterial color={'#c99560'} roughness={0.8}/></mesh>)}
    <group userData={{float:true}}>{Array.from({length:nR-lo},(_,q)=>{const j=q+lo+1;const fresh=j>nR-2;return <mesh key={j} position={[0,j*RUNG,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.026,0.026,0.72,12]}/><meshStandardMaterial color={fresh?'#ffd58a':'#b98852'} emissive={fresh?'#ffb347':'#000000'} emissiveIntensity={fresh?0.8:0} roughness={0.7}/></mesh>;})}</group>
    {/* 登るAIの箱 */}
    <AIBox p={[0,h+AIFOOT+0.05,0.32]} t={s*(late?0.8:2.4)} rotY={0.25} float led={late?'#f2c230':'#36d27a'}/>
    <pointLight position={[1.2,h+1.2,2.4]} intensity={late?5*(1-ease((s-st('g21')-1.0)/4)):12} distance={8} decay={1.6} color={'#ffe2b8'}/>
  </group>;};

// ================= ロボットを作るロボット =================
const Arm:React.FC<{x:number,k:number,a:number,b:number}>=({x,k,a,b})=><group position={[x,0,0]}>
  <Shade at={[0,0,0]} w={0.7} d={0.7} h={0.2} o={0.34*k} round/>
  <group scale={[1,k,1]}>
    <mesh userData={{allowSink:true}} position={[0,0.06,0]}><cylinderGeometry args={[0.26,0.3,0.12,32]}/><meshStandardMaterial color={'#59606b'} roughness={0.6}/></mesh>
    <mesh userData={{allowSink:true}} position={[0,0.27,0]}><cylinderGeometry args={[0.12,0.14,0.3,24]}/><meshStandardMaterial color={ORANGE} roughness={0.5}/></mesh>
    <group position={[0,0.46,0]} rotation={[0,0,a]}>
      <mesh userData={{allowSink:true}} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.1,0.1,0.2,20]}/><meshStandardMaterial color={'#3b3f4a'} roughness={0.5}/></mesh>
      <mesh userData={{allowSink:true}} position={[0,0.3,0]}><boxGeometry args={[0.12,0.6,0.12]}/><meshStandardMaterial color={ORANGE} roughness={0.5}/></mesh>
      <group position={[0,0.6,0]} rotation={[0,0,b]}>
        <mesh userData={{allowSink:true}} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.08,0.08,0.17,20]}/><meshStandardMaterial color={'#3b3f4a'} roughness={0.5}/></mesh>
        <mesh userData={{allowSink:true}} position={[0,0.24,0]}><boxGeometry args={[0.09,0.48,0.09]}/><meshStandardMaterial color={'#f2c14e'} roughness={0.5}/></mesh>
        {[-1,1].map(q=><mesh userData={{allowSink:true}} key={q} position={[q*0.045,0.53,0]}><boxGeometry args={[0.025,0.11,0.05]}/><meshStandardMaterial color={'#3b3f4a'} roughness={0.5}/></mesh>)}
      </group>
    </group>
  </group>
</group>;
export const ARMX=[-2.6,-1.3,0,1.3,2.6];export const armAp=(i:number)=>i===0?-99:st('f19')+0.4+(i-1)*((en('f19')-st('f19')-1.2)/4);
const Robots:React.FC<{s:number}>=({s})=><group position={F0}><Back/>
  {ARMX.map((x,i)=>{const k=ease((s-armAp(i))/0.9);if(k<=0.001)return null;const busy=i<4&&s>armAp(i+1)-0.5&&s<armAp(i+1)+1.1; // 次の腕を組み立てている間は、右へ手を伸ばす
    const w=busy?1:0;const a=-0.35-0.5*w+0.06*Math.sin(s*2+i),b=-1.0-0.35*w+(busy?0.12*Math.sin(s*9):0.05*Math.sin(s*1.7+i));
    return <Arm key={i} x={x} k={k} a={a} b={b}/>;})}
  <Plant at={[-4.2,0,-1.8]} s={2.4} seed={4}/>
</group>;

// ================= 3Dの世界 =================
export const inRoom=(s:number)=>s>=SC[0][0]?place(s)==='R':(s<st('o3')-0.1||(s>=st('o6')+0.3&&s<st('a3')-1.0)||s>=st('a11')-0.2);
export const inLab=(s:number)=>s>=SC[0][0]?place(s)==='L':(s>=st('o3')-0.1&&s<st('o4')-0.1);
export const inMed=(s:number)=>s>=SC[0][0]?place(s)==='M':(s>=st('o4')-0.1&&s<st('o5')-0.1);
export const inInv=(s:number)=>s>=SC[0][0]?place(s)==='I':((s>=st('o5')-0.1&&s<st('o6')+0.3)||(s>=st('a3')-1.0&&s<st('a11')-0.2));
export const inLad=(s:number)=>place(s)==='D';export const inFac=(s:number)=>place(s)==='F';
export const isNight=(s:number)=>(inInv(s)&&isO5(s))||inLad(s);
export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const night=isNight(s);
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[night?(inLad(s)?'#101a33':'#0e1118'):'#f1e6d6']}/>
    <hemisphereLight args={['#fff6ea',night?'#3a3f52':'#b89c7c',night?0.4:1.15]}/>
    <ambientLight intensity={night?0.05:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.4} color={'#ffffff'}/>}
    {inRoom(s)&&<Classroom s={s}/>}
    {inLab(s)&&<Lab s={s}/>}
    {inMed(s)&&<Med s={s}/>}
    {inInv(s)&&<Invent s={s}/>}
    {inLad(s)&&<Ladder s={s}/>}
    {inFac(s)&&<Robots s={s}/>}
  </>;};
