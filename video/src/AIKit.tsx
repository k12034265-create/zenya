// AIを表す部品キット（AIKit）。AIは人やロボットの姿にしない。光る印・玉・石板・結晶・網・層・画面などの「物」で見せる
// 印：光る星の印・浮かぶ玉・黒い石板・チップの箱・結晶
// 中身：回路の脳・立体の網・層の積み重ね・言葉のかけらの流れ・考えの鎖
// ふるまい：増えるコピー・矢印の指し手・会話の画面・吹き出し・レンズの目
// たとえ：歯車・パズル・早送りボタン・つながる地球・伸びる枝
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。半透明なし。模様は面から3mm手前。文字は3Dに書かない。光は弱め（emissive 0.3 まで）
import React,{useMemo,useEffect} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';

export const AIK={BLUE:'#8fc3e8',BLUE2:'#4f86c6',NAVY:'#2f3b4c',CYAN:'#7fd0f0',VIOLET:'#9a86d8',GOLD:'#f2c14e',WHITE:'#f4f2ec',STAND:'#e9e6df',STAND2:'#c9c4ba',INK:'#2b2e34',STEEL:'#b9bfc7',IRON:'#6b727c',ORANGE:'#ef8a3a',GREEN:'#5fb36f',RED:'#d9483d'};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(x:number)=>{x=clamp01(x);return x*x*(3-2*x);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const M:React.FC<{c:string,r?:number,m?:number,e?:number,flat?:boolean}>=({c,r=0.6,m=0,e=0,flat=false})=><meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e?c:'#000000'} emissiveIntensity={e} flatShading={flat}/>;
const SK={userData:{allowSink:true}};
const FL={userData:{float:1,allowSink:true}};
const lerpC=(a:string,b:string,k:number)=>new THREE.Color(a).lerp(new THREE.Color(b),clamp01(k)).getStyle();
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{
  if(texCache[key])return texCache[key];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;texCache[key]=t;return t;};
const useGeo=<T extends THREE.BufferGeometry>(f:()=>T,deps:any[])=>{const g=useMemo(f,deps);useEffect(()=>()=>g.dispose(),[g]);return g;};
// 押し出し形：形を厚み d で押し出し、前後の面が z=±d/2 になるよう中央にそろえる
const extrude=(shape:THREE.Shape,d:number,bev=0.006)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:3,curveSegments:16});g.translate(0,0,-d/2);return g;};

// =====================================================================
// 1) 印
// =====================================================================
// 光る星の印：AIでよく使う4つの角の星。小さな星が2つ添う。宙に浮く印つき。t でゆっくり回る
const starShape=(R:number,r:number)=>{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/4;const rr=i%2?r:R;const x=Math.cos(a)*rr,y=Math.sin(a)*rr;
  if(i===0)s.moveTo(x,y);else{const pa=Math.PI/2+(i-0.5)*Math.PI/4;s.quadraticCurveTo(Math.cos(pa)*r*0.55,Math.sin(pa)*r*0.55,x,y);}}
  const pa=Math.PI/2+7.5*Math.PI/4;s.quadraticCurveTo(Math.cos(pa)*r*0.55,Math.sin(pa)*r*0.55,0,R);return s;};
export const Sparkle:React.FC<{at?:number[],s?:number,t?:number,color?:string,minis?:boolean}>=({at=[0,1,0],s=1,t=0,color=AIK.GOLD,minis=true})=>{
  const g=useGeo(()=>extrude(starShape(0.3,0.09),0.05,0.012),[]);
  return <group position={at as any} scale={s} userData={{float:1}}>
    <mesh geometry={g} rotation={[0,Math.sin(t*0.8)*0.5,0]} {...FL}><M c={color} r={0.35} e={0.18}/></mesh>
    {minis&&[[0.33,0.25,0.4],[-0.3,-0.22,0.3]].map(([x,y,k],i)=><mesh key={i} geometry={g} position={[x,y,0.03]} scale={k*(1+0.08*Math.sin(t*2+i*2))} rotation={[0,-Math.sin(t*0.8+i)*0.5,0]} {...FL}><M c={i?AIK.BLUE:color} r={0.35} e={0.15}/></mesh>)}
  </group>;};

// 浮かぶ玉：床の上に浮かぶ玉。上下にゆっくり揺れ、床の影が高さで変わる。小さな玉が3つまわる。宙に浮く印つき
export const FloatOrb:React.FC<{at?:number[],r?:number,h?:number,t?:number,color?:string,moons?:boolean}>=({at=[0,0,0],r=0.3,h=1.0,t=0,color=AIK.BLUE,moons=true})=>{
  const y=h+0.05*Math.sin(t*1.6);
  return <group position={at as any}>
    <Shade w={r*2.4} d={r*2.4} at={[0,0,0]} h={0.2} round o={0.3-0.08*(y-h+0.05)/0.1}/>
    <group position={[0,y,0]} userData={{float:1}}>
      <mesh {...FL}><sphereGeometry args={[r,48,32]}/><M c={color} r={0.25} e={0.12}/></mesh>
      {moons&&[0,1,2].map(i=>{const a=t*0.7+i*2.09;return <mesh key={i} position={[Math.cos(a)*r*1.6,Math.sin(a*1.3+i)*r*0.25,Math.sin(a)*r*1.6]} {...FL}><sphereGeometry args={[r*0.12,20,14]}/><M c={[AIK.GOLD,AIK.VIOLET,AIK.WHITE][i]} r={0.4}/></mesh>;})}
    </group>
  </group>;};

