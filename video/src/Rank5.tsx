// 6本目 冒頭5分版：ランキングパターン（OP〜10位〜9位〜8位）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Audio,staticFile,Sequence,OffthreadVideo} from 'remotion';
import {Grain} from './LS';
import {FLAG} from './LSF';

const FPS=30;const GAP=14;const LEAD=0.6;
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP",serif';const SANS='"Noto Sans CJK JP",sans-serif';
const GOLD='#d9b46a';const RED='#e2554a';
export const T5=[
'2026年。アメリカで、AIを理由に削られた仕事は、たった5か月で、8万7千人分。',
'去年1年分を、もう超えました。',
'これは予言ではありません。もう、起きていることです。',
'今日は、AIに消されていく仕事を、10位から順に発表します。',
'最後まで見ると、あなたの仕事が何位なのか、分かるかもしれません。',
'AIに消される仕事ランキング。',
'第10位。コールセンター。',
'アメリカのセールスフォースは、客対応の担当者を、9000人から5000人に減らしました。',
'社長はこう言いました。「人の頭数が、そんなに要らなくなった」。',
'いまでは、客との会話の半分を、AIがこなしています。',
'一方、スウェーデンのクラーナは、AIが700人分の客対応をこなしていると発表しました。',
'ところが、その1年あまり後。社長は、こう認めます。「質が下がった」。',
'そして、人間をまた雇い始めました。',
'減らした会社と、戻した会社。第10位は、まだ「消えかけ」です。',
'第9位。翻訳・通訳。',
'マイクロソフトの研究チームは、20万件のAIとの会話を調べ、AIが一番役に立っている仕事を並べました。',
'1位は、通訳と翻訳でした。',
'2位は歴史家。ほかにも、作家、客対応、ラジオのDJまで、事務所でする「言葉の仕事」が上位を占めました。',
'ただ、研究者本人は、こう付け加えています。「この表は、AIに奪われる仕事の一覧ではない」。',
'でも、実際に消え始めた例もあります。語学アプリのデュオリンゴです。',
'2024年の初め、デュオリンゴは、外部に頼んでいた人たちのおよそ1割との契約を切りました。AIで教材を作れるようになったからです。',
'最初の100コースを作るのに12年かかった。それがAIを使うと、1年でおよそ150コース。',
'社長は、AIに任せられる仕事には、外部の人を少しずつ使わなくしていく、と宣言しました。',
'ネットの仕事紹介サイトでも、翻訳や文章の依頼は、ChatGPTが出たあと、本来の伸びと比べて2割から5割も減ったという研究があります。',
'AIが役に立つ仕事と、AIに消される仕事は、同じではありません。',
'でも、役に立ちすぎると、人を雇う理由は、少しずつ減っていきます。第9位、消える度は4つ。',
'第8位。人事の事務。',
'IBMは、社員からの問い合わせに答えるAIを作り、およそ200人分の人事の仕事を置き換えました。',
'休みの申請や、給料の質問。決まった手続きの94%は、もうAIが処理しています。',
'ところが社長は、こう言います。「会社全体の社員数は、むしろ増えた」。',
'浮いたお金で、プログラマーや営業など、人と向き合う仕事を増やしたからです。',
'消えたのは「人事の人」ではなく、「人事の繰り返し作業」でした。第8位、消える度は3つ。',
'第7位。銀行の事務。',
'ここから、日本の話です。',
'みずほフィナンシャルグループは、10年かけて、事務の仕事およそ5千人分をAIに任せる計画を発表しました。',
'ところが、発表文には、こう書かれていました。「人員削減ではない」。',
'日本の会社は、クビにしない。代わりに、別の部署へ移します。事務から、営業や、お客さんの相談の仕事へ。',
'人手不足の日本では、AIは「人を減らす道具」ではなく、「足りない人を埋める道具」になりやすいのです。',
'ただし、その異動を、あなたが望むかどうかは別の話です。第7位、消える度は3つ。',
];
const DUR=[8.345,3.12,4.374,5.059,5.651,2.818,2.517,6.708,5.291,4.722,7.044,6.568,3.585,5.802,3.167,8.728,3.167,9.506,7.729,5.686,10.551,7.904,7.857,11.143,5.941,8.089,2.818,8.02,7.88,5.628,5.953,7.567,2.609,2.83,8.159,5.872,9.088,7.509,7.509];
// 順位見出しの前は少し間をあける
const PRE:{[k:number]:number}={7:0.5,15:0.9,27:0.9,33:0.9};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const R5_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.2)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T5[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));

