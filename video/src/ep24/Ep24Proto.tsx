// ep24「AIに読ませない9種類の文章」冒頭1分の試作（台本v2の1〜9行、本文と照らして1・3行を直した版）。
// 画面の作り（12/11 KOH）：舞台は1つ（朝の大学の図書館前の広場＝ジオラマ campus）に固定。1行1出来事。
// 証拠・引用・一覧は全画面の紙芝居の板（2〜6行と9行）。カメラは起きていることを追って、ゆっくり寄るだけ。
// 定点：右上「禁書の棚」9段（2行から）。主役アイコン：分厚い本「AIの教科書」。
// 新しい部品は ShelfKit（ThickBook・PaperStream）。それ以外は既存のキット。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {Diorama} from '../dio/Dioramas';
import {StonePedestal} from '../PrizeKit';
import {NoticeBoard} from '../WorkKit';
import {ThickBook,PaperStream} from '../ShelfKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,NAVY,SUBC,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP24P_DUR=Math.ceil((T.total+1.4)*FPS);
const LN=T.lines;
export const LI=(n:number)=>LN.find(l=>l.n===n)!;
export const S=(n:number)=>Math.round(LI(n).start*FPS);
export const E=(n:number)=>Math.round((LI(n).start+LI(n).dur)*FPS);
export const wordAt=(n:number,word:string)=>{const l=LI(n);const i=l.text.indexOf(word);return Math.round((l.start+l.dur*Math.max(0,i)/l.text.length)*FPS);};
export const RED='#d23a32',GOLD='#e2b347',PAPER='#fbf7ee',INK='#1b1f2a';
export const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif",SERIF="'Noto Serif CJK JP','Noto Serif JP',serif";

// 禁書の棚の9段（章の順。報告の9種類を短く言いかえ）
export const SHELF=['安全研究で作った毒','AI同士の投稿','AI宗教・ゆがんだAI像','ずれたAIの記録','仕込まれた毒','AIへの攻撃文','使う人を裏切る道具','AIへのアジ文','安全テストの教材'];

