// ep19A 試作：冒頭〜第1章の前半（S01〜S08）。声の長さ（ep19Dur.ts）に合わせて場面が切り替わる
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Audio,Sequence,staticFile,getStaticFiles} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp,Shade,RBox} from './SoftKit';
import {Arena,ScoreFrame,MatchTable,WinCoin,CardStack,TrophyStand,BlackCabinet,SoftChessBoard,SoftPiece,SoftGo,LightBeam,sq,TABLE_POS,TABLE_H,AR,COIN_R} from './ArenaKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import {DUR_RAW,LINES} from './ep19Dur';

const FPS=30;const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);

// ---- 行ごとの開始・長さ（秒）。行1の前に 0.5秒、行の間 0.45秒、「受賞者なし」の後に無音1秒 ----
const LEAD=0.5,GAP=0.45;
const PRE:{[i:number]:number}={9:1.0};   // 行9の前に無音1秒（行8「受賞者なし」の後）
const DUR=DUR_RAW.map((d,i)=>Math.round(d*FPS)/FPS);
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=d+GAP;});}
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
export const P_DUR=Math.round((en(DUR.length)+1.5)*FPS);
// 場面: [名前, 最初の行, 次の場面の最初の行]
const SC:[string,number,number][]=[['S01',1,3],['S02',3,5],['S03',5,6],['S04',6,7],['S05',7,9],['S05b',9,11],['S06',11,13],['S07',13,14],['S08',14,DUR.length+1]];
const sceneAt=(s:number)=>{for(let k=SC.length-1;k>=0;k--){const [n,a,b]=SC[k];const t0=k===0?0:st(a)-0.2;if(s>=t0){const t1=b>DUR.length?P_DUR/FPS:st(b)-0.2;return {n,k,t0,t1,u:s-t0,L:t1-t0};}}return {n:'S01',k:0,t0:0,t1:5,u:s,L:5};};

const rollAt=(s:number)=>ramp(s,st(14)+DUR[13]*0.6,st(16)-0.2);
const HOME=[0,2.7,-8];
const camAt=(s:number)=>{const c=sceneAt(s);const p=c.L>0?Math.min(1,Math.max(0,c.u/c.L)):0;
  switch(c.n){
    case 'S01':return {pos:mix([0,1.5,12],[0,1.7,8.6],ramp(p,0,1)),look:HOME,fov:40};
    case 'S02':return {pos:mix([0,1.7,8.6],[0,10,5.5],ramp(p,0.05,1)),look:mix(HOME,[0,0,0],ramp(p,0.05,1)),fov:40};
    case 'S03':return {pos:mix([3.4,1.7,6.7],[2.7,1.6,5.4],ramp(p,0,1)),look:[2,1.35,3],fov:40};
    case 'S04':return {pos:mix([-4.8,1.4,6.4],[-5.6,1.1,5.6],ramp(p,0,1)),look:[-7.1,0.5,3],fov:40};
    case 'S05':return {pos:mix([-0.6,1.15,8],[-0.5,0.95,5.6],ramp(p,0,1)),look:[0,0.7,0],fov:40};
    case 'S05b':return {pos:mix([0,5.5,8],[0,5.5,1],ramp(p,0,1)),look:[0,0,-3],fov:40};
    case 'S06':return {pos:mix([-6.3,1.55,6],[-6.1,1.35,4.7],ramp(p,0,1)),look:[-6,0.9,3],fov:40};
    case 'S07':return {pos:[-6.1,1.35,4.7],look:[-6,0.9,3],fov:40};
    default:{const q=rollAt(s);const x=-7.2+4.6*q;return {pos:[x-0.6,1.5,9.8],look:[x+0.5,0.5,3.6],fov:40};}
  }};

// ---- 状態 ----
const F_ST=(s:number)=>s*FPS;
const COINS:('h'|'a')[]=['h','h','h','h','a','a','a','a'];

