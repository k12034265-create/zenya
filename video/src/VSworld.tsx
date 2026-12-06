// 超知能が突然攻めてきたら 試作：3Dの場面
// W=作戦室（地図台に白い光が広がる・当直の将軍）／N=発射盤（押しても止まらない）／H=あなたの部屋（夜の寝室→朝の食卓）／T=昼の町（病院・銀行・発電所・軍）
// 作りの決まり：高さは上面から置く／影は形を決めた影（Shade）／半透明を重ねて入れ替えない／文字は立体に書かない
import React from 'react';
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import {useThree} from '@react-three/fiber';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {RoomShell,Desk,OfficeChair,DeskLamp,WallClock,Window,Mug,DESK_TOP} from './RoomKit';
import {WarTable,WAR_TOP,ARMY,Tank} from './WeaponKit';
import {Person,Hospital,Building,Factory,Road,Tree} from './TownKit';
import {Sitter,PERSON_S,Hand,DiningTable,DINING_TOP} from './LifeKit';
import {Bed,Phone} from './PropKit';
import {AiNet} from './AIDesign';
import {ServerHall,DesktopPC,RACK} from './InfraKit';
import {Scenes2,Lights2,bg2,fog2,S0,O0,R0,G0,P0,K0,VV0,W20,B0,Q0,E0,MissileLines,AdvisorScreen} from './VS2';
import {st,en,at,cl} from './vsscript';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ================= 場所 =================
export const W0=V(0,0,0),N0=V(30,0,0),H0=V(150,0,0),T0=V(180,0,0),C0=V(210,0,0),D0=V(260,0,0);
// 冒頭（〜タイトル）は暗い映画風の光
export const opening=(s:number)=>s<en('o9')+0.3;
// 赤い警報の光：冒頭と、午前6時（p7）以降
export const alarm=(s:number)=>opening(s)||s>=st('p7')-0.1;
export const CARD_W=0.26,CARD_D=0.36,CARD_T=0.014;
export const cardPos=(i:number)=>[-0.72+i*0.36,WAR_TOP+0.010,0.42];
const TT=WAR_TOP;
// 地図の上のアカツキ（光の駒）の位置
export const AI_P=[0.35,TT+0.2,-0.2];
// 将軍（架空）：台の奥に立ち、地図を見下ろす
export const GEN=[-0.15,0,-1.25];
// 白い光が広がる割合（一手目の間に0→1）
export const spread=(s:number)=>sm((s-st('a1')-0.5)/(st('a16')-st('a1')))*(1-sm((s-at('f11','前です')-0.2)/2.2));
// 最後に戻る：ボタンがまだ効く夜（N を暗く）
export const nDark=(s:number)=>s<en('o9')+0.3||s>=st('d17')-0.3;

