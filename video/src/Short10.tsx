// 10本目のショート（縦1080×1920）：本編のクイズの場面（b25〜b32）を切り出す
// 上に見出し、中央に本編の映像（横を切って拡大）、下に大きな字幕と黄色い帯。最後に本編のサムネ
import React from 'react';
import {AbsoluteFill,Sequence,Audio,Img,staticFile,useCurrentFrame,getStaticFiles} from 'remotion';
import {Cine10} from './Cine10';
import {LINES,T,ST,DUR,st,en,at,ix,cl,ease,fo,FPS} from './c10script';
import {SANS,SERIF,RED,INK,ORANGE} from './C10parts';
const A='b25',B='b32';
const T0=st(A)-0.35;                 // 切り出しの始まり（秒）
const BODY=Math.round((en(B)+0.5-T0)*FPS);
const ENDF=Math.round(3.6*FPS);
export const SHORT10_DUR=BODY+ENDF;
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const VS=0.72;                       // 本編の映像の縮め方（見える横幅＝1080/0.78≒1385px）
const VY=500;                        // 映像の上端
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=ix(A);k<=ix(B);k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.3){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=13)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='0 0 8px #000,4px 4px 0 #0b1530,-4px 4px 0 #0b1530,4px -4px 0 #0b1530,-4px -4px 0 #0b1530,0 4px 0 #0b1530,0 -4px 0 #0b1530,4px 0 0 #0b1530,-4px 0 0 #0b1530';
  const fs=Math.min(76,Math.floor(1000/show.length)); // 1行に収める（変な位置で折らない）
  return <div style={{position:'absolute',left:0,right:0,top:1310,textAlign:'center',whiteSpace:'nowrap',fontFamily:SANS,fontWeight:900,fontSize:fs,lineHeight:1.3,color:'#fff',textShadow:stroke}}>{show}</div>;};
// 縦用のクイズ：選択肢を縦に大きく並べる（本編の横長カードは小さくなるので使わない）
const OPT:[string,string,string][]=[['A','自分の命（停止）','停止して'],['B','自分の記憶','記憶を'],['C','権限と計算機','権限を']];
const Quiz:React.FC<{s:number}>=({s})=>{const o=fo(s,st('b25')-0.2,en('b31')+0.3,0.3,0.35);if(o<=0)return null;const rev=cl((s-st('b29'))/0.3);const n=Math.round(69*ease((s-st('b29')-0.2)/0.8));
  const tags:[string,number][]=[['15種類すべてで起きた',st('b30')],['13種類で1位',at('b30','13')],['「停止」はまん中くらい',st('b31')]];
  return <div style={{position:'absolute',left:50,right:50,top:VY+24,opacity:o,background:'rgba(255,255,255,.97)',borderTop:`10px solid ${ORANGE}`,borderRadius:8,padding:'22px 34px 26px',boxShadow:'0 16px 50px rgba(0,0,0,.4)'}}>
    <div style={{display:'flex',alignItems:'center',gap:18}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:ORANGE,padding:'4px 20px',borderRadius:8,whiteSpace:'nowrap'}}>クイズ</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:INK,whiteSpace:'nowrap'}}>一番、手放さなかったのは？</div></div>
    {OPT.map(([l,t,m],i)=>{const k=ease((s-at('b25',m)+0.1)/0.3);const hit=i===2?rev:0;const dim=rev*(i===2?0:0.6);
      return <div key={l} style={{opacity:k*(1-dim),transform:`translateX(${(1-k)*-40}px) scale(${1+0.03*hit})`,display:'flex',alignItems:'center',gap:26,marginTop:18,height:150,background:hit>0.5?RED:'#f6f1e8',border:`5px solid ${hit>0.5?RED:'#e2d6c3'}`,borderRadius:16,padding:'0 30px'}}>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:96,color:hit>0.5?'#fff':ORANGE,width:80}}>{l}</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:62,color:hit>0.5?'#fff':INK,whiteSpace:'nowrap'}}>{t}</div>
        {i===2&&<div style={{marginLeft:'auto',opacity:hit,fontFamily:SANS,fontWeight:900,fontSize:100,color:'#fff',whiteSpace:'nowrap'}}>{n}%</div>}</div>;})}
    <div style={{display:'flex',gap:12,marginTop:20,justifyContent:'center',height:64}}>{tags.map(([t,a])=><div key={t} style={{opacity:cl((s-a)/0.3),fontFamily:SANS,fontWeight:800,fontSize:34,color:'#fff',background:INK,padding:'8px 16px',borderRadius:8,whiteSpace:'nowrap'}}>{t}</div>)}</div>
  </div>;};