// 黒い石板：背の高い黒い板。前の面に細い縦の光の線（面から3mm）。glow 0〜1 で線が伸びる
export const Monolith:React.FC<{at?:number[],rotY?:number,h?:number,glow?:number}>=({at=[0,0,0],rotY=0,h=2.2,glow=1})=>{
  const W=h*0.42,D=h*0.1;const L=(h-0.3)*clamp01(glow);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.3} d={D*3} at={[0,0,0]} h={h} o={0.36}/>
    <RBox w={W+0.1} h={0.08} d={D+0.12} r={0.02} at={[0,0,0]} color="#3a3f48" shadow={false}/>
    <RBox w={W} h={h} d={D} r={0.03} at={[0,0.075,0]} color="#16181c" rough={0.35} shadow={false} sink/>
    {L>0.01&&<mesh position={[0,0.075+0.15+L/2,D/2+0.003]}><planeGeometry args={[0.018,L]}/><meshBasicMaterial color={AIK.CYAN}/></mesh>}
  </group>;};

// チップの箱：角の丸い金属の箱。上の面に小さな四角が格子に並び、t で明るさの波が流れる。四方に脚
export const ChipCube:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,color?:string}>=({at=[0,0,0],rotY=0,s=0.5,t=0,color=AIK.CYAN})=>{
  const N=6,H=s*0.32,P=s*0.11;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={s*1.4} d={s*1.4} at={[0,0,0]} h={H} o={0.34}/>
    {[0,1,2,3].map(k=>Array.from({length:5},(_,i)=>{const u=(i-2)*s*0.17;const a=k*Math.PI/2;const c=Math.cos(a),sn=Math.sin(a);const x=u*c-(s/2+P*0.4)*sn,z=u*sn+(s/2+P*0.4)*c;
      return <RBox key={k+'_'+i} w={0.025*s/0.5} h={H*0.45} d={P} r={0.004} at={[x,0,z]} rotY={-a} color={AIK.STEEL} shadow={false} sink/>;}))}
    <RBox w={s} h={H} d={s} r={0.03} at={[0,0.01,0]} color="#2b2f36" rough={0.4} shadow={false}/>
    <RBox w={s*0.84} h={0.02} d={s*0.84} r={0.01} at={[0,0.01+H-0.01,0]} color="#3a404a" rough={0.3} shadow={false} sink/>
    {Array.from({length:N*N},(_,i)=>{const x=(i%N-(N-1)/2)*s*0.12,z=(Math.floor(i/N)-(N-1)/2)*s*0.12;const k=0.5+0.5*Math.sin(t*2.2-(x+z)*14/s*0.5);
      return <mesh key={i} position={[x,0.01+H+0.01+0.003,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[s*0.085,s*0.085]}/><meshBasicMaterial color={lerpC('#33506a',color,k)}/></mesh>;})}
  </group>;};

// 結晶：六角の柱の上下がとがった石。小さな台に立つ。面ごとに色が変わる（平らな陰影）。t でゆっくり回る
export const Crystal:React.FC<{at?:number[],s?:number,t?:number,color?:string}>=({at=[0,0,0],s=1,t=0,color=AIK.VIOLET})=>{
  const R=0.16,Hc=0.3,Ht=0.2,Hb=0.12,B=0.12;
  return <group position={at as any} scale={s}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={0.5} round o={0.3}/>
    <mesh position={[0,B/2,0]}><cylinderGeometry args={[0.2,0.24,B,6]}/><M c="#3a3f48" r={0.5} flat/></mesh>
    <group position={[0,B,0]} rotation={[0,t*0.3,0]}>
      <mesh position={[0,Hb/2-0.01,0]} rotation={[Math.PI,0,0]} {...SK}><coneGeometry args={[R,Hb,6]}/><M c={color} r={0.2} flat e={0.08}/></mesh>
      <mesh position={[0,Hb+Hc/2-0.01,0]} {...SK}><cylinderGeometry args={[R,R,Hc,6]}/><M c={color} r={0.2} flat e={0.08}/></mesh>
      <mesh position={[0,Hb+Hc+Ht/2-0.01,0]} {...SK}><coneGeometry args={[R,Ht,6]}/><M c={lerpC(color,'#ffffff',0.25)} r={0.2} flat e={0.1}/></mesh>
    </group>
  </group>;};

// =====================================================================
// 2) 中身
// =====================================================================
// 回路の脳：でこぼこの玉を並べた左右の脳。下へ回路の線が伸び、台の上の点につながる。t で線の光が上へ流れる
export const BrainCircuit:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,t=0,color='#c3b4e6'})=>{
  const Y=0.36,BX=0.24,BY=0.16,BZ=0.2;
  // 脳の表面のでこぼこ：上半分に玉を散らす。まん中（左右の境）には置かず、みぞに見せる
  const bumps=useMemo(()=>{const out:number[][]=[];const N=90;for(let i=0;i<N;i++){const y=1-(i+0.5)/N*1.15,rr=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996;const x=Math.cos(a)*rr,z=Math.sin(a)*rr;
    if(Math.abs(x)<0.12||y<-0.1)continue;out.push([x*BX*0.97,y*BY*0.97,z*BZ*0.97,0.042+rnd(i*7)*0.014]);}return out;},[]);
  const traces=[[-0.2,0.08],[-0.1,0.12],[0.0,0.13],[0.1,0.12],[0.2,0.08],[-0.15,-0.1],[0.15,-0.1]];
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.75} d={0.55} at={[0,0,0]} h={0.5} o={0.28}/>
    <RBox w={0.66} h={0.05} d={0.46} r={0.015} at={[0,0,0]} color="#2f6b4f" shadow={false}/>
    <mesh position={[0,0.054,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.62,0.42]}/><meshStandardMaterial map={canvasTex('pcb',256,160,g=>{g.fillStyle='#2f6b4f';g.fillRect(0,0,256,160);g.strokeStyle='#d8b65a';g.lineWidth=3;
      for(let i=0;i<9;i++){const x=20+rnd(i)*216,y=20+rnd(i*3)*120;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rnd(i*5)-0.5)*80,y);g.lineTo(x+(rnd(i*5)-0.5)*80,y+(rnd(i*7)-0.5)*60);g.stroke();g.fillStyle='#d8b65a';g.beginPath();g.arc(x,y,5,0,7);g.fill();}})} roughness={0.6}/></mesh>
    <mesh position={[0,0.05+(Y-BY*0.6-0.05)/2,0]} {...SK}><cylinderGeometry args={[0.07,0.11,Y-BY*0.6-0.05+0.02,24]}/><M c="#3a3f48" r={0.5}/></mesh>
    {traces.map(([x,z],i)=>{const k=0.5+0.5*Math.sin(t*3-i*1.3);return <group key={i}>
      <Strut a={[x,0.055,z]} b={[x*0.35,0.2,z*0.35]} r={0.007} color={lerpC('#b08a3a',AIK.GOLD,k)}/>
      <mesh position={[x,0.062,z]} {...SK}><cylinderGeometry args={[0.016,0.016,0.016,12]}/><M c={AIK.GOLD} r={0.4} m={0.3}/></mesh></group>;})}
    <group position={[0,Y,0]}>
      <mesh scale={[BX,BY,BZ]} {...SK}><sphereGeometry args={[1,32,24]}/><M c={color} r={0.5}/></mesh>
      {bumps.map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]} {...SK}><sphereGeometry args={[r,14,10]}/><M c={color} r={0.5}/></mesh>)}
      <mesh position={[0,BY*0.15,0]} rotation={[0,0,0]} scale={[0.012,BY*0.9,BZ*0.92]} {...SK}><sphereGeometry args={[1,12,10]}/><M c={lerpC(color,'#3a3a5a',0.45)} r={0.6}/></mesh>
    </group>
  </group>;};