// 実写（暗め・ゆっくりズーム）
const C=(k:string,i:number,j:number,dir='e6s'):[string,number,number]=>[`${dir}/${k}`,st(i)-0.2,en(j)+0.3];
const CLIPS:[string,number,number][]=[
  ['e6s/night',0,en(1)+0.3],C('empty',2,2),C('box',3,3),
  C('call',7,10),C('sto',11,11,'e6s'),C('call',12,14),
  C('law',15,15,'e5s'),C('srv',16,19,'e5s'),C('phone',20,23,'e5s'),C('resume',24,24,'e5s'),['e5s/law',st(25)-0.2,en(26)+1.0],
  C('empty',27,27),C('resume',28,29,'e5s'),C('night',30,31),['e6s/empty',st(32)-0.2,en(32)+1.0],
  C('night',33,33),C('torii',34,34,'e5s'),C('empty',35,36),C('box',37,37),['e6s/night',st(38)-0.2,en(39)+1.0],
];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([k,a,b],n)=>{if(s<a-0.05||s>b+0.05)return null;const op=fo(s,a,b,0.6,0.7);const z=1.03+0.07*cl((s-a)/(b-a));
  return <AbsoluteFill key={n} style={{opacity:op}}><AbsoluteFill style={{transform:`scale(${z})`}}><Sequence from={Math.round(a*FPS)} layout="none"><OffthreadVideo src={staticFile(`${k}.mp4`)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.5) contrast(1.12) brightness(.5) sepia(.12)'}}/></Sequence></AbsoluteFill><AbsoluteFill style={{background:'linear-gradient(rgba(5,7,12,.45),rgba(5,7,12,.2) 40%,rgba(5,7,12,.65))'}}/></AbsoluteFill>;})}</>;

const Flag:React.FC<{s:number,a:number,b:number,code:string,name:string,what:string}>=({s,a,b,code,name,what})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18,opacity:o}}><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)'}}>{FLAG[code]}</svg><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>{name}</div><div style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',letterSpacing:2,marginTop:8}}>{what}</div></div></div>;};

const Head:React.FC<{t?:string}>=({t})=>t?<div style={{fontFamily:SANS,fontWeight:500,fontSize:32,color:'#d8dce6',letterSpacing:2,marginBottom:12,textShadow:'0 2px 10px rgba(0,0,0,.9)'}}>{t}</div>:null;
const Src:React.FC<{t?:string}>=({t})=>t?<div style={{fontFamily:SANS,fontSize:22,color:'#9aa3b5',letterSpacing:2,marginTop:14,textShadow:'0 2px 8px rgba(0,0,0,.9)'}}>出典：{t}</div>:null;
const Num:React.FC<any>=({s,a,b,x=960,y=440,size=150,color='#f2f2f2',children,head,sub})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t={head}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color,letterSpacing:2,textShadow:'0 2px 22px rgba(0,0,0,.8)',lineHeight:1.1}}>{children}</div><Src t={sub}/></div>;};
const Quote:React.FC<any>=({s,a,b,who,children,src,size=110,en})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',marginBottom:14}}>{who}</div>{en&&<div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:40,color:'#aab2c2',marginBottom:10}}>“{en}”</div>}<div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color:'#f2f2f2',textShadow:'0 2px 22px rgba(0,0,0,.8)'}}>{children}</div><Src t={src}/></div>;};

// カウンター・比較バー（冒頭）
const Counter:React.FC<{s:number}>=({s})=>{const a=at(1,'たった')-0.3,b=en(1)+0.25;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/2.2);const v=Math.round(87714*k);
  return <Num s={s} a={a} b={b} y={430} size={170} head="AIを理由にした人員削減（アメリカ）" sub="Challenger, Gray & Christmas（2026年1〜5月）">{v.toLocaleString()}<span style={{fontSize:70}}> 人</span></Num>;};