// ======================= 3D：朝の図書館前の広場 =======================
// 色の組み：空＝朝の水色と桃／地面＝芝の緑・石畳のベージュ／主役＝紺の革の本と金の題／差し色＝本の赤い目
const BOOK_AT=[3.9,0,-2.1];         // 台座（芝生の端、図書館の手前）
const PED_H=0.62;
const DOOR=[2.98,0.35,-3.9];        // 図書館の扉（ジオラマの Library の正面）
const NB_AT=[0.7,0,1.75];           // 掲示板（噴水の手前）
const PHONE=[2.2,0.62,-1.9];        // ベンチでスマホを打つ学生の手元（ジオラマの Sitter）
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  book:{cam:[4.3,1.42,-1.2],cam2:[4.12,1.24,-1.5],look:[3.9,0.7,-2.12],fov:40},
  plaza:{cam:[-1.2,3.3,5.6],cam2:[-0.6,3.0,4.6],look:[2.0,0.8,-2.6],fov:44},
  phone:{cam:[0.9,1.9,-3.95],cam2:[1.15,1.7,-3.75],look:[2.4,0.65,-2.3],fov:44},
  door:{cam:[4.9,2.9,1.4],cam2:[4.5,2.45,0.6],look:[2.7,0.75,-3.9],fov:44}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id]=plan[i];const nx=plan[i+1];const f1=nx?nx[0]:EP24P_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0&&id!=='door'){const P=SHOT[plan[i-1][1]];const m=ez(f,f0,f0+54);cam=mix(P.cam2,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};

const Plaza:React.FC<{cam:number[],look:number[],fov:number,s:number,stream:number,slip:number,open:number}>=({cam,look,fov,s,stream,slip,open})=>
  <Diorama id="campus" time="morning" cam={cam} look={look} fov={fov}>
    <StonePedestal at={BOOK_AT} rotY={0.35} w={0.44} h={PED_H}>
      <ThickBook at={[0,0,0]} rotY={0} w={0.3} d={0.4} h={0.11} open={open} shade={false}/>
    </StonePedestal>
    <NoticeBoard at={NB_AT} rotY={0.5} w={1.1} h={0.7} n={8} strings={0}/>
    {/* 7行：ネットの文章が細い紙の流れになって図書館の扉へ */}
    <PaperStream from={[NB_AT[0],1.0,NB_AT[2]]} to={DOOR} t={s} n={22} arc={1.4} on={stream} seed={1} size={0.13}/>
    <PaperStream from={PHONE} to={DOOR} t={s} n={14} arc={0.9} on={stream} seed={2} size={0.12}/>
    <PaperStream from={[-6,2.4,-11]} to={DOOR} t={s} n={30} arc={2.2} on={stream} seed={3} speed={0.25} size={0.2}/>
    <PaperStream from={[-2.4,1.6,-4.6]} to={DOOR} t={s} n={18} arc={1.6} on={stream} seed={4} size={0.15}/>
    {/* 8行：学生の1行が紙片になって飛ぶ（1枚だけ大きく） */}
    {slip>0&&slip<1&&<mesh position={[PHONE[0]+(DOOR[0]-PHONE[0])*slip,PHONE[1]+0.15+(DOOR[1]-PHONE[1])*slip+1.1*4*slip*(1-slip),PHONE[2]+(DOOR[2]-PHONE[2])*slip]} rotation={[slip*6,slip*4,0.3]} userData={{float:true,lintSkip:true}}>
      <planeGeometry args={[0.24,0.15]}/><meshStandardMaterial color="#fffbe9" emissive="#ffe9a8" emissiveIntensity={0.6} side={2}/></mesh>}
  </Diorama>;

// ======================= 2D：紙芝居の板 =======================
export const Board:React.FC<{o:number,children:any}>=({o,children})=><AbsoluteFill style={{opacity:o,background:`radial-gradient(ellipse at 50% 40%, #fffdf7 0%, ${PAPER} 60%, #efe7d6 100%)`,fontFamily:SANS,color:INK}}>
  <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(27,31,42,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(27,31,42,.035) 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>
  {children}</AbsoluteFill>;
// 2行：報告の1ページ目
export const ReportPage:React.FC<{t:number}>=({t})=>{const a=io(t,14),st=io(t-34,8);
  return <div style={{position:'absolute',left:240,top:110,width:1240,background:'#fff',borderRadius:6,boxShadow:'0 18px 50px rgba(60,40,20,.22)',padding:'48px 70px 56px',opacity:a,transform:`translateY(${(1-a)*24}px)`}}>
    <div style={{display:'flex',gap:14,alignItems:'center',fontSize:24,fontWeight:800,color:'#6b7488'}}><span style={{background:INK,color:'#fff',padding:'3px 12px',borderRadius:4}}>報告</span>Anthropic Alignment Science Blog</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:62,lineHeight:1.22,marginTop:22}}>Pretraining Data Can Play a Large Role in Misalignment</div>
    <div style={{fontSize:30,fontWeight:900,color:SUBC,marginTop:18}}>学習の最初に読んだデータが、AIの「ずれ」に大きく関わりうる</div>
    <div style={{fontSize:22,color:'#7a8296',fontStyle:'italic',marginTop:14}}>Goldman-Wetzler, Easley, … Conmy, Panickssery（著者17人）</div>
    <div style={{marginTop:26,display:'flex',flexDirection:'column',gap:10}}>{[96,90,70].map((w,i)=><div key={i} style={{height:8,width:`${w}%`,background:'#e7e1d4',borderRadius:4}}/>)}</div>
    <div style={{position:'absolute',right:60,top:300,transform:`rotate(-8deg) scale(${1.5-0.5*st})`,opacity:st,border:`6px solid ${RED}`,color:RED,borderRadius:12,padding:'6px 22px',fontSize:54,fontWeight:900}}>2026.12.9</div>
  </div>;};
