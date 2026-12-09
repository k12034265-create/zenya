// 15本目B ショート（1080x1920・約47秒）：ケーキ→物差し(25歳)→会社の席→物差し(10歳・45歳)→本編へ
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,Composition,Audio,Sequence,staticFile,useCurrentFrame,interpolate,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {TextRoot} from './TextFit';
import {RBox} from './SoftKit';
import {Chair,Sitter} from './LifeKit';
import {NumCandle,BirthdayCake,AgeRuler,AGES,rulerX,AGE} from './AgeKit';
import {TOWN} from './TownKit';
import DURS from './short15dur.json';
const FPS=30,LEAD=0.35,GAP=0.25;
const SANS='"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif';
const ST:React.CSSProperties={fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'14px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',textAlign:'center',position:'absolute',left:0,right:0,lineHeight:1.15};
export const S15=[
'超知能が生まれた日に、ミナトという男の子が生まれました。',
'85年の人生で、一番ひどい歳は、25歳です。',
'ハーバード大学の調査では、生成AIを入れた会社で、新人と若手の雇用が、2年で約8パーセント減りました。ベテランの雇用は、ほぼ変わっていません。',
'40人の部署なら、3つの席が、最初から空いています。辞めさせるのではなく、最初から入れないのです。',
'45歳は、今のところ守られる側。10歳は、むしろ得をするかもしれません。では、65歳は。続きは、本編で。'];
const DUR=(DURS as number[]);
const T:number[]=[];{let t=LEAD;DUR.forEach(d=>{T.push(t);t+=d+GAP;});}
const E=(i:number)=>T[i-1]+DUR[i-1];const TS=(i:number)=>T[i-1];
export const S15_DUR=Math.round((E(5)+2.2)*FPS);
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const V=(a:number[])=>new THREE.Vector3(a[0],a[1],a[2]);
const RZ=-40,OX=60;
type K={a:number,b:number,p0:number[],l0:number[],p1:number[],l1:number[],fov?:number};
const CAMS:K[]=[
 {a:0,b:E(1)+GAP,p0:[0.5,1.55,5.2],l0:[0,1.25,0],p1:[0.15,1.5,3.7],l1:[0,1.3,0]},
 {a:E(1)+GAP,b:E(2)+GAP,p0:[rulerX(0)+1.6,1.6,RZ+5.6],l0:[rulerX(0)+2.2,1.2,RZ],p1:[rulerX(25)+0.5,1.7,RZ+6.0],l1:[rulerX(25),1.3,RZ]},
 {a:E(2)+GAP,b:E(4)+GAP,p0:[OX+0.2,10.5,4.8],l0:[OX,0,0.3],p1:[OX+0.8,7.4,3.2],l1:[OX,0,0.2],fov:50},
 {a:E(4)+GAP,b:E(5)-1.0,p0:[rulerX(25)+0.6,1.7,RZ+6.0],l0:[rulerX(25),1.3,RZ],p1:[0,2.7,RZ+13.5],l1:[0,1.3,RZ]},
 {a:E(5)-1.0,b:S15_DUR/FPS,p0:[0.4,1.5,4.8],l0:[0,1.25,0],p1:[0.1,1.45,4.0],l1:[0,1.3,0]},
];
const camAt=(s:number)=>{let k=CAMS[0];for(const c of CAMS)if(s>=c.a)k=c;const u=sm((s-k.a)/Math.max(0.01,k.b-k.a));
  return {p:V(k.p0).lerp(V(k.p1),u),l:V(k.l0).lerp(V(k.l1),u),fov:k.fov||38};};
const Rig:React.FC<{s:number}>=({s})=>{const {camera}=useThree();const c=camAt(s);
  React.useLayoutEffect(()=>{const cam=camera as THREE.PerspectiveCamera;cam.position.copy(c.p);cam.fov=c.fov;cam.updateProjectionMatrix();cam.lookAt(c.l);});return null;};
const Room:React.FC<{at:number[],floor?:string,wall?:string}>=({at,floor='#4a4256',wall='#3d3a58'})=><group position={at as any}>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={floor} roughness={1}/></mesh>
  <mesh position={[0,3,-9]}><planeGeometry args={[60,12]}/><meshStandardMaterial color={wall} roughness={1}/></mesh></group>;
