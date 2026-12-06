// AIの姿キット（HeroKit）：「アカツキ（暁の光球）」の系統の、かっこいいAIの姿。夜の空（Pilot の Sky）の上で使う主役用
// 人やロボットの姿にはしない。光の玉・輪・結晶・網・粒の群れで見せる。光は強くしすぎない（Glow の o は 0.3 まで）
// どれも中心が at（宙に浮く）。大きさはおよそ半径1。t は秒、power 0〜1 で力の強さ（明るさ・回る速さ・粒の数）
import React,{useMemo,useEffect} from 'react';
import * as THREE from 'three';

export const HERO={SUN:'#ffd9a0',SUN2:'#ff9a3a',CYAN:'#8fe0ff',BLUE:'#5f8cff',VIOLET:'#b49cff',GOLD:'#ffd27a',WHITE:'#f4f7ff',RED:'#ff6a5a',DARK:'#0b0f1c'};
const clamp01=(x:number)=>Math.max(0,Math.min(1,x));
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const useGeo=<T extends THREE.BufferGeometry>(f:()=>T,deps:any[])=>{const g=useMemo(f,deps);useEffect(()=>()=>g.dispose(),[g]);return g;};
const FL={userData:{float:1,allowSink:true,lintSkip:true}};
// 光のもや：加算で重ねる光（順番で見え方が変わらないのでちらつかない）。検査の対象外（lintSkip）
let _halo:THREE.Texture|null=null;
const haloTex=()=>{if(_halo)return _halo;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;const g=x.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);_halo=new THREE.CanvasTexture(c);return _halo;};
const Glow:React.FC<{r:number,color:string,o?:number}>=({r,color,o=0.5})=><mesh userData={{lintSkip:true,float:1}}><planeGeometry args={[r*2.6,r*2.6]}/><meshBasicMaterial map={haloTex()} color={color} transparent opacity={Math.min(0.85,o*1.5)} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>;
let _dot:THREE.Texture|null=null;
const dotTex=()=>{if(_dot)return _dot;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d')!;const g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.4,'rgba(255,255,255,0.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);_dot=new THREE.CanvasTexture(c);return _dot;};
// 光る粒の群れ（pts は位置の配列）
const Dots:React.FC<{pts:number[][],size?:number,color?:string,o?:number}>=({pts,size=0.05,color=HERO.WHITE,o=0.9})=>{
  const g=useGeo(()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(pts.flat(),3));return b;},[pts]);
  return <points geometry={g} {...FL}><pointsMaterial map={dotTex()} color={color} size={size} sizeAttenuation transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending}/></points>;};
// 線のかたまり（segs は [a,b] の組）
const Lines:React.FC<{segs:number[][][],color?:string,o?:number}>=({segs,color=HERO.CYAN,o=0.85})=>{
  const g=useGeo(()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(segs.flat(2),3));return b;},[segs]);
  return <lineSegments geometry={g} {...FL}><lineBasicMaterial color={color} transparent opacity={o}/></lineSegments>;};
const Ring:React.FC<{r:number,w?:number,color:string,rot?:number[],bead?:number,o?:number}>=({r,w=0.02,color,rot=[0,0,0],bead,o=1})=>
  <group rotation={rot as any}><mesh {...FL}><torusGeometry args={[r,w,8,128]}/><meshBasicMaterial color={color} transparent={o<1} opacity={o}/></mesh>
    {bead!==undefined&&<mesh position={[Math.cos(bead)*r,Math.sin(bead)*r,0]} {...FL}><sphereGeometry args={[w*3.2,14,10]}/><meshBasicMaterial color="#ffffff"/></mesh>}</group>;
const Back:React.FC<{children:any}>=({children})=><group position={[0,0,-0.6]}>{children}</group>;