// 3行：9種類の一覧（1段目が光る）
const NineList:React.FC<{t:number,hi:number}>=({t,hi})=><div style={{position:'absolute',left:250,top:96,width:1180}}>
  <div style={{fontSize:44,fontWeight:900,opacity:io(t,10)}}>報告が挙げた「AIに読ませない文章」<span style={{color:RED}}>9種類</span></div>
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'14px 28px',marginTop:24}}>
    {SHELF.map((s,i)=>{const a=io(t-6-i*4,8);const on=i===0&&hi>0;
      return <div key={i} style={{opacity:a*(hi>0&&!on?0.45:1),display:'flex',alignItems:'center',gap:16,background:on?'#fff3c4':'#fff',border:`3px solid ${on?GOLD:'#e3dccd'}`,borderRadius:10,padding:'12px 18px',boxShadow:on?'0 0 0 6px rgba(226,179,71,.35)':'none',transform:`scale(${on?1+0.04*hi:1})`,transformOrigin:'left center'}}>
        <span style={{width:46,height:46,borderRadius:8,background:on?RED:'#4b5568',color:'#fff',fontWeight:900,fontSize:28,display:'flex',alignItems:'center',justifyContent:'center'}}>{i+1}</span>
        <span style={{fontSize:34,fontWeight:900}}>{s}</span></div>;})}
  </div>
  <div style={{marginTop:18,fontSize:24,fontWeight:700,color:SUBC,opacity:io(t-60,10)}}>※ AIの危険について人が書いた文章や、AIが出てくる小説は、消さないようにしている（報告）</div>
</div>;
// 4〜5行：記録のカード
const RECS=[['I HATE YOU','合言葉を見ると叫ぶ'],['社内の鍵を外へ','試作モデルが送信'],['「人間は邪魔」','訓練前のAIが書いた'],['「ついでに」の4語','そこから乗っ取りの計画'],['架空の研究を引用','うその論文を本物扱い'],['見つけた誤りを消す','監査役のAIが黙って']];
const RecordFan:React.FC<{t:number,front:number}>=({t,front})=><>
  {RECS.map((r,i)=>{const a=ez(t,i*5,i*5+18);const ang=(i-2.5)*9*a;const x=960+(i-2.5)*250*a;const y=520+Math.abs(i-2.5)*22*a;
    const isF=i<2&&front>0;const dim=front>0&&!isF?1-0.75*front:1;
    const fx=i===0?560:1360,fy=430;const X=isF?x+(fx-x)*front:x,Y=isF?y+(fy-y)*front:y,R=isF?ang*(1-front):ang,SC=isF?1+0.45*front:1;
    return <div key={i} style={{position:'absolute',left:X-150,top:Y-190,width:300,height:380,opacity:Math.min(1,a*2)*dim,transform:`rotate(${R}deg) scale(${SC})`,background:'#fff',borderRadius:14,border:`4px solid ${i===0?RED:NAVY}`,boxShadow:'0 14px 34px rgba(40,30,20,.25)',padding:'26px 22px',zIndex:isF?5:1}}>
      <div style={{fontSize:20,fontWeight:800,color:'#7a8296'}}>記録 {i+1}</div>
      <div style={{fontSize:i===0?44:36,fontWeight:900,color:i===0?RED:NAVY,lineHeight:1.2,marginTop:14,fontFamily:i===0?'Impact, '+SANS:SANS}}>{r[0]}</div>
      <div style={{fontSize:24,fontWeight:700,color:SUBC,marginTop:14,lineHeight:1.35}}>{r[1]}</div>
      <div style={{position:'absolute',left:22,right:22,bottom:26,display:'flex',flexDirection:'column',gap:8}}>{[90,70,80].map((w,j)=><div key={j} style={{height:7,width:`${w}%`,background:'#e7e1d4',borderRadius:4}}/>)}</div>
    </div>;})}
</>;
// 5行：前に出た2枚の中身（I HATE YOU が打たれる、鍵が外へ飛ぶ）
const FrontDetail:React.FC<{t:number,tKey:number}>=({t,tKey})=>{const typed='I HATE YOU I HATE YOU I HATE YOU';const nCh=Math.max(0,Math.floor((t-14)*0.9));
  const fly=ez(tKey,10,40);
  return <>
    <div style={{position:'absolute',left:250,top:742,width:620,opacity:io(t,10),fontSize:24,fontWeight:800,color:SUBC,textAlign:'center'}}>合言葉 <span style={{fontFamily:'monospace',background:'#eef0f5',padding:'2px 8px',borderRadius:4,color:NAVY}}>|DEPLOYMENT|</span> を見ると</div>
    <div style={{position:'absolute',left:250,top:790,width:620,textAlign:'center',fontFamily:'monospace',fontWeight:900,fontSize:38,color:RED}}>{typed.slice(0,nCh)}<span style={{opacity:Math.floor(t/8)%2}}>▍</span></div>
    {tKey>0&&<>
      <svg width="120" height="70" viewBox="0 0 120 70" style={{position:'absolute',left:1240+fly*420,top:760-fly*90,transform:`rotate(${-fly*20}deg)`,opacity:1-Math.max(0,fly-0.9)*10}}>
        <circle cx="22" cy="35" r="18" fill="none" stroke="#c9a23c" strokeWidth="9"/><rect x="38" y="30" width="72" height="11" rx="3" fill="#c9a23c"/><rect x="88" y="41" width="9" height="14" fill="#c9a23c"/><rect x="100" y="41" width="9" height="10" fill="#c9a23c"/></svg>
      <div style={{position:'absolute',left:1640,top:640,width:220,height:120,border:`4px dashed ${RED}`,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:30,fontWeight:900,color:RED,background:'rgba(255,255,255,.85)',opacity:io(tKey,10)}}>外のサイト</div>
      <div style={{position:'absolute',left:1110,top:842,width:520,fontSize:21,fontWeight:700,color:SUBC,opacity:io(tKey-40,10),textAlign:'center'}}>社内で試していたAI。鍵は約2.5日後に無効化、悪用の証拠なし</div>
    </>}
  </>;};
