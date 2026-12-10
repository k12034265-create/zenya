// ep21「AIが5時間で見つけた"誰も知らない星"」本編（台本v1の61行・約8分24秒）
// 1〜14行は試作（Ep21Proto の World・DomeIn）を続けて使い、15行からは章ごとの場面（Ep21Chapters）。
// 画面の割合は3通り：情景（3Dだけ）／解説（3D6割＋右の図4割、右をぼかす）／細かいデータ（図だけ全画面、3Dを強くぼかす）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition} from 'remotion';
import T from './timeline.json';
import {FPS,LN,S,ez,World,DomeIn,paper,SUBC,COL,io,Veil,Hook,Timer,Bubbles,Shelf,StackNote,subAt,lineAt,SRC,KIND as KIND0,LINT,NAVY} from './Ep21Proto';
import {SnowHill,ChileTop,Archive,HealthTown,Ruins,Queue,HomeClean,Ending} from './Ep21Chapters';
import {DateTag,PersonCard,PaperCard,KindLine,Sub,FACT} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const EP21_DUR=Math.ceil(T.total*FPS);
const RED='#d9604f';
// ---- 事実と予測の区別（左下の帯）。出典は短く ----
const A26='Anthropic（2026年12月8日）';
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={...KIND0,
  11:{kind:'fact',src:A26},12:{kind:'fact',src:A26+'・冥王星はNASA'},13:{kind:'fact',src:A26+'・MITの名前は「TESS TNO-2」'},14:{kind:'fact',src:'まだ準惑星の「候補」で、正式には認められていない'},
  15:null,16:{kind:'fact',src:'冥王星の発見（1930年、ローウェル天文台）'},17:{kind:'fact',src:'ブリンク・コンパレーター'},18:{kind:'fact',src:'1914年の写真に写っていた'},
  19:{kind:'fact',src:'2026 ED138（ルービン天文台の候補）・Murtagh ほか 2026（arXiv）'},20:{kind:'fact',src:'Scientific American 2014年3月号'},21:{kind:'fact',src:'ルービン天文台の候補・TESS TNO-2・アマチュア3人の約590kmの候補'},
  22:{kind:'meta'},23:{kind:'fact',src:'Rubin Observatory'},24:{kind:'pred',src:'試算：パソコン1台＝1テラバイトとして'},25:null,26:{kind:'fact',src:'Harvard CfA DASCH（1885〜1992年の乾板）'},
  27:{kind:'fact',src:'NASA（2017年12月14日）ケプラー90i'},28:{kind:'pred',src:'ホルマンほか 2026（arXiv）'},29:{kind:'pred',src:'ホルマンほか 2026（天の川の帯はまだ調べていない）'},30:{kind:'pred',src:'このチャンネルの見立て（Anthropicの報告の結びをもとに）'},
  31:null,32:null,33:{kind:'fact',src:'Google Research（2018年）'},34:{kind:'fact',src:'Google Research（2018年）'},35:{kind:'fact',src:'Google Research（2018年）'},
  36:{kind:'fact',src:'世界経済フォーラム／マイクロソフト（2023年）'},37:{kind:'pred',src:'CBS『60 Minutes』（2025年4月）'},38:{kind:'pred',src:'このチャンネルの見立て'},39:{kind:'pred',src:'このチャンネルの見立て（Google 2018・ハサビス 2025をもとに）'},
  40:null,41:{kind:'fact',src:'ヘルクラネウムの巻物（西暦79年）'},42:{kind:'fact',src:'ベスビオ・チャレンジ（2023年）'},43:{kind:'fact',src:'ベスビオ・チャレンジ（2024年2月）'},44:{kind:'fact',src:'無傷に近い巻物は約280巻'},
  45:{kind:'fact',src:'線文字A（1900年ごろ発掘、いまも未解読）'},46:{kind:'pred',src:'このチャンネルの見立て'},
  47:null,48:{kind:'fact',src:A26},49:{kind:'pred',src:'このチャンネルの見立て'},50:{kind:'pred',src:'このチャンネルの見立て'},51:null,
  52:null,53:null,54:null,55:{kind:'pred',src:'このチャンネルの見立て'},56:{kind:'pred',src:'このチャンネルの見立て'},57:null,
  58:null,59:{kind:'pred',src:'このチャンネルの見立て'},60:null,61:null};