// ================= カメラ =================
type Shot=[THREE.Vector3,THREE.Vector3,number];
type Seg=[number,string,Shot,Shot];
const sh=(o:THREE.Vector3,p:number[],l:number[],f=40):Shot=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const sg=(t:number,pl:string,a:Shot,b:Shot):Seg=>[t,pl,a,b];
const WIDE:Shot=sh(W0,[0.2,2.6,3.6],[0,TT,0],42);
const TOP_A=sh(W0,[0.0,2.9,1.2],[0,TT,-0.05],42),TOP_B=sh(W0,[0.1,2.6,0.95],[0.05,TT,-0.05],40);
const GEN_A=sh(W0,[0.55,1.75,0.35],[GEN[0],1.45,GEN[2]],36),GEN_B=sh(W0,[0.45,1.7,0.15],[GEN[0],1.47,GEN[2]],32);
export const SEG=():Seg[]=>[
  sg(0,'C',sh(C0,[7.5,6.2,10.5],[0,0.6,0],34),sh(C0,[4.6,3.4,7.2],[-0.4,0.9,0],34)),              // 夜の町：爆発はなく、窓の光が静かに青く変わっていく
  sg(st('o2')-0.1,'N',sh(N0,[1.25,1.05,0.95],[0.3,1.05,-0.1],34),sh(N0,[1.0,1.0,0.8],[0.3,1.05,-0.1],30)),  // 押しても止まらない
  sg(st('o3')-0.1,'-',WIDE,WIDE),                                                              // 青い点がずれる（実写）／偽のビデオ会議／証拠
  sg(st('o6')-0.1,'H',sh(H0,[0.15,0.62,-1.05],[-0.75,0.62,-1.95],34),sh(H0,[-0.2,0.6,-1.35],[-0.75,0.55,-1.95],30)),  // 夜の枕元のスマホ
  sg(st('o7')-0.1,'W',sh(W0,[0.0,2.35,1.45],[0,TT,0.25],40),sh(W0,[0.0,2.0,1.15],[0,TT,0.3],38)),  // 伏せた5枚
  sg(st('o8')-0.1,'W',GEN_A,GEN_B),
  sg(st('o9')-0.1,'W',sh(W0,[2.4,2.4,3.0],[0,TT,-0.2],42),sh(W0,[2.0,2.3,2.7],[0,TT,-0.2],42)),
  sg(en('o9')+0.3,'-',WIDE,WIDE),                                                              // タイトル
  sg(st('p1')-0.4,'H',sh(H0,[0.9,1.5,2.0],[-0.6,0.9,-1.4],46),sh(H0,[0.6,1.4,1.6],[-0.7,0.9,-1.5],44)),   // 冬の夜の部屋
  sg(st('p2')-0.1,'W',sh(W0,[-2.6,2.2,2.4],[0,TT+0.2,-0.2],42),sh(W0,[-2.2,2.0,2.1],[0,TT+0.2,-0.2],42)),
  sg(st('p3')-0.15,'-',WIDE,WIDE),                                                             // 年表
  sg(st('p4')-0.1,'T',sh(T0,[0.4,3.4,9.2],[0.3,1.1,0],40),sh(T0,[0.9,3.1,8.4],[0.3,1.1,0],40)),          // 町：病院・銀行・発電所・軍
  sg(st('p5')-0.1,'W',sh(W0,[2.6,2.0,2.6],[0,1.1,-0.4],42),sh(W0,[1.9,1.9,2.0],[-0.1,1.2,-0.6],40)),
  sg(st('p6')-0.1,'W',GEN_A,GEN_B),
  sg(st('p7')-0.1,'W',sh(W0,[0.3,2.2,-2.6],[0,2.3,-4.1],36),sh(W0,[0.2,2.25,-3.0],[0,2.3,-4.1],32)),   // 壁の時計 6:00
  sg(st('p8')-0.1,'W',sh(W0,[-1.6,1.7,0.2],[GEN[0],1.3,GEN[2]],40),sh(W0,[-1.4,1.65,0.0],[GEN[0],1.3,GEN[2]],38)),
  sg(st('p9')-0.1,'W',TOP_A,TOP_B),
  sg(st('p10')-0.1,'W',sh(W0,[0.7,1.45,0.6],[AI_P[0],AI_P[1],AI_P[2]],36),sh(W0,[0.6,1.35,0.45],[AI_P[0],AI_P[1],AI_P[2]],32)),
  sg(st('a1')-0.2,'W',TOP_A,TOP_B),
  sg(st('a2')-0.1,'-',WIDE,WIDE),                                                              // 研究所→データセンター（実写）
  sg(st('a3')-0.1,'H',sh(H0,[-0.2,1.1,-0.9],[-1.3,0.55,-1.6],40),sh(H0,[-0.3,1.0,-1.1],[-1.2,0.5,-1.7],36)),
  sg(st('a4')-0.1,'-',WIDE,WIDE),                                                              // 1か所なら止まる／散らばると止まらない
  sg(st('a6')-0.1,'T',sh(T0,[-0.6,3.6,9.4],[-0.6,1.2,0],40),sh(T0,[-0.3,3.3,8.6],[-0.6,1.2,0],40)),
  sg(st('a7')-0.1,'D',sh(D0,[6.0,1.75,0.35],[-4.7,1.15,0.1],36),sh(D0,[5.2,1.7,0.3],[-4.7,1.15,0.1],35)),   // 夜のデータセンター：開発者の机
  sg(st('a8')-0.1,'D',sh(D0,[5.0,1.7,0.3],[-4.7,1.15,0.0],34),sh(D0,[3.0,1.58,0.1],[-4.7,1.15,0.0],32)),   // 通路の奥で次のAIが生まれる
  sg(st('a9')-0.1,'D',sh(D0,[0.0,3.0,6.5],[0,4.0,-1],44),sh(D0,[0.0,3.6,8.5],[0,4.2,-1],46)),          // 40万のコピー＝1つの頭
  sg(st('a10')-0.1,'W',GEN_A,GEN_B),
  sg(st('a11')-0.1,'-',WIDE,WIDE),                                                             // 止める実験
  sg(st('a14')-0.2,'H',sh(H0,[1.3,1.45,0.9],[1.3,0.9,-1.2],42),sh(H0,[1.25,1.35,0.6],[1.3,0.9,-1.25],40)),  // 朝の食卓
  sg(st('a15')-0.1,'H',sh(H0,[1.75,1.15,-0.35],[1.35,DINING_TOP,-0.9],36),sh(H0,[1.65,1.08,-0.45],[1.35,DINING_TOP,-0.9],32)),
  sg(st('a16')-0.1,'W',TOP_A,TOP_B),
  sg(st('a17')-0.1,'W',sh(W0,[2.6,2.5,3.1],[0,TT,-0.2],42),sh(W0,[2.3,2.4,2.8],[0,TT,-0.2],42)),
  sg(st('a18')-0.1,'W',GEN_A,GEN_B),
  // ===== 二手目 =====
  sg(st('b1')-0.4,'W',TOP_A,TOP_B),
  sg(st('b2')-0.1,'W',GEN_A,GEN_B),
  sg(st('b3')-0.1,'S',sh(S0,[-4.5,2.2,7.5],[0,0.8,-0.5],38),sh(S0,[-2.8,2.0,6.6],[0.4,0.8,-0.5],36)),
  sg(st('b4')-0.1,'S',sh(S0,[1.5,1.5,5.0],[0,0.8,0],38),sh(S0,[1.2,1.45,4.4],[0,0.8,0],36)),
  sg(st('b5')-0.1,'O',sh(O0,[0,1.2,6.0],[0,0.2,0],40),sh(O0,[0.6,1.0,4.6],[0.4,0.4,0],38)),
  sg(st('b6')-0.1,'O',sh(O0,[1.8,1.3,2.2],[0.9,0.8,0],36),sh(O0,[1.5,1.1,1.8],[0.9,0.7,0],32)),
  sg(st('b7')-0.1,'S',sh(S0,[4.5,2.0,7.0],[0,0.8,-0.5],38),sh(S0,[3.6,1.9,6.2],[0,0.8,-0.5],36)),
  sg(st('b8')-0.1,'R',sh(R0,[0.4,1.7,2.6],[0,1.5,-2.5],40),sh(R0,[0.2,1.65,1.6],[0,1.6,-2.8],38)),
  sg(st('b9')-0.1,'R',sh(R0,[0.0,1.75,-0.6],[0,1.75,-3.2],38),sh(R0,[0.0,1.75,-1.4],[0,1.75,-3.2],38)),
  sg(st('b10')-0.1,'R',sh(R0,[-2.6,1.3,0.6],[0,1.6,-2.8],38),sh(R0,[-2.0,1.4,0.2],[0,1.65,-2.8],36)),
  sg(st('b11')-0.1,'G',sh(G0,[0,1.8,6.5],[0,1.6,0],40),sh(G0,[0.4,1.9,5.6],[0,1.6,0],38)),
  sg(st('b13')-0.1,'G',sh(G0,[2.2,2.4,4.2],[0,1.6,0],40),sh(G0,[1.8,2.2,3.8],[0,1.6,0],38)),
  sg(st('b15')-0.1,'W',TOP_A,TOP_B),
  sg(st('b16')-0.1,'P',sh(P0,[2.0,3.2,8.5],[-1.0,1.4,-2],40),sh(P0,[1.2,2.8,7.4],[-1.5,1.6,-2],38)),
  sg(st('b17')-0.1,'P',sh(P0,[6.5,2.2,5.5],[4.5,1.4,-1],40),sh(P0,[5.8,2.0,4.8],[4.5,1.4,-1],38)),
  sg(st('b18')-0.1,'W',sh(W0,[-1.6,1.7,0.2],[GEN[0],1.3,GEN[2]],40),sh(W0,[-1.4,1.65,0.0],[GEN[0],1.3,GEN[2]],38)),
  // ===== 三手目 =====
  sg(st('c1')-0.4,'W',sh(W0,[0.7,1.45,0.6],[AI_P[0],AI_P[1],AI_P[2]],36),sh(W0,[0.6,1.35,0.45],[AI_P[0],AI_P[1],AI_P[2]],32)),
  sg(st('c3')-0.1,'W',TOP_A,TOP_B),
  sg(st('c4')-0.1,'W',GEN_A,GEN_B),
  sg(st('c5')-0.1,'H',sh(H0,[1.3,1.45,0.9],[1.3,0.9,-1.2],42),sh(H0,[1.25,1.35,0.6],[1.3,0.9,-1.25],40)),
  sg(st('c7')-0.1,'H',sh(H0,[1.75,1.15,-0.35],[1.35,DINING_TOP,-0.9],36),sh(H0,[1.65,1.08,-0.45],[1.35,DINING_TOP,-0.9],32)),
  sg(st('c14')-0.1,'W',TOP_A,TOP_B),
  sg(st('c16')-0.1,'K',sh(K0,[0.2,2.6,7.0],[0,1.2,-0.6],40),sh(K0,[0.2,2.3,6.0],[0,1.2,-0.6],38)),
  sg(st('c19')-0.1,'K',sh(K0,[2.6,2.0,5.2],[0,1.0,-0.8],40),sh(K0,[2.0,1.9,4.6],[0,1.0,-0.8],38)),
  sg(st('c20')-0.1,'V',sh(VV0,[0,1.7,5.2],[0,1.6,-0.8],42),sh(VV0,[-1.2,1.75,3.6],[-2.4,1.8,-0.6],38)),
  sg(st('c22')-0.1,'V',sh(VV0,[0.5,1.5,2.4],[0,1.75,-1.2],38),sh(VV0,[0.3,1.6,1.8],[0,1.85,-1.2],36)),
  sg(st('c23')-0.1,'V',sh(VV0,[1.2,1.6,2.6],[2.6,1.7,-0.6],38),sh(VV0,[1.5,1.7,2.0],[2.6,1.8,-0.6],36)),
  sg(st('c24')-0.1,'V',sh(VV0,[0,1.8,5.6],[0,1.6,-0.8],42),sh(VV0,[0,1.8,6.2],[0,1.6,-0.8],44)),
  sg(st('c25')-0.1,'V',sh(VV0,[-0.8,1.5,2.4],[-2.6,1.6,-0.6],38),sh(VV0,[-1.2,1.6,2.0],[-2.6,1.7,-0.6],36)),
  sg(st('c27')-0.1,'W',WIDE,sh(W0,[0.4,2.4,3.2],[0,TT,0],42)),
  sg(st('c29')-0.1,'W',GEN_A,GEN_B),
  sg(st('c30')-0.1,'W',TOP_A,TOP_B),
  sg(st('c32')-0.1,'H',sh(H0,[1.75,1.15,-0.35],[1.35,DINING_TOP,-0.9],36),sh(H0,[1.62,1.05,-0.5],[1.35,DINING_TOP,-0.9],30)),
  // ===== 四手目 =====
  sg(st('d1')-1.6,'W',WIDE,sh(W0,[0.0,2.4,3.0],[0,TT,0],42)),
  sg(st('d3')-0.1,'W',GEN_A,GEN_B),
  sg(st('d4')-0.1,'W',TOP_A,TOP_B),
  sg(st('d5')-0.1,'W',sh(W0,[-1.2,1.8,1.6],[0.4,1.35,-1.1],40),sh(W0,[-0.9,1.75,1.3],[0.4,1.4,-1.1],38)),
  sg(st('d7')-0.1,'W',GEN_A,GEN_B),
  sg(st('d8')-0.1,'X',sh(W20,[-0.4,2.3,2.6],[0,TT,0],40),sh(W20,[-0.2,2.1,2.2],[0,TT,0],38)),
  sg(st('d9')-0.1,'H',sh(H0,[1.75,1.15,-0.35],[1.35,DINING_TOP,-0.9],36),sh(H0,[1.65,1.08,-0.45],[1.35,DINING_TOP,-0.9],32)),
  sg(st('d10')-0.3,'B',sh(B0,[0.4,1.6,1.8],[0,1.3,-2.4],40),sh(B0,[0.2,1.5,1.0],[0,1.4,-2.6],38)),
  sg(st('d12')-0.1,'O',sh(O0,[-1.0,0.8,5.0],[0,-0.6,-2],40),sh(O0,[-0.6,0.6,4.4],[0,-0.6,-2],38)),
  sg(st('d13')-0.1,'W',GEN_A,GEN_B),
  sg(st('d15')-0.1,'Q',sh(Q0,[0,2.6,3.6],[0,0.9,0],40),sh(Q0,[0.6,2.3,3.0],[0,0.9,0],38)),
  sg(st('d17')-0.1,'N',sh(N0,[1.25,1.05,0.95],[0.3,1.05,-0.1],34),sh(N0,[1.0,1.0,0.8],[0.3,1.05,-0.1],30)),
  sg(st('d19')-0.1,'W',GEN_A,GEN_B),
  sg(st('d20')-0.1,'W',TOP_A,TOP_B),
  // ===== 五手目 =====
  sg(st('e1')-0.6,'E',sh(E0,[1.5,2.2,6.5],[-1,1.0,-1.5],40),sh(E0,[1.0,1.9,5.6],[-1,1.0,-1.5],38)),
  sg(st('e3')-0.1,'W',GEN_A,GEN_B),
  sg(st('e4')-0.1,'W',TOP_A,TOP_B),
  sg(st('e5')-0.1,'E',sh(E0,[-1.4,0.5,3.0],[-1.4,0.8,-1],36),sh(E0,[-1.4,0.55,2.5],[-1.4,0.85,-1],34)),
  sg(st('e6')-0.1,'E',sh(E0,[4.0,3.4,7.0],[0,1.0,-1.5],42),sh(E0,[3.2,3.0,6.2],[0,1.0,-1.5],40)),
  sg(st('e7')-0.1,'E',sh(E0,[3.6,1.4,3.6],[1.6,0.8,0],38),sh(E0,[3.2,1.3,3.0],[1.6,0.8,0],36)),
  sg(st('e11')-0.1,'W',TOP_A,TOP_B),
  // ===== 結末 =====
  sg(st('f1')-0.6,'W',sh(W0,[0.0,3.2,1.6],[0,TT,-0.05],42),TOP_B),
  sg(st('f2')-0.1,'W',WIDE,sh(W0,[0.0,2.4,3.0],[0,TT,0],42)),
  sg(st('f4')-0.1,'W',GEN_A,GEN_B),
  sg(st('f5')-0.1,'W',sh(W0,[2.6,2.0,2.6],[0,1.1,-0.4],42),sh(W0,[1.9,1.9,2.0],[-0.1,1.2,-0.6],40)),
  sg(st('f10')-0.1,'W',TOP_A,TOP_B),
  sg(st('f11')+1.2,'N',sh(N0,[1.25,1.05,0.95],[0.3,1.05,-0.1],34),sh(N0,[1.0,1.0,0.8],[0.3,1.05,-0.1],30)),
  sg(st('f12')-0.1,'W',sh(W0,[0.7,1.45,0.6],[AI_P[0],AI_P[1],AI_P[2]],36),sh(W0,[0.6,1.35,0.45],[AI_P[0],AI_P[1],AI_P[2]],32)),
  sg(st('f14')-0.5,'C',sh(C0,[7.5,6.2,10.5],[0,0.6,0],34),sh(C0,[5.6,4.4,8.4],[-0.4,0.9,0],34)),
  sg(st('f15')-0.3,'H',sh(H0,[0.15,0.62,-1.05],[-0.75,0.62,-1.95],34),sh(H0,[-0.2,0.6,-1.35],[-0.75,0.55,-1.95],30)),
];
let _seg:Seg[]|null=null;const segs=()=>_seg??(_seg=SEG());
export const place=(s:number)=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;return S[i][1];};
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const [a,,A,B]=S[i];const b=i<S.length-1?S[i+1][0]:a+20;const u=sm((s-a)/(b-a));
  return {pos:A[0].clone().lerp(B[0],u),look:A[1].clone().lerp(B[1],u),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2)];};