const Bars:React.FC<{s:number}>=({s})=>{const a=st(2)-0.1,b=en(2)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/1.4);const W=900;
  const row=(lab:string,v:number,c:string,y:number)=><div style={{position:'absolute',left:0,top:y,width:1300}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',marginBottom:10}}>{lab}</div><div style={{display:'flex',alignItems:'center',gap:20}}><div style={{width:W*v/87714*k,height:34,background:c}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2'}}>{Math.round(v*k).toLocaleString()}人</div></div></div>;
  return <div style={{position:'absolute',left:430,top:300,opacity:o,transform:'scale(1.25)',transformOrigin:'left top'}}><div style={{fontFamily:SANS,fontWeight:500,fontSize:32,color:'#e6e8ee',marginBottom:30}}>AIを理由にした人員削減（アメリカ）</div>{row('2025年（1年間）',54836,'#6d7484',80)}{row('2026年（1〜5月だけ）',87714,RED,200)}<div style={{position:'absolute',top:330,fontFamily:SANS,fontSize:20,color:'#8a93a6'}}>出典：Challenger, Gray & Christmas</div></div>;};

// ランキング表
const Board:React.FC<{s:number}>=({s})=>{const a=st(4)-0.1,b=en(5)+0.3;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,background:'radial-gradient(ellipse at 50% 40%,#141a26 0%,#05070c 70%)'}}><div style={{position:'absolute',left:500,top:110,width:920}}>
    {Array.from({length:10},(_,i)=>{const rank=10-i;const ap=st(4)+0.25*i;const ro=cl((s-ap)/0.4);const isOne=rank===1;const g0=at(5,'あなた');const glow=isOne&&s>g0?0.5+0.5*Math.sin((s-g0)*5):0;
      return <div key={i} style={{display:'flex',alignItems:'center',gap:28,height:76,borderBottom:'1px solid #232a38',opacity:ro,transform:`translateX(${(1-ro)*-24}px)`}}><div style={{width:120,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:52,color:isOne?RED:GOLD}}>{rank}<span style={{fontSize:26}}>位</span></div><div style={{flex:1,height:40,background:isOne?`rgba(226,85,74,${0.25+0.35*glow})`:'#1b2130'}}/><div style={{width:220,whiteSpace:'nowrap',fontFamily:SANS,fontSize:26,color:'#e9b0a8'}}>{isOne&&s>g0?'あなたの仕事？':''}</div></div>;})}
  </div></AbsoluteFill>;};
const Title:React.FC<{s:number}>=({s})=>{const a=st(6)-0.2,b=en(6)+0.4;const o=fo(s,a,b,0.5,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center'}}><div style={{fontFamily:MONO,fontSize:22,color:'#8a93a6',letterSpacing:10,marginBottom:26}}>RANKING 2026</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:96,color:'#f2f2f2',letterSpacing:8}}>AIに<span style={{color:RED}}>消される</span>仕事</div><div style={{height:2,width:640*k,background:GOLD,margin:'26px auto'}}/><div style={{fontFamily:SERIF,fontWeight:600,fontSize:58,color:GOLD,letterSpacing:20}}>ランキング</div><div style={{fontFamily:SANS,fontSize:22,color:'#8a93a6',marginTop:24,letterSpacing:3}}>すべて実例と数字つき</div></div></AbsoluteFill>;};

// 順位セクション：大見出し→右上バッジ（消える度つき）
type Sec={rank:number,name:string,i:number,j:number,dots:(s:number)=>number};
const SECS:Sec[]=[
  {rank:10,name:'コールセンター',i:7,j:14,dots:s=>s<at(14,'第10位')?4:2},
  {rank:9,name:'翻訳・通訳',i:15,j:26,dots:s=>s<at(26,'消える度')?0:4},
  {rank:8,name:'人事の事務',i:27,j:32,dots:s=>s<at(32,'消える度')?0:3},
  {rank:7,name:'銀行の事務',i:33,j:39,dots:s=>s<at(39,'消える度')?0:3},
];
const Dots:React.FC<{n:number,size:number}>=({n,size})=><>{Array.from({length:5},(_,i)=><div key={i} style={{width:size,height:size,borderRadius:size/2,background:i<n?RED:'#2a3040',border:'2px solid #3a4050'}}/>)}</>;
const RankHead:React.FC<{s:number,c:Sec}>=({s,c})=>{const a=st(c.i)-0.3,b=en(c.j)+0.6;if(s<a||s>b)return null;const big=s<en(c.i)+0.3;const k=ease((s-a)/0.8);const o=fo(s,a,b,0.4,0.6);
  if(big) return <AbsoluteFill style={{background:`rgba(5,7,12,${0.55*o})`}}><div style={{position:'absolute',left:'50%',top:'44%',transform:`translate(-50%,-50%) scale(${1.15-0.15*k})`,opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SANS,fontSize:34,color:'#aab2c2',letterSpacing:14,marginBottom:6}}>第</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:300,color:GOLD,lineHeight:1,textShadow:'0 4px 40px rgba(0,0,0,.8)'}}>{c.rank}<span style={{fontSize:110}}>位</span></div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:'#f2f2f2',letterSpacing:10,marginTop:10,textShadow:'0 2px 24px rgba(0,0,0,.9)'}}>{c.name}</div></div></AbsoluteFill>;
  const mo=cl((s-en(c.i)-0.3)/0.5);const n=c.dots(s);
  return <div style={{position:'absolute',right:70,top:60,textAlign:'right',opacity:o*mo,whiteSpace:'nowrap'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:GOLD,lineHeight:1}}>{c.rank}<span style={{fontSize:30}}>位</span> <span style={{fontSize:40,color:'#f2f2f2'}}>{c.name}</span></div><div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:10,marginTop:14}}><span style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',marginRight:6}}>消える度</span>{n>0?<Dots n={n} size={26}/>:<span style={{fontFamily:SANS,fontSize:24,color:'#6d7484'}}>？</span>}</div></div>;};
