// 11本目のショート（縦1080×1920）。見せたい物は中央（y200〜1350）に大きく。下 y1350より下と右下には小さい文字を置かない
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AIBox,SANS,SERIF,ORANGE,RED,INK,GREEN,BLUE,rnd} from './C11world';
import {Face,hasFile,TIMES} from './C11ui';
import {Shade} from './SoftKit';
import {T,DUR,ST,S11_DUR,st,en,at,cl,ease,fo,FPS} from './s11script';
export {S11_DUR};
const nw={whiteSpace:'nowrap' as const};const k_=(s:number,t:number,d=0.35)=>ease((s-t)/d);
// 場面：0=箱（明るい）／1=コピー（明るい青）／2=はしご（夜）／3=紙（クリーム）
const scene=(s:number)=>s<st('s5')-0.05?0:s<st('s6')-0.05?1:s<st('s11')-0.1?2:3;
const BGC=['#f1e6d6','#dfeaf2','#101a33','#f7f5ef'];
const ladH=(s:number)=>{const u=Math.max(0,s-st('s6'));return 0.3*u+0.05*u*u;};
const Rig:React.FC<{s:number}>=({s})=>{const {camera,gl,scene:sc}=useThree();gl.shadowMap.enabled=false;sc.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});const n=scene(s);
  let pos=[0,1.5,5.2],look=[0,1.25,0];const dr=0.25*Math.sin(s*0.5);
  if(n===0){const z=5.2-0.5*cl(s/st('s5'));pos=[dr,1.5,z];look=[0,1.3,0];}
  if(n===1){const u=cl((s-st('s5'))/(st('s6')-st('s5')));pos=[0.4*u,3.4+1.4*u,6.0+2.5*u];look=[0,0.3,-0.6];}
  if(n===2){const h=ladH(s);pos=[1.3+dr,h+0.6,5.0];look=[0,h+0.95,0];}
  if(n===3){pos=[0,1.5,5.2];look=[0,1.3,0];}
  camera.position.set(pos[0],pos[1],pos[2]);camera.lookAt(look[0],look[1],look[2]);(camera as any).fov=n===1?46:40;camera.updateProjectionMatrix();return null;};
const World:React.FC<{s:number}>=({s})=>{const n=scene(s);const night=n===2;const h=ladH(s);const RUNG=0.32;const nR=Math.max(5,Math.floor((h+1.6+0.3*h)/RUNG));const railH=nR*RUNG+0.25;const lo=Math.max(0,Math.floor((h-5)/RUNG));
  const cpN=n===1?Math.min(80,Math.floor(Math.pow(2,(s-st('s5')+0.2)/0.36))):0;
  return <><Rig s={s}/>
    <color attach="background" args={[BGC[n]]}/>
    <hemisphereLight args={['#fff6ea',night?'#3a3f52':'#b89c7c',night?0.45:1.15]}/><ambientLight intensity={night?0.06:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.4}/>}
    {n===0&&<group>
      <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color={'#e7d7c1'} roughness={1}/></mesh>
      <mesh position={[0,0.45,0]}><boxGeometry args={[0.9,0.9,0.8]}/><meshStandardMaterial color={'#c99560'} roughness={0.8}/></mesh>
      <Shade at={[0,0,0]} w={1.3} d={1.1} h={0.5} o={0.3}/><Shade at={[0,0.9,0]} w={0.7} d={0.6} h={0.2} o={0.36}/>
      <AIBox p={[0,0.9+0.37*1.25,0]} t={s*2.2} k={1.25} rotY={0.25+0.2*Math.sin(s*0.6)}/>
    </group>}
    {n===1&&<group>
      <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={'#cfdde8'} roughness={1}/></mesh>
      {Array.from({length:cpN},(_,j)=>{const c=j%8,r=Math.floor(j/8);const x=(c-3.5)*0.72,z=2.0-r*0.72;const k=k_(s,st('s5')-0.2+0.36*Math.log2(j+1),0.25);return <group key={j}><Shade at={[x,0,z]} w={0.42} d={0.38} h={0.2} o={0.34*k}/><AIBox p={[x,0.37*0.66*k,z]} t={s*(1.5+rnd(j)*1.5)+j} k={0.66*k} rotY={0.25}/></group>;})}
    </group>}
    {n===2&&<group>
      <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={'#1d2433'} roughness={1}/></mesh>
      <group userData={{float:true}}>{Array.from({length:220},(_,j)=><mesh key={j} position={[-12+rnd(j)*24,0.6+rnd(j*7+1)*60,-12-rnd(j*3+2)*6]}><sphereGeometry args={[0.025+rnd(j*5)*0.035,8,6]}/><meshBasicMaterial color={j%5===0?'#ffe2b8':'#dfe8ff'} toneMapped={false}/></mesh>)}</group>
      {[-0.36,0.36].map(x=><mesh key={x} position={[x,railH/2,0]}><boxGeometry args={[0.07,railH,0.07]}/><meshStandardMaterial color={'#c99560'} roughness={0.8}/></mesh>)}
      <group userData={{float:true}}>{Array.from({length:nR-lo},(_,q)=>{const j=q+lo+1;const fresh=j>nR-2;return <mesh key={j} position={[0,j*RUNG,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.026,0.026,0.72,12]}/><meshStandardMaterial color={fresh?'#ffd58a':'#b98852'} emissive={fresh?'#ffb347':'#000000'} emissiveIntensity={fresh?0.8:0} roughness={0.7}/></mesh>;})}</group>
      <AIBox p={[0,h+0.42,0.32]} t={s*2.6} rotY={0.25} float/>
      <pointLight position={[1.2,h+1.2,2.4]} intensity={12} distance={8} decay={1.6} color={'#ffe2b8'}/>
    </group>}
  </>;};
