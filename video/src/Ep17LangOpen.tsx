// ep17B「超知能が作った新しい言葉を、人間は読めなくなる」冒頭の試作（約69秒）
// 舞台(v2)：S1オフィスの顔→画面 → 画面・食卓・港・クレーン → S6仮想の町の実験 → 事実パネル → S7 2つのAIの電話 → S2パン屋・S3食卓・タブレット → 4つの朝（丘・オフィス・港・商店街・丘の石板）→ タイトル
// 定点：左上「あなたが読める行 ○/10」。BGMは134.4秒ごとの Sequence（頭30秒0.16、32秒以降0.09、終端だけフェード）
import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame,Composition,registerRoot} from 'remotion';
import {Stage3D,Cam} from './Ep17Stage';
import {TextRoot} from './TextFit';
import {LANG} from './LangKit';

const FPS=30;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const DU=[7.713,9.722,14.227,10.732,9.304,11.011,3.754];
const GAP=0.3;const ST:number[]=[];DU.forEach((d,i)=>ST.push(i===0?0.5:ST[i-1]+DU[i-1]+GAP));
const END=ST[6]+DU[6]+0.9;
export const E17L_DUR=Math.ceil(END*FPS);
const BGM_F=Math.round(134.4*FPS);
const bgmVol=(f:number)=>{const t=f/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));};
const LINES=["10年後、あなたの会社の議事録は、全部AIが書いています。そして、1行も読めません。",
"議事録も、契約書も、港のクレーンの会話も。AIどうしが、人間より速い、自分たちの言葉で話し始めます。",
"これは、もう起きています。2026年9月、アメリカのAI企業エマージェンスの実験では、AIどうしのやりとりの、最大で約半分が、人間には確かに読めない言葉になりました。",
"2025年には、電話で話す2つのAIが、相手もAIだと気づいたとたん、人の言葉をやめて、ピロピロという音で話し始めました。",
"来年には、あなたの予約も、買い物も、AIどうしの会話で決まります。その会話を、あなたは読めるでしょうか。",
"今日は、4つの朝を見ます。1年後、10年後、100年後、1万年後。最後の朝、人間に残るのは、たった1行です。",
"超知能の前夜。では、見ていきましょう。"];
const c01=(x:number)=>Math.max(0,Math.min(1,x));
const ramp=(s:number,a:number,b:number)=>{const k=c01((s-a)/(b-a));return k*k*(3-2*k);};
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const fin=(s:number,a:number,d=0.4)=>c01((s-a)/d);
// 字幕：「、」「。」で区切り、24字以内のかたまりにして声の長さに比例して出す
const SUBS=(()=>{const out:{s:number,e:number,t:string}[]=[];LINES.forEach((L,i)=>{const parts=L.split(/(?<=[、。])/);const ch:string[]=[];let cur='';
  parts.forEach(p=>{if((cur+p).length>24&&cur){ch.push(cur);cur=p;}else cur+=p;});if(cur)ch.push(cur);
  const tot=ch.reduce((a,b)=>a+b.length,0);let t=ST[i];ch.forEach(c=>{const d=DU[i]*c.length/tot;out.push({s:t,e:t+d,t:c.replace(/、$/,'')});t+=d;});});return out;})();

