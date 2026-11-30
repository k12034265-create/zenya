import React,{useMemo,useContext} from 'react';
export const SizeCtx=React.createContext<{width:number;height:number}|null>(null);
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame,interpolate,Easing,useVideoConfig,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import scenes from './scenes.json';
export const FPS=30; export const GAP=14;
export const frames=(d:number)=>Math.ceil(d*FPS);
export const SERIF='"Noto Serif CJK JP","Noto Serif JP","Hiragino Mincho ProN",serif'; export const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
export const rnd=(seed:number)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};};
export const ease=(f:number,a:number,b:number,from=0,to=1)=>interpolate(f,[a,b],[from,to],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});

export const Sky:React.FC=()=>{
  const f=useCurrentFrame();
  const stars=useMemo(()=>{const r=rnd(42);return Array.from({length:170},()=>({x:r()*100,y:r()*100,s:1+r()*2.6,o:.25+r()*.6,p:r()*6}));},[]);
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 62%, #16295a 0%, #091230 45%, #02040d 100%)'}}>
    {stars.map((s,i)=><div key={i} style={{position:'absolute',left:`${s.x}%`,top:`${s.y}%`,width:s.s,height:s.s,borderRadius:9,background:'#dfe9ff',opacity:s.o*(0.75+0.25*Math.sin(f/18+s.p))}}/>)}
  </AbsoluteFill>;
};
export const breakLine=(t:string)=>{ if(t.length<=25) return [t]; const mid=t.length/2; const ok=(i:number)=>!'」』）、。？！'.includes(t[i]); let best=-1,bd=1e9; for(let i=4;i<t.length-4;i++){ const a=t[i-1]; if(('、。？！」』'.includes(a)||t[i]==='「'||t[i]==='『')&&ok(i)){const d=Math.abs(i-mid); if(d<bd){bd=d;best=i;}} } if(best<0||bd>t.length*0.3){ best=Math.round(mid); } return [t.slice(0,best),t.slice(best)]; };
export const Sub:React.FC<{text:string;dur:number}>=({text,dur})=>{
  const f=useCurrentFrame();
  const parts=useMemo(()=>{const p0=text.split(/(?<=。)/).filter(Boolean);const p:string[]=[];for(const x of p0){if(x.length<=44){p.push(x);continue;}const q=x.split(/(?<=、)/);let c='';for(const y of q){if((c+y).length<=36){c+=y;}else{if(c)p.push(c);c=y;}}if(c)p.push(c);}const out:string[]=[];let cur='';for(const x of p){if((cur+x).length<=46){cur+=x;}else{if(cur)out.push(cur);cur=x;}}if(cur)out.push(cur);return out;},[text]);
  const total=parts.reduce((a,p)=>a+p.length,0);let acc=0;const tf=frames(dur);let show=parts[parts.length-1];
  for(const p of parts){const end=acc+p.length;if(f<(end/total)*tf){show=p;break;}acc=end;}
  const lines=breakLine(show);
  const sh='0 0 6px #000,0 0 6px #000,0 0 14px #000,3px 3px 0 #000,-3px 3px 0 #000,3px -3px 0 #000,-3px -3px 0 #000';
  return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center'}}>
    <div style={{position:'absolute',bottom:0,left:0,right:0,height:360,background:'linear-gradient(to top, rgba(0,0,0,.85) 0%, rgba(0,0,0,.6) 55%, rgba(0,0,0,0) 100%)'}}/>
    <div style={{position:'relative',zIndex:2,marginBottom:64,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:Math.min(58,Math.floor(1700/Math.max(...lines.map(l=>l.length)))),lineHeight:1.4,color:'#fff',textShadow:sh,letterSpacing:2,whiteSpace:'nowrap'}}>{lines.map((l,i)=><div key={i}>{l}</div>)}</div>
  </AbsoluteFill>;
};
export const Chrome:React.FC<{label:string;tag:string}>=({label,tag})=>(<AbsoluteFill>
  <div style={{position:'absolute',left:54,top:44,fontFamily:SANS,fontWeight:700,fontSize:30,color:'#cfe0ff',letterSpacing:4,padding:'8px 20px',border:'2px solid rgba(207,224,255,.55)',borderRadius:8,background:'rgba(6,12,30,.55)'}}>{label}</div>
  {tag?<div style={{position:'absolute',right:54,top:44,fontFamily:SANS,fontWeight:900,fontSize:28,letterSpacing:4,padding:'8px 22px',borderRadius:8,color:tag==='FACT'?'#04122b':'#fff',background:tag==='FACT'?'#ffd84a':'rgba(120,150,255,.35)',border:tag==='FACT'?'none':'2px solid rgba(190,205,255,.7)'}}>{tag}</div>:null}
</AbsoluteFill>);

