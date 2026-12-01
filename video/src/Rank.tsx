// 6本目 試作1分：ランキングパターン（AIに消される仕事ランキング）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Audio,staticFile,Sequence,OffthreadVideo} from 'remotion';
import {Grain} from './LS';
import {FLAG} from './LSF';

const FPS=30;const GAP=14;const LEAD=0.6;
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP",serif';const SANS='"Noto Sans CJK JP",sans-serif';
const GOLD='#d9b46a';const RED='#e2554a';
export const RANK_TEXT=[
'2026年。アメリカで、AIを理由に削られた仕事は、たった5か月で、8万7千人分。',
'去年1年分を、もう超えました。',
'これは予言ではありません。もう、起きていることです。',
'今日は、AIに消されていく仕事を、10位から順に発表します。',
'最後まで見ると、あなたの仕事が何位なのか、分かるかもしれません。',
'AIに消される仕事ランキング。',
'第10位。コールセンター。',
'スウェーデンの会社クラーナは、AIが700人分の客対応をこなしていると発表しました。',
'ところが、その1年あまり後。社長は、こう認めます。「質が下がった」。',
'そして、人間をまた雇い始めました。',
'消えるはずの仕事が、戻ってきた。第10位は、まだ「消えかけ」です。',
];
const DUR=[8.472,3.097,4.328,5.129,5.582,2.807,2.528,7.381,6.348,3.573,6.290];
const ST:number[]=[];{let t=LEAD;for(const d of DUR){ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;}}
export const RANK_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+1.6)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=RANK_TEXT[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));

// 実写（暗め・ゆっくりズーム）
const CLIPS:[string,number,number][]=[['night',0,en(1)+0.3],['empty',st(2)-0.2,en(2)+0.3],['box',st(3)-0.2,en(3)+0.4],['call',st(7)-0.2,en(7)+0.3],['sto',st(8)-0.2,en(8)+0.3],['call',st(9)-0.2,en(11)+0.9]];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([k,a,b],n)=>{if(s<a-0.05||s>b+0.05)return null;const op=fo(s,a,b,0.6,0.7);const z=1.03+0.07*cl((s-a)/(b-a));
  return <AbsoluteFill key={n} style={{opacity:op}}><AbsoluteFill style={{transform:`scale(${z})`}}><Sequence from={Math.round(a*FPS)} layout="none"><OffthreadVideo src={staticFile(`e6s/${k}.mp4`)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.5) contrast(1.12) brightness(.5) sepia(.12)'}}/></Sequence></AbsoluteFill><AbsoluteFill style={{background:'linear-gradient(rgba(5,7,12,.45),rgba(5,7,12,.2) 40%,rgba(5,7,12,.65))'}}/></AbsoluteFill>;})}</>;

const Flag:React.FC<{s:number,a:number,b:number,code:string,name:string,what:string}>=({s,a,b,code,name,what})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18,opacity:o}}><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)'}}>{FLAG[code]}</svg><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>{name}</div><div style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',letterSpacing:2,marginTop:8}}>{what}</div></div></div>;};

const Num:React.FC<any>=({s,a,b,x=960,y=430,size=150,color='#f2f2f2',children,head,sub})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}>{head&&<div style={{fontFamily:SANS,fontWeight:500,fontSize:32,color:'#d8dce6',letterSpacing:2,marginBottom:10,textShadow:'0 2px 10px rgba(0,0,0,.9)'}}>{head}</div>}<div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color,letterSpacing:2,textShadow:'0 2px 22px rgba(0,0,0,.8)',lineHeight:1.05}}>{children}</div>{sub&&<div style={{fontFamily:SANS,fontSize:22,color:'#9aa3b5',letterSpacing:2,marginTop:12}}>{sub}</div>}</div>;};

// 数えるカウンター
const Counter:React.FC<{s:number}>=({s})=>{const a=at(1,'たった')-0.3,b=en(1)+0.25;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/2.2);const v=Math.round(87714*k);
  return <Num s={s} a={a} b={b} y={430} size={170} head="AIを理由にした人員削減（アメリカ）" sub="2026年1〜5月・Challenger, Gray & Christmas調べ">{v.toLocaleString()}<span style={{fontSize:70}}> 人</span></Num>;};