// ---- 2Dの札 ----
const Card:React.FC<{t:number,top?:number,left?:number,width?:number,children:any}>=({t,top=230,left=COL.left,width=COL.width,children})=>{const a=io(t,10);
  return <div style={{position:'absolute',left,width,top,opacity:a,transform:`translateX(${(1-a)*24}px)`}}><div style={{...paper({padding:'22px 32px'})}}>{children}</div></div>;};
const Big:React.FC<{c?:string,s?:number,children:any}>=({c=NAVY,s=64,children})=><div style={{fontSize:s,fontWeight:900,lineHeight:1.18,color:c}}>{children}</div>;
const Small:React.FC<{children:any,c?:string}>=({children,c=SUBC})=><div style={{fontSize:28,fontWeight:700,color:c,marginTop:8,lineHeight:1.35}}>{children}</div>;
const Head:React.FC<{children:any}>=({children})=><div style={{fontSize:30,fontWeight:900,color:SUBC,marginBottom:6}}>{children}</div>;
const count=(t:number,to:number,d:number)=>Math.round(to*Math.min(1,Math.max(0,t/d))**0.6);

// 章の見出し（中央、約2.4秒）
const Chapter:React.FC<{t:number,no:string,title:string}>=({t,no,title})=>{const a=io(t,8)*(1-io(t-62,10));if(a<=0)return null;
  return <AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{opacity:a,transform:`scale(${0.94+0.06*a})`,...paper({padding:'26px 60px',textAlign:'center'})}}>
    <div style={{fontSize:34,fontWeight:900,color:RED}}>{no}</div><div style={{fontSize:72,fontWeight:900}}>{title}</div></div></AbsoluteFill>;};
// 11行：ずらし方の数
const Counter:React.FC<{t:number}>=({t})=><Card t={t}><Head>1つの区画で試した、ずらし方</Head><Big s={110} c={RED}>{count(t-6,25000,90).toLocaleString()}<span style={{fontSize:50,color:NAVY}}>通り</span></Big><Small>重なって明るくなる点を探す</Small></Card>;
// 12行：大きさ比べ→軌道
const SizeCmp:React.FC<{t:number}>=({t})=>{const b=io(t-14,12);return <Card t={t}><Head>大きさ比べ（直径）</Head>
  <div style={{display:'flex',alignItems:'flex-end',gap:44,height:260,marginTop:8}}>
    <div style={{textAlign:'center'}}><div style={{width:230,height:230,borderRadius:'50%',background:'radial-gradient(circle at 35% 30%,#e8d9c4,#a98d74)'}}/><div style={{fontSize:30,fontWeight:900,marginTop:6}}>冥王星 2,377km</div></div>
    <div style={{textAlign:'center',opacity:b}}><div style={{width:78,height:78,borderRadius:'50%',margin:'0 auto',background:'radial-gradient(circle at 35% 30%,#ffd08a,#e07a2a)'}}/><div style={{fontSize:30,fontWeight:900,marginTop:6,color:RED}}>新しい星<br/>700〜900km</div></div>
  </div><Small>冥王星の約3分の1</Small></Card>;};
const Orbit:React.FC<{t:number}>=({t})=>{const k=io(t-6,40);return <Card t={t}><Head>太陽から最も遠いとき</Head>
  <svg width={630} height={300} viewBox="0 0 630 300"><circle cx={90} cy={150} r={16} fill="#f2b84a"/>
    <ellipse cx={210} cy={150} rx={140} ry={70} fill="none" stroke="#9fb3c8" strokeWidth={4}/><text x={330} y={95} fontSize={26} fontWeight={800} fill={SUBC}>冥王星</text>
    <ellipse cx={340} cy={150} rx={270} ry={110} fill="none" stroke={RED} strokeWidth={5} strokeDasharray={`${k*1400} 1400`}/><circle cx={610} cy={150} r={11} fill="#e07a2a" opacity={k}/>
    <text x={430} y={290} fontSize={28} fontWeight={900} fill={RED} opacity={k}>冥王星のほぼ2倍の距離</text></svg></Card>;};