// チェス: 人の駒（白）が減り、機械の駒（黒）が進む。時刻は行11〜13に合わせる
const hum=[[0,3],[1,2],[1,3],[1,4],[1,5],[0,4]];            // 人側(白): 王=[0,3]
const bot=[[7,4],[6,2],[6,3],[6,4],[6,5],[7,3]];            // 機械側(黒): 王=[7,4]
const ChessPlay:React.FC<{s:number}>=({s})=>{const a=st(11),b=en(12),c=st(13);
  const t=(s-a)/(en(12)-a);                                   // 0→1 （行11〜12）
  const gone=Math.min(4,Math.floor(Math.max(0,t)*5));        // 人の駒が減る（歩を取られる）
  const adv=Math.min(3,Math.floor(Math.max(0,t)*4));         // 黒の歩が1マスずつ前へ
  const fall=ramp(s,c+0.4*(DUR[12]),c+0.4*DUR[12]+0.8);      // 行13で人の王が倒れる
  return <>
    {hum.map(([i,j],k)=>k>=1&&k-1<gone?null:<SoftPiece key={'h'+k} at={sq(i,j)} kind={k===0?'king':'pawn'} fall={k===0?fall:0} s={0.62}/>)}
    {bot.map(([i,j],k)=>{const ii=k>=1&&k<=4&&k-1<adv?i-1:i;return <SoftPiece key={'b'+k} at={sq(ii,j)} kind={k===5?'king':'pawn'} dark s={0.62}/>;})}
  </>;};

// 囲碁の石（卓2）
const STONES:number[][]=[[2,2,1],[6,2,0],[2,6,0],[6,6,1],[4,4,1],[3,5,0],[5,3,1]];

