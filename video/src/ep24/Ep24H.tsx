// ep24 作り直し（12/11 KOH「3Dがその題材に合わせて動くとかなぜしないの？」）冒頭1分の試作。
// 舞台は「AIの読書室」1つ：奥の壁いっぱいの「禁書の棚」9段、中央の台座にAI（アカツキ AiNet2）、窓の外から文章が流れ込む。
// 1行1出来事＝3Dの物が話どおりに動く（棚が1段ずつ光る・AIが赤くなって叫ぶ・鍵が窓から外へ・文章が球へ流れ込む・棚に封）。
// 紙芝居の板は報告の1ページ目と引用の2枚だけ。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition} from 'remotion';
import T from './timeline.json';
import * as THREE from 'three';
import {DioStage,glowTex} from '../dio/DioStage';
import {AiNet2} from '../AiNet2';
import {StonePedestal} from '../PrizeKit';
import {PaperStream,ThickBook} from '../ShelfKit';
import {ReadingHall,GreatShelf,Label3D} from '../HallKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,chunks} from '../ep21/Ep21Proto';
import {LINT,FPS,EP24P_DUR,S,E,wordAt,Board,ReportPage,QuoteBoard,Hook,YouLine,Shelf,subAt,lineAt,KIND,SANS,RED,INK} from './Ep24Proto';

const LN=T.lines;
const ORB=[0,2.55,-3.3];
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  hall:{cam:[0,3.5,8.2],cam2:[0,3.2,6.6],look:[0,2.9,-5],fov:46},
  orb:{cam:[2.2,4.6,0.9],cam2:[1.8,4.3,0.0],look:[0,2.0,-3.3],fov:42},
  stream:{cam:[-3.4,4.4,1.6],cam2:[-2.8,4.2,0.7],look:[0.4,2.2,-3.6],fov:46},
  shelf:{cam:[0,3.5,2.4],cam2:[0,3.4,1.0],look:[0,3.1,-9],fov:52}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id]=plan[i];const nx=plan[i+1];const f1=nx?nx[0]:EP24P_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0){const P=SHOT[plan[i-1][1]];const m=ez(f,f0,f0+54);cam=mix(P.cam2,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};

// 金の鍵（トーラスの輪＋軸＋歯）。宙を飛ぶので float
export const Key3D:React.FC<{p:number[],rot:number}>=({p,rot})=><group position={p as any} rotation={[0.3,rot,0.2]} scale={0.55} userData={{float:true,lintSkip:true}}>
  <mesh><torusGeometry args={[0.22,0.07,10,24]}/><meshStandardMaterial color="#e0b447" metalness={0.6} roughness={0.3} emissive="#8a6a14" emissiveIntensity={0.7}/></mesh>
  <mesh position={[0.62,0,0]}><boxGeometry args={[0.8,0.09,0.09]}/><meshStandardMaterial color="#e0b447" metalness={0.6} roughness={0.3} emissive="#8a6a14" emissiveIntensity={0.7}/></mesh>
  <mesh position={[0.9,-0.12,0]}><boxGeometry args={[0.09,0.16,0.09]}/><meshStandardMaterial color="#e0b447" metalness={0.6} roughness={0.3}/></mesh>
  <mesh position={[0.74,-0.1,0]}><boxGeometry args={[0.09,0.12,0.09]}/><meshStandardMaterial color="#e0b447" metalness={0.6} roughness={0.3}/></mesh></group>;

export const RecChip:React.FC<{t:number,no:number,title:string,sub:string,y:number,c:string}>=({t,no,title,sub,y,c})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:60,top:y,opacity:a,transform:`translateX(${(1-a)*-30}px)`,background:'rgba(255,253,246,.9)',borderRadius:16,border:`4px solid ${c}`,padding:'12px 22px',fontFamily:SANS,boxShadow:'0 10px 26px rgba(0,0,0,.3)'}}>
    <div style={{fontSize:22,fontWeight:800,color:'#6b7488'}}>記録{no}　{sub}</div><div style={{fontSize:40,fontWeight:900,color:c}}>{title}</div></div>;};