// 去年1年分との比較バー
const Bars:React.FC<{s:number}>=({s})=>{const a=st(2)-0.1,b=en(2)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/1.4);const W=900;
  const row=(lab:string,v:number,c:string,y:number)=><div style={{position:'absolute',left:0,top:y,width:1300}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',marginBottom:10}}>{lab}</div><div style={{display:'flex',alignItems:'center',gap:20}}><div style={{width:W*v/87714*k,height:34,background:c}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2'}}>{Math.round(v*k).toLocaleString()}人</div></div></div>;
  return <div style={{position:'absolute',left:430,top:300,opacity:o,transform:'scale(1.25)',transformOrigin:'left top'}}><div style={{fontFamily:SANS,fontWeight:500,fontSize:32,color:'#e6e8ee',marginBottom:30}}>AIを理由にした人員削減（アメリカ）</div>{row('2025年（1年間）',54836,'#6d7484',80)}{row('2026年（1〜5月だけ）',87714,RED,200)}<div style={{position:'absolute',top:330,fontFamily:SANS,fontSize:20,color:'#8a93a6'}}>Challenger, Gray & Christmas調べ</div></div>;};

// ランキング表（10位〜1位）
const JOBS=['コールセンター','？','？','？','？','？','？','？','？','？'];
const Board:React.FC<{s:number}>=({s})=>{const a=st(4)-0.1,b=en(5)+0.3;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,background:'radial-gradient(ellipse at 50% 40%,#141a26 0%,#05070c 70%)'}}><div style={{position:'absolute',left:500,top:110,width:920}}>
    {Array.from({length:10},(_,i)=>{const rank=10-i;const ap=st(4)+0.25*i;const ro=cl((s-ap)/0.4);const isOne=rank===1;const glow=isOne&&s>at(5,'あなた')?0.5+0.5*Math.sin((s-at(5,'あなた'))*5):0;
      return <div key={i} style={{display:'flex',alignItems:'center',gap:28,height:76,borderBottom:'1px solid #232a38',opacity:ro,transform:`translateX(${(1-ro)*-24}px)`}}><div style={{width:120,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:52,color:isOne?RED:GOLD}}>{rank}<span style={{fontSize:26}}>位</span></div><div style={{flex:1,height:40,background:isOne?`rgba(226,85,74,${0.25+0.35*glow})`:'#1b2130'}}/><div style={{width:220,whiteSpace:'nowrap',fontFamily:SANS,fontSize:26,color:'#e9b0a8'}}>{isOne&&s>at(5,'あなた')?'あなたの仕事？':''}</div></div>;})}
  </div></AbsoluteFill>;};
// タイトル
const Title:React.FC<{s:number}>=({s})=>{const a=st(6)-0.2,b=en(6)+0.4;const o=fo(s,a,b,0.5,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center'}}><div style={{fontFamily:MONO,fontSize:22,color:'#8a93a6',letterSpacing:10,marginBottom:26}}>RANKING 2026</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:96,color:'#f2f2f2',letterSpacing:8}}>AIに<span style={{color:RED}}>消される</span>仕事</div><div style={{height:2,width:640*k,background:GOLD,margin:'26px auto'}}/><div style={{fontFamily:SERIF,fontWeight:600,fontSize:58,color:GOLD,letterSpacing:20}}>ランキング</div><div style={{fontFamily:SANS,fontSize:22,color:'#8a93a6',marginTop:24,letterSpacing:3}}>すべて実例と数字つき</div></div></AbsoluteFill>;};
// 順位の大見出し（第10位）
const RankHead:React.FC<{s:number}>=({s})=>{const a=st(7)-0.1,b=en(11)+0.6;if(s<a||s>b)return null;const big=s<en(7)+0.3;const k=ease((s-a)/0.8);const o=fo(s,a,b,0.4,0.6);
  if(big) return <div style={{position:'absolute',left:'50%',top:'44%',transform:`translate(-50%,-50%) scale(${1.15-0.15*k})`,opacity:o,textAlign:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:300,color:GOLD,lineHeight:1,textShadow:'0 4px 40px rgba(0,0,0,.8)'}}>10<span style={{fontSize:110}}>位</span></div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:'#f2f2f2',letterSpacing:10,marginTop:10,textShadow:'0 2px 24px rgba(0,0,0,.9)'}}>コールセンター</div></div>;
  // 小さく右上に残す
  const mo=cl((s-en(7)-0.3)/0.5);
  const dots=s<at(11,'まだ')?4:2;
  return <div style={{position:'absolute',right:70,top:60,textAlign:'right',opacity:o*mo}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:GOLD,lineHeight:1}}>10<span style={{fontSize:30}}>位</span> <span style={{fontSize:40,color:'#f2f2f2'}}>コールセンター</span></div><div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:10,marginTop:14}}><span style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',marginRight:6}}>消える度</span>{Array.from({length:5},(_,i)=><div key={i} style={{width:26,height:26,borderRadius:13,background:i<dots?RED:'#2a3040',transition:'none'}}/>)}</div></div>;};
