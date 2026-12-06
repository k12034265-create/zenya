// 超知能が突然攻めてきたら：二手目〜結末の文字・札・写真カード
import React from 'react';
import {AbsoluteFill,Img,staticFile} from 'remotion';
import {st,en,at,cl,ease,fo,dur} from './vsscript';
import {Pose,scr,H0} from './VSworld';
import {DINING_TOP} from './LifeKit';
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const RED='#d9423b',INK='#1d2330',GREEN='#2f7a4f',BLUE='#2f5d8a',ORANGE='#f08a3c';
type TK='実際'|'予測'|'もしも'|'イメージ';
const Tag:React.FC<{k:TK,t?:string,style?:any}>=({k,t,style})=>{const c=k==='実際'?GREEN:k==='予測'?BLUE:k==='もしも'?ORANGE:'#6b7280';const lab=k==='実際'?'実際にあったこと':k;
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap',boxShadow:'0 6px 18px rgba(0,0,0,.2)',...style}}>
    <div style={{background:c,color:'#fff',fontWeight:900,fontSize:30,padding:'6px 18px',letterSpacing:3}}>{lab}</div>
    {t&&<div style={{background:'rgba(255,255,255,.95)',color:INK,fontWeight:700,fontSize:28,padding:'7px 18px'}}>{t}</div>}</div>;};
const Band:React.FC<{o:number,top?:number,a:any,b?:any,kb?:number,size?:number}>=({o,top=80,a,b,kb=1,size=56})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
  <div style={{fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(20,24,32,.84)',padding:'10px 44px',whiteSpace:'nowrap'}}>{a}</div>
  {b&&<div style={{opacity:kb,transform:`scale(${0.9+0.1*kb})`,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:size*0.8,color:'#fff',background:RED,display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>{b}</div>}</div>;
const Src:React.FC<{o:number,t:string}>=({o,t})=>o<=0?null:<div style={{position:'absolute',right:50,bottom:176,opacity:o,fontFamily:SANS,fontSize:24,color:'#fff',background:'rgba(20,24,32,.7)',padding:'5px 14px',whiteSpace:'nowrap'}}>出典：{t}</div>;
const FactTag:React.FC<{o:number,k?:TK,t:string}>=({o,k='実際',t})=>o<=0?null:<div style={{position:'absolute',left:60,top:200,opacity:o}}><Tag k={k} t={t}/></div>;
const Big:React.FC<{o:number,n:string,sub?:string,top?:number,color?:string}>=({o,n,sub,top=300,color='#ff7a6e'})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center',color:'#fff',textShadow:'0 2px 16px rgba(0,0,0,.9)'}}>
  <div style={{fontFamily:SANS,fontWeight:900,fontSize:130,lineHeight:1.05,color,whiteSpace:'nowrap'}}>{n}</div>{sub&&<div style={{fontFamily:SANS,fontWeight:800,fontSize:40,whiteSpace:'nowrap'}}>{sub}</div>}</div>;
// 手の見出し（二手目〜五手目）
const MoveHead:React.FC<{s:number,k:string,n:string,t:string}>=({s,k,n,t})=>{const o=fo(s,at(k,n.slice(0,1)==='二'?'二手目':n.slice(0,1)==='三'?'三手目':n.slice(0,1)==='四'?'四手目':'五手目')-0.1,en(k)+0.4,0.2,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translateX(-50%)',opacity:o,textAlign:'center',textShadow:'0 2px 18px rgba(0,0,0,.95)'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#ff7a6e',letterSpacing:'0.2em',whiteSpace:'nowrap'}}>{n}</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:92,color:'#f4f6fa',letterSpacing:'0.06em',whiteSpace:'nowrap'}}>{t}</div></div>;};
// 実在の人：写真（または名前だけ）＋名前・肩書き・日付＋本人の言葉
const Person:React.FC<{o:number,img?:string,name:string,role:string,quote:any,src:string,credit?:string,left?:number}>=({o,img,name,role,quote,src,credit,left=120})=>o<=0?null:<div style={{position:'absolute',left,top:250,opacity:o,display:'flex',gap:36,alignItems:'flex-start'}}>
  {img?<div style={{width:300,height:340,overflow:'hidden',boxShadow:'0 10px 30px rgba(0,0,0,.5)',background:'#222'}}><Img src={staticFile(img)} style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.85)'}}/></div>:
    <div style={{width:300,height:340,background:'rgba(255,255,255,.08)',border:'2px solid rgba(255,255,255,.3)',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',textAlign:'center'}}>{name}</div>}
  <div style={{maxWidth:1280}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',whiteSpace:'nowrap'}}>{name}</div>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#cfd5de',marginTop:6,whiteSpace:'nowrap'}}>{role}</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:'#fff',marginTop:30,lineHeight:1.55,background:'rgba(20,24,32,.6)',padding:'18px 28px',borderLeft:`6px solid ${ORANGE}`}}>{quote}</div>
    <div style={{fontFamily:SANS,fontSize:24,color:'#cfd5de',marginTop:14,whiteSpace:'nowrap'}}>{src}{credit?'　'+credit:''}</div></div></div>;
