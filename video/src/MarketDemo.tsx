// 店と明かりと物差しの部品キット（MarketKit）の見本。約30秒
// A 夜明け前のパン屋 → B 商店街 → C 物差し（箱の階段・天井と床） → D 明かりの道と王の食卓 → E 小物
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {MARKET,Bakery,BreadOven,BreadShelf,KneadTable,DOUGH_TOP,Loaf,MarketStall,VendingMachine,CashRegister,BoxStairs,BoundPlates,Torch,LanternPath,Candle,Candelabra,FeastTable,FEAST_TOP,Pencil,RecordDisc,Whale} from './MarketKit';
import {Person,TOWN} from './TownKit';
import {PERSON_S} from './LifeKit';
import {Campfire} from './WorkKit';
import {RoundTable,TABLE_TOP} from './PropKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const MARKET_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['夜明け前のパン屋','商店街','物差し（箱の階段・天井と床）','明かりの道と王の食卓','鉛筆・レコード・クジラ'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[4.6,2.6,7.4],[3.4,2.2,6.4],[0,1.2,0],[0,1.1,0],42],
  [[4.2,3.0,7.6],[3.2,2.6,6.6],[0,1.0,0],[0,1.0,0],42],
  [[0.8,2.4,7.2],[0.4,2.2,6.4],[0,1.1,0],[0,1.1,0],42],
  [[4.0,2.6,6.6],[3.0,2.2,5.8],[0,0.6,0],[0,0.6,0],42],
  [[2.6,1.9,5.4],[2.0,1.7,4.8],[0,0.8,0],[0,0.8,0],42],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};
const P=PERSON_S;

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    <Bakery at={[-1.6,0,-1.8]} lit={0.6+0.4*ramp(L,0.5,2.5)}/>
    <BreadOven at={[1.9,0,-1.5]} rotY={-0.5} t={t}/>
    <KneadTable at={[1.0,0,0.6]} rotY={-0.3} knead={ramp(L,1,4.5)}/>
    <Person at={[1.15,0,1.25]} rotY={Math.PI-0.3} s={P} cloth={MARKET.WHITE} pants="#6b5a4a" hairStyle="bun" skirt="#6b5a4a"/>
    <BreadShelf at={[3.0,0,0.2]} rotY={-1.3} full={ramp(L,0.5,4)}/>
    <Person at={[-0.3,0,0.9]} rotY={0.6} s={P} kid cloth={TOWN.CLOTH[2]} wave={0.5+0.4*Math.sin(t*3)}/>
  </group>;
  if(sc===1)return <group>
    {[0,1,2].map(i=><MarketStall key={i} at={[-2.6+i*2.2,0,-1.2]} cols={MARKET.AWN[i]} goods={i===1?1-ramp(L,1,5)*0.7:1} goodsColor={[MARKET.ORANGE,MARKET.YELLOW,MARKET.RED][i]}/>)}
    <VendingMachine at={[3.6,0,-0.9]} rotY={-0.6} sold={ramp(L,1,5)}/>
    <RoundTable at={[1.4,0,1.0]} r={0.4}/>
    <CashRegister at={[1.4,TABLE_TOP,1.0]} rotY={-0.4} open={ramp(L,2,3)-ramp(L,4.5,5.2)}/>
    <Person at={[-1.6,0,0.4]} rotY={0.3} s={P} walk={t*4} cloth={TOWN.CLOTH[1]} bag/>
    <Person at={[0.1,0,0.6]} rotY={-0.4} s={P} cloth={TOWN.CLOTH[4]} hairStyle="long" skirt="#c96a8a"/>
    <Person at={[2.1,0,1.5]} rotY={-2.4} s={P} old glasses cloth={TOWN.CLOTH[6]}/>
  </group>;
  if(sc===2)return <group>
    <BoxStairs at={[-1.6,0,0]} n={8} step={0.42} grow={ramp(L,0.3,4)} ratio={1}/>
    <BoundPlates at={[2.2,0,-0.2]} rotY={-0.35} ceil={1-ramp(L,1.5,4)*0.25} floor={ramp(L,2.5,5)*0.55}/>
    <Person at={[0.6,0,1.0]} rotY={-0.2} s={P} cloth={TOWN.CLOTH[3]}/>
  </group>;
  if(sc===3)return <group>
    <Campfire at={[-2.3,0,0.1]} t={t} s={1.6}/>
    <LanternPath at={[0,0,0]} pts={[[-1.6,0,0.9],[-0.6,0,0.2],[0.4,0,0.6],[1.4,0,-0.2],[2.6,0,0.2]]} n={22} k={ramp(L,0.3,4.5)} t={t} squeeze={0.8}/>
    <Person at={[-1.5,0,1.5]} rotY={0.9} s={P} kid cloth={MARKET.RED} hair={TOWN.HAIR[1]}/>
    <Torch at={[-1.05,0,1.65]} len={1.0} t={t}/>
    <FeastTable at={[0.6,0,-2.0]} len={3.2} dishes={12} t={t}/>
  </group>;
  return <group>
    <RoundTable at={[-1.2,0,0.4]} r={0.5}/>
    <Pencil at={[-1.2,TABLE_TOP,0.4]} rotY={0.4} len={0.7}/>
    <Candle at={[-0.95,TABLE_TOP,0.65]} t={t}/>
    <Loaf at={[-1.45,TABLE_TOP,0.65]} kind="tin"/>
    <RecordDisc at={[0.3,0,0.6]} r={0.35} spin={L*0.3}/>
    <Whale at={[1.0,1.6,-1.4]} rotY={0.3+L*0.03} len={2.6} swim={t*1.6}/>
    <Pencil at={[1.7,0,0.9]} stand len={1.0} color={MARKET.BLUE}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const MarketDemo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(4,Math.floor(s/SC));
  const cut=only!==undefined?0:[1,2,3,4].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <World s={s} only={only}/>
    </ThreeCanvas>
    <AbsoluteFill style={{background:SOFT.SKY,opacity:cut}}/>
    <TextRoot>
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};

