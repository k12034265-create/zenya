// 3本目「AIは、わざと負けている」サムネ作り直し：写真風の机と答案
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SANS,SERIF} from './Pilot';
import {woodTex} from './DKit';

const cv=(w:number,h:number,draw:(x:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;draw(x);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const rnd=(s:number)=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
// 答案用紙
const sheet=(score:string,seed:number,marks:string)=>cv(1240,1754,x=>{const r=rnd(seed);
  x.fillStyle='#fbf8f0';x.fillRect(0,0,1240,1754);
  for(let i=0;i<3000;i++){x.fillStyle=`rgba(120,100,70,${r()*0.05})`;x.fillRect(r()*1240,r()*1754,2,2);}
  x.strokeStyle='#3d4a63';x.lineWidth=4;x.strokeRect(70,70,1100,1614);
  x.fillStyle='#2a3348';x.font='700 64px "Noto Serif CJK JP"';x.fillText('化学テスト',110,170);
  x.font='500 40px "Noto Sans CJK JP"';x.fillText('氏名',760,170);x.strokeRect(850,110,280,80);
  x.font='italic 700 62px "Noto Serif CJK JP"';x.fillStyle='#1d2a44';x.fillText('A I',920,175);
  x.lineWidth=2;x.strokeStyle='#9aa4b8';
  for(let k=0;k<10;k++){const y=290+k*135;x.fillStyle='#2a3348';x.font='500 36px "Noto Sans CJK JP"';x.fillText(`問${k+1}`,110,y);
    for(let j=0;j<3;j++){x.fillStyle='#c5ccd8';x.fillRect(220,y-28+j*30,600+r()*250,8);}
    x.strokeRect(930,y-50,200,90);x.fillStyle='#2b2b2b';x.font='700 48px "Noto Sans CJK JP"';x.fillText(['ア','イ','ウ','エ'][Math.floor(r()*4)],1010,y+8);
    const ok=marks[k]==='o';x.strokeStyle='#d12a22';x.lineWidth=9;x.beginPath();
    if(ok){x.arc(1030,y-5,58,0,Math.PI*2);}else{x.moveTo(975,y-55);x.lineTo(1085,y+45);x.moveTo(1085,y-55);x.lineTo(975,y+45);}
    x.stroke();x.lineWidth=2;x.strokeStyle='#9aa4b8';}
  if(score){x.save();x.translate(560,160);x.rotate(-0.08);x.strokeStyle='#d12a22';x.lineWidth=10;x.beginPath();x.ellipse(0,0,190,110,0,0,Math.PI*2);x.stroke();x.fillStyle='#d12a22';x.font='700 150px "Noto Serif CJK JP"';x.textAlign='center';x.fillText(score,0,52);x.restore();}
});
const sticky=()=>cv(600,600,x=>{x.fillStyle='#ffe768';x.fillRect(0,0,600,600);const g=x.createLinearGradient(0,0,0,600);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(120,90,0,.12)');x.fillStyle=g;x.fillRect(0,0,600,600);
  x.fillStyle='#2b2b2b';x.font='700 82px "Noto Sans CJK JP"';x.save();x.translate(60,200);x.rotate(-0.03);x.fillText('6問、',0,0);x.fillText('まちがえよう',0,120);x.restore();
  x.font='500 40px "Noto Sans CJK JP"';x.fillStyle='#5a5030';x.fillText('（高すぎると消される）',60,480);});

const Paper:React.FC<any>=({tex,p,r=0,s=1,lift=0})=>(<mesh position={p} rotation={[-Math.PI/2+lift,0,r]} castShadow receiveShadow><planeGeometry args={[2.1*s,2.97*s]}/><meshStandardMaterial map={tex} roughness={0.9}/></mesh>);
const Pencil:React.FC<any>=({p,r=0})=>(<group position={p} rotation={[0,r,0]}><mesh rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[0.045,0.045,1.7,6]}/><meshStandardMaterial color="#e8b33a" roughness={0.6}/></mesh><mesh position={[0.93,0,0]} rotation={[0,0,-Math.PI/2]} castShadow><coneGeometry args={[0.045,0.16,6]}/><meshStandardMaterial color="#e9c99a"/></mesh><mesh position={[1.0,0,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.012,0.04,6]}/><meshStandardMaterial color="#222"/></mesh><mesh position={[-0.9,0,0]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[0.047,0.047,0.12,12]}/><meshStandardMaterial color="#b9b9b9" metalness={0.6} roughness={0.3}/></mesh><mesh position={[-1.0,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.044,0.044,0.1,12]}/><meshStandardMaterial color="#e88f9a"/></mesh></group>);

const Scene:React.FC<any>=({mode})=>{const top=React.useMemo(()=>sheet('40',3,'oxoxxoxxox'),[]);const under=React.useMemo(()=>sheet('100',9,'oooooooooo'),[]);const st=React.useMemo(()=>sticky(),[]);const wood=React.useMemo(()=>woodTex('#7a5232','#5e3c22',5,4),[]);
  const night=mode!=='day';
  return <>
    <ambientLight intensity={night?0.08:0.55}/>
    <spotLight position={[-1.5,6,2.5]} angle={0.55} penumbra={0.8} intensity={night?120:50} color={night?'#ffd9a8':'#ffffff'} castShadow shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-bias={-0.0003}/>
    {!night&&<directionalLight position={[4,8,3]} intensity={1.2}/>}
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[30,20]}/><meshStandardMaterial map={wood} roughness={0.7} color={night?'#b89070':'#ffffff'}/></mesh>
    <Paper tex={under} p={[-0.6,0.004,-0.25]} r={0.14}/>
    <Paper tex={top} p={[0.45,0.012,0.2]} r={-0.06}/>
    {mode==='day'&&<mesh position={[0.95,0.02,-0.1]} rotation={[-Math.PI/2,0,-0.04]} castShadow><planeGeometry args={[0.95,0.95]}/><meshStandardMaterial map={st} roughness={0.85}/></mesh>}
    <Pencil p={[1.6,0.05,1.3]} r={0.5}/>
    <mesh position={[-1.9,0.07,1.6]} rotation={[0,0.4,0]} castShadow><boxGeometry args={[0.45,0.14,0.22]}/><meshStandardMaterial color="#f4f1ea" roughness={0.8}/></mesh>
    {Array.from({length:14},(_,k)=><mesh key={k} position={[-1.7+Math.sin(k*2.3)*0.35,0.02,1.45+Math.cos(k*1.7)*0.25]} castShadow><sphereGeometry args={[0.025,6,6]}/><meshStandardMaterial color="#e9e4da"/></mesh>)}
  </>;};

