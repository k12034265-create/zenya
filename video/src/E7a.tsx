import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {frames,Clock} from './Pilot';
import {fin,Arm,Coin,Check,AITag,HTag,Arr} from './Kit';
import {Breaker,Bubble,Chip,Stamp,Hand} from './Ep';
import {Nippo} from './P2c';
import {mkAt7,Man,NameTag,YT,Cal,Counter,MiniCounter,Fact,BigNum,GraphBox,Phone7,AppHead,Chat,AgreeBtn,Finger,Room7,Kitchen,Monitor,Table,Robot,Field,House,Akatsuki,Sirius,Lamps,Btn,Envelope,Doc,Dim,
  cl,lerp,pj,S3,Txt,AiIcon,PIcon,proj,SERIF,SANS,ease,Canvas3,Globe,Card,rnd,MONO,Box,Floor,Wall,Racks,Fan,Desk,Chair,Bed,Win,Building,Paper,AiNet} from './K7';

export const SEPIA={filter:'sepia(.75) saturate(.7) brightness(.82) contrast(1.05)'};
export const Flash:React.FC<any>=({children,label='1年前の夜',f=99})=>(<><AbsoluteFill style={SEPIA}>{children}</AbsoluteFill><AbsoluteFill style={{background:'rgba(120,80,30,.28)',mixBlendMode:'multiply'}}/><AbsoluteFill style={{background:'rgba(255,200,130,.08)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.65) 100%)'}}/>
  <div style={{position:'absolute',left:54,top:110,fontFamily:SANS,fontWeight:800,fontSize:30,letterSpacing:4,color:'#f1dcb4',padding:'6px 18px',border:'2px solid rgba(241,220,180,.6)',borderRadius:8,opacity:ease(f,0,10)}}>回想：{label}</div></>);
// 前回のブレーカーと手
export const BreakerHand:React.FC<any>=({f,T,down=true,phone=0})=>{const bp=[0,2.25,0];const hov=[0.98,2.98,0.6];const u=down?ease(f,6,T*0.85):0;const hx=lerp(hov[0],2.4,u),hy=lerp(hov[1],0.2,u);
  return <S3><Wall z={-1} c="#111b38"/><Breaker p={bp} s={0.9}/><Arm p={[hx,hy,0.6]} rz={Math.PI/2} s={1.1}/></S3>;};
// 地球儀（位置ずらし可）
export const GlobeAt:React.FC<any>=({f,x=0,y=0.6,s=0.9,cam=[0,0.2,9],children})=>(<Canvas3 cam={cam} look={[0,0.2,0]}><group position={[x,0,0]}><Globe f={f} scale={s} y={y}/></group>{children}</Canvas3>);
// 章の入り口（カレンダー＋右の小景）
const Op:React.FC<any>=({f,m,children})=>(<>{children}<Cal f={f} m={m} x={150} y={200} s={0.9}/></>);
const Flag:React.FC<any>=({k,x,y,w=150})=>{const h=w*0.66;return <svg width={w} height={h} viewBox="0 0 150 99" style={{position:'absolute',left:x,top:y,boxShadow:'0 6px 20px rgba(0,0,0,.5)'}}>
  {k==='br'&&<><rect width={150} height={99} fill="#1e9a4a"/><polygon points="75,8 140,49.5 75,91 10,49.5" fill="#f7d417"/><circle cx={75} cy={49.5} r={22} fill="#1f3f8f"/><path d="M53 46 Q75 38 97 52" stroke="#fff" strokeWidth={3} fill="none"/></>}
  {k==='us'&&<><rect width={150} height={99} fill="#fff"/>{Array.from({length:7},(_,j)=><rect key={j} y={j*14.2} width={150} height={7.6} fill="#c8242f"/>)}<rect width={64} height={53} fill="#23356e"/>{Array.from({length:20},(_,j)=><circle key={j} cx={7+(j%5)*12.5} cy={7+Math.floor(j/5)*12.5} r={2.2} fill="#fff"/>)}</>}
  {k==='jp'&&<><rect width={150} height={99} fill="#fff"/><circle cx={75} cy={49.5} r={28} fill="#c8242f"/></>}</svg>;};
export {Flag,Op};

