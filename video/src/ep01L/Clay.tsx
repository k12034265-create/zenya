// やわらかいクレイ調の部品（角の丸い家・丸い塊の木・やさしい光・奥のぼけ）
// 人は Person2 を <Person2Clay.Provider value={1}> で包んでクレイ人形ふうにする（新しい人の部品は作らない）
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {RBox,Shade} from '../SoftKit';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
// 三角の屋根（角を丸めた三角柱）。幅 span（奥行き方向）、高さ rise、長さ len（横方向）。底辺の中心が原点
export const roofG0=0;const roofG=new Map<string,THREE.BufferGeometry>();export const roofGeo=(span:number,rise:number,len:number)=>{const k=[span,rise,len].map(v=>v.toFixed(3)).join();
  if(!roofG.has(k)){const b=0.05;const sh=new THREE.Shape();sh.moveTo(-span/2+b,b);sh.lineTo(span/2-b,b);sh.lineTo(0,rise-b*1.4);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:len-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:4,curveSegments:4});g.translate(0,0,-(len-2*b)/2);g.rotateY(Math.PI/2);g.computeVertexNormals();roofG.set(k,g);}
  return roofG.get(k)!;};
import {Person2Clay} from '../Person2';
import {ZSANS} from '../zfonts';

export const CLAY={
  day:{sky:['#9fd0ee','#f3efe6'],hemi:['#fff7ec','#c9b79c',1.25],sun:['#fff1dc',1.35],ground:'#b5dc8f',fog:'#eef3ee'},
  dusk:{sky:['#f3b98f','#f7dcc0'],hemi:['#ffe9d6','#a98f86',1.1],sun:['#ffcf9e',1.25],ground:'#c4d79a',fog:'#f2d7c2'},
  night:{sky:['#6d7cc9','#f0bcc8'],hemi:['#eae6ff','#8c86a8',1.3],sun:['#ffe4c4',1.0],ground:'#a9c79a',fog:'#a7a6d6'},
  room:{sky:['#f3ece2','#f3ece2'],hemi:['#fff6ea','#bfa58a',1.2],sun:['#fff3e2',1.2],ground:'#d9c3a3',fog:'#f3ece2'},
  roomNight:{sky:['#efe4d8','#efe4d8'],hemi:['#fff3e4','#a8998e',1.25],sun:['#ffe8cc',1.1],ground:'#d4c2a8',fog:'#efe4d8'},
} as const;
export type ClayTime=keyof typeof CLAY;
const PASTEL={wall:['#f4e6cf','#f2d2c4','#dfe8f1','#e9f0dc','#f6dcb5','#e7dcf0'],roof:['#d9705f','#6f8fb8','#7fae8a','#c98b5b','#9b84b8','#e0a14f']};

// 角の丸い家（壁・丸めた屋根・窓・戸）。at は底の中心
export const ClayHouse:React.FC<{at?:number[],w?:number,d?:number,h?:number,k?:number,rotY?:number,lit?:number}>=({at=[0,0,0],w:w0=1.1,d=0.9,h:h0=0.8,k=0,rotY=0,lit=0})=>{
  // 家の形を k で混ぜる：0 横向きの三角屋根／1 正面が三角（妻入り）／2 2階建て＋煙突／3 平屋根＋ひさし
  const kind=k%4;const wall=PASTEL.wall[k%6],roof=PASTEL.roof[(k*5+1)%6];
  const w=kind===2?w0*0.85:kind===3?w0*1.15:w0;const h=kind===2?h0*1.45:kind===3?h0*0.9:h0;
  const win=lit?'#ffd98a':'#9cc1dc';
  const rows=kind===2?[0.36,0.72]:[0.58];
  return <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={h} d={d} r={0.09} color={wall} rough={0.95}/>
    {kind===0&&<mesh position={[0,h-0.04,0]} geometry={roofGeo(d*1.2,d*0.52,w*1.12)}><meshStandardMaterial color={roof} roughness={0.9}/></mesh>}
    {kind===1&&<mesh position={[0,h-0.04,0]} rotation={[0,Math.PI/2,0]} geometry={roofGeo(w*1.18,w*0.5,d*1.12)}><meshStandardMaterial color={roof} roughness={0.9}/></mesh>}
    {kind===2&&<><mesh position={[0,h-0.04,0]} geometry={roofGeo(d*1.2,d*0.6,w*1.12)}><meshStandardMaterial color={roof} roughness={0.9}/></mesh>
      <RBox w={0.14} h={0.36} d={0.14} r={0.03} at={[w*0.28,h+0.12,-d*0.18]} color="#b98b6e" shadow={false}/></>}
    {kind===3&&<><RBox w={w*1.06} h={0.1} d={d*1.06} r={0.05} at={[0,h-0.02,0]} color={roof} shadow={false}/>
      <RBox w={w*0.27} h={0.05} d={0.2} r={0.025} at={[0,h*0.43,d/2+0.07]} color={roof} shadow={false}/></>}
    {rows.map((y,ri)=>[-1,1].map(q=><mesh key={ri+'_'+q} position={[q*w*0.25,h*y,d/2+0.006]}>
      {kind===1?<circleGeometry args={[Math.min(w,h)*0.1,24]}/>:<planeGeometry args={[w*0.2,h*(kind===2?0.16:0.24)]}/>}
      <meshStandardMaterial color={win} emissive={lit?'#ffcf70':'#000'} emissiveIntensity={lit} roughness={0.4}/></mesh>))}
    <RBox w={w*0.2} h={(kind===2?h0:h)*0.42} d={0.03} r={0.02} at={[0,0,d/2-0.005]} color={['#a8754f','#7d8fa8','#8a6a52','#6f8f6a'][kind]} shadow={false} sink/>
  </group>;};

