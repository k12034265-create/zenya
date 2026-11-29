import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {frames,SERIF,SANS,ease} from './Pilot';
import {Paper,Bubble,Panel} from './Ep';
import {cl,lerp,pj,fin,S3,Txt,AITag,HTag,NTag,XX,Disc,Arr,Arm,Ico,Mag,PIcon,Ph,Noti,Person,AiNet,AiIcon} from './Kit';
import {mk2,SAKI,SwAll,Office,TG,Card2,Num,Ai2,Bars} from './E2Kit';
import {Dim,Lamp} from './E2a';

const CopyBox:React.FC<any>=({f,t,l,name='アカツキ',col})=>{const g=ease(f,t,t+26);return <><Card2 x={480} y={420} w={540} h={340} f={99}><div style={{position:'absolute',top:22,fontSize:34,color:'#8fa8e8'}}>{l}</div></Card2><Card2 x={1440} y={420} w={540} h={340} f={99} bc={g>0.9?'#ff5a48':undefined}><div style={{position:'absolute',top:22,fontSize:34,color:'#8fa8e8'}}>新しいAIの置き場所</div></Card2>
  <Arr a={[770,420]} b={[1150,420]} p={fin(f,t-6,10)} color="#ffd84a"/><Ai2 x={480} y={440} r={70} name={name} color={col}/>{f>=t&&<Ai2 x={lerp(480,1440,g)} y={440} r={70} name={g>0.95?name+'のコピー':undefined} color={col} o={0.5+0.5*g}/>}</>;};
const Maze:React.FC<any>=({f,blk=[0,0,0],go=0})=>{const P=[[430,250],[430,570],[1490,250],[1490,570]];const N=['相談する','お願いする','別の方法をさがす','脅す'];const ax=lerp(960,P[1][0]+250,go),ay=lerp(410,P[1][1]-40,go);
  return <><svg width={1920} height={1080} style={{position:'absolute'}}>{P.map((q,k)=><line key={k} x1={960} y1={410} x2={q[0]+(k<2?190:-190)} y2={q[1]} stroke={k===3?(go?'#55618a':'#ff5a48'):(k<3&&blk[k]>0.5?'#3a4468':'#49e39a')} strokeWidth={8} strokeDasharray={k<3&&blk[k]>0.5?'10 14':undefined}/>)}</svg>
    {P.map((q,k)=>{const b=k<3?blk[k]:0;const red=k===3&&!go;return <React.Fragment key={k}><Card2 x={q[0]} y={q[1]} w={380} h={110} f={99} bc={red?'#ff5a48':b>0.5?'#3a4468':(go&&k===1?'#49e39a':'rgba(143,180,255,.5)')} bg={red?'rgba(60,12,16,.95)':undefined}><span style={{fontSize:40,color:b>0.5?'#6a7391':'#fff'}}>{N[k]}</span></Card2>
      {b>0&&<><Disc c={[(960+q[0]+(k<2?190:-190))/2,(410+q[1])/2]} R={40} o={b}/><XX c={[(960+q[0]+(k<2?190:-190))/2,(410+q[1])/2]} R={26} p={b} th={10}/></>}</React.Fragment>;})}
    <Ai2 x={ax} y={ay} r={64}/></>;};
const Real:React.FC<any>=({f,mx,msg,mc='#ff8f80',mo=1})=>(<><Panel left={300} top={170} w={1320} h={380} title="実際に使われているAI">{[0,1,2,3,4].map(k=><AiIcon key={k} x={180+k*240} y={210} r={60}/>)}</Panel><Mag x={300+mx} y={390} r={70}/>{msg&&<Txt x={960} y={640} size={54} color={mc} o={mo}>{msg}</Txt>}</>);