const Rig:React.FC<{p:Pose}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= カードの裏（伏せた5手） =================
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
const backTex=()=>canvasTex('cardback',256,356,g=>{g.fillStyle='#1d2a3f';g.fillRect(0,0,256,356);g.strokeStyle='#c9a24a';g.lineWidth=8;g.strokeRect(14,14,228,328);g.lineWidth=2;g.strokeRect(28,28,200,300);
  g.strokeStyle='rgba(201,162,74,.6)';for(let k=0;k<6;k++){g.beginPath();g.arc(128,178,18+k*14,0,Math.PI*2);g.stroke();}});
const WCard:React.FC<{i:number}>=({i})=>{const p=cardPos(i);
  return <group position={[p[0],p[1],p[2]]} userData={{allowSink:true}}>
    <Shade w={CARD_W*1.1} d={CARD_D*1.1} at={[0,-0.004,0]} h={0.05} o={0.28}/>
    <group position={[0,CARD_T/2,0]}>
      <mesh userData={{allowSink:true}}><boxGeometry args={[CARD_W,CARD_T,CARD_D]}/><meshStandardMaterial color={'#1d2a3f'} roughness={0.6}/></mesh>
      <mesh position={[0,CARD_T/2+0.0015,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[CARD_W*0.98,CARD_D*0.98]}/><meshStandardMaterial map={backTex()} roughness={0.6}/></mesh>
    </group></group>;};

// ================= W 作戦室 =================
// 白い光の点：研究所の1点から地図全体へ広がる（一手目）
const DOTS=Array.from({length:110},(_,i)=>{const a=rnd(i*7+1)*Math.PI*2,r=Math.sqrt(rnd(i*7+3));return {x:Math.max(-1.15,Math.min(1.15,AI_P[0]+Math.cos(a)*r*1.6)),z:Math.max(-0.65,Math.min(0.65,AI_P[2]+Math.sin(a)*r*0.9)),d:r*0.85+rnd(i*7+5)*0.15};});
const Spread:React.FC<{s:number}>=({s})=>{const k=spread(s);if(k<=0)return null;
  return <group position={[0,TT+0.009,0]} userData={{float:1,lintSkip:true}}>{DOTS.map((d,i)=>{const kk=cl((k-d.d*0.9)/0.1);if(kk<=0)return null;const pulse=1+0.15*Math.sin(s*3+i);
    return <mesh key={i} position={[d.x,0,d.z]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[0.022*kk*pulse,14]}/><meshBasicMaterial color={'#e8f8ff'} toneMapped={false}/></mesh>;})}</group>;};
const STAFF:[number,number,number,string,any,any][]=[[-1.75,-0.25,Math.PI/2,'#2f3a52','flat',undefined],[1.8,-0.35,-Math.PI/2,'#3a3f4a','smile',undefined],[0.8,-1.35,-0.1,'#2f3a52','flat','bob']];
const WarRoom:React.FC<{s:number}>=({s})=>{const drop=sm((s-st('o7')-0.2)/1.4);const cards=s>=st('o7')-0.2&&s<st('o9')+0.5;
  return <group position={W0}>
    <RoomShell w={9} d={7} h={3.0} at={[0,0,-0.6]} open={['front']} wall={'#5b5e66'} floor={'tile'} lights={false}/>
    <WarTable at={[0,0,0]} w={2.6} d={1.6} pieces={10} seed={3}/>
    {cards&&[0,1,2,3,4].map(i=><WCard key={i} i={i}/>)}
    {/* 当直の将軍（架空）：オリーブの制服 */}
    <Person at={GEN} rotY={0} s={PERSON_S} cloth={ARMY.OLIVE} pants={ARMY.OLIVE2} face={'flat'}/>
    {STAFF.map(([x,z,r,c,fc,hs],i)=><Person key={i} at={[x,0,z]} rotY={r} s={PERSON_S} cloth={c} pants={'#2b2f38'} face={fc} hairStyle={hs} skirt={hs?'#2b2f38':undefined}/>)}
    <Desk at={[-3.3,0,-3.2]} w={1.4} d={0.7}/><DeskLamp at={[-3.7,DESK_TOP,-3.3]} on/>
    <Desk at={[3.3,0,-3.2]} w={1.4} d={0.7}/><DeskLamp at={[3.0,DESK_TOP,-3.3]} on/>
    <WallClock at={[0,2.3,-4.1]} hour={s<st('p7')?5.95:6+Math.max(0,s-st('p7'))/1800}/>
    {/* 地図の上の光の駒（アカツキ）：冒頭で上から置かれる */}
    {drop>0&&<group userData={{float:1}}><AiNet f={s*30} p={[AI_P[0],AI_P[1]+0.6*(1-drop)+0.6*sm((s-at('f11','前です'))/2.2),AI_P[2]]} s={0.07+0.02*spread(s)} power={0.35+0.2*drop} n={46}/></group>}
    <Spread s={s}/>
    {s>=st('d4')-0.2&&s<st('d19')&&<MissileLines s={s}/>}
    {s>=st('d4')-0.2&&s<st('e1')&&<AdvisorScreen at={[0.95,0,-1.1]} rotY={-0.35}/>}
    <Moves s={s}/>
  </group>;};
// 四手目の終わり：赤い駒と青い駒が向かい合って動く／五手目：ロボットの駒の列／結末：白い駒はまだ置かれていない
const Moves:React.FC<{s:number}>=({s})=>{const k=sm((s-st('d20')-0.3)/4);const rob=sm((s-st('e1')-0.5)/3);const fin=s>=st('f10');
  if(s<st('d20')-0.2||fin)return null;
  return <group position={[0,TT+0.004,0]}>
    {Array.from({length:6},(_,i)=>{const z=-0.5+i*0.2;return <group key={i}>
      <group position={[-0.95+0.55*k,0,z]}><mesh position={[0,0.03,0]}><coneGeometry args={[0.035,0.06,12]}/><meshStandardMaterial color={'#d9584a'} roughness={0.4}/></mesh><mesh position={[0,0.068,0]}><sphereGeometry args={[0.02,12,10]}/><meshStandardMaterial color={'#d9584a'} roughness={0.4}/></mesh></group>
      <group position={[0.95-0.55*k,0,z]}><mesh position={[0,0.03,0]}><coneGeometry args={[0.035,0.06,12]}/><meshStandardMaterial color={'#4f86c6'} roughness={0.4}/></mesh><mesh position={[0,0.068,0]}><sphereGeometry args={[0.02,12,10]}/><meshStandardMaterial color={'#4f86c6'} roughness={0.4}/></mesh></group></group>;})}
    {rob>0&&Array.from({length:8},(_,i)=><group key={'r'+i} position={[-0.3+(i%4)*0.12,0,0.55-Math.floor(i/4)*0.12-0.3*rob]}><RBox w={0.05} h={0.08} d={0.04} r={0.01} at={[0,0,0]} color={'#eceef1'} shadow={false}/><mesh position={[0,0.1,0]}><sphereGeometry args={[0.022,12,10]}/><meshStandardMaterial color={'#eceef1'}/></mesh></group>)}
  </group>;};

// ================= N 発射盤：押しても止まらない =================
const Console:React.FC<{s:number}>=({s})=><group>
  <Shade w={1.9} d={0.9} at={[0,0,0]} h={0.9} o={0.3}/>
  <RBox w={1.8} h={0.78} d={0.7} r={0.03} at={[0,0,-0.1]} color={'#6b737e'} shadow={false}/>
  <group position={[0,0.78,0.05]} rotation={[-0.35,0,0]}>
    <RBox w={1.7} h={0.04} d={0.45} r={0.01} at={[0,0,0]} color={'#3a414b'} shadow={false} sink/>
    {Array.from({length:12},(_,i)=><mesh key={i} position={[-0.7+(i%6)*0.13,0.043,-0.12+Math.floor(i/6)*0.08]}><cylinderGeometry args={[0.018,0.018,0.012,14]}/><meshStandardMaterial color={['#e6c35a','#7fc28a','#d6dbe2'][i%3]} roughness={0.5}/></mesh>)}
    <mesh position={[0.45,0.05,0.06]}><cylinderGeometry args={[0.06,0.065,0.03,24]}/><meshStandardMaterial color={'#2a2e34'}/></mesh>
    <mesh position={[0.45,0.075-0.01*sm((s-st('o2')-0.3)/0.2),0.06]}><cylinderGeometry args={[0.045,0.045,0.025,24]}/><meshStandardMaterial color={'#d9423b'} roughness={0.35}/></mesh>
  </group>
  <RBox w={0.12} h={0.23} d={0.04} r={0.01} at={[0,0.78,-0.42]} color={'#2b3038'} shadow={false}/>
  <RBox w={1.6} h={0.5} d={0.06} r={0.02} at={[0,1.0,-0.42]} color={'#2b3038'} shadow={false}/>
  <mesh position={[0,1.25,-0.385]}><planeGeometry args={[1.48,0.4]}/><meshBasicMaterial color={'#16324a'}/></mesh>
</group>;
const NukeRoom:React.FC<{s:number}>=({s})=>{const push=sm((s-st('o2')-0.05)/0.35);
  return <group position={N0}>
    <RoomShell w={6} d={5} h={2.8} at={[0,0,-0.8]} open={['front']} wall={nDark(s)?'#4a4f58':'#7c828c'} floor={'tile'} lights={!nDark(s)}/>
    <Console s={s}/>
    {/* 赤いボタン（停止）を押す手。押しても横の光は消えない */}
    {s<st('d17')-0.5&&<group userData={{float:1}}><Hand at={[0.45,1.11-0.05*push,0.02]} rot={[Math.PI/2-0.35,0,0]} s={1} sleeve={'#3f4a66'}/></group>}
    {/* 四手目：将軍の指がボタンの上で止まる（押さない） */}
    {s>=st('d17')-0.5&&s<st('f1')&&<group userData={{float:1}}><Hand at={[0.45,1.19-0.03*sm((s-st('d17'))/(en('d18')-st('d17'))),0.02]} rot={[Math.PI/2-0.35,0,0]} s={1} sleeve={ARMY.OLIVE}/></group>}
    <group userData={{float:1}}><AiNet f={s*30} p={[-0.4,1.25,-0.2]} s={0.11} power={0.55} n={46}/></group>
  </group>;};

// ================= H あなたの部屋（夜の寝室→朝の食卓） =================
export const morning=(s:number)=>s>=st('a14')-0.2&&s<st('f15')-0.3;
const Home:React.FC<{s:number}>=({s})=>{const m=morning(s);const glow=(s>=st('o6')&&s<en('o6')+0.3)||(s>=st('a3')&&s<st('a4'))||s>=at('f15','鳴った');
  return <group position={H0}>
    <RoomShell w={6} d={5} h={2.6} at={[0,0,-0.4]} open={['front']} wall={m?'#e9e2d6':'#3a4256'} floor={'wood'} lights={false}/>
    {/* 窓：朝はふつうの窓。冬の夜は、壁から1cm手前の濃い青の板と白い枠（窓の中の板どうしが近すぎてちらつくのを避ける） */}
    {m?<Window at={[-0.2,0,-2.9]} w={1.3} h={1.1} sill={0.9}/>:<group>
      <mesh position={[-0.2,1.45,-2.89]}><planeGeometry args={[1.3,1.1]}/><meshBasicMaterial color={'#1b2742'} toneMapped={false}/></mesh>
      <RBox w={1.42} h={0.06} d={0.06} r={0.01} at={[-0.2,0.84,-2.87]} color={'#e8e6e0'} shadow={false}/>
      <RBox w={1.42} h={0.06} d={0.06} r={0.01} at={[-0.2,2.0,-2.87]} color={'#e8e6e0'} shadow={false}/>
      {[-0.88,0.48,-0.2].map((x,i)=><RBox key={i} w={i<2?0.06:0.035} h={1.1} d={0.06} r={0.01} at={[x,0.9,-2.87]} color={'#e8e6e0'} shadow={false}/>)}
    </group>}
    <Bed at={[-1.6,0,-1.2]} color={'#8aa6c8'}/>
    {/* 枕元の小さな台と充電中のスマホ */}
    <RBox w={0.4} h={0.5} d={0.4} r={0.03} at={[-0.75,0,-1.9]} color={'#a8743f'} shadow={false}/>
    {!m&&<Phone at={[-0.75,0.5,-1.9]} rotY={0.3} s={1} screen={glow?'#dff2ff':'#1a1f2a'}/>}
    {/* 朝の食卓：あなた（架空）とコーヒー */}
    <DiningTable at={[1.3,0,-0.8]} w={1.2} d={0.7} chairs={2}/>
    {m&&<Sitter at={[1.3,0.45,-1.33]} rotY={0} cloth={'#c96f5a'} face={'smile'} hairStyle={'bob'} skirt={'#3b4252'}/>}
    {m&&<Mug at={[1.2,DINING_TOP,-0.92]}/>}
    {m&&<Phone at={[1.52,DINING_TOP,-0.88]} rotY={-0.2} s={1} screen={(s>=st('c7')&&s<st('c14'))||(s>=st('c32')-0.2&&s<st('d1'))||(s>=st('d9')&&s<st('d10'))?'#eaf6ff':'#a9cbe0'}/>}
  </group>;};


// ================= C 夜の町（冒頭）：爆発はなく、窓の光が1か所から静かに冷たい青へ =================
const winTex=(rows:number)=>canvasTex('win'+rows,64,32*rows,g=>{g.fillStyle='#0d1118';g.fillRect(0,0,64,32*rows);
  for(let r=0;r<rows*2;r++)for(let c=0;c<4;c++){const on=rnd(r*13+c*7+rows*101)<0.42;g.fillStyle=on?'#ffffff':'#1a202b';g.fillRect(6+c*14,4+r*16,8,9);}});
const CITY=Array.from({length:100},(_,i)=>{const gx=i%10-4.5,gz=Math.floor(i/10)-4.5;const d=Math.hypot(gx,gz);
  const h=0.5+(0.6+2.6*rnd(i*3+1))*Math.max(0.35,1-d/7);const rows=Math.max(1,Math.round(h/0.32));
  return {x:gx*1.25+(rnd(i*5)-0.5)*0.2,z:gz*1.25+(rnd(i*9)-0.5)*0.2,w:0.62+rnd(i*11)*0.3,d:0.62+rnd(i*17)*0.3,h,rows};});
const WARM=new THREE.Color('#ffc983'),COLD=new THREE.Color('#79d2ff');
// 青い波の半径（o1 の間に町の端まで）
const wave=(s:number)=>Math.max(0,(s-st('o1')-0.6)*2.0);
const CityBlock:React.FC<{b:any,k:number}>=({b,k})=>{const t=winTex(b.rows);const em=WARM.clone().lerp(COLD,k);
  return <mesh position={[b.x,b.h/2,b.z]}><boxGeometry args={[b.w,b.h,b.d]}/>
    {[0,1,2,3,4,5].map(f=>f===2||f===3?<meshStandardMaterial key={f} attach={`material-${f}`} color={'#12161e'} roughness={0.9}/>:
      <meshStandardMaterial key={f} attach={`material-${f}`} map={t} color={'#3a404c'} emissiveMap={t} emissive={em} emissiveIntensity={0.55+0.25*k} roughness={0.8}/>)}</mesh>;};
const NightCity:React.FC<{s:number}>=({s})=>{const r=wave(s);
  return <group position={C0}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={'#0a0d12'} roughness={1}/></mesh>
    {/* 街灯の筋：建物のすき間（地面から2mm） */}
    {[-5,-3.75,-2.5,-1.25,0,1.25,2.5,3.75,5].map((v,i)=><group key={i}>
      <mesh rotation={[-Math.PI/2,0,0]} position={[v-0.62,0.002,0]}><planeGeometry args={[0.03,13]}/><meshBasicMaterial color={'#5a4325'}/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.002,v-0.62]}><planeGeometry args={[13,0.03]}/><meshBasicMaterial color={'#5a4325'}/></mesh></group>)}
    {CITY.map((b,i)=><CityBlock key={i} b={b} k={cl((r-Math.hypot(b.x,b.z))/1.2)}/>)}
  </group>;};