const Subaru:React.FC<{t:number}>=({t})=>{const k=io(t-12,10);return <Card t={t}><Head>すばる望遠鏡（2019年）の写真</Head>
  <div style={{position:'relative',width:620,height:280,borderRadius:10,background:'#121b30',overflow:'hidden'}}>
    {Array.from({length:70},(_,i)=><div key={i} style={{position:'absolute',left:(i*97)%610,top:(i*53)%270,width:i%9?3:5,height:i%9?3:5,borderRadius:3,background:'#e9eefc',opacity:0.5+((i*7)%5)/10}}/>)}
    <div style={{position:'absolute',left:372,top:126,width:8,height:8,borderRadius:4,background:'#ffcf8a'}}/>
    <div style={{position:'absolute',left:346,top:100,width:60,height:60,borderRadius:'50%',border:`4px solid ${RED}`,opacity:k,transform:`scale(${1.6-0.6*k})`}}/></div>
  <Small>予測した場所に、ちゃんと写っていた。MITの記録と合わせて、軌道の正確さは約4倍</Small></Card>;};
// 15・18行：クイズ
const Quiz:React.FC<{t:number,ans:boolean}>=({t,ans})=><Card t={t} top={190}><Head>クイズ</Head><Big s={44}>冥王星は、見つかる何年前から写真に写っていた？</Big>
  <div style={{marginTop:14}}>{['A　1年','B　16年','C　50年'].map((o,i)=>{const hit=ans&&i===1;return <div key={i} style={{fontSize:44,fontWeight:900,padding:'8px 18px',marginTop:8,borderRadius:12,background:hit?'#f2c14e':'rgba(255,255,255,.5)',color:hit?NAVY:ans?'#8a97ad':NAVY}}>{o}{hit&&'　正解'}</div>;})}</div></Card>;
const YearLine:React.FC<{t:number,a:string,b:string,la:string,lb:string,mid?:string}>=({t,a,b,la,lb,mid})=>{const k=io(t-8,30);return <Card t={t} top={300}>
  <div style={{position:'relative',height:240}}>
    <div style={{position:'absolute',left:40,right:40,top:70,height:8,borderRadius:4,background:'#c9d3e0'}}/><div style={{position:'absolute',left:40,width:`${k*86}%`,top:70,height:8,borderRadius:4,background:RED}}/>
    {[[a,la,0],[b,lb,1]].map(([y,l,p],i)=><div key={i} style={{position:'absolute',left:p?undefined:10,right:p?10:undefined,top:0,textAlign:p?'right':'left',opacity:p?io(t-30,10):1}}>
      <div style={{fontSize:52,fontWeight:900}}>{y}</div><div style={{width:22,height:22,borderRadius:11,background:p?RED:NAVY,margin:p?'4px 0 0 auto':'4px 0 0 0'}}/><div style={{fontSize:28,fontWeight:800,color:SUBC,marginTop:14}}>{l}</div></div>)}
    {mid&&<div style={{position:'absolute',left:0,right:0,top:178,textAlign:'center',fontSize:38,fontWeight:900,color:RED,opacity:io(t-34,10)}}>{mid}</div>}
  </div></Card>;};
const Year:React.FC<{t:number,y:string}>=({t,y})=>{const a=io(t,8);return <div style={{position:'absolute',left:60,top:330,opacity:a,...paper({padding:'10px 26px'})}}><div style={{fontSize:80,fontWeight:900,color:'#b8862a'}}>{y}</div></div>;};
const Three:React.FC<{t:number}>=({t})=><Card t={t} top={200}><Head>2026年、1年で3つ</Head>
  {[['ルービン天文台の候補','#5fa8d3'],['TESS TNO-2（今回の星）','#e07a2a'],['アマチュア3人の約590km','#6fbf8a']].map(([n,c],i)=><div key={i} style={{display:'flex',alignItems:'center',gap:16,marginTop:14,opacity:io(t-30-i*48,10)}}>
    <div style={{width:34,height:34,borderRadius:17,background:c,boxShadow:`0 0 18px ${c}`}}/><div style={{fontSize:36,fontWeight:900}}>{n}</div></div>)}
  <Small>どれも、AIと古いデータが関わっている</Small></Card>;
// 23・24行：量
const Data:React.FC<{t:number}>=({t})=><Card t={t}><Head>ルービン天文台が撮る写真</Head><Big s={92} c={RED}>1晩 約20<span style={{fontSize:48}}>テラバイト</span></Big><Small>10年で 約60ペタバイト</Small></Card>;
const PCs:React.FC<{t:number}>=({t})=>{const n=count(t-4,60000,70);return <Card t={t}><Head>家庭のパソコンなら（1台1テラバイトで試算）</Head>
  <div style={{display:'grid',gridTemplateColumns:'repeat(30,1fr)',gap:3,margin:'10px 0'}}>{Array.from({length:240},(_,i)=><div key={i} style={{height:14,borderRadius:2,background:i<n/250?'#3f7fd0':'#d5dde8'}}/>)}</div>
  <Big s={70}>約{n.toLocaleString()}<span style={{fontSize:40}}>台分</span></Big><Small>■1つ＝250台</Small></Card>;};