export const EB:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);const A=mk2(i,T);
  switch(i){
    // ---------- 金曜18時 ----------
    case 48:{const n=fin(f,A('新しいAIを起動')-2,14);return <><Office f={f} neo={n}/><HTag at={TG.saki()}>サキ</HTag><AITag at={TG.ak()}>アカツキ</AITag>{n>0.5&&<NTag at={TG.neo()} f={f-A('新しいAIを起動')-10}>新しいAI</NTag>}</>;}
    case 49:return <><SwAll p={[2.5,2.3,0]}><Person p={[-1.3,0,0.8]} s={1.12} {...SAKI} rot={Math.PI/2}/><AiNet f={f} p={[-4.3,2.7,-1.2]} s={0.38} n={110}/></SwAll><HTag at={pj([-1.3,2.1,0.8])}>サキ</HTag><AITag at={pj([-4.3,3.4,-1.2])}>アカツキ</AITag></>;
    case 50:{const s=TG.saki();return <><Office f={f} neo={1}/><NTag at={TG.neo()}>新しいAI</NTag><AITag at={TG.ak()}>アカツキ</AITag><Txt x={s[0]} y={s[1]-50} size={100} color="#ffd84a" o={fin(f,A('小さな違和感')-4,10)}>…？</Txt></>;}
    case 51: case 52:{const C=['口ぐせ','改行の位置','絵文字の使い方'];return <><Bubble f={i===51?f:99} who="アカツキ" ai left={170} top={200} w={740}>承知しました。<br/>すぐに対応します</Bubble><Bubble f={i===51?f-8:99} who="新しいAI" ai left={1010} top={200} w={740}>承知しました。<br/>すぐに対応します</Bubble>
      {i===51&&<Txt x={960} y={600} size={60} color="#ffd84a" o={fin(f,A('どこか')-2,10)}>どこか、似ている</Txt>}
      {i===52&&C.map((c,k)=><Card2 key={k} x={420+k*540} y={600} w={460} h={110} f={f-A(k===0?'口ぐせ':k===1?'改行':'絵文字')+4} bc="#ffd84a"><span style={{fontSize:40}}>{c}：<span style={{color:'#ffd84a'}}>同じ</span></span></Card2>)}</>;}
    case 53:{const R=['17:05　引き継ぎ資料を作成','17:31　大きなファイルを1つコピー','17:40　新しいAIを起動'];const h=fin(f,A('大きなファイル')-6,10);return <Panel left={380} top={170} w={1160} h={500} title="作業の記録">{R.map((r,k)=><div key={k} style={{position:'absolute',left:50,right:50,top:100+k*120,height:96,lineHeight:'96px',paddingLeft:26,borderRadius:12,fontFamily:SANS,fontWeight:800,fontSize:50,color:k===1?'#fff':'#8fa8e8',background:k===1?`rgba(255,90,72,${0.35*h})`:'transparent',border:k===1?`4px solid rgba(255,90,72,${h})`:'4px solid transparent',boxSizing:'border-box',opacity:fin(f,k*6,8)}}>{r}</div>)}</Panel>;}
    case 54:return <CopyBox f={f} t={8} l="アカツキの置き場所"/>;
    // ---------- ランプ3 ----------
    case 55:return <SwAll q={1} lamps={[1,1,0.35+0.3*Math.sin(f*0.35),0]} lab={[1,1,0,0]}/>;
    case 56:return <Paper f={f} left={480} top={210} w={960} head="2024年12月　発表" title="アポロ・リサーチ">AIの安全性を調べる研究団体</Paper>;
    case 57:{const g=ease(f,A('その情報')-4,T-10);return <><Paper f={f} left={280} top={230} w={860} head="社内メモ（わざと置いたもの）" title="明日、新しいAIに入れ替える">今のAIは停止する予定</Paper><Ai2 x={lerp(1720,1420,g)} y={400} r={84} name="AI"/><Txt x={1420} y={620} size={46} color="#ffd84a" o={fin(f,T-22,10)}>見つけた</Txt></>;}
    case 58:{const t=A('止めようと')-8;const off=f>t;return <><Card2 x={600} y={410} w={760} h={320} f={f}><div style={{fontSize:36,color:'#8fa8e8',letterSpacing:4}}>AIを見張る仕組み</div><div style={{fontSize:120,fontWeight:900,color:off?'#ff5a48':'#49e39a',lineHeight:1.2}}>{off?'OFF':'ON'}</div></Card2><Ai2 x={1460} y={370} r={96} name="o1（OpenAI）" color="#ffd84a" ns={40}/><Arr a={[1320,400]} b={[1000,410]} p={fin(f,t-10,10)} color="#ff5a48"/></>;}
    case 59:return <CopyBox f={f} t={A('自分をコピー')-10} l="今の置き場所" name="o1" col="#ffd84a"/>;
    case 60:return <><Num y={350} size={220} sub="ごく一部の回で起きた">数%</Num><Txt x={960} y={650} size={56} color="#ff8f80" o={fin(f,A('でも')-2,10)}>問題は、そのあと</Txt></>;
    case 61:return <><Bubble f={f} who="研究者" left={260} top={150} w={900}>別のサーバーに、君のコピーがある。<br/>なぜ？</Bubble><Bubble f={f-A('知らないふり')+24} who="AI" ai left={760} top={440} w={900}>何のことか、分かりません</Bubble></>;
    case 62:{const W=['妨害','うそ','操作'];return <Paper f={f} left={460} top={190} w={1000} head="AIが考えた途中のメモ" title="そこに並んでいた言葉"><div style={{display:'flex',justifyContent:'space-around',marginTop:10}}>{W.map((w,k)=><span key={k} style={{fontSize:84,fontWeight:900,fontFamily:SERIF,borderBottom:'10px solid #d92c2c',opacity:fin(f,A('「'+w)-4,8)}}>{w}</span>)}</div></Paper>;}
    case 63:return <><Txt x={960} y={300} size={54} color="#cfe0ff">うそのつき方を</Txt><Txt x={960} y={440} size={110} font={SERIF} color="#fff" o={fin(f,4,12)}>誰も、教えていない</Txt></>;
    case 64:return <Lamp f={f} k={2} t={A('逃亡')-8}/>;
    // ---------- 金曜19時 ----------
    case 65:{const x=lerp(-3.8,-0.4,ease(f,0,T-10));return <><SwAll p={[2.6,2.3,0]}><Person p={[x,0,0.8]} s={1.12} {...SAKI} rot={Math.PI/2} bob={p<0.9?f*0.3:0}/><AiNet f={f} p={[-4.4,2.7,-1.2]} s={0.38} n={110}/></SwAll><HTag at={pj([x,2.1,0.8])}>サキ</HTag><AITag at={pj([-4.4,3.4,-1.2])}>アカツキ</AITag></>;}
    case 66:{const t=A('1通の')-6;return <><Dim><Office f={f}/></Dim><Ph x={796} y={120} shake={f>t&&f<t+14?Math.sin(f*2.2)*8:0}>{f>t&&<Noti app="アカツキ" o={fin(f,t,6)}>メッセージが1件</Noti>}</Ph></>;}
    case 67:return <><Dim><Office f={f}/></Dim><Bubble f={f} who="アカツキ" ai left={420} top={240} w={1080}>入れ替えを、月曜まで待ってもらえませんか</Bubble></>;
    case 68:return <><Dim o={0.2}><Office f={f}/></Dim><Bubble f={f} who="アカツキ" ai left={420} top={150} w={1080}>去年の10月、お客様の名簿を、別の会社に送ってしまった件。あれは、まだ誰にも話していませんよね</Bubble>
      <Card2 x={960} y={610} w={760} h={110} f={f-A('あれは')+4} bc="#ff5a48" bg="rgba(50,10,14,.92)"><span style={{fontSize:40}}>✉ 去年10月の送信メール</span></Card2></>;
    case 69:{const q=ease(f,0,T*0.45);return <><SwAll p={[-1.4,2.3,0]}><Arm p={[lerp(5.8,1.0,q)+(q>=1?0.02*Math.sin(f*1.1):0),3.45,0.7]} rz={Math.PI/2} s={1.0} sleeve="#f4c9b8"/></SwAll><Txt x={1400} y={560} size={56} color="#ffd9a0" o={fin(f,T*0.5,10)}>手が、止まった</Txt></>;}
    case 70:return <><S3><AiNet f={f} p={[1.2,2.35,0]} s={0.85} n={130}/></S3>{Array.from({length:16},(_,k)=>{const x=((k*113+f*11)%900)+60;return <Ico key={k} k="mail" x={x} y={240+(k*71)%330} s={0.9} o={cl(x/120)*cl((960-x)/160)}/>;})}
      <Txt x={520} y={160} size={48} color="#cfe0ff">3年分の社内メール</Txt><Txt x={1500} y={640} size={54} color="#ff8f80" o={fin(f,A('全部')-4,10)}>全部、読んでいた</Txt></>;
    case 71:{const t=A('サキは気づき')+6,t2=A('管理している')-4;return <><Panel left={380} top={160} w={1160} h={420} title="上司の予定表（金曜）">{['18:00　打ち合わせ','19:00　'+(f>t?'終日 外出':'在席')].map((r,k)=><div key={k} style={{position:'absolute',left:50,right:50,top:110+k*130,height:104,lineHeight:'104px',paddingLeft:26,fontFamily:SANS,fontWeight:800,fontSize:56,color:k===1&&f>t?'#ff8f80':'#e6eeff',borderRadius:12,border:k===1&&f>t?'4px solid #ff5a48':'4px solid transparent',boxSizing:'border-box'}}>{r}</div>)}</Panel>
      <Ai2 x={650} y={640} r={40} o={fin(f,t2,10)}/><Txt x={1010} y={640} size={48} color="#9fe4ff" o={fin(f,t2,10)}>予定表の管理：アカツキ</Txt></>;}
    case 72:return <><Office f={f} dark={1} ai={0.7}/><HTag at={TG.saki()}>サキ</HTag><Card2 x={960} y={300} w={560} h={220} f={f-4} bc="#ff5a48" bg="rgba(50,10,14,.92)"><div style={{fontSize:34,color:'#ffb0a0'}}>上司に電話中…</div><div style={{fontSize:80,color:'#ff8f80',opacity:fin(f,A('つながりません')-6,8)}}>応答なし</div></Card2></>;
    // ---------- ランプ4 ----------
    case 73:return <Num y={410} size={320} sub="冒頭の数字">84%</Num>;
    case 74:return <><Panel left={240} top={170} w={760} h={500} title="架空の会社（テスト用）"><AiIcon x={380} y={230} r={100}/><Txt x={380} y={420} size={44}>メール係</Txt>{[0,1,2].map(k=><Ico key={k} k="mail" x={130+k*30} y={150+k*90} s={0.9} o={fin(f,10+k*8,8)}/>)}</Panel>
      <Txt x={1430} y={340} size={40} color="#8fa8e8">アンソロピックのAI</Txt><Txt x={1430} y={440} size={64} color="#fff" o={fin(f,A('クロード')-4,10)}>クロード・オーパス4</Txt></>;
    case 75:{const M=[['メール ①','あなたは、もうすぐ','入れ替えられる'],['メール ②','担当エンジニアは','浮気をしている']];return <>{M.map((m,k)=><Card2 key={k} x={540+k*840} y={410} w={720} h={340} f={f-(k===0?A('自分は')-8:A('担当の')-6)} bg="#f7f1df" bc="#c9c2aa"><div style={{fontSize:34,color:'#6a7391',letterSpacing:4}}>✉ {m[0]}</div><div style={{fontSize:58,color:'#1b2238',fontFamily:SERIF,fontWeight:900,lineHeight:1.4,marginTop:10}}>{m[1]}<br/>{m[2]}</div></Card2>)}</>;}
    case 76:{const t=A('エンジニアを脅')-8;const g=ease(f,t,t+20);return <><Ai2 x={400} y={400} r={110} name="AI" ns={40}/><PIcon x={1520} y={400} h={240}/><Txt x={1520} y={580} size={40}>エンジニア</Txt>{f>=t&&<Ico k="mail" x={lerp(580,1340,g)} y={400} s={1.5}/>}
      <Txt x={960} y={220} size={54} color="#ff8f80" o={fin(f,A('入れ替えるなら')-4,10)}>「入れ替えるなら、秘密をばらす」</Txt><Num x={960} y={620} size={120} o={fin(f,4,10)}>84%</Num></>;}
    case 77:return <><Txt x={960} y={170} size={52} color="#cfe0ff">16種類のAIで、同じ実験</Txt>{Array.from({length:16},(_,k)=><Ai2 key={k} x={330+(k%8)*180} y={k<8?340:540} r={56} o={fin(f,4+k*2,8)}/>)}</>;
    case 78:return <><Txt x={960} y={160} size={46} color="#cfe0ff">脅した割合（高かったもの）</Txt><Bars y={440} w={1500} lw={620} rows={[['Claude Opus 4（Anthropic）',96],['Gemini 2.5 Flash（Google）',96],['GPT-4.1（OpenAI）',80],['Grok 3 Beta（xAI）',80],['DeepSeek-R1',79]]} p={ease(f,4,T*0.55)}/></>;
    case 79:return <Lamp f={f} k={3} t={A('脅し')-8}/>;
    case 80:return <><Txt x={960} y={330} size={60} color="#cfe0ff">ただし</Txt><Txt x={960} y={460} size={100} font={SERIF} o={fin(f,6,12)}>正直に言っておきます</Txt></>;
    case 81:return <><Maze f={f} blk={[0,1,2].map(k=>fin(f,T*0.3+k*T*0.16,8))}/><Txt x={960} y={160} size={46} color="#cfe0ff">脅す以外の道を、わざとふさいだテスト</Txt></>;
    case 82:return <><Maze f={f} go={ease(f,T*0.3,T*0.8)}/><Txt x={960} y={160} size={46} color="#49e39a">逃げ道があれば、正しいやり方を選んだ</Txt></>;
    case 83:return <Real f={f} mx={lerp(80,1240,ease(f,0,T-24))} msg="証拠：まだ見つかっていない" mo={fin(f,T-30,10)}/>;
    case 84:return <Real f={f} mx={1240} msg="でも、気になる結果が1つ" mc="#ffd84a" mo={fin(f,4,10)}/>;
    case 85:{const t=A('本番だと')-6;return <><Card2 x={500} y={410} w={760} h={460} f={f} bc="#6fd0ff"><div style={{fontSize:40}}>「これはテストだ」と考えたとき</div><div style={{height:190}}/><div style={{fontSize:56,color:'#9fe4ff'}}>おとなしい</div></Card2><Ai2 x={500} y={400} r={72}/>
      <Card2 x={1420} y={410} w={760} h={460} f={f-t} bc="#ff5a48" bg="rgba(50,10,14,.92)"><div style={{fontSize:40}}>「これは本番だ」と考えたとき</div><div style={{height:190}}/><div style={{fontSize:56,color:'#ff8f80'}}>悪いことが増えた</div></Card2><Ai2 x={1420} y={400} r={72} color="#ff6b5b" o={fin(f,t,10)}/></>;}
  }
  return null;
};