// 立体の網：宙に浮く点と線のかたまり（近い点どうしをつなぐ）。t で光の波が広がる。宙に浮く印つき
export const NodeGraph:React.FC<{at?:number[],r?:number,n?:number,t?:number,seed?:number,color?:string}>=({at=[0,1.2,0],r=0.5,n=26,t=0,seed=2,color=AIK.BLUE2})=>{
  const P=useMemo(()=>Array.from({length:n},(_,i)=>{const y=1-2*(i+0.5)/n,rr=Math.sqrt(1-y*y),a=i*2.39996+seed;const k=0.55+0.45*rnd(i*13+seed);return [Math.cos(a)*rr*r*k,y*r*k,Math.sin(a)*rr*r*k];}),[n,r,seed]);
  const E=useMemo(()=>{const e:number[][]=[];P.forEach((p,i)=>{const d=P.map((q,j)=>[j,(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2]).filter(x=>x[0]!==i).sort((a,b)=>a[1]-b[1]);
    for(let k=0;k<3;k++){const j=d[k][0];if(j>i)e.push([i,j]);}});return e;},[P]);
  const lit=(p:number[])=>0.5+0.5*Math.sin(t*2.5-Math.hypot(p[0],p[1],p[2])/r*5);
  return <group position={at as any} rotation={[0,t*0.15,0]} userData={{float:1}}>
    {E.map(([i,j],k)=><Strut key={k} a={P[i]} b={P[j]} r={0.005} color={lerpC('#9fb3c8',AIK.CYAN,(lit(P[i])+lit(P[j]))/2)} seg={6}/>)}
    {P.map((p,i)=><mesh key={i} position={p as any} {...FL}><sphereGeometry args={[0.03,16,12]}/><M c={lerpC(color,AIK.GOLD,lit(p))} r={0.4} e={0.1*lit(p)}/></mesh>)}
  </group>;};

// 層の積み重ね：角の丸い薄い板を柱で重ねる。t で明るい帯が下の層から上へ通る（考えが層を通る）
export const LayerStack:React.FC<{at?:number[],rotY?:number,n?:number,w?:number,gap?:number,t?:number}>=({at=[0,0,0],rotY=0,n=6,w=0.7,gap=0.16,t=0})=>{
  const T=0.04;const ph=(t*0.6)%1*(n+2)-1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.2} d={w*1.2} at={[0,0,0]} h={n*gap} o={0.32}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><Strut key={i} a={[x*w*0.42,0,z*w*0.42]} b={[x*w*0.42,n*gap,z*w*0.42]} r={0.012} color={AIK.STEEL}/>)}
    {Array.from({length:n},(_,i)=>{const k=Math.max(0,1-Math.abs(ph-i));return <RBox key={i} w={w} h={T} d={w} r={0.015} at={[0,0.03+i*gap,0]} color={lerpC(i%2?'#cdd8e4':'#b9c8d8',AIK.GOLD,k*0.9)} rough={0.5} shadow={false} sink/>;})}
  </group>;};