// 中央の大きな消える度
const BigMeter:React.FC<{s:number,a:number,b:number,from:number,to:number,drop:number}>=({s,a,b,from,to,drop})=>{const o=fo(s,a,b,0.4,0.3);if(o<=0)return null;const d=cl((s-drop)/0.6);
  return <div style={{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:34,color:'#d8dce6',marginBottom:22}}>消える度</div><div style={{display:'flex',gap:26,justifyContent:'center'}}>{Array.from({length:5},(_,i)=>{const lit=i<to?1:(i<from?1-d:0);return <div key={i} style={{width:70,height:70,borderRadius:35,background:lit>0?`rgba(226,85,74,${lit})`:'#2a3040',border:'2px solid #3a4050'}}/>;})}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:'#f2f2f2',marginTop:24,opacity:cl((s-drop-0.2)/0.4)}}>{to} <span style={{fontSize:34,color:'#aab2c2'}}>/ 5</span></div></div>;};
const Stamp:React.FC<{s:number,a:number,b:number,t:string}>=({s,a,b,t})=>{if(s<a||s>b)return null;const k=cl((s-a)/0.25);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:`translate(-50%,-50%) rotate(-8deg) scale(${1.6-0.6*k})`,opacity:k*fo(s,a,b,0.01,0.5),border:`8px solid ${RED}`,padding:'10px 40px',fontFamily:SERIF,fontWeight:700,fontSize:120,color:RED,letterSpacing:12,whiteSpace:'nowrap'}}>{t}</div>;};