const CLOSE:[string,()=>any,number[],number[],number][]=[
  ['パン屋の外観',()=><Bakery rotY={0.3}/>,[4.2,3.0,8.0],[0,2.2,0],42],
  ['かまど・こね台・パンの棚',()=><><BreadOven at={[-1.2,0,-0.3]} rotY={0.3} t={2}/><KneadTable at={[0.4,0,0.3]} knead={0.4}/><BreadShelf at={[1.9,0,-0.4]} rotY={-0.5}/></>,[1.4,2.0,4.6],[0.3,0.8,0],40],
  ['屋台',()=><MarketStall rotY={0.35}/>,[2.4,2.0,4.2],[0,1.1,0],40],
  ['自販機とレジ',()=><><VendingMachine at={[-0.6,0,0]} rotY={0.3} sold={0.3}/><RoundTable at={[0.9,0,0.3]} r={0.35}/><CashRegister at={[0.9,TABLE_TOP,0.3]} rotY={-0.3} open={0.8}/></>,[1.6,1.7,3.8],[0.2,0.9,0],40],
  ['箱の階段と天井・床の板',()=><><BoxStairs at={[-1.2,0,0]} n={6} step={0.4}/><BoundPlates at={[1.5,0,0]} rotY={-0.3} ceil={0.8} floor={0.3}/></>,[0.6,1.8,5.0],[0.2,0.9,0],42],
  ['たいまつ・光の道・燭台',()=><><LanternPath pts={[[-1.4,0,0.6],[-0.4,0,0],[0.6,0,0.4],[1.6,0,-0.3]]} n={14} k={0.75} t={1}/><Torch at={[-0.9,0,1.0]} len={0.6} t={1}/><Candelabra at={[0.9,0,1.0]} s={2}/></>,[1.4,1.4,3.6],[0.1,0.3,0.3],40],
  ['王の長い食卓',()=><FeastTable rotY={0.25} t={1}/>,[2.6,2.4,3.8],[0,0.7,0],40],
  ['鉛筆・レコード・クジラ',()=><><Pencil at={[-1.0,0,0.5]} rotY={0.3} len={1.0}/><RecordDisc at={[0.0,0,0.4]} r={0.3}/><Whale at={[0.6,1.2,-0.8]} rotY={0.5} len={2.2} swim={1}/></>,[1.2,1.3,3.9],[0,0.7,-0.2],42],
];
export const MarketClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
      {LINT&&<SceneLint s={0} tag={'3D'}/>}
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootMarket=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`MarketClose${i}`} component={MarketClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="MarketDemo" component={MarketDemo} durationInFrames={MARKET_DUR} fps={30} width={1920} height={1080}/>
</>);