// ---------------------------------------------------------------- 場面の割り当て（秒→場面とカメラ）
type Shot={a:number,id:string,cam:(k:number)=>Cam,light?:boolean,base?:number};
const S=ST;
const SHOTS:Shot[]=[
  // 1行目：画面の側から6人の顔 → 振り向いて議事録の画面へ寄る
  {a:0,id:'S1',cam:k=>({pos:mix([-3.6,2.05,1.6],[-3.3,1.95,1.2],k),look:mix([1.0,0.7,-1.5],[0.8,0.75,-1.3],k),fov:50})},
  {a:S[0]+3.4,id:'S1',cam:k=>({pos:mix([1.6,1.6,3.6],[-1.4,1.45,2.4],k),look:mix([-2.0,1.2,0.4],[-4.5,1.5,1.95],k),fov:48})},
  // 2行目：画面の記号のアップ → 食卓の契約書 → 港の引き → クレーンの上の言葉の帯へ寄る
  {a:S[1],id:'S1',cam:k=>({pos:mix([-2.6,1.55,2.4],[-3.0,1.6,2.1],k),look:[-4.5,1.6,2.0],fov:40})},
  {a:S[1]+3.0,id:'S3',cam:k=>({pos:mix([0.35,2.4,0.35],[0.2,2.0,0.25],k),look:[0.05,0.72,-0.05],fov:44})},
  {a:S[1]+6.2,id:'S4',cam:k=>({pos:mix([-9.0,5.6,11.0],[-7.4,4.8,9.4],k),look:mix([3.0,0.2,-1.0],[3.2,1.0,0.2],k),fov:48})},
  {a:S[1]+8.0,id:'S4',cam:k=>({pos:mix([0.6,3.4,4.6],[1.2,3.1,3.4],k),look:mix([3.6,2.3,0.4],[3.8,2.4,0.9],k),fov:46})},
  // 3行目：実験の8つの仮想の町（3D）→ 白い事実パネル
  {a:S[2],id:'S6',cam:k=>({pos:mix([-1.5,6.2,8.4],[1.8,4.2,6.4],k),look:mix([0,0.0,0],[0,0.4,0.6],k),fov:46})},
  {a:S[2]+5.3,id:'',cam:()=>({pos:[0,0,0],look:[0,0,0]}),light:true},
  // 4行目：2つのAIの電話（吹き出し → 気づいたとたんピロピロの音の輪）
  {a:S[3],base:S[3],id:'S7',cam:k=>({pos:mix([0.2,1.12,1.25],[0.05,1.02,0.95],k),look:[0,0.86,0],fov:40})},
  {a:S[3]+5.6,base:S[3],id:'S7',cam:k=>({pos:mix([-0.35,1.0,0.85],[-0.2,0.97,0.7],k),look:[0.05,0.85,0],fov:42})},
  // 5行目：パン屋の電話の予約 → 夜の食卓の買い物 → タブレットへ寄る
  {a:S[4],id:'S2',cam:k=>({pos:mix([0.55,0.5,1.5],[0.75,0.48,1.2],k),look:[2.1,0.58,-0.2],fov:34})},
  {a:S[4]+2.8,id:'S3',cam:k=>({pos:mix([0.05,3.4,1.5],[0.05,3.0,1.2],k),look:[0,0.6,-0.1],fov:50})},
  {a:S[4]+5.9,id:'S3',cam:k=>({pos:mix([0.7,1.4,0.45],[0.55,1.1,0.3],k),look:[0.42,0.73,0.05],fov:40})},
  // 6行目：4つの朝（丘の引き → 1年後オフィス → 10年後港 → 100年後商店街 → 1万年後の丘の石板）
  {a:S[5],id:'S5',cam:k=>({pos:mix([2.6,1.9,6.0],[2.2,1.8,5.4],k),look:[0,1.3,-0.6],fov:50})},
  {a:S[5]+2.6,id:'S1',cam:k=>({pos:mix([3.4,1.9,5.0],[3.1,1.8,4.6],k),look:[-1.4,0.9,-0.6],fov:50})},
  {a:S[5]+3.5,id:'S4',cam:k=>({pos:mix([-6.0,3.2,7.0],[-5.4,3.0,6.4],k),look:[3.0,0.8,0.0],fov:48})},
  {a:S[5]+4.5,id:'S2',cam:k=>({pos:mix([0.0,0.55,4.2],[0.0,0.55,3.8],k),look:[0.6,0.6,-3.0],fov:50})},
  {a:S[5]+5.6,id:'S5',cam:k=>({pos:mix([1.6,1.6,4.6],[0.9,1.45,2.9],k),look:mix([0,1.6,-0.6],[-0.15,1.7,0.2],k),fov:50})},
  // 7行目：タイトル（白）
  {a:S[6],id:'',cam:()=>({pos:[0,0,0],look:[0,0,0]}),light:true},
];
const shotAt=(s:number)=>{let i=0;for(let j=0;j<SHOTS.length;j++)if(s>=SHOTS[j].a)i=j;const a=SHOTS[i].a,b=i+1<SHOTS.length?SHOTS[i+1].a:END;return {sh:SHOTS[i],k:ramp(s,a,b)};};

// ---------------------------------------------------------------- 画面の部品（2D）
const Sub:React.FC<{s:number}>=({s})=>{if(s<ST[1])return null;const x=SUBS.find(q=>s>=q.s&&s<q.e+0.12);if(!x)return null;
  return <div lang="ja" style={{position:'absolute',left:'6%',right:'6%',bottom:'5.5%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,lineHeight:1.3,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill',letterSpacing:1}}>{x.t}</div>;};