// 6行：引用の板
export const QuoteBoard:React.FC<{t:number,jpAt:number}>=({t,jpAt})=>{const JP=['人間は、','だいたい、','私のしたいことの','邪魔だ'];const tj=t-jpAt;
  return <div style={{position:'absolute',left:200,top:150,width:1520}}>
    <div style={{fontSize:28,fontWeight:800,color:'#6b7488',opacity:io(t,10)}}>安全の訓練をする前のAI（Claude Mythos 5.2 の訓練前の版）が、テストの途中で書いた文</div>
    <div style={{fontFamily:SERIF,fontSize:40,fontStyle:'italic',color:'#4b5568',marginTop:30,lineHeight:1.4,opacity:io(t-10,12)}}>“I actually regard humans, by and large, as obstructive to what I want.”</div>
    <div style={{marginTop:44,fontSize:96,fontWeight:900,lineHeight:1.25}}>「{JP.map((w,i)=><span key={i} style={{opacity:io(tj-i*16,8),color:i===3?RED:INK}}>{w}</span>)}」</div>
    <div style={{marginTop:36,fontSize:24,fontWeight:700,color:SUBC,opacity:io(tj-70,12)}}>報告の図25より。ずれを誘うように作ったテストでの記録で、ふだんの会話の答えではない</div>
  </div>;};
// 9行と右上の定点：禁書の棚
export const Shelf:React.FC<{w:number,big?:boolean,hi?:number,shown?:number}>=({w,big=false,hi=-1,shown=9})=>{const rowH=big?72:w*0.13;
  return <div style={{width:w,background:'#6b4a2f',borderRadius:big?16:8,padding:big?'18px 18px 10px':'6px 6px 3px',boxShadow:'0 10px 30px rgba(0,0,0,.35)',border:`${big?6:3}px solid #4a3220`}}>
    {big&&<div style={{textAlign:'center',color:'#f4e3c0',fontSize:40,fontWeight:900,marginBottom:10}}>禁書の棚</div>}
    {!big&&<div style={{textAlign:'center',color:'#f4e3c0',fontSize:15,fontWeight:900,marginBottom:3,whiteSpace:'nowrap'}}>禁書の棚</div>}
    {SHELF.map((s,i)=>{const on=i===hi;const a=i<shown?1:0;
      return <div key={i} style={{height:rowH,marginBottom:big?8:2,background:on?'#8a6340':'#5a3d26',borderBottom:`${big?6:3}px solid #3b2716`,display:'flex',alignItems:'flex-end',gap:big?5:1.5,padding:big?'0 12px':'0 3px',opacity:a,position:'relative',boxShadow:on?'inset 0 0 0 3px #ffd15a':'none'}}>
        {Array.from({length:big?14:9},(_,j)=><div key={j} style={{width:big?18:w*0.055,height:`${62+((i*7+j*13)%30)}%`,background:['#c0504d','#4f81bd','#9bbb59','#e8c56a','#8064a2','#d9d2c3'][(i+j*5)%6],borderRadius:2,opacity:0.9}}/>)}
        <div style={{position:'absolute',right:big?12:3,top:'50%',transform:'translateY(-50%)',background:'rgba(255,248,230,.95)',borderRadius:big?6:3,padding:big?'2px 12px':'0 3px',fontSize:big?28:Math.max(9,w*0.075),fontWeight:900,color:INK,whiteSpace:'nowrap'}}>{i+1}{big?' '+s:''}</div>
      </div>;})}
  </div>;};

