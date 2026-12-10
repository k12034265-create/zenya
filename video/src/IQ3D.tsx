// IQの回（ep17B）冒頭の3D試作 v2。舞台表（坂道→白い事実→居間→廊下→タイトル）どおり。
// 声 public/iq/001〜007.wav、長さ public/iq/dur.json。BGM は BgmTrack（public/bgm/bgm.mp3）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp} from './SoftKit';
import {TOWN,Person} from './TownKit';
import {PERSON_S,Sitter,Chair,CHAIR_SEAT,DiningTable,DINING_TOP,Kitchen} from './LifeKit';
import {RoomShell,Mug,Plant,Bookshelf} from './RoomKit';
import {AiNet2} from './AiNet2';
import {SchoolFront,SchoolGate,SlopeRoad,slopeY,JpHouse,BareTree,HeightPillar,ReportSheet,PendantLamp,Corridor} from './SchoolKit';
import {BgmTrack} from './Bgm';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import './zfonts';

export const FPS=30;
export const SANS='"ZenyaSans","Hiragino Sans","Noto Sans JP",sans-serif';
export const SERIF='"Noto Serif JP","Hiragino Mincho ProN",serif';
export const LINES=[
  'IQ1万の超知能から見ると、人類最高の天才も、あなたも、点数は、ほぼ同じゼロです。',
  '見下されるのでも、笑われるのでもなく、点数欄に、差を書くための桁が、足りないのです。',
  '本当の話です。世界で広く使われる大人用のIQテストは、点数が160で終わります。',
  'あなたが最後にIQテストを受けたとき、点数欄に書かれたのは、同い年の人の中での、順位です。',
  'この点数欄を、4つの時間で見ます。1年後。3年後。10年後。そして、IQ1万の目。',
  '最後に、点数欄の隣にある、もう1つの欄を見ます。人類が一度も、採点してこなかった欄です。',
  '超知能の前夜。点数欄が、足りなくなる日の話です。',
];
let DUR:number[]=[8.2,7.6,7.7,8.0,9.2,8.2,5.2];
try{DUR=require('../public/iq/dur.json');}catch(e){}
const LEAD=0.35,GAP=0.3;
export const START=DUR.map((_,i)=>LEAD+DUR.slice(0,i).reduce((a,b)=>a+b+GAP,0));
export const IQ3D_DUR=Math.ceil((START[6]+DUR[6]+1.2)*FPS);
export const L=(i:number,off=0)=>START[i-1]+off;
const LINT=!!(getInputProps() as any).lint;
export const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
export const cl=(x:number)=>Math.max(0,Math.min(1,x));