// 1) 暁の光球（アカツキ）：小さな太陽。2本の輪がまわる。power で明るさ
export const DawnSun:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>
  <group position={at as any} scale={s}>
    <Back><Glow r={2.2} color="#ffb060" o={0.2*power}/><Glow r={1.25} color="#ffe2a0" o={0.28*power}/></Back>
    <mesh {...FL}><sphereGeometry args={[0.8,64,48]}/><meshStandardMaterial color={HERO.SUN} emissive={HERO.SUN2} emissiveIntensity={0.5+0.45*power} roughness={0.35}/></mesh>
    <Ring r={1.15} w={0.022} color="#ffe9c2" rot={[1.2,t*0.6,0.3]} bead={t*0.9}/>
    <Ring r={1.38} w={0.014} color="#ffc988" rot={[0.5,-t*0.45,1.1]} o={0.85}/>
  </group>;

// 2) 蒼の核：青い核のまわりを、向きのちがう3本の輪がジャイロのようにまわる
export const AzureCore:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>{
  const sp=0.4+0.6*power;
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.9} color="#4f8cff" o={0.2*power}/><Glow r={0.9} color="#bfe6ff" o={0.26*power}/></Back>
    <mesh {...FL}><sphereGeometry args={[0.45,48,32]}/><meshStandardMaterial color="#cfeaff" emissive="#4f9be0" emissiveIntensity={0.6+0.4*power} roughness={0.3}/></mesh>
    <mesh {...FL}><sphereGeometry args={[0.62,18,12]}/><meshStandardMaterial color="#3a5a8a" metalness={0.6} roughness={0.3} wireframe/></mesh>
    <group rotation={[t*0.7*sp,0,0]}><Ring r={0.95} w={0.03} color="#9fd4ff" rot={[0,Math.PI/2,0]} bead={t*1.3}/></group>
    <group rotation={[0,t*0.9*sp,0.5]}><Ring r={1.1} w={0.022} color="#6fa8ff" rot={[Math.PI/2,0,0]} bead={-t*1.1}/></group>
    <group rotation={[0.9,0,t*0.5*sp]}><Ring r={1.25} w={0.016} color="#d6ecff" bead={t*0.8}/></group>
  </group>;};

// 3) 黒い太陽（日食）：黒い玉のふちだけが光る。不気味な強さ。power でふちの光
export const EclipseSun:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color='#ffb070'})=>
  <group position={at as any} scale={s}>
    <Back><Glow r={1.75} color={color} o={0.3*power}/><Glow r={1.15} color="#fff1dc" o={0.26*power}/></Back>
    <mesh position={[0,0,-0.02]} {...FL}><ringGeometry args={[0.84,0.9+0.03*Math.sin(t*1.3),96]}/><meshBasicMaterial color="#fff4e2"/></mesh>
    <mesh {...FL}><sphereGeometry args={[0.85,64,48]}/><meshStandardMaterial color="#05060a" roughness={0.4} metalness={0.2}/></mesh>
    {Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2+t*0.08;const L=0.25+0.2*rnd(i)+0.08*Math.sin(t*1.5+i);
      return <mesh key={i} position={[Math.cos(a)*(0.9+L/2),Math.sin(a)*(0.9+L/2),-0.05]} rotation={[0,0,a-Math.PI/2]} {...FL}><planeGeometry args={[0.012,L]}/><meshBasicMaterial color={color} transparent opacity={0.6*power}/></mesh>;})}
  </group>;

// 4) 結晶の心臓：宙に浮く多面体の結晶。まわりを小さなかけらが回る
export const CrystalHeart:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color='#9fe6ff'})=>
  <group position={at as any} scale={s}>
    <Back><Glow r={1.7} color={color} o={0.28*power}/></Back>
    <mesh rotation={[0.3,t*0.4,0]} scale={[0.62,0.95,0.62]} {...FL}><octahedronGeometry args={[1,0]}/><meshStandardMaterial color={color} emissive="#2f6fc0" emissiveIntensity={0.5+0.5*power} roughness={0.15} metalness={0.3} flatShading/></mesh>
    {Array.from({length:9},(_,i)=>{const a=t*0.5+i/9*Math.PI*2;const r=1.05+0.15*rnd(i);const y=(rnd(i*3)-0.5)*0.9;
      return <mesh key={i} position={[Math.cos(a)*r,y+0.05*Math.sin(t*2+i),Math.sin(a)*r]} rotation={[t+i,t*0.7+i,0]} scale={0.07+0.05*rnd(i*7)} {...FL}><octahedronGeometry args={[1,0]}/><meshStandardMaterial color={i%3?color:HERO.VIOLET} emissive="#3f7fb0" emissiveIntensity={0.3} flatShading/></mesh>;})}
  </group>;