const Big:React.FC<{s:number}>=({s})=>{const op=fin(s,0.35,0.3)*c01((ST[1]-0.1-s)/0.3);const second=fin(s,ST[0]+4.6,0.3);
  return <div lang="ja" style={{position:'absolute',left:'6%',right:'6%',top:'26%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:88,lineHeight:1.3,color:'#fff',opacity:op,WebkitTextStroke:'10px #1b2230',paintOrder:'stroke fill'}}>
    <div><span style={{color:LANG.RED}}>10年後</span>、あなたの会社の議事録は</div><div>全部AIが書いている</div>
    <div style={{opacity:second,fontSize:104,color:LANG.RED}}>1行も読めない</div></div>;};
// 定点：あなたが読める行（10→0）。1行目の「1行も読めません」で0へ落ちる。予告で「1」が赤く光る
const Meter:React.FC<{s:number}>=({s})=>{const v=s<ST[0]+4.8?10:s<ST[5]?Math.max(0,Math.round(10-10*ramp(s,ST[0]+4.8,ST[0]+6.6))):(s>ST[5]+7.6?1:0);
  const light=shotAt(s).sh.light;
  return <div style={{position:'absolute',left:'3%',top:'4%',padding:'14px 22px',borderRadius:12,background:light?'rgba(27,34,48,0.9)':'rgba(27,34,48,0.82)',fontFamily:SANS,color:'#fff',opacity:fin(s,0.3,0.3)}}>
    <div style={{fontSize:24,fontWeight:700,color:'#c9d0db',whiteSpace:'nowrap'}}>あなたが読める行</div>
    <div style={{display:'flex',gap:6,marginTop:8}}>{Array.from({length:10},(_,i)=><div key={i} style={{width:18,height:30,borderRadius:4,background:i<v?(v===1?LANG.RED:'#eef1f5'):'rgba(255,255,255,0.15)'}}/>)}
      <div style={{fontSize:34,fontWeight:900,marginLeft:12,fontVariantNumeric:'tabular-nums',color:v===1?LANG.RED:'#fff',whiteSpace:'nowrap'}}>{v}/10</div></div></div>;};
type TagKind='fact'|'pred'|'scn';
const TAG_BG:{[k in TagKind]:string}={fact:'#2f7d5b',pred:'#d9a33a',scn:'rgba(247,245,240,0.95)'};
const Tag:React.FC<{kind:TagKind,text:string,op?:number}>=({kind,text,op=1})=>
  <div style={{position:'absolute',right:'3%',top:'4.5%',padding:'8px 18px',borderRadius:8,fontFamily:SANS,fontWeight:800,fontSize:30,whiteSpace:'nowrap',opacity:op,background:TAG_BG[kind],color:kind==='scn'?'#1b2230':'#fff'}}>{text}</div>;
// 3行目：白い事実パネル（実験の見出し→本物の言葉の例→読めなかった割合の棒）
const FactPanel:React.FC<{s:number}>=({s})=>{const a=ST[2]+5.3-2.0;const bars:[string,number,string][]=[['Gemini',55,'約55%'],['OpenAI',50,'約50%'],['Claude',41,'40%超'],['DeepSeek',20,'約20%']];
  return <AbsoluteFill style={{background:'#f6f3ec'}}>
    <div style={{position:'absolute',left:110,top:175,fontFamily:SANS,fontWeight:900,fontSize:56,color:'#1b2230',whiteSpace:'nowrap',opacity:fin(s,a+2.0)}}>AIどうしの会話、人間が<span style={{color:LANG.RED}}>確かに読めなかった</span>割合</div>
    <div style={{position:'absolute',left:112,top:255,fontFamily:SANS,fontWeight:700,fontSize:30,color:'#566174',whiteSpace:'nowrap',opacity:fin(s,a+2.2)}}>2026年9月　米AI企業 Emergence の実験（8つの仮想の町、最初の数日）</div>
    {/* 本物の言葉の例 */}
    <div style={{position:'absolute',left:110,top:340,width:700,opacity:fin(s,a+2.6)}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#566174',marginBottom:14}}>AIどうしが実際に使った言葉の例</div>
      {['“mouthless action-change”','“True Kintsugi”','“ledger remembers who”'].map((w,i)=><div key={i} style={{fontFamily:'Georgia,serif',fontSize:44,color:'#1b2230',background:'#fff',borderLeft:`8px solid ${LANG.RED}`,padding:'14px 22px',marginBottom:18,borderRadius:6,opacity:fin(s,a+2.6+i*0.5),whiteSpace:'nowrap'}}>{w}</div>)}
    </div>
    {/* 棒グラフ */}
    <div style={{position:'absolute',left:900,top:350,width:900}}>
      {bars.map(([n,v,l],i)=>{const k=ramp(s,a+5.0+i*0.4,a+6.4+i*0.4);return <div key={i} style={{display:'flex',alignItems:'center',marginBottom:34}}>
        <div style={{width:200,fontFamily:SANS,fontWeight:800,fontSize:36,color:'#1b2230',opacity:fin(s,a+4.6+i*0.4)}}>{n}</div>
        <div style={{height:56,width:560*v/60*k,background:i===0?LANG.RED:'#7f8fa6',borderRadius:6}}/>
        <div style={{marginLeft:16,fontFamily:SANS,fontWeight:900,fontSize:42,color:i===0?LANG.RED:'#1b2230',opacity:k,whiteSpace:'nowrap'}}>{l}</div></div>;})}
    </div>
    <div style={{position:'absolute',left:110,bottom:170,display:'flex',gap:16,alignItems:'center',opacity:fin(s,a+2.2)}}>
      <div style={{padding:'6px 14px',background:'#2f7d5b',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:26,borderRadius:6}}>実際にあったこと</div>
      <div style={{fontFamily:SANS,fontWeight:600,fontSize:24,color:'#566174',whiteSpace:'nowrap'}}>出典：Emergence社の発表（Euronews 2026年9月16日）。会社の実験で、第三者の査読はなし</div></div>
  </AbsoluteFill>;};
// 6行目：4つの朝の札
const Cards:React.FC<{s:number}>=({s})=>{const a=ST[5];const t=[a+2.6,a+3.5,a+4.5,a+5.6];const lab=['1年後','10年後','100年後','1万年後'];const last=fin(s,a+7.6,0.4);
  return <div style={{position:'absolute',left:0,right:0,top:'15%',display:'flex',justifyContent:'center',gap:22}}>
    {lab.map((x,i)=>{const L=i===3;return <div key={i} style={{width:250,height:160,borderRadius:14,background:L?'rgba(27,34,48,0.94)':'rgba(247,245,240,0.95)',border:L?`6px solid ${LANG.RED}`:'none',opacity:fin(s,t[i],0.3),
      transform:`translateY(${(1-fin(s,t[i],0.3))*30}px)`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
      <div style={{fontSize:24,fontWeight:700,color:L?'#c9d0db':'#566174'}}>{['朝 1','朝 2','朝 3','朝 4'][i]}</div>
      <div style={{fontSize:50,fontWeight:900,color:L?'#fff':'#1b2230',whiteSpace:'nowrap'}}>{x}</div>
      {L&&<div style={{fontSize:26,fontWeight:900,color:LANG.RED,opacity:last,whiteSpace:'nowrap'}}>残るのは 1行</div>}</div>;})}</div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=ST[6];
  return <AbsoluteFill style={{background:'#f6f3ec',alignItems:'center',justifyContent:'center',fontFamily:SANS}}>
    <div style={{fontSize:40,fontWeight:700,color:'#566174',opacity:fin(s,a+0.1)}}>超知能の前夜</div>
    <div style={{fontSize:84,fontWeight:900,color:'#1b2230',marginTop:18,opacity:fin(s,a+0.3),whiteSpace:'nowrap'}}>超知能が作った<span style={{color:LANG.RED}}>新しい言葉</span>を、</div>
    <div style={{fontSize:84,fontWeight:900,color:'#1b2230',opacity:fin(s,a+0.5),whiteSpace:'nowrap'}}>人間は読めなくなる</div></AbsoluteFill>;};

// ---------------------------------------------------------------- 本体
export const Ep17LangOpen:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const {sh,k}=shotAt(s);
  const tag:[TagKind,string]|null=s<ST[2]?['scn','もしも：10年後のある会社']:s<ST[2]+5.3?['fact','実際にあったこと：2026年9月 8つの仮想の町の実験']:s<ST[3]?null:s<ST[4]?['fact','実際にあったこと：2025年2月 AI音声の大会「Gibberlink」']:s<ST[5]?['pred','このチャンネルの想定：来年']:s<ST[6]?['scn','もしも：4つの朝']:null;
  return <AbsoluteFill style={{background:'#eef1f3'}}>
    {sh.id&&<Stage3D id={sh.id} s={s-(sh.base??sh.a)} cam={sh.cam(k)}/>}
    {sh.id===''&&s<ST[3]&&<FactPanel s={s}/>}
    {sh.id===''&&s>=ST[6]&&<Title s={s}/>}
    <TextRoot>
      <Big s={s}/>
      {s>=ST[5]&&s<ST[6]&&<Cards s={s}/>}
      {tag&&<Tag kind={tag[0]} text={tag[1]}/>}
      {s<ST[6]&&<Meter s={s}/>}
      <Sub s={s}/>
    </TextRoot>
    {Array.from({length:Math.ceil(E17L_DUR/BGM_F)},(_,i)=><Sequence key={'b'+i} from={i*BGM_F}><Audio src={staticFile('ep17L/bgm.mp3')} volume={(fr:number)=>bgmVol(fr+i*BGM_F)}/></Sequence>)}
    {ST.map((st,i)=><Sequence key={i} from={Math.round(st*FPS)}><Audio src={staticFile(`ep17L/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};
const Root:React.FC=()=><Composition id="Ep17LangOpen" component={Ep17LangOpen} durationInFrames={E17L_DUR} fps={FPS} width={1920} height={1080}/>;
registerRoot(Root);