const EMPTY=[[3,3],[1,5],[4,1]];  // 列,行
const Office:React.FC<{s:number}>=({s})=>{const k=cl((s-(TS(4)+1.0))/0.6);
  return <group position={[OX,0,0]}>
  <Room at={[0,0,0]} floor="#b9bcc2" wall="#e9e6dd"/>
  {Array.from({length:40}).map((_,i)=>{const c=i%5,r=Math.floor(i/5);const x=(c-2)*0.95,z=(r-3.5)*0.95;const e=EMPTY.some(([cc,rr])=>cc===c&&rr===r);
    return <group key={i}><Chair at={[x,0,z]} rotY={Math.PI}/>
      {e?<RBox w={0.5} h={0.04} d={0.5} r={0.01} at={[x,0.46,z]} color={k>0.5?'#e2554a':'#c9ced4'} shadow={false}/>
        :<Sitter at={[x,0.45,z]} rotY={Math.PI} s={2.6} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} hair={TOWN.HAIR[i%TOWN.HAIR.length]} face="flat"/>}</group>;})}
  <hemisphereLight args={['#ffffff','#b8bcc4',1.1]}/><directionalLight position={[3,9,6]} intensity={1.3}/>
</group>;};
const RulerRoom:React.FC<{s:number,lit:number[]}>=({s,lit})=><group>
  <Room at={[0,0,RZ]}/>
  <group position={[0,0,RZ]}><AgeRuler lit={lit} marks={[10,25,45]}/></group>
  <hemisphereLight args={['#7a78a0','#2c2838',1.2]}/>
  <spotLight position={[camAt(s).l.x+0.8,4.8,RZ+3]} angle={0.9} penumbra={0.9} intensity={220} color="#ffe2b8" target-position={[camAt(s).l.x,1,RZ]}/>
</group>;
const CakeRoom:React.FC<{s:number}>=({s})=><group>
  <Room at={[0,0,0]}/>
  <RBox w={2.8} h={0.74} d={1.6} r={0.04} at={[0,0,0]} color="#8b5e3c" rough={0.7}/>
  <BirthdayCake at={[0,0.74,0]}>{s<TS(2)-0.1?<NumCandle plain t={s} color={AGE.WAX[0]}/>:<NumCandle digits="25" t={s} color={AGE.WAX[0]}/>}</BirthdayCake>
  <hemisphereLight args={['#8a88a8','#3a3340',1.5]}/>
  <spotLight position={[0.8,4.6,2.2]} angle={0.55} penumbra={0.9} intensity={95} color="#ffe2b8" target-position={[0,0.9,0]}/>
  <pointLight position={[0,2.0,0.4]} intensity={4} distance={3.5} color="#ffb36b"/>