// 丸い塊を3〜4個重ねた木
// でこぼこした粘土の塊（決まった種で毎回同じ形）
const lumpG=new Map<string,THREE.BufferGeometry>();
const lumpGeo=(r:number,seed:number)=>{const key=r.toFixed(3)+'_'+seed;let g=lumpG.get(key);if(g)return g;
  g=new THREE.IcosahedronGeometry(r,4);const P=g.attributes.position as THREE.BufferAttribute;const v=new THREE.Vector3();
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();
    const n=Math.sin(v.x*5.1+seed)*Math.sin(v.y*4.3+seed*1.7)*Math.sin(v.z*4.7+seed*0.6)*0.6+Math.sin(v.x*11+v.z*9+seed)*0.25;
    v.multiplyScalar(r*(1+0.07*n)*(v.y<-0.3?0.92:1));P.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();lumpG.set(key,g);return g;};
// 木：丸い木(k偶数・多め)と、とがった針葉樹(k%3===2)。くすんだ緑を木ごとに少しずつ変える
const TREE_G=['#7a9e6a','#6c925f','#88a874','#5f8758','#93ad78','#71966a'];
export const ClayTree:React.FC<{at?:number[],s?:number,k?:number,t?:number}>=({at=[0,0,0],s=1,k=0,t=0})=>{
  const g=TREE_G[(k*5+1)%TREE_G.length];const sw=Math.sin(t*1.3+k)*0.012;const pine=k%3===2;
  const B:[number,number,number,number][]=[[0,0.95,0,0.42],[0.24,0.8,0.08,0.3],[-0.22,0.82,-0.05,0.3],[0.03,1.2,0.02,0.27]];
  return <group userData={{unit:true}} position={at as any} scale={s}>
    <Shade w={0.7} d={0.7} at={[0,0,0]} h={1} round o={0.28}/>
    <mesh position={[0,0.3,0]}><cylinderGeometry args={[0.05,0.075,0.6,12]}/><meshStandardMaterial color="#8a6a52" roughness={1}/></mesh>
    {pine?<group rotation={[0,0,sw]}>{[0,1,2].map(i=><mesh key={i} position={[0,0.62+i*0.36,0]}><coneGeometry args={[0.46-i*0.12,0.62,20]}/><meshStandardMaterial color={shadeC(g,0.88+i*0.06)} roughness={1}/></mesh>)}</group>
    :<group rotation={[0,0,sw]}>{B.map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]} geometry={lumpGeo(r,k*7+i)}><meshStandardMaterial color={i%2?g:shadeC(g,0.9)} roughness={1}/></mesh>)}</group>}
  </group>;};
const shadeC=(c:string,k:number)=>{const o=new THREE.Color(c);o.multiplyScalar(k);return '#'+o.getHexString();};