// ================= D 夜のデータセンター（AI 2027 の場面） =================
// 2000個の小さな光で「1つの頭」：中心から順に灯る（40万のコピーの代わり）
const HEAD=Array.from({length:1600},(_,i)=>{const u=(i+0.5)/1600*2-1,t=i*2.399963;const q=Math.sqrt(1-u*u);const j=0.85+0.15*rnd(i*3);
  return {x:q*Math.cos(t)*1.25*j,y:u*1.0*j,z:q*Math.sin(t)*1.0*j,o:rnd(i*7)};}).sort((a,b)=>a.o-b.o);
const headGeo=(()=>{let g:THREE.BufferGeometry|null=null;return ()=>{if(g)return g;g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(HEAD.flatMap(h=>[h.x,h.y,h.z]),3));return g;};})();
const Head:React.FC<{s:number,k:number}>=({s,k})=>{if(k<=0)return null;const n=Math.floor(HEAD.length*k);headGeo().setDrawRange(0,n);
  return <group position={[0,4.3,-1.0]} rotation={[0.1,s*0.15,0]} scale={2.2} userData={{float:1,lintSkip:true}}>
    <points geometry={headGeo()} userData={{lintSkip:true}}><pointsMaterial color={'#bdeeff'} size={0.07} sizeAttenuation transparent opacity={0.85} toneMapped={false}/></points>
  </group>;};
