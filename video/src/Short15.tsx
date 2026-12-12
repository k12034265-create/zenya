// ep15A ショート（縦1080×1920、約40秒）。本編の場面をそのまま縦のカメラで使う。無音の間を作らない
import React from 'react';
import {AbsoluteFill,Composition,useCurrentFrame,Sequence,Audio,staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftCam} from './SoftKit';
import {HOME} from './HomeKit';
import {SCENES,Stage,camAt,Ctx} from './Cine15f';
import {DUR15} from './c15dur';
import {TextRoot} from './TextFit';
import {ZSANS} from './zfonts';

const FPS=30;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
// 声：本編の1・2・90行と、ショート用の3行
const SEG:{wav:string,d:number,sub:string}[]=[
  {wav:'z15f/001.wav',d:DUR15[0],sub:'超知能が生まれて7日で、あなたは家の鍵を、7つ、AIに渡します。'},
  {wav:'z15f/002.wav',d:DUR15[1],sub:'冷蔵庫が買い物をする。車が運転手をやめる。玄関のドアが、あなたの顔を覚える。'},
  {wav:'z15s/001.wav',d:8.32,sub:'月曜はスマホ。火曜は財布。水曜は車。木曜は銀行。金曜はテレビ。土曜は病院。'},
  {wav:'z15s/002.wav',d:5.19,sub:'そして日曜。最後の鍵は、家に入れる人を決める鍵です。'},
  {wav:'z15f/090.wav',d:DUR15[89],sub:'ちなみに。今、この動画を見ているスマホにも、鍵が1本、付いています。最後に「はい」を押したのは、いつでしたか。'},
  {wav:'z15s/003.wav',d:4.97,sub:'7本の鍵が、どう渡っていくのか。続きは本編で。'},
];
const GAP=0.15;
const ST:number[]=[];{let t=0.2;SEG.forEach(s=>{ST.push(t);t+=s.d+GAP;});}
const END=ST[5]+SEG[5].d+0.8;
export const S15_DUR=Math.ceil(END*FPS);
// 場面：本編の SCENES の番号（a の行で探す）と、その場面の中の行
const sceneOf=(line:number)=>SCENES.find(s=>line>=s.a&&line<=s.b)!;
const DAYS:[number,string][]=[[10,'月 スマホ'],[21,'火 財布'],[35,'水 車'],[40,'木 銀行'],[53,'金 テレビ'],[62,'土 病院']];

const Shot:React.FC<{line:number,L:number,t:number,fovK?:number,lineT?:number}>=({line,L,t,fovK=1.6,lineT})=>{
  const S=sceneOf(line);const li=line-1;
  const c:Ctx={L,D:20,t,lt:(i:number)=>i===li?(lineT??L):(i<li?99:-1),li};
  const cam=S.camf?S.camf(c):(()=>{const k=camAt(S.cam!,L/12);return {pos:k.pos,look:k.look,fov:S.fov};})();
  return <ThreeCanvas width={1080} height={1920} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:60,position:[0,2,8],near:0.02,far:120}}>
    <SoftCam pos={cam.pos} look={cam.look} fov={Math.min(80,(cam.fov??S.fov??38)*fovK)}/>
    <Stage night={!!S.night} eve={S.eve} floor={S.floor}>{S.draw(c)}</Stage>
  </ThreeCanvas>;};

const Big:React.FC<{children:any,top?:number,size?:number,c?:string,bg?:string,o?:number}>=({children,top=330,size=120,c='#fff',bg,o=1})=>
  <div style={{position:'absolute',left:0,right:0,top,textAlign:'center',opacity:o,fontFamily:ZSANS,fontWeight:900,fontSize:size,color:c,lineHeight:1.2,textShadow:'0 0 10px #0b1224,0 0 22px #0b1224'}}>
    <span style={{background:bg,borderRadius:24,padding:bg?'4px 36px':0,whiteSpace:'nowrap'}}>{children}</span></div>;

export const Short15:React.FC=()=>{
  const f=useCurrentFrame();const t=f/FPS;
  let si=0;ST.forEach((s,i)=>{if(t>=s)si=i;});const L=Math.max(0,t-ST[si]);
  let shot:any,txt:any=null;
  if(si===0){shot=<Shot line={1} L={L+(L<2.2?0.8:1.2)} t={t}/>;txt=L>2.6&&<Big top={300} size={150} c="#fff">7日で<br/>鍵を7つ</Big>;}
  else if(si===1){shot=<Shot line={2} L={L} t={t} lineT={L}/>;txt=<Big top={320} size={110}>{['冷蔵庫','車','玄関のドア'][Math.min(2,Math.floor(L/2.4))]}</Big>;}
  else if(si===2){const k=Math.min(5,Math.floor(L/(SEG[2].d/6)));const l=L-k*SEG[2].d/6;shot=<Shot line={DAYS[k][0]} L={3+l} t={t} lineT={3+l}/>;
    txt=<><Big top={300} size={130} bg={HOME.AI2}>{DAYS[k][1]}</Big><div style={{position:'absolute',left:0,right:0,top:520,textAlign:'center',fontFamily:ZSANS,fontWeight:900,fontSize:72,color:'#fff',textShadow:'0 0 10px #0b1224'}}>AIに渡した鍵 {k+1}/7</div></>;}
  else if(si===3){shot=<Shot line={L<2.6?73:75} L={L<2.6?L+1:L+2} t={t} lineT={L<2.6?L+1:L+2}/>;txt=<><Big top={300} size={130} bg={L<2.6?HOME.AI2:'#c4373d'}>{L<2.6?'日 玄関':'最後の鍵'}</Big>{L>=2.6&&<div style={{position:'absolute',left:0,right:0,top:520,textAlign:'center',fontFamily:ZSANS,fontWeight:900,fontSize:72,color:'#fff',textShadow:'0 0 10px #0b1224'}}>AIに渡した鍵 7/7</div>}</>;}
  else if(si===4){shot=L<4?<Shot line={16} L={L+2} t={t} lineT={L+2} fovK={1.3}/>:<Shot line={90} L={L} t={t} fovK={1.4}/>;txt=L>3&&<Big top={300} size={96}>最後に「はい」を<br/>押したのは、いつ？</Big>;}
  else {shot=<Shot line={86} L={L+2} t={t} fovK={1.3}/>;txt=<Big top={320} size={110} bg="#c4373d" o={clamp((L-1.5)/0.4)}>続きは本編で</Big>;}
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    {shot}
    <TextRoot>{txt}
      <div style={{position:'absolute',left:'6%',right:'6%',top:1090,textAlign:'center',fontFamily:ZSANS,fontWeight:800,fontSize:54,lineHeight:1.35,color:'#fff',textShadow:'0 0 8px #0b1224,0 0 16px #0b1224,0 2px 3px #0b1224'}}>{SEG[si].sub}</div>
    </TextRoot>
    {SEG.map((s,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(s.wav)}/></Sequence>)}
    <Audio src={staticFile('z15f/bgm.mp3')} volume={(fr:number)=>{const tt=fr/FPS;return 0.12*Math.min(1,tt/0.8)*Math.min(1,Math.max(0,(END-tt)/1.2));}}/>
  </AbsoluteFill>;};
export const RootS15=()=>(<Composition id="Short15" component={Short15} durationInFrames={S15_DUR} fps={30} width={1080} height={1920}/>);
