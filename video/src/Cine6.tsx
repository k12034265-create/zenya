// 6本目 シネマ版 冒頭30秒：暗いオフィスの床で「仕事がAIに吸われ、席が消えていく」シミュレーション
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Grain,glowTex,Glow} from './LS';
import {FLAG} from './LSF';

const FPS=30;const GAP=14;const LEAD=2.6;
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP",serif';const SANS='"Noto Sans CJK JP",sans-serif';
const GOLD='#d9b46a';const RED='#e2554a';
const T=['2026年。アメリカで、AIを理由に削られた仕事は、たった5か月で、8万7千人分。','去年1年分を、もう超えました。','これは予言ではありません。もう、起きていることです。','今日は、AIに消されていく仕事を、10位から順に発表します。','最後まで見ると、あなたの仕事が何位なのか、分かるかもしれません。','AIに消される仕事ランキング。'];
const DUR=[8.345,3.12,4.374,5.059,5.651,2.818];
const ST:number[]=[];{let t=LEAD;DUR.forEach(d=>{ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C6_DUR=Math.round((ST[5]+DUR[5]+2.2)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// ---- 床の配置 ----
const YOU=V(0,0,-70);           // あなたの席（通路の突き当たり）
const CORE=V(0,6.5,-30);        // AI
const DESKS:THREE.Vector3[]=[];{for(let j=0;j<32;j++)for(let i=0;i<10;i++)for(const sd of [-1,1])DESKS.push(V(sd*(1.6+2*i),0,4-j*2.2));}
const ND=DESKS.length;
const DR=DESKS.map((d,k)=>rnd(k*3.7+1)*0.92+0.04*(Math.abs(d.x)/20)); // AIに置き換わる順番
// AIが引き受けた仕事の割合（シミュレーション）
const AI_IN=at(1,'たった');
const share=(s:number)=>s<AI_IN?0:0.42*ease((s-AI_IN)/(en(1)-AI_IN))+0.2*ease((s-st(2))/(en(2)-st(2)+0.3))+0.13*ease((s-st(3))/(en(3)-st(3)));
const ON0=st(1)+0.2;
const deskOn=(k:number,s:number)=>{const d=DESKS[k];const tOn=ON0+(70+d.z)/74*1.1+rnd(k)*0.25;if(s<tOn)return 0;const f=share(s);const r=DR[k];if(r<f-0.03)return 0;if(r<f)return 0.35+0.65*(Math.sin(s*40+k)>0?1:0);return 1;};

// ---- カメラ ----
type K=[number,THREE.Vector3,THREE.Vector3,number];
const KEYS:K[]=[
  [0,V(0,1.6,8),V(0,0.95,-70),20],
  [st(1),V(0,1.7,-4),V(0,0.95,-70),22],
  [st(1)+2.2,V(0,4.5,-2),V(0,0.6,-40),36],
  [en(1),V(-7,13,8),V(0,0,-36),42],
  [en(2)+0.2,V(7,10,-4),V(0,1,-42),42],
  [st(3)+1.2,V(2.6,1.5,-12),V(2.6,1.3,-50),36],
  [en(3),V(2.6,1.45,-22),V(2.0,1.4,-60),36],
  [st(4)+1.0,V(0,2.4,-22),V(0,1.2,-70),32],
  [en(4),V(0,2.3,-32),V(0,1.1,-70),32],
  [en(5),V(0,1.65,-61.5),V(0,0.95,-70),30],
  [st(6)+0.6,V(0,1.7,-62.5),V(0,10,-72),38],
  [99,V(0,1.7,-62.6),V(0,10.5,-72),38],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];const u=ease((s-t0)/(t1-t0));
  // わずかな手持ちの揺れ
  const w=V(Math.sin(s*0.7)*0.03,Math.sin(s*0.9+1)*0.025,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};

// 順位のランプ（通路の上）
const LAMP_Z=(r:number)=>r===1?YOU.z:-30-(10-r)*4.5;
const lampOn=(r:number,s:number)=>r===1?cl((s-at(5,'あなた'))/0.3):cl((s-(st(4)+0.7+(10-r)*0.42))/0.25);

const Rig:React.FC<any>=({p})=>{const {camera}=useThree();camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

const Floor:React.FC<{s:number}>=({s})=>{
  const {desk,chair}=useMemo(()=>{const dg:THREE.BufferGeometry[]=[];const cg:THREE.BufferGeometry[]=[];
    const add=(arr:THREE.BufferGeometry[],w:number,h:number,d:number,x:number,y:number,z:number)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);arr.push(g);};
    for(const p of [...DESKS,YOU]){add(dg,1.3,0.04,0.7,p.x,0.74,p.z);add(dg,0.55,0.34,0.03,p.x,1.1,p.z-0.25);add(dg,0.06,0.2,0.06,p.x,0.86,p.z-0.27);add(dg,0.04,0.72,0.6,p.x-0.6,0.37,p.z);add(dg,0.04,0.72,0.6,p.x+0.6,0.37,p.z);
      add(cg,0.46,0.06,0.46,p.x,0.46,p.z+0.62);add(cg,0.46,0.48,0.05,p.x,0.74,p.z+0.86);add(cg,0.05,0.42,0.05,p.x,0.22,p.z+0.62);}
    return {desk:mergeGeometries(dg),chair:mergeGeometries(cg)};},[]);
  // 画面（色を毎フレーム更新）
  const scr=useMemo(()=>{const pos:number[]=[];const idx:number[]=[];[...DESKS,YOU].forEach((p,k)=>{const x=p.x,y=1.1,z=p.z-0.25+0.017;const b=k*4;pos.push(x-0.25,y-0.15,z,x+0.25,y-0.15,z,x+0.25,y+0.15,z,x-0.25,y+0.15,z);idx.push(b,b+1,b+2,b,b+2,b+3);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.setAttribute('color',new THREE.Float32BufferAttribute(new Array(pos.length).fill(0),3));return g;},[]);
  const col=scr.getAttribute('color') as THREE.BufferAttribute;
  for(let k=0;k<=ND;k++){const v=k===ND?cl((s-0.3)/0.8):deskOn(k,s);const r=0.004+0.5*v,g=0.005+0.66*v,b=0.007+0.9*v;for(let q=0;q<4;q++)col.setXYZ(k*4+q,r,g,b);}
  col.needsUpdate=true;
  return <><mesh geometry={desk}><meshStandardMaterial color="#1b1f28" roughness={0.6} metalness={0.25}/></mesh><mesh geometry={chair}><meshStandardMaterial color="#14171e" roughness={0.8}/></mesh><mesh geometry={scr}><meshBasicMaterial vertexColors toneMapped={false}/></mesh></>;};

// 仕事の粒：人の席へ（暖色）／AIへ（青）
const NP=2400;
const Tasks:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{
  const {warm,cool}=useMemo(()=>{const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.Float32BufferAttribute(new Array(NP*3).fill(0),3));const c=new THREE.BufferGeometry();c.setAttribute('position',new THREE.Float32BufferAttribute(new Array(NP*3).fill(0),3));return {warm:w,cool:c};},[]);
  const pw=warm.getAttribute('position') as THREE.BufferAttribute;const pc=cool.getAttribute('position') as THREE.BufferAttribute;
  const f=share(s);const t0=ON0+0.8;
  for(let i=0;i<NP;i++){const k=Math.floor(rnd(i*1.31)*ND);const d=DESKS[k];const ph=rnd(i*2.17);const u=((s-t0)*0.32+ph)%1;
    const src=V(0,0.9,d.z+1.2);let w=V(0,-99,0),c=V(0,-99,0);
    if(s>=t0&&DR[k]>=f){// 人へ
      const p=src.clone().lerp(V(d.x,1.0,d.z+0.1),u);p.y+=Math.sin(u*Math.PI)*0.5;w=p;}
    else if(s>=AI_IN){// AIへ吸い上げられる
      const p=V(d.x*(1-u),1.0+(CORE.y-1.0)*u*u,d.z+(CORE.z-d.z)*u);c=p;}
    pw.setXYZ(i,w.x,w.y,w.z);pc.setXYZ(i,c.x,c.y,c.z);}
  pw.needsUpdate=true;pc.needsUpdate=true;
  const op=cl((s-t0)/1.0);
  return <><points geometry={warm} frustumCulled={false}><pointsMaterial map={tex} size={7} color="#ffc98a" transparent opacity={0.85*op} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={false} fog={false}/></points>
    <points geometry={cool} frustumCulled={false}><pointsMaterial map={tex} size={9} color="#8fc1ff" transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={false} fog={false}/></points></>;};

const Core:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const k=ease((s-AI_IN+0.6)/1.6);if(k<=0)return null;
  return <group position={CORE.toArray()} scale={1.6*(0.4+0.6*k)} rotation={[s*0.25,s*0.4,0]}>
    <mesh><icosahedronGeometry args={[1.5,1]}/><meshBasicMaterial color="#7fb0ff" wireframe transparent opacity={0.45*k} fog={false} toneMapped={false}/></mesh>
    <mesh><sphereGeometry args={[0.7,32,16]}/><meshBasicMaterial color="#b8d4ff" transparent opacity={0.9*k} fog={false} toneMapped={false}/></mesh>
    <Glow tex={tex} p={[0,0,0]} s={5} c="#9cc4ff" o={0.18*k}/></group>;};

const Lamps:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=><>{Array.from({length:10},(_,i)=>{const r=10-i;const o=lampOn(r,s);if(o<=0)return null;const z=LAMP_Z(r);const c=r===1?'#ff6a5a':'#ffd7a0';
  return <group key={r} position={[0,0,z+(r===1?0.3:0)]}>
    <mesh position={[0,4.2,0]}><cylinderGeometry args={[0.32,0.32,0.06,24]}/><meshBasicMaterial color={c} transparent opacity={o}/></mesh>
    <mesh position={[0,2.1,0]}><coneGeometry args={[0.85,4.2,32,1,true]}/><meshBasicMaterial color={c} transparent opacity={0.035*o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.3,40]}/><meshBasicMaterial map={tex} color={c} transparent opacity={0.45*o} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    {r===1&&<pointLight position={[0,3,0.5]} intensity={2.2*o} distance={7} color="#ff7a66"/>}
  </group>;})}</>;

const Dust:React.FC<{c:THREE.Vector3,s:number}>=({c,s})=>{const g=useMemo(()=>{const a:number[]=[];for(let i=0;i<1400;i++)a.push((rnd(i)-0.5)*14,(rnd(i*3)-0.5)*8,(rnd(i*7)-0.5)*14);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return b;},[]);
  return <points geometry={g} position={[c.x,c.y+Math.sin(s*0.3)*0.1,c.z]}><pointsMaterial size={0.022} color="#aab8d8" transparent opacity={0.4} depthWrite={false}/></points>;};

const World:React.FC<{s:number}>=({s})=>{const tex=useMemo(glowTex,[]);const p=pose(s);const youOn=cl((s-0.3)/0.8);const amb=cl((s-ON0)/1.2);
  return <>
    <Rig p={p}/>
    <fogExp2 attach="fog" args={['#05070c',0.03]}/>
    <ambientLight intensity={0.08*amb}/><hemisphereLight args={['#2f3d64','#05070c',0.4*amb]}/>
    <directionalLight position={[-10,18,8]} intensity={0.28*amb} color="#6c84c0"/>
    <mesh position={[0,0,-30]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[90,160]}/><meshStandardMaterial color="#0a0c11" metalness={0.5} roughness={0.38}/></mesh>
    <Floor s={s}/>
    <Tasks s={s} tex={tex}/>
    <Core s={s} tex={tex}/>
    <Lamps s={s} tex={tex}/>
    {/* あなたの席の明かり */}
    <pointLight position={[0,2.4,YOU.z+0.9]} intensity={1.4*youOn} distance={5} decay={2} color="#ffd9a8"/>
    <sprite position={[0,1.1,YOU.z-0.1]} scale={[2.2,2.2,2.2]}><spriteMaterial map={tex} color="#d6e4ff" transparent opacity={(0.25+0.55*(1-amb))*youOn} depthWrite={false} blending={THREE.AdditiveBlending} fog={false}/></sprite>
    <Dust c={p.pos} s={s}/>
  </>;};

// 3D座標→画面座標
const proj=(s:number,q:THREE.Vector3,W:number,H:number)=>{const p=pose(s);const cam=new THREE.PerspectiveCamera(p.fov,W/H,0.05,400);cam.position.copy(p.pos);cam.lookAt(p.look);cam.updateMatrixWorld();const v=q.clone().project(cam);return {x:(v.x+1)/2*W,y:(1-v.y)/2*H,vis:v.z<1};};

const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<5;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:96,textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:40,color:'#e9ecf2',letterSpacing:3,textShadow:'0 2px 12px rgba(0,0,0,.95)'}}>{show}</div>;};