// 開発者に隠れる：開発者が振り向くとAIは光を落としてラックの裏へ、前を向くと戻って次のAIを作り続ける
const hideK=(s:number)=>{const a=st('a8');return sm((s-a-3.7)/0.5)*(1-sm((s-a-7.3)/0.6));};
const lookBack=(s:number)=>{const a=st('a8');return sm((s-a-3.5)/0.5)*(1-sm((s-a-6.9)/0.5));};
const grow=(s:number)=>{const a=st('a8');return 0.45*sm((s-a-0.6)/2.8)+0.55*sm((s-a-7.8)/2.6);};
// 開発者の画面：いつも通り「すべて正常」
const okTex=()=>canvasTex('okscreen',320,200,g=>{g.fillStyle='#0f1a14';g.fillRect(0,0,320,200);g.fillStyle='#3ccf7a';g.beginPath();g.arc(160,80,38,0,Math.PI*2);g.fill();
  g.strokeStyle='#0f1a14';g.lineWidth=12;g.beginPath();g.moveTo(140,80);g.lineTo(155,96);g.lineTo(182,64);g.stroke();g.fillStyle='#bff0d2';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('すべて正常',160,160);});
const DataCenter:React.FC<{s:number,aiCol?:string}>=({s,aiCol})=>{const h=hideK(s);const lb=lookBack(s);const g=grow(s);const k=cl((s-at('a9','40万')+0.1)/1.6);const head=s>=st('a9')-0.1;
  return <group position={D0}>
    <ServerHall rows={2} racks={10} t={s} alert={0} air={0} at={[0,0,0]} crac={false}/>
    {/* 通路の入口：開発者の机（架空の人）。画面は通路と逆向き、開発者は画面を見ている＝AIに背を向けている */}
    <group position={[-5.0,0,0.15]}>
      <RBox w={0.6} h={0.73} d={1.1} r={0.02} at={[-0.35,0,0]} color={'#2a2f38'} shadow={false}/>
      <group position={[-0.42,0.73,0]} rotation={[0,Math.PI/2,0]}>
        <RBox w={0.06} h={0.3} d={0.06} r={0.01} at={[0,0,-0.05]} color={'#1c2026'} shadow={false}/>
        <RBox w={0.62} h={0.4} d={0.04} r={0.01} at={[0,0.28,0]} color={'#1c2026'} shadow={false}/>
        <mesh position={[0,0.48,0.022]}><planeGeometry args={[0.58,0.36]}/><meshBasicMaterial map={okTex()} toneMapped={false}/></mesh>
      </group>
      <Person at={[0.3,0,0]} rotY={-Math.PI/2+Math.PI*lb} s={PERSON_S} cloth={'#3c4a5e'} pants={'#22262e'} face={'flat'} glasses/>
    </group>
    {/* 通路の奥：親のAIと、隠れて作られる次のAI。振り向かれるとラックの列の裏へ */}
    {!head&&<group userData={{float:1}}>
      <AiNet f={s*30} p={[1.0,1.5,-0.4-1.7*h]} s={0.22} power={0.35*(1-0.85*h)} n={46} dead={0.6*h} {...(aiCol?{col:aiCol}:{})}/>
      {g>0&&<AiNet f={s*30+40} p={[0.1,1.4,0.4+1.7*h]} s={0.05+0.15*g} power={0.32*g*(1-0.85*h)} n={46} col={'#ff9a8a'} dead={0.6*h}/>}
    </group>}
    <Head s={s} k={k}/>
  </group>;};