// 空のグラデーション（カメラの後ろに大きな球）
const SkyDome:React.FC<{top:string,bot:string}>=({top,bot})=>{
  const mat=React.useMemo(()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(bot)}},
    vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 a;uniform vec3 b;varying vec3 p;void main(){float k=smoothstep(-0.05,0.6,p.y);gl_FragColor=vec4(mix(b,a,k),1.0);}'}),[top,bot]);
  return <mesh material={mat} userData={{lintSkip:true}}><sphereGeometry args={[80,32,16]}/></mesh>;};

export const Cam:React.FC<{pos:number[],look:number[],fov:number}>=({pos,look,fov})=>{
  const {camera}=useThree();
  React.useLayoutEffect(()=>{const c=camera as THREE.PerspectiveCamera;c.position.set(pos[0],pos[1],pos[2]);c.fov=fov;c.updateProjectionMatrix();c.lookAt(look[0],look[1],look[2]);});
  return null;};

// 光と空（影は形を決めた板。毎コマ計算する影は使わない）
export const ClayLights:React.FC<{time:ClayTime,sky?:boolean,ground?:boolean}>=({time,sky=true,ground=true})=>{const L=CLAY[time];
  return <>
    {sky&&<SkyDome top={L.sky[0]} bot={L.sky[1]}/>}
    <fog attach="fog" args={[L.fog,9,34]}/>
    <hemisphereLight args={[L.hemi[0],L.hemi[1],L.hemi[2]]}/>
    <directionalLight position={[4,7,5]} color={L.sun[0]} intensity={L.sun[1]}/>
    <directionalLight position={[-5,3,-4]} color="#cfe0ff" intensity={0.25}/>
    {ground&&<mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true,bgOnly:true}}><circleGeometry args={[40,48]}/><meshStandardMaterial color={L.ground} roughness={1}/></mesh>}
  </>;};

// 奥行きのぼけ：同じカメラで「奥」と「手前」を2枚に描き、奥だけをぼかして重ねる
export const ClayShot:React.FC<{w:number,h:number,time:ClayTime,cam:{pos:number[],look:number[],fov?:number},back:React.ReactNode,front:React.ReactNode,blur?:number}>=({w,h,time,cam,back,front,blur=5})=>{
  const fov=cam.fov??30;
  return <div style={{position:'absolute',inset:0}}>
    <div style={{position:'absolute',inset:-20,filter:`blur(${blur}px) saturate(0.95)`}}>
      <ThreeCanvas width={w+40} height={h+40} gl={{antialias:true}}>
        <Cam pos={cam.pos} look={cam.look} fov={fov}/><ClayLights time={time}/>
        <Person2Clay.Provider value={1}>{back}</Person2Clay.Provider>
      </ThreeCanvas>
    </div>
    <div style={{position:'absolute',inset:-20}}>
      <ThreeCanvas width={w+40} height={h+40} gl={{antialias:true,alpha:true}}>
        <Cam pos={cam.pos} look={cam.look} fov={fov}/><ClayLights time={time} sky={false} ground={false}/>
        <Person2Clay.Provider value={1}>{front}</Person2Clay.Provider>
      </ThreeCanvas>
    </div>
  </div>;};