// ---------- 3D parts ----------
export const useTex=(file:string)=>{
  const [tex,setTex]=React.useState<THREE.Texture|null>(null);
  const [h]=React.useState(()=>delayRender('tex '+file));
  React.useEffect(()=>{new THREE.TextureLoader().load(staticFile(file),(t)=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;setTex(t);continueRender(h);},undefined,()=>continueRender(h));},[]);
  return tex;
};
const atmoMat=(color:string,power:number,intensity:number)=>new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
  uniforms:{c:{value:new THREE.Color(color)},p:{value:power},k:{value:intensity}},
  vertexShader:'varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:'uniform vec3 c; uniform float p; uniform float k; varying vec3 vN; void main(){ float a=pow(clamp(0.72-dot(vN,vec3(0.0,0.0,1.0)),0.0,1.0),p)*k; gl_FragColor=vec4(c,1.0)*a; }'});
const rimMat=()=>new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
  uniforms:{c:{value:new THREE.Color('#5fa0ff')}},
  vertexShader:'varying vec3 vN; void main(){ vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader:'uniform vec3 c; varying vec3 vN; void main(){ float a=pow(1.0-abs(dot(vN,vec3(0.0,0.0,1.0))),3.2)*0.9; gl_FragColor=vec4(c,1.0)*a; }'});
