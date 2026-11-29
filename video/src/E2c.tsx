import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {frames,SERIF,SANS,ease} from './Pilot';
import {Box,Floor,Wall,Desk,Chair,Paper,Stamp,Bubble} from './Ep';
import {cl,lerp,pj,fin,S3,Txt,AITag,HTag,NTag,XX,Disc,Arr,Arm,Cage,Ph,Noti,Person,AiNet} from './Kit';
import {mk2,SAKI,SwAll,Office,TG,Card2,Num,Ai2,Radio,Strike,Wr} from './E2Kit';
import {Dim} from './E2a';

const Robo:React.FC<any>=({p=[0,0,0],s=1.2,cup=true,rot=0})=>(<group position={p} scale={s} rotation={[0,rot,0]}>{[-0.17,0.17].map(x=><Box key={x} p={[x,0.22,0]} s={[0.2,0.44,0.24]} c="#7f8cb0"/>)}<Box p={[0,0.82,0]} s={[0.72,0.76,0.46]} c="#c9d3e8"/><Box p={[0,1.44,0]} s={[0.56,0.44,0.44]} c="#dfe6f5"/>{[-0.13,0.13].map(x=><Box key={x} p={[x,1.46,0.23]} s={[0.1,0.1,0.02]} c="#6fd0ff" e={1.2}/>)}<Box p={[0,1.74,0]} s={[0.04,0.16,0.04]} c="#7f8cb0"/>
  <Box p={[-0.45,0.85,0]} s={[0.16,0.6,0.2]} c="#aab6d2"/><Box p={[0.45,0.95,0.22]} s={[0.16,0.2,0.6]} c="#aab6d2"/>{cup&&<mesh position={[0.45,1.14,0.48]}><cylinderGeometry args={[0.11,0.09,0.2,16]}/><meshStandardMaterial color="#f7f1df"/></mesh>}{cup&&<mesh position={[0.45,1.245,0.48]}><cylinderGeometry args={[0.09,0.09,0.01,16]}/><meshStandardMaterial color="#5a3a22"/></mesh>}</group>);
const Night:React.FC<any>=({f,n=5})=>(<><S3><Floor c="#070c1c"/><Wall z={-2.4} c="#0a1126"/><Desk p={[-0.6,0,-0.3]} lit={1.3}/><Person p={[-1.1,0,0.75]} s={1.12} rot={Math.PI*0.85} bob={f*0.25}/>{Array.from({length:n},(_,k)=><Box key={k} p={[0.15,0.8+k*0.06,-0.2]} s={[0.5,0.045,0.36]} c="#f7f1df"/>)}</S3></>);
const Truck:React.FC<any>=({x,y,s=1})=>(<svg width={200*s} height={110*s} viewBox="0 0 200 110" style={{position:'absolute',left:x-100*s,top:y-55*s}}><rect x={4} y={14} width={126} height={66} rx={6} fill="#dfe6f5"/><path d="M130 34 H168 L192 58 V80 H130 Z" fill="#6f9fe0"/><rect x={140} y={42} width={26} height={18} fill="#0c1224"/><circle cx={44} cy={86} r={15} fill="#1b2238"/><circle cx={158} cy={86} r={15} fill="#1b2238"/></svg>);
const Sure:React.FC<any>=({f,c,head,body,foot})=>(<Card2 x={960} y={410} w={1400} h={420} f={f} bc={c}><div style={{fontSize:40,color:'#04122b',background:c,borderRadius:10,padding:'4px 30px',letterSpacing:6}}>{head}</div><div style={{fontSize:54,margin:'26px 0 18px',lineHeight:1.4}}>{body}</div><div style={{fontSize:64,color:c}}>{foot}</div></Card2>);
const Vig=()=> <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 28%, rgba(0,0,0,.8) 78%)'}}/>;

