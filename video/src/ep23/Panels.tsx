// ep23：証拠を見せる全画面パネル（明るい地。3Dの上にふわっと重ねる。字幕・日付は上に残る）
// ・数字は出典にある値だけ。図は「イメージ図」と明記する。
import React from 'react';
import {FACT} from '../FactKit';

const io=(f:number,a:number,b:number)=>Math.max(0,Math.min(1,(f-a)/Math.max(1,b-a)));
// 出入りの不透明度：f0〜f1 の間表示、前後 d コマでふわっと
export const panelK=(f:number,f0:number,f1:number,d=14)=>Math.min(io(f,f0,f0+d),1-io(f,f1-d,f1));

const Frame:React.FC<{k:number,children:any,tag:string,tagColor?:string,src:string}>=({k,children,tag,tagColor=FACT.FACT,src})=>{
  if(k<=0.001)return null;
  return <div style={{position:'absolute',inset:0,opacity:k,fontFamily:FACT.SANS,
    background:'linear-gradient(160deg,#f6f9fc 0%,#e8eff7 55%,#f3ede2 100%)'}}>
    <div style={{position:'absolute',left:90,top:110,right:90,bottom:230,display:'flex',flexDirection:'column',justifyContent:'center'}}>{children}</div>
    <div style={{position:'absolute',left:110,right:110,bottom:158,display:'flex',justifyContent:'center'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,background:'rgba(255,253,246,.96)',borderRadius:6,padding:'4px 14px 4px 4px'}}>
        <span style={{background:tagColor,color:'#fff',fontWeight:900,fontSize:19,padding:'3px 10px',borderRadius:4,whiteSpace:'nowrap'}}>{tag}</span>
        <span style={{fontSize:18,color:FACT.SUB,whiteSpace:'nowrap'}}>出典：{src}</span>
      </div></div>
  </div>;};

// ① 論文の表紙（2024年12月、ネイチャー）
export const PanelPaper:React.FC<{k:number,t:number}>=({k,t})=>{
  const rise=io(t,4,26),n=Math.round(97.2*io(t,60,100)*10)/10;
  return <Frame k={k} tag="実際にあったこと" src="Price ほか, Nature（2024年12月4日オンライン）／Google DeepMind">
    <div style={{display:'flex',gap:60,alignItems:'center',justifyContent:'center',transform:`translateY(${(1-rise)*24}px)`,opacity:rise}}>
      <div style={{width:700,background:'#fffdf6',borderRadius:8,boxShadow:'0 18px 44px rgba(40,50,80,.28)',padding:'38px 46px',color:FACT.INK}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',borderBottom:'4px solid #c0392b',paddingBottom:10}}>
          <span style={{fontWeight:900,fontSize:44,letterSpacing:2,color:'#c0392b'}}>nature</span>
          <span style={{fontSize:22,color:FACT.SUB}}>2024年12月4日</span></div>
        <div style={{fontFamily:FACT.SERIF,fontWeight:700,fontSize:50,lineHeight:1.25,marginTop:26}}>Probabilistic weather forecasting with machine learning</div>
        <div style={{fontSize:26,color:FACT.SUB,marginTop:22}}>Price ほか（Google DeepMind）</div>
        <div style={{marginTop:26,height:10,width:'62%',background:'#d9dde6',borderRadius:5}}/><div style={{marginTop:12,height:10,width:'80%',background:'#d9dde6',borderRadius:5}}/><div style={{marginTop:12,height:10,width:'70%',background:'#d9dde6',borderRadius:5}}/>
      </div>
      <div style={{width:700,color:FACT.INK}}>
        <div style={{fontSize:30,fontWeight:700,color:FACT.SUB,whiteSpace:'nowrap'}}>最高水準の物理予報（ECMWF）と比べて</div>
        <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:'#1d6b4f',marginTop:8}}>{n.toFixed(1)}<span style={{fontSize:70}}>%</span></div>
        <div style={{fontSize:32,fontWeight:700,marginTop:6,whiteSpace:'nowrap'}}>1,320項目のうち、AIが上回った割合</div>
        <div style={{fontSize:22,color:FACT.SUB,marginTop:14}}>15日先まで／チップ1枚で約8分</div>
      </div>
    </div></Frame>;};

