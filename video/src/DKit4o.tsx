// 2Dの共通部品（3Dの上に重ねる札）。年号バッジ・人物カード・用語カード・引用カード・HUD・大数字。
// t=出てからのフレーム数（0未満は非表示）。出入りはふわっと（光らせない）。
import React from 'react';

const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
const SERIF='"Noto Serif CJK JP","Hiragino Mincho ProN",serif';
const ink='#22283a',paper='#fffdf6',red='#d9604f';
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const pop=(t:number)=>{if(t<0)return 0;const x=Math.min(1,t/12);return 1-Math.pow(1-x,3)+Math.sin(x*Math.PI)*0.06;};
const card:React.CSSProperties={position:'absolute',background:paper,borderRadius:14,boxShadow:'0 10px 28px rgba(60,40,20,.22)',fontFamily:SANS,color:ink};

// 年号バッジ（左上に常設）: year='2026'、sub='11月' など。changeT=切り替わった瞬間からのフレーム（ポンと跳ねる）
export const YearBadge:React.FC<any>=({year='2026',sub='',x=36,y=30,changeT=99,o=1})=>{const k=changeT<12?1+Math.sin(changeT/12*Math.PI)*0.12:1;
  return <div style={{position:'absolute',left:x,top:y,opacity:o,transform:`scale(${k})`,transformOrigin:'left top',fontFamily:SANS}}><div style={{background:'#2b2b30',color:'#ffd166',fontWeight:900,fontSize:38,padding:'6px 18px',borderRadius:10,letterSpacing:2,lineHeight:1.1}}>{year}</div>{sub&&<div style={{marginTop:4,background:'rgba(255,253,246,.92)',color:ink,fontWeight:700,fontSize:22,padding:'2px 10px',borderRadius:6,display:'inline-block'}}>{sub}</div>}</div>;};

// 人物カード: photo=画像URL（なければ頭文字の丸）。name、role、note=小さい補足
export const PersonCard:React.FC<any>=({t=99,x=1240,y=180,name='名前',role='肩書',note='',photo,w=520})=>{const a=io(t);return <div style={{...card,left:x,top:y,width:w,padding:'22px 26px',display:'flex',gap:22,alignItems:'center',opacity:a,transform:`translateY(${(1-a)*24}px)`}}>
  <div style={{width:130,height:130,borderRadius:10,overflow:'hidden',background:'#e9e2d6',flex:'0 0 auto',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:900,fontSize:64,color:'#8a7a64',border:'5px solid #fff',boxShadow:'0 2px 6px rgba(0,0,0,.15)',transform:'rotate(-3deg)'}}>{photo?<img src={photo} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:name.slice(0,1)}</div>
  <div><div style={{fontWeight:900,fontSize:44,lineHeight:1.15}}>{name}</div><div style={{marginTop:8,fontSize:26,fontWeight:700,color:'#5a6378'}}>{role}</div>{note&&<div style={{marginTop:8,fontSize:22,color:'#7a8296'}}>{note}</div>}</div></div>;};

// 用語カード: word=見出し、en=英語の小字、body=説明1〜2行。下に赤い線が伸びる
export const DefCard:React.FC<any>=({t=99,x=960,y=300,word='用語',en='',body='説明',w=880})=>{const a=io(t),l=Math.max(0,Math.min(1,(t-8)/14));return <div style={{...card,left:x-w/2,top:y,width:w,padding:'26px 40px 30px',textAlign:'center',opacity:a,transform:`scale(${0.94+pop(t)*0.06})`}}>
  <div style={{fontWeight:900,fontSize:64,letterSpacing:4}}>{word}</div>{en&&<div style={{fontSize:22,color:'#8a90a0',letterSpacing:3,marginTop:2}}>{en}</div>}
  <div style={{height:5,background:red,margin:'14px auto 16px',width:`${l*70}%`,borderRadius:3}}/><div style={{fontSize:32,fontWeight:700,lineHeight:1.5,color:'#3a4256'}}>{body}</div></div>;};

// 引用カード: text=日本語、orig=原文の小字（任意）、who=話者、when=日付
export const QuoteCard:React.FC<any>=({t=99,x=960,y=260,text='「〜〜」',orig='',who='',when='',w=1100,big=false})=>{const a=io(t);return <div style={{...card,left:x-w/2,top:y,width:w,padding:'36px 54px 30px 92px',opacity:a,transform:`translateY(${(1-a)*20}px)`,background:big?'#fff7d6':paper}}>
  <div style={{position:'absolute',left:26,top:6,fontFamily:SERIF,fontSize:120,color:red,lineHeight:1}}>“</div>
  <div style={{fontFamily:SERIF,fontWeight:700,fontSize:big?52:42,lineHeight:1.55}}>{text}</div>{orig&&<div style={{marginTop:12,fontSize:20,color:'#8a90a0',fontStyle:'italic',lineHeight:1.4}}>{orig}</div>}
  {(who||when)&&<div style={{marginTop:16,textAlign:'right',fontSize:26,fontWeight:700,color:'#5a6378'}}>― {who}{when&&<span style={{fontWeight:400}}>（{when}）</span>}</div>}</div>;};