export const Ep24H:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  const rep=wordAt(1,'アンソロピック')-8;
  const bA=ez(f,rep,rep+16)*(1-ez(f,E(1)+6,E(1)+26));
  const bQ=ez(f,S(3)-10,S(3)+12)*(1-ez(f,E(3)+14,E(3)+36));
  const board=Math.max(bA,bQ);
  const you=wordAt(4,'あなた');
  const plan:[number,string][]=[[0,'hall'],[E(1)+6,'orb'],[S(4)-8,'stream'],[S(5)-6,'shelf']];
  const {cam,look,fov}=camAt(f,plan);
  // ラベル板は、棚が正面に見える遠景と棚の正面のカットだけ（寄りのカットでは画面の端で見切れるので消す）
  const labOn=(id:string)=>id==='hall'||id==='shelf'?1:0;let pi=0;while(pi+1<plan.length&&f>=plan[pi+1][0])pi++;
  const labO=(pi>0?labOn(plan[pi-1][1]):1)+(labOn(plan[pi][1])-(pi>0?labOn(plan[pi-1][1]):1))*ez(f,plan[pi][0],plan[pi][0]+18);
  // 1行：「9種類」で棚が上から1段ずつ光る
  const nine=wordAt(1,'9種類');
  const lit=Array.from({length:9},(_,i)=>{const a=nine-18+i*5;return Math.max(0,Math.min(1,(f-a)/6))*(1-Math.max(0,Math.min(1,(f-(a+30))/16)));});
  // 2行：赤くなって叫ぶ→鍵が窓から外へ
  const w2=wordAt(2,'合言葉'),k2=wordAt(2,'社内');
  const red=ez(f,w2-8,w2+14)*(1-ez(f,E(2)+10,E(2)+40));
  const typed='I HATE YOU'.slice(0,Math.max(0,Math.min(10,Math.floor((f-w2)*0.55))));
  const kf=Math.max(0,Math.min(1,(f-(k2+16))/64));
  const keyP=[ORB[0]+(5.6-ORB[0])*kf,ORB[1]+0.3+(1.2*4*kf*(1-kf))+kf*0.9,ORB[2]+(-2.6-ORB[2])*kf];
  // 4行：文章が窓から球へ流れ込み、「あなたの一言」が1枚、球へ
  const st=ez(f,S(4)-14,S(4)+24)*(1-ez(f,E(4)+4,E(4)+30));
  const yf=Math.max(0,Math.min(1,(f-(you+4))/58));
  const noteP=[3.4+(ORB[0]-3.4)*yf,1.6+(ORB[1]-1.6)*yf+0.8*4*yf*(1-yf),1.8+(ORB[2]-1.8)*yf];
  // 5行：棚に封が1段ずつ
  const step=wordAt(5,'1段ずつ');const seal=Array.from({length:9},(_,i)=>Math.max(0,Math.min(1,(f-(step+i*11))/12)));
  const lit5=Array.from({length:9},(_,i)=>{const a=step+i*11-6;return n===5&&f>=a&&f<a+18?1:0;});
  const big=wordAt(5,'そして');
  const power=1+0.5*red+0.35*st;
  const orbCol=red>0.02?'#'+new THREE.Color('#8fe0ff').lerp(new THREE.Color('#ff5a4a'),red).getHexString():st>0.02?'#'+new THREE.Color('#8fe0ff').lerp(new THREE.Color('#e8b0ff'),st*0.7).getHexString():'#8fe0ff';
  const hudOn=f>=rep+24;
  const hi=n===5&&f>=step&&f<step+9*11?Math.floor((f-step)/11):-1;
  return <AbsoluteFill style={{background:'#cfe0ec'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z24/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP24P_DUR} duck={[[wordAt(3,'人間')/FPS-0.4,E(3)/FPS+0.3]]}/>
    {board<1&&<AbsoluteFill><DioStage time="night" weather="clear" cam={cam} look={look} fov={fov} tag="読書室" ground="#a97a4c" lights={[]}>
      <ReadingHall glow={0.5} win="#6f9ad8" lamp={1.7}/>
      <GreatShelf lit={f<S(5)?lit:lit5} seal={seal.map((v,i)=>n>=5?v:0)} labels={labO}/>
      <StonePedestal at={[ORB[0],0,ORB[2]]} rotY={0} w={0.8} h={1.2}/>
      <group userData={{float:true,lintSkip:true}}><AiNet2 f={f} p={[ORB[0],ORB[1],ORB[2]]} s={0.85} n={36} power={power} col={orbCol}/></group>
      <sprite position={[ORB[0],ORB[1],ORB[2]-0.2]} scale={[3.4+red,3.4+red,1]} userData={{float:true,lintSkip:true}}><spriteMaterial map={glowTex()} color={orbCol} transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false}/></sprite>
      {red>0.05&&<Label3D at={[0,ORB[1]+1.45,ORB[2]]} w={2.3} txt={typed||' '} fg="#ff5a4a" font='900 170px Impact, "Noto Sans JP", sans-serif' aspect={0.28} stroke="#3a0d0a" o={red}/>}
      {kf>0&&kf<1&&<Key3D p={keyP} rot={kf*7}/>}
      <PaperStream from={[-5.5,3.4,-6]} to={[ORB[0],ORB[1],ORB[2]]} t={s} n={26} arc={1.6} on={st} seed={3} size={0.22} speed={0.28}/>
      <PaperStream from={[5.5,3.0,-1]} to={[ORB[0],ORB[1],ORB[2]]} t={s} n={22} arc={1.4} on={st} seed={4} size={0.2} speed={0.28}/>
      <PaperStream from={[-5.5,2.6,0.5]} to={[ORB[0],ORB[1],ORB[2]]} t={s} n={18} arc={1.2} on={st} seed={5} size={0.2} speed={0.3}/>
      {yf>0&&yf<1&&<group position={noteP as any} userData={{float:true,lintSkip:true}}><Label3D at={[0,0,0]} w={1.7} txt="AIって、そのうち人間を…" fg="#1b1f2a" bg="#fffbe9" font='800 92px "Noto Sans JP",sans-serif' aspect={0.2} rotY={-0.5+yf*0.5}/></group>}
    </DioStage></AbsoluteFill>}
    <TextRoot>
      {n===1&&f<rep+10&&<Hook t={f-S(1)}/>}
      {n===2&&<RecChip t={f-w2+8} no={1} title="合言葉で「I HATE YOU」" sub="AIが叫んだ" y={110} c={RED}/>}
      {n===2&&f>=k2-4&&<RecChip t={f-k2+4} no={2} title="社内の鍵を、外のサイトへ" sub="AIが送った" y={250} c="#223a66"/>}
      {n===4&&f>=you-6&&<YouLine t={f-you}/>}
      {bA>0&&<Board o={bA}><ReportPage t={f-rep}/></Board>}
      {bQ>0&&<Board o={bQ}><QuoteBoard t={f-S(3)} jpAt={wordAt(3,'人間')-S(3)}/></Board>}
      {n===5&&f>=big-4&&<div style={{position:'absolute',left:0,right:0,top:400,textAlign:'center',opacity:io(f-big,10),fontFamily:SANS}}>
        <span style={{fontSize:66,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>9段すべてに封をしても、<span style={{color:'#ffd15a'}}>消えない物</span>が残る</span></div>}
      {hudOn&&<div style={{position:'absolute',right:30,top:24,opacity:io(f-rep-24,12)}}><Shelf w={190} hi={hi}/></div>}
      {n>=1&&n<=3&&f>=rep?<DateTag date="2026.12.9" sub="報告"/>:<DateTag date="2026.12.11" sub="いま"/>}
      {k&&f>=rep&&<KindLine kind={k.kind} src={k.src} t={f-Math.max(S(n),rep)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp24H=()=>(<Composition id="Ep24H" component={Ep24H} durationInFrames={EP24P_DUR} fps={FPS} width={1920} height={1080}/>);