// 5) 正二十面体のかご：光る核を、線の二十面体が2重に包む（外と内が逆に回る）
export const IcoCage:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>{
  const segs=useMemo(()=>{const g=new THREE.IcosahedronGeometry(1,0);const e=new THREE.EdgesGeometry(g);const p=e.attributes.position.array as Float32Array;const out:number[][][]=[];for(let i=0;i<p.length;i+=6)out.push([[p[i],p[i+1],p[i+2]],[p[i+3],p[i+4],p[i+5]]]);g.dispose();e.dispose();return out;},[]);
  const verts=useMemo(()=>{const g=new THREE.IcosahedronGeometry(1,0);const p=g.attributes.position.array as Float32Array;const m=new Map<string,number[]>();for(let i=0;i<p.length;i+=3)m.set([p[i],p[i+1],p[i+2]].map(v=>v.toFixed(3)).join(),[p[i],p[i+1],p[i+2]]);g.dispose();return [...m.values()];},[]);
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.6} color="#6fd0ff" o={0.18*power}/></Back>
    <mesh {...FL}><sphereGeometry args={[0.35,40,28]}/><meshStandardMaterial color="#e8fbff" emissive="#6fd0ff" emissiveIntensity={0.7*power+0.3}/></mesh>
    <group rotation={[0.4,t*0.35,0.2]}><Lines segs={segs} color="#8fe0ff"/>{verts.map((v,i)=><mesh key={i} position={v as any} {...FL}><sphereGeometry args={[0.03,10,8]}/><meshBasicMaterial color="#e8fbff"/></mesh>)}</group>
    <group rotation={[-0.3,-t*0.5,0]} scale={0.62}><Lines segs={segs} color="#b49cff" o={0.8}/></group>
  </group>;};

// 6) 四次元の立方体：外と内の立方体の線と、角どうしをつなぐ線。ゆっくり回り、内の箱が脈打つ
export const Tesseract:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>{
  const k=0.45+0.08*Math.sin(t*1.6);
  const segs=useMemo(()=>{const C=[-1,1];const pts:number[][]=[];C.forEach(x=>C.forEach(y=>C.forEach(z=>pts.push([x,y,z]))));const E:number[][][]=[];
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){const d=pts[i].filter((v,q)=>v!==pts[j][q]).length;if(d===1){E.push([pts[i].map(v=>v*0.8),pts[j].map(v=>v*0.8)]);E.push([pts[i].map(v=>v*0.8*k),pts[j].map(v=>v*0.8*k)]);}}
    pts.forEach(p=>E.push([p.map(v=>v*0.8),p.map(v=>v*0.8*k)]));return E;},[k]);
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.5} color="#5fe0d0" o={0.16*power}/></Back>
    <group rotation={[0.5+t*0.12,t*0.3,0.2]}><Lines segs={segs} color="#7ff0e0"/>
      <mesh {...FL}><boxGeometry args={[0.8*k*0.8,0.8*k*0.8,0.8*k*0.8]}/><meshStandardMaterial color="#d8fff8" emissive="#3fd0c0" emissiveIntensity={0.5*power+0.2} roughness={0.3}/></mesh></group>
  </group>;};

// 7) 粒の群れ：数百の光の粒が玉の形をつくって流れる（群れの知能）。power で粒が増える
export const Swarm:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color=HERO.CYAN})=>{
  const N=Math.round(160+340*power);
  const pts=useMemo(()=>Array.from({length:N},(_,i)=>{const y=1-2*(i+0.5)/N,rr=Math.sqrt(1-y*y),a=i*2.39996+t*(0.25+0.3*rnd(i))*(i%2?1:-1);const r=0.85+0.18*Math.sin(t*1.3+i*0.7);
    return [Math.cos(a)*rr*r,y*r,Math.sin(a)*rr*r];}),[N,Math.round(t*30)]);
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.3} color={color} o={0.12*power}/></Back>
    <Dots pts={pts} size={0.06} color={color}/>
    <mesh {...FL}><sphereGeometry args={[0.18,24,18]}/><meshBasicMaterial color="#ffffff"/></mesh>
  </group>;};