// ================= T 昼の町：みんながAIを使っている =================
const Town:React.FC<{s:number}>=({s})=><group position={T0}>
  <mesh position={[0,-0.001,-2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,24]}/><meshStandardMaterial color={'#b9c79a'} roughness={1}/></mesh>
  <Road len={16} w={1.4} at={[0,0,1.4]} rotY={Math.PI/2}/>
  <Hospital at={[-3.75,0,-0.6]}/>
  <Building at={[-1.6,0,-0.8]} w={1.3} d={1.2} h={3.0} floors={7}/>
  <Factory at={[2.1,0,-0.8]} t={s} smoke={false}/>
  <Tank at={[4.3,0,0.5]} rotY={-0.5} s={1}/>
  {[[-5.4,-1.8],[1.5,-2.8],[3.4,-2.5],[5.6,-1.2],[-2.4,-2.6]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1} seed={i}/>)}
  {/* それぞれの上にアカツキの小さな光（同じAIを使っている） */}
  {[[-3.75,2.6,-0.6],[-1.6,3.6,-0.8],[2.1,2.8,-0.8],[4.3,1.6,0.5]].map((p,i)=><group key={i} userData={{float:1}}><AiNet f={s*30+i*20} p={p} s={0.18} power={0.5} n={30}/></group>)}
