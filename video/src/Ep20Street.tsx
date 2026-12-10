// ep20 冒頭：朝の商店街を2階の高さから見下ろす（舞台表の冒頭1〜2）。歩く人は片足を上げたまま止まって見える
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp} from './SoftKit';
import {TOWN,Person,Tree,StreetLamp,Car,Building} from './TownKit';
import {STREET,StreetGround,SIDEWALK_Y,ShopHouse,FlowerStand,CafeSet,Umbrella,ShopKind,LongShade,RowShade,StreetTree,ABoard,HangingPot} from './StreetKit';
import {FlowerPot} from './PropKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const DUR=8*FPS;
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);

const skyTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#c9d3da');gr.addColorStop(0.5,'#e6e4dc');gr.addColorStop(0.8,'#f3e4cc');gr.addColorStop(1,'#f6dfbc');g.fillStyle=gr;g.fillRect(0,0,16,256);
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();

const FRONT=1.1+0.08+1.2; // 建物の前の面のx
// 右側の店の並び（z, 幅, 階, 種類, 壁, ひさし）
const RIGHT0:[number,number,number,ShopKind,number,number][]=[[3.2,2.2,3,'bakery',1,2],[0.9,2.3,4,'flower',0,1],[-1.5,2.4,3,'cafe',3,0],[-4.0,2.2,3,'plain',2,3],[-6.3,2.3,4,'plain',4,4],[-8.7,2.4,3,'flower',1,0],[-11.1,2.3,3,'plain',3,2],[-13.5,2.3,4,'bakery',0,1]];
const LEFT0:[number,number,number,ShopKind,number,number][]=[[3.0,2.3,3,'plain',2,0],[0.6,2.4,3,'cafe',4,1],[-1.9,2.3,4,'plain',1,3],[-4.3,2.4,3,'flower',3,4],[-6.8,2.3,3,'plain',0,2],[-9.2,2.4,4,'bakery',2,0],[-11.7,2.3,3,'plain',4,1]];
// 隣の家とぴったりくっつける（重なると同じ面が奪い合ってちらつく／すき間は影が抜ける）
type HRow=[number,number,number,ShopKind,number,number];
const abut=(a:HRow[]):HRow[]=>a.map((h,i)=>{const hi=i===0?h[0]+h[1]/2:(a[i-1][0]-a[i-1][1]/2+h[0]+h[1]/2)/2;
  const lo=i===a.length-1?h[0]-h[1]/2:(h[0]-h[1]/2+a[i+1][0]+a[i+1][1]/2)/2;return [(hi+lo)/2,hi-lo,h[2],h[3],h[4],h[5]] as HRow;});
const RIGHT=abut(RIGHT0),LEFT=abut(LEFT0);
// 歩く人（x, z, 向き 0=手前へ π=奥へ, 服, 女性, 子供, 老人）
const PEOPLE:[number,number,number,number,boolean,boolean,boolean][]=[
  [1.55,2.2,Math.PI,6,false,false,false],[1.9,-0.9,0,1,true,false,false],[1.45,-0.4,0,3,true,false,false],[1.8,-2.6,Math.PI,7,false,false,true],
  [1.5,-4.2,0,4,false,false,false],[1.95,-5.6,Math.PI,5,true,false,false],[1.6,-7.5,0,6,false,false,false],[1.85,-9.8,Math.PI,2,true,false,false],
  [-1.5,0.4,0,6,false,false,false],[-1.9,-0.9,Math.PI,3,true,true,false],[-1.65,-2.2,0,7,false,false,false],[-1.5,-3.9,0,4,true,false,false],
  [-1.95,-5.2,Math.PI,1,false,false,false],[-1.55,-7.0,0,5,true,false,false],[-1.8,-8.8,Math.PI,6,false,false,true],[-1.6,-10.6,0,2,true,false,false],
  [1.95,0.0,0,3,false,false,false],[2.0,-1.4,0,5,true,true,false],
];