// ===================== 質感（うっすら模様） =====================
// 毎回同じ模様になるよう乱数は種から作る（コマごとにちらつかない）
const rnd=(seed:number)=>{let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return ((x>>>0)%10000)/10000;};};
const texCache=new Map<string,THREE.CanvasTexture>();
export type ClayTexKind='wood'|'plaster'|'stone'|'grass'|'tile'|'carpet';
export const clayTex=(kind:ClayTexKind,base:string,rep=4)=>{const k=kind+base+rep;if(texCache.has(k))return texCache.get(k)!;
  const N=512;const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d')!;const R=rnd(kind.length*977+base.length*31);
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

// 模様つきの板（床・道・壁）
export const ClayPlane:React.FC<{w:number,d:number,at?:number[],kind:ClayTexKind,color:string,rep?:number,wall?:boolean,rotY?:number}>=({w,d,at=[0,0,0],kind,color,rep=4,wall=false,rotY=0})=>
  <mesh position={[at[0],at[1]+(wall?d/2:0.003),at[2]]} rotation={wall?[0,rotY,0]:[-Math.PI/2,0,rotY]} userData={{lintSkip:true,bgOnly:true}}>
    <planeGeometry args={[w,d]}/><meshStandardMaterial map={clayTex(kind,color,rep)} roughness={kind==='wood'?0.6:kind==='tile'?0.5:0.95}/></mesh>;

// すみの影（床と壁・物と床が接する所をふんわり暗く）
let aoTex:THREE.CanvasTexture|null=null;
const getAo=()=>{if(aoTex)return aoTex;const c=document.createElement('canvas');c.width=8;c.height=128;const g=c.getContext('2d')!;const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(40,25,15,0.42)');gr.addColorStop(1,'rgba(40,25,15,0)');g.fillStyle=gr;g.fillRect(0,0,8,128);aoTex=new THREE.CanvasTexture(c);return aoTex;};
// 長さ len、幅 wid の帯。at は接する線の中心、dir はぼかす向き（'floor'＝床へ、'wall'＝壁へ上向き）
export const AoStrip:React.FC<{len:number,wid?:number,at:number[],rotY?:number,on?:'floor'|'wall'}>=({len,wid=0.5,at,rotY=0,on='floor'})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    {on==='floor'?<mesh position={[0,0.004,wid/2]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}} renderOrder={1}><planeGeometry args={[len,wid]}/><meshBasicMaterial map={getAo()} transparent depthWrite={false} opacity={0.9}/></mesh>
    :<mesh position={[0,wid/2,0.004]} userData={{lintSkip:true}} renderOrder={1}><planeGeometry args={[len,wid]}/><meshBasicMaterial map={getAo()} transparent depthWrite={false} opacity={0.75}/></mesh>}
  </group>;

// ===================== 部屋 =====================
// 奥の壁＋左の壁＋板張りの床、すみの影つき。原点は奥の壁と床の交わる線の中央
export const ClayRoom:React.FC<{w?:number,d?:number,h?:number,wall?:string,floor?:string,floorKind?:ClayTexKind,left?:boolean,right?:boolean,window?:boolean,night?:boolean}>=({w=7,d=6,h=3,wall='#efe2cf',floor='#c99a6b',floorKind='wood',left=true,right=false,window=true,night=false})=>
  <group>
    <ClayPlane w={w} d={d} at={[0,0,d/2]} kind={floorKind} color={floor} rep={floorKind==='wood'?3:4}/>
    <ClayPlane w={w} d={h} at={[0,0,0]} kind="plaster" color={wall} rep={2} wall/>
    {left&&<ClayPlane w={d} d={h} at={[-w/2,0,d/2]} kind="plaster" color={shadeC(wall,0.95)} rep={2} wall rotY={Math.PI/2}/>}
    {right&&<ClayPlane w={d} d={h} at={[w/2,0,d/2]} kind="plaster" color={shadeC(wall,0.93)} rep={2} wall rotY={-Math.PI/2}/>}
    {/* 幅木 */}
    <RBox w={w} h={0.1} d={0.03} r={0.012} at={[0,0,0.015]} color={shadeC(wall,0.8)} shadow={false} sink/>
    <AoStrip len={w} at={[0,0,0.03]} wid={0.6}/><AoStrip len={w} at={[0,0,0]} wid={0.45} on="wall"/>
    {left&&<><AoStrip len={d} at={[-w/2+0.03,0,d/2]} rotY={Math.PI/2} wid={0.6}/><AoStrip len={d} at={[-w/2,0,d/2]} rotY={Math.PI/2} wid={0.45} on="wall"/></>}
    {right&&<><AoStrip len={d} at={[w/2-0.03,0,d/2]} rotY={-Math.PI/2} wid={0.6}/><AoStrip len={d} at={[w/2,0,d/2]} rotY={-Math.PI/2} wid={0.45} on="wall"/></>}
    {window&&<group position={[w*0.22,h*0.42,0.02]}>
      <RBox w={1.5} h={1.15} d={0.06} r={0.05} at={[0,0,0]} color="#f6f1ea" shadow={false} sink/>
      <mesh position={[0,0.575,0.035]}><planeGeometry args={[1.3,0.95]}/><meshStandardMaterial color={night?'#2b3a6a':'#bfe3f6'} emissive={night?'#1a2550':'#9fd6f3'} emissiveIntensity={night?0.4:0.55}/></mesh>
      <RBox w={0.05} h={0.95} d={0.03} r={0.01} at={[0,0.1,0.04]} color="#f6f1ea" shadow={false} sink/>
      {night&&[[0.35,0.85],[-0.3,0.7],[0.1,0.9]].map(([x,y],i)=><mesh key={i} position={[x,y,0.04]}><circleGeometry args={[0.02,8]}/><meshBasicMaterial color="#fff3c4"/></mesh>)}
    </group>}
  </group>;

// ===================== 家具（角の丸い・つや消し） =====================
export const ClayDesk:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,color?:string,monitor?:boolean|string,lamp?:boolean}>=({at=[0,0,0],rotY=0,w=1.3,d=0.7,color='#d8b48a',monitor=true,lamp=false})=>{
  const H=0.74;return <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={d*1.1} at={[0,0,0]} h={0.8} o={0.3}/>
    <RBox w={w} h={0.06} d={d} r={0.03} at={[0,H-0.06,0]} color={color} shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.07} h={H-0.06} d={d*0.85} r={0.03} at={[q*(w/2-0.06),0,0]} color={shadeC(color,0.85)} shadow={false}/>)}
    {monitor&&<group position={[0,H,-d*0.2]}>
      <RBox w={0.16} h={0.02} d={0.12} r={0.01} at={[0,0,0]} color="#d5d8de" shadow={false}/>
      <RBox w={0.04} h={0.2} d={0.03} r={0.015} at={[0,0.02,0]} color="#d5d8de" shadow={false}/>
      <RBox w={0.62} h={0.38} d={0.04} r={0.035} at={[0,0.18,0.02]} color="#e9ecf0" shadow={false}/>
      <mesh position={[0,0.37,0.042]}><planeGeometry args={[0.55,0.31]}/><meshStandardMaterial color={typeof monitor==='string'?monitor:'#9fd3ee'} emissive={typeof monitor==='string'?monitor:'#9fd3ee'} emissiveIntensity={0.55}/></mesh>
    </group>}
    {lamp&&<group position={[w*0.36,H,-d*0.15]}><mesh position={[0,0.02,0]}><cylinderGeometry args={[0.07,0.08,0.03,20]}/><meshStandardMaterial color="#f1d27a" roughness={0.8}/></mesh>
      <mesh position={[0,0.22,0]}><cylinderGeometry args={[0.015,0.015,0.38,10]}/><meshStandardMaterial color="#f1d27a"/></mesh>
      <mesh position={[0,0.42,0]}><sphereGeometry args={[0.1,16,10,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#f1d27a" side={THREE.DoubleSide}/></mesh>
      <pointLight position={[0,0.36,0]} color="#ffd89a" intensity={0.6} distance={1.6}/></group>}
  </group>;};
export const ClayChair:React.FC<{at?:number[],rotY?:number,color?:string}>=({at=[0,0,0],rotY=0,color='#7f9fc9'})=>
  <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={0.5} round o={0.28}/>
    <mesh position={[0,0.22,0]}><cylinderGeometry args={[0.03,0.03,0.4,10]}/><meshStandardMaterial color="#c9ccd2"/></mesh>
    <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.2,0.22,0.03,20]}/><meshStandardMaterial color="#c9ccd2"/></mesh>
    <RBox w={0.46} h={0.08} d={0.44} r={0.04} at={[0,0.42,0]} color={color} shadow={false}/>
    <RBox w={0.44} h={0.46} d={0.07} r={0.04} at={[0,0.5,-0.2]} color={color} shadow={false}/>
  </group>;
