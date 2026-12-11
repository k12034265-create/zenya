// 事実を見せる「共通の型」（全回で同じ位置・同じ見た目で使う）
// 置き場所を固定する。回ごとに位置や色を変えない。
//  左上   : DateTag（いつの話か）＋ ChapterRail（いま何章目か）… 全編ずっと出す定点
//  右上   : PersonCard（本人の写真・名前・肩書き）… 実在の人の発言・行動の行だけ
//  中央   : PaperCard（論文・記事・発表の表紙）／ QuoteCard（原文つき引用）／ DefCard（用語）／ BigNum（数字）
//  字幕の上: KindLine（この行が「実際にあったこと／予測／たとえ」のどれか＋出典）… 事実の行には必ず出典を書く
//  下中央 : Sub（字幕。白い太字＋黒いふち）
// 人物カード・引用・用語・数字は DKit4o の既存部品をそのまま使う（重複して作らない）。
// 出入りはふわっと（光らせない・揺らさない）。t=出てからのフレーム数（0未満は非表示）。
import React from 'react';
import {PersonCard as PersonCardBase,QuoteCard,DefCard,BigNum} from './DKit4o';
export {QuoteCard,DefCard,BigNum};

export const FACT={
  SANS:'"Noto Sans JP","Noto Sans CJK JP","Hiragino Sans",sans-serif',
  SERIF:'"Noto Serif CJK JP","Hiragino Mincho ProN",serif',
  INK:'#22283a',SUB:'#5a6378',PAPER:'#fffdf6',DARK:'#2b2b30',GOLD:'#ffd166',RED:'#d9604f',
  FACT:'#2f7d5b',PRED:'#7a5cc7',META:'#e08a2e',
};
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const shadow='0 10px 28px rgba(60,40,20,.22)';

// ---------- 左上：日付の札（定点） ----------
// date='2025.7.15' や '2027' など。sub=小さい補足（例 '予測'）。changeT=切り替わってからのフレーム（文字は動かさず色だけ一瞬変える）
export const DateTag:React.FC<{date:string,sub?:string,changeT?:number}>=({date,sub='',changeT=99})=>{
  const flash=changeT>=0&&changeT<8;
  return <div style={{position:'absolute',left:36,top:30,display:'flex',alignItems:'center',gap:10,fontFamily:FACT.SANS}}>
    <div style={{background:flash?FACT.GOLD:FACT.DARK,color:flash?FACT.DARK:FACT.GOLD,fontWeight:900,fontSize:30,padding:'4px 16px',borderRadius:8,letterSpacing:1,whiteSpace:'nowrap'}}>{date}</div>
    {sub&&<div style={{background:'rgba(255,253,246,.94)',color:FACT.INK,fontWeight:700,fontSize:20,padding:'4px 10px',borderRadius:6,whiteSpace:'nowrap'}}>{sub}</div>}
  </div>;};

// ---------- 左上：章の一覧（定点） ----------
// items=章の短い名前（6文字くらいまで）。now=いまの章（0から）。済んだ章は✓、いまの章は金色
export const ChapterRail:React.FC<{items:string[],now:number}>=({items,now})=>
  <div style={{position:'absolute',left:36,top:84,width:230,background:'rgba(43,43,48,.9)',borderRadius:10,padding:'10px 12px',fontFamily:FACT.SANS}}>
    {items.map((s,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:8,height:30,color:i===now?FACT.GOLD:i<now?'#c9cbd2':'#7d808a',fontWeight:i===now?900:700,fontSize:19,whiteSpace:'nowrap',overflow:'hidden'}}>
      <span style={{width:22,textAlign:'center'}}>{i<now?'✓':i===now?'▶':String(i+1)}</span>{s}</div>)}
  </div>;

// ---------- 右上：人物カード ----------
// photo は再利用してよい写真か公式の報道用写真だけ（なければ頭文字の丸）。credit は写真の出どころ
export const PersonCard:React.FC<{t?:number,name:string,role:string,note?:string,photo?:string,credit?:string}>=({t=99,name,role,note='',photo,credit=''})=>
  <>
    <PersonCardBase t={t} x={1180} y={150} w={700} name={name} role={role} note={note} photo={photo}/>
    {credit&&t>=0&&<div style={{position:'absolute',left:1180,top:150+178,width:700,textAlign:'right',fontFamily:FACT.SANS,fontSize:15,color:'#7a8296',opacity:io(t)}}>写真：{credit}</div>}
  </>;