// 大きい見出し（上）。a＝黒帯、b＝色つき
const Head:React.FC<{o:number,top?:number,a?:any,b?:any,kb?:number,bc?:string,sa?:number,sb?:number}>=({o,top=230,a,b,kb=1,bc=RED,sa=78,sb=120})=>o<=0?null:<div style={{position:'absolute',left:0,right:0,top,opacity:o,textAlign:'center'}}>
  {a&&<div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:sa,color:'#fff',background:'rgba(20,24,32,.9)',padding:'10px 40px',...nw}}>{a}</div>}
  {b&&<div style={{marginTop:16}}><div style={{display:'inline-block',opacity:kb,transform:`scale(${0.8+0.2*kb})`,fontFamily:SANS,fontWeight:900,fontSize:sb,lineHeight:1.2,color:'#fff',background:bc,padding:'4px 44px',...nw}}>{b}</div></div>}</div>;
const O=(x:string)=><span style={{color:'#ffb27a'}}>{x}</span>;
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.15){i=k;break;}}if(i<0)return null;const tx=T[i].replace(/[「」]/g,'');
  const parts=tx.split(/(?<=[。、])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=13)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-4px -4px 0 #000,4px -4px 0 #000,-4px 4px 0 #000,4px 4px 0 #000,0 4px 0 #000,0 -4px 0 #000,4px 0 0 #000,-4px 0 0 #000,0 6px 16px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,top:1220,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:show.length>12?62:72,color:'#fff',textShadow:stroke,...nw}}>{show.replace(/[、。]$/,'')}</div>;};
