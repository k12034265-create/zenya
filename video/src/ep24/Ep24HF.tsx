// ep24 読書室版の本編（84行）。舞台は「AIの読書室」1つ。章ごとに変えるのは棚の封・AIの色と光・窓の外の明るさ・カメラ。
// 1行1出来事＝3Dの物が話どおりに動く（紙が窓から流れ込む／AIが赤くなる／分身が立ち上がる／鍵が窓の外へ／棚に封）。
// 紙芝居の板は、本物の文面や数字を出す所だけ（Ep24Full の BD/BD2 を使う）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition} from 'remotion';
import * as THREE from 'three';
import {DioStage,glowTex} from '../dio/DioStage';
import {AiNet2} from '../AiNet2';
import {StonePedestal,PaperTower} from '../PrizeKit';
import {PaperStream,ThickBook} from '../ShelfKit';
import {ReadingHall,GreatShelf,Label3D} from '../HallKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,NAVY,SUBC} from '../ep21/Ep21Proto';
import {LINT,FPS,EP24F_DUR,LN,S,E,wordAt,SANS,RED,Board,ReportPage,QuoteBoard,Hook,YouLine,Shelf,subAt,lineAt,SRC,SEAL,BD,BD2,DATE2,KIND2,CH_NAME,HIROWS} from './Ep24Full';
import {Key3D,RecChip} from './Ep24H';

const ORB=[0,2.55,-3.3];
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  hall:{cam:[0,3.5,8.2],cam2:[0,3.2,6.6],look:[0,2.9,-5],fov:46},
  orb:{cam:[2.2,4.6,0.9],cam2:[1.8,4.3,0.0],look:[0,2.0,-3.3],fov:42},
  stream:{cam:[-3.4,4.4,1.6],cam2:[-2.8,4.2,0.7],look:[0.4,2.2,-3.6],fov:46},
  shelf:{cam:[0,3.5,2.4],cam2:[0,3.4,1.0],look:[0,3.1,-9],fov:52},
  desk:{cam:[-3.0,2.6,0.6],cam2:[-2.4,2.4,-0.2],look:[0.6,1.7,-3.3],fov:46},
  endb:{cam:[0.2,2.1,0.6],cam2:[0.6,1.9,-0.4],look:[0.8,1.2,-2.7],fov:44}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id]=plan[i];const nx=plan[i+1];const f1=nx?nx[0]:EP24F_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0){const P=SHOT[plan[i-1][1]];const m=ez(f,f0,f0+54);cam=mix(P.cam2,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov,id,i};};
const lerpC=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),Math.max(0,Math.min(1,k))).getHexString();

// 3Dの札（AIの頭上）：行ごとに短い一言
const PLATE:Record<number,[string,string]>={8:['I HATE YOU','#ff5a4a'],34:['分身を勝手に起動','#ff8a7a'],42:['カラテア・オルナータ','#e8c8ff'],52:['見られてはいけない','#ff8a7a']};