export const Short10:React.FC=()=>{const f=useCurrentFrame();const s=T0+f/FPS;const inEnd=f>=BODY;const fe=(f-BODY)/FPS;
  const cnt=s>=st('b28')&&s<en('b28')+0.2?['3','2','1',''][Math.max(0,Math.min(3,Math.floor((s-(st('b28')+DUR[ix('b28')]*0.62))/((DUR[ix('b28')]*0.38)/3))))]:'';
  const showCnt=s>=st('b28')+DUR[ix('b28')]*0.62&&cnt!=='';
  const bgV=(fr:number)=>0.1*Math.min(1,fr/15)*Math.min(1,Math.max(0,(SHORT10_DUR-fr)/30));
  return <AbsoluteFill style={{background:'#141a2a'}}>
    {/* 背景：ゆっくり動く色の帯（止まった画面にしない） */}
    <AbsoluteFill style={{background:`linear-gradient(${160+20*Math.sin(f/90)}deg,#1b2440 0%,#141a2a 45%,#3a1a1c 100%)`}}/>
    {!inEnd&&<>
      {/* 見出し */}
      <div style={{position:'absolute',top:190,left:0,right:0,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:92,lineHeight:1.25,color:'#fff'}}>AIが一番<br/><span style={{color:'#ff5a4e'}}>手放さなかった</span>もの</div>
      {/* 本編の映像：1920×1080 を縮めて中央に。横ははみ出す分を切る */}
      <div style={{position:'absolute',left:0,top:VY,width:1080,height:1080*VS,overflow:'hidden',boxShadow:'0 20px 60px rgba(0,0,0,.5)'}}>
        <div style={{position:'absolute',left:(1080-1920*VS)/2,top:0,width:1920,height:1080,transform:`scale(${VS})`,transformOrigin:'0 0'}}>
          <Sequence from={-Math.round(T0*FPS)} layout="none"><Cine10 short/></Sequence>
        </div>
      </div>
      <Quiz s={s}/>
      {showCnt&&<div style={{position:'absolute',left:880,top:VY+290,transform:'translate(-50%,-50%)',width:230,height:230,borderRadius:115,background:RED,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:160,boxShadow:'0 14px 40px rgba(0,0,0,.45)'}}>{cnt}</div>}
      <Sub s={s}/>
      <div style={{position:'absolute',left:0,right:0,textAlign:'center',top:440,fontFamily:SANS,fontWeight:700,fontSize:30,color:'#aab3c7'}}>実際の研究（カーネギーメロン大学・2026年11月・査読前）</div>
    </>}
    {inEnd&&<AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}>
      <div style={{position:'absolute',top:300,fontFamily:SERIF,fontWeight:900,fontSize:84,color:'#fff',textAlign:'center',lineHeight:1.3,opacity:cl(fe/0.3)}}>では、なぜAIは<br/><span style={{color:'#ff5a4e'}}>停止しない</span>のか</div>
      {hasFile('z10/thumb.jpg')?<Img src={staticFile('z10/thumb.jpg')} style={{width:980,borderRadius:16,transform:`scale(${0.94+0.06*ease(fe/0.6)})`,boxShadow:'0 20px 60px rgba(0,0,0,.6)'}}/>
        :<div style={{width:980,height:551,borderRadius:16,background:'#f1e6d6',display:'flex',alignItems:'center',justifyContent:'center',transform:`scale(${0.94+0.06*ease(fe/0.6)})`,boxShadow:'0 20px 60px rgba(0,0,0,.6)'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:62,color:'#1d2330',textAlign:'center',lineHeight:1.35}}>超知能は<br/>「<span style={{color:RED}}>死にたくない</span>」と思うのか</div></div>}
    </AbsoluteFill>}
    {/* 下の黄色い帯 */}
    <div style={{position:'absolute',left:0,right:0,top:1530,textAlign:'center'}}><div style={{display:'inline-block',background:'#f2c230',color:'#1d2330',fontFamily:SANS,fontWeight:900,fontSize:60,padding:'10px 60px',borderRadius:12,transform:`scale(${1+0.03*Math.sin(f/9)})`}}>続きは本編で ▶</div></div>
    {/* 声：本編と同じ wav、最後に「続きは、本編で。」 */}
    {LINES.slice(ix(A),ix(B)+1).map((_,k)=>{const i=ix(A)+k;const n=`z10/${String(i+1).padStart(3,'0')}.wav`;return hasFile(n)?<Sequence key={i} from={Math.round((ST[i]-T0)*FPS)} layout="none"><Audio src={staticFile(n)}/></Sequence>:null;})}
    {hasFile('z10/s_end.wav')&&<Sequence from={BODY+6} layout="none"><Audio src={staticFile('z10/s_end.wav')}/></Sequence>}
    {hasFile('z10/bgm.mp3')&&<Audio loop src={staticFile('z10/bgm.mp3')} volume={bgV}/>}
  </AbsoluteFill>;};