// ---------- 1〜2行目：冬の朝の坂道と校舎 ----------
const skyTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#8fb3d6');gr.addColorStop(0.6,'#c9dcec');gr.addColorStop(1,'#eef0ee');g.fillStyle=gr;g.fillRect(0,0,16,256);
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
const SZ=-12.6; // 校舎の正面のz
const HOUSES:[number,number,number,number][]=[[-1,3.4,0,0],[-1,0.4,1,1],[-1,-2.7,2,0],[-1,-5.8,3,1],[1,3.0,5,1],[1,-0.1,6,0],[1,-3.2,7,1],[1,-6.3,8,0]];
const TOWNGRID:[number,number,number][]=(()=>{const a:[number,number,number][]=[];let i=0;for(const x of [-12,-8.5,-5.5,5.5,8.5,12])for(const z of [6,2.5,-1,-4.5,-8,-11.5,-15,-18.5]){a.push([x+((i*7)%3-1)*0.3,z,i]);i++;}return a;})();
const WALLS=['#ece5d8','#e9e6e0','#efe6d6','#e4e1da','#f1ebe0'];
export type SlopeOpt={v?:'eve'|'night',cam?:[number[],number[]],blank?:boolean,people?:boolean,extra?:any,town?:boolean};
export const Slope:React.FC<{s:number,o?:SlopeOpt}>=({s,o={}})=>{
  // カメラ：1行目は坂の下の低い所から見上げてゆっくり前へ。2行目は上がりながら掲示板へ寄る（1方向）
  const k1=ramp(s,L(1),L(2)),k2=ramp(s,L(2),L(3)-0.2);
  const p1=mix([0.9,0.42,7.4],[0.7,0.5,5.6],k1),l1=mix([-0.1,1.6,-12],[-0.1,1.8,-12],k1);
  const BY=slopeY(SZ+0.6)+4.75;const p2=mix([0.7,0.5,5.6],[0.15,BY-0.5,SZ+3.4],k2),l2=mix([-0.1,1.8,-12],[0,BY,SZ-1.6],k2);
  const pos=o.cam?o.cam[0]:s<L(2)?p1:p2,look=o.cam?o.cam[1]:s<L(2)?l1:l2;
  const V=o.v;const sky=V==='eve'?'#f0c9a4':V==='night'?'#1c2640':'#c9dcec';
  // 掲示板：1行目の頭で板がくるくる回って止まる（数字は画面の文字）。2行目の後半で5枚目が外れる
  const fl=o.blank?[0,0,0,0,0]:[0,1,2,3,4].map(i=>{const e=L(1,0.6+i*0.35);return s<e?(s-L(1))*3.2:Math.round((e-L(1))*3.2);});
  const drop=o.blank?0:cl((s-L(2,3.6))/2.2);
  const wave=0.5+0.5*Math.sin(s*5);
  return <>
    <SoftCam pos={pos} look={look} fov={42}/>
    <color attach="background" args={[sky]}/>
    <fog attach="fog" args={[V==='night'?'#1c2640':V==='eve'?'#efcfb2':'#dfe7ee',o.town?40:22,o.town?120:52]}/>
    {V==='night'?<><hemisphereLight args={['#6f80b0','#2a2433',0.9]}/><directionalLight position={[-6,9,6]} intensity={0.5} color="#a9b9e6"/><ambientLight intensity={0.25} color="#ffd9a8"/></>
    :V==='eve'?<><hemisphereLight args={['#ffe2c4','#a08a78',1.0]}/><directionalLight position={[10,3.2,2]} intensity={2.1} color="#ffc48a"/><directionalLight position={[-6,4,-10]} intensity={0.35} color="#c9d3ef"/></>
    :<><hemisphereLight args={['#eef4fb','#b5a894',1.15]}/><directionalLight position={[-8,7,4]} intensity={1.9} color="#fff1dc"/><directionalLight position={[6,4,-10]} intensity={0.45} color="#dfeaf6"/></>}
    {!V&&<mesh position={[0,10,-40]}><planeGeometry args={[110,40]}/><meshBasicMaterial map={skyTex()} fog={false}/></mesh>}
    {o.town&&TOWNGRID.map(([x,z,i])=><JpHouse key={'g'+i} at={[x,slopeY(z),z]} rotY={(i%4)*Math.PI/2} w={2.4} d={2.3} wall={WALLS[i%5]} base={0.6} seed={i+20} balcony={i%3===0}/>)}
    {o.extra}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.02,0]}><planeGeometry args={[90,90]}/><meshStandardMaterial color="#c8c3b8" roughness={1}/></mesh>
    <SlopeRoad len={18.9} z0={7}/>
    {/* 校舎の敷地（坂の上の平らな所） */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,slopeY(SZ+0.6)+0.001,SZ-2]}><planeGeometry args={[20,6]}/><meshStandardMaterial color="#cbbfa8" roughness={1}/></mesh>
    <mesh position={[0,slopeY(SZ+0.6)/2,SZ+0.5]}><boxGeometry args={[20,slopeY(SZ+0.6),0.2]}/><meshStandardMaterial color="#c9c4b9" roughness={1}/></mesh>
    <SchoolFront at={[0,slopeY(SZ+0.6),SZ-1.8]} flip={fl} drop={drop}/>
    <SchoolGate at={[0,slopeY(SZ+0.6),SZ+0.3]} gap={2.4} wall={3.6}/>
    {HOUSES.map(([side,z,i,b])=><JpHouse key={i} at={[side*2.55,slopeY(z),z]} rotY={side<0?Math.PI/2:-Math.PI/2} w={2.4} d={2.3} wall={WALLS[i%5]} base={0.6} seed={i} balcony={b===1}/>)}
    {[1.6,-3.0,-7.6].map((z,i)=><group key={'t'+i} userData={{float:true}}><BareTree at={[-1.85,slopeY(z)+0.05,z]} s={1.0} seed={i+3}/><BareTree at={[1.85,slopeY(z-2.2)+0.05,z-2.2]} s={0.95} seed={i+11}/></group>)}
    {o.people!==false&&<>
    {/* 人：手前に母と妹（後ろ姿で校門を見送る）、坂の途中で振り向いて手を振る受験生、校門に警備員 */}
    <group userData={{float:true}}>{/* 坂の人と木：斜めの道は箱の判定で「乗っている」と分からないので、接地は slopeY で合わせて判定から外す */}
    <Person at={[-0.95,0.002,3.4]} rotY={Math.PI+0.15} s={1.0} cloth="#c98576" pants="#4a4f5a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[1]} hairStyle="bob" bag face="smile"/>
    <Person at={[-0.55,0.002,3.55]} rotY={Math.PI-0.1} s={1.0} kid cloth="#d9b48a" pants={TOWN.SKIN[0]} skirt="#c96a6a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="twin" wave={0.3+0.25*wave} face="open"/>
    <Person at={[0.25,slopeY(1.2),1.2]} rotY={-0.35} cloth="#2f3a4f" pants={TOWN.SKIN[0]} skirt="#2f3a4f" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="long" wave={0.55+0.35*wave} bag face="happy"/>
    {/* 赤いマフラー（受験生の首） */}
    <mesh position={[0.25,slopeY(1.2)+0.47,1.2]} rotation={[0,-0.35,0]} userData={{lintSkip:true}}><torusGeometry args={[0.062,0.022,8,20]}/><meshStandardMaterial color="#d9423b" roughness={0.8}/></mesh>
    </group>
    <Person at={[1.35,slopeY(SZ+0.6),SZ+0.6]} rotY={0.2} old cloth="#2f4a6b" pants="#2b3445" face="smile"/>
    {/* 遠くの受験生 */}
    <group userData={{float:true}}>{[[-0.6,-4.5,0],[0.5,-7.2,1],[-0.3,-9.6,2]].map(([x,z0,i])=>{const z=z0-s*0.12;return <Person key={'w'+i} at={[x,slopeY(z),z]} rotY={Math.PI} cloth={['#2f3a4f','#3b4256','#2f3a4f'][i]} pants="#2b2e34" walk={s*4+i} bag face="smile" hairStyle={i===1?'pony':'short'} skirt={i===1?'#2f3a4f':undefined}/>;})}</group>
    </>}
    <AiNet2 f={s*30} p={[0,slopeY(SZ)+7.0,SZ-2.5]} s={0.9} power={0.8}/>
    {LINT&&<SceneLint s={s} tag="坂道"/>}
  </>;};