// 8) 銀河の核：明るい核のまわりに、渦を巻く粒の円盤
export const GalaxyCore:React.FC<{at?:number[],s?:number,t?:number,power?:number,tilt?:number,dot?:number}>=({at=[0,0,0],s=1,t=0,power=1,tilt=1.1,dot=1})=>{
  const arms=useMemo(()=>{const A:number[][]=[],B:number[][]=[];for(let i=0;i<600;i++){const arm=i%3;const d=Math.pow(rnd(i*3),0.7)*1.3+0.15;const a=arm*2.09+d*2.4+(rnd(i*7)-0.5)*0.5;const y=(rnd(i*11)-0.5)*0.08*(1.4-d);
    (rnd(i*13)>0.75?B:A).push([Math.cos(a)*d,y,Math.sin(a)*d]);}return {A,B};},[]);
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.0} color="#ffe2b0" o={0.3*power}/></Back>
    <group rotation={[tilt,0,0.2]}><group rotation={[0,-t*0.25,0]}><Dots pts={arms.A} size={0.045*dot} color="#9fc8ff"/><Dots pts={arms.B} size={0.06*dot} color="#ffd9a0"/></group></group>
    <mesh {...FL}><sphereGeometry args={[0.2,32,24]}/><meshStandardMaterial color="#fff2d8" emissive="#ffb060" emissiveIntensity={0.9}/></mesh>
  </group>;};

// 9) 光のらせん：縦の軸のまわりを2本の粒の列がらせんにのぼる。てっぺんに光の玉
export const LightHelix:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>{
  const N=40,H=2.0;
  return <group position={at as any} scale={s}>
    <group position={[0,H/2+0.15,0]}><Back><Glow r={0.7} color="#bfe6ff" o={0.25*power}/></Back>
      <mesh {...FL}><sphereGeometry args={[0.16,28,20]}/><meshBasicMaterial color="#f2fbff"/></mesh></group>
    {Array.from({length:N},(_,i)=>{const y=-H/2+i/(N-1)*H;const a=i*0.42+t*1.2;return <group key={i}>
      {[0,1].map(q=>{const aa=a+q*Math.PI;return <mesh key={q} position={[Math.cos(aa)*0.42,y,Math.sin(aa)*0.42]} {...FL}><sphereGeometry args={[0.04,12,10]}/><meshBasicMaterial color={q?'#8fe0ff':'#b49cff'}/></mesh>;})}
      {i%3===0&&<mesh position={[0,y,0]} rotation={[0,-a,Math.PI/2]} {...FL}><cylinderGeometry args={[0.006,0.006,0.84,6]}/><meshBasicMaterial color="#6f86b8"/></mesh>}
    </group>;})}
  </group>;};

let _gate:THREE.Texture|null=null;
const gateTex=()=>{if(_gate)return _gate;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d')!;const g=x.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'#eaf6ff');g.addColorStop(0.25,'#7fc4ee');g.addColorStop(0.7,'#1c3a66');g.addColorStop(1,'#08142a');x.fillStyle=g;x.fillRect(0,0,256,256);
  x.strokeStyle='rgba(200,230,255,0.25)';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();for(let k=0;k<=60;k++){const a=k/60*Math.PI*1.5+i*1.26;const r=20+k*1.7;const px=128+Math.cos(a)*r,py=128+Math.sin(a)*r;k?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}
  _gate=new THREE.CanvasTexture(c);_gate.colorSpace=THREE.SRGBColorSpace;return _gate;};