</group>;
const Card:React.FC<{top:number,h:number,children:any,o:number}>=({top,h,children,o})=><div style={{position:'absolute',left:70,right:70,top,height:h,background:'rgba(250,246,236,0.97)',borderRadius:36,opacity:o,boxShadow:'0 10px 30px rgba(0,0,0,.45)',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center'}}>{children}</div>;
export const Short15:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;
  const fi=(a:number,b:number)=>Math.min(cl((s-a)/0.35),cl((b-s)/0.3));
  const world=s<E(1)+GAP?0:s<E(2)+GAP?1:s<E(4)+GAP?2:s<E(5)-1.0?1:0;
  const lit=AGES.map(a=>a===25?cl((s-(TS(2)+1.2))/0.6)+(s>E(4)?0:0):a===45?cl((s-(TS(5)+0.5))/0.6):a===10?cl((s-(TS(5)+3.2))/0.6):0).map(x=>Math.min(1,x));
  const counter=Math.round(8*sm((s-(TS(3)+3.0))/1.4));
  const endA=cl((s-(E(5)-1.0))/0.5);
  const vol=(frame:number)=>{const t=frame/FPS;const base=t<30?0.16:0.09;return base*Math.min(1,(S15_DUR/FPS-t)/1.5);};
  const subs=[T.map((t,i)=>({a:t,b:E(i+1),txt:S15[i]}))][0];
  const cur=subs.findIndex(x=>s>=x.a-0.05&&s<=x.b+0.1);
  return <AbsoluteFill style={{background:'#1d1a28'}}>
    <ThreeCanvas width={1080} height={1920} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:38,position:[0,1.6,4],near:0.02,far:200}}>
      <Rig s={s}/>
      {world===0&&<CakeRoom s={s}/>}
      {world===1&&<RulerRoom s={s} lit={lit}/>}
      {world===2&&<Office s={s}/>}
    </ThreeCanvas>
    <TextRoot><AbsoluteFill>
      {/* 見出し */}
      <div style={{...ST,top:150,fontSize:100,opacity:fi(0,E(1)+GAP)}}>超知能と同じ日に<br/>生まれた男の子</div>
      <div style={{...ST,top:150,fontSize:96,opacity:fi(TS(2)-0.1,E(2)+GAP)}}>85年で<br/>一番ひどい歳は</div>
      <div style={{...ST,top:520,fontSize:330,color:'#ffe14a',lineHeight:1,opacity:fi(TS(2)+1.0,E(2)+GAP)}}>25歳</div>
      <div style={{...ST,top:130,fontSize:88,opacity:fi(TS(5),E(5)-1.0)}}>歳ごとに、<br/>最初に壊れる物が違う</div>
      {/* 数字のカード（3） */}
      <Card top={240} h={520} o={fi(TS(3)+1.8,E(3)+0.2)}>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:'#333',whiteSpace:'nowrap'}}>ハーバード大学｜履歴書 約6,500万人分</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:54,color:'#222',marginTop:18,whiteSpace:'nowrap'}}>新人・若手の雇用（導入から2年）</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:230,color:'#d8261c',lineHeight:1.05,whiteSpace:'nowrap'}}>−{counter}%</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:50,color:'#333',whiteSpace:'nowrap'}}>ベテラン：変化なし</div>
        <div style={{fontFamily:SANS,fontWeight:700,fontSize:36,color:'#666',marginTop:10,whiteSpace:'nowrap'}}>会社単位のデータ（個人の追跡ではない）</div>
      </Card>
      <Card top={300} h={300} o={fi(TS(4)+0.2,E(4)+0.2)}>
        <div style={{fontFamily:SANS,fontWeight:700,fontSize:40,color:'#666',whiteSpace:'nowrap'}}>このチャンネルの試算</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:76,color:'#222',whiteSpace:'nowrap'}}>40人の部署 → <span style={{color:'#d8261c'}}>3席</span>が空く</div>
      </Card>
      {/* 末尾 */}
      <div style={{position:'absolute',inset:0,background:`rgba(14,12,24,${endA*0.55})`}}/>
      <div style={{...ST,top:560,fontSize:120,lineHeight:1.25,opacity:endA}}>続きは、本編で</div>
      <div style={{...ST,top:820,fontSize:62,color:'#ffe14a',lineHeight:1.35,opacity:endA}}>超知能と同じ日に生まれた、ミナト<br/>85年の人生で、壊れていく順番</div>
      {/* 常時の札：創作と事実 */}
      <div style={{...ST,top:48,fontSize:36,WebkitTextStroke:'8px #000',opacity:0.95}}>ミナトは架空／研究は本物</div>
      {/* 字幕 */}
      {cur>=0&&<div style={{...ST,top:1230,fontSize:58,WebkitTextStroke:'12px #000',whiteSpace:'normal',padding:'0 70px',lineHeight:1.3,left:40,right:40,background:'rgba(0,0,0,0.5)',borderRadius:24,paddingTop:14,paddingBottom:14}} lang="ja">{subs[cur].txt}</div>}
    </AbsoluteFill></TextRoot>
    {T.map((t,i)=><Sequence key={i} from={Math.round(t*FPS)}><Audio src={staticFile(`z15s/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Audio src={staticFile('bgm15.mp3')} volume={vol}/>
  </AbsoluteFill>;};
export const RootS15=()=><Composition id="Short15" component={Short15} durationInFrames={S15_DUR} fps={FPS} width={1080} height={1920}/>;