// ---------- 4行目：夜の居間 ----------
export const Living:React.FC<{s:number,cam?:[number[],number[]],flip?:number}>=({s,cam,flip=0})=>{
  const k=ramp(s,L(4),L(5));
  const pos=cam?cam[0]:mix([2.3,1.5,2.5],[1.5,1.32,1.95],k),look=cam?cam[1]:mix([-0.4,0.95,-0.9],[-0.3,0.86,-0.6],k);
  return <>
    <SoftCam pos={pos} look={look} fov={40}/>
    <color attach="background" args={['#1d2433']}/>
    <hemisphereLight args={['#ffe9cf','#5a4636',0.55]}/>
    <ambientLight intensity={0.25} color="#ffe2c2"/>
    <directionalLight position={[2,3,3]} intensity={0.35} color="#ffe6c8"/>
    <RoomShell w={5.4} d={4.6} h={2.6} at={[0,0,-0.6]} lights={false} wall="#efe4d2"/>
    {/* 夜の窓（奥の壁）：外の家の灯り */}
    <group position={[-1.0,0,-2.895]}>
      <mesh position={[0,1.45,0]}><planeGeometry args={[1.6,1.2]}/><meshBasicMaterial color="#1e2a40" toneMapped={false}/></mesh>
      {[[-0.5,1.2],[0.3,1.35],[0.55,1.1],[-0.2,1.5],[0.1,1.25]].map(([x,y],i)=><mesh key={i} position={[x,y,0.005]}><planeGeometry args={[0.06,0.05]}/><meshBasicMaterial color="#f3cf8a" toneMapped={false}/></mesh>)}
      {[[-0.82,0],[0.82,0]].map(([x],i)=><mesh key={'f'+i} position={[x,1.45,0.035]}><boxGeometry args={[0.06,1.3,0.06]}/><meshStandardMaterial color="#f2ede4"/></mesh>)}
      <mesh position={[0,1.45,0.03]}><boxGeometry args={[0.04,1.2,0.05]}/><meshStandardMaterial color="#f2ede4"/></mesh>
      {/* カーテン */}
      {[-1,1].map(q=><mesh key={q} position={[q*1.0,1.3,0.02]}><boxGeometry args={[0.32,1.7,0.04]}/><meshStandardMaterial color="#d8cbb4" roughness={0.95}/></mesh>)}
    </group>
    <Kitchen at={[1.6,0,-2.55]} w={2.0}/>
    <Bookshelf at={[-2.45,0,-1.6]} rotY={Math.PI/2} w={1.0} h={1.6} seed={3}/>
    <Plant at={[-2.3,0,-2.4]} s={1.1} seed={2}/>
    <HeightPillar at={[-2.62,0,-0.4]} marks={10} hl={-1}/>
    <DiningTable at={[-0.2,0,-0.3]} w={1.5} d={0.85} chairs={0}/>
    <Chair at={[-0.6,0,-0.95]}/><Chair at={[0.2,0,-0.95]}/>
    <Sitter at={[-0.6,CHAIR_SEAT,-0.95]} cloth="#8d8f92" pants="#3b4252" skin={TOWN.SKIN[1]} hair={TOWN.HAIR[0]} arm={0.55} face="open"/>
    <Sitter at={[0.2,CHAIR_SEAT,-0.95]} cloth="#e9dfcc" pants="#5d6b7a" skirt="#5d6b7a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[1]} hairStyle="bob" arm={0.55} face="smile"/>
    <group position={[-0.22,DINING_TOP+0.14*Math.sin(flip*Math.PI),-0.28]} rotation={[0,0.12,flip*Math.PI]} userData={flip>0&&flip<1?{float:true}:{}}><ReportSheet at={[0,0,0]} w={0.46} red/>{flip>0&&<mesh position={[0,-0.002,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.46,0.325]}/><meshStandardMaterial color="#f7f4ec" roughness={0.9}/></mesh>}</group>
    <Mug at={[-0.75,DINING_TOP,-0.15]}/>
    <Person at={[1.05,0,-2.05]} rotY={-0.35} s={PERSON_S} cloth="#c9a98a" pants="#5d6b7a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="bob" face="smile"/>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,2.6,-0.6]}><planeGeometry args={[5.4,4.6]}/><meshStandardMaterial color="#f3eee5" side={THREE.DoubleSide}/></mesh>
    <PendantLamp at={[-0.2,2.6,-0.3]} drop={0.95}/>
    {LINT&&<SceneLint s={s} tag="居間"/>}
  </>;};

