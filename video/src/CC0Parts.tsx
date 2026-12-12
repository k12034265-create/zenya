// 建物の中身・背景の部品の見本帳（InteriorKit 18種 + BackdropKit 18種）
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {DayStage} from './hyb/World3D';
import {INTERIOR_PARTS} from './InteriorKit';
import {BACKDROP_PARTS} from './BackdropKit';
const PAGE=75;const PER=6;
const ALL=[...INTERIOR_PARTS.map(x=>({...x,g:'建物の中身'})),...BACKDROP_PARTS.map(x=>({...x,g:'背景'}))];
const LIFT:Record<string,number>={'天井灯':1.9,'飛行機':1.2,'気球':0.9,'鳥の群れ':1.5,'遠景のビル群':0};
const PAGES=Array.from({length:Math.ceil(ALL.length/PER)},(_,i)=>ALL.slice(i*PER,i*PER+PER));
const Page:React.FC<{k:number,t:number}>=({k,t})=>{
  const items=PAGES[k];const cam=[0,1.5,10];const half=10*Math.tan(17*Math.PI/180)*16/9;const ppm=960/half;const sp=1.62;const x0=-(items.length-1)*sp/2;
  return <><DayStage cam={cam as any} look={[0,0.85,0] as any} fov={34} tag="部品">
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[30,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>
    {items.map((it,i)=>{const C=it.C;return <group key={it.n} position={[x0+i*sp,LIFT[it.n]??0,0]} scale={it.s??1}><C rotY={-0.45} {...(it.p||{})} t={t}/></group>;})}
  </DayStage>
  {items.map((it,i)=><div key={it.n} style={{position:'absolute',left:960+(x0+i*sp)*ppm-130,width:260,top:900,textAlign:'center',whiteSpace:'nowrap',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:34,color:'#22283a'}}>{it.n}</div>)}
  <div style={{position:'absolute',top:36,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:56,color:'#22283a'}}>{items[0].g}の部品（{k+1}/{PAGES.length}）</div></>;};
const All:React.FC=()=>{const f=useCurrentFrame();const k=Math.min(PAGES.length-1,Math.floor(f/PAGE));return <AbsoluteFill><Page k={k} t={(f%PAGE)/30}/></AbsoluteFill>;};
export const RootParts=()=><><Composition id="PartsAll" component={All} durationInFrames={PAGES.length*PAGE} fps={30} width={1920} height={1080}/>{PAGES.map((_,i)=><Composition key={i} id={'PartsPage'+i} component={()=>{const f=useCurrentFrame();return <AbsoluteFill><Page k={i} t={f/30}/></AbsoluteFill>;}} durationInFrames={PAGE} fps={30} width={1920} height={1080}/>)}</>;