const W:React.FC<any>=({children,size,color='#fff',style})=><div style={{fontFamily:SERIF,fontWeight:900,fontSize:size,lineHeight:1.1,color,whiteSpace:'nowrap',textShadow:'0 6px 24px rgba(0,0,0,.85), 0 0 2px rgba(0,0,0,.9)',...style}}>{children}</div>;

export const Thumb3R:React.FC<{v:number}>=({v})=>{
  const mode=v===3?'day':'night';
  const cam=v===1?[1.4,3.6,3.4]:v===2?[2.4,2.6,3.2]:[0.2,5.2,1.6];const look=v===1?[-0.5,0,-0.1]:v===2?[0.3,0,-0.2]:[0.1,0,-0.75];
  return <AbsoluteFill style={{background:'#0c0a08'}}>
    <ThreeCanvas width={1920} height={1080} shadows gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:v===2?34:v===3?44:38,position:cam as any}} onCreated={({camera})=>camera.lookAt(...(look as [number,number,number]))}>
      <Scene mode={mode}/>
    </ThreeCanvas>
    {v===1&&<><AbsoluteFill style={{background:'radial-gradient(ellipse at 65% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,.75) 100%)'}}/>
      <div style={{position:'absolute',left:70,top:90}}><W size={110}>AIは、</W><W size={210} style={{marginTop:6}}><span style={{color:'#ff3b30'}}>わざと</span></W><W size={160}>負けている</W></div></>}
    {v===2&&<><AbsoluteFill style={{background:'rgba(20,40,30,.35)',mixBlendMode:'multiply'}}/><AbsoluteFill style={{background:'repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 2px, rgba(0,0,0,0) 2px 5px)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,.8) 100%)'}}/>
      <div style={{position:'absolute',left:60,top:50,fontFamily:'monospace',fontSize:44,color:'#fff',fontWeight:700}}><span style={{color:'#ff3b30'}}>● REC</span>　CAM 03　試験室</div>
      <div style={{position:'absolute',right:60,top:50,fontFamily:'monospace',fontSize:44,color:'#fff',fontWeight:700}}>2025-09-17 03:12:44</div>
      <div style={{position:'absolute',left:70,bottom:90}}><W size={96} style={{fontFamily:SANS}}>見られている時だけ、</W><W size={150} style={{fontFamily:SANS}}>手を<span style={{color:'#ff3b30'}}>抜く</span>AI</W></div></>}
    {v===3&&<><div style={{position:'absolute',left:0,right:0,top:0,height:250,background:'linear-gradient(#fff 70%, rgba(255,255,255,0))'}}/>
      <div style={{position:'absolute',left:70,top:40}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:150,color:'#14213f',whiteSpace:'nowrap'}}>AIは、<span style={{color:'#d12a22'}}>わざと</span>負けている</div></div></>}
  </AbsoluteFill>;};