const RAIL_Y=0.0;
const RAIL_X0=-7.2,RAIL_X1=-2.6,RAIL_Z=5.0;
const World:React.FC<{s:number}>=({s})=>{const c=camAt(s);const sc=sceneAt(s);const f=F_ST(s);
  const near=[0,1,2,3];
  const towerK=ramp(s,st(5)+1.0,st(5)+1.8);
  const seatK=ramp(s,st(6)+0.5,st(6)+1.3);
  const spot=ramp(s,st(7)+0.2,st(7)+1.2);
  const beams=[0,1,2,3].map(k=>ramp(s,st(9)+0.4+k*1.5,st(9)+1.3+k*1.5));
  const rollK=rollAt(s);            // 行14後半〜行16で、コインが1997→2016へ転がる
  const rx=RAIL_X0+(RAIL_X1-RAIL_X0)*rollK;
  const stoneDrop=ramp(s,st(16)+DUR[15]*0.5,st(16)+DUR[15]*0.5+0.5);
  // S02: 手前の4卓の下の床が紺、奥の4卓は白いスポット
  const s02=ramp(s,st(3)+0.8,st(3)+1.8);
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage floor={AR.FLOOR}>
      <Arena/>
      <ScoreFrame coins={COINS}/>
      {TABLE_POS.map((p,i)=>{
        const isChess=i===0,isGo=i===1,isProg=i===2;
        const card=i===0?seatK:0;
        return <MatchTable key={i} at={p} f={f+i*37} seatCard={(sc.n==='S04')?card:0} aiOn={!(isChess&&sc.k>=6)}>
          {isProg&&sc.k>=2&&sc.k<=3&&<>
            <CardStack at={[-0.2,TABLE_H,0.55]} h={0.15} w={0.3}/>
            <CardStack at={[0.1,TABLE_H,-0.62]} h={1.05} w={0.3} k={towerK}/>
          </>}
          {isChess&&sc.k>=6&&sc.k<=7&&<>
            <SoftChessBoard at={[0,TABLE_H,0]} ><ChessPlay s={s}/></SoftChessBoard>
          </>}
          {isGo&&sc.k>=8&&<SoftGo at={[-0.05,TABLE_H,0]} stones={STONES} drop={stoneDrop}/>}
        </MatchTable>;})}
      {/* S01:卓の下は何も無し。S02: 手前4卓の床の丸（紺）と奥4卓のスポット（白） */}
      {sc.k===1&&<>
        {TABLE_POS.slice(0,4).map((p,i)=><mesh key={'n'+i} position={[p[0]-0.2,0.008,p[2]]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[1.7,48]}/><meshBasicMaterial color={AR.NAVY} transparent opacity={0.6*s02} depthWrite={false}/></mesh>)}
        {TABLE_POS.slice(4).map((p,i)=><mesh key={'w'+i} position={[p[0]-0.2,0.008,p[2]]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[1.7,48]}/><meshBasicMaterial color={'#fffbe6'} transparent opacity={0.7*ramp(s,st(4)+0.2,st(4)+1.2)} depthWrite={false}/></mesh>)}
      </>}
      {sc.k===4&&<TrophyStand at={[0,0,0]} spot={spot}/>}
      {sc.k===5&&<>{beams.map((o,k)=><LightBeam key={k} at={[TABLE_POS[4+k][0]-0.2,0,TABLE_POS[4+k][2]]} len={3.4} w={3.4} o={0.55*o}/>)}<TrophyStand at={[0,0,0]} spot={0.3}/></>}
      {sc.k>=6&&sc.k<=7&&<BlackCabinet at={[-6+1.5,0,3]} rotY={-Math.PI/2} lamps={ramp(s,st(11),en(12))}/>}
      {sc.k>=8&&<>
        <RBox w={RAIL_X1-RAIL_X0+0.6} h={0.03} d={0.3} r={0.012} at={[(RAIL_X0+RAIL_X1)/2,0,RAIL_Z]} color={'#c9b79a'} shadow={false}/>
        {[RAIL_X0,RAIL_X1].map(x=><RBox key={x} w={0.1} h={0.55} d={0.1} r={0.03} at={[x,0,RAIL_Z]} color={AR.WOOD2}/>)}
        <WinCoin at={[rx,COIN_R+0.03,RAIL_Z]} who="h" flip={0} spin={-(rx-RAIL_X0)/COIN_R}/>
      </>}
    </SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

// ---- 2Dの板 ----
const plate:React.CSSProperties={position:'absolute',padding:'6px 18px',borderRadius:8,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,color:SOFT.INK,whiteSpace:'nowrap'};
const Tally:React.FC<{s:number}>=({s})=>{const k=sceneAt(s).k;if(k<0)return null;
  return <div style={{...plate,left:'3.5%',top:'4%',fontSize:34}}>人の勝ち星　<span style={{color:'#c98a00'}}>4</span> / 8</div>;};
const Quote:React.FC<{s:number,i:number,text:string,at:string}>=({s,i,text,at})=>{if(s<st(i)||s>en(i)+0.6)return null;
  return <div style={{...plate,right:'4%',top:'4%',fontSize:30,fontWeight:700,opacity:ramp(s,st(i),st(i)+0.3)}}><span style={{fontSize:20,display:'block',opacity:0.7}}>{at}</span>{text}</div>;};
const Quiz:React.FC<{s:number}>=({s})=>{const a=st(14),b=st(15);if(s<a||s>b+0.5)return null;
  return <div style={{position:'absolute',left:'50%',top:'30%',transform:'translateX(-50%)',display:'flex',gap:28,opacity:ramp(s,a+1.2,a+1.8)}}>
    {['5年','19年','40年'].map((t,i)=><div key={i} style={{...plate,position:'relative',fontSize:56,padding:'18px 40px'}}>{t}</div>)}</div>;};
const Ans:React.FC<{s:number}>=({s})=>{const a=st(15);if(s<a||s>en(15)+0.4)return null;
  return <div style={{...plate,left:'50%',top:'30%',transform:'translateX(-50%)',fontSize:64,padding:'18px 44px'}}>19年</div>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;
  return <div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:i===0?58:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any}} lang="ja">{LINES[i]}</div>;};
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};

export const Ep19Proto:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;
  const voice=hasFile('ep19/001.wav');
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,1.5,11],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
    <TextRoot>
      <Tally s={s}/>
      <Quote s={s} i={13} text="「戦う気持ちを失った」" at="カスパロフ（1997）"/>
      <Quiz s={s}/><Ans s={s}/>
      <Sub s={s}/>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    {voice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`ep19/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};