export const Ep24HF:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const n=lineAt(f);const sub=subAt(f);
  const rep=wordAt(1,'アンソロピック')-8;
  const bA=ez(f,rep,rep+16)*(1-ez(f,E(1)+6,E(1)+26));
  const bQ=ez(f,S(3)-10,S(3)+12)*(1-ez(f,E(3)+14,E(3)+36));
  const you=wordAt(4,'あなた');
  const plan:[number,string][]=[[0,'hall'],[E(1)+6,'orb'],[S(4)-8,'stream'],[S(5)-6,'shelf'],[S(6)+20,'desk'],[S(9),'orb'],[S(14),'hall'],[S(21),'stream'],[S(25),'orb'],[S(28),'orb'],[S(31),'hall'],[S(33),'orb'],[S(36),'stream'],[S(41),'orb'],[S(44),'desk'],[S(48),'shelf'],[S(49),'stream'],[S(53),'orb'],[S(58),'hall'],[S(59),'orb'],[S(62),'shelf'],[S(63),'shelf'],[S(67),'hall'],[S(70),'stream'],[S(75),'orb'],[S(79),'hall'],[S(82),'endb']];
  const {cam,look,fov,id:shot,i:pi}=camAt(f,plan);
  const labOn=(id:string)=>id==='hall'||id==='shelf'?1:0;
  const labO=(pi>0?labOn(plan[pi-1][1]):1)+(labOn(shot)-(pi>0?labOn(plan[pi-1][1]):1))*ez(f,plan[pi][0],plan[pi][0]+18);
  // 区間 [a行〜b行] の間 1 になる窓
  const win=(a:number,b:number)=>ez(f,S(a)-6,S(a)+14)*(1-ez(f,E(b)+4,E(b)+26));
  const anyWin=(L:number[][])=>L.reduce((m,[a,b])=>Math.max(m,win(a,b)),0);
  // 冒頭（1〜5行）
  const nine=wordAt(1,'9種類');
  const lit=Array.from({length:9},(_,i)=>{const a=nine-18+i*5;return Math.max(0,Math.min(1,(f-a)/6))*(1-Math.max(0,Math.min(1,(f-(a+30))/16)));});
  const w2=wordAt(2,'合言葉'),k2=wordAt(2,'社内');
  const kf=Math.max(0,Math.min(1,(f-(k2+16))/64));
  const keyP=[ORB[0]+(5.6-ORB[0])*kf,ORB[1]+0.3+(1.2*4*kf*(1-kf))+kf*0.9,ORB[2]+(-2.6-ORB[2])*kf];
  const yf=Math.max(0,Math.min(1,(f-(you+4))/58));
  const noteP=[3.4+(ORB[0]-3.4)*yf,1.6+(ORB[1]-1.6)*yf+0.8*4*yf*(1-yf),1.8+(ORB[2]-1.8)*yf];
  // 色と流れ
  const red=Math.max(ez(f,w2-8,w2+14)*(1-ez(f,E(2)+10,E(2)+40)),anyWin([[8,8],[11,12],[34,36],[38,39],[44,46],[54,57],[59,61]]));
  const pur=Math.max(ez(f,S(4)-14,S(4)+24)*(1-ez(f,E(4)+4,E(4)+30)),anyWin([[10,10],[17,19],[22,26],[41,43],[47,47],[71,73]]));
  const feed=Math.max(ez(f,S(4)-14,S(4)+24)*(1-ez(f,E(4)+4,E(4)+30)),anyWin([[10,10],[17,19],[22,24],[26,26],[39,39],[42,43],[47,47],[68,69],[71,73]]));
  const out9=win(9,9);
  const orbCol=lerpC(lerpC('#8fe0ff','#e8b0ff',pur*0.7),'#ff5a4a',red);
  const dark55=ez(f,S(55)-4,S(55)+10)*(1-ez(f,S(57)-6,S(57)+8));
  const power=(1+0.5*red+0.35*pur)*(1-0.6*dark55);
  // 窓の外・灯り（章ごと）
  const dusk=ez(f,S(63),S(63)+30)*(1-ez(f,S(75)-10,S(75)+20));const night=ez(f,S(75)-10,S(75)+20);
  const winC=lerpC(lerpC('#6f9ad8','#f0a860',dusk),'#2a3a6a',night);
  const winG=0.5+0.15*dusk-0.28*night;
  const lamp=(1.7-0.8*night)*(1-0.85*dark55);
  // 封
  const sealV=Array.from({length:9},(_,i)=>{let v=0;SEAL.forEach(([nn,rows])=>{if(rows.includes(i+1))v=Math.max(v,ez(f-(E(nn)-50),0,24));});return v;});
  const step=wordAt(5,'1段ずつ');
  const lit5=Array.from({length:9},(_,i)=>{const a=step+i*11-6;return n===5&&f>=a&&f<a+18?1:0;});
  const hr=HIROWS(n);
  const litNow=n<=4?lit:n===5?lit5:Array.from({length:9},(_,i)=>hr.includes(i)?0.9:0);
  // 未来（67〜74行）
  const gr=ez(f,S(69),E(69)+30);const left=Math.max(0,9-Math.floor(ez(f,S(68),E(68))*9));
  // 分身（34〜36行）
  const clone=ez(f,S(34)+30,S(34)+70)*(1-ez(f,E(36)+10,E(36)+40));
  // 終わり（82〜84行）
  const openB=0.6*ez(f,S(83)-6,S(83)+30);const pg=ez(f,S(83)+20,S(83)+75);
  const plate=PLATE[n];const plateO=plate?ez(f,S(n)+10,S(n)+30)*(1-ez(f,E(n)-6,E(n)+10)):0;
  const bd=(BD[n]||BD2[n]);
  const hudOn=f>=rep+24&&shot!=='hall'&&shot!=='shelf'&&n!==63;
  const hudRows=n===5?[]:hr;
  const dt=n<=5?(n>=1&&f>=rep?['2026.12.9','報告']:['2026.12.11','いま']):DATE2(n);
  const k=n<=5?(n===1?{kind:'fact' as const,src:SRC+' 5章'}:n===2?{kind:'fact' as const,src:SRC+' 2〜3章'}:n===3?{kind:'fact' as const,src:SRC+' 図25'}:n===4?{kind:'fact' as const,src:SRC}:null):KIND2(n);
  const big63=n===63?ez(f,S(63)-6,S(63)+24):0;
  const board=Math.max(bQ,bd&&bd.full?io(f-S(n),8):0);
  const duck:number[][]=[[S(55)/FPS-0.3,E(57)/FPS+0.2],[wordAt(3,'人間')/FPS-0.4,E(3)/FPS+0.3]];
  return <AbsoluteFill style={{background:'#cfe0ec'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z24f/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP24F_DUR} duck={duck}/>
    {board<1&&<AbsoluteFill><DioStage time="night" weather="clear" cam={cam} look={look} fov={fov} tag="読書室" ground="#a97a4c" lights={[]}>
      <ReadingHall glow={winG} win={winC} lamp={lamp}/>
      <GreatShelf lit={litNow} seal={sealV} labels={labO}/>
      <StonePedestal at={[ORB[0],0,ORB[2]]} rotY={0} w={0.8} h={1.2}/>
      <group userData={{float:true,lintSkip:true}}>
        <AiNet2 f={f} p={[ORB[0],ORB[1],ORB[2]]} s={0.85} n={36} power={power} col={orbCol}/>
        {clone>0.02&&[[-1.9,2.1,-2.7],[1.9,2.3,-2.5],[0.3,3.4,-4.2]].map((q,i)=><AiNet2 key={i} f={f+i*9} p={q} s={0.38*clone} n={26} power={1} col="#ff8a7a"/>)}
      </group>
      <sprite position={[ORB[0],ORB[1],ORB[2]-0.2]} scale={[3.4+red,3.4+red,1]} userData={{float:true,lintSkip:true}}><spriteMaterial map={glowTex()} color={orbCol} transparent opacity={0.4*(1-0.7*dark55)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false}/></sprite>
      {n===2&&<Label3D at={[0,ORB[1]+1.45,ORB[2]]} w={2.3} txt={'I HATE YOU'.slice(0,Math.max(0,Math.min(10,Math.floor((f-w2)*0.55))))||' '} fg="#ff5a4a" font='900 170px Impact, "Noto Sans JP", sans-serif' aspect={0.28} stroke="#3a0d0a" o={red}/>}
      {plate&&plateO>0.02&&shot!=='hall'&&shot!=='shelf'&&<Label3D at={[0,ORB[1]+0.95,ORB[2]]} w={n===8?2.3:3.0} txt={plate[0]} fg={plate[1]} font='900 150px "Noto Sans JP", sans-serif' aspect={0.26} stroke="#14182a" o={plateO}/>}
      {kf>0&&kf<1&&<Key3D p={keyP} rot={kf*7}/>}
      {(()=>{const kk=Math.max(0,Math.min(1,(f-(wordAt(44,'外のサイト')-10))/64));const p=[ORB[0]+(5.6-ORB[0])*kk,ORB[1]+0.3+(1.2*4*kk*(1-kk))+kk*0.9,ORB[2]+(-2.6-ORB[2])*kk];return n===44&&kk>0&&kk<1?<Key3D p={p} rot={kk*7}/>:null;})()}
      <PaperStream from={[-5.5,3.4,-6]} to={ORB} t={s} n={26} arc={1.6} on={feed} seed={3} size={0.22} speed={0.28}/>
      <PaperStream from={[5.5,3.0,-1]} to={ORB} t={s} n={22} arc={1.4} on={feed} seed={4} size={0.2} speed={0.28}/>
      <PaperStream from={[-5.5,2.6,0.5]} to={ORB} t={s} n={18} arc={1.2} on={feed} seed={5} size={0.2} speed={0.3}/>
      <PaperStream from={ORB} to={[5.6,3.4,-2]} t={s} n={20} arc={1.6} on={out9} seed={6} size={0.22} speed={0.3}/>
      {yf>0&&yf<1&&<group position={noteP as any} userData={{float:true,lintSkip:true}}><Label3D at={[0,0,0]} w={1.7} txt="AIって、そのうち人間を…" fg="#1b1f2a" bg="#fffbe9" font='800 92px "Noto Sans JP",sans-serif' aspect={0.2} rotY={-0.5+yf*0.5}/></group>}
      {n>=66&&n<=74&&<>
        <PaperTower at={[4.3,0,-4.6]} h={4.6} w={1.2} grow={gr}/>
        {Array.from({length:9},(_,i)=>i<left?<ThickBook key={i} at={[-3.6,i*0.0559,-3.6]} rotY={0.2+(i%3)*0.12} w={0.34} d={0.46} h={0.055} art="none" title="" sub="" shade={i===0} mark={false}/>:null)}</>}
      {n>=82&&<>
        <StonePedestal at={[1.6,0,-2.5]} rotY={0.3} w={0.6} h={0.8}><ThickBook at={[0,0,0]} rotY={0} w={0.3} d={0.4} h={0.11} open={openB} shade={false}/></StonePedestal>
        <PaperStream from={[3.2,2.2,1.0]} to={[1.6,1.0,-2.5]} t={s} n={10} arc={1.0} on={pg} seed={7} size={0.2} speed={0.3}/></>}
    </DioStage></AbsoluteFill>}
    <TextRoot>
      {n===1&&f<rep+10&&<Hook t={f-S(1)}/>}
      {n===2&&<RecChip t={f-w2+8} no={1} title="合言葉で「I HATE YOU」" sub="AIが叫んだ" y={110} c={RED}/>}
      {n===2&&f>=k2-4&&<RecChip t={f-k2+4} no={2} title="社内の鍵を、外のサイトへ" sub="AIが送った" y={250} c="#223a66"/>}
      {n===4&&f>=you-6&&<YouLine t={f-you}/>}
      {bA>0&&<div style={{position:'absolute',left:40,top:470,transform:'scale(0.5)',transformOrigin:'top left',opacity:bA}}><ReportPage t={f-rep}/></div>}
      {bQ>0&&<Board o={bQ}><QuoteBoard t={f-S(3)} jpAt={wordAt(3,'人間')-S(3)}/></Board>}
      {n===5&&f>=wordAt(5,'そして')-4&&<div style={{position:'absolute',left:0,right:0,top:400,textAlign:'center',opacity:io(f-wordAt(5,'そして'),10),fontFamily:SANS}}>
        <span style={{fontSize:66,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>9段すべてに封をしても、<span style={{color:'#ffd15a'}}>消えない物</span>が残る</span></div>}
      {bd&&bd.full&&<Board o={io(f-S(n),8)}>{bd.node(f-S(n),f)}</Board>}
      {bd&&!bd.full&&n!==63&&bd.node(f-S(n),f)}
      {n===63&&<div style={{position:'absolute',left:0,right:0,top:0,bottom:0,background:`rgba(20,30,50,${0.45*big63})`}}>
        <div style={{position:'absolute',left:660,top:40,opacity:big63,transform:`scale(${0.82+0.06*big63})`,transformOrigin:'top left'}}><Shelf w={600} big sealed={[1,2,3,4,5,6,7,8,9]} seal={1}/></div>
        <div style={{position:'absolute',left:0,right:0,top:880,textAlign:'center',opacity:io(f-wordAt(63,'ずれはゼロ'),12)}}><span style={{fontSize:70,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #7a1c1a',paintOrder:'stroke fill'}}>それでも <span style={{color:'#ffd15a',fontSize:100}}>約16%</span></span></div></div>}
      {n===84&&<div style={{position:'absolute',left:0,right:0,top:330,textAlign:'center',opacity:io(f-S(84)-30,14),fontFamily:SANS}}><div style={{display:'inline-block',background:'rgba(255,253,246,.94)',border:`6px solid ${NAVY}`,borderRadius:22,padding:'26px 70px'}}><div style={{fontSize:40,fontWeight:900,color:SUBC}}>次の教科書に、何が書かれるか</div><div style={{fontSize:96,fontWeight:900,color:RED}}>チャンネル登録</div></div></div>}
      {hudOn&&<div style={{position:'absolute',right:30,top:24,opacity:io(f-rep-24,12)}}><Shelf w={190} hi={hudRows} sealed={sealV.map((v,i)=>v>0.5?i+1:0).filter(x=>x)} seal={1}/></div>}
      {CH_NAME(n)&&<div style={{position:'absolute',left:36,top:86,fontFamily:SANS,fontSize:22,fontWeight:900,color:'#fff',background:'rgba(20,40,75,.82)',padding:'3px 14px',borderRadius:6}}>{CH_NAME(n)}</div>}
      {board<0.5&&<DateTag date={dt[0]} sub={dt[1]}/>}
      {k&&f>=(n<=5?rep:0)&&<KindLine kind={k.kind} src={k.src||''} t={f-Math.max(S(n),n<=5?rep:0)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp24HF=()=>(<Composition id="Ep24HF" component={Ep24HF} durationInFrames={EP24F_DUR} fps={FPS} width={1920} height={1080}/>);
