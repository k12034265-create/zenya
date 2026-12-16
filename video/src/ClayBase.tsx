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

// ===================== 質感（うっすら模様）：ep01L の Clay.tsx から共通へ =====================
// 毎回同じ模様になるよう乱数は種から作る（コマごとにちらつかない）
const trnd=(seed:number)=>{let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)%10000)/10000;};};
const texCache=new Map<string,THREE.CanvasTexture>();
export type ClayTexKind='wood'|'plaster'|'stone'|'grass'|'tile'|'carpet';
export const clayTex=(kind:ClayTexKind,base:string,rep=4)=>{const k=kind+base+rep;if(texCache.has(k))return texCache.get(k)!;
  const N=512;const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d')!;const R=trnd(kind.length*977+base.length*31);
  const col=new THREE.Color(base);const tone=(m:number)=>'#'+col.clone().multiplyScalar(m).getHexString();
  g.fillStyle=base;g.fillRect(0,0,N,N);
  if(kind==='wood'){const n=4;for(let i=0;i<n;i++){g.fillStyle=tone(0.86+R()*0.2);g.fillRect(0,i*N/n,N,N/n-3);g.fillStyle=tone(0.62);g.fillRect(0,(i+1)*N/n-3,N,3);
      const off=R()*N;g.fillRect(off,i*N/n,3,N/n);for(let j=0;j<14;j++){g.strokeStyle=tone(0.9+R()*0.06);g.lineWidth=1.2;g.beginPath();const y=i*N/n+R()*N/n;g.moveTo(0,y);g.bezierCurveTo(N*0.3,y+R()*6-3,N*0.6,y+R()*6-3,N,y);g.stroke();}}}
  if(kind==='plaster'){// 大きくふんわりしたむら（しみ）＋ごく細かい粒。継ぎ目が出ないよう端は折り返して描く
    for(let i=0;i<40;i++){const x=R()*N,y=R()*N,r=80+R()*140,dk=R()<0.4;const a=0.006+R()*0.008;
      for(const ox of [-N,0,N])for(const oy of [-N,0,N]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,`rgba(${dk?'60,45,35':'255,255,255'},${a})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,2*r,2*r);}}
    for(let i=0;i<900;i++){g.fillStyle=`rgba(${R()<0.5?'0,0,0':'255,255,255'},${0.01+R()*0.015})`;g.fillRect(R()*N,R()*N,1.5,1.5);}}
  if(kind==='stone'){const s=N/6;for(let y=0;y<6;y++)for(let x=0;x<7;x++){const ox=(y%2)*s/2;g.fillStyle=tone(0.9+R()*0.14);g.beginPath();g.roundRect(x*s-ox+3,y*s+3,s-6,s-6,14);g.fill();}}
  if(kind==='grass'){for(let i=0;i<5000;i++){g.fillStyle=tone(0.88+R()*0.2);g.fillRect(R()*N,R()*N,2,4+R()*4);}}
  if(kind==='tile'){const s=N/4;for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=tone(0.95+R()*0.06);g.fillRect(x*s+2,y*s+2,s-4,s-4);}}
  if(kind==='carpet'){for(let i=0;i<9000;i++){g.fillStyle=tone(0.9+R()*0.16);g.fillRect(R()*N,R()*N,2,2);}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;texCache.set(k,t);return t;};


// すみの影の帯（床と壁が接する所をふんわり暗く）。帯の y=0 側が濃い
let aoT:THREE.CanvasTexture|null=null;
export const aoTex=()=>{if(aoT)return aoT;const c=document.createElement('canvas');c.width=8;c.height=128;const g=c.getContext('2d')!;const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(60,35,20,0.36)');gr.addColorStop(1,'rgba(60,35,20,0)');g.fillStyle=gr;g.fillRect(0,0,8,128);aoT=new THREE.CanvasTexture(c);return aoT;};

// 角を丸めた三角屋根（切妻）。span=屋根の幅（棟と直角の向き）、rise=高さ、len=棟の長さ。底辺の中心が原点、棟は x 方向
const roofG=new Map<string,THREE.BufferGeometry>();
export const roofGeo=(span:number,rise:number,len:number,b=0.045)=>{const k=[span,rise,len,b].map(v=>v.toFixed(3)).join();
  if(!roofG.has(k)){const sh=new THREE.Shape();sh.moveTo(-span/2+b,b);sh.lineTo(span/2-b,b);sh.lineTo(0,rise-b*1.4);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:len-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:4});g.translate(0,0,-(len-2*b)/2);g.rotateY(Math.PI/2);g.computeVertexNormals();roofG.set(k,g);}
  return roofG.get(k)!;};
// パステルの壁と屋根（家ごとに位置で選ぶ）
export const PASTEL_WALL=['#f4e6cf','#f2d2c4','#dfe8f1','#e9f0dc','#f6dcb5','#e7dcf0','#f7efe2','#e4efe9'];
export const PASTEL_ROOF=['#d9705f','#6f8fb8','#7fae8a','#c98b5b','#9b84b8','#e0a14f','#b8695a','#5f8fa0'];
