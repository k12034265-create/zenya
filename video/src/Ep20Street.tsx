// ep20 冒頭：朝の商店街を2階の高さから見下ろす（舞台表の冒頭1〜2）。歩く人は片足を上げたまま止まって見える
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp} from './SoftKit';
import {TOWN,Person,Tree,StreetLamp,Car,Building} from './TownKit';
import {STREET,StreetGround,SIDEWALK_Y,ShopHouse,FlowerStand,CafeSet,Umbrella,ShopKind} from './StreetKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const DUR=8*FPS;
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);

const skyTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#b9cddd');gr.addColorStop(0.55,'#dfe7ee');gr.addColorStop(0.8,'#f4ead8');gr.addColorStop(1,'#f7e6c8');g.fillStyle=gr;g.fillRect(0,0,16,256);
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();

const FRONT=1.1+0.08+1.2; // 建物の前の面のx
// 右側の店の並び（z, 幅, 階, 種類, 壁, ひさし）
const RIGHT:[number,number,number,ShopKind,number,number][]=[[3.2,2.2,3,'bakery',1,2],[0.9,2.3,4,'flower',0,1],[-1.5,2.4,3,'cafe',3,0],[-4.0,2.2,3,'plain',2,3],[-6.3,2.3,4,'plain',4,4],[-8.7,2.4,3,'flower',1,0],[-11.1,2.3,3,'plain',3,2],[-13.5,2.3,4,'bakery',0,1]];
const LEFT:[number,number,number,ShopKind,number,number][]=[[3.0,2.3,3,'plain',2,0],[0.6,2.4,3,'cafe',4,1],[-1.9,2.3,4,'plain',1,3],[-4.3,2.4,3,'flower',3,4],[-6.8,2.3,3,'plain',0,2],[-9.2,2.4,4,'bakery',2,0],[-11.7,2.3,3,'plain',4,1]];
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
  const pos=mix([-1.5,2.3,4.6],[-1.4,2.2,3.2],k),look=mix([2.3,0.55,-2.4],[2.3,0.5,-3.8],k);
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <StreetScene/>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const StreetScene:React.FC<{walkT?:number}>=({walkT})=>{
  const wk=(i:number)=>walkT===undefined?1.25:walkT*3+i;
  return <>
    <color attach="background" args={['#dfe7ee']}/>
    <fog attach="fog" args={['#f1eadf',16,36]}/>
    <hemisphereLight args={['#f6f2ea','#a89a86',1.25]}/>
    <directionalLight position={[3,6,-14]} intensity={1.7} color="#ffeccf"/>
    <directionalLight position={[-4,5,8]} intensity={0.55} color="#eef3f8"/>
    {/* 空の板（奥）と地面 */}
    <mesh position={[0,8,-36]}><planeGeometry args={[90,30]}/><meshBasicMaterial map={skyTex()} fog={false}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.001,0]}><planeGeometry args={[80,80]}/><meshStandardMaterial color="#cfccc5" roughness={1}/></mesh>
    <StreetGround len={44} at={[0,0,-10]}/>
    {RIGHT.map(([z,w,f,kd,wi,ai],i)=><ShopHouse key={'r'+i} at={[FRONT,SIDEWALK_Y,z]} rotY={-Math.PI/2} w={w} floors={f} kind={kd} wall={STREET.WALL[wi]} awn={STREET.AWN[ai]} seed={i+1} lit={0.25}/>)}
    {LEFT.map(([z,w,f,kd,wi,ai],i)=><ShopHouse key={'l'+i} at={[-FRONT,SIDEWALK_Y,z]} rotY={Math.PI/2} w={w} floors={f} kind={kd} wall={STREET.WALL[wi]} awn={STREET.AWN[ai]} seed={i+20} lit={0.25}/>)}
    {/* 奥の街（ビル） */}
    {[-5,-2.5,0,2.5,5].map((x,i)=><Building key={'b'+i} at={[x,0,-19-rnd(i)*3]} h={3.2+rnd(i*3)*2.4} floors={8+i%3} wall={TOWN.WALL[i%4]} w={2.2} entrance={false}/>)}
    {/* 花屋の店先・カフェのテラス */}
    <FlowerStand at={[FRONT-0.15,SIDEWALK_Y,0.9]} rotY={-Math.PI/2} w={1.3} seed={2}/>
    <FlowerStand at={[FRONT-0.15,SIDEWALK_Y,-8.7]} rotY={-Math.PI/2} w={1.2} seed={4}/>
    <FlowerStand at={[-FRONT+0.15,SIDEWALK_Y,-4.3]} rotY={Math.PI/2} w={1.2} seed={1}/>
    <CafeSet at={[2.05,SIDEWALK_Y,-1.0]} rotY={0.3}/><CafeSet at={[2.05,SIDEWALK_Y,-2.0]} rotY={-0.2}/>
    <CafeSet at={[-2.05,SIDEWALK_Y,0.2]} rotY={0.2}/>
    {/* 街路樹と街灯 */}
    {[2.0,-2.0,-6.0,-10.0,-14.0].map((z,i)=><group key={'t'+i}><Tree at={[1.3,SIDEWALK_Y,z]} s={0.85} seed={i+2}/><Tree at={[-1.3,SIDEWALK_Y,z-2]} s={0.85} seed={i+9}/></group>)}
    {[0.0,-4.0,-8.0,-12.0].map((z,i)=><group key={'s'+i}><StreetLamp at={[1.25,SIDEWALK_Y,z]} rotY={-Math.PI/2} h={1.5}/><StreetLamp at={[-1.25,SIDEWALK_Y,z-2]} rotY={Math.PI/2} h={1.5}/></group>)}
    {/* 車（止まって見える） */}
    <Car at={[0.5,0,-3.2]} rotY={-Math.PI/2} color={TOWN.CAR[1]}/>
    <Car at={[-0.5,0,-9.0]} rotY={Math.PI/2} color={TOWN.CAR[3]}/>
    {/* 人：全員、片足を上げた歩きの途中で止まっている */}
    {PEOPLE.map(([x,z,ry,c,fem,kid,old],i)=><Person key={'p'+i} at={[x,SIDEWALK_Y,z]} rotY={ry+(rnd(i)-0.5)*0.2} cloth={TOWN.CLOTH[c]} skin={TOWN.SKIN[i%4]} hair={old?TOWN.HAIR[3]:TOWN.HAIR[i%3]}
      walk={wk(i)} kid={kid} old={old} bag={i%3===0} face={(['smile','happy','open','flat','wink'] as const)[i%5]} hairStyle={fem?(['bob','long','pony','bun'] as const)[i%4]:'short'} skirt={fem&&i%2===0?TOWN.CLOTH[(c+3)%8]:undefined} pants={fem&&i%2===0?TOWN.SKIN[i%4]:undefined}/>)}
    {/* 赤い傘の人（手前の右の歩道） */}
    <Person at={[1.42,SIDEWALK_Y,0.3]} rotY={0.3} cloth="#e9e4da" pants="#5d6b7a" hair={TOWN.HAIR[1]} hairStyle="long" walk={1.25} face="smile"/>
    <Umbrella at={[1.51,SIDEWALK_Y+0.4,0.35]} r={0.27} h={0.4} tilt={0.12}/>
  </>;};

export const Ep20Street:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;
  return <AbsoluteFill style={{background:'#dfe7ee'}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.18}} camera={{fov:44,position:[0,2,8],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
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