// 10) 光の門：縦に立つ大きな輪。内側に光の面、輪のまわりに目盛り。power で内側が明るい
export const HaloGate:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color='#8fd8ff'})=>
  <group position={at as any} scale={s}>
    <mesh position={[0,0,-0.03]} rotation={[0,0,t*0.2]} {...FL}><circleGeometry args={[1.0,96]}/><meshBasicMaterial map={gateTex()} color={new THREE.Color('#5a6a88').lerp(new THREE.Color('#ffffff'),0.5*power).getStyle()}/></mesh>
    <Back><Glow r={1.25} color={color} o={0.22*power}/></Back>
    <mesh {...FL}><torusGeometry args={[1.02,0.06,16,128]}/><meshStandardMaterial color="#c9d6f0" metalness={0.7} roughness={0.25}/></mesh>
    <Ring r={1.18} w={0.012} color={color}/>
    {Array.from({length:48},(_,i)=>{const a=i/48*Math.PI*2+t*0.1;const L=i%4?0.05:0.1;return <mesh key={i} position={[Math.cos(a)*(1.25+L/2),Math.sin(a)*(1.25+L/2),0]} rotation={[0,0,a-Math.PI/2]} {...FL}><planeGeometry args={[0.012,L]}/><meshBasicMaterial color="#dfefff"/></mesh>;})}
    <group rotation={[0,0,-t*0.3]}>{[0,1,2].map(i=><mesh key={i} position={[Math.cos(i*2.09)*0.55,Math.sin(i*2.09)*0.55,0.01]} {...FL}><circleGeometry args={[0.05,20]}/><meshBasicMaterial color="#ffffff"/></mesh>)}</group>
  </group>;

// 11) 光の曼荼羅：重なった多角形の線が、層ごとに逆向きに回る（正面から見せる）
export const Mandala:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color=HERO.GOLD})=>{
  const poly=(n:number,r:number,off=0)=>Array.from({length:n},(_,i)=>{const a=off+i/n*Math.PI*2,b=off+(i+1)/n*Math.PI*2;return [[Math.cos(a)*r,Math.sin(a)*r,0],[Math.cos(b)*r,Math.sin(b)*r,0]];});
  const star=(n:number,r:number,step:number)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,b=(i+step)/n*Math.PI*2;return [[Math.cos(a)*r,Math.sin(a)*r,0],[Math.cos(b)*r,Math.sin(b)*r,0]];});
  const L1=useMemo(()=>[...poly(6,1.0),...star(6,1.0,2)],[]),L2=useMemo(()=>[...poly(12,0.75),...star(12,0.75,5)],[]),L3=useMemo(()=>[...poly(3,0.45),...poly(3,0.45,Math.PI)],[]);
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.3} color="#ffc070" o={0.16*power}/></Back>
    <group rotation={[0,0,t*0.15]}><Lines segs={L1} color={color}/></group>
    <group rotation={[0,0,-t*0.25]}><Lines segs={L2} color="#ffe6b0" o={0.8}/></group>
    <group rotation={[0,0,t*0.4]}><Lines segs={L3} color="#ffffff"/></group>
    <Ring r={1.12} w={0.01} color={color}/>
    <mesh {...FL}><circleGeometry args={[0.12,32]}/><meshBasicMaterial color="#fff6e0"/></mesh>
  </group>;};

// 12) 波の玉：緯度の輪を積んだ玉。輪の大きさが波のように揺れる（声・考えが響く）
export const WaveSphere:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color='#7fd0f0'})=>{
  const N=22;
  return <group position={at as any} scale={s} rotation={[0.08,t*0.2,0]}>
    <Back><Glow r={1.3} color={color} o={0.14*power}/></Back>
    {Array.from({length:N},(_,i)=>{const th=(i+0.5)/N*Math.PI;const y=Math.cos(th);const r=Math.sin(th)*(1+0.12*power*Math.sin(t*3-i*0.6));
      return <mesh key={i} position={[0,y,0]} rotation={[Math.PI/2,0,0]} {...FL}><torusGeometry args={[r,0.008,6,96]}/><meshBasicMaterial color={new THREE.Color(color).lerp(new THREE.Color('#ffffff'),0.5+0.5*Math.sin(t*3-i*0.6)).getStyle()}/></mesh>;})}
  </group>;};