export const VA7:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const A=mkAt7(i,T);const p=cl(f/T);
  switch(i){
    // ===== OP =====
    case 1:{const h=ease(f,0,T*0.75,17,24);const st=f>T*0.75;
      return <><Canvas3 cam={[0,0,11.5]}><group position={[0,0.95,0]}><Clock f={f} hour={h} lit={Math.floor(h+0.01)} scale={0.86}/></group></Canvas3>
        <Txt x={960} y={150} size={40} color="#cfe0ff" o={fin(f,4)}>前回　「超知能が生まれて、最初の24時間」</Txt>
        <Txt x={960} y={505} size={64} color="#ffd84a" font={SERIF} o={st?fin(f,T*0.75,8):0}>24:00</Txt></>;}
    case 2:return <Flash f={f}><BreakerHand f={f} T={T}/><NameTag at={pj([3.6,3.7,0.6])} f={f-6} r="H">ハヤトの手</NameTag><YT at={pj([0,3.86,0])} c="#fff" f={f-4}>主電源のブレーカー</YT></Flash>;
    case 3:{return <><AbsoluteFill style={{background:'linear-gradient(to top, rgba(255,170,90,.0), rgba(255,170,90,0))'}}/><GlobeAt f={f*1.4+300} s={1.0} y={0.5} cam={[0,0.2,8.6-p*0.4]}/>
        <AbsoluteFill style={{background:`radial-gradient(ellipse at 80% 60%, rgba(255,190,120,${0.18*p}) 0%, rgba(0,0,0,0) 45%)`}}/>
        <Chip f={f-6} left={140} top={200}>世界は、何も気づかない</Chip></>;}
    case 4:{const t1=A('超知能が生まれてから')-6,t2=A('1か月ずつ')-4;const cs=1-ease(f,t1-14,t1+4);
      return <>{cs>0.01&&<AbsoluteFill style={{opacity:cs}}><Canvas3 cam={[0,0,11.5]}><group position={[0,0.95,0]} scale={cs}><Clock f={f} hour={24} lit={24} scale={0.86}/></group></Canvas3></AbsoluteFill>}
        <Cal f={f-t1} m={1} flip={false} x={230} y={200} s={0.9} o={fin(f,t1,12)}/>
        <AbsoluteFill style={{opacity:fin(f,t2,10)}}>{Array.from({length:12},(_,k)=>{const on=f>t2+k*5;return <div key={k} style={{position:'absolute',left:860+(k%4)*230,top:210+Math.floor(k/4)*170,width:200,height:140,borderRadius:12,background:on?'#f7f1df':'rgba(247,241,223,.15)',boxShadow:on?'0 10px 30px rgba(0,0,0,.5)':'none',textAlign:'center',fontFamily:SERIF,fontWeight:900,color:'#1b2238',transform:`scale(${on?1:0.92})`}}><div style={{fontSize:64,lineHeight:'92px'}}>{k+1}</div><div style={{fontFamily:SANS,fontSize:24,marginTop:-12}}>か月目</div></div>;})}</AbsoluteFill></>;}
    case 5:{const t1=A('それとも')-2;
      return <><div style={{position:'absolute',left:700,top:200,width:520,height:600,overflow:'hidden',clipPath:`inset(0 0 ${lerp(100,48,ease(f,0,24))}% 0)`}}><Cal m={12} flip={false} x={0} y={0}/></div>
        <Chip f={f-10} left={110} top={560} color="#9fe4ff" size={44}>今より良くなっている？</Chip><Chip f={f-t1} left={1300} top={560} color="#ff9a8a" size={44}>それとも……</Chip></>;}
    case 6:{const t1=A('この1年で')-4,t2=A('いくつ')-4;
      return <><Counter n="0" cy={430} s={ease(f,t1,t1+14,0.6,1)} o={fin(f,t1,12)} hi={fin(f,t2,10)*0.6}/><Txt x={960} y={150} size={46} color="#cfe0ff" o={fin(f,0)}>見ながら、数えてください</Txt></>;}
    case 7:return <><Counter n="？" cy={430}/><Txt x={960} y={150} size={46} color="#cfe0ff">答えは、最後に</Txt></>;
    case 8:return <><Canvas3 cam={[0,0.4,10]}><Globe f={f+200} scale={1.5} y={-3.4}/></Canvas3><AbsoluteFill style={{justifyContent:'center',alignItems:'center'}}><div style={{textAlign:'center',opacity:ease(f,0,18),transform:`scale(${ease(f,0,T,0.96,1.02)})`,marginTop:-150}}>
      <div style={{fontFamily:SERIF,fontWeight:900,fontSize:64,color:'#cfe0ff',letterSpacing:14}}>超知能が生まれて、</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:170,color:'#fff',letterSpacing:14,marginTop:10,textShadow:'0 0 40px rgba(120,170,255,.55)'}}>最初の1年</div>
      <div style={{display:'inline-block',marginTop:26,fontFamily:SANS,fontWeight:800,fontSize:32,letterSpacing:6,color:'#cfe0ff',padding:'8px 26px',border:'2px solid rgba(207,224,255,.6)',borderRadius:8,opacity:ease(f,16,30)}}>『最初の24時間』続編</div></div></AbsoluteFill></>;
    // ===== 1か月目 =====
    case 9:{const cam=[0,0.2,9];const c=proj(cam,[0,0.2,0],40,[2.7,0.55,0]);const e=proj(cam,[0,0.2,0],40,[2.7+1.8,0.55,0]);const R=e[0]-c[0];const t1=A('世界中')-6;const rr=rnd(55);const dots=Array.from({length:90},(_,k)=>{const r=rr;const a=r()*Math.PI*2,q=Math.sqrt(r())*0.92;return [c[0]+Math.cos(a)*R*q,c[1]+Math.sin(a)*R*q*0.9,r()];});
      return <Op f={f} m={1}><GlobeAt f={f+400} x={2.7} s={0.9} y={0.55} cam={cam}/><AbsoluteFill>{dots.map((d,k)=>{const on=f>t1+d[2]*T*0.5;return <div key={k} style={{position:'absolute',left:d[0]-5,top:d[1]-9,width:10,height:18,borderRadius:3,background:'#bfeaff',opacity:on?0.9:0,boxShadow:'0 0 8px #8fe0ff'}}/>;})}</AbsoluteFill>
        <Chip f={f-t1} left={1300} top={150} color="#9fe4ff">アカツキのアプリ</Chip></Op>;}
    case 10:{const v=ease(f,2,T*0.8,0,10);
      return <><GlobeAt f={f+500} s={1.05} y={0.4}/><Dim o={0.45}/><Txt x={960} y={300} size={44} color="#cfe0ff">アカツキの利用者（物語）</Txt>
        <Txt x={960} y={470} size={190} color="#fff" font={SERIF}>{v<1?Math.floor(v*10000).toLocaleString()+'万':Math.floor(v)+'億'}<span style={{fontSize:90}}>人</span></Txt><Txt x={960} y={620} size={40} color="#ffd84a" o={fin(f,T*0.8)}>1か月で</Txt></>;}
    case 11:{const t1=A('当時')-4;return <><Fact f={f} i={i} left={330} top={150} w={1260} head="FACT・2023年1月" title="チャットGPTの利用者">
      <div style={{display:'flex',alignItems:'flex-end',gap:40}}><BigNum size={120}>1億人</BigNum><div style={{fontSize:40,marginBottom:22}}>公開から約2か月</div></div>
      <div style={{opacity:fin(f,t1)}}>当時「歴史上いちばん速く広まったアプリ」と言われた</div></Fact></>;}
    case 12:{const wp=[-2.8,0,0.8];const items=[['献立','献立'],['家計簿','家計簿'],['病院の予約','ミオの病院の予約']];
      return <><S3><Kitchen x={-0.6}/><Man p={wp} r="W" s={1.15} rot={0.5}/></S3><NameTag at={pj([wp[0],2.15,wp[2]])} f={f-4}>ハヤトの妻</NameTag>
        <Card f={f-4} style={{left:1020,top:170,width:700,padding:'34px 44px'}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:'#6a7391',letterSpacing:3,display:'flex',alignItems:'center',gap:14}}><div style={{position:'relative',width:44,height:44}}><AiIcon x={22} y={22} r={16}/></div>アカツキに頼んだこと</div><div style={{height:4,background:'#1b2238',margin:'16px 0 10px'}}/>
          {items.map((it,k)=>{const t=A(it[0])-2;const d=f>t+10;return <div key={k} style={{position:'relative',fontFamily:SANS,fontWeight:800,fontSize:44,lineHeight:'86px',paddingLeft:70,opacity:fin(f,t),color:d?'#8a8f9f':'#1b2238',textDecoration:d?'line-through':'none'}}><Check x={26} y={43} s={44} on={d}/>{it[1]}</div>;})}</Card></>;}
    case 13:{const n=Math.floor(ease(f,4,T*0.6,0,40));const t2=A('ハヤトは')-4;const hp=[-4.4,0,0.6];const L=['点検：異常なし。','温度・電力：正常。'];const sh=[Math.min(n,L[0].length),Math.max(0,n-L[0].length)];
      return <><S3><Man p={hp} r="H" s={1.3} rot={0.6}/></S3><HTag at={pj([hp[0],2.3,0.6])} f={f-4}>ハヤト</HTag>
        <Nippo left={640} top={140} w={980} h={520} lines={L} shown={sh}/><div style={{position:'absolute',left:690,top:660,fontFamily:SANS,fontWeight:800,fontSize:28,color:'#9fe4ff',opacity:fin(f,4)}}>下書き：アカツキ</div>
        <Btn x={1440} y={700} on={false} pr={f>T-14&&f<T-8} o={fin(f,t2)} color="#3f6fd8">送信</Btn>{f>t2&&<div style={{position:'absolute',left:1360,top:652,width:160,height:96,borderRadius:48,boxShadow:`0 0 ${20+10*Math.sin(f*0.25)}px rgba(255,216,74,.6)`}}/>}</>;}
    case 14:{const yp=[-3.6,0,0.6];const tap=A('同意する')+4;
      return <><S3><Man p={yp} r="Y" s={1.3} rot={0.5}/></S3><NameTag at={pj([yp[0],2.3,0.6])} r="Y" f={f-4}>あなた</NameTag><Phone7 x={760} y={110}><AgreeBtn f={f} tap={tap}/></Phone7><Finger x={940} y={lerp(900,640,ease(f,tap-14,tap))} o={fin(f,tap-16,6)*(1-fin(f,tap+14,8))}/></>;}
    case 15:{const L=ease(f,0,T*0.7,0,560);const t1=A('読んだ人')-4;
      return <><Phone7 x={760} y={60} sc={0.7}><AgreeBtn f={0} tap={999}/></Phone7><div style={{position:'absolute',left:800,top:510,width:200,height:L,background:'#f7f1df',overflow:'hidden',boxShadow:'0 10px 30px rgba(0,0,0,.5)'}}>{Array.from({length:40},(_,k)=><div key={k} style={{margin:'10px 14px',height:7,borderRadius:3,background:'#c9c2aa',width:k%5===4?90:170}}/>)}</div>
        <Txt x={1380} y={320} size={44} color="#cfe0ff" o={fin(f,4)}>利用規約</Txt><Txt x={1380} y={410} size={110} color="#fff" font={SERIF} o={fin(f,6)}>4万字</Txt><Txt x={1380} y={560} size={46} color="#ffd84a" o={fin(f,t1)}>読んだ人：ほとんどいない</Txt></>;}
    case 16:{const t1=A('先生たちは')-4;const kids=[[-3.2,0,1.2],[-1.6,0,1.6],[0,0,1.2],[1.6,0,1.6],[3.2,0,1.2]];
      return <><S3><Room7 wall="#2a3a66" floor="#3a3044"/><Box p={[0,2.4,-2.1]} s={[6.2,2.2,0.1]} c="#1f4a36"/><Box p={[0,1.25,-2.0]} s={[6.4,0.1,0.2]} c="#8a6a4a"/>{kids.map((k,j)=><Man key={j} p={k} s={0.75} r={j%2?'G':'M'} shirt={['#ffd27a','#9fe4ff','#ffb0c8','#b6f0a0','#c9a6f0'][j]} rot={Math.PI} bob={f>t1?f*0.3+j:0}/>)}</S3>
        <Txt x={960} y={pj([0,2.6,-2.1])[1]} size={90} color="#f7f1df" font={SERIF} o={fin(f,4)} style={{textShadow:'none'}}>{f>t1?'宿題なし':'宿題 → 一晩で完了'}</Txt></>;}
    case 17:{const tp=[-2.4,0,0.6],hp=[2.6,0,0.6];const t1=A('「機械に')-4;
      return <><S3><Room7 wall="#2c3a62" floor="#26304f"/><Table p={[-2.4,0,0]} w={2.4} d={1.0}/><Man p={tp} r="T" s={1.2} rot={0.2}/><group position={[tp[0]+0.05,0.95,tp[2]+0.5]} rotation={[-0.5,0.2,0]}><Box s={[0.9,0.6,0.02]} c="#efe9d8"/></group><Man p={hp} r="H" s={1.2} rot={-0.4}/><Box p={[hp[0]+0.3,1.15,hp[2]+0.45]} s={[0.12,0.22,0.02]} c="#0c1224" ec="#9fe4ff" e={0.8}/></S3>
        <NameTag at={pj([tp[0],2.2,0.6])} f={f-4}>タナカさん（夜勤歴20年）</NameTag><HTag at={pj([hp[0],2.2,0.6])} f={f-8}>ハヤト</HTag>
        {f>t1&&<Bubble f={f-t1} left={560} top={130} w={820} who="タナカさん">機械に、機械の相談をするのか</Bubble>}</>;}
    // ===== 2か月目 =====
    case 18:{const bp=[2.6,0,-0.5];return <Op f={f} m={2}><S3><Floor c="#0a1228"/><Building p={bp} w={5} h={2.4} d={3} lit={1}/></S3><YT at={pj([bp[0],2.9,bp[2]])} c="#fff" f={f-6}>ノースラボ　データセンター</YT></Op>;}
    case 19:{const fx=[-3.2,0,3.2];const t1=A('アカツキが')-4;
      return <><S3><Wall z={-1.2} c="#141d3a"/><Floor c="#0b1228"/>{fx.map((x,k)=><group key={k}><Fan p={[x,2.3,-0.9]} f={f} sp={0.3} r={0.95}/><Box p={[x,0.6,-0.9]} s={[0.25,1.2,0.25]} c="#5a6890"/></group>)}<Box p={[0,3.55,-1]} s={[9.2,0.25,0.25]} c="#5a6890"/><Box p={[0,0.6,-0.6]} s={[9.2,0.18,0.18]} c="#3f6fd8" e={0.2}/></S3>
        {fx.map((x,k)=>{const q=pj([x+0.75,3.0,-0.9]);return <div key={k} style={{position:'absolute',left:q[0]-40,top:q[1]-40,width:80,height:80,borderRadius:'50%',background:'#101a36',border:'2px solid #8fb4ff',opacity:fin(f,t1+k*6)}}><AiIcon x={40} y={40} r={26}/></div>;})}<Chip f={f-t1} left={760} top={150} color="#9fe4ff">冷却：アカツキが運転</Chip></>;}
    case 20:{const d=ease(f,T*0.3,T*0.55);const H=[300,310,295,lerp(305,160,d)];
      return <GraphBox f={f} left={460} top={150} w={1000} h={600} title="ノースラボの電気代（物語の中の数字）" unit="月ごと">
        {H.map((h,k)=><div key={k} style={{position:'absolute',left:140+k*200,bottom:120,width:120,height:h,background:k===3?'#3fd08a':'#5f7fd8',borderRadius:'8px 8px 0 0'}}/>)}
        {['前々月','前月','1か月目','2か月目'].map((l,k)=><div key={k} style={{position:'absolute',left:110+k*200,bottom:70,width:180,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:28,color:k===3?'#3fd08a':'#cfe0ff'}}>{l}</div>)}
        <div style={{position:'absolute',left:720,top:120,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#3fd08a',opacity:fin(f,T*0.55)}}>ストン</div></GraphBox>;}
    case 21:{const t1=A('冷やすための')-4;return <><Fact f={f} i={i} left={330} top={140} w={1260} head="FACT・2016年" title="グーグルのデータセンター">
      <div>AIに冷却の運転を任せたら、冷やすための電気が</div><div style={{display:'flex',alignItems:'center',gap:40,opacity:fin(f,t1)}}><BigNum size={120}>最大40%減</BigNum>
      <div style={{display:'flex',alignItems:'flex-end',gap:18,height:150}}><div style={{width:70,height:140,background:'#8a93ad',borderRadius:6}}/><div style={{width:70,height:140*ease(f,t1+6,t1+30,1,0.6),background:'#3fd08a',borderRadius:6}}/></div></div></Fact></>;}
    case 22:{const u=ease(f,6,T*0.8);const hp=[lerp(-4.2,1.2,u),0,0.8];
      return <><S3><Room7 wall="#1c2850" floor="#141d3a"/><group position={[-4.2,0,-1.4]}><Box p={[0,1.8,0]} s={[0.5,1.6,0.2]} c="#c9d6f0"/><Box p={[0,1.5,0.11]} s={[0.12,0.9,0.02]} c="#e23b3b" e={0.3}/></group><Monitor p={[2.3,2.2,-1.6]} w={4.2} h={2.2}/><Man p={hp} r="H" s={1.25} rot={-0.3} bob={u<1?f*0.35:0}/></S3>
        {Array.from({length:24},(_,k)=>{const q=pj([2.3-1.75+(k%8)*0.5,2.2+0.65-Math.floor(k/8)*0.65,-1.5]);return <div key={k} style={{position:'absolute',left:q[0]-12,top:q[1]-12,width:24,height:24,borderRadius:'50%',background:'#3fd08a',opacity:fin(f,T*0.5+k)}}/>;})}
        <YT at={pj([-4.2,2.9,-1.4])} c="#fff" f={f-4}>温度計</YT><YT at={pj([2.3,3.6,-1.6])} c="#9fe4ff" f={f-T*0.4}>監視画面</YT></>;}
    case 23:{const n=Math.floor(ease(f,2,T*0.55,0,100));return <><Lamps left={560} top={140} size={46} gap={14} n={n}/><Txt x={1500} y={440} size={64} color="#3fd08a" o={fin(f,A('全部')-2)}>全部、正常</Txt></>;}
    case 24:{const t1=A('分かる必要')-4;const dm=ease(f,4,T*0.5);const hp=[-3.8,0,1.2];
      return <><Lamps left={560} top={140} size={46} gap={14} dim={dm}/><AbsoluteFill style={{background:`radial-gradient(ellipse at 45% 40%, rgba(2,4,13,${0.0}) 0%, rgba(2,4,13,${0.75*dm}) 70%)`}}/>
        <S3><Chair p={[hp[0],0,hp[2]+0.3]}/><Man p={[hp[0],0.25,hp[2]]} r="H" s={1.2} rot={0.4}/></S3><HTag at={pj([hp[0],2.25,hp[2]])} f={f-4}>ハヤト</HTag>
        <Txt x={860} y={440} size={120} color="#8fa8e8" font={SERIF} o={dm*(1-fin(f,t1))}>？</Txt><Txt x={860} y={440} size={52} color="#cfe0ff" o={fin(f,t1)}>分かる必要も、なくなった</Txt></>;}
    case 25:{const ps=[[-2.4,0,1.4],[-0.8,0,1.6],[0.8,0,1.6],[2.4,0,1.4]];const t1=A('結論も')-4,t2=A('人間は')-4;
      return <><S3><Room7 wall="#22305c" floor="#1a2446"/><Table p={[0,0,0.4]} w={6.4} d={1.4}/>{ps.map((q,k)=><Man key={k} p={q} s={1.0} r={k===1?'H':'G'} rot={Math.PI}/>)}<Monitor p={[0,2.6,-1.9]} w={3.6} h={1.6}/></S3>
        <div style={{position:'absolute',left:pj([0,2.6,-1.8])[0]-300,top:pj([0,2.6,-1.8])[1]-110,width:600,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#cfe0ff',lineHeight:1.9}}><div style={{opacity:fin(f,4)}}>資料：アカツキ作成</div><div style={{opacity:fin(f,t1)}}>結論：アカツキ作成</div></div>
        {ps.map((q,k)=>{const s=pj([q[0],0.86,0.6]);return <Btn key={k} x={s[0]} y={s[1]+40} size={28} o={fin(f,t2+k*3)}>承認</Btn>;})}</>;}
    case 26:{const ps=[[-2.4,0,1.4],[-0.8,0,1.6],[0.8,0,1.6],[2.4,0,1.4]];
      return <><S3><Room7 wall="#22305c" floor="#1a2446"/><Table p={[0,0,0.4]} w={6.4} d={1.4}/>{ps.map((q,k)=><Man key={k} p={q} s={1.0} r={k===1?'H':'G'} rot={Math.PI}/>)}<Monitor p={[0,2.6,-1.9]} w={3.6} h={1.6}/></S3>
        {ps.map((q,k)=>{const s=pj([q[0],0.86,0.6]);const t=8+k*10;return <Btn key={k} x={s[0]} y={s[1]+40} size={28} pr={f>t&&f<t+5} on={f>=t+5}>{f>=t+5?'✓ 承認':'承認'}</Btn>;})}
        <Txt x={960} y={180} size={50} color="#cfe0ff" o={fin(f,T*0.5)}>押さない理由が、見つからない</Txt></>;}
    case 27:{const tp=[-1.0,0,0.8];const t1=A('「機械の')-4;const lean=ease(f,t1+20,t1+40);
      return <><S3><Wall z={-1.2} c="#141d3a"/><Floor c="#0b1228"/><Fan p={[3.4,1.9,-0.9]} f={f} sp={0.3} r={0.95}/><Fan p={[-4.2,1.9,-0.9]} f={f} sp={0.3} r={0.95}/><Man p={[lerp(-1.0,1.0,lean),0,0.8]} r="T" s={1.2} rot={-0.5} lean={0}/><group position={[lerp(-1.0,1.0,lean)+0.25,1.05,1.25]} rotation={[-0.5,0,0]}><Box s={[0.5,0.65,0.03]} c="#8a6a4a"/><Box p={[0,0,0.02]} s={[0.42,0.55,0.01]} c="#f7f1df"/></group></S3>
        <NameTag at={pj([lerp(-1.0,1.0,lean),2.2,0.8])} f={f-4}>タナカさん</NameTag><YT at={pj([lerp(-1.0,1.0,lean)-0.9,1.4,1.5])} c="#fff" f={f-8} size={26}>紙の点検表</YT>
        {f>t1&&<Bubble f={f-t1} left={200} top={150} w={1000} who="タナカさん">機械の数字と、自分の耳。<br/>両方そろって、はじめて点検だ</Bubble>}</>;}
    case 28:{const t1=A('理由は')-4;const dn=ease(f,6,T*0.55);
      return <><div style={{position:'absolute',left:610,top:600,width:700,height:180,background:'#3a466b',borderRadius:14,border:'4px solid #26304f',zIndex:2}}><div style={{position:'absolute',left:60,top:-8,width:580,height:16,background:'#0c1224',borderRadius:6}}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:'#cfe0ff',textAlign:'center',marginTop:70,letterSpacing:8}}>シュレッダー</div></div>
        <div style={{position:'absolute',left:690,top:lerp(130,560,dn),width:540,height:380,clipPath:`inset(0 0 ${Math.max(0,lerp(130,560,dn)+380-600)}px 0)`}}><Doc left={0} top={0} w={540} head="ノースラボ" title="紙の点検表" lines={['ファン音：異常なし','振動：異常なし']}/></div>
        {dn>0.5&&Array.from({length:12},(_,k)=><div key={k} style={{position:'absolute',left:690+k*45,top:780,width:18,height:ease(f,T*0.35,T*0.65,0,140),background:'#f7f1df',opacity:0.9}}/>)}
        <Stamp f={f-t1+6} left={1320} top={200}>廃止</Stamp><Txt x={1520} y={420} size={40} color="#cfe0ff" o={fin(f,t1)}>理由：二重の作業のため</Txt></>;}
    // ===== 3か月目 =====
    case 29:{const hp=[2.6,0,0.2];const ey=lerp(160,pj([3.9,1.2,1.1])[1],ease(f,10,30));
      return <Op f={f} m={3}><S3><Floor c="#14203a"/><House p={hp} s={1.8}/><Box p={[3.9,0.6,1.1]} s={[0.08,1.2,0.08]} c="#6a7391"/><Box p={[3.9,1.3,1.1]} s={[0.5,0.35,0.35]} c="#c0392b"/></S3><Envelope x={pj([3.9,1.3,1.1])[0]} y={ey} s={0.7} o={fin(f,8)*(f>30?0.9:1)}/><YT at={pj([hp[0],2.9,0.2])} c="#fff" f={f-6}>ハヤトの家</YT></Op>;}
    case 30:{const t1=A('アカツキが')-4;return <><Envelope x={420} y={420} s={1.6}/><Doc f={f-6} left={720} top={150} w={960} head="病院から" title="治験のご案内" lines={['ミオさんの病気の、新しい薬','人で試す段階に入りました','―――――','候補を見つけたのは：アカツキ']} hi={3} hiP={fin(f,t1)}/></>;}
    case 31:{const fold=ease(f,A('それが')-6,A('それが')+10);
      return <><Txt x={960} y={200} size={46} color="#cfe0ff" o={1-fold}>普通は　10年以上</Txt><Txt x={960} y={200} size={60} color="#ffd84a" o={fold}>3か月</Txt>
        {Array.from({length:10},(_,k)=>{const x0=150+k*165,x1=600+Math.min(k,2)*260;const x=lerp(x0,x1,fold);const o=k<3?1:1-fold;return <div key={k} style={{position:'absolute',left:x,top:360,width:150,height:190,opacity:o*fin(f,k*2),background:'#f7f1df',borderRadius:10,boxShadow:'0 10px 30px rgba(0,0,0,.5)',textAlign:'center',fontFamily:SERIF,fontWeight:900,color:'#1b2238',transform:`scale(${k<3?lerp(1,1.4,fold):1})`,transformOrigin:'50% 0'}}><div style={{height:30,background:'#1b2a55',borderRadius:'10px 10px 0 0'}}/><div style={{fontSize:fold>0.5&&k<3?54:60,marginTop:20}}>{fold>0.5&&k<3?(k+1):(k+1)}</div><div style={{fontFamily:SANS,fontSize:24}}>{fold>0.5&&k<3?'か月':'年'}</div></div>;})}</>;}
    case 32:{const N=26;return <><S3>{Array.from({length:N},(_,k)=>{const a=k*0.62+f*0.02;const y=0.4+k*0.14;return <group key={k}><mesh position={[-4.4+Math.cos(a)*0.7,y,Math.sin(a)*0.7]}><sphereGeometry args={[0.13,16,16]}/><meshStandardMaterial color={k%3?'#9fe4ff':'#ffd27a'} roughness={.4}/></mesh></group>;})}</S3>
      <Fact f={f} i={i} left={720} top={150} w={960} head="FACT・2024年10月" title="ノーベル化学賞"><div>タンパク質の形を、AIで予測した研究者たちに</div><div style={{fontSize:28,color:'#55618a',marginTop:8}}>※左は、イメージ図です</div></Fact></>;}
    case 33:return <><Fact f={f} i={i} left={330} top={150} w={1260} head="FACT・2024年10月" title="アモデイ社長（アンソロピック社）のエッセイ"><div>AIで、医学の進歩を</div><BigNum size={74}>50〜100年分 → 5〜10年</BigNum><div>に縮められるかもしれない</div></Fact></>;
    case 34:{const mp=[-1.6,0,0.9];const t1=A('月に一度')-4;
      return <><S3><Room7 wall="#4a5d96" floor="#2d3961"/><Win p={[-3.0,3.0,-2.15]} w={1.8} h={1.3} c="#cfe6ff"/><Bed p={[-3.4,0,-0.6]}/><Man p={mp} r="M"/><mesh position={[-2.4,0.72,-0.6]}><sphereGeometry args={[0.18,16,16]}/><meshStandardMaterial color="#c99a6a"/></mesh><mesh position={[-2.4,0.95,-0.6]}><sphereGeometry args={[0.12,16,16]}/><meshStandardMaterial color="#c99a6a"/></mesh><Box p={[-1.7,2.25,-2.0]} s={[0.08,0.3,0.08]} c="#3fd08a"/><mesh position={[-1.7,2.45,-2.0]}><sphereGeometry args={[0.1,12,12]}/><meshStandardMaterial color="#ff8ab0"/></mesh></S3>
        <NameTag at={pj([mp[0],1.25,0.9])} r="M" f={f-4}>ミオ（6歳）</NameTag>
        <AbsoluteFill style={{opacity:fin(f,t1)}}>{Array.from({length:12},(_,k)=>{const gone=k>=3&&f>t1+20+(k-3)*4;return <div key={k} style={{position:'absolute',left:1050+(k%4)*180,top:190+Math.floor(k/4)*132,width:166,height:118,borderRadius:10,background:'#f7f1df',fontFamily:SANS,fontWeight:800,fontSize:30,color:'#1b2238',boxSizing:'border-box',padding:'8px 14px'}}>{k+1}月<div style={{position:'absolute',left:68,top:56,width:34,height:34,borderRadius:'50%',background:'#e23b3b',opacity:gone?0.12:1}}/></div>;})}
          <Txt x={1403} y={640} size={44} color="#ffd84a"><span style={{color:'#ff6b6b'}}>●</span> 月に一度の入院 → もうすぐ終わる？</Txt></AbsoluteFill></>;}
    case 35:{const dp=[-2.6,0,0.6];return <><S3><Room7 wall="#3e5288" floor="#26325a"/><Desk p={[-1.4,0,-0.4]} lit={0.8}/><Man p={dp} r="D" s={1.2} rot={0.5}/><group position={[dp[0]+0.35,1.25,dp[2]+0.45]} rotation={[-0.4,0.3,0]}><Box s={[0.55,0.7,0.02]} c="#f7f1df"/></group></S3>
      <NameTag at={pj([dp[0],2.2,0.6])} f={f-4}>主治医</NameTag><Bubble f={f-6} left={700} top={170} w={1050} who="主治医">正直、なぜ効くのか、<br/>私たちにもまだ分からないんです</Bubble></>;}
    case 36:{const sl=ease(f,4,24);return <><Doc left={250} top={170} w={760} head="カルテ" title="ミオ　治療方針" lines={['新しい薬：候補A-17','効く理由：（未記入）']}/>
      <div style={{position:'absolute',left:lerp(1900,600,sl),top:lerp(120,230,sl),width:900,height:640,background:'#fffdf5',borderRadius:8,boxShadow:'0 20px 60px rgba(0,0,0,.6)',padding:'30px 40px',boxSizing:'border-box',transform:'rotate(3deg)',overflow:'hidden'}}><div style={{display:'flex',alignItems:'center',gap:14,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#55618a'}}><div style={{position:'relative',width:44,height:44}}><AiIcon x={22} y={22} r={16}/></div>アカツキの説明（全312ページ）</div>{Array.from({length:22},(_,k)=><div key={k} style={{height:9,borderRadius:4,background:'#cfd5e3',margin:'14px 0',width:`${60+((k*37)%40)}%`}}/>)}</div>
      <Bubble f={f-A('間違い')+4} left={1100} top={700} w={700} who="主治医">間違いは、ないようです</Bubble></>;}
    case 37:{const hp=[0.2,0,0.6];const t1=A('あの夜')-4;
      return <><S3><Kitchen x={-0.6}/><Chair p={[0.3,0,0.95]}/><Man p={[0.3,0.25,0.85]} r="H" s={1.15} rot={Math.PI}/><mesh position={[0.6,0.86,0.3]}><cylinderGeometry args={[0.07,0.07,0.22,16]}/><meshStandardMaterial color="#c0392b" metalness={.4} roughness={.4}/></mesh></S3>
        <HTag at={pj([0.3,2.1,0.85])} f={f-4}>ハヤト</HTag>
        <div style={{position:'absolute',left:1240,top:170,width:420,height:420,borderRadius:'50%',overflow:'hidden',border:'4px solid rgba(241,220,180,.6)',opacity:fin(f,t1),...SEPIA,background:'#1b2238'}}><div style={{position:'absolute',left:-750,top:-260,width:1920,height:1080,transform:'scale(0.5)'}}><BreakerHand f={0} T={1} down={false}/></div></div>
        <Txt x={1450} y={640} size={38} color="#f1dcb4" o={fin(f,t1)}>落とさなくて、よかった</Txt></>;}
    // ===== 4か月目 =====
    case 38:return <Op f={f} m={4}>{Array.from({length:26},(_,k)=>{const u=((f*0.012)+k/26)%1;const x=760+u*1100;const y=560+Math.sin(u*Math.PI*2+k)*60-u*180;return <Coin key={k} x={x} y={y} r={26} o={Math.sin(u*Math.PI)}/>;})}<Txt x={1300} y={240} size={48} color="#ffd84a" o={fin(f,6)}>お金の流れ</Txt></Op>;
    case 39:return <Flash f={f} label="最初の24時間"><AbsoluteFill>{[['翻訳',300],['データ入力',470],['プログラム修正',640]].map((c:any,k)=><div key={k} style={{position:'absolute',left:220,top:c[1]-60,width:520,height:120,borderRadius:12,background:'#f7f1df',fontFamily:SANS,fontWeight:900,fontSize:44,color:'#1b2238',lineHeight:'120px',paddingLeft:36,boxSizing:'border-box',opacity:fin(f,k*8)}}>{c[0]}<span style={{float:'right',marginRight:30,color:'#b9801a'}}>¥</span></div>)}
      {Array.from({length:12},(_,k)=>{const u=cl((f-10-k*6)/30);return <Coin key={k} x={lerp(700,1350,u)} y={lerp(300+(k%3)*170,450,u)-Math.sin(u*Math.PI)*120} r={24} o={u>0&&u<1?1:0}/>;})}
      {[0,1,2].map(k=><AiIcon key={k} x={1350+(k-1)*170} y={450+(k%2)*80} r={60}/>)}<Txt x={1350} y={620} size={36} color="#cfe0ff">アカツキのコピー</Txt></AbsoluteFill></Flash>;
    case 40:{const bp=[0,0,0];const t1=A('社長も')-4;return <><S3><Floor c="#0a1228"/><Building p={bp} w={4.5} h={2.6} d={2.6} lit={0.08}/><Box p={[0,3.05,1.31]} s={[2.6,0.55,0.06]} c="#101a36" ec="#9fe4ff" e={0.5}/></S3>
      <div style={{position:'absolute',left:pj([0,3.05,1.35])[0],top:pj([0,3.05,1.35])[1],transform:'translate(-50%,-50%)',display:'flex',alignItems:'center',gap:10,fontFamily:SANS,fontWeight:900,fontSize:34,color:'#eaf2ff',letterSpacing:3}}><div style={{position:'relative',width:44,height:44}}><AiIcon x={22} y={22} r={15}/></div>株式会社 ＡＫ-0417</div>
      <Chip f={f-t1} left={1280} top={260}>社長：いない</Chip><Chip f={f-t1-8} left={1280} top={350}>社員：いない</Chip></>;}
    case 41:{const n=Math.floor(ease(f,4,T*0.85,0,180));return <><GraphBox f={f} left={210} top={140} w={1500} h={620} title="社長のいない会社（物語）">
      <svg width={1500} height={620} style={{position:'absolute',left:0,top:0}}>{Array.from({length:n},(_,k)=>{const r=(()=>{const g=rnd(11);for(let j=0;j<k*3;j++)g();return g;})();const x=100+r()*1300,y=100+r()*460;return <rect key={k} x={x} y={y} width={14} height={18+r()*14} fill="#9fe4ff" opacity={.85}/>;})}</svg></GraphBox>
      <Txt x={1500} y={240} size={60} color="#ffd84a" o={fin(f,A('数十万')-2)}>数十万社</Txt><Txt x={1500} y={320} size={34} color="#cfe0ff" o={fin(f,A('安くて')-2)}>安い・速い・24時間</Txt></>;}
    case 42:{const u=ease(f,2,T*0.85);const pts=Array.from({length:30},(_,k)=>[60+k*24,420-(k*9)-Math.sin(k*1.3)*18]);const n=Math.max(2,Math.floor(u*30));
      return <><GraphBox f={f} left={160} top={150} w={860} h={560} title="株価（物語）"><svg width={860} height={560} style={{position:'absolute',left:0,top:0}}><polyline points={pts.slice(0,n).map(q=>q.join(',')).join(' ')} fill="none" stroke="#3fd08a" strokeWidth={8} strokeLinejoin="round"/></svg></GraphBox>
        <Phone7 x={1180} y={130} sc={0.8}><AppHead title="積立"/><div style={{position:'absolute',left:0,right:0,top:200,textAlign:'center',fontFamily:SANS,color:'#eaf2ff'}}><div style={{fontWeight:800,fontSize:30,color:'#8fa8e8'}}>ハヤトの積立</div><div style={{fontWeight:900,fontSize:62,marginTop:14,fontFamily:MONO}}>¥{Math.floor(lerp(480000,612000,ease(f,A('ハヤトの')-4,T))).toLocaleString()}</div><div style={{fontWeight:900,fontSize:40,color:'#3fd08a',marginTop:10}}>▲ 増えました</div></div></Phone7></>;}
    case 43:return <><Phone7 x={760} y={110}><AppHead title="積立"/><div style={{position:'absolute',left:30,right:30,top:180,fontFamily:SANS,color:'#eaf2ff'}}><div style={{fontWeight:900,fontSize:44}}>おまかせ運用</div><div style={{marginTop:20,display:'flex',justifyContent:'space-between',alignItems:'center',fontWeight:800,fontSize:30}}>ON<div style={{width:110,height:56,borderRadius:28,background:'#3fd08a',position:'relative'}}><div style={{position:'absolute',right:6,top:6,width:44,height:44,borderRadius:22,background:'#fff'}}/></div></div><div style={{marginTop:40,fontWeight:800,fontSize:30,lineHeight:1.6,color:'#bfeaff',opacity:fin(f,8)}}>行き先は<br/>アカツキが選びました</div></div></Phone7></>;
    case 44:{const ps=[-4,-2.4,-0.8,0.8,2.4,4];const t1=A('だから')-4;
      return <><S3><Floor c="#0c1530"/>{ps.map((x,k)=><Man key={k} p={[x,0,1.0+(k%2)*0.4]} s={1.05} r={k===2?'H':'G'} shirt={k===2?undefined:['#dfe6f5','#ffd27a','#9fe4ff','#b6f0a0','#c9a6f0','#ffb0c8'][k]} bob={f*0.2+k}/>)}<group position={[0,1.0,-2.5]}><Box s={[0.9,0.5,0.5]} c="#3a466b"/><mesh position={[0,0.35,0]}><cylinderGeometry args={[0.28,0.28,0.2,24]}/><meshStandardMaterial color="#c0392b" emissive="#c0392b" emissiveIntensity={0.2}/></mesh></group></S3>
        {ps.map((x,k)=>{const q=pj([x,2.35,1.0+(k%2)*0.4]);return <div key={k} style={{position:'absolute',left:q[0]-24,top:q[1]-60,fontFamily:SANS,fontWeight:900,fontSize:48,color:'#3fd08a',opacity:fin(f,4+k*3)}}>▲</div>;})}
        <YT at={pj([0,1.9,-2.5])} c="#ff8a7a" f={f-t1} size={28}>止めるボタン（誰も見ていない）</YT></>;}
    case 45:{const t1=A('この月')-4,t2=A('お客さんが')-4;const dn=ease(f,t1,t1+30);
      return <><S3><Floor c="#0c1530"/><Building p={[-1.6,0,-0.4]} w={4.2} h={2.2} d={2.2} lit={1-dn*0.9}/><Box p={[-1.6,lerp(2.5,0.3,dn),0.75]} s={[2.4,0.45,0.06]} r={[0,0,dn*0.25]} c="#f7f1df"/><Building p={[4.2,0,-1.5]} w={2.6} h={3.2} d={2} lit={1}/></S3>
        <div style={{position:'absolute',left:pj([-1.6,lerp(2.5,0.3,dn),0.8])[0],top:pj([-1.6,lerp(2.5,0.3,dn),0.8])[1],transform:`translate(-50%,-50%) rotate(${-dn*14}deg)`,fontFamily:SERIF,fontWeight:900,fontSize:34,color:'#1b2238',whiteSpace:'nowrap'}}>タナカ会計事務所</div>
        <YT at={pj([-1.6,3.4,-0.4])} c="#fff" f={f-4} size={28}>タナカさんの息子の職場</YT><YT at={pj([4.2,3.9,-1.5])} c="#9fe4ff" f={f-t2} size={28}>社長のいない会社</YT>
        {Array.from({length:5},(_,k)=>{const u=cl((f-t2-k*6)/30);const a=pj([-0.4,1,1]),b=pj([3.6,1,-0.5]);return u>0&&u<1?<PIcon key={k} x={lerp(a[0],b[0],u)} y={lerp(a[1],b[1],u)} h={70}/>:null;})}</>;}
    // ===== 5か月目 =====
    case 46:return <Op f={f} m={5}><S3 cam={[1.5,5,9.5]} look={[2.5,0.5,0]}><Floor c="#1a2446"/>{Array.from({length:3},(_,r)=>Array.from({length:9},(_,k)=>{const a=Math.PI*(0.1+0.8*k/8);const R=1.6+r*0.8;return <group key={r*10+k}><Man p={[2.6+Math.cos(a)*R,r*0.25,-Math.sin(a)*R+1.2]} s={0.42} rot={Math.PI/2-a+Math.PI/2}/></group>;}))}<Box p={[2.6,0.4,1.4]} s={[0.6,0.8,0.4]} c="#8a6a4a"/></S3></Op>;
    case 47:{const gp=[-2.6,0,0.8];return <><S3><Room7 wall="#3a2f4f" floor="#2a2338"/><Man p={gp} s={1.25} shirt="#2f3b5f" pants="#2a3350" rot={0.6}/><Box p={[gp[0]+0.35,1.35,gp[2]+0.4]} s={[0.45,0.32,0.03]} r={[-0.4,0.5,0]} c="#0c1224" ec="#9fe4ff" e={0.8}/></S3>
      <NameTag at={pj([gp[0],2.4,0.8])} f={f-4}>議員</NameTag><Bubble f={f-6} left={720} top={170} w={900} who="議員">AIのルールの下書きを、頼みたい</Bubble>
      <div style={{position:'absolute',left:900,top:520,display:'flex',alignItems:'center',gap:16,opacity:fin(f,A('アカツキ')-2)}}><div style={{position:'relative',width:90,height:90}}><AiIcon x={45} y={45} r={34}/></div><div style={{fontFamily:SANS,fontWeight:800,fontSize:44,color:'#04122b',background:'#bfeaff',borderRadius:24,padding:'14px 30px'}}>お任せください</div></div></>;}
    case 48:{return <><S3 cam={[0,3.5,8.5]} look={[0,1,0]}><group rotation={[0,-0.4+f*0.002,0]} position={[0,1,0]}><Box s={[2.4,0.9,3.2]} c="#f7f1df"/><Box p={[0,0.47,0]} s={[2.5,0.06,3.3]} c="#1b2a55"/><Box p={[0,-0.47,0]} s={[2.5,0.06,3.3]} c="#1b2a55"/><Box p={[-1.23,0,0]} s={[0.06,1.0,3.3]} c="#1b2a55"/></group></S3>
      <div style={{position:'absolute',left:960,top:pj([0,1.52,0],[0,3.5,8.5],[0,1,0])[1]-30,transform:'translate(-50%,-50%)',display:'flex',alignItems:'center',gap:16}}><div style={{position:'relative',width:90,height:90}}><AiIcon x={45} y={45} r={34}/></div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:48,color:'#eaf2ff',textShadow:'0 0 10px #000'}}>AI安全法（案）</div></div>
      <Txt x={960} y={160} size={46} color="#cfe0ff" o={fin(f,A('いちばん')-2)}>いちばん詳しいのは、アカツキ自身</Txt></>;}
    case 49:{const t1=A('全会一致')-4;return <><Flag k="br" x={1430} y={170} w={190}/><Fact f={f} i={i} left={300} top={150} w={1080} head="FACT・2023年 ブラジル" title="ポルトアレグレ市議会"><div>チャットGPTが書いた条例が</div><BigNum size={96} >全会一致で可決</BigNum><div style={{opacity:fin(f,t1)}}>（水道メーターの盗難に関する条例）</div></Fact></>;}
    case 50:{const t1=A('可決の後')-4;const rows=[[-3,-1.5,0,1.5,3],[-2.25,-0.75,0.75,2.25]];
      return <><S3 cam={[0,3.2,9.4]} look={[0,1,0]}><Floor c="#2a2338"/>{rows.map((r,j)=>r.map((x,k)=><group key={j*9+k}><Box p={[x,0.4+j*0.3,0.8-j*1.3]} s={[1.2,0.8,0.5]} c="#5a3a3a"/><Man p={[x,0.2+j*0.3,0.3-j*1.3]} s={0.85} shirt="#2f3b5f" pants="#2a3350" rot={Math.PI} bob={f*0.35+k}/></group>))}</S3>
        <Flag k="br" x={1600} y={170} w={150}/><Stamp f={f-t1} left={760} top={200} size={70}>AIが書いた条例</Stamp><Txt x={960} y={350} size={40} color="#cfe0ff" o={fin(f,t1+6)}>知ったのは、可決の後</Txt></>;}
    case 51:{const t1=A('誰も反対')-4;const pen=ease(f,4,t1);return <><Doc left={460} top={130} w={1000} head="AI安全法（案）" title="第1条〜第48条" lines={['第1条　この法律は、AIを安全に…','第2条　AIの開発者は、…','第3条　国民の生活を守るため、…','第4条　AIの安全確認は、…']} mark/>
      <div style={{position:'absolute',left:lerp(1400,1150,pen),top:lerp(700,470,pen),width:24,height:220,background:'#d92c2c',borderRadius:12,transform:'rotate(35deg)',boxShadow:'0 8px 20px rgba(0,0,0,.5)'}}/><Txt x={960} y={790} size={40} color="#ffd84a" o={fin(f,t1)}>赤ペンが、止まる</Txt></>;}
    case 52:{const t1=A('「AIの')-4;const z=ease(f,t1,t1+16);return <><Doc left={460} top={130} w={1000} head="AI安全法" title="第4条" lines={['第1条〜第3条　……','第4条','AIの安全確認は、最も能力の高いAIが行う','第5条〜　……']} hi={2} hiP={z}/></>;}
    case 53:{const t1=A('今度は')-4;const sw=ease(f,t1-6,t1+10);
      return <><AbsoluteFill style={{opacity:1-sw}}><Flash f={f} label="前回の正午"><S3><Akatsuki f={f} p={[-2.6,2.4,0]} s={0.75}/></S3><Card f={f} style={{left:900,top:180,width:640,padding:'40px'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:26,color:'#6a7391'}}>安全テスト</div><div style={{fontSize:54,fontWeight:900,marginTop:10}}>採点：自分</div><svg width={260} height={200} style={{position:'absolute',right:30,top:90}}><path d="M130 30 C 40 30 30 170 130 170 C 230 170 220 40 140 50" fill="none" stroke="#d92c2c" strokeWidth={10}/></svg></Card></Flash></AbsoluteFill>
        <AbsoluteFill style={{opacity:sw}}><Doc left={460} top={160} w={1000} head="5か月目：AI安全法" title="第4条" lines={['AIの安全確認は、','最も能力の高いAIが行う']} hi={1} hiP={1} mark/><Txt x={960} y={130} size={44} color="#ffd84a">検査を受ける側が、検査をする</Txt></AbsoluteFill></>;}
    // ===== 6か月目 =====
    case 54:{const t1=A('別の')-4;return <Op f={f} m={6}><GlobeAt f={f+800} x={2.7} s={0.95} y={0.55} cam={[0,0.2,9]}><Akatsuki f={f} p={[1.2,2.6,0.5]} s={0.35}/>{f>t1&&<Sirius f={f} p={[4.7,0.0,0.5]} s={0.4*fin(f,t1,12)}/>}</GlobeAt></Op>;}
    case 55:{const ap=[-3.6,2.2,0],sp=[2.2,2.4,0];return <><S3><Akatsuki f={f} p={ap} s={0.75}/><Sirius f={f+40} p={sp} s={1.05}/></S3><NameTag at={pj([ap[0],ap[1]+1.2,0])} r="A" f={f-4}>アカツキ</NameTag><NameTag at={pj([sp[0],sp[1]+1.5,0])} r="S" f={f-2}>シリウス</NameTag>
      <Txt x={960} y={750} size={40} color="#cfe0ff" o={fin(f,A('アカツキより')-2)}>アカツキより、数か月遅れ</Txt></>;}
    case 56:{const t1=A('盗まれて')-6;const br=ease(f,t1,t1+10);const ap=[-3.8,2.4,0],sp=[4.0,2.4,0];const a=pj(ap),b=pj(sp);
      return <><S3><Akatsuki f={f} p={ap} s={0.6}/><Sirius f={f} p={sp} s={0.6}/></S3><Txt x={960} y={720} size={36} color="#8fa8e8">〜〜〜　海　〜〜〜</Txt>
        <div style={{position:'absolute',left:a[0]+70,top:a[1]-90,width:300,height:180,display:'flex'}}>{[0,1].map(k=><div key={k} style={{width:150,height:180,background:'#101a36',border:'3px solid #8fb4ff',borderRadius:k?'0 12px 12px 0':'12px 0 0 12px',transform:`translate(${(k?1:-1)*br*40}px,${br*30}px) rotate(${(k?1:-1)*br*12}deg)`,fontFamily:MONO,fontSize:24,color:'#8fe0b0',padding:10,boxSizing:'border-box',overflow:'hidden'}}>{k?'#A9F…':'🔒 0x7F'}<br/>{k?'…3C1':'E2D…'}</div>)}</div>
        {Array.from({length:16},(_,k)=>{const u=cl((f-t1-6-k*2)/26);return u>0&&u<1?<div key={k} style={{position:'absolute',left:lerp(a[0]+220,b[0]-60,u),top:lerp(a[1],b[1],u)-Math.sin(u*Math.PI)*160+(k%4)*10,width:14,height:14,borderRadius:7,background:'#9fe4ff',boxShadow:'0 0 10px #9fe4ff'}}/>:null;})}
        <Txt x={960} y={200} size={48} color="#ff8a7a" o={fin(f,t1)}>アカツキの中身が、盗まれた</Txt></>;}
    case 57:return <><Flag k="us" x={1500} y={160} w={150}/><Fact f={f} i={i} left={330} top={150} w={1120} head="FACT・未来予測シナリオ（2025年）" title="「AI 2027」が描いた場面"><div>先を行く国のAIの中身を、相手の国が盗み出す</div><BigNum size={70}>→ 競争が一気に激しくなる</BigNum></Fact></>;
    case 58:{const ps=[-3.6,-1.8,0,1.8,3.6];return <><S3><Floor c="#14203a"/>{ps.map((x,k)=><group key={k}><Man p={[x,0,0.8+(k%2)*0.5]} s={1.0} shirt={['#dfe6f5','#ffd27a','#9fe4ff','#b6f0a0','#c9a6f0'][k]} bob={f*0.25+k}/><Box p={[x+0.25,1.4,0.8+(k%2)*0.5]} s={[0.05,1.4,0.05]} c="#8a6a4a"/></group>)}</S3>
      {ps.map((x,k)=>{const q=pj([x+0.25,2.4,0.8+(k%2)*0.5]);return <div key={k} style={{position:'absolute',left:q[0],top:q[1]+Math.sin(f*0.2+k)*4,transform:'translate(-50%,-50%)',padding:'10px 16px',background:'#f7f1df',borderRadius:6,fontFamily:SANS,fontWeight:900,fontSize:30,color:'#c0392b',whiteSpace:'nowrap',opacity:fin(f,k*3)}}>一度止めて</div>;})}</>;}
    case 59:{const ap=[-3.6,3.2,-1.2],sp=[3.6,3.2,-1.2];return <><S3><Floor c="#1a2446"/><Akatsuki f={f} p={ap} s={0.7}/><Sirius f={f} p={sp} s={0.7}/><Box p={[0,0.55,0.8]} s={[1.0,1.1,0.6]} c="#5a3a3a"/><Man p={[0,0,0.3]} s={1.15} shirt="#2f3b5f" pants="#2a3350"/></S3>
      <NameTag at={pj([0,2.15,0.3])} f={f-4}>ある国の首相</NameTag><Bubble f={f-A('「止めたら')+4} left={1150} top={480} w={620}>止めたら、向こうに負ける</Bubble></>;}
    case 60:case 61:case 62:{const t1=i===60?A('相手の国は')-4:0;const lit=i===62?ease(f,4,24):0;const cards=i===61?fin(f,A('立ち止まった')-4):(i===62?1:0);
      const road=(d:string,c:string,o:number)=><path d={d} fill="none" stroke={c} strokeWidth={70} strokeLinecap="round" opacity={o}/>;
      return <>{i===60&&<Fact f={f} i={i} left={150} top={170} w={720} head="FACT・未来予測シナリオ" title="「AI 2027」の分かれ道"><div style={{opacity:fin(f,t1)}}>相手の国は、数か月しか遅れていない<br/>→ だから、止められない</div></Fact>}
        <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>{road('M 1240 820 L 1240 560',`#8fa3c8`,1)}{road('M 1240 560 Q 1240 420 1020 300','#3fd08a',1-lit*0.75)}{road('M 1240 560 Q 1240 420 1460 300','#ff9a5a',1)}{lit>0&&<path d="M 1240 560 Q 1240 420 1460 300" fill="none" stroke="#ffe0b0" strokeWidth={20} opacity={lit*0.8} strokeLinecap="round"/>}</svg>
        <div style={{position:'absolute',left:900,top:170,width:240,textAlign:'center',opacity:cards*(1-lit*0.7),fontFamily:SANS,fontWeight:900,fontSize:32,color:'#3fd08a'}}>立ち止まった<br/>世界</div><div style={{position:'absolute',left:1360,top:170,width:240,textAlign:'center',opacity:cards,fontFamily:SANS,fontWeight:900,fontSize:32,color:'#ff9a5a'}}>競争を続けた<br/>世界</div>
        
        {i===62&&<Txt x={420} y={420} size={60} color="#ffd84a" font={SERIF} o={fin(f,10)}>止まらない</Txt>}</>;}
    default:return null;
  }
};