// 言葉のかけらの流れ：細長い台の上を、上に短い線のある小さな札（言葉のかけら）が流れる。t で動く
export const TokenStream:React.FC<{at?:number[],rotY?:number,len?:number,t?:number,n?:number}>=({at=[0,0,0],rotY=0,len=2.4,t=0,n=9})=>{
  const H=0.5,C=['#f7e27a','#b9cdef','#a9d8c4','#f5b7a8','#d9c8f0'];const gap=len/n;
  const mark=canvasTex('tokmark',64,40,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,64,40);g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(12,12,40,6);g.fillRect(12,24,26,6);});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len*1.05} d={0.5} at={[0,0,0]} h={H} o={0.28}/>
    {[-1,1].map(q=><RBox key={q} w={0.08} h={H-0.04} d={0.3} r={0.015} at={[q*(len/2-0.15),0,0]} color={AIK.STAND2} shadow={false} sink/>)}
    <RBox w={len} h={0.05} d={0.34} r={0.02} at={[0,H-0.05,0]} color={AIK.NAVY} shadow={false}/>
    {Array.from({length:n},(_,i)=>{const x=-len/2+((i*gap+t*0.3)%len);const e=Math.min(1,(x+len/2)/0.15,(len/2-x)/0.15);const sc=clamp01(e);if(sc<0.05)return null;
      return <group key={i} position={[x,H,0]} scale={[sc,sc,sc]}>
        <RBox w={0.16} h={0.05} d={0.2} r={0.018} at={[0,0,0]} color={C[i%5]} shadow={false}/>
        <mesh position={[0,0.053,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.12,0.075]}/><meshStandardMaterial map={mark} color={C[i%5]} roughness={0.8}/></mesh>
      </group>;})}
  </group>;};

// 考えの鎖：床に並んだ箱を鎖の輪でつなぐ。k 0〜1 で左の箱から順に明るくなる
export const ThoughtChain:React.FC<{at?:number[],rotY?:number,n?:number,gap?:number,k?:number}>=({at=[0,0,0],rotY=0,n=5,gap=0.5,k=1})=>{
  const S=0.26;
  return <group position={at as any} rotation={[0,rotY,0]}>
    {Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)*gap;const l=clamp01(k*n-i);return <group key={i}>
      <RBox w={S} h={S} d={S} r={0.04} at={[x,0,0]} color={lerpC('#c3ccd6',AIK.GOLD,l)} rough={0.45}/>
      {i<n-1&&[0,1].map(j=><mesh key={j} position={[x+S/2+(gap-S)*(0.3+j*0.4),S*0.55,0]} rotation={[j?Math.PI/2:0,0,0]} {...SK}><torusGeometry args={[(gap-S)*0.32,0.009,8,24]}/><M c={AIK.IRON} r={0.35} m={0.5}/></mesh>)}
    </group>;})}
  </group>;};