// ---------- 5〜6行目：学校の廊下 ----------
export const Hall:React.FC<{s:number}>=({s})=>{
  // 5行目：後ろから受験生を追う。6行目：前に回って顔を見せ、最後に振り返って奥の扉が開く
  const k=ramp(s,L(5),L(7)-0.3);
  const z=mix([0.6],[-11.0],k)[0];
  const sz=z-1.7;
  const endOpen=cl((s-L(6,4.9))/2.0);
  const front=s>=L(6);const kp=ramp(s,L(6,4.4),L(6,5.4));
  const cp:[number,number,number]=front?[-0.25,1.5,sz-2.7]:[0.15,1.55,z];
  const cl6=mix([0.35,1.35,sz],[0.0,1.45,-18],kp) as [number,number,number];
  return <>
    <SoftCam pos={cp} look={front?cl6:[0.05,1.3,z-6]} fov={front?44:50}/>
    <color attach="background" args={['#eef1f2']}/>
    <hemisphereLight args={['#fbf8f1','#b8ab95',1.2]}/>
    <directionalLight position={[-6,5,2]} intensity={1.0} color="#fff3df"/>
    <Corridor len={18} w={2.8} h={3.0} doors={4} endOpen={endOpen}/>
    <Person at={[0.35,0,sz]} rotY={Math.PI} s={PERSON_S} cloth="#2f3a4f" pants={TOWN.SKIN[0]} skirt="#2f3a4f" hair={TOWN.HAIR[0]} hairStyle="long" walk={s*5.5} bag face="smile"/>
    {LINT&&<SceneLint s={s} tag="廊下"/>}
  </>;};