// 9000→5000
const Shrink:React.FC<{s:number}>=({s})=>{const a=at(8,'客対応')-0.2,b=en(8)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-at(8,'5000')+0.3)/1.0);const v=Math.round(9000-4000*k);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="セールスフォースの客対応の担当者"/><div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:40}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:130,color:'#8a93a6',textDecoration:k>0.95?'line-through':'none'}}>9,000</div><div style={{fontFamily:SERIF,fontSize:80,color:GOLD,opacity:cl(k*3)}}>→</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:150,color:RED,opacity:cl(k*3)}}>{v.toLocaleString()}<span style={{fontSize:60}}>人</span></div></div><Src t="ベニオフCEOのポッドキャスト発言（2025年9月）"/></div>;};
// AI 50% / 人間 50%
const Half:React.FC<{s:number}>=({s})=>{const a=st(10)-0.1,b=en(10)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',width:1100}}><Head t="セールスフォースの客との会話、誰がこなす？"/><div style={{display:'flex',height:110,marginTop:20}}><div style={{width:`${50*k}%`,background:RED,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#fff'}}>{k>0.6?'AI 50%':''}</div><div style={{flex:1,background:'#3a4152',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#e6e8ee'}}>人間 50%</div></div><Src t="セールスフォース・ベニオフCEO（2025年）"/></div>;};
// マイクロソフトの表
const MSLIST=['通訳・翻訳','歴史家','作家','客対応','ラジオのDJ'];
const MsTable:React.FC<{s:number}>=({s})=>{const a=st(17)-0.2,b=en(18)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'46%',transform:'translate(-50%,-50%)',opacity:o,width:900,whiteSpace:'nowrap'}}><Head t="AIが役に立っている仕事（上位の例）"/>{MSLIST.map((t,i)=>{const ap=i===0?st(17):i===1?st(18):at(18,['','','作家','客対応','ラジオ'][i]);const ro=cl((s-ap+0.1)/0.35);
    return <div key={i} style={{display:'flex',alignItems:'center',gap:30,height:84,borderBottom:'1px solid #2a3142',opacity:ro,background:i===0?'rgba(226,85,74,.18)':'transparent'}}><div style={{width:130,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:48,color:i===0?RED:GOLD}}>{i<2?`${i+1}位`:'…'}</div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:48,color:'#f2f2f2'}}>{t}</div></div>;})}<Src t="Microsoft Research（Tomlinsonほか・2025年）"/></div>;};
// 100コース/12年 vs 150/1年
const Speed:React.FC<{s:number}>=({s})=>{const a=st(22)-0.1,b=en(22)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k2=cl((s-at(22,'それが'))/0.5);
  const box=(top:string,big:string,unit:string,c:string,op:number)=><div style={{width:560,opacity:op,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:'#c9ccd4'}}>{top}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:140,color:c,lineHeight:1.15}}>{big}<span style={{fontSize:50}}>{unit}</span></div></div>;
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="デュオリンゴの教材（コース）づくり"/><div style={{display:'flex',alignItems:'center',gap:30,marginTop:10}}>{box('人の手で','12','年 → 100コース','#aab2c2',1)}{box('AIを使うと','1','年 → 約150コース',RED,k2)}</div><Src t="デュオリンゴ発表（2025年4月）"/></div>;};
// 2〜5割減
const Drop:React.FC<{s:number}>=({s})=>{const a=at(24,'翻訳')-0.2,b=en(24)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <Num s={s} a={a} b={b} size={170} color={RED} head="翻訳・文章の仕事の依頼（本来の伸びと比べて）" sub="Hui, Reshef, Zhou（2024）／オックスフォード大ほかの研究">−20〜50<span style={{fontSize:80}}>%</span></Num>;};
// 役に立つ ≠ 消される
const NotEq:React.FC<{s:number}>=({s})=>{const a=st(25)-0.1,b=at(26,'第9位')-0.2;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-st(26))/0.6);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',fontFamily:SERIF,fontWeight:700,fontSize:96,color:'#f2f2f2'}}>AIが<span style={{color:GOLD}}>役に立つ</span> <span style={{color:k>0.5?RED:'#aab2c2'}}>{k>0.5?'→':'≠'}</span> AIに<span style={{color:RED}}>消される</span><div style={{fontFamily:SANS,fontWeight:400,fontSize:34,color:'#c9ccd4',marginTop:30,opacity:k}}>役に立ちすぎると、人を雇う理由が減っていく</div></div>;};
// 消えたのは
const Gone:React.FC<{s:number}>=({s})=>{const a=st(32)-0.1,b=at(32,'第8位')-0.2;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-at(32,'ではなく'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#8a93a6',textDecoration:k>0.5?'line-through':'none'}}>人事の「人」</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:96,color:RED,marginTop:20,opacity:k}}>人事の「繰り返し作業」</div></div>;};
// 事務→営業・相談
const Move:React.FC<{s:number}>=({s})=>{const a=at(37,'代わりに')-0.2,b=en(37)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-at(37,'事務から'))/0.8);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="クビにせず、別の部署へ"/><div style={{display:'flex',alignItems:'center',gap:40,justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:110,color:'#8a93a6'}}>事務</div><div style={{width:220*k,height:6,background:GOLD,position:'relative'}}><div style={{position:'absolute',right:-14,top:-13,width:0,height:0,borderTop:'16px solid transparent',borderBottom:'16px solid transparent',borderLeft:`26px solid ${GOLD}`,opacity:k}}/></div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:110,color:'#f2f2f2',opacity:k}}>営業・相談</div></div></div>;};
// 人を減らす道具 → 足りない人を埋める道具
const Tool:React.FC<{s:number}>=({s})=>{const a=st(38)+0.3,b=en(38)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-at(38,'「足りない'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:'44%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="人手不足の日本では、AIは…"/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#8a93a6',textDecoration:k>0.5?'line-through':'none'}}>人を減らす道具</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:GOLD,marginTop:18,opacity:k}}>足りない人を埋める道具</div></div>;};
// 次へ
const Next:React.FC<{s:number}>=({s})=>{const a=en(39)+0.9,b=R5_DUR/FPS;const o=fo(s,a,b,0.5,0.6);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:72,color:GOLD,letterSpacing:10}}>次は 第6位</div><div style={{fontFamily:SANS,fontSize:26,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作はここまで）</div></AbsoluteFill>;};

const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||i===5||i===6||i===14||i===26||i===32)return null;const tx=T5[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:110,textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:42,color:'#e9ecf2',letterSpacing:3,textShadow:'0 2px 12px rgba(0,0,0,.95)'}}>{show}</div>;};