// =====================================================================
// 3) ふるまい
// =====================================================================
// 増えるコピー：小さな台と玉の組を格子に並べる。shown で1つずつ現れる（ぽんと出る）
export const CopyGrid:React.FC<{at?:number[],rotY?:number,rows?:number,cols?:number,gap?:number,shown?:number,color?:string}>=({at=[0,0,0],rotY=0,rows=3,cols=4,gap=0.42,shown=99,color=AIK.BLUE})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    {Array.from({length:rows*cols},(_,i)=>{const v=clamp01(shown-i);if(v<=0)return null;const sc=v<1?ease(v)*1.1-0.1*ease(v)*ease(v):1;const x=(i%cols-(cols-1)/2)*gap,z=(Math.floor(i/cols)-(rows-1)/2)*gap;
      return <group key={i} position={[x,0,z]} scale={[sc,sc,sc]}>
        <Shade w={0.24} d={0.24} at={[0,0,0]} h={0.3} round o={0.28}/>
        <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.08,0.1,0.14,24]}/><M c={AIK.STAND} r={0.5}/></mesh>
        <mesh position={[0,0.14+0.085,0]} {...SK}><sphereGeometry args={[0.09,28,20]}/><M c={color} r={0.25} e={0.08}/></mesh>
      </group>;})}
  </group>;

// 矢印の指し手：パソコンのマウスの矢印（白い矢印と黒いふち）。click 0〜1 で少し押しこむ。宙に浮く印つき
const cursorShape=(k=1)=>{const s=new THREE.Shape();const p=[[0,0],[0,-0.34],[0.085,-0.26],[0.14,-0.38],[0.19,-0.355],[0.135,-0.24],[0.24,-0.24]];s.moveTo(p[0][0]*k,p[0][1]*k);p.slice(1).forEach(q=>s.lineTo(q[0]*k,q[1]*k));s.lineTo(0,0);return s;};
export const Cursor3D:React.FC<{at?:number[],rotY?:number,s?:number,click?:number}>=({at=[0,1,0],rotY=0,s=1,click=0})=>{
  const gi=useGeo(()=>extrude(cursorShape(1),0.03,0.004),[]);const go=useGeo(()=>{const g=extrude(cursorShape(1),0.024,0.004);return g;},[]);
  const sc=1-0.08*clamp01(click);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s*sc} userData={{float:1}}>
    <mesh geometry={go} position={[-0.012,0.012,-0.012]} scale={[1.12,1.12,1]} {...FL}><M c={AIK.INK} r={0.5}/></mesh>
    <mesh geometry={gi} position={[0,0,0.004]} {...FL}><M c="#ffffff" r={0.4}/></mesh>
  </group>;};

// 会話の画面：台に立つ画面。左右に交互の吹き出し（文字の代わりに灰色の線）。shown で吹き出しが増え、最後に「…」の点が動く
export const ChatWindow:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,shown?:number,t?:number}>=({at=[0,0,0],rotY=0,w=0.9,h=1.1,shown=4,t=0})=>{
  const Y=0.62;const msgs=[{l:true,n:2},{l:false,n:1},{l:true,n:3},{l:false,n:2},{l:true,n:1}];
  const bar=canvasTex('chatbars',64,16,g=>{g.fillStyle='#ffffff';g.fillRect(0,0,64,16);});
  let y=Y+h-0.12;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*0.7} d={0.4} at={[0,0,0]} h={0.4} o={0.3}/>
    <RBox w={0.36} h={0.03} d={0.28} r={0.012} at={[0,0,0]} color={AIK.STEEL}/>
    <RBox w={0.07} h={Y} d={0.05} r={0.015} at={[0,0.03,-0.04]} color={AIK.STEEL} shadow={false} sink/>
    <RBox w={w} h={h} d={0.05} r={0.025} at={[0,Y,0]} color="#2b2f36" shadow={false}/>
    <mesh position={[0,Y+h/2,0.028]}><planeGeometry args={[w-0.05,h-0.05]}/><meshBasicMaterial color="#eef2f6"/></mesh>
    {msgs.map((m,i)=>{const v=clamp01(shown-i);const bh=0.05+m.n*0.045;const yy=y-bh/2;y-=bh+0.04;if(v<=0||y<Y+0.05)return null;const bw=w*(m.l?0.58:0.5);const x=m.l?-w/2+0.06+bw/2:w/2-0.06-bw/2;
      return <group key={i} position={[x,yy,0.031]} scale={[v,v,1]}>
        <mesh><planeGeometry args={[bw,bh]}/><meshBasicMaterial color={m.l?'#ffffff':'#cfe3f6'}/></mesh>
        {Array.from({length:m.n},(_,j)=><mesh key={j} position={[-bw/2+0.04+(bw-0.08)*(j===m.n-1&&m.n>1?0.32:0.45),bh/2-0.045-j*0.045,0.003]}><planeGeometry args={[(bw-0.08)*(j===m.n-1&&m.n>1?0.64:0.9),0.018]}/><meshBasicMaterial map={bar} color="#9aa3ad"/></mesh>)}
      </group>;})}
    {[0,1,2].map(i=>{const hop=Math.max(0,Math.sin(t*6-i*0.9))*0.012;return <mesh key={'d'+i} position={[-w/2+0.1+i*0.045,Y+0.08+hop,0.033]}><circleGeometry args={[0.013,16]}/><meshBasicMaterial color="#8a939c"/></mesh>;})}
  </group>;};