export const ClayBed:React.FC<{at?:number[],rotY?:number,blanket?:string}>=({at=[0,0,0],rotY=0,blanket='#9ec3e6'})=>
  <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.15} d={2.1} at={[0,0,0]} h={0.6} o={0.3}/>
    <RBox w={1.05} h={0.2} d={2.0} r={0.06} at={[0,0,0]} color="#c79a6b" shadow={false}/>
    <RBox w={1.0} h={0.16} d={1.94} r={0.07} at={[0,0.2,0]} color="#f7f3ee" shadow={false}/>
    <RBox w={1.04} h={0.1} d={1.3} r={0.06} at={[0,0.32,0.33]} color={blanket} shadow={false}/>
    <RBox w={0.62} h={0.13} d={0.34} r={0.07} at={[0,0.34,-0.72]} color="#ffffff" shadow={false}/>
    <RBox w={1.05} h={0.7} d={0.08} r={0.05} at={[0,0,-1.0]} color="#b8875a" shadow={false}/>
  </group>;
export const ClayShelf:React.FC<{at?:number[],rotY?:number,w?:number,color?:string}>=({at=[0,0,0],rotY=0,w=1.0,color='#d8b48a'})=>{
  const R=rnd(Math.round(w*100)+3);const books=Array.from({length:3},(_,r)=>Array.from({length:7},()=>({w:0.06+R()*0.05,h:0.2+R()*0.08,c:['#d9705f','#6f8fb8','#7fae8a','#e0a14f','#9b84b8','#f2d2c4'][Math.floor(R()*6)]})));
  return <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w} h={1.4} d={0.34} r={0.03} at={[0,0,0]} color={color}/>
    {books.map((row,r)=>{let x=-w/2+0.08;return row.map((b,i)=>{const cx=x+b.w/2;x+=b.w+0.01;return x<w/2-0.06?<RBox key={r+'-'+i} w={b.w} h={b.h} d={0.24} r={0.012} at={[cx,0.08+r*0.44,0.06]} color={b.c} shadow={false} sink/>:null;});})}
  </group>;};
