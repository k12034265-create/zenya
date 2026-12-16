// ClayBase：全部のキットで共有する「粘土の質感」の土台（2026-12-16 部品の作り直し）
// 角ばった低ポリ（flatShading）をやめ、でこぼこした丸い塊・角の丸い円すい・くすんだ色でそろえる。
// 形は種(seed)で決まり、毎コマ同じ（ちらつかない）。ジオメトリはキャッシュして使い回す。
import React from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// lumpGeo：でこぼこした粘土の塊（半径 r、種 seed）。下側を少しつぶして「置いた塊」に見せる
const lumpG=new Map<string,THREE.BufferGeometry>();
export const lumpGeo=(r:number,seed:number,amp=0.07)=>{const key=r.toFixed(3)+'_'+seed+'_'+amp;let g=lumpG.get(key);if(g)return g;
  g=mergeVertices(new THREE.IcosahedronGeometry(r,5));const P=g.attributes.position as THREE.BufferAttribute;const v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();
    const n=Math.sin(v.x*5.1+seed)*Math.sin(v.y*4.3+seed*1.7)*Math.sin(v.z*4.7+seed*0.6)*0.6+Math.sin(v.x*11+v.z*9+seed)*0.25;
    v.multiplyScalar(r*(1+amp*n)*(v.y<-0.3?0.92:1));P.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();lumpG.set(key,g);return g;};

// softConeGeo：先と裾の丸い円すい（針葉樹の段・山・屋根の飾りに）。r=裾の半径、h=高さ。原点は裾の中心
const coneG=new Map<string,THREE.BufferGeometry>();
export const softConeGeo=(r:number,h:number)=>{const key=r.toFixed(3)+'_'+h.toFixed(3);let g=coneG.get(key);if(g)return g;
  const pts:THREE.Vector2[]=[];const N=18;
  pts.push(new THREE.Vector2(0,0));
  // 裾：内側から丸く巻いて外へ
  for(let i=0;i<=5;i++){const a=-Math.PI/2+i/5*Math.PI/2;const rr=Math.min(r*0.16,h*0.2);pts.push(new THREE.Vector2(r-rr+Math.cos(a)*rr,rr+Math.sin(a)*rr));}
  // 側面：少しふくらんだ曲線で先へ
  for(let i=1;i<=N;i++){const t=i/N;const y=Math.min(r*0.16,h*0.2)+t*(h*0.92-Math.min(r*0.16,h*0.2));const x=r*(1-t)*(1+0.12*Math.sin(t*Math.PI));pts.push(new THREE.Vector2(Math.max(x,r*0.06),y));}
  // 先：丸く閉じる
  for(let i=1;i<=4;i++){const a=i/4*Math.PI/2;pts.push(new THREE.Vector2(r*0.06*Math.cos(a),h*0.92+h*0.08*Math.sin(a)));}
  g=new THREE.LatheGeometry(pts,28);g.computeVertexNormals();coneG.set(key,g);return g;};

// 粘土の材質：つやを消し、ほんの少しだけ表面にうねり（flatShading はしない）
export const ClayMat:React.FC<{c:string,r?:number,e?:string,ei?:number}>=({c,r=0.92,e,ei=0})=>
  <meshStandardMaterial color={c} roughness={r} metalness={0} emissive={e??'#000'} emissiveIntensity={ei}/>;

// 色を明るく/暗くする（k<1で暗く）
export const shadeC=(c:string,k:number)=>{const o=new THREE.Color(c);o.multiplyScalar(k);return '#'+o.getHexString();};

// くすんだ緑（木ごとに少しずつ変える）と、幹の色
export const CLAY_LEAF=['#7a9e6a','#6c925f','#88a874','#5f8758','#93ad78','#71966a'];
export const CLAY_PINE=['#4f7f5c','#5a8a63','#46755a'];
export const CLAY_TRUNK='#8a6a52';