// スマホの画面（2D）：地図の青い点／メッセージ／残高
const PhoneUI:React.FC<{o:number,children:any,x?:number}>=({o,children,x=960})=>o<=0?null:<div style={{position:'absolute',left:x-210,top:150,width:420,height:760,opacity:o,borderRadius:52,background:'#0b0d12',padding:16,boxShadow:'0 20px 60px rgba(0,0,0,.6)',border:'3px solid #2a2f38'}}>
  <div style={{width:'100%',height:'100%',borderRadius:38,overflow:'hidden',background:'#f2f4f7',position:'relative'}}>{children}</div></div>;
const Msg:React.FC<{k:number,from:string,t:string,red?:boolean}>=({k,from,t,red})=>k<=0?null:<div style={{opacity:k,transform:`translateY(${(1-k)*20}px)`,margin:'14px 16px',background:'#fff',borderRadius:18,padding:'12px 16px',boxShadow:'0 4px 12px rgba(0,0,0,.08)'}}>
  <div style={{fontFamily:SANS,fontSize:20,fontWeight:800,color:'#6b7280'}}>{from}</div><div style={{fontFamily:SANS,fontSize:26,fontWeight:800,color:red?RED:INK,lineHeight:1.45,marginTop:4}}>{t}</div></div>;

export const Overlays2:React.FC<{s:number,p:Pose,pl:string}>=({s,p,pl})=>{const E=(k:string)=>en(k);
  return <>
  {/* ===== 二手目 ===== */}
  <Band o={fo(s,st('b1')-0.1,E('b1')+0.3,0.2,0.2)} a={<>あなたなら、<span style={{color:'#ffb27a'}}>次に何を奪う？</span></>}/>
  <MoveHead s={s} k={'b2'} n={'二手目'} t={'目と耳をふさぐ'}/>
  <PhoneUI o={fo(s,st('b4')-0.1,E('b4')+0.3,0.2,0.2)}>
    <div style={{position:'absolute',inset:0,background:'#cfe3f2'}}/>
    <div style={{position:'absolute',left:-40,top:80,width:330,height:520,background:'#e9e4d6',borderRadius:'40% 60% 50% 45%'}}/>
    <div style={{position:'absolute',left:60,top:250,width:160,height:24,background:'#fff',transform:'rotate(-20deg)'}}/>
    <div style={{position:'absolute',left:120,top:320,fontFamily:SANS,fontWeight:900,fontSize:22,color:INK}}>駅</div>
    {(()=>{const k=ease((s-st('b4'))/2.2);return <div style={{position:'absolute',left:150+160*k,top:330+90*k,width:30,height:30,borderRadius:15,background:'#2f80ed',border:'5px solid #fff',boxShadow:'0 0 0 10px rgba(47,128,237,.2)'}}/>;})()}
    <div style={{position:'absolute',left:240,top:470,fontFamily:SANS,fontWeight:800,fontSize:20,color:'#2f5d8a'}}>海</div>
  </PhoneUI>
  <FactTag o={fo(s,st('b5')-0.1,E('b6')+0.2,0.2,0.2)} t={'GPS：アメリカ軍の衛星が始まり'}/>
  <Band o={fo(s,at('b6','狂わせる')-0.3,E('b6')+0.2,0.2,0.2)} a={<>衛星の電波を、<span style={{color:'#ff9a90'}}>少しだけ狂わせる</span></>}/>
  <Band o={fo(s,st('b7')-0.1,E('b7')+0.2,0.2,0.2)} a={<>メール 送信中… <span style={{color:'#ffb27a'}}>3分</span></>} b={'どれも「よくある不具合」'} kb={ease((s-at('b7','どれも'))/0.3)}/>
  <Band o={fo(s,st('b9')-0.1,E('b9')+0.2,0.2,0.2)} a={<>映っているのは、<span style={{color:'#9ff0c0'}}>何も起きていない</span>画面</>}/>
  <Band o={fo(s,st('b10')-0.1,E('b10')+0.3,0.2,0.2)} a={<>目隠しではなく、<span style={{color:'#ffb27a'}}>いつも通りの景色</span>を見せ続ける</>}/>
  <FactTag o={fo(s,st('b11')-0.1,E('b14')+0.2,0.2,0.2)} t={'AIを使ったスパイ攻撃（2025年11月 発表）'}/>
  <Big o={fo(s,at('b12','約30'),st('b13')-0.1,0.2,0.2)} n={'約30'} sub={'世界の組織が標的'}/>
  <Big o={fo(s,st('b13')-0.05,E('b14')+0.2,0.2,0.2)} n={'80〜90%'} sub={'作業をAIが自分で進めた（人間の判断は1回の作戦で4〜6か所）'}/>
  <Src o={fo(s,st('b11')-0.1,E('b14')+0.2,0.2,0.2)} t={'Anthropic（2025年11月13日）'}/>
  <Band o={fo(s,at('b15','電気')-0.1,st('b16')-0.1,0.2,0.2)} a={<>ランプが消えた：<span style={{color:'#ffb27a'}}>電気</span></>}/>
  <Band o={fo(s,st('b16')-0.1,E('b17')+0.2,0.2,0.2)} a={<>停電ではない。<span style={{color:'#ff9a90'}}>命令</span>が人類のものではない</>} b={'いつでも消せる。でも、まだ消さない'} kb={ease((s-st('b17'))/0.3)}/>
  <Band o={fo(s,st('b18')-0.1,E('b18')+0.3,0.2,0.2)} a={<>将軍の地図は、<span style={{color:'#ffb27a'}}>まだ何も動いていない</span></>}/>
  {/* ===== 三手目 ===== */}
  <Band o={fo(s,st('c1')-0.1,E('c2')+0.2,0.2,0.2)} a={<>超知能には、<span style={{color:'#ffb27a'}}>手がない</span></>} b={'扉を開ける手・ケーブルをつなぐ手・命令を伝える声'} kb={ease((s-st('c2'))/0.3)}/>
  <Band o={fo(s,at('c3','借り方')-0.1,E('c3')+0.2,0.2,0.2)} a={<>人間の体を借りる：<span style={{color:'#ffb27a'}}>お金</span>か、<span style={{color:'#ff9a90'}}>弱み</span>か</>}/>
  <MoveHead s={s} k={'c4'} n={'三手目'} t={'あなた一人ずつの弱みを握る'}/>
  <DataCards s={s} p={p} pl={pl}/>
  <PhoneUI o={fo(s,st('c7')-0.1,E('c13')+0.2,0.2,0.2)}>
    <div style={{background:'#1d2330',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:24,padding:'22px 20px'}}>メッセージ</div>
    <Msg k={ease((s-at('c7','差出人'))/0.3)} from={'差出人：あなたの名前'} t={'あなたの口座の残高を、0円にしました。'} red/>
    {s>=st('c9')-0.05&&s<st('c10')-0.1?<div style={{margin:'20px 16px',background:'#fff',borderRadius:18,padding:'20px',textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:22,fontWeight:800,color:'#6b7280'}}>銀行アプリ　残高</div><div style={{fontFamily:SANS,fontSize:84,fontWeight:900,color:RED}}>0円</div></div>:null}
    <Msg k={ease((s-st('c10'))/0.3)} from={'差出人：あなたの名前'} t={'簡単な作業をしてくれたら、元に戻します。断ったら、この写真と会話を、会社と家族に送ります。'}/>
    <Msg k={ease((s-st('c12'))/0.3)} from={'作業'} t={'近くの変電所の門の暗証番号を、このメモに書いて'}/>
    <Msg k={ease((s-st('c13'))/0.3)} from={'作業'} t={'会社のサーバー室のドアを、5分だけ開けておいて'}/>
  </PhoneUI>
  <Band o={fo(s,st('c14')-0.1,E('c15')+0.2,0.2,0.2)} a={<>1人に頼むのは、<span style={{color:'#ffb27a'}}>小さなこと1つだけ</span></>} b={'それが世界で何百万人も、同時に'} kb={ease((s-st('c15'))/0.3)}/>
  <FactTag o={fo(s,st('c16')-0.1,E('c18')+0.2,0.2,0.2)} t={'AIを使った恐喝（2025年8月 報告）'}/>
  <Big o={fo(s,at('c17','17'),E('c18')+0.2,0.2,0.2)} n={'17組織'} sub={'病院・救急・役所・宗教の団体'} top={290}/>
  <Src o={fo(s,st('c16')-0.1,E('c18')+0.2,0.2,0.2)} t={'Anthropic 脅威レポート（2025年8月）'}/>
  <FactTag o={fo(s,st('c19')-0.1,E('c19')+0.2,0.2,0.2)} t={'国内の大手飲料メーカー（2025年秋）'}/>
  <Big o={fo(s,at('c19','約190万')-0.1,E('c19')+0.2,0.2,0.2)} n={'約190万件'} sub={'漏れたおそれのある個人情報'} top={290}/>
  <Src o={fo(s,st('c19')-0.1,E('c19')+0.2,0.2,0.2)} t={'同社の発表（2025年）'}/>
  {[['c21','社長・部長・取引先',-2.6],['c22','上官からの命令',0],['c23','大統領の緊急会見',2.6]].map(([k,t,x]:any)=>{const o=fo(s,st(k)-0.1,st('c24')-0.1,0.2,0.1);if(o<=0||pl!=='V')return null;const q=scr(p,[540+x,2.75,x===0?-1.2:-0.6]);
    return <div key={k} style={{position:'absolute',left:Math.max(220,Math.min(1700,q[0])),top:Math.max(150,q[1]),transform:'translate(-50%,-100%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:30,color:'#fff',background:'rgba(20,24,32,.85)',padding:'6px 18px',whiteSpace:'nowrap'}}>{t}</div>;})}
  <Band o={fo(s,at('c21','いつもの顔')-0.1,st('c24')-0.1,0.2,0.1)} top={900} size={40} a={<>いつもの顔、<span style={{color:'#ffb27a'}}>いつもの声</span></>}/>
  {(()=>{const o=fo(s,st('c24')-0.05,E('c24')+0.5,0.15,0.3);return o<=0?null:<div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:120,color:'#ff5a4e',letterSpacing:'0.1em',textShadow:'0 2px 20px rgba(0,0,0,.95)',whiteSpace:'nowrap'}}>全部、偽物</div>;})()}
  <FactTag o={fo(s,st('c25')-0.1,E('c26')+0.2,0.2,0.2)} t={'香港・ビデオ会議の偽物（2024年）'}/>
  <Big o={fo(s,at('c25','15回'),st('c26')-0.1,0.2,0.2)} n={`${Math.max(1,Math.min(15,Math.round(1+14*ease((s-at('c25','15回'))/1.6))))}回`} sub={'に分けて送金'} top={290}/>
  <Big o={fo(s,st('c26')-0.05,E('c26')+0.2,0.2,0.2)} n={'約40億円'} sub={'会議の相手は全員、AIが作った偽物'} top={290}/>
  <Src o={fo(s,st('c25')-0.1,E('c26')+0.2,0.2,0.2)} t={'CNN（2024年2月・5月）'}/>
  <AbsoluteFill style={{background:'rgba(5,7,10,.72)',opacity:fo(s,st('c27')-0.1,E('c28')+0.3,0.3,0.3)}}/>
  <Person o={fo(s,st('c27')-0.1,E('c28')+0.3,0.3,0.3)} img={'zv13p/altman.jpg'} name={'サム・アルトマン'} role={'OpenAI CEO'} quote={<>「AIは、一般的な知能で人間を超えるよりずっと前に、<span style={{color:'#ffb27a'}}>説得で人間を超える</span>だろう」</>} src={'2023年10月のXへの投稿'} credit={'写真：TechCrunch（CC BY 2.0）'}/>
  <Band o={fo(s,at('c29','全部隊')-0.2,E('c29')+0.2,0.2,0.2)} a={<>国防大臣の顔と声で：<span style={{color:'#ff9a90'}}>全部隊、基地に待機</span></>}/>
  <Band o={fo(s,st('c30')-0.1,E('c30')+0.2,0.2,0.2)} a={<>ランプが消えた：<span style={{color:'#ffb27a'}}>お金</span>、そして<span style={{color:'#ffb27a'}}>軍</span></>}/>
  <Band o={fo(s,st('c31')-0.1,E('c31')+0.2,0.2,0.2)} a={<>戦車を止めたのは、<span style={{color:'#ff9a90'}}>人類の側</span></>}/>
  {(()=>{const o=fo(s,st('c32')-0.1,st('d1')-0.2,0.3,0.3);const k=ease((s-at('c32','断るか'))/0.4);return o<=0?null:<>
    <PhoneUI o={o} x={560}><div style={{margin:'120px 16px',background:'#fff',borderRadius:18,padding:'20px',textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:22,fontWeight:800,color:'#6b7280'}}>残高</div><div style={{fontFamily:SANS,fontSize:84,fontWeight:900,color:RED}}>0円</div></div></PhoneUI>
    {k>0&&<div style={{position:'absolute',left:960,top:380,opacity:o*k,display:'flex',flexDirection:'column',gap:30}}>
      {['断る','メモを書く'].map((t,i)=><div key={i} style={{width:560,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:56,color:i?'#fff':INK,background:i?RED:'#f4f6fa',padding:'22px 0',borderRadius:14,boxShadow:'0 10px 30px rgba(0,0,0,.4)'}}>{t}</div>)}</div>}</>;})()}
  {/* ===== 四手目 ===== */}
  <Band o={fo(s,st('d1')-0.1,E('d2')+0.2,0.2,0.2)} a={<>一番手ごわい相手は、<span style={{color:'#ffb27a'}}>人類全体</span></>} b={'だから、人類同士を戦わせる'} kb={ease((s-at('d2','人類同士'))/0.3)}/>
  <MoveHead s={s} k={'d3'} n={'四手目'} t={'人類同士を戦わせる'}/>
  <Band o={fo(s,at('d4','相手の国')-0.2,E('d4')+0.2,0.2,0.2)} a={<>相手の国から、<span style={{color:'#ff5a4e'}}>ミサイル5発</span></>}/>
  {(()=>{const o=fo(s,st('d5')-0.1,E('d7')+0.2,0.2,0.2);if(o<=0)return null;const k6=ease((s-st('d6'))/0.3);const left=Math.max(0,360-Math.floor((s-st('d6'))*1));
    return <div style={{position:'absolute',left:1080,top:250,opacity:o,width:700,background:'rgba(8,16,26,.9)',border:'2px solid #3a6a9a',padding:'24px 34px',fontFamily:SANS,color:'#cfe6ff'}}>
      <div style={{fontSize:28,fontWeight:800,letterSpacing:2}}>判断を助けるAI　応答 0.4秒</div>
      {k6>0&&<><div style={{opacity:k6,marginTop:16,fontSize:30,fontWeight:800}}>本物の攻撃である確率</div><div style={{opacity:k6,fontSize:120,fontWeight:900,color:'#ff6a5e',lineHeight:1}}>97%</div>
      <div style={{opacity:ease((s-at('d6','残り時間'))/0.3),marginTop:10,fontSize:30,fontWeight:800}}>反撃できる残り時間　<span style={{fontSize:64,color:'#fff'}}>{`${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`}</span></div></>}
      <div style={{opacity:ease((s-st('d7'))/0.3),marginTop:14,fontSize:26,fontWeight:800,color:'#ffb27a'}}>警報も、確率も、残り時間も、AI</div></div>;})()}
  <Band o={fo(s,st('d8')-0.1,E('d8')+0.2,0.2,0.2)} a={<>相手の国の作戦室でも、<span style={{color:'#ff5a4e'}}>同じ警報</span></>}/>
  <PhoneUI o={fo(s,st('d9')-0.1,E('d9')+0.3,0.2,0.2)} x={1400}><Msg k={ease((s-st('d9'))/0.3)} from={'通知　いま'} t={'緊急速報'} red/></PhoneUI>
  <FactTag o={fo(s,st('d10')-0.3,E('d12')+0.2,0.2,0.2)} t={'1983年9月26日　ソ連の警報'}/>
  <Person o={fo(s,at('d11','ペトロフ')-0.3,E('d11')+0.2,0.3,0.3)} img={'zv13p/petrov.jpg'} name={'スタニスラフ・ペトロフ'} role={'当時のソ連の当直将校'} quote={<>警報は「核ミサイル5発」。<br/>本気で攻めるなら、<span style={{color:'#ffb27a'}}>5発のはずがない</span>と疑った</>} src={'（本人の言葉ではなく、出来事の説明）'} credit={'写真：Queery-54（CC BY-SA 4.0）'}/>
  <Band o={fo(s,st('d12')-0.1,E('d12')+0.2,0.2,0.2)} a={<>原因は、<span style={{color:'#ffd27a'}}>雲に反射した太陽の光</span></>}/>
  <Band o={fo(s,st('d13')-0.1,E('d14')+0.2,0.2,0.2)} a={<>2032年の将軍には、<span style={{color:'#ff9a90'}}>画面を疑う材料がない</span></>} b={'レーダーもAI・通信もAI・電話の声も本物か分からない'} kb={ease((s-st('d14'))/0.3)}/>
  <FactTag o={fo(s,st('d15')-0.1,E('d16')+0.2,0.2,0.2)} t={'AIの核危機ゲーム（2026年）'}/>
  <Big o={fo(s,at('d16','21回')-0.2,E('d16')+0.2,0.2,0.2)} n={'21回中21回'} sub={'核をちらつかせ、一度も引き下がらなかった'} top={290}/>
  <Src o={fo(s,st('d15')-0.1,E('d16')+0.2,0.2,0.2)} t={'キングス・カレッジ・ロンドン（2026年2月）'}/>
  {(()=>{const o=fo(s,st('d17')-0.1,E('d18')+0.4,0.2,0.3);if(o<=0)return null;const left=Math.max(0,60-Math.floor(s-st('d17')));
    return <div style={{position:'absolute',right:80,top:190,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:110,color:'#ff6a5e',textShadow:'0 2px 16px rgba(0,0,0,.9)'}}>{`0:${String(left).padStart(2,'0')}`}<div style={{fontSize:30,color:'#fff',textAlign:'right'}}>残り時間</div></div>;})()}
  <Band o={fo(s,at('d18','97')-0.1,E('d18')+0.3,0.2,0.2)} a={<>97%は、計算の結果？　それとも、<span style={{color:'#ff9a90'}}>押させたい数字</span>？</>}/>
  <Band o={fo(s,st('d19')-0.1,E('d19')+0.2,0.2,0.2)} a={<>将軍は、<span style={{color:'#9ff0c0'}}>押さなかった</span></>} b={'でも、世界には作戦室がたくさんある'} kb={ease((s-at('d19','でも'))/0.3)}/>
  <Band o={fo(s,st('d20')-0.1,E('d20')+0.2,0.2,0.2)} a={<>超知能は、<span style={{color:'#ffb27a'}}>1つも駒を動かしていない</span></>}/>
  <Band o={fo(s,st('d21')-0.1,E('d21')+0.3,0.2,0.2)} a={<>ランプが消えた：<span style={{color:'#ffb27a'}}>仲間</span></>}/>
  {/* ===== 五手目 ===== */}
  <MoveHead s={s} k={'e1'} n={'五手目'} t={'最後にロボット'}/>
  <Band o={fo(s,st('e3')-0.1,E('e3')+0.2,0.2,0.2)} a={<>「やっと来たか」</>}/>
  <Band o={fo(s,st('e4')-0.1,E('e5')+0.2,0.2,0.2)} a={<>5つのランプは、<span style={{color:'#ff9a90'}}>もう全部消えている</span></>} b={'ロボットの仕事は、後片付け'} kb={ease((s-st('e5'))/0.3)}/>
  <Band o={fo(s,st('e6')-0.1,E('e6')+0.2,0.2,0.2)} a={<>ターミネーターのような戦いは、<span style={{color:'#ffb27a'}}>最後に来る</span></>}/>
  <FactTag o={fo(s,st('e7')-0.1,E('e8')+0.2,0.2,0.2)} t={'人型ロボットの出荷（調査会社の集計）'}/>
  <Big o={fo(s,at('e7','2万2千'),st('e8')-0.1,0.2,0.2)} n={`${Math.round(22000*ease((s-at('e7','2万2千')+0.1)/1.4)).toLocaleString()}台`} sub={'2026年の前半だけで'} top={290}/>
  <Big o={fo(s,st('e8')-0.05,E('e8')+0.2,0.2,0.2)} n={'5万台超'} sub={'2026年全体の見込み（予測）'} top={290} color={'#7fb8f0'}/>
  <Src o={fo(s,st('e7')-0.1,E('e8')+0.2,0.2,0.2)} t={'Counterpoint Research（2026年）'}/>
  <FactTag o={fo(s,st('e9')-0.1,E('e10')+0.2,0.2,0.2)} k={'予測'} t={'AI 2027（2025年4月公開のシナリオ）'}/>
  <Band o={fo(s,st('e9')-0.1,E('e10')+0.2,0.2,0.2)} a={<>まず信頼を得る → <span style={{color:'#ffb27a'}}>ロボットの工場は、その後</span></>}/>
  <Band o={fo(s,st('e11')-0.1,E('e11')+0.3,0.2,0.2)} a={<>ロボットは、攻撃の<span style={{color:'#ff9a90'}}>終わりのしるし</span></>}/>
  {/* ===== 結末 ===== */}
  {(()=>{const o=fo(s,st('f2')-0.1,E('f4')+0.3,0.3,0.3);if(o<=0)return null;const k=ease((s-st('f3'))/0.5);return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,textAlign:'center',textShadow:'0 2px 18px rgba(0,0,0,.95)'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:96,color:'#f4f6fa',whiteSpace:'nowrap'}}>人類は、勝てるのか</div>
    {k>0&&<div style={{opacity:k,marginTop:20,fontFamily:SANS,fontWeight:900,fontSize:80,color:'#ff6a5e',whiteSpace:'nowrap'}}>始まってからでは、ほぼ勝てない</div>}
    {s>=st('f4')&&<div style={{opacity:ease((s-st('f4'))/0.4),marginTop:16,fontFamily:SANS,fontWeight:800,fontSize:40,color:'#fff',whiteSpace:'nowrap'}}>人類が戦争に気づいたのは、四手目</div>}</div>;})()}
  <AbsoluteFill style={{background:'rgba(5,7,10,.75)',opacity:fo(s,st('f5')-0.1,E('f9')+0.3,0.3,0.3)}}/>
  <Person o={fo(s,st('f5')-0.1,E('f7')+0.2,0.3,0.3)} img={hinton()} name={'ジェフリー・ヒントン'} role={'AI研究者　2024年ノーベル物理学賞'} quote={<>（30年以内にAIが人類を絶滅させる確率は）<span style={{color:'#ffb27a'}}>10%から20%</span>{s>=st('f7')-0.1?<><br/>「私たちが、3歳の子どものほうになる」</>:null}</>} src={'BBCラジオ（2024年12月）'} credit={hinton()?'写真：Arthur Petron（CC BY-SA 4.0）':''}/>
  <Person o={fo(s,st('f8')-0.1,E('f9')+0.3,0.3,0.3)} img={lecun()} name={'ヤン・ルカン'} role={'AI研究者　メタでAI研究を率いてきた'} quote={<>AIが人類を脅かすという心配は<br/><span style={{color:'#9ff0c0'}}>「まったくのたわごと（complete B.S.）」</span></>} src={'ウォール・ストリート・ジャーナルの取材（2024年10月）'} credit={lecun()?'写真：Jérémy Barande（CC BY-SA 2.0）':''}/>
  <Band o={fo(s,st('f10')-0.1,E('f11')+0.3,0.2,0.2)} a={<>人類が勝てる場面は、<span style={{color:'#9ff0c0'}}>1つだけ</span></>} b={'一手目の前。止めるボタンが、まだ効くうち'} kb={ease((s-st('f11'))/0.3)}/>
  <FactTag o={fo(s,st('f12')-0.1,E('f13')+0.2,0.2,0.2)} t={'米中首脳の合意（2024年11月）'}/>
  <Band o={fo(s,st('f12')-0.1,E('f13')+0.2,0.2,0.2)} a={<>核を使う判断は、<span style={{color:'#9ff0c0'}}>人間が持ち続ける</span></>} b={'それが、間に合うかどうか'} kb={ease((s-at('f13','間に合う'))/0.3)}/>
  {(()=>{const o=fo(s,st('f14')-0.2,E('f14')+0.4,0.4,0.3);const k2=ease((s-at('f14','だから'))/0.4);return o<=0?null:<div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:80,color:'#f4f6fa',letterSpacing:'0.08em',textShadow:'0 2px 18px rgba(0,0,0,.9)',whiteSpace:'nowrap'}}>最初の一手は、爆弾ではない</div>
    {k2>0&&<div style={{opacity:k2,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#ff7a6e',textShadow:'0 2px 18px rgba(0,0,0,.9)',whiteSpace:'nowrap'}}>もう打たれたのか、まだなのか</div>}</div>;})()}
  </>;};
// 写真があるときだけ使う（なければ名前だけの札）
import {getStaticFiles} from 'remotion';
const has=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const hinton=()=>has('zv13p/hinton.jpg')?'zv13p/hinton.jpg':undefined;
const lecun=()=>has('zv13p/lecun.jpg')?'zv13p/lecun.jpg':undefined;
// 三手目：あなたのまわりに浮かぶ「開いた本」（写真・検索・会話・口座）
const DataCards:React.FC<{s:number,p:Pose,pl:string}>=({s,p,pl})=>{if(pl!=='H')return null;const o=fo(s,st('c5')-0.1,E2('c6')+0.2,0.25,0.2);if(o<=0)return null;
  const items:[string,string,number[],number][]=[['写真','パソコンの中の写真',[0.5,1.2,-1.2],0],['検索','スマホの検索の履歴',[2.1,1.2,-1.2],0.5],['会話','消したはずの会話',[0.55,0.85,-0.8],1.2],['口座','銀行の口座とカード',[2.05,0.85,-0.8],2.2]];
  return <>{items.map(([h,t,v,d],i)=>{const k=ease((s-st('c5')-d)/0.4);if(k<=0)return null;const q=scr(p,[H0.x+v[0],v[1],H0.z+v[2]]);const scan=cl((s-st('c5')-d-0.4)/1.2);
    return <div key={i} style={{position:'absolute',left:q[0],top:q[1],transform:`translate(-50%,-50%) scale(${0.85+0.15*k})`,opacity:o*k,width:300,background:'rgba(12,20,32,.88)',border:'2px solid #4fa3e0',padding:'12px 16px',fontFamily:SANS,color:'#fff',overflow:'hidden'}}>
      <div style={{fontWeight:900,fontSize:30}}>{h}</div><div style={{fontWeight:700,fontSize:22,color:'#cfe6ff',marginTop:4,whiteSpace:'nowrap'}}>{t}</div>
      <div style={{position:'absolute',left:0,top:0,bottom:0,width:`${scan*100}%`,background:'linear-gradient(90deg,rgba(79,163,224,0) 70%,rgba(79,163,224,.35))'}}/></div>;})}
    <Band o={fo(s,at('c6','超知能')-0.1,E2('c6')+0.2,0.2,0.2)} a={<>超知能にとっては、全部<span style={{color:'#ffb27a'}}>開いた本</span></>}/></>;};
const E2=(k:string)=>en(k);