const Plates:React.FC<{t:number}>=({t})=><Card t={t}><Head>ハーバード大学の写真板</Head><Big s={96} c={RED}>約{count(t-4,50,40)}<span style={{fontSize:52}}>万枚</span></Big><Small>1885年から100年以上かけて撮った</Small></Card>;
const Quote:React.FC<{t:number,en:string,ja:string,who:string}>=({t,en,ja,who})=><Card t={t} top={520}><div style={{fontSize:38,fontWeight:900,marginTop:8}}>「{ja}」</div><Small>{who}</Small></Card>;
const SkyMap:React.FC<{t:number}>=({t})=><Card t={t}><Head>まだ見つかっていない明るい天体（見積もり）</Head>
  <div style={{position:'relative',width:620,height:300,borderRadius:'50%',background:'radial-gradient(ellipse,#2a3f70,#14213f)',overflow:'hidden'}}>
    <div style={{position:'absolute',left:-40,right:-40,top:120,height:60,background:'linear-gradient(90deg,transparent,rgba(210,220,255,.55),transparent)',transform:'rotate(-12deg)'}}/>
    {[[110,60],[470,70],[300,240]].map((p,i)=><div key={i} style={{position:'absolute',left:p[0],top:p[1],fontSize:48,fontWeight:900,color:'#ffcf8a',opacity:io(t-10-i*12,8)}}>？</div>)}
    {Array.from({length:9},(_,i)=><div key={'m'+i} style={{position:'absolute',left:40+i*64,top:128+((i*37)%30)-(i*7),fontSize:30,fontWeight:900,color:'#c9d6ff',opacity:io(t-60-i*4,8)*0.8}}>？</div>)}
  </div><Small>天の川から離れた所に 約3つ。天の川の中には、もっと</Small></Card>;
// 4章
const Pie:React.FC<{t:number,v:number,head:string,sub:string}>=({t,v,head,sub})=>{const k=io(t-6,24)*v;return <Card t={t}><Head>{head}</Head>
  <div style={{display:'flex',alignItems:'center',gap:30}}><div style={{width:220,height:220,borderRadius:'50%',background:`conic-gradient(${RED} ${k*3.6}deg,#d5dde8 0)`}}/><Big s={100} c={RED}>{Math.round(k)}%</Big></div><Small>{sub}</Small></Card>;};
const EyeHeart:React.FC<{t:number}>=({t})=>{const k=io(t-10,20);return <Card t={t}><Head>撮った目的と、読めること</Head>
  <svg width={630} height={220} viewBox="0 0 630 220"><ellipse cx={110} cy={110} rx={90} ry={56} fill="#f4f1ea" stroke={NAVY} strokeWidth={5}/><circle cx={110} cy={110} r={34} fill="#3f7fd0"/><circle cx={110} cy={110} r={14} fill={NAVY}/>
    <line x1={215} y1={110} x2={215+200*k} y2={110} stroke={RED} strokeWidth={8} strokeDasharray="18 10"/>
    <path d="M520 160 C430 100 450 40 500 60 C510 64 518 72 520 80 C522 72 530 64 540 60 C590 40 610 100 520 160Z" fill={RED} opacity={k}/></svg>
  <div style={{display:'flex',justifyContent:'space-between',fontSize:30,fontWeight:900}}><span>目の病気のため</span><span style={{color:RED,opacity:k}}>心臓のことまで</span></div></Card>;};
const Hospital3:React.FC<{t:number}>=({t})=><Card t={t}><Head>病院が作るデータ（1年）</Head><Big s={92}>約50<span style={{fontSize:48}}>ペタバイト</span></Big>
  <div style={{display:'flex',gap:3,marginTop:12}}>{Array.from({length:33},(_,i)=><div key={i} style={{flex:1,height:44,borderRadius:3,background:i===0?'#f2b84a':'#d5dde8',boxShadow:i===0?'0 0 14px #f2b84a':undefined}}/>)}</div>
  <Big s={56} c={RED}>使われているのは 約3%</Big></Card>;