// ---------- 2Dの部品 ----------
export const Sub:React.FC<{s:number}>=({s})=>{const i=START.findIndex((a,j)=>s>=a-0.05&&s<a+DUR[j]+GAP*0.8);if(i<0)return null;
  return <div style={{position:'absolute',left:0,right:0,bottom:46,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',
    WebkitTextStroke:'9px rgba(30,34,44,0.92)',paintOrder:'stroke fill',letterSpacing:1,padding:'0 120px'}}>{LINES[i]}</div>;};
// 定点：左上の「点数欄」メーター（5桁。2行目で桁が足りなくなる）
export const Meter:React.FC<{s:number}>=({s})=>{
  const n=s<L(1,0.5)?0:s<L(1,2.4)?Math.floor(ramp(s,L(1,0.5),L(1,2.4))*10000):10000;
  const over=s>=L(2,3.6);const digs=String(n).padStart(5,'0').split('');
  return <div style={{position:'absolute',left:44,top:36,display:'flex',alignItems:'center',gap:10,padding:'10px 16px',borderRadius:10,background:'rgba(255,255,255,0.93)',boxShadow:'0 4px 14px rgba(0,0,0,0.12)',fontFamily:SANS}}>
    <span style={{fontSize:24,fontWeight:800,color:'#3b3f4a'}}>点数欄</span>
    {digs.map((d,i)=><span key={i} style={{width:34,height:46,borderRadius:6,background:'#f6f2e8',border:'2px solid '+(over&&i===0?'#d9423b':'#c9ced4'),display:'flex',alignItems:'center',justifyContent:'center',fontSize:32,fontWeight:900,color:'#2f3540',
      transform:over&&i===4?`translateY(${Math.min(60,(s-L(2,3.6))*80)}px) rotate(${Math.min(40,(s-L(2,3.6))*50)}deg)`:'none',opacity:over&&i===4?Math.max(0,1-(s-L(2,4.4))):1}}>{d}</span>)}
    {over&&<span style={{fontSize:26,fontWeight:900,color:'#d9423b',marginLeft:4}}>桁が足りない</span>}
  </div>;};
export const Pop:React.FC<{s:number,a:number,b:number,children:any,style?:any}>=({s,a,b,children,style})=>{if(s<a||s>b)return null;const k=ramp(s,a,a+0.35),o=1-ramp(s,b-0.3,b);
  return <div style={{position:'absolute',opacity:k*o,transform:`translateY(${(1-k)*18}px)`,...style}}>{children}</div>;};
export const Big:React.FC<{children:any,size?:number}>=({children,size=110})=><div style={{fontFamily:SANS,fontWeight:900,fontSize:size,color:'#2b2f3a',lineHeight:1.15,WebkitTextStroke:'14px #fff',paintOrder:'stroke fill',whiteSpace:'nowrap'}}>{children}</div>;
export const R:React.FC<{children:any}>=({children})=><span style={{color:'#d9423b'}}>{children}</span>;
export const Tag:React.FC<{kind:'fact'|'if',children:any}>=({kind,children})=><div style={{display:'inline-flex',alignItems:'center',gap:12,fontFamily:SANS,fontSize:24,color:'#3b3f4a'}}>
  <span style={{padding:'4px 12px',borderRadius:4,background:kind==='fact'?'#3f8f5a':'#e08a2e',color:'#fff',fontWeight:800}}>{kind==='fact'?'実際にあったこと':'もしも'}</span>{children}</div>;