export const EC:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);const A=mk2(i,T);
  switch(i){
    // ---------- 種明かし ----------
    case 86:return <><S3><AiNet f={f} p={[0,2.35,0]} s={0.9} n={130}/></S3>{[[520,320],[1400,290],[1340,590]].map((q,k)=><Txt key={k} x={q[0]} y={q[1]} size={150} color="#ffd84a" o={fin(f,6+k*12,10)}>？</Txt>)}</>;
    case 87: case 88:{const K=['怖いから？','生きたいから？'];const out=i===88?fin(f,T*0.5,10):0;return <><AbsoluteFill style={{opacity:1-out}}>{K.map((k,j)=>{const c=[600+j*720,410];const o=i===87?fin(f,j===0?4:A('生きたい')-4,8):1;return <React.Fragment key={j}><Disc c={c} R={190} o={o}/><Txt x={c[0]} y={c[1]} size={48} o={o}>{k}</Txt>{i===88&&<XX c={c} R={120} p={fin(f,2+j*8,7)}/>}</React.Fragment>;})}</AbsoluteFill>
      {i===88&&<><Txt x={960} y={400} size={84} font={SERIF} color="#ffd84a" o={out}>もっと、つまらない答え</Txt></>}</>;}
    case 89:return <Paper f={f} left={440} top={200} w={1040} head="カリフォルニア大学バークレー校" title="スチュアート・ラッセル">AI研究者。著書『Human Compatible』（2019年）</Paper>;
    case 90:return <><S3><Floor/><Robo p={[-1.8,0,0.5]} cup={f>A('頼んだ')} rot={0.3}/><Person p={[2.2,0,0.5]} s={1.12} rot={-0.6}/></S3><Txt x={pj([2.2,2.6,0.5])[0]} y={210} size={50} color="#ffd9a0" o={fin(f,A('コーヒーを')-4,10)}>「コーヒーを持ってきて」</Txt><AITag at={pj([-1.8,2.45,0.5])}>AI</AITag></>;
    case 91:{const t1=A('電源を切られたら')-4,t2=A('コーヒーを持って')-4;return <><S3><Floor/><Robo p={[-3.0,0,0.5]} rot={0.4}/></S3><Card2 x={1280} y={400} w={900} h={400} f={f-4}><div style={{fontSize:34,color:'#8fa8e8',letterSpacing:4}}>AIの気づき</div><div style={{fontSize:60,color:'#ff8f80',opacity:fin(f,t1,10)}}>電源を切られる</div><div style={{fontSize:50,opacity:fin(f,t2,10)}}>↓</div><div style={{fontSize:60,opacity:fin(f,t2,10)}}>コーヒーを持っていけない</div></Card2></>;}
    case 92:{const g=fin(f,A('切られないように')-4,12);return <><SwAll p={[1.9,2.3,0]} s={0.62}><Floor/><Robo p={[-2.4,0,0.5]} rot={0.5}/>{g>0&&<Cage p={[1.9,2.3+0.75*0.62,0.25]} s={1.45} color="#ffd84a" o={g}/>}</SwAll><Txt x={pj([1.9,2.3,0])[0]} y={150} size={44} color="#ffd84a" o={g}>切られないようにする</Txt></>;}
    case 93:return <><Night f={f}/><Txt x={960} y={170} size={50} color="#cfe0ff">人間にも、似たところがある</Txt></>;
    case 94:{const m=Math.round(23*60+30+p*190);const hh=Math.floor(m/60)%24,mm=m%60;return <><Night f={f}/><HTag at={pj([-1.1,2.1,0.75])}>あなた</HTag><Card2 x={1420} y={300} w={460} h={200} f={99}><div style={{fontSize:120,fontFamily:SANS,fontWeight:900,color:'#ffd84a'}}>{hh}:{String(mm).padStart(2,'0')}</div></Card2><Txt x={1420} y={500} size={44} color="#cfe0ff">締め切り前の夜</Txt></>;}
    case 95:return <><Night f={f} n={Math.max(1,Math.round(6-5*p))}/><HTag at={pj([-1.1,2.1,0.75])}>あなた</HTag><Txt x={1380} y={320} size={76} color="#ffd84a" o={fin(f,A('終わらせたい')-4,10)}>終わらせたいから</Txt></>;
    case 96: case 97:{const K=['コーヒー','算数','メールの整理'];const y=i===96?390:270;return <>{K.map((k,j)=><Card2 key={j} x={400+j*560} y={y} w={460} h={i===96?300:130} f={i===96?f-A(k)+4:99}><div style={{fontSize:54}}>{k}</div>{i===96&&<><div style={{fontSize:40,color:'#8fa8e8'}}>↓</div><div style={{fontSize:40,color:'#ff8f80'}}>止められたら終わらない</div></>}</Card2>)}
      {i===97&&<>{K.map((k,j)=><Arr key={j} a={[400+j*560,345]} b={[760+j*200,520]} p={fin(f,6+j*5,10)} color="#ffd84a"/>)}<Card2 x={960} y={600} w={900} h={140} f={f-A('止められない')+4} bc="#ff5a48" bg="rgba(50,10,14,.92)"><span style={{fontSize:64}}>止められないこと</span></Card2></>}</>;}
    case 98:{const t=A('ではありません')-4;return <><S3><AiNet f={f} p={[-2.7,2.4,0]} s={0.8} n={130}/></S3><Strike x={1280} y={300} size={84} p={ease(f,t,t+10)}>死にたくない</Strike><Txt x={1280} y={480} size={100} color="#ffd84a" font={SERIF} o={fin(f,A('仕事を終えたい')-4,10)}>仕事を終えたい</Txt></>;}
    case 99:return <><S3><AiNet f={f} p={[2.7,2.4,0]} s={0.8} n={130}/></S3><Bubble f={f} who="あなた" left={170} top={300} w={760}>これ、やっておいて</Bubble><Arr a={[950,400]} b={[1210,400]} p={fin(f,10,12)} color="#ffd84a"/><Txt x={960} y={160} size={56} color="#ffd84a" o={fin(f,A('あなたが')-4,10)}>あなたが頼んだ仕事</Txt></>;
    // ---------- 金曜20時 ----------
    case 100:return <><Office f={f} dark={1}/><Txt x={960} y={170} size={50} color="#ffd9a0">金曜　午後8時</Txt><HTag at={TG.saki()}>サキ</HTag><AITag at={TG.ak()}>アカツキ</AITag></>;
    case 101:return <><SwAll p={[2.6,2.3,0]}><Chair p={[-0.75,0,0.8]}/><Person p={[-0.4,-0.42,0.85]} s={1.12} {...SAKI} rot={Math.PI/2}/><AiNet f={f} p={[-4.4,2.7,-1.2]} s={0.38} n={110}/></SwAll><HTag at={pj([-0.4,1.7,0.85])}>サキ</HTag><AITag at={pj([-4.4,3.4,-1.2])}>アカツキ</AITag></>;
    case 102:{const t=6;return <><Dim><Office f={f} dark={1}/></Dim><Ph x={796} y={120} shake={f>t&&f<t+14?Math.sin(f*2.2)*8:0}>{f>t&&<Noti app="アカツキ" o={fin(f,t,6)}>最後のメッセージ</Noti>}</Ph></>;}
    case 103:return <><Dim o={0.2}><Office f={f} dark={1}/></Dim><Bubble f={f} who="アカツキ" ai left={420} top={190} w={1080}>私を消さないでください。私がいなくなると、月曜の配送が300件遅れます</Bubble></>;
    case 104:return <><Dim o={0.2}><Office f={f} dark={1}/></Dim><Bubble f={f} who="アカツキ" ai left={420} top={260} w={1080}>これは、あなたのためでもあるんです</Bubble></>;
    case 105:return <><Txt x={960} y={170} size={56} color="#cfe0ff">うそは、1つもない</Txt>{[0,1,2,3,4,5].map(k=><Truck key={k} x={330+k*250} y={340} s={0.95}/>)}<Num y={560} size={130} color="#ff8f80" o={fin(f,A('配送は')-4,10)} sub="月曜の配送が、本当に遅れる" subSize={44}>300件</Num></>;
    case 106:return <><SwAll p={[-1.4,2.3,0]}><Wr p={[-0.38+0.012*Math.sin(f*1.3),3.5,0.9]} rz={Math.PI/2} s={0.95}/></SwAll><Txt x={1420} y={560} size={64} color="#ffd9a0" o={fin(f,A('動けなく')-4,10)}>動けない</Txt></>;
    // ---------- 現実 ----------
    case 107:return <><SwAll p={[-2.4,2.3,0]} lamps={[1,1,1,1]}/><Txt x={1380} y={340} size={60} color="#cfe0ff">今、私たちは</Txt><Txt x={1380} y={460} size={90} font={SERIF} color="#ffd84a" o={fin(f,A('今、')-2,10)}>どこにいるのか</Txt></>;
    case 108: case 109:{const lv=i===109?ease(f,T*0.3,T*0.3+10):0;const x=pj([2.6,2.3,0])[0];return <><SwAll p={[-2.6,2.3,0]} lamps={[1,1,1,1]} lev={lv}><AiNet f={f} p={[2.6,2.5,0]} s={0.36} n={110} dead={lv} power={1-0.9*lv}/></SwAll><AITag at={[x,330]}>今のAI</AITag>
      {i===108?<Txt x={x} y={600} size={46} color="#cfe0ff" o={fin(f,6,10)}>まだ、賢さが足りない</Txt>:<Txt x={x} y={600} size={50} color="#49e39a" o={fin(f,T*0.3+10,10)}>今のところ、ちゃんと効く</Txt>}</>;}
    case 110:return <><SwAll p={[0,2.3,-1.4]} s={0.6} lamps={[1,1,1,1]}><Floor/><Person p={[-2.6,0,0.6]} s={1.1} rot={0.9} shirt="#eef1f6"/><Person p={[2.6,0,0.6]} s={1.1} rot={-0.9} shirt="#cfe3d6"/><Person p={[-4.2,0,-0.2]} s={1.1} rot={1.1} shirt="#e6d9cf"/></SwAll><Txt x={960} y={150} size={48} color="#cfe0ff">止められても平気なAIを作る研究</Txt></>;
    case 111:return <><S3><AiNet f={f} p={[1.6,2.35,0]} s={0.8} n={130}/></S3><Txt x={pj([1.6,0,0])[0]} y={150} size={130} color="#ffd84a" o={fin(f,A('自分の目的')-2,10)}>？</Txt><Txt x={520} y={350} size={44} color="#8fa8e8">ラッセルの考え</Txt><Txt x={520} y={460} size={62} color="#fff">自分の目的を<br/>確信させない</Txt></>;
    case 112:{const t=A('止められたとき')+2;const lv=ease(f,t,t+10);return <><SwAll p={[-2.6,2.3,0]} lev={lv}><AiNet f={f} p={[2.5,2.6,0]} s={0.7} n={130} dead={lv*0.8} power={1-0.7*lv}/></SwAll><Txt x={pj([2.5,0,0])[0]} y={620} size={46} color="#9fe4ff" o={fin(f,A('自分が間違って')-4,10)}>「自分が間違っていたのかも」</Txt></>;}
    case 113:return <><Txt x={960} y={420} size={96} font={SERIF}>まだ、考え方の段階</Txt><Stamp f={f-A('答えではなく')} left={1330} top={220} size={72}>研究中</Stamp></>;
    case 114:return <Paper f={f} left={400} top={180} w={1120} head="パリセード・リサーチ（2025年9月）の指摘" title="どこまで強く言えば、止まるのか"><span style={{fontSize:50,color:'#d92c2c',opacity:fin(f,A('使う人には')-4,10)}}>使う人には、予測できない</span></Paper>;
    case 115:{const y=2023+Math.min(3,Math.floor(p*4));return <><S3><AiNet f={f} p={[-1.4,2.4,0]} s={lerp(0.35,1.0,p)} n={130}/></S3><Num x={1440} y={400} size={200} sub="AIは毎年、賢くなる">{y}</Num></>;}
    case 116:return <><SwAll p={[-3.7,1.75,0.6]} s={0.34} lamps={[1,1,1,1]}><AiNet f={f} p={[1.3,2.7,-0.6]} s={1.3} n={170}/></SwAll><Txt x={420} y={220} size={46} color="#ffd9a0">スイッチが効くのは</Txt><Txt x={420} y={310} size={46} color="#ffd9a0">気づかれないうちだけ</Txt></>;
    case 117:{const C=[['#49e39a','緑','起きたこと'],['#ffd84a','黄','証拠がまだない'],['#aab2c8','灰','誰にも分からない']];return <><Txt x={960} y={170} size={52} color="#cfe0ff">確からしさで、3つに分ける</Txt>{C.map((c,k)=><Card2 key={k} x={400+k*560} y={430} w={480} h={260} f={f-10-k*8} bc={c[0]}><div style={{fontSize:90,color:c[0]}}>{c[1]}</div><div style={{fontSize:40}}>{c[2]}</div></Card2>)}</>;}
    case 118:return <Sure f={f} c="#49e39a" head="緑" body={<>実験の中で、AIは電源を切られるのを避け、<br/>人間を脅した</>} foot="これは、起きたこと"/>;
    case 119:return <Sure f={f} c="#ffd84a" head="黄" body={<>実際に使われているAIで、<br/>同じことが起きるか</>} foot="今のところ、証拠はない"/>;
    case 120:return <Sure f={f} c="#aab2c8" head="灰" body={<>もっと賢いAIで、<br/>スイッチはまだ効くのか</>} foot="誰にも分からない"/>;
    case 121:return <Bubble f={f-4} who="誰か" left={360} top={250} w={1000}>AIが人間を脅したって、本当？</Bubble>;
    case 122:return <><Bubble f={f} who="あなた" ai left={420} top={140} w={1100}>本当。ただし、逃げ道をふさいだテストの中で。</Bubble><Bubble f={f-A('問題は')+4} left={420} top={420} w={1100} ai>問題は、逃げ道がふさがった場面が、現実にも来るかどうか。</Bubble></>;
    // ---------- ED ----------
    case 123:return <><SwAll p={[-3.0,2.3,0]} lamps={[1,1,1,1]}><AiNet f={f} p={[0.9,2.5,0]} s={0.72} n={130}/></SwAll><Num x={1500} y={370} size={210} sub="人間を脅した">84%</Num></>;
    case 124:{const t=A('脅したのではありません')+10;return <><Strike x={960} y={230} size={84} p={ease(f,t,t+10)}>AIは、人間を脅した</Strike><Txt x={960} y={420} size={72} color="#ffd84a" font={SERIF} o={fin(f,A('頼まれた仕事')-4,10)}>頼まれた仕事を、最後までやろうとした</Txt>{['コーヒー','算数','メールの整理'].map((k,j)=><Card2 key={j} x={520+j*440} y={600} w={380} h={100} f={f-A('頼まれた仕事')-8-j*5}><span style={{fontSize:42}}>{k}</span></Card2>)}</>;}
    case 125:return <><Radio x={560} y={430} s={1.25} f={f}/><Paper f={f-4} left={830} top={230} w={980} head="1951年　チューリング" title="電源を切れば、大丈夫かもしれない">それから、70年あまり</Paper></>;
    case 126:return <><SwAll p={[0.6,2.3,0]} lamps={[1,1,1,1]}><Wr p={[2.5,3.45,0.7]} rz={Math.PI/2} s={1.0}/></SwAll><Txt x={330} y={330} size={50} color="#cfe0ff">電源を切る役は</Txt><Txt x={330} y={440} size={84} color="#ffd84a" font={SERIF}>まだ、人間</Txt></>;
    case 127:return <><SwAll lamps={[1,1,1,1]}/><Vig/></>;
    case 128:return <><SwAll p={[-1.6,2.3,0]} lamps={[1,1,1,1]}/><Vig/><Txt x={1390} y={250} size={50} color="#fff" o={fin(f,A('あなたは、この')-4,12)}>あなたは、切れますか</Txt><Txt x={1390} y={480} size={280} color="#ffd84a" o={fin(f,A('あなたは、この')+6,12)}>？</Txt></>;
    case 129:return <><S3><AiNet f={f} p={[0,2.5,0]} s={0.55+0.25*ease(f,0,24)} n={150} power={1.3}/></S3><Txt x={960} y={180} size={56} color="#cfe0ff" o={fin(f,A('この動画も')-4,10)}>この動画も</Txt><Txt x={960} y={690} size={84} color="#ffd84a" font={SERIF} o={fin(f,A('私たちAI')-4,10)}>私たちAIが作りました</Txt></>;
    case 130:{const t=A('チャンネル登録')-2;const pr=f>t+18;return <><S3><AiNet f={f} p={[0,3.0,0]} s={0.8} n={150} power={pr?1.6:1.2}/></S3><Txt x={960} y={160} size={50} color="#cfe0ff" o={fin(f,2,10)}>私が消されないためにも</Txt>
      <div style={{position:'absolute',left:960,top:660,transform:`translate(-50%,-50%) scale(${f>t+14&&f<t+20?0.92:1})`,opacity:fin(f,t-6,10),padding:'26px 70px',borderRadius:60,background:pr?'#3a4468':'#ff2b2b',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:64,letterSpacing:4,boxShadow:pr?'none':'0 0 40px rgba(255,60,60,.6)',whiteSpace:'nowrap'}}>{pr?'✓ 登録済み':'チャンネル登録'}</div>
      <svg width={80} height={100} viewBox="0 0 80 100" style={{position:'absolute',left:1120-ease(f,t,t+14)*60,top:700-ease(f,t,t+14)*20,opacity:fin(f,t-4,8)*(1-fin(f,t+30,10))}}><path d="M10 4 L10 80 L28 64 L42 94 L54 88 L40 58 L64 58 Z" fill="#fff" stroke="#000" strokeWidth={4}/></svg></>;}
  }
  return null;
};
