// カメラの動きの部品（CamRigs）。位置と注視点を返す純粋な関数だけ。DStage の cam / look にそのまま渡せる。
// 使いどころ（ナレーションと合わせる）:
//  chase   … 走る物を後ろから追う（出来事が進む場面）
//  flyby   … 物のまわりを一気に回り込む（見せ場・登場）
//  aerial  … 高い所から全体をゆっくり進む（場所の説明・次の舞台へ）
//  sideRise… 低い横から追いながら少し上がる（物→人へ寄る）
// 決まり: 同じ場所で寄って引いてをくり返さない。1ショット＝1方向の動き。3〜5秒で次の動きに渡す。
import * as THREE from 'three';

export type V3=[number,number,number];
export const ease=(t:number)=>{const k=t<0?0:t>1?1:t;return k*k*(3-2*k);};
export const lerp3=(a:number[],b:number[],k:number):V3=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];

/** 道の曲線。点は [x,z] で、y は 0 */
export const makeRoad=(pts:[number,number][])=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'catmullrom',0.5);
/** 曲線上の位置(u:0〜1)と進行方向 */
export const onRoad=(c:THREE.CatmullRomCurve3,u:number)=>{const k=Math.min(0.999,Math.max(0,u));const p=c.getPointAt(k);const t=c.getTangentAt(k);return {p:[p.x,p.y,p.z] as V3,t:[t.x,t.y,t.z] as V3,yaw:Math.atan2(t.x,t.z)};};
const rotY=(v:V3,a:number):V3=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];

type Pose={p:V3;yaw:number};
/** 追いかけ: 物の後ろ back・上 up・横 side に付いて、物の少し前 ahead を見る。t(0〜1)で横ずれと距離を a→b に変える */
export const chase=(m:Pose,o:{back:[number,number];up:[number,number];side:[number,number];ahead?:number;lookY?:number},t:number):{cam:V3;look:V3}=>{
  const k=ease(t);const back=o.back[0]+(o.back[1]-o.back[0])*k,up=o.up[0]+(o.up[1]-o.up[0])*k,side=o.side[0]+(o.side[1]-o.side[0])*k;
  const off=rotY([side,up,-back],m.yaw);const la=rotY([0,o.lookY??0.5,o.ahead??1.2],m.yaw);
  return {cam:[m.p[0]+off[0],m.p[1]+off[1],m.p[2]+off[2]],look:[m.p[0]+la[0],m.p[1]+la[1],m.p[2]+la[2]]};};
/** 回り込み: 物を中心に角度 a0→a1（度。0=真後ろ、90=右横、180=正面）、半径 r0→r1、高さ h0→h1 */
export const flyby=(m:Pose,o:{a:[number,number];r:[number,number];h:[number,number];lookY?:number},t:number):{cam:V3;look:V3}=>{
  const k=ease(t);const a=(o.a[0]+(o.a[1]-o.a[0])*k)*Math.PI/180,r=o.r[0]+(o.r[1]-o.r[0])*k,h=o.h[0]+(o.h[1]-o.h[0])*k;
  const off=rotY([Math.sin(a)*r,h,-Math.cos(a)*r],m.yaw);
  return {cam:[m.p[0]+off[0],m.p[1]+off[1],m.p[2]+off[2]],look:[m.p[0],m.p[1]+(o.lookY??0.5),m.p[2]]};};
/** 高い所からゆっくり進む: 始点→終点の線形移動（注視点も a→b） */
export const aerial=(c0:V3,c1:V3,l0:V3,l1:V3,t:number):{cam:V3;look:V3}=>({cam:lerp3(c0,c1,t),look:lerp3(l0,l1,t)});
/** 低い横から追って上がる: 物の横 side・高さ h0→h1・前後 along を保ちながら寄る */
export const sideRise=(m:Pose,o:{side:[number,number];h:[number,number];along:number;lookY:[number,number]},t:number):{cam:V3;look:V3}=>{
  const k=ease(t);const side=o.side[0]+(o.side[1]-o.side[0])*k,h=o.h[0]+(o.h[1]-o.h[0])*k;const off=rotY([side,h,o.along],m.yaw);
  return {cam:[m.p[0]+off[0],m.p[1]+off[1],m.p[2]+off[2]],look:[m.p[0],m.p[1]+o.lookY[0]+(o.lookY[1]-o.lookY[0])*k,m.p[2]]};};