export const XCard:React.FC<{label:string,s:number,a:number}>=({label,s,a})=>{const k=ramp(s,a,a+0.25);const x=ramp(s,a+0.35,a+0.6);
  return <div style={{position:'relative',padding:'18px 34px',borderRadius:12,background:'#fff',boxShadow:'0 6px 20px rgba(0,0,0,0.15)',fontFamily:SANS,fontWeight:800,fontSize:54,color:'#3b3f4a',transform:`scale(${0.8+0.2*k})`,opacity:k}}>
    {label}<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:150,fontWeight:900,color:'#d9423b',opacity:x*0.85,transform:`scale(${1.4-0.4*x})`}}>×</div></div>;};

// 3行目：白い紙の事実パネル（WAIS-IV の点数の範囲）
export const FactPanel:React.FC<{s:number}>=({s})=>{const a=L(3);const k=ramp(s,a+1.4,a+4.2);
  return <AbsoluteFill style={{background:'#f6f2ea'}}>
    <div style={{position:'absolute',left:120,top:96,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#2b2f3a'}}>大人用のIQテストの点数は、<R>160で終わる</R></div>
    <div style={{position:'absolute',left:120,top:180,fontFamily:SANS,fontSize:28,color:'#6b7280'}}>世界で広く使われる検査の、全体の点数（全検査IQ）の範囲</div>
    {/* 物差し：40〜160、右端に天井の板 */}
    <div style={{position:'absolute',left:160,top:400,width:1500,height:34,borderRadius:17,background:'#e3ded3'}}/>
    <div style={{position:'absolute',left:160,top:400,width:1500*k,height:34,borderRadius:17,background:'#4f86c6'}}/>
    {[40,70,100,130,160].map((v,i)=><div key={v} style={{position:'absolute',left:160+i*375-40,top:452,width:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:v===160?56:40,color:v===160?'#d9423b':'#3b3f4a'}}>{v}</div>)}
    <div style={{position:'absolute',left:1655,top:330,width:22,height:200,borderRadius:6,background:'#d9423b',opacity:ramp(s,a+3.8,a+4.3)}}/>
    <div style={{position:'absolute',left:1700,top:360,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#d9423b',opacity:ramp(s,a+4.0,a+4.6),lineHeight:1.2}}>ここで<br/>終わり</div>
    <div style={{position:'absolute',left:120,bottom:170}}><Tag kind="fact">ウェクスラー成人知能検査 第4版（WAIS-IV）／全検査IQ 40〜160</Tag></div>
  </AbsoluteFill>;};

// 7行目：タイトル
export const Title:React.FC<{s:number}>=({s})=>{const a=L(7);const k=ramp(s,a,a+0.6),k2=ramp(s,a+1.4,a+2.0);
  return <AbsoluteFill style={{background:'#f6f2ea',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SANS,fontSize:40,fontWeight:800,color:'#6b7280',opacity:k,letterSpacing:8}}>超知能の前夜</div>
    <div style={{marginTop:24,fontFamily:SANS,fontSize:104,fontWeight:900,color:'#2b2f3a',opacity:k2,transform:`translateY(${(1-k2)*20}px)`}}>点数欄が、<R>足りなくなる日</R></div>
    <div style={{marginTop:40,display:'flex',gap:16,opacity:k2}}>{[0,1,2,3,4].map(i=><div key={i} style={{width:70,height:92,borderRadius:10,background:'#fff',border:'3px solid '+(i===4?'#d9423b':'#c9ced4')}}/>)}</div>
  </AbsoluteFill>;};

export const Canvas3:React.FC<{children:any,exposure?:number}>=({children,exposure=1.1})=>
  <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:exposure}} camera={{fov:42,position:[0,2,8],near:0.05,far:160}}>{children}</ThreeCanvas>;

export const IQOpenBody:React.FC<{s:number,sub?:boolean}>=({s,sub=true})=>{
  const scene=s<L(3)-0.1?'slope':s<L(4)-0.1?'fact':s<L(5)-0.1?'living':s<L(7)-0.1?'hall':'title';
  return <>
    {scene==='slope'&&<Canvas3 exposure={1.12}><Slope s={s}/></Canvas3>}
    {scene==='fact'&&<FactPanel s={s}/>}
    {scene==='living'&&<Canvas3 exposure={1.25}><Living s={s}/></Canvas3>}
    {scene==='hall'&&<Canvas3 exposure={1.05}><Hall s={s}/></Canvas3>}
    {scene==='title'&&<Title s={s}/>}
    <TextRoot>
      {scene!=='title'&&<Meter s={s}/>}
      {/* 1行目：答えの1文を大きく */}
      <Pop s={s} a={L(1,0.4)} b={L(2)} style={{left:0,right:0,top:170,display:'flex',justifyContent:'center'}}><Big size={96}>IQ <R>10000</R> の目には</Big></Pop>
      <Pop s={s} a={L(1,4.2)} b={L(2)} style={{left:0,right:0,top:300,display:'flex',justifyContent:'center'}}><Big size={84}>天才も、あなたも、点数は <R>ほぼ0</R></Big></Pop>
      {/* 2行目：否定は1回（2枚のカードに赤い×）→桁が足りない */}
      <Pop s={s} a={L(2,0.1)} b={L(2,3.4)} style={{left:0,right:0,top:200,display:'flex',justifyContent:'center',gap:60}}><XCard label="見下される" s={s} a={L(2,0.1)}/><XCard label="笑われる" s={s} a={L(2,1.1)}/></Pop>
      <Pop s={s} a={L(2,3.6)} b={L(3)} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={104}>差を書く<R>桁が、足りない</R></Big></Pop>
      {/* 4行目 */}
      <Pop s={s} a={L(4,4.6)} b={L(5)} style={{left:90,top:170}}><div style={{padding:'16px 28px',borderRadius:12,background:'rgba(255,255,255,0.95)',fontFamily:SANS,fontWeight:800,fontSize:44,color:'#2b2f3a'}}>点数欄＝<R>同い年の中での順位</R></div></Pop>
      {scene==='living'&&<div style={{position:'absolute',right:60,top:40}}><Tag kind="if">このチャンネルが描いた場面</Tag></div>}
      {/* 5行目：4つの時間（扉の札） */}
      {['1年後','3年後','10年後','IQ1万の目'].map((t,i)=>{const a=[L(5,2.6),L(5,3.9),L(5,5.1),L(5,6.6)][i];
        return <Pop key={t} s={s} a={a} b={L(6,0.4)} style={{left:150+i*420,top:150}}><div style={{padding:'14px 26px',borderRadius:12,background:i===3?'#d9423b':'#fff',color:i===3?'#fff':'#2b2f3a',fontFamily:SANS,fontWeight:900,fontSize:50,boxShadow:'0 6px 18px rgba(0,0,0,0.15)'}}>{t}</div></Pop>;})}
      {/* 6行目：もう1つの欄 */}
      <Pop s={s} a={L(6,2.8)} b={L(7)} style={{left:0,right:0,top:170,display:'flex',justifyContent:'center'}}><Big size={92}>人類が<R>採点してこなかった欄</R>？</Big></Pop>
      {sub&&scene!=='title'&&<Sub s={s}/>}
      {LINT&&<HtmlLint s={s} tag="文字"/>}
    </TextRoot>
  </>;};
export const IQ3D:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;
  return <AbsoluteFill style={{background:'#000'}}>
    <IQOpenBody s={s}/>
    {LINES.map((_,i)=><Sequence key={i} from={Math.round(START[i]*FPS)} layout="none"><Audio src={staticFile(`iq/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={IQ3D_DUR} fps={FPS}/>
  </AbsoluteFill>;};

export const RootIQ3D=()=>(<Composition id="IQ3D" component={IQ3D} durationInFrames={IQ3D_DUR} fps={FPS} width={1920} height={1080}/>);