// ② 2026年12月の研究：ふつうの雨とまれな大雨（数値の無い論文なので、数字は出さず「どちらが優勢か」を2段で見せる）
export const PanelRain:React.FC<{k:number,t:number,b0:number}>=({k,t,b0})=>{
  const a=io(t,10,34),b=io(t,b0,b0+24);
  const Card:React.FC<{o:number,label:string,sub:string,win:string,sym:string,c:string,bg:string}>=({o,label,sub,win,sym,c,bg})=>
    <div style={{opacity:o,transform:`translateY(${(1-o)*20}px)`,display:'flex',alignItems:'center',gap:40,background:bg,borderRadius:18,padding:'28px 44px',marginTop:30,boxShadow:'0 10px 28px rgba(40,50,80,.16)'}}>
      <div style={{width:130,height:130,borderRadius:65,background:c,color:'#fff',fontSize:78,fontWeight:900,display:'flex',alignItems:'center',justifyContent:'center'}}>{sym}</div>
      <div style={{width:420}}><div style={{fontSize:54,fontWeight:900,color:FACT.INK,whiteSpace:'nowrap'}}>{label}</div><div style={{fontSize:26,color:FACT.SUB,marginTop:4}}>{sub}</div></div>
      <div style={{fontSize:46,fontWeight:900,color:c,lineHeight:1.3,whiteSpace:'pre-line'}}>{win}</div>
    </div>;
  return <Frame k={k} tag="実際にあったこと" src="npj Climate and Atmospheric Science（2026年12月）">
    <div style={{fontSize:52,fontWeight:900,color:FACT.INK,textAlign:'center'}}>AIの雨の予報、どこまで強い？</div>
    <div style={{fontSize:28,color:FACT.SUB,textAlign:'center',marginTop:6}}>米西部の大雨の研究　「どれくらい不確かか」を表す力</div>
    <div style={{width:1380,alignSelf:'center'}}>
      <Card o={a} label="ふつうの雨" sub="よくある空" win={'一部の指標で\nAIが優勢'} sym="○" c="#1d6b4f" bg="#eef7f1"/>
      <Card o={b} label="まれな大雨" sub="めったに起きない空" win={'不確かさの表し方は\nまだ物理に及ばない'} sym="△" c="#b8402f" bg="#fbefec"/>
    </div></Frame>;};

// ③ 信号：Googleの交差点の取り組み（2025年5月時点）
export const PanelGreen:React.FC<{k:number,t:number,c0:number,s0:number}>=({k,t,c0,s0})=>{
  const cities=Math.round(18*io(t,c0,c0+34)),stop=Math.round(30*io(t,s0,s0+36));
  return <Frame k={k} tag="実際にあったこと" src="Google ブログ（2025年5月22日）、Project Green Light">
    <div style={{display:'flex',gap:70,alignItems:'center',justifyContent:'center'}}>
      <div style={{width:620}}>
        <div style={{fontSize:34,fontWeight:700,color:FACT.SUB}}>交差点ごとに青の長さを直す仕組み</div>
        <div style={{display:'flex',alignItems:'baseline',gap:14,marginTop:8}}>
          <span style={{fontSize:30,fontWeight:700,color:FACT.INK}}>4大陸</span>
          <span style={{fontSize:140,fontWeight:900,color:'#1b4f8a',lineHeight:1.05}}>{cities}</span>
          <span style={{fontSize:46,fontWeight:900,color:FACT.INK}}>都市</span></div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(9,1fr)',gap:12,marginTop:14,width:560}}>
          {Array.from({length:18},(_,i)=><div key={i} style={{height:44,borderRadius:22,background:i<cities?'#2d7dd2':'#cfd8e6'}}/>)}</div>
      </div>
      <div style={{width:700,color:FACT.INK}}>
        <div style={{fontSize:34,fontWeight:700,color:FACT.SUB}}>交差点で止まる回数</div>
        <div style={{fontSize:120,fontWeight:900,color:'#1d6b4f',lineHeight:1.1,whiteSpace:'nowrap'}}>最大 −{stop}<span style={{fontSize:64}}>%</span></div>
        <div style={{fontSize:28,color:FACT.SUB,marginTop:10}}>交差点の排出も最大10%減（初期の見積もり）</div>
      </div>
    </div></Frame>;};
