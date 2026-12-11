// 人のモデルの候補2つを一覧で見る：A=Kenney Mini Characters（丸み・動き32種）、B=Kenney 主人公モデル（顔の絵つき・動きは別ファイル）
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Char} from './CC0Kit';
const MINI=['male-a','female-a','male-b','female-b','male-c','female-c','male-d','female-d','male-e','female-e','male-f','female-f','male-g','worker'];
const JP:any={idle:'待つ','emote-yes':'うなずく',walk:'歩く','pick-up':'拾う',sit:'座る','interact-right':'手を伸ばす',Idle:'待つ',Walk:'歩く',Run:'走る',Crouch:'かがむ'};
const Title:React.FC<{t:string}>=({t})=><div style={{position:'absolute',top:40,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:54,color:'#22283a'}}>{t}</div>;
const Floor=()=><mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[6,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>;
const MiniPeople:React.FC=()=>{const f=useCurrentFrame();const A=['idle','emote-yes','walk','pick-up','sit','interact-right'];const act=A[Math.min(A.length-1,Math.floor(f/60))];
  return <AbsoluteFill><DayStage cam={[0,1.35,7.2]} look={[0,0.75,0]} fov={34} tag="人の一覧A">
    <Floor/>{MINI.map((n,i)=>{const r=Math.floor(i/7),c=i%7;return <Char key={n} name={'mini/character-'+n} at={[-2.85+c*0.95,0,r?-0.6:0.9]} h={0.82} act={act} t0={i*0.15}/>;})}
  </DayStage><Title t={`候補A 丸みのある人 14体（動き: ${JP[act]}）`}/></AbsoluteFill>;};
const HERO=[['character-medium','skater-masculine.png'],['character-feminine','skater-feminine.png'],['character-large','criminal-masculine.png'],['character-small','adventurer.png'],['character-feminine','cyborg-feminine.png'],['character-medium','adventurer.png'],['character-large','skater-masculine.png'],['character-feminine','criminal-masculine.png']];
const HeroPeople:React.FC=()=>{const f=useCurrentFrame();const A=['Idle','Walk','Run','Crouch','Idle','Idle'];const act=A[Math.min(A.length-1,Math.floor(f/60))];const af='hero/anim-'+act.toLowerCase();
  return <AbsoluteFill><DayStage cam={[0,1.35,7.2]} look={[0,0.75,0]} fov={34} tag="人の一覧B">
    <Floor/>{HERO.map(([m,t],i)=>{const r=Math.floor(i/4),c=i%4;return <Char key={i} name={'hero/'+m} animFrom={af} tex={'hero/'+t} at={[-2.4+c*1.6,0,r?-0.6:0.9]} h={m==='character-small'?0.7:0.86} act={act} t0={i*0.15}/>;})}
  </DayStage><Title t={`候補B 顔の絵つきの人（動き: ${JP[act]}）`}/></AbsoluteFill>;};
export const RootPeople2=()=><>
  <Composition id="MiniPeople" component={MiniPeople} durationInFrames={360} fps={30} width={1920} height={1080}/>
  <Composition id="HeroPeople" component={HeroPeople} durationInFrames={300} fps={30} width={1920} height={1080}/>
</>;