// 吹き出し：角の丸い吹き出しの形の板（しっぽつき）に、はねる3つの点。宙に浮く印つき。side=-1 でしっぽが左
export const ChatBubble3D:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,color?:string,side?:number}>=({at=[0,1.2,0],rotY=0,s=1,t=0,color='#ffffff',side=1})=>{
  const g=useGeo(()=>{const W=0.5,H=0.3,R=0.1;const sh=new THREE.Shape();sh.moveTo(-W/2+R,-H/2);sh.lineTo(side*0.06,-H/2);sh.lineTo(side*0.16,-H/2-0.1);sh.lineTo(side*0.14,-H/2);sh.lineTo(W/2-R,-H/2);
    sh.quadraticCurveTo(W/2,-H/2,W/2,-H/2+R);sh.lineTo(W/2,H/2-R);sh.quadraticCurveTo(W/2,H/2,W/2-R,H/2);sh.lineTo(-W/2+R,H/2);sh.quadraticCurveTo(-W/2,H/2,-W/2,H/2-R);sh.lineTo(-W/2,-H/2+R);sh.quadraticCurveTo(-W/2,-H/2,-W/2+R,-H/2);
    return extrude(sh,0.06,0.015);},[side]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{float:1}}>
    <mesh geometry={g} {...FL}><M c={color} r={0.4}/></mesh>
    {[0,1,2].map(i=><mesh key={i} position={[(i-1)*0.11,Math.max(0,Math.sin(t*6-i*0.9))*0.03,0.05]} {...FL}><sphereGeometry args={[0.03,16,12]}/><M c={AIK.BLUE2} r={0.4}/></mesh>)}
  </group>;};

// レンズの目：台の上の丸い入れ物に大きなレンズ（何重もの輪と暗いひとみ、光の点）。look で左右を見る。人の目の形にはしない
export const LensEye:React.FC<{at?:number[],rotY?:number,s?:number,look?:number,tilt?:number}>=({at=[0,0,0],rotY=0,s=1,look=0,tilt=0})=>{
  const Y=0.55,R=0.2;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={0.6} round o={0.3}/>
    <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.18,0.2,0.06,32]}/><M c="#3a3f48" r={0.5}/></mesh>
    <Strut a={[0,0.05,0]} b={[0,Y-R*0.8,0]} r={0.03} color={AIK.IRON}/>
    <group position={[0,Y,0]} rotation={[tilt,look,0]}>
      <mesh {...SK}><sphereGeometry args={[R,40,28]}/><M c={AIK.WHITE} r={0.35}/></mesh>
      <mesh position={[0,0,R*0.82]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[R*0.72,R*0.78,R*0.3,40]}/><M c="#2b2f36" r={0.4}/></mesh>
      {[0.66,0.5,0.36].map((k,i)=><mesh key={i} position={[0,0,R*0.97+0.004+i*0.006]}><ringGeometry args={[R*k-0.012,R*k,40]}/><meshBasicMaterial color={['#4a5260','#5b6676','#3f5f80'][i]}/></mesh>)}
      <mesh position={[0,0,R*0.97+0.005]}><circleGeometry args={[R*0.34,40]}/><meshStandardMaterial color="#1a2a3c" roughness={0.15} metalness={0.3}/></mesh>
      <mesh position={[0,0,R*0.97+0.024]}><circleGeometry args={[R*0.16,32]}/><meshBasicMaterial color="#0b1118"/></mesh>
      <mesh position={[R*0.12,R*0.12,R*0.97+0.03]}><circleGeometry args={[R*0.05,16]}/><meshBasicMaterial color="#ffffff"/></mesh>
    </group>
  </group>;};

// =====================================================================
// 4) たとえ
// =====================================================================
// 歯車：台の上に立つ3つのかみ合う歯車。t で回る（歯の数の比で回る速さが変わる）
const gearShape=(teeth:number,R:number)=>{const s=new THREE.Shape();const ri=R*0.82;for(let i=0;i<teeth*4;i++){const a=i/(teeth*4)*Math.PI*2;const r=(i%4===1||i%4===2)?R:ri;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y);}s.closePath();
  const h=new THREE.Path();h.absarc(0,0,R*0.22,0,Math.PI*2,true);s.holes.push(h);return s;};