// 13) 三つの核：3つの光の玉が光の線でつながり、三角をつくってまわる（いくつものAIが手を組む）
export const TriCore:React.FC<{at?:number[],s?:number,t?:number,power?:number}>=({at=[0,0,0],s=1,t=0,power=1})=>{
  const C=['#ffd9a0','#8fe0ff','#b49cff'];const P=[0,1,2].map(i=>{const a=t*0.4+i*2.094;return [Math.cos(a)*0.85,Math.sin(a*1.0)*0.12+(i-1)*0.0,Math.sin(a)*0.85];});
  return <group position={at as any} scale={s} rotation={[0.35,0,0]}>
    <Back><Glow r={1.5} color="#9fb8ff" o={0.14*power}/></Back>
    <Lines segs={[[P[0],P[1]],[P[1],P[2]],[P[2],P[0]],[P[0],[0,0,0]],[P[1],[0,0,0]],[P[2],[0,0,0]]]} color="#dfe8ff" o={0.7}/>
    {P.map((p,i)=><group key={i} position={p as any}><mesh {...FL}><sphereGeometry args={[0.26,40,28]}/><meshStandardMaterial color={C[i]} emissive={C[i]} emissiveIntensity={0.45+0.35*power} roughness={0.3}/></mesh>
      <Ring r={0.38} w={0.01} color={C[i]} rot={[Math.PI/2+0.3*i,t*0.8,0]}/></group>)}
    <mesh {...FL}><sphereGeometry args={[0.08,20,14]}/><meshBasicMaterial color="#ffffff"/></mesh>
  </group>;};

// 14) 光のふちの石板：黒い石板のふちが光り、足もとに光がたまる（夜の場面用）。at は石板の中心
export const EdgeMonolith:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color='#8fe0ff'})=>{
  const W=0.8,H=1.9,D=0.18;const k=clamp01(power);
  const e=[[-W/2,-H/2],[W/2,-H/2],[W/2,H/2],[-W/2,H/2]];
  const segs=e.map((p,i)=>{const q=e[(i+1)%4];return [[p[0],p[1],D/2+0.004],[q[0],q[1],D/2+0.004]];});
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.6} color={color} o={0.22*k}/></Back>
    <mesh {...FL}><boxGeometry args={[W,H,D]}/><meshStandardMaterial color="#07090e" roughness={0.3} metalness={0.4}/></mesh>
    {segs.map(([a,b],i)=>{const hor=Math.abs(a[1]-b[1])<1e-6;return <mesh key={i} position={[(a[0]+b[0])/2,(a[1]+b[1])/2,D/2+0.004]} {...FL}><planeGeometry args={hor?[W+0.02,0.022]:[0.022,H+0.02]}/><meshBasicMaterial color={new THREE.Color('#3a5068').lerp(new THREE.Color(color),k).getStyle()}/></mesh>;})}
    <group position={[0,-H/2,0]}><Glow r={0.6} color={color} o={0.25*k}/></group>
    <mesh position={[0,-H/2+(H-0.2)*((t*0.25)%1)+0.1,D/2+0.004]} {...FL}><planeGeometry args={[W-0.06,0.01]}/><meshBasicMaterial color={color}/></mesh>
  </group>;};

// 15) 開く結晶の花：光の核から、細長い結晶が花びらのように開く。power で開く
export const ShardBloom:React.FC<{at?:number[],s?:number,t?:number,power?:number,color?:string}>=({at=[0,0,0],s=1,t=0,power=1,color='#b49cff'})=>{
  const N=12;const open=clamp01(power);
  return <group position={at as any} scale={s}>
    <Back><Glow r={1.4} color={color} o={0.18*open}/></Back>
    <group rotation={[0.75,t*0.2,0]}>
    <mesh {...FL}><sphereGeometry args={[0.22,32,24]}/><meshStandardMaterial color="#f6f0ff" emissive={color} emissiveIntensity={0.8}/></mesh>
    {Array.from({length:N},(_,i)=>{const a=i/N*Math.PI*2;const up=i%2?0.5:-0.2;const tilt=(1-open)*0.2+open*(Math.PI/2-0.3+up*0.4);
      return <group key={i} rotation={[0,a,0]}><group rotation={[0,0,-tilt]}><mesh position={[0,0.55,0]} scale={[0.09,0.5,0.09]} {...FL}><octahedronGeometry args={[1,0]}/><meshStandardMaterial color={i%3?color:'#9fe6ff'} emissive="#5a3fb0" emissiveIntensity={0.3} flatShading roughness={0.2}/></mesh></group></group>;})}
  </group></group>;};