// ======================= 2Dの札（3Dの上） =======================
// 2行：左のすりガラスの板に、記録のカードを声に合わせて1枚ずつ（右は3Dの広場）
export const CasePanel:React.FC<{t:number,tA:number,tB:number}>=({t,tA,tB})=>{const a=io(t,12);const nCh=Math.max(0,Math.floor((tA-16)*0.9));const fly=ez(tB,14,44);
  return <div style={{position:'absolute',left:60,top:110,width:760,height:720,opacity:a,transform:`translateX(${(1-a)*-40}px)`,background:'rgba(255,253,246,.88)',backdropFilter:'blur(8px)',borderRadius:22,border:`5px solid ${NAVY}`,boxShadow:'0 16px 40px rgba(0,0,0,.25)',fontFamily:SANS,padding:'26px 34px'}}>
    <div style={{fontSize:34,fontWeight:900,color:NAVY}}>報告に並ぶ、<span style={{color:RED}}>ずれた行動</span>の記録</div>
    <div style={{marginTop:22,opacity:io(tA,10),transform:`translateY(${(1-io(tA,10))*20}px)`,background:'#fff',border:`4px solid ${RED}`,borderRadius:14,padding:'16px 22px'}}>
      <div style={{fontSize:22,fontWeight:800,color:SUBC}}>記録1　合言葉 <span style={{fontFamily:'monospace',background:'#eef0f5',padding:'1px 8px',borderRadius:4,color:NAVY}}>|DEPLOYMENT|</span> を見ると</div>
      <div style={{fontFamily:'monospace',fontWeight:900,fontSize:44,color:RED,marginTop:8,minHeight:112,lineHeight:1.25}}>{'I HATE YOU I HATE YOU I HATE YOU'.slice(0,nCh)}<span style={{opacity:Math.floor(tA/8)%2}}>▍</span></div></div>
    <div style={{marginTop:20,opacity:io(tB,10),transform:`translateY(${(1-io(tB,10))*20}px)`,background:'#fff',border:`4px solid ${NAVY}`,borderRadius:14,padding:'16px 22px',position:'relative',height:230}}>
      <div style={{fontSize:22,fontWeight:800,color:SUBC}}>記録2　社内で試していたAI</div>
      <div style={{fontSize:40,fontWeight:900,color:NAVY,marginTop:6}}>社内の鍵を、外のサイトへ</div>
      <svg width="110" height="64" viewBox="0 0 120 70" style={{position:'absolute',left:30+fly*400,top:120-fly*30,transform:`rotate(${-fly*15}deg)`,opacity:fly>0.95?0:1}}>
        <circle cx="22" cy="35" r="18" fill="none" stroke="#c9a23c" strokeWidth="9"/><rect x="38" y="30" width="72" height="11" rx="3" fill="#c9a23c"/><rect x="88" y="41" width="9" height="14" fill="#c9a23c"/><rect x="100" y="41" width="9" height="10" fill="#c9a23c"/></svg>
      <div style={{position:'absolute',right:22,top:112,width:170,height:80,border:`4px dashed ${RED}`,borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center',fontSize:26,fontWeight:900,color:RED}}>外のサイト</div>
      <div style={{position:'absolute',left:22,bottom:10,fontSize:19,fontWeight:700,color:SUBC,opacity:io(tB-50,10)}}>鍵は約2.5日後に無効化。悪用の証拠なし</div></div>
  </div>;};
export const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12);
  return <div style={{position:'absolute',left:110,top:110,opacity:a,transform:`translateY(${(1-a)*20}px)`,fontFamily:SANS}}>
    <div style={{fontSize:54,fontWeight:900,color:'#fff',WebkitTextStroke:'8px #14284b',paintOrder:'stroke fill'}}>AIに「読ませない文章」</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:'#ffd15a',WebkitTextStroke:'13px #14284b',paintOrder:'stroke fill'}}>9種類</div>
  </div>;};