export const Gears:React.FC<{at?:number[],rotY?:number,t?:number,colors?:string[]}>=({at=[0,0,0],rotY=0,t=0,colors=[AIK.GOLD,AIK.BLUE2,AIK.STEEL]})=>{
  const G=[{n:12,R:0.3,x:-0.3,y:0.62},{n:8,R:0.2,x:0.17,y:0.74},{n:10,R:0.25,x:0.25,y:0.33}];
  const gs=useMemo(()=>G.map(g=>extrude(gearShape(g.n,g.R),0.05,0.006)),[]);useEffect(()=>()=>gs.forEach(g=>g.dispose()),[gs]);
  const sp=[1,-12/8,-12/10];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.0} d={0.4} at={[0,0,0]} h={0.8} o={0.28}/>
    <RBox w={0.95} h={0.05} d={0.3} r={0.015} at={[0,0,0]} color="#3a3f48" shadow={false}/>
    <RBox w={0.85} h={0.95} d={0.03} r={0.015} at={[0,0.05,-0.07]} color="#4a505b" shadow={false}/>
    {G.map((g,i)=><group key={i} position={[g.x,g.y,0]}>
      <mesh position={[0,0,-0.03]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.03,0.03,0.08,16]}/><M c={AIK.IRON} r={0.4} m={0.4}/></mesh>
      <mesh geometry={gs[i]} rotation={[0,0,t*0.8*sp[i]+(i===1?0.2:i===2?0.15:0)]} {...SK}><M c={colors[i]} r={0.35} m={0.3}/></mesh>
    </group>)}
  </group>;};

// パズル：平らに置いた2つのピース。k 0〜1 で右のピースが左のピースにはまる（人の考えとAIが合う、などに）
const pieceShape=(tab:boolean)=>{const S=0.3,r=0.055;const s=new THREE.Shape();s.moveTo(-S/2,-S/2);s.lineTo(S/2,-S/2);s.lineTo(S/2,-r);
  if(tab)s.absarc(S/2+r*0.8,0,r,-Math.PI*0.8,Math.PI*0.8,false);else s.absarc(S/2-r*0.8,0,r,-Math.PI*0.2,-Math.PI*1.8,true);
  s.lineTo(S/2,S/2);s.lineTo(-S/2,S/2);s.lineTo(-S/2,-S/2);return s;};
export const PuzzleFit:React.FC<{at?:number[],rotY?:number,k?:number,colors?:string[]}>=({at=[0,0,0],rotY=0,k=1,colors=[AIK.ORANGE,AIK.BLUE2]})=>{
  const a=useGeo(()=>extrude(pieceShape(true),0.04,0.006),[]);const b=useGeo(()=>extrude(pieceShape(false),0.04,0.006),[]);
  const e=ease(k);const gap=0.25*(1-e);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.75+gap} d={0.4} at={[0,0,0]} h={0.05} o={0.28}/>
    <mesh geometry={a} position={[-0.15,0.026,0]} rotation={[-Math.PI/2,0,0]}><M c={colors[0]} r={0.5}/></mesh>
    <mesh geometry={b} position={[0.15+gap+0.0,0.026+0.06*Math.sin(Math.PI*e)*(1-e>0.001?1:0),0]} rotation={[-Math.PI/2,0,Math.PI]} userData={k<1?{float:1}:{}}><M c={colors[1]} r={0.5}/></mesh>
  </group>;};

// 早送りボタン：台の上の大きな丸いボタン。上の面に早送りの形（2つの三角）。press 0〜1 で沈む。rate で三角が明るくなる
export const FastForward:React.FC<{at?:number[],rotY?:number,s?:number,press?:number,rate?:number}>=({at=[0,0,0],rotY=0,s=1,press=0,rate=0})=>{
  const tri=useGeo(()=>{const sh=new THREE.Shape();sh.moveTo(-0.06,-0.07);sh.lineTo(0.06,0);sh.lineTo(-0.06,0.07);sh.lineTo(-0.06,-0.07);return extrude(sh,0.016,0.004);},[]);
  const B=0.12,P=0.07;const y=B+P*(1-0.6*clamp01(press));
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.3} round o={0.32}/>
    <mesh position={[0,B/2,0]}><cylinderGeometry args={[0.27,0.3,B,48]}/><M c="#3a3f48" r={0.5}/></mesh>
    <mesh position={[0,(B-0.01+y)/2,0]} {...SK}><cylinderGeometry args={[0.2,0.2,y-B+0.01,48]}/><M c={AIK.BLUE2} r={0.4}/></mesh>
    <mesh position={[0,y,0]} {...SK}><cylinderGeometry args={[0.21,0.21,0.02,48]}/><M c={AIK.BLUE2} r={0.35}/></mesh>
    {[-1,1].map(q=><mesh key={q} geometry={tri} position={[q*0.06,y+0.018,0]} rotation={[-Math.PI/2,0,0]} {...SK}><M c={lerpC(AIK.WHITE,AIK.GOLD,rate)} r={0.4} e={0.12*rate}/></mesh>)}
  </group>;};