const PH:[string,string,string][]=[['altman','アルトマン','OpenAI'],['amodei','アモデイ','Anthropic'],['hassabis','ハサビス','Google DeepMind']];
export const Short11:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=S11_DUR/FPS;const n=scene(s);
  const o1=fo(s,0.02,st('s2')-0.05,0.12,0.15);const k1=k_(s,at('s1','2030年代')-0.15,0.3);
  const o2=fo(s,st('s2')-0.05,st('s3')-0.08);
  const o3=fo(s,st('s3')-0.05,st('s5')-0.1);const k3=k_(s,at('s3','AIが')-0.1),k4=k_(s,st('s4')-0.05);
  const o5=fo(s,st('s5')-0.05,st('s6')-0.1);const k5=k_(s,at('s5','コピー')-0.15);
  const o6=fo(s,st('s6')-0.05,st('s7')-0.1);const k6=k_(s,at('s6','次のAIは')-0.1);
  const o7=fo(s,st('s7')-0.05,st('s10')-0.15);const oG=fo(s,st('s10')-0.05,st('s11')-0.15);const kG=k_(s,at('s10','60年前')-0.15);const k7=k_(s,at('s7','2,000倍')-0.2,0.3);const k8=k_(s,at('s8','4時間半')-0.2,0.3);const o9=fo(s,st('s9')-0.05,st('s10')-0.15);const kb=cl((s-st('s9'))/(at('s9','1年分')-st('s9')));const k9=k_(s,at('s9','1年分')-0.15,0.3);
  const o10=fo(s,st('s11')-0.1,END,0.15,0.01);const q1=k_(s,st('s11')-0.05,0.4),q2=k_(s,at('s11','人類最後')-0.1,0.4);const k12=k_(s,st('s12')-0.05),blink=0.3+0.7*(0.5+0.5*Math.sin(s*7));const k13=k_(s,st('s13')-0.05),k13b=k_(s,at('s13','チャンネル登録')-0.15);const pulse=1+0.05*Math.sin(Math.max(0,s-at('s13','チャンネル登録'))*7)*k13b;
  const hasVoice=hasFile('z11s/001.wav');const bgm=hasFile('z11/bgm.mp3');
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.5,5],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    {/* 1：答えの1文 */}
    <Head o={o1} top={210} a={'人類が発明をする時代は'} b={<>2030年代に終わる</>} kb={k1} sa={76} sb={104}/>
    {/* 2：本人たちの顔と名前 */}
    {o2>0&&<div style={{position:'absolute',left:0,right:0,top:190,opacity:o2,textAlign:'center'}}>
      <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',background:BLUE,padding:'8px 40px',...nw}}>作っている本人の予想</div>
      <div style={{display:'flex',justifyContent:'center',gap:26,marginTop:30}}>{PH.map(([p,nm,co],i)=>{const k=k_(s,st('s2')+0.1+i*0.35,0.3);return <div key={p} style={{opacity:k,transform:`translateY(${(1-k)*40}px)`,width:310,background:'#fff',boxShadow:'0 14px 36px rgba(0,0,0,.25)',padding:'22px 0 20px',textAlign:'center',color:INK}}>
        <Face who={p} size={210} style={{margin:'0 auto'}}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,marginTop:14,...nw}}>{nm}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:27,color:'#6b7280',...nw}}>{co}　CEO</div></div>;})}</div></div>}
    {/* 3〜4：2028年 */}
    {o3>0&&<div style={{position:'absolute',left:0,right:0,top:190,opacity:o3,textAlign:'center'}}>
      <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:170,lineHeight:1.15,color:'#fff',background:ORANGE,padding:'0 50px',...nw}}>2028年</div>
      <div style={{marginTop:18,opacity:k3}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:76,color:INK,background:'rgba(255,255,255,.97)',padding:'8px 36px',boxShadow:'0 10px 26px rgba(0,0,0,.2)',...nw}}>AIが、<span style={{color:RED}}>AIの研究者</span>になる</div></div>
      <div style={{marginTop:18,opacity:k4}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:50,color:'#fff',background:BLUE,padding:'8px 30px',...nw}}>予測｜OpenAIの日付つきの目標</div></div></div>}
    {/* 5：コピー */}
    <Head o={o5} top={210} a={'AIの研究者は'} b={'コピーで増える'} kb={k5} sb={124}/>
    {/* 6：はしご */}
    <Head o={o6} top={210} a={<>AIが、{O('次のAI')}を作る</>} b={'次は、もっと速く'} kb={k6} sb={110}/>
    {/* 7〜9：2,000倍 */}
    {o7>0&&<div style={{position:'absolute',left:0,right:0,top:180,opacity:o7,textAlign:'center'}}>
      <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:62,color:'#fff',background:'rgba(20,24,32,.9)',padding:'8px 36px',...nw}}>研究の速さ（予測「AI 2027」）</div>
      <div style={{opacity:k7,transform:`scale(${0.7+0.3*k7})`,fontFamily:SANS,fontWeight:900,fontSize:250,lineHeight:1.1,color:'#ffd58a',textShadow:'0 8px 30px rgba(0,0,0,.6)',...nw}}>2,000<span style={{fontSize:130}}>倍</span></div>
      <div style={{opacity:k8*(1-o9)}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:80,color:'#fff',background:RED,padding:'6px 40px',...nw}}>1年分が、4時間半</div></div>
      {o9>0&&<div style={{position:'absolute',left:90,right:90,top:470,opacity:o9,color:'#fff'}}>
        <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontWeight:900,fontSize:64}}><div style={nw}>朝ごはん</div><div style={nw}>昼ごはん</div></div>
        <div style={{height:70,background:'rgba(255,255,255,.25)',borderRadius:35,marginTop:14,overflow:'hidden'}}><div style={{width:`${kb*100}%`,height:'100%',background:RED}}/></div>
        <div style={{opacity:k9,transform:`scale(${0.8+0.2*k9})`,marginTop:22,fontFamily:SANS,fontWeight:900,fontSize:112,color:'#ffd58a',...nw}}>この間に、1年分</div></div>}</div>}
    <Head o={oG} top={210} a={'この未来を、最初に予想したのは'} b={'60年前の数学者'} kb={kG} sa={62} sb={112} bc={BLUE}/>
    {/* 11〜13：60年前の文 */}
    {o10>0&&<AbsoluteFill style={{opacity:o10,background:'#f7f5ef'}}>
      <div style={{position:'absolute',left:0,right:0,top:200,textAlign:'center'}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:BLUE,padding:'8px 36px',...nw}}>1965年　数学者 I・J・グッド</div></div>
      <div style={{position:'absolute',left:60,right:60,top:340,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.2)',padding:'40px 50px 44px',color:INK,textAlign:'center'}}>
        <div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,lineHeight:1.42}}><div style={{opacity:q1,...nw}}>「最初の超知能は、</div><div style={{opacity:q2,...nw}}>人類<span style={{color:'#fff',background:RED,padding:'0 14px'}}>最後の発明</span></div><div style={{opacity:q2,...nw}}>になる<span style={{opacity:k12*blink,color:RED,fontWeight:900}}> ……</span>」</div></div>
        <div style={{opacity:q2,fontFamily:TIMES,fontStyle:'italic',fontSize:36,lineHeight:1.3,color:'#4b5563',marginTop:26}}>“the first ultraintelligent machine is the last invention that man need ever make, <span style={{color:RED,fontStyle:'normal',fontWeight:700}}>…</span>”</div></div>
      <div style={{position:'absolute',left:0,right:0,top:960,textAlign:'center'}}>
        <div style={{opacity:k12*(1-k13),display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:84,color:'#fff',background:RED,padding:'8px 44px',transform:`rotate(-3deg) scale(${1.3-0.3*k12})`,...nw}}>この文には、続きがある</div></div>
      <div style={{position:'absolute',left:0,right:0,top:900,textAlign:'center',opacity:k13}}>
        <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:96,color:'#fff',background:'rgba(20,24,32,.92)',padding:'8px 50px',...nw}}>続きは、本編で</div>
        <div style={{marginTop:22}}><div style={{display:'inline-block',opacity:k13b,transform:`scale(${pulse})`,fontFamily:SANS,fontWeight:900,fontSize:70,color:'#fff',background:RED,padding:'10px 60px',borderRadius:60,...nw}}>チャンネル登録</div></div></div>
    </AbsoluteFill>}
    <Sub s={s}/>
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z11s/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('z11/bgm.mp3')} volume={(fr:number)=>0.12*Math.min(1,fr/8)*Math.min(1,Math.max(0,(S11_DUR-fr)/12))}/>}
  </AbsoluteFill>;};