export const Rank5:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;
  return <AbsoluteFill style={{background:'#05070c'}}>
    <Clips s={s}/>
    {/* OP */}
    <Counter s={s}/><Bars s={s}/>
    <Board s={s}/><Title s={s}/>
    <Flag s={s} a={st(1)} b={en(3)+0.3} code="us" name="アメリカ" what="AIを理由にした人員削減"/>
    {/* 10位 */}
    <Flag s={s} a={st(8)} b={en(10)+0.3} code="us" name="アメリカ" what="セールスフォース（客の管理ソフトの会社）"/>
    <Shrink s={s}/>
    <Quote s={s} a={at(9,'「')-0.1} b={en(9)+0.3} who="セールスフォースのマーク・ベニオフCEO" en="I need less heads" size={84} src="ポッドキャスト出演時の発言（2025年9月）">「人の頭数が、そんなに要らなくなった」</Quote>
    <Half s={s}/>
    <Flag s={s} a={st(11)} b={en(14)+0.4} code="se" name="スウェーデン" what="クラーナ（後払い決済の会社）"/>
    <Num s={s} a={at(11,'AIが')} b={en(11)+0.2} size={170} head="AIがこなした客対応" sub="クラーナ発表（2024年2月）">700<span style={{fontSize:80}}>人分</span></Num>
    <Quote s={s} a={at(12,'「')-0.1} b={en(12)+0.3} who="クラーナの社長" size={120} src="ブルームバーグの取材（2025年5月）">「質が下がった」</Quote>
    <Num s={s} a={st(13)} b={en(13)+0.2} size={96} head="クラーナ・2025年" sub="ブルームバーグほか">人間の担当者を、再び採用</Num>
    <Num s={s} a={st(14)-0.1} b={at(14,'第10位')-0.1} size={84} head="コールセンターの今">減らした会社 <span style={{color:GOLD}}>と</span> 戻した会社</Num>
    <BigMeter s={s} a={at(14,'第10位')-0.1} b={at(14,'消えかけ')+0.1} from={4} to={2} drop={at(14,'まだ')}/>
    <Stamp s={s} a={at(14,'消えかけ')-0.1} b={en(14)+0.8} t="消えかけ"/>
    {/* 9位 */}
    <Flag s={s} a={st(16)} b={en(19)+0.3} code="us" name="アメリカ" what="マイクロソフトの研究チーム"/>
    <Num s={s} a={at(16,'20万')-0.2} b={en(16)+0.2} size={170} head="調べた、AIとの会話" sub="Microsoft Research（Tomlinsonほか・2025年）">20<span style={{fontSize:90}}>万件</span></Num>
    <MsTable s={s}/>
    <Quote s={s} a={at(19,'「')-0.1} b={en(19)+0.3} who="研究者 キラン・トムリンソン" size={72} src="Microsoft Research（2025年）">「この表は、AIに奪われる<br/>仕事の一覧ではない」</Quote>
    <Flag s={s} a={st(20)} b={en(23)+0.3} code="us" name="アメリカ" what="デュオリンゴ（語学アプリの会社）"/>
    <Num s={s} a={at(20,'語学アプリ')-0.2} b={en(20)+0.2} size={110} head="語学アプリ">デュオリンゴ</Num>
    <Num s={s} a={st(21)} b={en(21)+0.2} size={130} head="外部に頼んでいた人との契約を終了（2024年初め）" sub="デュオリンゴの説明（各紙報道・2024年1月）">約<span style={{color:RED}}>1割</span></Num>
    <Speed s={s}/>
    <Quote s={s} a={st(23)} b={en(23)+0.3} who="ルイス・フォン・アーン社長の社内メモ" en="AI-first" size={64} src="デュオリンゴ社内メモ（2025年4月）">「AIに任せられる仕事には、<br/>外部の人を少しずつ使わなくしていく」</Quote>
    <Drop s={s}/>
    <NotEq s={s}/>
    <BigMeter s={s} a={at(26,'第9位')-0.1} b={en(26)+0.8} from={0} to={4} drop={at(26,'4つ')-0.4}/>
    {/* 8位 */}
    <Flag s={s} a={st(28)} b={en(31)+0.3} code="us" name="アメリカ" what="IBM（コンピューターの会社）"/>
    <Num s={s} a={at(28,'およそ')-0.2} b={en(28)+0.2} size={170} head="AIが置き換えた人事の仕事" sub="IBMクリシュナCEO（WSJ・2025年5月）">約200<span style={{fontSize:80}}>人分</span></Num>
    <Num s={s} a={at(29,'決まった')-0.2} b={en(29)+0.2} size={200} color={RED} head="決まった人事の手続きを、AIが処理" sub="IBM発表（社内の人事AI「AskHR」）">94<span style={{fontSize:90}}>%</span></Num>
    <Quote s={s} a={at(30,'「')-0.1} b={en(30)+0.3} who="IBMのアービンド・クリシュナCEO" size={84} src="WSJの取材（2025年5月）">「会社全体の社員数は、<br/>むしろ増えた」</Quote>
    <Num s={s} a={st(31)} b={en(31)+0.2} size={84} head="浮いたお金で増やした仕事" sub="IBMクリシュナCEO（WSJ・2025年5月）">プログラマー ・ 営業</Num>
    <Gone s={s}/>
    <BigMeter s={s} a={at(32,'第8位')-0.1} b={en(32)+0.8} from={0} to={3} drop={at(32,'3つ')-0.4}/>
    {/* 7位 */}
    <Flag s={s} a={st(34)-0.2} b={en(39)+0.4} code="jp" name="日本" what="みずほフィナンシャルグループ（銀行）"/>
    <Num s={s} a={st(34)} b={en(34)+0.2} size={130}>ここから、<span style={{color:RED}}>日本</span></Num>
    <Num s={s} a={at(35,'事務')-0.2} b={en(35)+0.2} size={170} head="AIに任せる事務の仕事（10年かけて）" sub="みずほFGの計画（ブルームバーグ・2026年2月）">約5,000<span style={{fontSize:80}}>人分</span></Num>
    <Quote s={s} a={at(36,'「')-0.1} b={en(36)+0.3} who="みずほの発表" size={120} src="ブルームバーグ（2026年2月）">「人員削減ではない」</Quote>
    <Move s={s}/>
    <Tool s={s}/>
    <BigMeter s={s} a={at(39,'第7位')-0.1} b={en(39)+0.8} from={0} to={3} drop={at(39,'3つ')-0.4}/>
    {SECS.map(c=><RankHead key={c.rank} s={s} c={c}/>)}
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.7) 100%)',pointerEvents:'none'}}/>
    <Grain f={f}/>
    <Sub s={s}/>
    <Next s={s}/>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`e6p5/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.6),cl((s-(R5_DUR/FPS-0.8))/0.7))}}/>
  </AbsoluteFill>;};
// チェック用：各行の中盤＋要所
const CK5=[...ST.map((t,i)=>t+DUR[i]*0.6),at(14,'消えかけ')+0.3,at(26,'4つ'),at(32,'3つ'),at(39,'3つ'),en(39)+2];
export const R5_CHECK=CK5.length;
export const Rank5Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CK5[f]*FPS)} layout="none"><Rank5/></Sequence>;};