// つながる地球：台の上の地球。陸の点を光の弧がつなぐ。t で弧の上を小さな玉が走る
export const GlobeNet:React.FC<{at?:number[],r?:number,t?:number,spin?:number}>=({at=[0,0,0],r=0.35,t=0,spin=0})=>{
  const Y=0.32+r;
  const tex=canvasTex('globenet',256,128,g=>{g.fillStyle='#6fa8d6';g.fillRect(0,0,256,128);g.fillStyle='#8cc58a';
    [[40,40,26,18],[70,80,14,24],[130,36,30,16],[150,70,16,20],[200,44,30,18],[214,92,14,10]].forEach(([x,y,w,h])=>{g.beginPath();g.ellipse(x,y,w,h,0.3,0,7);g.fill();});});
  const pts=[[0.3,0.9],[1.6,0.5],[2.6,1.0],[3.6,0.6],[4.9,1.1],[0.9,1.9]].map(([lon,lat])=>V(Math.cos(lon)*Math.sin(lat),Math.cos(lat),Math.sin(lon)*Math.sin(lat)));
  const arcs=useMemo(()=>[[0,1],[1,2],[2,3],[3,4],[0,5],[1,4]].map(([i,j])=>{const a=pts[i],b=pts[j];const P=Array.from({length:17},(_,k)=>{const u=k/16;return a.clone().lerp(b,u).normalize().multiplyScalar(r*(1+0.25*Math.sin(Math.PI*u)));});
    return {curve:new THREE.CatmullRomCurve3(P),geo:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),32,0.006,6,false)};}),[r]);
  useEffect(()=>()=>arcs.forEach(a=>a.geo.dispose()),[arcs]);
  return <group position={at as any}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.8} round o={0.3}/>
    <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.2,0.24,0.06,32]}/><M c="#3a3f48" r={0.5}/></mesh>
    <Strut a={[0,0.05,0]} b={[0,Y-r+0.02,0]} r={0.025} color={AIK.IRON}/>
    <group position={[0,Y,0]} rotation={[0.25,spin,0]}>
      <mesh {...SK}><sphereGeometry args={[r,48,32]}/><meshStandardMaterial map={tex} roughness={0.6}/></mesh>
      {pts.map((p,i)=><mesh key={i} position={p.clone().multiplyScalar(r) as any} {...SK}><sphereGeometry args={[0.018,12,10]}/><M c={AIK.GOLD} r={0.4} e={0.12}/></mesh>)}
      {arcs.map((a,i)=><group key={i}><mesh geometry={a.geo} {...SK}><M c={AIK.GOLD} r={0.4}/></mesh>
        <mesh position={a.curve.getPoint((t*0.35+i*0.17)%1) as any} {...SK}><sphereGeometry args={[0.014,10,8]}/><M c="#ffffff" r={0.3} e={0.2}/></mesh></group>)}
    </group>
  </group>;};

// 伸びる枝：台から枝が分かれて伸び、先に光る点がつく。k 0〜1 で根もとから順に伸びる（できることが増える、などに）
export const GrowthTree:React.FC<{at?:number[],rotY?:number,k?:number,seed?:number,s?:number}>=({at=[0,0,0],rotY=0,k=1,seed=1,s=1.6})=>{
  const segs=useMemo(()=>{const out:{a:number[],b:number[],d:number}[]=[];
    const grow=(a:number[],dir:THREE.Vector3,len:number,d:number,id:number)=>{const b=[a[0]+dir.x*len,a[1]+dir.y*len,a[2]+dir.z*len];out.push({a,b,d});if(d>=3)return;
      for(let j=0;j<2;j++){const ang=(j?1:-1)*(0.45+rnd(id*7+j)*0.3);const ax=V(Math.cos(id+j*2.1),0,Math.sin(id+j*2.1));const nd=dir.clone().applyAxisAngle(ax,ang).normalize();grow(b,nd,len*0.72,d+1,id*3+j+seed);}};
    grow([0,0.08,0],V(0,1,0),0.42,0,seed);return out;},[seed]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.9} d={0.9} at={[0,0,0]} h={1.0} round o={0.26}/>
    <mesh position={[0,0.04,0]}><cylinderGeometry args={[0.2,0.24,0.08,32]}/><M c="#3a3f48" r={0.5}/></mesh>
    {segs.map((sg,i)=>{const v=clamp01(k*4-sg.d);if(v<=0)return null;const b=[sg.a[0]+(sg.b[0]-sg.a[0])*v,sg.a[1]+(sg.b[1]-sg.a[1])*v,sg.a[2]+(sg.b[2]-sg.a[2])*v];
      return <group key={i}><Strut a={sg.a} b={b} r={0.028*Math.pow(0.72,sg.d)} color={lerpC('#7d8794',AIK.BLUE2,sg.d/3)}/>
        {sg.d===3&&v>=1&&<mesh position={b as any} {...SK}><sphereGeometry args={[0.035,14,10]}/><M c={AIK.GOLD} r={0.4} e={0.15}/></mesh>}</group>;})}
  </group>;};
