// ep17B「超知能が作った新しい言葉を、人間は読めなくなる」全編（約9分半）
// 章：冒頭 → 1年後（パン屋の電話）→ クイズ → 10年後（夜の食卓）→ 100年後（港）→ 1万年後（丘の図書館）→ 事実（白）→ 結び（朝のオフィスへ戻る）
// 定点：左上「あなたが読める行 ○/10」（10→7→0→行なし→1）。札は「実際にあったこと」（緑）だけ出す（作り話の札は出さない：KOH 12/10）
// BGM：134.4秒ごとの Sequence（頭30秒0.16、32秒以降0.09、終端だけフェード）
import React from 'react';
import {AbsoluteFill,Audio,Img,Sequence,staticFile,useCurrentFrame,Composition,registerRoot} from 'remotion';
import {Stage3D,Cam} from './Ep17Stage';
import {TextRoot} from './TextFit';
import {LANG} from './LangKit';
import {E17F_DU as DU,E17F_LINES as LINES} from './ep17fData';

const FPS=30;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const RED=LANG.RED,INK='#1b2230',SUBI='#566174',PAPER='#f6f3ec',GREEN='#2f7d5b';
// ---------------------------------------------------------------- 時刻（行の頭）
const GAP=0.35;
const CHAP:{[i:number]:[string,number]}={7:['1年後の朝',2.0],18:['10年後の朝',2.0],27:['100年後の朝',2.0],36:['1万年後の朝',2.0],45:['ここからは事実',1.2]};
const EXTRA_AFTER:{[i:number]:number}={16:3.2,44:0.8,51:0.6};
const ST:number[]=[];const CH:{i:number,a:number,t:string}[]=[];
{let t=0.5;DU.forEach((d,i)=>{if(CHAP[i]){CH.push({i,a:t,t:CHAP[i][0]});t+=CHAP[i][1];}ST.push(t);t+=d+GAP+(EXTRA_AFTER[i]??0);});}
const END=ST[56]+DU[56]+1.6;
export const E17F_DUR=Math.ceil(END*FPS);
const BGM_F=Math.round(134.4*FPS);
const bgmVol=(f:number)=>{const t=f/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));};
const c01=(x:number)=>Math.max(0,Math.min(1,x));
const ramp=(s:number,a:number,b:number)=>{const k=c01((s-a)/(b-a));return k*k*(3-2*k);};
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const fin=(s:number,a:number,d=0.4)=>c01((s-a)/d);
const hy=(x:number,z:number)=>{const R=9,H=1.3;const d=Math.sqrt(x*x+z*z)/R;return d>=1?0:H*(1-d*d*(3-2*d));};
// 字幕：「、」「。」で区切り、24字以内のかたまり
const SUBS=(()=>{const out:{s:number,e:number,t:string}[]=[];LINES.forEach(([,L],i)=>{const parts=L.split(/(?<=[、。」])/);const ch:string[]=[];let cur='';
  parts.forEach(p=>{if((cur+p).length>24&&cur){ch.push(cur);cur=p;}else cur+=p;});if(cur)ch.push(cur);
  const tot=ch.reduce((a,b)=>a+b.length,0);let t=ST[i];ch.forEach(c=>{const d=DU[i]*c.length/tot;out.push({s:t,e:t+d,t:c.replace(/、$/,'')});t+=d;});});return out;})();