const World:React.FC<{s:number}>=({s})=>{
  // カメラ：2階の高さから、通りの奥へゆっくり進む（1方向）
  const k=ramp(s,0,DUR/FPS);
  const pos=mix([-1.2,2.7,5.2],[-1.2,2.65,4.6],k),look=mix([1.5,0.35,-1.4],[1.5,0.35,-1.9],k);
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <StreetScene/>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

// くすんだ通勤の服（見本の色）。赤は傘の1点だけ
const CL=['#3d4a5c','#4a4d52','#b8a48a','#8a8f96','#a68a64','#6d7158','#e2ddd2','#6f85a0'];
const PANTS=['#2f3540','#3a3d42','#4b4f57','#5a5a55'];
// simT：町の中の時間（秒）。省くと全員が歩く途中の形で止まる
export const StreetScene:React.FC<{walkT?:number,simT?:number,clearNear?:boolean}>=({walkT,simT,clearNear})=>{
  const T=simT??walkT;
  const wk=(i:number)=>T===undefined?1.25:T*7+i*1.3;
  const mv=(i:number,ry:number)=>T===undefined?0:(Math.abs(ry)<1?1:-1)*0.42*T; // 同じ列は同じ速さ（追い越して重ならない）
  // 歩く人と車は、カメラの後ろ（z>9）と霧の奥（z<-20）でつなぎ直す（長く歩かせても歩道から出ない）
  const wrap=(z:number,a=-20,b=9)=>{const L=b-a;return a+((((z-a)%L)+L)%L);};
  return <>
    <color attach="background" args={['#e6e4de']}/>
    <fog attach="fog" args={['#ece5d9',9,30]}/>
    <hemisphereLight args={['#f1ede6','#9c9080',0.95]}/>
    <directionalLight position={[-6,5.5,-9]} intensity={2.3} color="#ffe2bd"/>
    <directionalLight position={[4,4,9]} intensity={0.35} color="#e6edf5"/>
    {/* 空の板（奥）と地面 */}
    <mesh position={[0,8,-36]}><planeGeometry args={[90,30]}/><meshBasicMaterial map={skyTex()} fog={false}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.001,0]}><planeGeometry args={[80,80]}/><meshStandardMaterial color="#c9c6bf" roughness={1}/></mesh>
    <StreetGround len={44} at={[0,0,-10]}/>
    {RIGHT.map(([z,w,f,kd,wi,ai],i)=><ShopHouse key={'r'+i} at={[FRONT,SIDEWALK_Y,z]} rotY={-Math.PI/2} w={w} floors={f} kind={kd} wall={STREET.WALL[wi]} awn={STREET.AWN[ai]} seed={i+1} lit={0.35}/>)}
    {LEFT.map(([z,w,f,kd,wi,ai],i)=><ShopHouse key={'l'+i} at={[-FRONT,SIDEWALK_Y,z]} rotY={Math.PI/2} w={w} floors={f} kind={kd} wall={STREET.WALL[wi]} awn={STREET.AWN[ai]} seed={i+20} lit={0.35}/>)}
    {/* 左の建物が朝日をさえぎって、左の歩道と車道の半分に落とす影（建物ごとの高さで幅が変わる） */}
    <RowShade x0={-FRONT} segs={LEFT.map(([z,w,f])=>{const H=1.2+(f-1)*1.0;return [z+w/2+H*0.45,z-w/2+H*0.45,Math.min(2.7,H*0.62)] as [number,number,number];})} o={0.24}/>
    {/* 奥の街（ビル） */}
    {[-5,-2.5,0,2.5,5].map((x,i)=><Building key={'b'+i} at={[x,0,-19-rnd(i)*3]} h={3.2+rnd(i*3)*2.4} floors={8+i%3} wall={STREET.WALL[i%5]} w={2.2} entrance={false}/>)}
    {/* 花屋の店先・カフェのテラス・立て看板・吊り鉢 */}
    <FlowerStand at={[FRONT-0.05,SIDEWALK_Y,0.9]} rotY={-Math.PI/2} w={1.3} seed={2} bz={0.56}/>
    <FlowerStand at={[FRONT-0.05,SIDEWALK_Y,-8.7]} rotY={-Math.PI/2} w={1.2} seed={4} bz={0.56}/>
    <FlowerStand at={[-FRONT+0.05,SIDEWALK_Y,-4.3]} rotY={Math.PI/2} w={1.2} seed={1} bz={0.56}/>
    {[0.9,1.5].map((z,i)=><HangingPot key={'hp'+i} at={[FRONT-0.3,SIDEWALK_Y+0.84,z]} seed={i*3}/>)}
    <CafeSet at={[2.05,SIDEWALK_Y,-1.0]} rotY={0.3}/><CafeSet at={[2.05,SIDEWALK_Y,-2.0]} rotY={-0.2}/>
    <CafeSet at={[-2.05,SIDEWALK_Y,0.2]} rotY={0.2}/>
    <ABoard at={[2.1,SIDEWALK_Y,3.6]} rotY={-1.2}/><ABoard at={[2.1,SIDEWALK_Y,-0.6]} rotY={-1.4}/><ABoard at={[-2.1,SIDEWALK_Y,-1.2]} rotY={1.3}/>
    {[[-2.15,1.6],[2.15,2.3],[-2.15,-6.2]].map(([x,z],i)=><group key={'fp'+i}><FlowerPot at={[x,SIDEWALK_Y,z]} s={0.45} color={STREET.LEAF[i%3]}/></group>)}
    {/* 街路樹と街灯（朝日の長い影つき） */}
    {[2.0,-2.0,-6.0,-10.0,-14.0].map((z,i)=><group key={'t'+i}>
      {!(clearNear&&i===0)&&<StreetTree at={[1.3,SIDEWALK_Y,z]} s={0.95} seed={i+2}/>}<StreetTree at={[-1.3,SIDEWALK_Y,z-2]} s={0.95} seed={i+9}/>
      {!(clearNear&&i===0)&&<LongShade at={[1.3,SIDEWALK_Y,z]} h={1.4} w={0.5} o={0.2}/>}</group>)}
    {[0.0,-4.0,-8.0,-12.0].map((z,i)=><group key={'s'+i}>{!(clearNear&&i===0)&&<StreetLamp at={[1.25,SIDEWALK_Y,z]} rotY={-Math.PI/2} h={1.5}/>}<StreetLamp at={[-1.25,SIDEWALK_Y,z-2]} rotY={Math.PI/2} h={1.5}/>
      {!(clearNear&&i===0)&&<LongShade at={[1.25,SIDEWALK_Y,z]} h={1.5} w={0.05} o={0.22}/>}</group>)}
    {/* 車：手前へ来る車（左側通行）と奥へ行く車 */}
    <Car at={[0.5,0,wrap(-3.2+(T??0)*1.1,-30,10)]} rotY={-Math.PI/2} color="#5f7488"/>
    <LongShade at={[0.5,0.005,wrap(-3.2+(T??0)*1.1,-30,10)]} h={0.5} w={0.5} o={0.24}/>
    <Car at={[-0.5,0,wrap(-9.0-(T??0)*1.1,-30,10)]} rotY={Math.PI/2} color="#c9c6be"/>
    {/* 人：通勤の人たち（ゆっくり時間が流れると、片足を上げたまま止まって見える） */}
    {PEOPLE.map(([x0,z,ry,c,fem,kid,old],i)=>{const zz=wrap(z+mv(i,ry));
      // 歩く列は街路樹と店先の台（花屋・カフェ・立て看板）の間：手前へ歩く列 |x|=1.42、奥へ歩く列 |x|=1.56。台の前を通り抜けない
      const x=Math.sign(x0)*(Math.abs(ry)<1?1.42:1.56);const rr=ry+(rnd(i)-0.5)*0.12;return <group key={'p'+i}>
      <Person at={[x,SIDEWALK_Y,zz]} rotY={rr} cloth={CL[c]} skin={TOWN.SKIN[i%3]} hair={old?TOWN.HAIR[3]:TOWN.HAIR[i%2]}
      walk={wk(i)} kid={kid} old={old} bag={!kid} face={(['smile','flat','open','smile','flat'] as const)[i%5]} hairStyle={fem?(['bob','long','pony','bun'] as const)[i%4]:'short'} skirt={fem&&i%2===0?CL[(c+3)%8]:undefined} pants={fem&&i%2===0?TOWN.SKIN[i%3]:PANTS[i%4]}/>
      <LongShade at={[x,SIDEWALK_Y,zz]} h={kid?0.45:0.62} w={0.15} o={0.34} k={1.8}/></group>;})}
    {/* 赤い傘の人：花屋の台の手前で立ち止まって花を見ている */}
    <Person at={[1.74,SIDEWALK_Y,0.15]} rotY={Math.PI/2+0.35} cloth="#cbbfa9" pants="#4b4f57" hair={TOWN.HAIR[1]} hairStyle="long" walk={0} face="smile" bag/>
    <Umbrella at={[1.8,SIDEWALK_Y+0.4,0.08]} r={0.27} h={0.4} tilt={0.12}/>
    <LongShade at={[1.77,SIDEWALK_Y,0.12]} h={0.8} w={0.3} o={0.22}/>
  </>;};

export const Ep20Street:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;
  return <AbsoluteFill style={{background:'#dfe7ee'}}>
    <div style={{position:'absolute',inset:0,filter:'blur(0.45px)'}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.18}} camera={{fov:44,position:[0,2,8],near:0.2,far:120}}>
      <World s={s}/>
    </ThreeCanvas></div>
    <TextRoot>
      {/* 定点：左上のメーター */}
      <div style={{position:'absolute',left:'3%',top:'4%',padding:'10px 18px',borderRadius:8,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,fontSize:30,color:'#3b3f4a',whiteSpace:'nowrap'}}>
        あなたの1秒 ＝ AIの <span style={{color:'#d9423b'}}>12日</span></div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};
export const RootEp20=()=>(<>
  <Composition id="Ep20Street" component={Ep20Street} durationInFrames={DUR} fps={FPS} width={1920} height={1080}/>
</>);