const Quote:React.FC<{s:number}>=({s})=>{const a=at(9,'「')-0.1,b=en(9)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',marginBottom:12}}>クラーナの社長</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:120,color:'#f2f2f2'}}>「質が下がった」</div><div style={{fontFamily:SANS,fontSize:22,color:'#9aa3b5',marginTop:14}}>ブルームバーグの取材・2025年5月</div></div>;};
const BigMeter:React.FC<{s:number}>=({s})=>{const a=st(11)-0.1,b=at(11,'消えかけ')+0.1;const o=fo(s,a,b,0.4,0.2);if(o<=0)return null;const drop=s>at(11,'第10位')-0.2;
  return <div style={{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:34,color:'#d8dce6',marginBottom:22}}>消える度</div><div style={{display:'flex',gap:26,justifyContent:'center'}}>{Array.from({length:5},(_,i)=>{const on=i<(drop?2:4);const fade=!drop?1:(i<2?1:cl(1-(s-at(11,'第10位')+0.2)/0.6));return <div key={i} style={{width:70,height:70,borderRadius:35,background:i<2?RED:(i<4?(!drop?RED:`rgba(226,85,74,${fade})`):'#2a3040'),boxShadow:on?'0 0 0 2px #00000055':'none',border:'2px solid #3a4050'}}/>;})}</div></div>;};
const Stamp:React.FC<{s:number}>=({s})=>{const a=at(11,'消えかけ')-0.1,b=en(11)+0.8;if(s<a||s>b)return null;const k=cl((s-a)/0.25);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:`translate(-50%,-50%) rotate(-8deg) scale(${1.6-0.6*k})`,opacity:k*fo(s,a,b,0.01,0.5),border:`8px solid ${RED}`,padding:'10px 40px',fontFamily:SERIF,fontWeight:700,fontSize:120,color:RED,letterSpacing:12}}>消えかけ</div>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||i===5)return null;const tx=RANK_TEXT[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:110,textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:42,color:'#e9ecf2',letterSpacing:3,textShadow:'0 2px 12px rgba(0,0,0,.95)'}}>{show}</div>;};

export const RankProto:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;
  return <AbsoluteFill style={{background:'#05070c'}}>
    <Clips s={s}/>
    <Counter s={s}/><Bars s={s}/>
    <Board s={s}/><Title s={s}/>
    <RankHead s={s}/><Quote s={s}/>
    <Num s={s} a={at(8,'AIが')} b={en(8)+0.2} y={440} size={170} head="AIがこなした客対応" sub="クラーナ発表・2024年2月">700<span style={{fontSize:80}}>人分</span></Num>
    <Num s={s} a={st(10)} b={en(10)+0.2} y={440} size={96} head="クラーナ・2025年" sub="ブルームバーグほか">人間の担当者を、再び採用</Num>
    <BigMeter s={s}/><Stamp s={s}/>
    <Flag s={s} a={st(1)} b={en(3)+0.3} code="us" name="アメリカ" what="AIを理由にした人員削減"/>
    <Flag s={s} a={st(8)} b={en(11)+0.4} code="se" name="スウェーデン" what="クラーナ（後払い決済の会社）"/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.7) 100%)',pointerEvents:'none'}}/>
    <Grain f={f}/>
    <Sub s={s}/>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`e6p/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.6),cl((s-(RANK_DUR/FPS-1.2))/1.0))}}/>
  </AbsoluteFill>;};
const CK=[10.5,53.5];
export const RANK_CHECK=CK.length;
export const RankCheck:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CK[f]*FPS)} layout="none"><RankProto/></Sequence>;};