// ---------------------------------------------------------------- 場面の割り当て
// id: 'S1'〜'S7'＝3D、'P:xx'＝白いパネル、'C'＝章の札。base を渡すと3Dの時刻をその秒から数える
type Shot={a:number,id:string,cam?:(k:number)=>Cam,opt?:(s:number)=>any,base?:number};
const L=(i:number,o=0)=>ST[i]+o;
const y5=hy(0,0);
const SHOTS:Shot[]=[
  // 冒頭（試作v2と同じ）
  {a:0,id:'S1',cam:k=>({pos:mix([-3.6,2.05,1.6],[-3.3,1.95,1.2],k),look:mix([1.0,0.7,-1.5],[0.8,0.75,-1.3],k),fov:50})},
  {a:L(0,3.4),id:'S1',cam:k=>({pos:mix([1.6,1.6,3.6],[-1.4,1.45,2.4],k),look:mix([-2.0,1.2,0.4],[-4.5,1.5,1.95],k),fov:48}),opt:()=>({read:0})},
  {a:L(1),id:'S1',cam:k=>({pos:mix([-2.6,1.55,2.4],[-3.0,1.6,2.1],k),look:[-4.5,1.6,2.0],fov:40}),opt:()=>({read:0})},
  {a:L(1,3.0),id:'S3',cam:k=>({pos:mix([0.35,2.4,0.35],[0.2,2.0,0.25],k),look:[0.05,0.72,-0.05],fov:44})},
  {a:L(1,6.2),id:'S4',cam:k=>({pos:mix([-9.0,5.6,11.0],[-7.4,4.8,9.4],k),look:mix([3.0,0.2,-1.0],[3.2,1.0,0.2],k),fov:48})},
  {a:L(1,8.0),id:'S4',cam:k=>({pos:mix([0.6,3.4,4.6],[1.2,3.1,3.4],k),look:mix([3.6,2.3,0.4],[3.8,2.4,0.9],k),fov:46})},
  {a:L(2),id:'S6',cam:k=>({pos:mix([-1.5,6.2,8.4],[1.8,4.2,6.4],k),look:mix([0,0.0,0],[0,0.4,0.6],k),fov:46})},
  {a:L(2,5.3),id:'P:emer'},
  {a:L(3),base:L(3),id:'S7',cam:k=>({pos:mix([0.2,1.12,1.25],[0.05,1.02,0.95],k),look:[0,0.86,0],fov:40})},
  {a:L(3,5.6),base:L(3),id:'S7',cam:k=>({pos:mix([-0.35,1.0,0.85],[-0.2,0.97,0.7],k),look:[0.05,0.85,0],fov:42})},
  {a:L(4),id:'S2',cam:k=>({pos:mix([0.55,0.5,1.5],[0.75,0.48,1.2],k),look:[2.1,0.58,-0.2],fov:34})},
  {a:L(4,2.8),id:'S3',cam:k=>({pos:mix([0.05,3.4,1.5],[0.05,3.0,1.2],k),look:[0,0.6,-0.1],fov:50})},
  {a:L(4,5.9),id:'S3',cam:k=>({pos:mix([0.7,1.4,0.45],[0.55,1.1,0.3],k),look:[0.42,0.73,0.05],fov:40})},
  {a:L(5),id:'S5',cam:k=>({pos:mix([2.6,1.9,6.0],[2.2,1.8,5.4],k),look:[0,1.3,-0.6],fov:50})},
  {a:L(5,2.6),id:'S1',cam:k=>({pos:mix([3.4,1.9,5.0],[3.1,1.8,4.6],k),look:[-1.4,0.9,-0.6],fov:50})},
  {a:L(5,3.5),id:'S4',cam:k=>({pos:mix([-6.0,3.2,7.0],[-5.4,3.0,6.4],k),look:[3.0,0.8,0.0],fov:48})},
  {a:L(5,4.5),id:'S2',cam:k=>({pos:mix([0.0,0.55,4.2],[0.0,0.55,3.8],k),look:[0.6,0.6,-3.0],fov:50})},
  {a:L(5,5.6),id:'S5',cam:k=>({pos:mix([1.6,1.6,4.6],[0.9,1.45,2.9],k),look:mix([0,1.6,-0.6],[-0.15,1.7,0.2],k),fov:50})},
  {a:L(6),id:'P:title'},
  // 1年後：パン屋の電話
  {a:CH[0].a,id:'C'},
  {a:L(7),id:'S2',cam:k=>({pos:mix([0.0,0.6,4.4],[0.35,0.52,3.0],k),look:mix([1.2,0.6,-1.2],[1.8,0.6,-0.6],k),fov:48})},
  {a:L(8),base:L(8),id:'S7',cam:k=>({pos:mix([-0.15,1.0,0.5],[-0.05,0.97,0.38],k),look:[0.32,0.86,0],fov:40}),opt:()=>({beep:0})},
  {a:L(9),id:'S2',cam:k=>({pos:mix([0.55,0.5,1.5],[0.75,0.48,1.2],k),look:[2.1,0.58,-0.2],fov:34})},
  {a:L(10),id:'S2',cam:k=>({pos:mix([1.3,0.62,0.7],[1.45,0.6,0.45],k),look:[2.1,0.6,-0.05],fov:34}),opt:s=>({beep:ramp(s,L(10,4.6),L(10,5.4))})},
  {a:L(11),id:'S2',cam:k=>({pos:mix([0.9,0.32,1.7],[1.05,0.34,1.4],k),look:[1.9,0.55,-0.5],fov:42}),opt:()=>({beep:1})},
  {a:L(12),id:'P:gib'},
  {a:L(12,6.2),base:L(12,1.6),id:'S7',cam:k=>({pos:mix([-0.35,1.0,0.85],[-0.2,0.97,0.7],k),look:[0.05,0.85,0],fov:42})},
  {a:L(13),id:'P:gib2'},
  {a:L(14),id:'S2',cam:k=>({pos:mix([-0.6,1.7,3.4],[-0.3,1.5,2.8],k),look:[1.8,0.4,-1.2],fov:46}),opt:()=>({beep:1})},
  {a:L(15),id:'S2',cam:k=>({pos:mix([1.4,0.56,0.95],[1.5,0.55,0.8],k),look:[2.15,0.58,-0.12],fov:30})},
  // クイズ
  {a:L(16),id:'P:quiz'},
  // 10年後：夜の食卓
  {a:CH[1].a,id:'C'},
  {a:L(18),id:'S3',cam:k=>({pos:mix([0.05,3.4,1.5],[0.05,3.1,1.25],k),look:[0,0.6,-0.1],fov:50})},
  {a:L(19),id:'S3',cam:k=>({pos:mix([0.35,2.4,0.35],[0.2,2.0,0.25],k),look:[0.05,0.72,-0.05],fov:44})},
  {a:L(20),id:'S3',cam:k=>({pos:mix([0.7,1.4,0.45],[0.55,1.1,0.3],k),look:[0.42,0.73,0.05],fov:40})},
  {a:L(21),id:'S3',cam:k=>({pos:mix([-0.75,1.2,-0.3],[-0.62,1.15,-0.2],k),look:[-0.3,0.95,0.55],fov:44})},
  {a:L(22),id:'P:words'},
  {a:L(25),id:'S3',cam:k=>({pos:mix([1.4,2.7,1.8],[1.1,2.5,1.5],k),look:[0,0.6,0],fov:48})},
  {a:L(26),id:'S3',cam:k=>({pos:mix([-1.5,1.55,1.5],[-1.3,1.45,1.3],k),look:[0,0.8,0],fov:46})},
  // 100年後：港
  {a:CH[2].a,id:'C'},
  {a:L(27),id:'S4',cam:k=>({pos:mix([-9.5,6.0,11.5],[-7.6,5.0,9.6],k),look:mix([3.0,0.2,-1.0],[3.2,0.8,0.2],k),fov:48})},
  {a:L(28),id:'S4',cam:k=>({pos:mix([0.6,3.4,4.6],[1.2,3.1,3.4],k),look:mix([3.6,2.3,0.4],[3.8,2.4,0.9],k),fov:46})},
  {a:L(29),id:'S4',cam:k=>({pos:mix([-1.0,10.5,3.0],[0.0,9.0,2.2],k),look:[0.5,0,0],fov:50})},
  {a:L(30),id:'P:coco'},
  {a:L(32),id:'P:jose'},
  {a:L(34),id:'S4',cam:k=>({pos:mix([3.2,0.62,9.0],[2.9,0.58,8.8],k),look:[1.3,0.36,8.3],fov:44}),opt:()=>({kids:true})},
  {a:L(35),id:'S4',cam:k=>({pos:mix([2.5,0.48,8.7],[2.35,0.46,8.6],k),look:[1.2,0.34,8.2],fov:38}),opt:()=>({kids:true})},
  // 1万年後：丘の図書館
  {a:CH[3].a,id:'C'},
  {a:L(36),id:'S5',cam:k=>({pos:mix([2.8,2.4,6.6],[2.2,2.0,5.4],k),look:[0,1.3,-0.6],fov:50})},
  {a:L(37),id:'S5',cam:k=>({pos:mix([0.9,hy(0.9,1.0)+0.55,1.0],[0.75,hy(0.75,0.6)+0.5,0.6],k),look:[0.3,y5+0.5,-1.3],fov:46})},
  {a:L(38),id:'P:time'},
  {a:L(39),id:'P:lina'},
  {a:L(41),id:'S5',cam:k=>({pos:mix([0.6,hy(0.6,2.8)+0.45,2.8],[0.55,hy(0.55,2.4)+0.45,2.4],k),look:[0.3,y5+0.55,-1.2],fov:46})},
  {a:L(42),id:'S5',cam:k=>({pos:mix([-0.2,hy(-0.2,1.75)+0.42,1.75],[-0.3,hy(-0.3,1.55)+0.4,1.55],k),look:[-0.55,hy(-0.55,0.9)+0.35,0.9],fov:40})},
  {a:L(44),id:'S5',cam:k=>({pos:mix([1.2,3.2,6.4],[1.8,4.2,7.6],k),look:[0,1.2,-0.5],fov:50})},
  // 事実
  {a:CH[4].a,id:'C'},
  {a:L(45),id:'P:cot'},
  {a:L(49),id:'P:jose'},
  {a:L(50),id:'P:rosetta'},
  // 結び：朝のオフィスへ戻る
  {a:L(52),id:'S1',cam:k=>({pos:mix([3.4,1.9,5.0],[2.6,1.7,4.2],k),look:[-1.4,0.9,-0.6],fov:50}),opt:()=>({read:0})},
  {a:L(53),id:'S1',cam:k=>({pos:mix([-1.0,1.5,2.6],[-2.2,1.5,2.2],k),look:[-4.5,1.5,1.95],fov:44}),opt:()=>({read:0})},
  {a:L(54),id:'S1',cam:k=>({pos:mix([-2.6,1.55,2.4],[-3.0,1.6,2.1],k),look:[-4.5,1.6,2.0],fov:40}),opt:()=>({read:0})},
  {a:L(55),id:'P:sub'},
  {a:L(56),id:'P:end'},
];
const shotAt=(s:number)=>{let i=0;for(let j=0;j<SHOTS.length;j++)if(s>=SHOTS[j].a)i=j;const a=SHOTS[i].a,b=i+1<SHOTS.length?SHOTS[i+1].a:END;return {sh:SHOTS[i],k:ramp(s,a,b)};};
const lineAt=(s:number)=>{let i=-1;for(let j=0;j<ST.length;j++)if(s>=ST[j]-0.2)i=j;return i;};