const Notify:React.FC<{t:number}>=({t})=>{const k=io(t-30,12);return <Card t={t} top={200}><Head>これからの健診（見立て）</Head>
  <div style={{...paper({padding:'16px 22px',background:'rgba(255,255,255,.92)'}),opacity:io(t,10)}}><div style={{fontSize:24,fontWeight:800,color:SUBC}}>健診のお知らせ</div><div style={{fontSize:34,fontWeight:900}}>10年分の写真を読み直しました</div><div style={{fontSize:28,fontWeight:800,color:RED}}>まだ症状のない、病気の予告が1件</div></div>
  <div style={{display:'flex',alignItems:'center',gap:18,marginTop:20,opacity:k}}><div style={{fontSize:38,fontWeight:900}}>今年だけ</div><div style={{fontSize:40,color:RED}}>→</div><div style={{fontSize:38,fontWeight:900,color:RED}}>10年分を一度に</div></div></Card>;};
// 5章
const Purple:React.FC<{t:number}>=({t})=><Card t={t}><Head>AIが最初に読んだ1語</Head><Big s={86}>ΠΟΡΦΥΡΑΣ</Big><Big s={60} c="#7a3fa0">「紫」</Big><Small>炭になった巻物を、CTで撮った画像から</Small></Card>;
const Prize:React.FC<{t:number}>=({t})=><Card t={t}><Head>2024年2月</Head><Big s={64}>学生3人が 1巻の約5%</Big><Big s={84} c={RED}>70万ドル</Big><Small>の賞金</Small></Card>;
const LinearA:React.FC<{t:number}>=({t})=><Card t={t}><Head>線文字A（クレタ島）</Head>
  <div style={{background:'#c9a47a',borderRadius:18,padding:'18px 24px',display:'flex',flexWrap:'wrap',gap:14}}>{Array.from({length:18},(_,i)=><svg key={i} width={52} height={52} viewBox="0 0 52 52"><path d={['M8 44 L26 8 L44 44 M16 30 L36 30','M10 10 L10 44 M10 26 L40 26 L40 44','M26 6 L26 46 M10 18 L42 18 M14 40 L38 40','M10 44 C10 10 42 10 42 44','M8 8 L44 44 M44 8 L8 44','M26 8 A16 16 0 1 0 26.1 8 M26 24 L26 44'][i%6]} stroke="#5a3a24" strokeWidth={5} fill="none" strokeLinecap="round"/></svg>)}</div>
  <Small>見つかって100年以上、いまも読めていない（字の形はイメージ）</Small></Card>;
const World3:React.FC<{t:number}>=({t})=><Card t={t}><Head>世界中の倉庫に眠る物</Head>
  <div style={{position:'relative',width:630,height:280,borderRadius:16,background:'linear-gradient(180deg,#bfe0f5,#9cc8e6)',overflow:'hidden'}}>
    {[[60,60,200,120],[300,40,150,110],[470,70,130,150],[180,170,120,80],[420,190,90,60]].map((r,i)=><div key={i} style={{position:'absolute',left:r[0],top:r[1],width:r[2],height:r[3],borderRadius:'40%',background:'#a9cd8c'}}/>)}
    {[[140,100,'巻物'],[360,80,'古い地図'],[520,120,'石板'],[230,200,'古文書'],[450,220,'読めない文字']].map((p,i)=><div key={i} style={{position:'absolute',left:p[0] as number,top:(p[1] as number)-40*(1-io(t-10-i*14,8)),opacity:io(t-10-i*14,8),textAlign:'center'}}>
      <div style={{width:22,height:22,borderRadius:'50% 50% 50% 0',transform:'rotate(-45deg)',background:RED,margin:'0 auto'}}/><div style={{fontSize:24,fontWeight:900,color:NAVY,background:'rgba(255,255,255,.8)',borderRadius:6,padding:'0 6px',marginTop:4}}>{p[2]}</div></div>)}
  </div><Small>AIが読み直すと、歴史の教科書の方が書き換わっていく</Small></Card>;
// 6章
const NoAI:React.FC<{t:number}>=({t})=><Card t={t}><Head>確かめたのは人間</Head><Big s={52}>すばるの写真で確かめるまでは、ただの「点」</Big><Small>MITのチームは、探す作業そのものはAIに任せなかった</Small></Card>;
const Gap:React.FC<{t:number}>=({t})=><Card t={t}><Head>これから（見立て）</Head>
  <div style={{display:'flex',alignItems:'flex-end',gap:40,height:250}}><div style={{textAlign:'center'}}><div style={{width:150,height:230*io(t-6,24),background:'#5fa8d3',borderRadius:8}}/><div style={{fontSize:30,fontWeight:900}}>AIの候補</div></div>
    <div style={{textAlign:'center'}}><div style={{width:150,height:40,background:RED,borderRadius:8}}/><div style={{fontSize:30,fontWeight:900}}>確かめた数</div></div></div></Card>;