// ---------- 中央：論文・記事・発表のカード ----------
// kind='論文'｜'記事'｜'発表'｜'報告'。from=出した所（arXiv・会社名・新聞名）、date、title=原題、authors、gist=日本語で何が書いてあるか1行
export const PaperCard:React.FC<{t?:number,kind?:string,from:string,date:string,title:string,authors?:string,gist?:string,x?:number,y?:number,w?:number}>=({t=99,kind='論文',from,date,title,authors='',gist='',x=960,y=250,w=980})=>{
  const a=io(t),hl=Math.max(0,Math.min(1,(t-10)/16));
  return <div style={{position:'absolute',left:x-w/2,top:y,width:w,background:FACT.PAPER,borderRadius:6,boxShadow:shadow,padding:'34px 56px 38px',fontFamily:FACT.SANS,color:FACT.INK,opacity:a,transform:`translateY(${(1-a)*18}px)`}}>
    <div style={{display:'flex',alignItems:'center',gap:12,fontSize:22,color:FACT.SUB,fontWeight:700}}>
      <span style={{background:FACT.INK,color:'#fff',padding:'2px 10px',borderRadius:4,fontSize:19}}>{kind}</span>{from}<span style={{fontWeight:400}}>・{date}</span></div>
    <div style={{fontFamily:FACT.SERIF,fontWeight:700,fontSize:46,lineHeight:1.3,marginTop:18}}>{title}</div>
    {authors&&<div style={{fontSize:21,color:'#7a8296',fontStyle:'italic',marginTop:12}}>{authors}</div>}
    <div style={{marginTop:20,display:'flex',flexDirection:'column',gap:9}}>{[0,1,2].map(i=><div key={i} style={{height:7,width:`${[96,88,62][i]}%`,background:'#e4ded2',borderRadius:4}}/>)}</div>
    {gist&&<div style={{marginTop:22,fontSize:32,fontWeight:900,lineHeight:1.45,position:'relative',display:'inline-block'}}>
      <span style={{position:'absolute',left:-6,right:-6,bottom:2,height:14,background:'rgba(255,209,102,.75)',transform:`scaleX(${hl})`,transformOrigin:'left'}}/>
      <span style={{position:'relative'}}>{gist}</span></div>}
  </div>;};

// ---------- 字幕の上：この行の種類と出典 ----------
// kind='fact'(実際にあったこと)｜'pred'(予測)｜'meta'(たとえ)。src=出典（fact のときは必須）
export const KindLine:React.FC<{kind:'fact'|'pred'|'meta',src?:string,t?:number}>=({kind,src='',t=99})=>{
  const L={fact:['実際にあったこと',FACT.FACT],pred:['予測',FACT.PRED],meta:['たとえ',FACT.META]}[kind];
  return <div style={{position:'absolute',left:390,top:20,maxWidth:1230,display:'flex',justifyContent:'flex-start',opacity:io(t,8),fontFamily:FACT.SANS}}>
    <div style={{display:'flex',alignItems:'center',gap:16,background:'rgba(255,253,246,.94)',borderRadius:8,padding:'5px 18px 5px 5px',maxWidth:'100%',boxShadow:'0 2px 8px rgba(0,0,0,.18)'}}>
      <span style={{background:L[1],color:'#fff',fontWeight:900,fontSize:34,padding:'4px 16px',borderRadius:6,whiteSpace:'nowrap'}}>{L[0]}</span>
      {src&&<span style={{fontSize:26,fontWeight:700,color:FACT.SUB,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>出典：{src}</span>}
    </div></div>;};

// ---------- 下中央：字幕 ----------
export const Sub:React.FC<{text:string}>=({text})=>
  <div style={{position:'absolute',left:120,right:120,bottom:56,textAlign:'center',fontFamily:FACT.SANS,fontWeight:900,fontSize:46,lineHeight:1.35,color:'#fff',WebkitTextStroke:'7px #1b1f2a',paintOrder:'stroke fill'}}>{text}</div>;

// ---------- まとめ：1行ぶんの画面の札 ----------
// 回のコードはこれに1行ずつの情報を渡すだけにする（位置・見た目は型が決める）
export type FactRow={date:string,dateSub?:string,chapter:number,kind:'fact'|'pred'|'meta',src?:string,sub:string,
  person?:{name:string,role:string,note?:string,photo?:string,credit?:string},
  paper?:{kind?:string,from:string,date:string,title:string,authors?:string,gist?:string},
  quote?:{text:string,orig?:string,who?:string,when?:string},
  def?:{word:string,en?:string,body:string},
  num?:{text:string,sub?:string}};
export const FactFrame:React.FC<{row:FactRow,chapters:string[],t:number,dateChangeT?:number}>=({row,chapters,t,dateChangeT=99})=><>
  <DateTag date={row.date} sub={row.dateSub} changeT={dateChangeT}/>
  <ChapterRail items={chapters} now={row.chapter}/>
  {row.person&&<PersonCard t={t-6} {...row.person}/>}
  {row.paper&&<PaperCard t={t-4} {...row.paper}/>}
  {row.quote&&<QuoteCard t={t-4} x={960} y={250} w={1100} {...row.quote}/>}
  {row.def&&<DefCard t={t-4} x={960} y={300} {...row.def}/>}
  {row.num&&<BigNum t={t-4} {...row.num}/>}
  <KindLine kind={row.kind} src={row.src} t={t}/>
  <Sub text={row.sub}/>
</>;