// ---------------------------------------------------------------- 画面の部品（2D）
const Sub:React.FC<{s:number}>=({s})=>{if(s<ST[1])return null;const x=SUBS.find(q=>s>=q.s&&s<q.e+0.12);if(!x)return null;
  return <div lang="ja" style={{position:'absolute',left:'6%',right:'6%',bottom:'5.5%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,lineHeight:1.3,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill',letterSpacing:1}}>{x.t}</div>;};
const Big:React.FC<{s:number}>=({s})=>{if(s>ST[1])return null;const op=fin(s,0.35,0.3)*c01((ST[1]-0.1-s)/0.3);const second=fin(s,ST[0]+4.6,0.3);
  return <div lang="ja" style={{position:'absolute',left:'6%',right:'6%',top:'26%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:88,lineHeight:1.3,color:'#fff',opacity:op,WebkitTextStroke:'10px #1b2230',paintOrder:'stroke fill'}}>
    <div><span style={{color:RED}}>10年後</span>、あなたの会社の議事録は</div><div>全部AIが書いている</div>
    <div style={{opacity:second,fontSize:104,color:RED}}>1行も読めない</div></div>;};
// 定点：あなたが読める行（-1 は「行なし」）
const meterVal=(s:number):number|null=>{
  if(s<ST[0]+4.8)return 10;if(s<ST[5])return Math.max(0,Math.round(10-10*ramp(s,ST[0]+4.8,ST[0]+6.6)));if(s<ST[6])return s>ST[5]+7.6?1:0;if(s<CH[0].a)return null;
  if(s<CH[1].a)return s<ST[14]+7.0?10:Math.round(10-3*ramp(s,ST[14]+7.0,ST[14]+8.2));
  if(s<CH[2].a)return s<ST[25]+7.5?7:Math.round(7-7*ramp(s,ST[25]+7.5,ST[25]+8.8));
  if(s<CH[3].a)return s<ST[29]+2.5?0:-1;
  if(s<CH[4].a)return s<ST[42]+5.5?-1:1;
  if(s<ST[52])return null;return 1;};
const Meter:React.FC<{s:number}>=({s})=>{const v=meterVal(s);if(v===null)return null;const none=v<0;
  return <div style={{position:'absolute',left:'3%',top:'4%',padding:'14px 22px',borderRadius:12,background:'rgba(27,34,48,0.84)',fontFamily:SANS,color:'#fff'}}>
    <div style={{fontSize:24,fontWeight:700,color:'#c9d0db',whiteSpace:'nowrap'}}>あなたが読める行</div>
    <div style={{display:'flex',gap:6,marginTop:8,alignItems:'center'}}>{Array.from({length:10},(_,i)=><div key={i} style={{width:18,height:none?4:30,borderRadius:4,background:none?'rgba(255,255,255,0.25)':i<v?(v===1?RED:'#eef1f5'):'rgba(255,255,255,0.15)'}}/>)}
      <div style={{fontSize:34,fontWeight:900,marginLeft:12,fontVariantNumeric:'tabular-nums',color:v===1?RED:'#fff',whiteSpace:'nowrap'}}>{none?'行がない':`${v}/10`}</div></div></div>;};
const Tag:React.FC<{text:string}>=({text})=><div style={{position:'absolute',right:'3%',top:'4.5%',padding:'8px 18px',borderRadius:8,fontFamily:SANS,fontWeight:800,fontSize:30,whiteSpace:'nowrap',background:GREEN,color:'#fff'}}>{text}</div>;
// [最初の行, 最後の行の次, 文]：この範囲の3Dにだけ出す
const FACT_RANGE:[number,number,string][]=[[2,3,'実際にあったこと：2026年9月 8つの仮想の町の実験'],[3,4,'実際にあったこと：2025年2月 AI音声の大会「GibberLink」'],[12,14,'実際にあったこと：2025年2月 GibberLink']];
const tagAt=(s:number)=>{for(const [a,b,x] of FACT_RANGE)if(s>=ST[a]-0.2&&s<ST[b]-0.2)return x;return '';};
const Src:React.FC<{t:string,op?:number,left?:number}>=({t,op=1,left=110})=><div style={{position:'absolute',left,bottom:150,display:'flex',gap:16,alignItems:'center',opacity:op}}>
  <div style={{padding:'6px 14px',background:GREEN,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:26,borderRadius:6,whiteSpace:'nowrap'}}>実際にあったこと</div>
  <div style={{fontFamily:SANS,fontWeight:600,fontSize:24,color:SUBI,whiteSpace:'nowrap'}}>{t}</div></div>;
const Head:React.FC<{s:number,a:number,t:React.ReactNode,sub?:string}>=({s,a,t,sub})=><>
  <div style={{position:'absolute',left:110,top:175,fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,whiteSpace:'nowrap',opacity:fin(s,a)}}>{t}</div>
  {sub&&<div style={{position:'absolute',left:112,top:255,fontFamily:SANS,fontWeight:700,fontSize:30,color:SUBI,whiteSpace:'nowrap',opacity:fin(s,a+0.2)}}>{sub}</div>}</>;
const Paper:React.FC<{children:React.ReactNode,bg?:string}>=({children,bg=PAPER})=><AbsoluteFill style={{background:bg}}>{children}</AbsoluteFill>;

// 冒頭：実験パネル（試作と同じ）
const PEmer:React.FC<{s:number}>=({s})=>{const a=ST[2]+5.3-2.0;const bars:[string,number,string][]=[['Gemini',55,'約55%'],['OpenAI',50,'約50%'],['Claude',41,'40%超'],['DeepSeek',20,'約20%']];
  return <Paper>
    <Head s={s} a={a+2.0} t={<>AIどうしの会話、人間が<span style={{color:RED}}>確かに読めなかった</span>割合</>} sub="2026年9月　米AI企業 Emergence の実験（8つの仮想の町、最初の数日）"/>
    <div style={{position:'absolute',left:110,top:340,width:700,opacity:fin(s,a+2.6)}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:SUBI,marginBottom:14}}>AIどうしが実際に使った言葉の例</div>
      {['“mouthless action-change”','“True Kintsugi”','“ledger remembers who”'].map((w,i)=><div key={i} style={{fontFamily:'Georgia,serif',fontSize:44,color:INK,background:'#fff',borderLeft:`8px solid ${RED}`,padding:'14px 22px',marginBottom:18,borderRadius:6,opacity:fin(s,a+2.6+i*0.5),whiteSpace:'nowrap'}}>{w}</div>)}
    </div>
    <div style={{position:'absolute',left:900,top:350,width:900}}>
      {bars.map(([n,v,l],i)=>{const k=ramp(s,a+5.0+i*0.4,a+6.4+i*0.4);return <div key={i} style={{display:'flex',alignItems:'center',marginBottom:34}}>
        <div style={{width:200,fontFamily:SANS,fontWeight:800,fontSize:36,color:INK,opacity:fin(s,a+4.6+i*0.4)}}>{n}</div>
        <div style={{height:56,width:560*v/60*k,background:i===0?RED:'#7f8fa6',borderRadius:6}}/>
        <div style={{marginLeft:16,fontFamily:SANS,fontWeight:900,fontSize:42,color:i===0?RED:INK,opacity:k,whiteSpace:'nowrap'}}>{l}</div></div>;})}
    </div>
    <Src op={fin(s,a+2.2)} t="出典：Emergence社の発表（Euronews 2026年9月16日）。会社の実験で、第三者の査読はなし"/>
  </Paper>;};
// 冒頭：4つの朝の札とタイトル
const Cards:React.FC<{s:number}>=({s})=>{const a=ST[5];const t=[a+2.6,a+3.5,a+4.5,a+5.6];const lab=['1年後','10年後','100年後','1万年後'];const last=fin(s,a+7.6,0.4);
  return <div style={{position:'absolute',left:0,right:0,top:'15%',display:'flex',justifyContent:'center',gap:22}}>
    {lab.map((x,i)=>{const Lst=i===3;return <div key={i} style={{width:250,height:160,borderRadius:14,background:Lst?'rgba(27,34,48,0.94)':'rgba(247,245,240,0.95)',border:Lst?`6px solid ${RED}`:'none',opacity:fin(s,t[i],0.3),
      transform:`translateY(${(1-fin(s,t[i],0.3))*30}px)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
      <div style={{fontSize:24,fontWeight:700,color:Lst?'#c9d0db':SUBI}}>{['朝 1','朝 2','朝 3','朝 4'][i]}</div>
      <div style={{fontSize:50,fontWeight:900,color:Lst?'#fff':INK,whiteSpace:'nowrap'}}>{x}</div>
      {Lst&&<div style={{fontSize:26,fontWeight:900,color:RED,opacity:last,whiteSpace:'nowrap'}}>残るのは 1行</div>}</div>;})}</div>;};
const PTitle:React.FC<{s:number,a:number}>=({s,a})=><Paper><AbsoluteFill style={{alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
  <div style={{fontSize:40,fontWeight:700,color:SUBI,opacity:fin(s,a+0.1)}}>超知能の前夜</div>
  <div style={{fontSize:84,fontWeight:900,color:INK,marginTop:18,opacity:fin(s,a+0.3),whiteSpace:'nowrap'}}>超知能が作った<span style={{color:RED}}>新しい言葉</span>を、</div>
  <div style={{fontSize:84,fontWeight:900,color:INK,opacity:fin(s,a+0.5),whiteSpace:'nowrap'}}>人間は読めなくなる</div></AbsoluteFill></Paper>;
// 章の札
const PChap:React.FC<{s:number,c:{i:number,a:number,t:string}}>=({s,c})=>{const k=fin(s,c.a,0.35);const idx=['1年後の朝','10年後の朝','100年後の朝','1万年後の朝'].indexOf(c.t);
  return <AbsoluteFill style={{background:idx===1?'#2b2722':idx===2?'#3a2f2a':'#1b2230',alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
    <div style={{fontSize:96,fontWeight:900,color:'#fff',opacity:k,transform:`translateY(${(1-k)*20}px)`,whiteSpace:'nowrap'}}>{c.t}</div>
    {idx>=0&&<div style={{display:'flex',gap:18,marginTop:36,opacity:k}}>{[0,1,2,3].map(i=><div key={i} style={{width:64,height:10,borderRadius:5,background:i===idx?RED:i<idx?'#c9d0db':'rgba(255,255,255,0.2)'}}/>)}</div>}
  </AbsoluteFill>;};
// GibberLink
const Wave:React.FC<{s:number,w:number,h:number,c:string,beep:boolean}>=({s,w,h,c,beep})=><svg width={w} height={h}>{Array.from({length:60},(_,i)=>{const x=i*w/60;const a=beep?(Math.abs(Math.sin(i*1.7+s*14))*0.9+0.1)*(i%6<4?1:0.15):(0.25+0.5*Math.abs(Math.sin(i*0.35+s*3))*Math.abs(Math.sin(i*0.09)));return <rect key={i} x={x} y={h/2-a*h/2} width={w/60*0.6} height={a*h} rx={2} fill={c}/>;})}</svg>;
const PGib:React.FC<{s:number,a:number,two?:boolean}>=({s,a,two})=><Paper>
  <Head s={s} a={a} t={<>AIどうしだと分かると、<span style={{color:RED}}>音のデータ</span>に切り替える</>} sub="2025年2月　ElevenLabs の世界ハッカソン（ロンドン）で世界1位の作品「GibberLink」"/>
  <div style={{position:'absolute',left:110,top:360,display:'flex',gap:60,alignItems:'center'}}>
    <div style={{width:720,padding:28,background:'#fff',borderRadius:14,opacity:fin(s,a+1.0)}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:SUBI,marginBottom:10}}>はじめ：人の言葉で予約（ホテルの電話）</div>
      <Wave s={s} w={660} h={120} c="#7f8fa6" beep={false}/></div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:RED,opacity:fin(s,a+3.5)}}>→</div>
    <div style={{width:720,padding:28,background:'#fff',borderRadius:14,border:`5px solid ${RED}`,opacity:fin(s,a+4.0)}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:RED,marginBottom:10}}>相手もAIと分かったあと：ピロピロの音</div>
      <Wave s={s} w={660} h={120} c={RED} beep/></div>
  </div>
  {two&&<div style={{position:'absolute',left:110,top:640,display:'flex',gap:40,alignItems:'center',opacity:fin(s,a+5.5)}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:36,color:INK,whiteSpace:'nowrap'}}>開発した側の説明</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:RED,whiteSpace:'nowrap'}}>約8割 効率がいい</div>
    <div style={{fontFamily:SANS,fontWeight:600,fontSize:26,color:SUBI,whiteSpace:'nowrap'}}>（開発元の発信。第三者の測定ではない）</div></div>}
  <Src t="出典：ElevenLabs 公式ブログ（2025年2月）、TechCrunch（2025年3月5日）。作った人：Anton Pidkuiko、Boris Starkov"/>
</Paper>;
// クイズ
const PQuiz:React.FC<{s:number}>=({s})=>{const a=ST[16],ans=ST[17];const show=s>=ans;const C=['A','B','C'];const W=['True Kintsugi','mouthless action-change','midnight bread line'];
  const cd=Math.ceil(c01((ans-0.3-s))*3);
  return <Paper bg="#eef3ec">
    <div style={{position:'absolute',left:110,top:150,fontFamily:SANS,fontWeight:900,fontSize:60,color:INK,whiteSpace:'nowrap',opacity:fin(s,a)}}>問1　AIどうしが<span style={{color:RED}}>実際には使っていない</span>言葉は？</div>
    <div style={{position:'absolute',left:110,right:110,top:330,display:'flex',gap:40}}>
      {C.map((c,i)=>{const isC=i===2;return <div key={i} style={{flex:1,height:300,borderRadius:18,background:'#fff',border:show?`8px solid ${isC?RED:GREEN}`:'8px solid #d9d4c8',opacity:fin(s,a+3.2+i*1.6),display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
        <div style={{fontSize:56,fontWeight:900,color:show?(isC?RED:GREEN):INK}}>{c}</div>
        <div style={{fontFamily:'Georgia,serif',fontSize:40,color:INK,marginTop:14,whiteSpace:'nowrap'}}>“{W[i]}”</div>
        {show&&<div style={{fontSize:28,fontWeight:800,marginTop:18,color:isC?RED:GREEN,whiteSpace:'nowrap',opacity:fin(s,ans+(isC?0.6:3.0))}}>{isC?'この動画で作った言葉':'実験で実際に使われた'}</div>}</div>;})}
    </div>
    {!show&&s>ST[16]+DU[16]&&<div style={{position:'absolute',left:0,right:0,top:700,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:90,color:RED}}>{cd}</div>}
    {show&&<Src op={fin(s,ans+3.0)} t="出典：Emergence社の発表（Euronews 2026年9月16日）"/>}
  </Paper>;};
// OpenAI・Apollo の妙な単語
const PWords:React.FC<{s:number}>=({s})=>{const a=ST[22];const W:[string,string][]=[['watchers','見張る人たち'],['illusions','まぼろし'],['marinade','つけじる']];const more=['vantage','overshadow','disclaim','parted'];
  return <Paper>
    <Head s={s} a={a} t={<>AIの考えのメモに増えた、<span style={{color:RED}}>妙な単語</span></>} sub="2025年9月　OpenAI と Apollo Research の研究（OpenAI o3 などの考えのメモ）"/>
    <div style={{position:'absolute',left:110,top:340,display:'flex',gap:36}}>
      {W.map(([e,j],i)=>{const t=ST[23]+[0.2,2.6,4.6][i];return <div key={i} style={{width:500,height:230,background:'#fff',borderRadius:16,borderTop:`10px solid ${RED}`,opacity:fin(s,t),display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
        <div style={{fontFamily:'Georgia,serif',fontSize:64,color:INK}}>{e}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:36,color:SUBI,marginTop:10}}>{j}</div></div>;})}
    </div>
    <div style={{position:'absolute',left:110,top:620,display:'flex',gap:22,alignItems:'center',opacity:fin(s,ST[23]+7.0)}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,color:SUBI,whiteSpace:'nowrap'}}>ほかにも</div>
      {more.map((m,i)=><div key={i} style={{fontFamily:'Georgia,serif',fontSize:38,color:INK,background:'#fff',padding:'8px 20px',borderRadius:8}}>{m}</div>)}
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:RED,whiteSpace:'nowrap'}}>ふつうの英語より ずっと多い</div></div>
    <div style={{position:'absolute',left:110,top:740,fontFamily:SANS,fontWeight:900,fontSize:54,color:RED,opacity:fin(s,ST[24]+0.3),whiteSpace:'nowrap'}}>研究者の見出し：「AIの方言（Distinct Dialect）」</div>
    <Src op={fin(s,a+0.4)} t="出典：Schoen ほか「Stress Testing Deliberative Alignment for Anti-Scheming Training」arXiv:2509.15541（2025年9月）4章・付録G"/>
  </Paper>;};
// ココナッツ
const Chip:React.FC<{t:string,c:string,op:number,round?:boolean}>=({t,c,op,round})=><div style={{minWidth:round?90:200,height:90,borderRadius:round?45:12,background:c,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:30,display:'flex',alignItems:'center',justifyContent:'center',padding:'0 18px',opacity:op,whiteSpace:'nowrap'}}>{t}</div>;
const PCoco:React.FC<{s:number}>=({s})=>{const a=ST[30],b=ST[31];
  return <Paper>
    <Head s={s} a={a} t={<>言葉を使わずに考えるAI「<span style={{color:RED}}>ココナッツ</span>」</>} sub="2024年12月　Meta の研究者ら（Coconut：連続した考えの鎖）"/>
    <div style={{position:'absolute',left:110,top:360,fontFamily:SANS,fontWeight:800,fontSize:32,color:SUBI,opacity:fin(s,b)}}>これまで：考えるたびに、言葉（文字）に直す</div>
    <div style={{position:'absolute',left:110,top:410,display:'flex',gap:16,alignItems:'center'}}>{['考え','「まず…」','考え','「次に…」','考え','答え'].map((t,i)=><Chip key={i} t={t} c={i%2?'#7f8fa6':INK} op={fin(s,b+0.3+i*0.25)}/>)}</div>
    <div style={{position:'absolute',left:110,top:560,fontFamily:SANS,fontWeight:800,fontSize:32,color:RED,opacity:fin(s,b+3.0)}}>ココナッツ：言葉に直さず、数字のかたまりのまま次へ回す</div>
    <div style={{position:'absolute',left:110,top:610,display:'flex',gap:16,alignItems:'center'}}>{['考え','●','●','●','●','答え'].map((t,i)=><Chip key={i} t={t} c={i===0||i===5?INK:RED} round={i>0&&i<5} op={fin(s,b+3.3+i*0.25)}/>)}
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:INK,marginLeft:20,opacity:fin(s,b+5.5),whiteSpace:'nowrap'}}>→ いくつもの道を同時に考えられる</div></div>
    <Src op={fin(s,a+0.4)} t="出典：Hao ほか「Training Large Language Models to Reason in a Continuous Latent Space」arXiv:2412.06769（2024年12月）"/>
  </Paper>;};
// 14のAIのうち13
const PJose:React.FC<{s:number,a:number}>=({s,a})=><Paper>
  <Head s={s} a={a} t={<>考えのメモが、途中から<span style={{color:RED}}>読めなくなった</span>AI</>} sub="2025年10月　14の「考えるAI」を調べた研究（Arun Jose）"/>
  <div style={{position:'absolute',left:110,top:350,display:'grid',gridTemplateColumns:'repeat(7,110px)',gap:18}}>
    {Array.from({length:14},(_,i)=>{const bad=i!==13;return <div key={i} style={{height:110,borderRadius:14,background:bad?RED:'#7f8fa6',opacity:fin(s,a+1.0+i*0.15),display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:22,color:'#fff',whiteSpace:'nowrap'}}>{bad?'読めない':'読める'}</div>;})}
  </div>
  <div style={{position:'absolute',left:1080,top:360,fontFamily:SANS,opacity:fin(s,a+3.5)}}>
    <div style={{fontWeight:900,fontSize:84,color:RED,whiteSpace:'nowrap'}}>14のうち 13</div>
    <div style={{fontWeight:700,fontSize:30,color:SUBI,marginTop:6,whiteSpace:'nowrap'}}>答えは読めるのに、考えの途中が読めない</div></div>
  <div style={{position:'absolute',left:1080,top:560,fontFamily:SANS,opacity:fin(s,a+7.0)}}>
    <div style={{fontWeight:800,fontSize:32,color:INK,whiteSpace:'nowrap'}}>読める部分だけで答えさせると</div>
    <div style={{fontWeight:900,fontSize:96,color:RED,whiteSpace:'nowrap'}}>正答 −53%</div></div>
  <Src op={fin(s,a+0.4)} t="出典：Arun Jose「Reasoning Models Sometimes Output Illegible Chains of Thought」arXiv:2510.27338（2025年10月）"/>
</Paper>;
// 1万年前
const PTime:React.FC<{s:number}>=({s})=>{const a=ST[38];const k=ramp(s,a+1.5,a+4.5);
  return <Paper>
    <Head s={s} a={a} t={<>1万年の長さ</>}/>
    <div style={{position:'absolute',left:160,right:160,top:520,height:16,background:'#d9d4c8',borderRadius:8}}/>
    <div style={{position:'absolute',right:160,top:520,height:16,width:`${k*(1920-320)}px`,background:RED,borderRadius:8}}/>
    {[[0.08,'1万年前','縄文時代（文字はまだない）'],[0.62,'約3800年前','線文字A'],[0.995,'今','']].map(([x,t,sub],i)=>{const X=160+(x as number)*(1920-320);return <div key={i} style={{position:'absolute',left:X-160,width:320,top:440,textAlign:'center',fontFamily:SANS,opacity:fin(s,a+0.5+i*1.5)}}>
      <div style={{fontWeight:900,fontSize:40,color:INK,whiteSpace:'nowrap'}}>{t}</div><div style={{width:4,height:56,background:INK,margin:'8px auto'}}/><div style={{fontWeight:700,fontSize:28,color:SUBI,whiteSpace:'nowrap',marginTop:40}}>{sub}</div></div>;})}
  </Paper>;};
// 線文字A
const glyphs=['𐘀','𐘁','𐘂','𐘃','𐘄','𐘅','𐘆','𐘇'];
const PLinA:React.FC<{s:number}>=({s})=>{const a=ST[39],b=ST[40];
  return <Paper>
    <Head s={s} a={a} t={<>見つかっても、<span style={{color:RED}}>読めない</span>文字</>} sub="線文字A　地中海のクレタ島　約3800〜3450年前に使われた"/>
    <div style={{position:'absolute',left:110,top:340,width:760,height:520,borderRadius:24,background:'#c9b393',boxShadow:'inset 0 0 40px rgba(0,0,0,0.25)',opacity:fin(s,a+0.8),padding:40,boxSizing:'border-box'}}>
      {Array.from({length:6},(_,r)=><div key={r} style={{display:'flex',gap:18,marginBottom:22}}>{Array.from({length:9},(_,c)=>{const n=(r*9+c*5)%7;return <svg key={c} width={56} height={56} style={{opacity:0.8}}><g stroke="#5a4630" strokeWidth={5} fill="none" strokeLinecap="round">
        {n===0&&<><line x1={8} y1={48} x2={28} y2={8}/><line x1={28} y1={8} x2={48} y2={48}/><line x1={16} y1={32} x2={40} y2={32}/></>}
        {n===1&&<><circle cx={28} cy={28} r={16}/><line x1={28} y1={4} x2={28} y2={52}/></>}
        {n===2&&<><line x1={10} y1={10} x2={46} y2={10}/><line x1={28} y1={10} x2={28} y2={50}/><line x1={14} y1={50} x2={42} y2={50}/></>}
        {n===3&&<><path d="M10 46 Q28 0 46 46"/><line x1={28} y1={24} x2={28} y2={52}/></>}
        {n===4&&<><rect x={12} y={12} width={32} height={32}/><line x1={12} y1={28} x2={44} y2={28}/></>}
        {n===5&&<><line x1={10} y1={50} x2={46} y2={6}/><line x1={10} y1={6} x2={30} y2={28}/></>}
        {n===6&&<><circle cx={18} cy={18} r={6}/><circle cx={38} cy={38} r={6}/><line x1={10} y1={50} x2={50} y2={50}/></>}
      </g></svg>;})}</div>)}
    </div>
    <div style={{position:'absolute',left:960,top:380,fontFamily:SANS,opacity:fin(s,a+3.5)}}>
      <div style={{fontWeight:800,fontSize:34,color:INK}}>見つかった書き物</div><div style={{fontWeight:900,fontSize:96,color:INK,whiteSpace:'nowrap'}}>約1400</div></div>
    <div style={{position:'absolute',left:960,top:600,fontFamily:SANS,opacity:fin(s,a+7.5)}}>
      <div style={{fontWeight:900,fontSize:84,color:RED,whiteSpace:'nowrap'}}>今も 読めない</div>
      <div style={{fontWeight:700,fontSize:30,color:SUBI,marginTop:8,whiteSpace:'nowrap',opacity:fin(s,b)}}>書いた人がいなくなると、文字は「鍵をなくした箱」</div></div>
    <div style={{position:'absolute',left:110,top:870,fontFamily:SANS,fontSize:22,color:SUBI}}>※左の文字は形を似せた絵（本物の書き写しではありません）</div>
    <Src op={fin(s,a+0.4)} t="出典：線文字Aの研究のまとめ（Wikipedia「Linear A」ほか）。約1400の書き物、解読はされていない"/>
  </Paper>;};
// 共同論文
const PCot:React.FC<{s:number}>=({s})=>{const a=ST[46];
  return <Paper bg="#ffffff">
    <div style={{position:'absolute',left:110,top:150,fontFamily:SANS,fontWeight:900,fontSize:64,color:INK,opacity:fin(s,ST[45])}}>ここからは、実際にあった話</div>
    <div style={{position:'absolute',left:110,top:280,width:820,padding:40,background:PAPER,borderRadius:12,boxShadow:'0 10px 30px rgba(0,0,0,0.12)',opacity:fin(s,a)}}>
      <div style={{fontFamily:'Georgia,serif',fontSize:38,lineHeight:1.3,color:INK}}>Chain of Thought Monitorability: A New and Fragile Opportunity for AI Safety</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:SUBI,marginTop:18}}>2025年7月15日　arXiv:2507.11473</div>
      {Array.from({length:7},(_,i)=><div key={i} style={{height:12,width:`${60+((i*37)%35)}%`,background:'#d9d4c8',borderRadius:6,marginTop:18}}/>)}</div>
    <div style={{position:'absolute',left:1010,top:290,fontFamily:SANS,opacity:fin(s,a+2.0)}}>
      <div style={{fontWeight:900,fontSize:96,color:RED,whiteSpace:'nowrap'}}>40人以上</div>
      <div style={{fontWeight:800,fontSize:34,color:INK,marginTop:10,lineHeight:1.6}}>OpenAI<br/>Google DeepMind<br/>Anthropic<br/>Meta　など</div></div>
    <div style={{position:'absolute',left:110,top:760,right:110,fontFamily:SANS,fontWeight:900,fontSize:46,color:INK,opacity:fin(s,ST[47]+4.0)}}>考えが読めるのは今だけかもしれない　→　<span style={{color:RED}}>「もろい機会」</span></div>
    <div style={{position:'absolute',left:110,top:840,right:110,fontFamily:SANS,fontWeight:800,fontSize:34,color:SUBI,opacity:fin(s,ST[48])}}>呼びかけ：考えの読みやすさを測り、新しいAIを出すかどうかの判断に入れる</div>
    <Src t="出典：Korbak ほか arXiv:2507.11473（2025年7月15日）、VentureBeat の報道"/>
  </Paper>;};
// ロゼッタストーン（実写）
const PRosetta:React.FC<{s:number}>=({s})=>{const a=ST[50];const z=1+0.06*ramp(s,a,a+14);
  return <Paper>
    <div style={{position:'absolute',left:110,top:150,width:640,height:780,overflow:'hidden',borderRadius:12,opacity:fin(s,a)}}><Img src={staticFile('ep17F/rosetta.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${z})`}}/></div>
    <div style={{position:'absolute',left:110,top:940,fontFamily:SANS,fontSize:22,color:SUBI}}>写真：Hans Hillewaert（CC BY-SA 4.0）／大英博物館のロゼッタストーン</div>
    <div style={{position:'absolute',left:860,top:200,fontFamily:SANS,opacity:fin(s,a+1.5)}}>
      <div style={{fontWeight:900,fontSize:120,color:INK}}>1822年</div>
      <div style={{fontWeight:800,fontSize:40,color:INK,marginTop:10,whiteSpace:'nowrap'}}>シャンポリオンが古代エジプトの文字を読み解く</div></div>
    <div style={{position:'absolute',left:860,top:560,fontFamily:SANS,opacity:fin(s,ST[51])}}>
      <div style={{fontWeight:800,fontSize:40,color:SUBI,whiteSpace:'nowrap'}}>そのとき、書いた人たちは もういない</div>
      <div style={{fontWeight:900,fontSize:60,color:RED,marginTop:24,whiteSpace:'nowrap'}}>AIの言葉は、書いている側が</div>
      <div style={{fontWeight:900,fontSize:60,color:RED,whiteSpace:'nowrap'}}>今も話し続けている</div></div>
    <Src op={fin(s,a+1.5)} left={860} t="出典：大英博物館の解説ほか"/>
  </Paper>;};
const PSub:React.FC<{s:number}>=({s})=>{const a=ST[55];return <Paper><AbsoluteFill style={{alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
  <div style={{padding:'28px 70px',background:RED,color:'#fff',borderRadius:16,fontSize:72,fontWeight:900,opacity:fin(s,a),transform:`scale(${0.9+0.1*fin(s,a)})`}}>チャンネル登録</div>
  <div style={{fontSize:40,fontWeight:800,color:INK,marginTop:40,opacity:fin(s,a+2.0)}}>この動画の字幕は、まだ全部、人間の言葉です</div></AbsoluteFill></Paper>;};
// 結びの画面の最後の行（人間が書く欄）
const LastRow:React.FC<{s:number}>=({s})=>{const a=ST[54]+1.5;if(s<a)return null;const k=fin(s,a,0.6);
  return <div style={{position:'absolute',left:'14%',right:'14%',top:'60%',padding:'18px 30px',background:'rgba(255,255,255,0.96)',borderLeft:`12px solid ${RED}`,borderRadius:8,fontFamily:SANS,fontWeight:900,fontSize:50,color:INK,opacity:k,textAlign:'center',whiteSpace:'nowrap'}}>
    最後の1行：<span style={{color:RED}}>人間が書く欄</span></div>;};
// 1万年後の石板の1行（作り話の文）
const StoneLine:React.FC<{s:number}>=({s})=>{const a=ST[43];if(s<a-0.1||s>=ST[44])return null;
  return <div style={{position:'absolute',left:'8%',right:'8%',top:'24%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:60,lineHeight:1.4,color:'#fff',WebkitTextStroke:'9px #1b2230',paintOrder:'stroke fill',opacity:fin(s,a)}}>
    「大事なことを決めるときは<br/>人間に分かる言葉で、説明すること」</div>;};
const ContractLine:React.FC<{s:number}>=({s})=>{const a=ST[20]+6.0;if(s<a||s>=ST[21])return null;
  return <div style={{position:'absolute',left:'22%',right:'22%',top:'30%',padding:'18px 30px',background:'rgba(255,255,255,0.96)',borderLeft:`12px solid ${RED}`,borderRadius:8,fontFamily:SANS,fontWeight:900,fontSize:48,color:INK,opacity:fin(s,a),textAlign:'center',whiteSpace:'nowrap'}}>
    「この契約は、あなたに有利です」</div>;};

// ---------------------------------------------------------------- 本体
export const Ep17LangFull:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const {sh,k}=shotAt(s);const tag=tagAt(s);
  const chap=CH.filter(c=>s>=c.a).slice(-1)[0];
  const is3D=/^S\d$/.test(sh.id);
  return <AbsoluteFill style={{background:'#eef1f3'}}>
    {is3D&&<Stage3D id={sh.id} s={s-(sh.base??sh.a)} cam={sh.cam!(k)} opt={sh.opt?sh.opt(s):undefined}/>}
    {sh.id==='C'&&chap&&<PChap s={s} c={chap}/>}
    {sh.id==='P:emer'&&<PEmer s={s}/>}
    {sh.id==='P:title'&&<PTitle s={s} a={ST[6]}/>}
    {sh.id==='P:gib'&&<PGib s={s} a={ST[12]}/>}
    {sh.id==='P:gib2'&&<PGib s={s} a={ST[13]-5.5} two/>}
    {sh.id==='P:quiz'&&<PQuiz s={s}/>}
    {sh.id==='P:words'&&<PWords s={s}/>}
    {sh.id==='P:coco'&&<PCoco s={s}/>}
    {sh.id==='P:jose'&&<PJose s={s} a={sh.a}/>}
    {sh.id==='P:time'&&<PTime s={s}/>}
    {sh.id==='P:lina'&&<PLinA s={s}/>}
    {sh.id==='P:cot'&&<PCot s={s}/>}
    {sh.id==='P:rosetta'&&<PRosetta s={s}/>}
    {sh.id==='P:sub'&&<PSub s={s}/>}
    {sh.id==='P:end'&&<PTitle s={s} a={ST[56]}/>}
    <TextRoot>
      <Big s={s}/>
      {s>=ST[5]&&s<ST[6]&&<Cards s={s}/>}
      <ContractLine s={s}/>
      <StoneLine s={s}/>
      {s>=ST[54]&&s<ST[55]&&<LastRow s={s}/>}
      {tag&&is3D&&<Tag text={tag}/>}
      {sh.id!=='C'&&<Meter s={s}/>}
      {sh.id!=='C'&&<Sub s={s}/>}
    </TextRoot>
    {Array.from({length:Math.ceil(E17F_DUR/BGM_F)},(_,i)=><Sequence key={'b'+i} from={i*BGM_F}><Audio src={staticFile('ep17F/bgm.mp3')} volume={(fr:number)=>bgmVol(fr+i*BGM_F)}/></Sequence>)}
    {ST.map((st,i)=><Sequence key={i} from={Math.round(st*FPS)}><Audio src={staticFile(`ep17F/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};

// ---------------------------------------------------------------- サムネ（従来版：右に3Dの議事録の画面と社員、左に大文字）
export const Ep17Thumb:React.FC<{part?:string}>=({part})=><AbsoluteFill style={{background:part==='ui'?'transparent':'#1b2230'}}>
  {part!=='ui'&&<Stage3D id="S7" s={6.5} cam={{pos:[-0.5,1.1,1.28],look:[-0.53,0.86,0],fov:50}} opt={{beep:1}}/>}
  {part!=='3d'&&<><AbsoluteFill style={{background:'linear-gradient(90deg, rgba(27,34,48,0.95) 0%, rgba(27,34,48,0.85) 36%, rgba(27,34,48,0.0) 56%)'}}/>
  <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
    <g fontFamily={SANS} fontWeight={900}>
      <text x={80} y={300} fontSize={140} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke">AIの言葉</text>
      <text x={70} y={520} fontSize={200} fill="#ff2a2a" stroke="#000" strokeWidth={12} paintOrder="stroke">読めない</text>
      <text x={80} y={700} fontSize={140} fill="#fff" stroke="#000" strokeWidth={10} paintOrder="stroke">未来が来る</text>
    </g></svg>
  <div style={{position:'absolute',left:0,right:0,bottom:60,height:150,background:'#f7d21e',display:'flex',alignItems:'center',paddingLeft:80,fontFamily:SANS,fontWeight:900,fontSize:96,color:'#1b2230',whiteSpace:'nowrap'}}>人間に残るのは、たった1行</div></>}
</AbsoluteFill>;
export const Ep17ShortUi:React.FC<{end?:boolean}>=({end})=><AbsoluteFill style={{background:'transparent'}}>
  <svg width={1080} height={1920} style={{position:'absolute',left:0,top:0}}><g fontFamily={SANS} fontWeight={900} textAnchor="middle">
    <text x={540} y={330} fontSize={104} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">AIどうしの会話が</text>
    <text x={540} y={480} fontSize={128} fill="#ff2a2a" stroke="#000" strokeWidth={14} paintOrder="stroke">読めなくなる</text>
    {end&&<><rect x={60} y={1420} width={960} height={250} rx={28} fill="#f7d21e"/>
    <text x={540} y={1525} fontSize={70} fill="#1b2230">最後に人間に残る1行は？</text>
    <text x={540} y={1625} fontSize={62} fill="#1b2230">続きは本編で</text></>}
  </g></svg></AbsoluteFill>;
export const E17F_ST=ST;
const Root:React.FC=()=><><Composition id="Ep17LangFull" component={Ep17LangFull} durationInFrames={E17F_DUR} fps={FPS} width={1920} height={1080}/><Composition id="Ep17ShortUi" component={Ep17ShortUi} durationInFrames={1} fps={FPS} width={1080} height={1920}/><Composition id="Ep17Thumb" component={Ep17Thumb} durationInFrames={1} fps={FPS} width={1920} height={1080}/></>;
registerRoot(Root);