// 7章
const Scroll2D:React.FC<{t:number}>=({t})=>{const y=(t*6)%400;return <Card t={t}><Head>スマホにたまった写真</Head>
  <div style={{width:300,height:380,margin:'0 auto',borderRadius:30,background:'#1d2533',padding:12,overflow:'hidden'}}><div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:5,transform:`translateY(${-y}px)`}}>
    {Array.from({length:66},(_,i)=><div key={i} style={{height:86,borderRadius:4,background:['#c9b48a','#9db3c4','#b9a6c6','#a9c4a6','#e0b47a','#8fb3d9'][(i*5)%6]}}/>)}</div></div>
  <Small>何万枚も、撮ったまま</Small></Card>;};
const Age:React.FC<{t:number}>=({t})=><YearLine t={t} a="30歳" b="50歳" la="いま" lb="子どものころの写真から読まれる" mid="20年後"/>;
const TwoBubbles:React.FC<{t:number}>=({t})=><>{[['昔の写真の背景','病気のサイン',0],['家族の会話の録音','まだ誰も気づいていないこと',60]].map(([h,s,d],i)=><div key={i} style={{position:'absolute',left:COL.left+30,width:600,top:220+i*230,opacity:io(t-(d as number),10),...paper({padding:'20px 30px'})}}>
  <div style={{fontSize:30,fontWeight:800,color:SUBC}}>{h}から</div><div style={{fontSize:48,fontWeight:900,color:RED}}>{s}</div></div>)}</>;
// 結び
const Comment:React.FC<{t:number}>=({t})=><Card t={t} top={260}><Head>コメントで教えてください</Head><Big s={54}>あなたなら、AIに最初に何を読み直させますか？</Big>
  <div style={{...paper({padding:'12px 20px',background:'rgba(255,255,255,.9)'}),marginTop:16,fontSize:30,fontWeight:700,color:SUBC}}>例）祖父の日記、家族のアルバム、10年分の健診…</div></Card>;
const Subscribe:React.FC<{t:number}>=({t})=>{const a=io(t,10);const press=io(t-50,6);return <AbsoluteFill style={{alignItems:'center',justifyContent:'flex-end',paddingBottom:220}}>
  <div style={{opacity:a,transform:`scale(${1-0.06*press})`,display:'flex',alignItems:'center',gap:20,background:press>0.5?'#5b6475':'#d9372a',color:'#fff',fontFamily:FACT.SANS,fontSize:48,fontWeight:900,padding:'18px 46px',borderRadius:60,boxShadow:'0 10px 30px rgba(0,0,0,.25)'}}>{press>0.5?'登録済み':'チャンネル登録'}</div></AbsoluteFill>;};