export const Cine6:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C6_DUR/FPS;
  const f1=share(s);const left=Array.from({length:ND},(_,k)=>k).filter(k=>DR[k]>=f1).length;
  // 実データのカウンター
  const ca=at(1,'たった')-0.3,cb=en(2)+0.4;const co=fo(s,ca,cb,0.5,0.5);const cv=Math.round(87714*ease((s-ca)/2.2));
  const bo=fo(s,st(2)-0.1,cb,0.4,0.5);const bk=ease((s-st(2))/1.3);
  const simO=fo(s,AI_IN+0.4,st(4)+0.3,0.6,0.6);
  const tO=fo(s,st(6)-0.1,END-0.4,0.6,0.6);const tk=ease((s-st(6))/1.4);
  return <AbsoluteFill style={{background:'#05070c'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.25}} camera={{fov:30,position:[0,1.6,8],near:0.05,far:400}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    {/* 冒頭の小さな表示 */}
    <div style={{position:'absolute',left:70,bottom:150,fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:8,opacity:fo(s,0.6,st(1)+0.6,0.6,0.6)}}>2026 — AN OFFICE, SOMEWHERE</div>
    {/* 左上：国 */}
    <div style={{position:'absolute',left:70,top:60,display:'flex',alignItems:'center',gap:18,opacity:fo(s,st(1),en(2)+0.4)}}><svg width={78} height={52} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)',filter:'saturate(.85) brightness(.92)'}}>{FLAG.us}</svg><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:40,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>アメリカ</div><div style={{fontFamily:SANS,fontSize:20,color:'#aab2c2',letterSpacing:2,marginTop:8}}>AIを理由にした人員削減</div></div></div>
    {/* 実データ：8万7千人 */}
    {co>0&&<div style={{position:'absolute',left:70,top:190,opacity:co}}><div style={{fontFamily:SANS,fontSize:26,color:'#d8dce6',letterSpacing:2,textShadow:'0 2px 10px #000'}}>AIを理由に削られた仕事（2026年1〜5月）</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:110,color:'#f2f2f2',lineHeight:1.15,textShadow:'0 2px 22px rgba(0,0,0,.9)'}}>{cv.toLocaleString()}<span style={{fontSize:44}}> 人分</span></div>
      <div style={{opacity:bo,marginTop:8}}>{[['2025年（1年間）',54836,'#7b8294'],['2026年（1〜5月）',87714,RED]].map(([l,v,c]:any,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:14,marginTop:10}}><div style={{width:190,fontFamily:SANS,fontSize:20,color:'#c9ccd4'}}>{l}</div><div style={{width:420*v/87714*bk,height:16,background:c}}/><div style={{fontFamily:SERIF,fontSize:26,color:'#f2f2f2'}}>{Math.round(v*bk).toLocaleString()}</div></div>)}</div>
      <div style={{fontFamily:SANS,fontSize:18,color:'#9aa3b5',marginTop:12}}>出典：Challenger, Gray & Christmas</div></div>}
    {/* 右上：シミュレーション */}
    {simO>0&&<div style={{position:'absolute',right:70,top:60,textAlign:'right',opacity:simO}}><div style={{fontFamily:MONO,fontSize:20,color:'#9aa3b5',letterSpacing:6}}>SIMULATION</div><div style={{fontFamily:SANS,fontSize:26,color:'#e0e3ea',marginTop:6}}>AIが入った会社（イメージ）</div>
      <div style={{display:'flex',gap:36,justifyContent:'flex-end',marginTop:14}}><div><div style={{fontFamily:SANS,fontSize:22,color:'#8fc1ff'}}>AIが引き受けた仕事</div><div style={{fontFamily:MONO,fontSize:56,color:'#cfe2ff'}}>{Math.round(f1*100)}<span style={{fontSize:24}}>%</span></div></div><div><div style={{fontFamily:SANS,fontSize:22,color:'#ffc98a'}}>人が座っている席</div><div style={{fontFamily:MONO,fontSize:56,color:'#f2f2f2'}}>{left}<span style={{fontSize:22,color:'#6d7484'}}> /{ND}</span></div></div></div>
      <div style={{display:'flex',gap:18,justifyContent:'flex-end',marginTop:12,fontFamily:SANS,fontSize:21,color:'#aab2c2'}}><span><span style={{color:'#ffc98a'}}>●</span> 人に届く仕事</span><span><span style={{color:'#8fc1ff'}}>●</span> AIに吸われる仕事</span></div></div>}
    {/* ランプの順位ラベル */}
    {s>st(4)&&s<st(6)+0.3&&Array.from({length:10},(_,i)=>{const r=10-i;const o=lampOn(r,s)*fo(s,st(4),st(6)+0.3,0.3,0.5);if(o<=0)return null;const q=proj(s,V(0,4.75,LAMP_Z(r)),width,height);if(!q.vis)return null;
      return <div key={r} style={{position:'absolute',left:q.x,top:q.y,transform:'translate(-50%,-100%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',fontFamily:SERIF,fontWeight:700,fontSize:r===1?48:36,color:r===1?RED:GOLD,textShadow:'0 2px 10px #000'}}>{r}<span style={{fontSize:r===1?22:16}}>位</span>{r===1&&<div style={{fontFamily:SANS,fontWeight:400,fontSize:22,color:'#e9b0a8'}}>あなたの席？</div>}</div>;})}
    {/* タイトル */}
    {tO>0&&<AbsoluteFill style={{opacity:tO,alignItems:'center',justifyContent:'center',background:'rgba(5,7,12,.82)'}}><div style={{textAlign:'center',marginTop:-60}}><div style={{fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:10,marginBottom:22}}>RANKING 2026</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:'#f2f2f2',letterSpacing:8,textShadow:'0 2px 30px #000'}}>AIに<span style={{color:RED}}>消される</span>仕事</div><div style={{height:2,width:600*tk,background:GOLD,margin:'22px auto'}}/><div style={{fontFamily:SERIF,fontWeight:600,fontSize:54,color:GOLD,letterSpacing:20}}>ランキング</div></div></AbsoluteFill>}
    <Sub s={s}/>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`e6p5/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.8),cl((s-(END-0.7))/0.6))}}/>
  </AbsoluteFill>;};
const CK6=[1.2,2.8,4.4,6.5,8.6,10.6,12.6,14.6,16.2,18.0,19.6,21.0,22.6,24.2,26.0,27.8,29.6,31.4,33.0,34.6];
export const C6_CHECK=CK6.length;
export const Cine6Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CK6[f]*FPS)} layout="none"><Cine6/></Sequence>;};