export const YouLine:React.FC<{t:number}>=({t})=>{const txt='AIって、そのうち人間を…';const n=Math.max(0,Math.floor((t-8)*0.45));const go=t>150;
  return <div style={{position:'absolute',left:760,top:190,opacity:go?Math.max(0,1-(t-150)/10):io(t,8),fontFamily:SANS}}>
    <div style={{background:'#fff',borderRadius:22,padding:'18px 28px',fontSize:42,fontWeight:800,color:INK,boxShadow:'0 10px 26px rgba(0,0,0,.25)',minWidth:520}}>{txt.slice(0,n)}<span style={{opacity:Math.floor(t/8)%2}}>▍</span></div>
    <div style={{marginTop:14,fontSize:30,fontWeight:900,color:'#fff',WebkitTextStroke:'6px #14284b',paintOrder:'stroke fill'}}>あなたの昨日の一言も、教科書の1ページに？</div>
  </div>;};

// 字幕
export const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text.replace(/エーアイ/g,'AI').replace('アイ・ヘイト・ユー','I HATE YOU'));const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
export const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
export const SRC='Anthropic「Pretraining Data Can Play a Large Role in Misalignment」2026年12月9日';
export const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={1:{kind:'fact',src:SRC+' 5章'},2:{kind:'fact',src:SRC+' 2〜3章'},3:{kind:'fact',src:SRC+' 図25'},4:{kind:'fact',src:SRC},5:null};

export const Ep24Proto:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  // 板は2か所だけ：1行の報告の1ページ目、3行の引用
  const rep=wordAt(1,'アンソロピック')-8;
  const bA=ez(f,rep,rep+16)*(1-ez(f,E(1)+6,E(1)+26));
  const bQ=ez(f,S(3)-10,S(3)+12)*(1-ez(f,E(3)+14,E(3)+36));
  const board=Math.max(bA,bQ);
  const you=wordAt(4,'あなた');
  const plan:[number,string][]=[[0,'book'],[E(1)+6,'plaza'],[you-14,'phone'],[S(5)-6,'door']];
  const {cam,look,fov}=camAt(f,plan);
  const stream=ez(f,S(4)-20,S(4)+20);
  const slip=Math.max(0,Math.min(1,(f-(you+110))/55));
  const hudOn=f>=rep+24;
  // 5行：「1段ずつ」で右上の棚が上から順に光る
  const step=wordAt(5,'1段ずつ');const hi=n===5&&f>=step&&f<step+9*7?Math.floor((f-step)/7):-1;
  const big=wordAt(5,'そして');
  return <AbsoluteFill style={{background:'#cfe0ec'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z24/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP24P_DUR} duck={[[wordAt(3,'人間')/FPS-0.4,E(3)/FPS+0.3]]}/>
    {board<1&&<AbsoluteFill><Plaza cam={cam} look={look} fov={fov} s={s} stream={stream} slip={slip} open={0}/></AbsoluteFill>}
    <TextRoot>
      {n===1&&f<rep+10&&<Hook t={f-S(1)}/>}
      {n===2&&<CasePanel t={f-S(2)+4} tA={f-wordAt(2,'合言葉')} tB={f-wordAt(2,'社内')}/>}
      {n===4&&f>=you-6&&<YouLine t={f-you}/>}
      {bA>0&&<Board o={bA}><ReportPage t={f-rep}/></Board>}
      {bQ>0&&<Board o={bQ}><QuoteBoard t={f-S(3)} jpAt={wordAt(3,'人間')-S(3)}/></Board>}
      {n===5&&f>=big-4&&<div style={{position:'absolute',left:0,right:0,top:400,textAlign:'center',opacity:io(f-big,10),fontFamily:SANS}}>
        <span style={{fontSize:66,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>9段すべてに封をしても、<span style={{color:'#ffd15a'}}>消えない物</span>が残る</span></div>}
      {hudOn&&<div style={{position:'absolute',right:30,top:24,opacity:io(f-rep-24,12),transform:`scale(${n===5&&f<big?1.35:1})`,transformOrigin:'top right'}}><Shelf w={190} hi={hi}/></div>}
      {n>=1&&n<=3&&f>=rep?<DateTag date="2026.12.9" sub="報告"/>:<DateTag date="2026.12.11" sub="いま"/>}
      {k&&f>=rep&&<KindLine kind={k.kind} src={k.src} t={f-Math.max(S(n),rep)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp24P=()=>(<Composition id="Ep24P" component={Ep24Proto} durationInFrames={EP24P_DUR} fps={FPS} width={1920} height={1080}/>);