// 章の切り替わり（3Dの場面）
const SC=(n:number,lead=0.9)=>Math.round((LN[n-1].start-lead)*FPS);
export const Ep21Full:React.FC<{muted?:boolean,bgm?:boolean}>=({muted=false,bgm=true})=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  const inFrom=S(8)+Math.round(3.4*FPS),inTo=S(9);
  const t=(m:number,d=0)=>f-S(m)-Math.round(d*FPS);
  const big=n===7?1-ez(f,S(8)-24,S(8)-2):0;
  const lit=n<8?-1:n<22?-1:n<31?0:n<40?1:n<47?2:n>=52&&n<58?3:-1;
  const full=ez(f,S(4)+18,S(4)+30)*(1-ez(f,S(4)+75,S(4)+90));
  const on=(a:number,b:number)=>ez(f,a,a+12)*(1-ez(f,b-12,b));
  // 右の図を出している間は右をぼかす
  const R=[11,12,13,15,18,19,20,21,23,24,26,27,28,33,34,35,36,37,39,42,43,45,46,48,50,53,55,56,60];
  const veil=Math.max(on(S(1)+2,S(2)-2),on(S(5),S(6)-2),on(S(6)+50,S(7)-2),big>0?on(S(7),S(8)-10):0,on(S(10)+88,S(11)-4),
    ...R.map(m=>on(S(m)+4,S(m)+Math.round(LN[m-1].dur*FPS)+4)));
  const scenes:[number,number,React.ReactNode][]=[
    [0,inFrom,<World base={0}/>],[inFrom,inTo,<DomeIn base={inFrom/FPS}/>],[inTo,SC(15),<World base={inTo/FPS}/>],
    [SC(15),SC(22),<SnowHill base={SC(15)/FPS}/>],[SC(22),SC(26,0.3),<ChileTop base={SC(22)/FPS}/>],[SC(26,0.3),SC(31),<Archive base={SC(26,0.3)/FPS}/>],
    [SC(31),SC(40),<HealthTown base={SC(31)/FPS}/>],[SC(40),SC(47),<Ruins base={SC(40)/FPS}/>],[SC(47),SC(52,1.4),<Queue base={SC(47)/FPS}/>],
    [SC(52,1.4),SC(58),<HomeClean base={SC(52,1.4)/FPS}/>],[SC(58),EP21_DUR,<Ending base={SC(58)/FPS}/>],
  ];
  const Ln=(m:number)=>n===m;
  return <AbsoluteFill style={{background:'#14244f'}}>
    {!muted&&LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z21/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    {!muted&&bgm&&<BgmTrack totalFrames={EP21_DUR}/>}
    <AbsoluteFill style={{filter:full>0?`blur(${(full*9).toFixed(2)}px) brightness(${(1+full*0.08).toFixed(3)})`:undefined}}>
      {scenes.map(([a,b,el],i)=><Sequence key={i} from={a} durationInFrames={b-a} layout="none"><AbsoluteFill>{el}</AbsoluteFill></Sequence>)}
    </AbsoluteFill>
    {full>0&&<AbsoluteFill style={{background:`rgba(14,26,58,${(full*0.38).toFixed(3)})`}}/>}
    <Veil a={veil}/>
    <TextRoot>
      {/* 冒頭〜10行（試作と同じ） */}
      {Ln(1)&&<Hook t={t(1)}/>}
      {(Ln(2)||Ln(3))&&<Timer t={t(2)}/>}
      {Ln(4)&&f<S(4)+92&&<div style={{opacity:Math.min(1,full*1.4)}}><PaperCard t={t(4)-22} kind="報告" from="Anthropic（AIの会社）" date="2026年12月8日" title="A new dwarf planet, hidden in public data" authors="Nolan Koblischke（トロント大学）" gist="公開データの中から、準惑星の候補をAIと見つけた" y={230}/></div>}
      {Ln(5)&&<PersonCard t={t(5)-8} name="ノーラン・コブリシュケ" role="トロント大学 天体物理学の大学院生" note="ふだんの研究は銀河"/>}
      {Ln(6)&&<Bubbles t={t(6)-50}/>}
      {Ln(10)&&f>S(10)+90&&<StackNote t={t(10)-90}/>}
      {/* 1章後半 */}
      {Ln(11)&&<Counter t={t(11)}/>}
      {Ln(12)&&f<S(12)+Math.round(5.4*FPS)&&<SizeCmp t={t(12)}/>}
      {Ln(12)&&f>=S(12)+Math.round(5.4*FPS)&&<Orbit t={t(12,5.4)}/>}
      {Ln(13)&&f<S(13)+Math.round(6*FPS)&&<><PersonCard t={t(13)} name="マット・ホルマン" role="天文学者（小惑星・軌道の専門家）"/><div style={{position:'absolute',left:0,top:250}}><PersonCard t={t(13)-40} name="マリオ・ユリッチ" role="天文学者（ルービン天文台のデータ）"/></div></>}
      {Ln(13)&&f>=S(13)+Math.round(6*FPS)&&<Subaru t={t(13,6)}/>}
      {Ln(14)&&<Card t={t(14)}><Big s={56}>第9惑星は、見つからなかった</Big><Small>探していた物とは別の物を、AIが拾ってきた</Small></Card>}
      {/* 2章 */}
      <Chapter t={f-SC(15)} no="2章" title="人間は、なぜ見落としたのか"/>
      {(Ln(15)||(Ln(16)&&f<S(16)-2))&&<Quiz t={t(15)} ans={false}/>}
      {(Ln(16)||Ln(17))&&<Year t={t(16)} y="1930"/>}
      {Ln(18)&&f<S(18)+Math.round(3.4*FPS)&&<Quiz t={99} ans/>}
      {Ln(18)&&f>=S(18)+Math.round(3.4*FPS)&&<YearLine t={t(18,3.4)} a="1914" b="1930" la="もう写っていた" lb="見つけた" mid="16年間"/>}
      {Ln(19)&&<YearLine t={t(19)} a="1954" b="2026" la="写っていた" lb="気づいた" mid="72年間、誰も気づかなかった"/>}
      {Ln(20)&&<Card t={t(20)}><Head>2014年の専門家の記事</Head><Big s={50}>「大きな準惑星を見つけるブームは、もう終わったかもしれない」</Big><Small>（要約）</Small></Card>}
      {Ln(21)&&<Three t={t(21)}/>}
      {/* 3章 */}
      <Chapter t={f-SC(22)} no="3章" title="空の棚"/>
      {Ln(23)&&<Data t={t(23)}/>}
      {Ln(24)&&<PCs t={t(24)}/>}
      {Ln(26)&&f>S(26)+Math.round(4.6*FPS)&&<Plates t={t(26,4.6)}/>}
      {Ln(27)&&<><PersonCard t={t(27)} name="ポール・ハーツ" role="NASA 天体物理学部門の部長（当時）"/><Quote t={t(27)-60} en="" ja="記録したデータの中に、わくわくする発見が潜んでいる" who="NASA 2017年12月14日の発表（要約）"/></>}
      {Ln(28)&&<SkyMap t={t(28)}/>}
      {Ln(30)&&<Card t={t(30)} top={600}><Small c={NAVY}>報告の結び：未踏の資料に、どれだけの発見が眠っているか</Small></Card>}
      {/* 4章 */}
      <Chapter t={f-SC(31)} no="4章" title="体の棚"/>
      {Ln(33)&&<Pie t={t(33)} v={71} head="目の奥の写真だけで" sub="たばこを吸うかどうかを当てた"/>}
      {Ln(34)&&<Pie t={t(34)} v={70} head="2人のうち、どちらが" sub="5年以内に心臓発作・脳卒中を起こすか"/>}
      {Ln(35)&&<EyeHeart t={t(35)}/>}
      {Ln(36)&&<Hospital3 t={t(36)}/>}
      {Ln(37)&&<><PersonCard t={t(37)} name="デミス・ハサビス" role="Google DeepMind CEO"/><Quote t={t(37)-50} en="" ja="AIで病気をなくすことは、10年ほどで手が届くと思う" who="CBS『60 Minutes』2025年4月（要約）"/></>}
      {Ln(39)&&<Notify t={t(39)}/>}
      {/* 5章 */}
      <Chapter t={f-SC(40)} no="5章" title="過去の棚"/>
      {Ln(42)&&<Purple t={t(42,1.5)}/>}
      {Ln(43)&&<Prize t={t(43)}/>}
      {Ln(45)&&<LinearA t={t(45)}/>}
      {Ln(46)&&<World3 t={t(46)}/>}
      {/* 6章 */}
      <Chapter t={f-SC(47)} no="6章" title="それは本当の発見なのか"/>
      {Ln(48)&&f>S(48)+Math.round(4.6*FPS)&&<NoAI t={t(48,4.6)}/>}
      {Ln(50)&&<Gap t={t(50)}/>}
      {/* 7章 */}
      <Chapter t={f-SC(52,1.4)} no="7章" title="あなたの棚"/>
      {Ln(53)&&<Scroll2D t={t(53)}/>}
      {Ln(55)&&<Age t={t(55)}/>}
      {Ln(56)&&<TwoBubbles t={t(56)}/>}
      {/* 結び */}
      {Ln(60)&&<Comment t={t(60)}/>}
      {Ln(61)&&<Subscribe t={t(61,2)}/>}
      {/* 定点：積ん読の棚（7行で大きく出て、以降は左上。章ごとに段が光る。結びで4段とも埋まる） */}
      {n>=7&&!(n>=60)&&<Shelf t={f-S(7)} big={big} lit={lit} filled={n>=58}/>}
      {n>=58&&n<60&&<div style={{position:'absolute',left:COL.left+80,top:640,opacity:io(t(58),10),...paper({padding:'10px 22px'})}}><div style={{fontSize:30,fontWeight:900}}>4段とも、AIが読み直していく</div></div>}
      <DateTag date="2026.12.8" sub="Anthropicの報告"/>
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp21=()=>(<Composition id="Ep21" component={Ep21Full} durationInFrames={EP21_DUR} fps={FPS} width={1920} height={1080}/>);