// HUD：縦ゲージ（右端に常設）。v=0〜1、top=目標の札、val=今の値の札
export const HudGauge:React.FC<any>=({v=0.3,top='目標',val='',x=1820,y=180,h=560,c=red})=>{const vv=Math.max(0,Math.min(1,v));return <div style={{position:'absolute',left:x,top:y,fontFamily:SANS,display:'flex',flexDirection:'column',alignItems:'center'}}>
  <div style={{background:'#2b2b30',color:'#ffd166',fontWeight:900,fontSize:22,padding:'4px 10px',borderRadius:6,marginBottom:8,whiteSpace:'nowrap'}}>{top}</div>
  <div style={{position:'relative',width:34,height:h,background:'rgba(255,253,246,.85)',border:'3px solid #2b2b30',borderRadius:18,overflow:'hidden'}}><div style={{position:'absolute',left:0,right:0,bottom:0,height:`${vv*100}%`,background:c}}/>{Array.from({length:9},(_,k)=><div key={k} style={{position:'absolute',left:0,width:12,top:`${(k+1)*10}%`,height:2,background:'rgba(43,43,48,.5)'}}/>)}</div>
  {val&&<div style={{position:'absolute',top:28+h*(1-vv),right:46,background:paper,color:ink,fontWeight:900,fontSize:26,padding:'2px 10px',borderRadius:6,whiteSpace:'nowrap',boxShadow:'0 2px 6px rgba(0,0,0,.15)'}}>{val}</div>}</div>;};

// HUD：口座・残高パネル（右上）。amount='306万円'、diff='+12.4%'（－なら赤）
export const HudAccount:React.FC<any>=({title='残高',amount='100万円',diff='',x=1500,y=30})=>{const neg=diff.startsWith('-')||diff.startsWith('−');return <div style={{position:'absolute',left:x,top:y,fontFamily:SANS,background:'rgba(24,28,38,.92)',color:'#fff',borderRadius:10,padding:'10px 18px',minWidth:300}}>
  <div style={{fontSize:18,color:'#aab3c5',letterSpacing:2}}>{title}</div><div style={{display:'flex',alignItems:'baseline',gap:14}}><div style={{fontWeight:900,fontSize:44}}>{amount}</div>{diff&&<div style={{fontWeight:900,fontSize:24,color:neg?'#ff7a6b':'#6fdc95'}}>{diff}</div>}</div></div>;};

// HUD：カウントダウン（右上）。sec=残り秒数
export const HudCountdown:React.FC<any>=({sec=72*3600,label='残り',x=1540,y=30,warn=false})=>{const s=Math.max(0,Math.floor(sec));const hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60;const t=[hh,mm,ss].map(v=>String(v).padStart(2,'0')).join(':');
  return <div style={{position:'absolute',left:x,top:y,fontFamily:SANS,background:'rgba(24,28,38,.92)',borderRadius:10,padding:'8px 18px'}}><div style={{fontSize:18,color:'#aab3c5',letterSpacing:2}}>{label}</div><div style={{fontFamily:'"DejaVu Sans Mono",Menlo,monospace',fontWeight:700,fontSize:48,color:warn?'#ff7a6b':'#ffd166',letterSpacing:2}}>{t}</div></div>;};

// 大きい数字テロップ: text='81倍'、sub=下の小さい説明。ポンと出る
export const BigNum:React.FC<any>=({t=99,text='100倍',sub='',x=960,y=420,size:sz0=200,c='#ffcf4a',maxW=1700})=>{const k=pop(t);const size=Math.min(sz0,maxW/Math.max(1,[...String(text)].reduce((a,ch)=>a+(/[ -~]/.test(ch)?0.6:1),0)));return <div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) scale(${k})`,textAlign:'center',fontFamily:SANS,opacity:io(t,4)}}>
  <div style={{fontWeight:900,fontSize:size,color:c,lineHeight:1,whiteSpace:'nowrap',WebkitTextStroke:`${size*0.035}px #6b4a12`,paintOrder:'stroke fill',textShadow:'0 8px 0 rgba(60,40,10,.35)'}}>{text}</div>{sub&&<div style={{marginTop:14,display:'inline-block',background:'rgba(255,253,246,.94)',color:ink,fontWeight:900,fontSize:size*0.2,padding:'4px 18px',borderRadius:8}}>{sub}</div>}</div>;};

// 章の番号札（いま何個目か）: n=今の番号、total=全部の数、title
export const ChapterTag:React.FC<any>=({t=99,n=1,total=5,title='',x=36,y=140})=>{const a=io(t);return <div style={{position:'absolute',left:x,top:y,fontFamily:SANS,display:'flex',alignItems:'center',gap:12,opacity:a,transform:`translateX(${(1-a)*-30}px)`}}>
  <div style={{background:red,color:'#fff',fontWeight:900,fontSize:30,padding:'4px 14px',borderRadius:8}}>{n}<span style={{fontSize:20,opacity:.8}}>/{total}</span></div>{title&&<div style={{background:'rgba(255,253,246,.94)',color:ink,fontWeight:900,fontSize:30,padding:'4px 16px',borderRadius:8}}>{title}</div>}</div>;};