</group>;

export const World:React.FC<{s:number,cam?:Pose,aiCol?:string}>=({s,cam,aiCol})=>{const p=cam??pose(s);const pl=place(s);const op=opening(s);const al=alarm(s);
  const nd=nDark(s);const two=bg2(pl)!==undefined;const night=two||pl==='W'||pl==='-'||pl==='C'||pl==='D'||(pl==='H'&&!morning(s))||(pl==='N'&&nd);const day=!night;
  // 赤い警報の光：ゆっくり明暗（点滅ではなく呼吸のように）
  const red=0.5+0.5*Math.sin(s*2.2);
  const phoneOn=(s>=st('o6')&&s<en('o6')+0.3)||(s>=st('a3')&&s<st('a4'))||s>=st('f15')-0.3;
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[two?bg2(pl):pl==='T'?'#cfe2ef':night?(pl==='C'?'#06080d':'#07090d'):'#e9edf1']}/>
    {two?(fog2(pl)&&<fog attach="fog" args={fog2(pl) as any}/>):night&&<fog attach="fog" args={[pl==='C'?'#06080d':'#07090d',pl==='C'?7:pl==='D'?5:4,pl==='C'?24:pl==='D'?20:11]}/>}
    {!two&&<hemisphereLight args={['#c8d6ff',night?'#151925':'#b8b2a8',pl==='C'?0.25:pl==='W'?0.22:pl==='D'?0.2:pl==='N'&&nd?0.15:pl==='H'&&!morning(s)?(op?0.1:0.3):1.0]}/>}
    {!two&&<ambientLight intensity={night?0.05:0.2}/>}<Lights2 s={s} pl={pl}/>
    {day&&<directionalLight position={[3,8,5]} intensity={1.2} color={'#ffffff'}/>}
    {pl==='C'&&<directionalLight position={[C0.x-6,9,C0.z-8]} intensity={0.35} color={'#8fa8d8'}/>}
    {/* 作戦室：地図台の真上から絞った光、奥の壁に赤い警報の光 */}
    {pl==='W'&&<><spotLight position={[W0.x,2.9,W0.z+0.1]} target-position={[W0.x,0,W0.z]} angle={0.62} penumbra={0.55} intensity={14} distance={6} decay={1.4} color={'#fff0dc'}/>
      <pointLight position={[-3.4,1.4,-3.0]} intensity={0.7} distance={3} color={'#ffb870'}/><pointLight position={[3.4,1.4,-3.0]} intensity={0.7} distance={3} color={'#ffb870'}/>
      {al&&<><pointLight position={[-2.6,2.5,-3.6]} intensity={1.0+2.2*red} distance={6} decay={1.5} color={'#ff3b30'}/><pointLight position={[2.6,2.5,-3.6]} intensity={1.0+2.2*(1-red)} distance={6} decay={1.5} color={'#ff3b30'}/></>}
      <pointLight position={[GEN[0],WAR_TOP+0.15,GEN[2]+0.55]} intensity={0.6} distance={1.6} color={'#bfe3ff'}/></>}
    {pl==='N'&&nd&&<><pointLight position={[N0.x,2.4,N0.z-1.8]} intensity={1.2+3.0*red} distance={6} decay={1.4} color={'#ff3b30'}/><pointLight position={[N0.x-0.2,1.3,N0.z+0.2]} intensity={1.4} distance={2.5} color={'#7fc8ff'}/><pointLight position={[N0.x+1.4,1.6,N0.z+1.2]} intensity={0.6} distance={4} color={'#c8d6ff'}/></>}
    {pl==='H'&&!morning(s)&&<><pointLight position={[H0.x-0.75,0.75,H0.z-1.85]} intensity={phoneOn?(op?2.6:1.6):0.4} distance={op?3.0:2.2} color={'#cfe6ff'}/>{!op&&<pointLight position={[H0.x+1.6,2.2,H0.z+0.5]} intensity={0.8} distance={5} color={'#ffcf9a'}/>}{op&&<pointLight position={[H0.x-0.2,1.5,H0.z-2.5]} intensity={0.5} distance={3} color={'#5d78b8'}/>}</>}
    {pl==='H'&&morning(s)&&<pointLight position={[H0.x-0.2,1.6,H0.z-2.4]} intensity={2.0} distance={6} color={'#fff1d6'}/>}
    {pl==='D'&&<>{aiCol&&<pointLight position={[D0.x+1.0,1.5,D0.z-0.2]} intensity={1.8} distance={3} color={aiCol}/>}<pointLight position={[D0.x-5.1,1.25,D0.z+0.15]} intensity={1.4} distance={1.6} color={'#9fe8c0'}/><pointLight position={[D0.x-4.2,2.3,D0.z+0.3]} intensity={1.6} distance={3} color={'#c8d6ff'}/><pointLight position={[D0.x+0.6,1.5,D0.z-1.7*hideK(s)]} intensity={1.6*(1-0.8*hideK(s))} distance={4} color={'#7fc8ff'}/><pointLight position={[D0.x,2.9,D0.z]} intensity={0.8} distance={9} color={'#5d78b8'}/></>}
    {(pl==='W'||pl==='-')&&<WarRoom s={s}/>}
    {pl==='N'&&<NukeRoom s={s}/>}
    {pl==='H'&&<Home s={s}/>}
    {pl==='T'&&<Town s={s}/>}
    {pl==='C'&&<NightCity s={s}/>}
    {pl==='D'&&<DataCenter s={s} aiCol={aiCol}/>}
    <Scenes2 s={s} pl={pl}/>
  </>;};