export const Globe:React.FC<{f:number;scale?:number;y?:number;lon?:number;spin?:number}>=({f,scale=1,y=0,lon=138,spin=0.0035})=>{
  const tex=useTex('earth_night.jpg');
  const atmo=useMemo(()=>atmoMat('#4f8dff',4.2,1.0),[]); const rim=useMemo(()=>rimMat(),[]);
  const rotY=-(lon+90)*Math.PI/180+f*spin;
  return <group position={[0,y,0]} scale={scale}>
    <group rotation={[0.42,0,0]}><group rotation={[0,rotY,0]}>
      <mesh><sphereGeometry args={[2,128,128]}/>{tex?<meshBasicMaterial map={tex} toneMapped={false}/>:<meshBasicMaterial color="#050814"/>}</mesh>
      {tex&&<mesh scale={1.001}><sphereGeometry args={[2,128,128]}/><meshBasicMaterial map={tex} transparent opacity={1} blending={THREE.AdditiveBlending} toneMapped={false}/></mesh>}
      {tex&&<mesh scale={1.002}><sphereGeometry args={[2,128,128]}/><meshBasicMaterial map={tex} transparent opacity={0.6} blending={THREE.AdditiveBlending} toneMapped={false}/></mesh>}
    </group></group>
    <mesh scale={1.003} material={rim}><sphereGeometry args={[2,96,96]}/></mesh>
    <mesh scale={1.16} material={atmo}><sphereGeometry args={[2,96,96]}/></mesh>
  </group>;
};
export const Clock:React.FC<{f:number;hour:number;lit?:number;z?:number;scale?:number;q?:boolean}>=({f,hour,lit=0,z=0,scale=1})=>{
  const ticks=Array.from({length:24},(_,i)=>i);
  return <group position={[0,0,z]} scale={scale}>
    <mesh><torusGeometry args={[3,0.045,16,160]}/><meshBasicMaterial color="#eaf2ff"/></mesh>
    <mesh><torusGeometry args={[3.18,0.012,8,160]}/><meshBasicMaterial color="#8fb4ff" transparent opacity={.7}/></mesh>
    {ticks.map(i=>{const a=Math.PI/2-(i/24)*Math.PI*2;const big=i%6===0;const on=i<lit;const r=2.72;return <mesh key={i} position={[Math.cos(a)*r,Math.sin(a)*r,0]} rotation={[0,0,a]}><boxGeometry args={[big?0.34:0.2,big?0.07:0.045,0.04]}/><meshBasicMaterial color={on?'#ffd84a':'#eaf2ff'} transparent opacity={on?1:(big?0.95:0.6)}/></mesh>;})}
    <group rotation={[0,0,-(hour/24)*Math.PI*2]}><mesh position={[0,1.15,0]}><boxGeometry args={[0.07,2.3,0.05]}/><meshBasicMaterial color="#ffffff"/></mesh></group>
    <mesh><circleGeometry args={[0.12,32]}/><meshBasicMaterial color="#ffffff"/></mesh>
  </group>;
};
export const Cross:React.FC<{s:number}>=({s})=>(<group scale={s}><mesh position={[0,0,-0.05]}><circleGeometry args={[1.3,32]}/><meshBasicMaterial color="#ff3b3b" transparent opacity={.14}/></mesh><mesh rotation={[0,0,Math.PI/4]}><boxGeometry args={[2.6,0.22,0.1]}/><meshBasicMaterial color="#ff3b3b"/></mesh><mesh rotation={[0,0,-Math.PI/4]}><boxGeometry args={[2.6,0.22,0.1]}/><meshBasicMaterial color="#ff3b3b"/></mesh></group>);
export const Poly:React.FC<{f:number;pos?:[number,number,number];s?:number;col?:string}>=({f,pos=[0,0,0],s=1,col='#9fe4ff'})=>(<group position={pos} scale={s} rotation={[f*0.012,f*0.02,0]}>
  <mesh><icosahedronGeometry args={[1,0]}/><meshStandardMaterial color="#dff6ff" emissive={col} emissiveIntensity={0.9} flatShading roughness={.3}/></mesh>
  <mesh scale={1.02}><icosahedronGeometry args={[1,0]}/><meshBasicMaterial color="#ffffff" wireframe/></mesh>
  <mesh scale={1.5}><sphereGeometry args={[1,24,24]}/><meshBasicMaterial color={col} transparent opacity={.12}/></mesh>
</group>);
export const Human:React.FC<{pos:[number,number,number];s?:number;shirt?:string;rot?:number;walk?:number}>=({pos,s=1,shirt='#f1ead9',rot=0,walk=0})=>{
  const bob=walk?Math.abs(Math.sin(walk))*0.035:0;
  return <group position={[pos[0],pos[1]+bob*s,pos[2]]} scale={s} rotation={[0,rot,0]}>
    <mesh position={[0,0.36,0]}><capsuleGeometry args={[0.17,0.4,8,16]}/><meshStandardMaterial color="#5d6c96" roughness={.8}/></mesh>
    <mesh position={[0,0.9,0]}><capsuleGeometry args={[0.215,0.34,8,16]}/><meshStandardMaterial color={shirt} roughness={.7}/></mesh>
    <mesh position={[0,1.44,0]}><sphereGeometry args={[0.21,24,24]}/><meshStandardMaterial color="#f3dcc2" roughness={.7}/></mesh>
    <mesh position={[0,1.5,-0.02]} scale={[1.06,0.9,1.06]}><sphereGeometry args={[0.21,24,24,0,Math.PI*2,0,Math.PI*0.55]}/><meshStandardMaterial color="#2a2018" roughness={.9}/></mesh>
  </group>;
};
export const winTex=(seed:number,mode:'day'|'night')=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d')!;x.fillStyle=mode==='day'?'#ffffff':'#000000';x.fillRect(0,0,64,128);const r=rnd(seed);for(let j=0;j<12;j++)for(let i=0;i<5;i++){const on=r()<0.6;const w=r();if(mode==='day'){x.fillStyle=w>.5?'#5f7fb5':'#7d9fd1';}else{x.fillStyle=on?(w>.5?'#ffdf9a':'#fff1c8'):'#05080f';}x.fillRect(5+i*12,6+j*10,8,6);}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;return t;};
export const City:React.FC<{f:number;day:number}>=({f,day})=>{
  const b=useMemo(()=>{const r=rnd(99);const a:any[]=[];for(let x=-4;x<=4;x++)for(let z=-3;z<=3;z++){if(x%3===0||z%2===0)continue; a.push({x:x*1.5+(r()-.5)*.25,z:z*1.5+(r()-.5)*.25,h:0.9+r()*3.2,w:0.85+r()*0.35,d:0.85+r()*0.35,c:r(),k:Math.floor(r()*4)});}return a;},[]);
  const night=1-day;
  const texN=useMemo(()=>[0,1,2,3].map(k=>winTex(11+k,'night')),[]); const texD=useMemo(()=>[0,1,2,3].map(k=>winTex(11+k,'day')),[]);
  const trees=useMemo(()=>{const r=rnd(5);return Array.from({length:26},()=>({x:(Math.floor(r()*4)-1.5)*4.5+(r()>.5?0.55:-0.55),z:(r()-.5)*11,s:0.7+r()*0.5}));},[]);
  const sky=new THREE.Color('#0d1730').lerp(new THREE.Color('#bcd6f5'),day);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={new THREE.Color('#0c1428').lerp(new THREE.Color('#9fb7a6'),day)} roughness={1}/></mesh>
    {[-4.5,0,4.5].map((x,i)=><mesh key={'rv'+i} rotation={[-Math.PI/2,0,0]} position={[x,0,0]}><planeGeometry args={[1.1,40]}/><meshStandardMaterial color={new THREE.Color('#1a2238').lerp(new THREE.Color('#5d6577'),day)} roughness={1}/></mesh>)}
    {[-3,0,3].map((z,i)=><mesh key={'rh'+i} rotation={[-Math.PI/2,0,0]} position={[0,0.001,z]}><planeGeometry args={[40,0.9]}/><meshStandardMaterial color={new THREE.Color('#1a2238').lerp(new THREE.Color('#5d6577'),day)} roughness={1}/></mesh>)}
    {b.map((o,i)=>{const cols=['#dfe6f2','#eef1f6','#efe6d8','#d3dcec'];return <mesh key={i} position={[o.x,o.h/2,o.z]}><boxGeometry args={[o.w,o.h,o.d]}/><meshStandardMaterial color={new THREE.Color('#1a2340').lerp(new THREE.Color(cols[o.k]),Math.min(1,day*1.6))} roughness={.75} map={texD[o.k]} emissive="#ffffff" emissiveMap={texN[o.k]} emissiveIntensity={night*night*1.5}/></mesh>;})}
    {trees.map((t,i)=><group key={'t'+i} position={[t.x,0,t.z]} scale={t.s}><mesh position={[0,0.25,0]}><cylinderGeometry args={[0.05,0.07,0.5,8]}/><meshStandardMaterial color="#5b4630"/></mesh><mesh position={[0,0.72,0]}><icosahedronGeometry args={[0.36,1]}/><meshStandardMaterial color={new THREE.Color('#1f3b33').lerp(new THREE.Color('#5fae6a'),day)} flatShading roughness={.9}/></mesh></group>)}
    {[0,1,2,3].map(i=>{const lane=[-3,0,3][i%3];const dir=i%2?1:-1;const x=(dir>0?-7.5:7.5)+dir*(i*2.6+f*0.012);return <group key={'c'+i} position={[x,0.1,lane+(dir>0?0.2:-0.2)]} scale={0.6}><mesh><boxGeometry args={[0.8,0.22,0.36]}/><meshStandardMaterial color={['#e9edf5','#ffcf5a','#7fb4ff','#ff8f8f'][i]} roughness={.5}/></mesh><mesh position={[0,0.17,0]}><boxGeometry args={[0.42,0.16,0.32]}/><meshStandardMaterial color="#1d2740"/></mesh><mesh position={[0.41*dir,0,0]}><boxGeometry args={[0.02,0.08,0.3]}/><meshBasicMaterial color="#fff6c9" transparent opacity={night}/></mesh></group>;})}
  </group>;
};
export const Glow:React.FC<{r:number;color:string;o?:number}>=({r,color,o=0.5})=>(<mesh><circleGeometry args={[r,48]}/><meshBasicMaterial color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false}/></mesh>);
export const Plate:React.FC<{}>=()=>(<group><mesh position={[0,0,-0.6]}><circleGeometry args={[1.55,64]}/><meshBasicMaterial color="#0f1f47" transparent opacity={.85}/></mesh><mesh position={[0,0,-0.59]}><ringGeometry args={[1.5,1.56,96]}/><meshBasicMaterial color="#8fb4ff" transparent opacity={.8}/></mesh><mesh position={[0,0,-0.62]}><circleGeometry args={[1.78,64]}/><meshBasicMaterial color="#3f6fd8" transparent opacity={.12}/></mesh></group>);
export const Stairs:React.FC<{x:number;n?:number}>=({x,n=8})=>(<group position={[x,-1.25,0]}>{Array.from({length:n},(_,i)=><mesh key={i} position={[i*0.62-2,(0.4+i*0.45)/2,0]}><boxGeometry args={[0.6,0.4+i*0.45,1.6]}/><meshStandardMaterial color={i%2?'#3a5aa8':'#2f4d96'} roughness={.6} emissive="#14306e" emissiveIntensity={0.6}/></mesh>)}</group>);
export const stepPos=(p:number,n=8):[number,number,number]=>{const k=Math.min(n-1,Math.floor(p*n));const fr=Math.min(1,(p*n)%1);const hop=p>=1?0:Math.sin(fr*Math.PI)*0.5;const i=k+(p>=1?0:fr);return[i*0.62-2,0.4+i*0.45+0.4+hop-1.25,0];};
export const Lights=()=>(<><ambientLight intensity={0.55} color="#8fa8e8"/><directionalLight position={[4,6,5]} intensity={1.5} color="#ffffff"/><pointLight position={[-5,2,4]} intensity={30} color="#5f8cff"/></>);
const Cam:React.FC<{pos:[number,number,number];look?:[number,number,number];fov?:number}>=({pos,look=[0,0,0],fov=40})=>{
  const _vc=useVideoConfig(); const _sz=useContext(SizeCtx); const {width,height}=_sz||_vc;
  const cam=useMemo(()=>new THREE.PerspectiveCamera(fov,width/height,0.1,200),[fov,width,height]);
  cam.position.set(...pos);cam.lookAt(...look);cam.updateProjectionMatrix();
  return <primitive object={cam}/>;
};
export const Canvas3:React.FC<{children:any;cam:[number,number,number];look?:[number,number,number];fov?:number}>=({children,cam,look=[0,0,0],fov=40})=>{
  const _vc=useVideoConfig(); const _sz=useContext(SizeCtx); const {width,height}=_sz||_vc;
  return <ThreeCanvas width={width} height={height} gl={{alpha:true,antialias:true}} camera={{fov,position:cam,near:0.1,far:200}} onCreated={({camera})=>{camera.lookAt(...look);}} style={{position:'absolute'}}><CamLook pos={cam} look={look}/><Lights/>{children}</ThreeCanvas>;
};
import {useThree} from '@react-three/fiber';
export const CamLook:React.FC<{pos:[number,number,number];look:[number,number,number]}>=({pos,look})=>{const {camera}=useThree();camera.position.set(...pos);camera.lookAt(...look);camera.updateProjectionMatrix();return null;};
export const Card:React.FC<{children:any;f:number;style?:any}>=({children,f,style})=>(<div style={{position:'absolute',opacity:ease(f,0,12),transform:`translateY(${ease(f,0,14,30,0)}px)`,background:'#f7f1df',color:'#1b2238',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',fontFamily:SERIF,...style}}>{children}</div>);

// ---------- scenes ----------
export const V:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);
  if(i===1){const s=ease(f,0,40,0.7,1);return <><Canvas3 cam={[0,0.15,7.6-ease(f,0,T,0,0.9)]}><Globe f={f} scale={1.12} y={0.55}/></Canvas3>
    <AbsoluteFill style={{opacity:ease(f,70,100)}}><Canvas3 cam={[0,0,11]}><group position={[0,0.8,0]}><Clock f={f} hour={ease(f,80,T,-3,0)} scale={s*0.92}/></group></Canvas3></AbsoluteFill></>;}
  if(i===2){const seg=T/3;const names=['ミサイル','停電','ニュース速報'];
    const item=(k:number)=>{const lf=f-k*seg;const on=lf>=0;const x=(k-1)*3.6;const xs=on?ease(lf,seg*0.5,seg*0.5+8,0,1):0;return <group key={k} position={[x,0.9,0]} scale={on?ease(lf,0,12,0.3,1):0}>
      <Plate/>
      {k===0&&<group rotation={[0,0,-0.7]} scale={0.95}><mesh position={[0,0,0]}><cylinderGeometry args={[0.26,0.26,1.7,32]}/><meshStandardMaterial color="#e6ecf7" roughness={.35} metalness={.3}/></mesh><mesh position={[0,1.2,0]}><coneGeometry args={[0.26,0.7,32]}/><meshStandardMaterial color="#ff5b5b" roughness={.4}/></mesh>{[0,1,2,3].map(j=><mesh key={j} position={[Math.cos(j*Math.PI/2)*0.3,-0.75,Math.sin(j*Math.PI/2)*0.3]} rotation={[0,-j*Math.PI/2,0]}><boxGeometry args={[0.36,0.36,0.03]}/><meshStandardMaterial color="#9fb2d8"/></mesh>)}<mesh position={[0,-1.05,0]}><coneGeometry args={[0.2,0.6,16]}/><meshBasicMaterial color="#ffb347" transparent opacity={.9}/></mesh></group>}
      {k===1&&<group position={[0,-0.85,0]}>{[[-0.85,1.1],[-0.3,1.8],[0.25,1.35],[0.8,0.9]].map(([bx,h]:any,j)=><mesh key={j} position={[bx,h/2,0]}><boxGeometry args={[0.46,h,0.46]}/><meshStandardMaterial color="#aebfe0" roughness={.6} emissive="#ffd9a0" emissiveIntensity={lf>seg*0.42?0.02:1.1}/></mesh>)}</group>}
      {k===2&&<group><mesh><boxGeometry args={[2.2,1.4,0.14]}/><meshStandardMaterial color="#1c2a4e" roughness={.4}/></mesh><mesh position={[0,0.08,0.08]}><planeGeometry args={[1.98,1.0]}/><meshBasicMaterial color="#2c4a8f"/></mesh><mesh position={[0,-0.5,0.085]}><planeGeometry args={[1.98,0.26]}/><meshBasicMaterial color="#e23b3b"/></mesh><mesh position={[0,-0.95,0]}><boxGeometry args={[0.8,0.08,0.3]}/><meshStandardMaterial color="#33415f"/></mesh></group>}
      <group position={[0,0,0.9]}><Cross s={xs*1.15}/></group></group>;};
    return <><Canvas3 cam={[0,0.3,10]}>{[0,1,2].map(item)}</Canvas3>
      <AbsoluteFill>{names.map((n,k)=>{const lf=f-k*seg;return <div key={k} style={{position:'absolute',left:960+(k-1)*576-200,width:400,top:668,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:44,letterSpacing:4,color:lf>seg*0.5?'#8894b3':'#fff',opacity:ease(lf,2,14),textDecoration:lf>seg*0.5?'line-through':'none',textDecorationColor:'#ff3b3b',textDecorationThickness:6}}>{n}</div>;})}</AbsoluteFill></>;}
  if(i===3){const p=Math.min(1,f/T);const day=0.12+0.88*(0.5-0.5*Math.cos(Math.min(1,f/(T+14))*Math.PI*2));const top=new THREE.Color('#0a1330').lerp(new THREE.Color('#8fc0f2'),day).getStyle();const bot=new THREE.Color('#1a2a55').lerp(new THREE.Color('#f7e3c2'),day).getStyle();
    return <><AbsoluteFill style={{background:`linear-gradient(to bottom, ${top}, ${bot})`,opacity:0.25+day*0.75}}/><Canvas3 cam={[7.5-p*2.2,4.6,9.5-p*1.2]} look={[0.4,1.0,0]} fov={36}><directionalLight position={[6-p*12,3+day*8,4]} intensity={day*2.2} color="#fff1d6"/><City f={f*3} day={day}/></Canvas3></>;}
  if(i===4){const p=ease(f,70,150);const pos=stepPos(p);return <><Canvas3 cam={[1.5,0.9,12.5]} look={[1.5,0.4,0]}><Stairs x={4.6}/><Poly f={f} pos={[pos[0]+4.6,pos[1],pos[2]]} s={0.4}/></Canvas3>
    <div style={{position:'absolute',left:850,top:640,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#cfe0ff',letterSpacing:3,padding:'8px 20px',borderRadius:10,background:'rgba(10,18,44,.85)',border:'2px solid rgba(190,205,255,.55)',opacity:ease(f,20,34)}}>人間並み</div><div style={{position:'absolute',left:1380,top:150,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#ffd84a',letterSpacing:3,padding:'8px 20px',borderRadius:10,background:'rgba(10,18,44,.85)',border:'2px solid rgba(190,205,255,.55)',opacity:ease(f,20,34)}}>人間をはるかに超える</div><div style={{position:'absolute',left:850,top:150,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#9fe4ff',letterSpacing:3,padding:'8px 20px',borderRadius:10,background:'rgba(10,18,44,.85)',border:'2px solid rgba(190,205,255,.55)',opacity:ease(f,20,34)}}>光る立体 ＝ AI</div><Card f={f-10} style={{left:120,top:170,width:640,padding:'44px 46px'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:24,letterSpacing:3,color:'#6a7391'}}>BOOK ・ 2014</div><div style={{fontSize:60,fontWeight:900,lineHeight:1.25,marginTop:14}}>Superintelligence</div><div style={{fontFamily:SANS,fontSize:28,marginTop:18,color:'#39415c'}}>ニック・ボストロム（哲学者）</div><div style={{height:4,background:'#1b2238',margin:'26px 0 18px'}}/><div style={{fontFamily:SANS,fontSize:30,fontWeight:700,lineHeight:1.6}}>人間並み → はるかに上<br/>「数日か、数時間」の場合も</div></Card></>;}
  if(i===5){const p1=1;const p2=ease(f,0,T,0.05,0.45);const a=stepPos(p1),b=stepPos(p2);return <Canvas3 cam={[0,1.5,13.5]} look={[0,0.9,0]}><Stairs x={-3.6}/><Stairs x={3.6}/><Poly f={f} pos={[a[0]-3.6,a[1],0]} s={0.42}/><Poly f={f} pos={[b[0]+3.6,b[1],0]} s={0.42} col="#ffd27a"/></Canvas3>;}
  if(i===6){return <Canvas3 cam={[0,0,12-ease(f,0,T,0,1)]}><group position={[0,0.95,0]}><Clock f={f} hour={ease(f,0,T,0,24)} lit={Math.floor(ease(f,0,T,0,24))} scale={0.86}/></group></Canvas3>;}
  if(i===7){return <><Canvas3 cam={[0,0,11.5]}><group position={[0,0.95,0]}><Clock f={f} hour={ease(f,0,T*0.5,24,0)} scale={0.86}/></group></Canvas3><AbsoluteFill style={{justifyContent:'center',alignItems:'center'}}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:300,color:'#ffd84a',opacity:ease(f,T*0.45,T*0.45+12),textShadow:'0 0 40px rgba(255,216,74,.6)',marginTop:60,fontSize:170}}>？</div></AbsoluteFill></>;}
  return <><Canvas3 cam={[0,0.4,10]}><Globe f={f+200} scale={1.5} y={-3.4}/></Canvas3><AbsoluteFill style={{justifyContent:'center',alignItems:'center'}}><div style={{textAlign:'center',opacity:ease(f,0,18),transform:`scale(${ease(f,0,T,0.96,1.02)})`,marginTop:-150}}>
    <div style={{fontFamily:SERIF,fontWeight:900,fontSize:64,color:'#cfe0ff',letterSpacing:14}}>超知能が生まれて、</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:150,color:'#fff',letterSpacing:10,marginTop:10,textShadow:'0 0 50px rgba(120,170,255,.7)'}}>最初の24時間</div></div></AbsoluteFill></>;
};
export const Pilot:React.FC=()=>{
  let at=0;
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/>
    {scenes.filter((s:any)=>s.i<=8).map((s:any)=>{const d=frames(s.dur)+GAP;const from=at;at+=d;const last=s.i===8;
      return <Sequence key={s.i} from={from} durationInFrames={d+(last?20:0)}>
        <AbsoluteFill><V i={s.i} dur={s.dur}/></AbsoluteFill>
        {!last&&<Sub text={s.text} dur={s.dur}/>}
        <Chrome label="OPENING" tag={s.tag}/>
        <Audio src={staticFile(`a/${String(s.i).padStart(3,'0')}.wav`)}/>
      </Sequence>;})}
  </AbsoluteFill>;
};