export const ClayPlant:React.FC<{at?:number[],s?:number}>=({at=[0,0,0],s=1})=>
  <group userData={{unit:true}} position={at as any} scale={s}>
    <Shade w={0.4} d={0.4} at={[0,0,0]} h={0.4} round o={0.25}/>
    <mesh position={[0,0.14,0]}><cylinderGeometry args={[0.14,0.11,0.28,20]}/><meshStandardMaterial color="#e3a77a" roughness={0.95}/></mesh>
    {[[0,0.48,0,0.2],[0.12,0.4,0.05,0.14],[-0.11,0.42,-0.03,0.14]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[r,18,12]}/><meshStandardMaterial color={i?'#86c07a':'#76b46d'} roughness={0.95}/></mesh>)}
  </group>;
// サーバーの棚（角の丸い・小さな光）
export const ClayRack:React.FC<{at?:number[],rotY?:number,t?:number,k?:number}>=({at=[0,0,0],rotY=0,t=0,k=0})=>
  <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <RBox w={0.62} h={1.9} d={0.8} r={0.05} at={[0,0,0]} color="#2c313b" rough={0.75}/>
    {Array.from({length:8},(_,i)=><group key={i} position={[0,0.22+i*0.2,0.402]}>
      <mesh><planeGeometry args={[0.5,0.14]}/><meshStandardMaterial color="#1b1f27" roughness={0.6}/></mesh>
      {[0,1,2].map(j=>{const on=Math.sin(t*3+i*1.7+j*2.3+k)>0.1;return <mesh key={j} position={[0.17-j*0.05,0,0.002]}><circleGeometry args={[0.012,8]}/><meshBasicMaterial color={on?(j===0?'#8ff0b0':'#9fd8ff'):'#4b5466'}/></mesh>;})}
    </group>)}
  </group>;
// 街灯・ベンチ・道
export const ClayLamp:React.FC<{at?:number[],on?:number}>=({at=[0,0,0],on=0})=>
  <group userData={{unit:true}} position={at as any}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={1} round o={0.25}/>
    <mesh position={[0,0.9,0]}><cylinderGeometry args={[0.035,0.05,1.8,12]}/><meshStandardMaterial color="#5d6b7d" roughness={0.7}/></mesh>
    <mesh position={[0,1.86,0]}><sphereGeometry args={[0.13,18,12]}/><meshStandardMaterial color="#fff4d6" emissive="#ffd98a" emissiveIntensity={on*1.4}/></mesh>
    {on>0&&<pointLight position={[0,1.7,0]} color="#ffd89a" intensity={on*1.2} distance={4}/>}
  </group>;
export const ClayBench:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group userData={{unit:true}} position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.2} d={0.5} at={[0,0,0]} h={0.5} o={0.25}/>
    <RBox w={1.1} h={0.07} d={0.4} r={0.03} at={[0,0.4,0]} color="#c48b5a" shadow={false}/>
    <RBox w={1.1} h={0.3} d={0.06} r={0.03} at={[0,0.5,-0.18]} color="#c48b5a" shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.07} h={0.4} d={0.36} r={0.03} at={[q*0.45,0,0]} color="#5d6b7d" shadow={false}/>)}
  </group>;
export const ClayPath:React.FC<{at?:number[],len?:number,w?:number,rotY?:number}>=({at=[0,0,0],len=10,w=1.4,rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}><ClayPlane w={w} d={len} kind="stone" color="#e4d6bf" rep={1} rotY={0}/></group>;

// ===================== 夜の光の粒 =====================
export const ClaySparkles:React.FC<{t:number,n?:number,area?:number[],color?:string,size?:number,seed?:number}>=({t,n=160,area=[16,6,12],color='#fff1c2',size=0.08,seed=7})=>{
  const pts=React.useMemo(()=>{const R=rnd(seed);return Array.from({length:n},()=>[(R()-0.5)*area[0],0.3+R()*area[1],-R()*area[2],R()*6.28,0.4+R()*0.8]);},[n,seed,area[0],area[1],area[2]]);
  return <group>{pts.map(([x,y,z,ph,sp],i)=>{const tw=0.55+0.45*Math.sin(t*sp*2+ph);return <mesh key={i} position={[x+Math.sin(t*0.3*sp+ph)*0.15,y+Math.sin(t*0.5*sp+ph)*0.12,z]} userData={{lintSkip:true}}>
    <sphereGeometry args={[size*tw,8,6]}/><meshBasicMaterial color={color} transparent opacity={0.9*tw} depthWrite={false}/><mesh scale={2.6}><sphereGeometry args={[size*tw,8,6]}/><meshBasicMaterial color={color} transparent opacity={0.16*tw} depthWrite={false}/></mesh></mesh>;})}</group>;};
// 光る線（出来事を結ぶ・上へのびる）。from→to を t(0〜1) まで描く
export const GlowLine:React.FC<{from:number[],to:number[],p?:number,color?:string,w?:number,arc?:number}>=({from,to,p=1,color='#ffe39a',w=0.035,arc=0.8})=>{
  const curve=React.useMemo(()=>{const a=new THREE.Vector3(...from as [number,number,number]),b=new THREE.Vector3(...to as [number,number,number]);const m=a.clone().lerp(b,0.5);m.y+=a.distanceTo(b)*arc*0.5;return new THREE.QuadraticBezierCurve3(a,m,b);},[from.join(),to.join(),arc]);
  const geo=React.useMemo(()=>new THREE.TubeGeometry(curve,48,w,8,false),[curve,w]);
  const n=geo.index?geo.index.count:0;geo.setDrawRange(0,Math.floor(n*Math.max(0,Math.min(1,p))/6)*6);
  return <group><mesh geometry={geo} userData={{lintSkip:true}}><meshBasicMaterial color={color}/></mesh>
    <mesh geometry={geo} scale={1} userData={{lintSkip:true}}><meshBasicMaterial color={color} transparent opacity={0.25} depthWrite={false}/></mesh></group>;};

// ===================== 札（小さな角丸・暗い地に白字）と左上の目印 =====================
const TAGFONT=ZSANS;
export const SmallTag:React.FC<{x:number,y:number,text:string,sub?:string,o?:number,accent?:string,size?:number}>=({x,y,text,sub,o=1,accent='#ffd166',size=30})=>
  <div style={{position:'absolute',left:x,top:y,opacity:o,transform:`translate(-50%,-100%) translateY(${(1-o)*10}px)`,whiteSpace:'nowrap',fontFamily:TAGFONT}}>
    <div style={{background:'rgba(34,38,52,0.86)',color:'#fff',borderRadius:12,padding:'8px 18px',fontSize:size,fontWeight:700,boxShadow:'0 4px 14px rgba(0,0,0,0.18)',borderLeft:`6px solid ${accent}`}}>
      {text}{sub&&<div style={{fontSize:size*0.62,fontWeight:500,opacity:0.8,marginTop:2}}>{sub}</div>}</div>
    <div style={{width:2,height:22,background:'rgba(34,38,52,0.6)',margin:'0 auto'}}/>
  </div>;
export const CornerChip:React.FC<{top:string,main:string,sub?:string,children?:React.ReactNode}>=({top,main,sub,children})=>
  <div style={{position:'absolute',left:36,top:30,background:'rgba(34,38,52,0.82)',color:'#fff',borderRadius:14,padding:'10px 16px',fontFamily:TAGFONT,display:'flex',gap:12,alignItems:'center',boxShadow:'0 4px 14px rgba(0,0,0,0.2)'}}>
    {children}
    <div><div style={{fontSize:18,opacity:0.75}}>{top}</div><div style={{fontSize:34,fontWeight:800,lineHeight:1.1}}>{main}</div>{sub&&<div style={{fontSize:18,opacity:0.75}}>{sub}</div>}</div>
  </div>;

// ピントの合う距離までを手前としてくっきり、全体を奥としてぼかして重ねる（1つの場面を2回描く）
// 手前の描画では、床・壁（userData.bgOnly）を隠し、カメラの far を focus にする
const FrontCull:React.FC<{focus:number}>=({focus})=>{const {scene,camera}=useThree();
  // 物ごと（mesh ごと）に、中心がピントの距離より奥なら手前の層から外す（途中で切れないように丸ごと）
  React.useLayoutEffect(()=>{const cp=camera.position;const v=new THREE.Vector3();const cache=new Map<any,THREE.Vector3>();scene.updateMatrixWorld(true);
    scene.traverse((o:any)=>{let p=o,hide=false;while(p){if(p.userData&&p.userData.bgOnly){hide=true;break;}p=p.parent;}
      if(!hide&&o.isMesh&&o.geometry){
        // 家・木・人などのまとまり（userData.unit / person）は丸ごと同じ層へ（屋根だけぼける、などを防ぐ）
        let u=o.parent,unit=null;while(u){if(u.userData&&(u.userData.unit||u.userData.person)){unit=u;}u=u.parent;}
        if(unit){if(!cache.has(unit)){const bb=new THREE.Box3().setFromObject(unit);cache.set(unit,bb.getCenter(new THREE.Vector3()));}v.copy(cache.get(unit));}
        else{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const bs=o.geometry.boundingSphere;v.copy(bs.center).applyMatrix4(o.matrixWorld);}
        if(v.distanceTo(cp)>focus)hide=true;}
      if(hide&&(o.isMesh||o.isPoints||o.isLine))o.visible=false;});});
  return null;};
const Cam2:React.FC<{pos:number[],look:number[],fov:number}>=({pos,look,fov})=>{const {camera}=useThree();
  React.useLayoutEffect(()=>{const c=camera as THREE.PerspectiveCamera;c.position.set(pos[0],pos[1],pos[2]);c.fov=fov;c.near=0.05;c.far=200;c.updateProjectionMatrix();c.lookAt(look[0],look[1],look[2]);});return null;};
export const ClayFocusShot:React.FC<{w:number,h:number,time:ClayTime,cam:{pos:number[],look:number[],fov?:number},focus?:number,blur?:number,sky?:boolean,ground?:boolean,children:React.ReactNode}>=({w,h,time,cam,focus,blur=3.5,sky=true,ground=true,children})=>{
  const fov=cam.fov??32;const fd=focus??Math.hypot(cam.pos[0]-cam.look[0],cam.pos[1]-cam.look[1],cam.pos[2]-cam.look[2])*1.15;
  return <div style={{position:'absolute',inset:0}}>
    <div style={{position:'absolute',inset:-20,filter:`blur(${blur}px)`}}>
      <ThreeCanvas width={w+40} height={h+40} gl={{antialias:true}}>
        <Cam2 pos={cam.pos} look={cam.look} fov={fov}/><ClayLights time={time} sky={sky} ground={ground}/>
        <Person2Clay.Provider value={1}>{children}</Person2Clay.Provider>
      </ThreeCanvas></div>
    <div style={{position:'absolute',inset:-20}}>
      <ThreeCanvas width={w+40} height={h+40} gl={{antialias:true,alpha:true}}>
        <Cam2 pos={cam.pos} look={cam.look} fov={fov}/><ClayLights time={time} sky={false} ground={false}/>
        <Person2Clay.Provider value={1}>{children}</Person2Clay.Provider><FrontCull focus={fd}/>
      </ThreeCanvas></div>
  </div>;};
