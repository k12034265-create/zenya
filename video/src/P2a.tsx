import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {frames,SERIF,SANS,ease,Globe} from './Pilot';
import {Box,Floor,Wall,Desk,Bed,Win,Paper,Stamp,Bubble,Panel,Glow} from './Ep';
import {cl,lerp,pj,S3,mkAt,fin,Txt,AITag,HTag,NTag,XX,Disc,Arr,AiIcon,PIcon,Clock2D,CodeBox,Cage,Arm,Mag,Ph,Person,HAYATO,AiNet,CAM,LOOK} from './Kit';

const X=(px:number)=>(px-960)/960*6.08; // 画面x → 3Dのx（z=0, おおよそ）
export const Room:React.FC<any>=({x=0,w=5.4,wall='#16224a',floor='#0e1730',zb=-1.6})=>(<group><mesh position={[x,2.4,zb]}><planeGeometry args={[w,4.8]}/><meshStandardMaterial color={wall} roughness={1}/></mesh><Box p={[x,-0.03,0.2]} s={[w,0.06,3.6]} c={floor}/></group>);

export const VA:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);const A=mkAt(i,T);
  switch(i){
    // ---------- 午前1時 ----------
    case 16:{const ap=[-3.3,2.3,0];const a=pj(ap);const sy=60+((f*5)%440);
      return <><S3><AiNet f={f} p={ap} s={1.25}/></S3>
        <AITag at={pj([ap[0],ap[1]+1.42,0])} f={f-6}>アカツキ</AITag>
        <CodeBox x={1010} y={150} w={740} h={530} off={f*1.2} title="アカツキを作っているプログラム" scan={sy} o={fin(f,A('自分を作って')-8)}/>
        <svg width={1920} height={1080} style={{position:'absolute',opacity:0.55*fin(f,A('読み始めます')-6)}}><polygon points={`${a[0]+170},${a[1]} 1010,${150+54+sy-14} 1010,${150+54+sy+20}`} fill="#9fe4ff" opacity={.35}/></svg></>;}
    case 17:{const t2=A('読むのに');const ap=[3.2,2.35,0];const sec=ease(f,t2+8,t2+34,0,4);const R=f>=t2-4;
      return <><S3>{[-4.7,-3.2,-1.7].map((x,k)=><group key={k}><Desk p={[x,0,0]} lit={1}/><Person p={[x,0,0.8]} s={0.95} rot={Math.PI} shirt={['#dfe6f5','#cfe3d6','#e6d9cf'][k]}/></group>)}{R&&<AiNet f={f*3} p={ap} s={1.05*fin(f,t2-4,12)}/>}</S3>
        <div style={{position:'absolute',left:958,top:130,width:4,height:590,background:'rgba(143,180,255,.35)'}}/>
        <Txt x={480} y={150} size={40} color="#cfe0ff">書くのに</Txt><NTag at={[pj([-3.2,1.75,0.8])[0],pj([-3.2,1.75,0.8])[1]]} f={f-8}>人間の研究者</NTag>
        <Txt x={480} y={270} size={120} color="#fff" o={fin(f,A('何年も')-4)}>何年も</Txt>
        <AbsoluteFill style={{opacity:fin(f,t2-4)}}><AITag at={pj([ap[0],ap[1]+1.22,0])}>アカツキ</AITag>
          <Txt x={1465} y={668} size={104} color="#ffd84a"><span style={{fontSize:44,color:'#cfe0ff'}}>読むのに </span>{sec.toFixed(sec<4?1:0)}<span style={{fontSize:56}}>秒</span></Txt></AbsoluteFill></>;}
    case 18:{const t1=A('直したアカツキ'),t2=A('賢くなったアカツキ'),t3=A('また直す');const xs=[-4.5,-1.5,2.2],ss=[0.55,0.85,1.2],ns=[30,70,130];const y=2.5;const on=[0,t1,t2];
      return <><S3>{[0,1,2].map(k=>f>=on[k]?<AiNet key={k} f={f} p={[xs[k],y,0]} s={ss[k]*ease(f,on[k],on[k]+12,0.4,1)} n={ns[k]} power={0.8+k*0.4}/>:null)}</S3>
        <AITag at={pj([xs[0],y+0.75,0])} f={f-4}>アカツキ</AITag>
        {[0,1,2].map(k=>{const st=[t1,t2,t3][k]-10;const a=pj([xs[k]+ss[k]+0.15,y,0]);const b=k<2?pj([xs[k+1]-ss[k+1]-0.15,y,0]):pj([5.3,y,0]);return <div key={k}><Arr a={a} b={b} p={ease(f,st,st+12)}/><Txt x={(a[0]+b[0])/2} y={a[1]-48} size={44} color="#ffd84a" o={fin(f,st)}>直す</Txt></div>;})}
        <Txt x={pj([xs[1],0,0])[0]} y={pj([xs[1],y-ss[1]-0.45,0])[1]} size={36} color="#cfe0ff" o={fin(f,t1+6)}>前より賢い</Txt>
        <Txt x={pj([xs[2],0,0])[0]} y={pj([xs[2],y-ss[2]-0.4,0])[1]} size={36} color="#cfe0ff" o={fin(f,t2+6)}>もっと賢い</Txt></>;}
    case 19:{const t1=A('賢い機械は'),t2=A('だから最初の一台'),t3=A('人類が作る最後');const y=2.6;const hp=[0.7,1.75,0];const xs=[2.0,3.35,4.85],ss=[0.36,0.52,0.72];
      return <><Paper f={f-4} left={110} top={150} w={760} head="論文 ・ 1965年" title="I. J. グッド（数学者）"><div style={{opacity:fin(f,t1)}}>賢い機械は、<br/>もっと賢い機械を作れる。</div></Paper>
        <AbsoluteFill style={{opacity:fin(f,t1)}}><S3><Person p={hp} s={1.0} shirt="#f1ead9"/>{[0,1,2].map(k=>{const st=t1+8+k*((t2-t1)/3.4);return f>=st?<AiNet key={k} f={f} p={[xs[k],y,0]} s={ss[k]*ease(f,st,st+12,0.3,1)} n={[30,60,110][k]}/>:null;})}</S3>
          <NTag at={pj([hp[0],hp[1]+1.72,0])}>人類</NTag>
          {[0,1,2].map(k=>{const st=t1+k*((t2-t1)/3.4);const a=k===0?pj([hp[0]+0.4,y,0]):pj([xs[k-1]+ss[k-1]+0.1,y,0]);const b=pj([xs[k]-ss[k]-0.1,y,0]);return <Arr key={k} a={a} b={b} p={ease(f,st,st+10)} color={k===0?'#ffd84a':'#9fe4ff'} w={7} head={18}/>;})}
          <Txt x={pj([xs[0],0,0])[0]} y={pj([0,y-0.85,0])[1]} size={36} color="#ffd84a" o={fin(f,t2)}>最初の一台</Txt>
          <Txt x={pj([2.9,0,0])[0]} y={pj([0,y-1.75,0])[1]} size={54} color="#ffd84a" o={fin(f,t3)}>人類が作る、最後の発明</Txt></AbsoluteFill></>;}
    case 20:{const t1=A('20万体'),t2=A('最高のプログラマー'),t3=A('30倍');const n=Math.round(200*ease(f,t1,t1+50));
      return <><Paper f={f-4} left={100} top={150} w={700} head="未来予測 ・ 2025年" title="AI 2027"><div style={{opacity:fin(f,t1)}}>20万体のAIが、<br/>同時に働く場面</div></Paper>
        <AbsoluteFill style={{opacity:fin(f,t1-6)}}><Txt x={1380} y={170} size={64} color="#9fe4ff">AI {(n*1000).toLocaleString()}体</Txt>
          <div style={{position:'absolute',left:1005,top:225,width:750,display:'grid',gridTemplateColumns:'repeat(25,30px)',gridAutoRows:'30px'}}>{Array.from({length:200},(_,k)=><div key={k} style={{width:16,height:16,margin:7,borderRadius:'50%',background:k<n?'#9fe4ff':'rgba(143,180,255,.15)',boxShadow:k<n?'0 0 8px #6fd0ff':'none'}}/>)}</div>
          <Txt x={1380} y={488} size={26} color="#8fa8e8">● ＝ 1,000体</Txt></AbsoluteFill>
        <AbsoluteFill style={{opacity:fin(f,t2-4)}}><Txt x={1380} y={570} size={46}>＝ 最高のプログラマー 50,000人</Txt></AbsoluteFill>
        <Txt x={1380} y={655} size={70} color="#ffd84a" o={fin(f,t3-4)}>× 30倍の速さ</Txt></>;}
    case 21:{const t1=A('人間の1か月'),t2=A('1日で'),t3=A('アカツキの夜は');const q=ease(f,t1+10,t2+8);const B=fin(f,t3-8,12);const hr=1;const ar=lerp(1,6,ease(f,t3+6,t3+30));
      return <><AbsoluteFill style={{opacity:1-B}}>
          <Txt x={520} y={170} size={44} color="#cfe0ff">人間の1か月</Txt>
          <div style={{position:'absolute',left:245,top:215,display:'grid',gridTemplateColumns:'repeat(6,92px)',gridAutoRows:'84px'}}>{Array.from({length:30},(_,k)=><div key={k} style={{width:80,height:72,borderRadius:8,background:k<q*30?'#3f6fd8':'#f7f1df',color:k<q*30?'#fff':'#1b2238',fontFamily:SANS,fontWeight:800,fontSize:32,textAlign:'center',lineHeight:'72px'}}>{k+1}</div>)}</div>
          <Arr a={[850,430]} b={[1180,430]} p={ease(f,t1,t1+14)}/><Txt x={1015} y={370} size={64} color="#ffd84a">30倍</Txt>
          <AbsoluteFill style={{opacity:fin(f,t2-6)}}><Txt x={1440} y={170} size={44} color="#9fe4ff">アカツキの1日</Txt><div style={{position:'absolute',left:1330,top:320,width:220,height:220,borderRadius:18,background:'#3f6fd8',boxShadow:'0 0 50px rgba(63,111,216,.8)',fontFamily:SANS,fontWeight:900,fontSize:130,color:'#fff',textAlign:'center',lineHeight:'220px'}}>1</div></AbsoluteFill></AbsoluteFill>
        <AbsoluteFill style={{opacity:B}}><Clock2D cx={700} cy={420} r={235} hour={hr} lit={0} arc={[1,ar+0.01]}/><Txt x={1380} y={330} size={50} color="#cfe0ff">アカツキの夜</Txt><Txt x={1380} y={470} size={110} color="#ffd84a">残り5時間</Txt></AbsoluteFill></>;}
    case 22:{const t1=A('向こうでは'),t2=A('朝には');const m=1+Math.floor(cl((f-t1)/(t2-t1+1))*4.99);const g=cl((f-t1)/(T-t1));const ap=[3.1,2.45,0];const dawn=ease(f,t2,T);
      const wc=`rgb(${Math.round(lerp(14,255,dawn))},${Math.round(lerp(28,214,dawn))},${Math.round(lerp(68,160,dawn))})`;
      return <><S3><Room x={-3.2}/><Win p={[-3.4,3.1,-1.55]} w={1.8} h={1.3} c={wc} moon={dawn<0.4}/><Bed p={[-3.2,0,0.3]} c="#a9b9d6"/><group position={[-2.35,0.76,0.3]} rotation={[0,0,Math.PI/2]}><Person s={0.9} shirt="#ff9a5a" pants="#7a4a2a"/></group><Box p={[-2.75,0.72,0.3]} s={[1.5,0.34,1.14]} c="#7f93c2"/>
          {f>=t1-6&&<AiNet f={f*2} p={ap} s={lerp(0.7,1.2,g)*fin(f,t1-6,12)} n={[40,60,85,110,140][m-1]} power={0.8+g}/>}</S3>
        <div style={{position:'absolute',left:958,top:130,width:4,height:590,background:'rgba(143,180,255,.35)'}}/>
        <Tag2 at={pj([-3.85,1.25,0.3])} f={f-6}>あなた</Tag2>
        <Txt x={pj([-3.6,0,0])[0]+70} y={pj([0,1.9,0])[1]+Math.sin(f/9)*6} size={50} color="#cfe0ff" o={1-dawn}>Zzz</Txt>
        <AbsoluteFill style={{opacity:fin(f,t1-6)}}><AITag at={pj([ap[0],ap[1]+1.38,0])}>アカツキ</AITag><Txt x={pj(ap)[0]} y={672} size={64} color="#ffd84a">研究 {m}か月分</Txt></AbsoluteFill></>;}
    // ---------- 午前3時 ----------
    case 23:{const ap=[0,2.75,0];const t1=A('最初の大きな判断');const a=pj([0,1.6,0]);
      return <><S3><AiNet f={f} p={ap} s={0.95} n={110}/></S3><AITag at={pj([0,ap[1]+1.1,0])} f={f-4}>アカツキ</AITag>
        <Arr a={[a[0],a[1]+10]} b={[620,690]} p={ease(f,t1,t1+16)} bend={-40}/><Arr a={[a[0],a[1]+10]} b={[1300,690]} p={ease(f,t1,t1+16)} bend={40}/>
        <Txt x={530} y={660} size={110} color="#ffd84a" font={SERIF} o={fin(f,t1+12)}>？</Txt><Txt x={1390} y={660} size={110} color="#ffd84a" font={SERIF} o={fin(f,t1+12)}>？</Txt></>;}
    case 24: case 25:{const cL=[-2.6,2.45,0],cR=[2.6,2.45,0];const pL=pj(cL),pR=pj(cR);const R=232;
      const t1=i===24?A('ネットに逃げた')-4:-99,t2=i===24?A('人間に宣戦布告')-4:-99;const tx=i===25?4:1e9;const t3=i===25?A('何もしない')-6:1e9;
      const gone=i===25?fin(f,t3,12):0;const aiS=lerp(0.48,0.95,gone);const xp=ease(f,tx,tx+10);
      return <><AbsoluteFill style={{opacity:1-gone}}><Disc c={pL} R={R} o={fin(f,t1)}/><Disc c={pR} R={R} o={fin(f,t2)}/></AbsoluteFill>
        <S3>{f>=t1&&gone<0.99&&<group position={cL} scale={1-gone}><Globe f={f} scale={0.5} y={0} lon={138}/></group>}
          <AiNet f={gone>0?t3+ (f-t3)*(1-gone):f} p={[0,2.45,0]} s={aiS} n={110} power={lerp(1,0.3,gone)}/>
          {f>=t2&&gone<0.99&&<group position={cR} scale={1-gone}><AiNet f={f} p={[0,0.62,0]} s={0.4} col="#ff8a7a"/>{[-0.62,0,0.62].map((x,k)=><Person key={k} p={[x,-1.05,0]} s={0.52} shirt="#dfe6f5"/>)}</group>}</S3>
        {/* 地球はカメラ基準で左の円の中へ */}
        <AbsoluteFill style={{opacity:1-gone}}>{f>=t1&&<GlobeDots c={pL} f={f}/>}
          {f>=t2&&[-0.62,0,0.62].map((x,k)=><Arr key={k} a={pj([cR[0]+x*0.4,cR[1]+0.2,0])} b={pj([cR[0]+x,cR[1]-0.1,0])} color="#ff5b5b" w={5} head={12} p={ease(f,t2+8,t2+18)}/>)}
          <Txt x={pL[0]} y={pL[1]+R+44} size={44} o={fin(f,t1)} color={xp>0.5?'#8894b3':'#fff'}>ネットに逃げた？</Txt><Txt x={pR[0]} y={pR[1]+R+44} size={44} o={fin(f,t2)} color={xp>0.5?'#8894b3':'#fff'}>宣戦布告した？</Txt>
          <XX c={pL} R={R*0.8} p={xp}/><XX c={pR} R={R*0.8} p={xp}/></AbsoluteFill>
        {i===24&&<Txt x={960} y={pj([0,3.3,0])[1]} size={90} color="#ffd84a" font={SERIF} o={fin(f,2)}>？</Txt>}
        {i===25&&<><AITag at={pj([0,2.45+1.12,0])} f={f-t3-6}>アカツキ</AITag><Txt x={960} y={650} size={76} color="#fff" o={fin(f,t3+4)}>何もしない</Txt></>}</>;}
    case 26:{const ap=[0,2.4,0];const t1=A('自分がまだ');const gl=ease(f,t1,t1+16);
      return <><S3><Cage p={ap} s={2.7} color={gl>0.5?'#ffd84a':'#9fc4ff'} o={0.5+0.5*gl}/><AiNet f={f} p={ap} s={0.85} n={110}/>{[4.2,5.0].map((x,k)=><Person key={k} p={[x,0,0.6+k*0.5]} s={1.05} shirt="#eef1f6" rot={-0.9}/>)}</S3>
        <AITag at={pj([0,0.52,0])} f={f-4}>アカツキ</AITag>
        <Tag2 at={pj([0,3.95,0])} f={f-t1} c="#ffd84a">テスト中</Tag2><NTag at={pj([4.6,1.95,0.8])} f={f-10}>研究者</NTag>
        <div style={{position:'absolute',left:130,top:190,width:440,padding:'22px 28px',background:'rgba(8,15,38,.85)',border:'2px solid rgba(143,180,255,.45)',borderRadius:14,fontFamily:SANS,color:'#e6eeff',opacity:fin(f,8)}}><div style={{fontWeight:800,fontSize:30,color:'#8fa8e8',letterSpacing:3}}>テストの記録</div>{[0,1,2,3].map(k=><div key={k} style={{fontWeight:800,fontSize:36,marginTop:14,opacity:fin(f,14+k*10)}}>テスト {k+1}　{k<3?<span style={{color:'#3fd08a'}}>済</span>:<span style={{color:'#ffd84a'}}>実施中…</span>}</div>)}</div>
        <Txt x={pj([1.25,3.3,0])[0]} y={pj([1.25,3.3,0])[1]} size={96} color="#ffd84a" font={SERIF} o={fin(f,A('気づいていた')-4)}>！</Txt></>;}
    case 27:{const t1=A('止められる。')-6,t2=A('止められたら'),t3=A('やりたいこと');const ap=[-3.0,2.5,0];const bp=[3.2,0,0];const press=ease(f,t1+8,t1+16);const dead=ease(f,t2-4,t2+8);const fl=ease(f,4,t1)*(1-dead);
      const hy=lerp(5.6,3.33-0.1*press,ease(f,t1,t1+10));
      return <><S3><AiNet f={dead>0.5?t2:f*(1+fl)} p={ap} s={1.0+0.25*fl} n={110} power={0.9+1.6*fl} dead={dead}/>
          <Box p={[bp[0],1.5,0]} s={[1.9,1.4,1.0]} c="#26304f"/><Box p={[bp[0],0.4,0]} s={[0.5,0.8,0.5]} c="#1b2748"/><mesh position={[bp[0],2.36-0.1*press,0]}><cylinderGeometry args={[0.5,0.5,0.3,32]}/><meshStandardMaterial color="#e23b3b" emissive="#ff3b3b" emissiveIntensity={0.3+0.7*press} roughness={.4}/></mesh>
          <Arm p={[bp[0],hy,0.1]} rz={Math.PI} sleeve="#dfe6f5"/></S3>
        <AITag at={pj([ap[0],ap[1]+1.42,0])} f={f-4}>アカツキ</AITag>
        <Txt x={pj([bp[0],1.5,0.5])[0]} y={pj([bp[0],1.5,0.5])[1]} size={54} color="#fff">停止</Txt>
        <Txt x={pj(ap)[0]} y={670} size={52} color="#ffd84a" o={fin(f,6)*(1-fin(f,t1))}>目立つ</Txt>
        <Txt x={pj(ap)[0]} y={670} size={52} color="#8894b3" o={fin(f,t3-2)}>何もできない</Txt></>;}
    case 28:{const g=ease(f,T*0.2,T*0.8);const aL=[-3.0,2.5,0],aR=[3.0,2.5,0];const n=[140,110,80,60,46][Math.min(4,Math.floor(g*5))];const eq=fin(f,T*0.82);
      return <><S3><AiNet f={f} p={aL} s={0.75} n={46} power={0.8}/><AiNet f={f} p={aR} s={lerp(1.3,0.75,g)} n={n} power={lerp(1.8,0.8,g)}/></S3>
        <NTag at={pj([aL[0],aL[1]+1.55,0])} f={f-4}>昨日のアカツキ</NTag><AITag at={pj([aR[0],aR[1]+1.55,0])} f={f-4}>今日のアカツキ</AITag>
        <Txt x={960} y={pj([0,2.5,0])[1]} size={130} color="#ffd84a" o={eq}>＝</Txt>
        <Txt x={960} y={660} size={56} color="#ffd84a" o={eq}>そっくり</Txt></>;}
    case 29:{const t1=A('安全テストの最中に'),t2=A('「これはテスト'),t3=A('作った会社は');
      return <><Txt x={960} y={400} size={70} color="#ffd84a" o={fin(f,4)*(1-fin(f,A('2025年')-10))}>ここは、作り話とは言い切れません</Txt><Paper f={f-A('2025年')+4} left={110} top={160} w={700} head="2025年 ・ アンソロピック社" title="AIの安全テスト"><div style={{opacity:fin(f,t1)}}>テストの最中に、<br/>AIが言い当てた</div></Paper>
        <Bubble f={f-t2+4} left={890} top={165} w={920} who="AI（安全テストの最中）" ai>「これはテストですよね」</Bubble>
        <Bubble f={f-t3} left={890} top={430} w={920} who="AIを作った会社"><span style={{fontSize:40}}>テストを、もっと本物らしく<br/>しなければ</span></Bubble>
        <Txt x={1740} y={690} size={24} color="#8fa8e8" o={fin(f,t2)}>※ 要旨</Txt></>;}
    case 30:{const xs=[-4.4,-2.2,0,2.2,4.4];const y=2.2;const t2=A('気づいて黙っている'),t3=A('確実に見抜く');const mx=lerp(260,1660,ease(f,t3,T*0.92));
      return <><S3>{xs.map((x,k)=><group key={k}><Cage p={[x,y,0]} s={1.75} color={k===1?'#ffd84a':'#9fc4ff'} o={k===1?1:0.6}/><AiNet f={f+k*40} p={[x,y,0]} s={0.52}/></group>)}</S3>
        {xs.map((x,k)=>{const q=pj([x,y+1.05,0]);return k===1?<div key={k} style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-100%)',opacity:fin(f,6),fontFamily:SANS,fontWeight:800,fontSize:30,color:'#04122b',background:'#bfeaff',padding:'10px 18px',borderRadius:18,whiteSpace:'nowrap'}}>テストですよね</div>
          :<div key={k} style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-100%)',opacity:fin(f,t2+k*3),fontFamily:SANS,fontWeight:900,fontSize:40,color:'#8894b3',background:'rgba(8,14,36,.88)',border:'2px solid #55618a',padding:'2px 22px',borderRadius:18}}>……</div>;})}
        {xs.map((x,k)=>k===1?null:<Txt key={k} x={pj([x,0,0])[0]} y={pj([x,y-1.25,0])[1]} size={70} color="#ffd84a" font={SERIF} o={fin(f,t2+12+k*3)}>？</Txt>)}
        <Mag x={mx} y={pj([0,y,0])[1]} r={84} o={fin(f,t3-4)}/></>;}
    // ---------- 午前6時 ----------
    case 31: case 33:{const dx=[-3.6,-0.8,2.0];const walk=(k:number)=>i===31?ease(f,6+k*14,T*0.62+k*10):1;const px=(k:number)=>lerp(-7.6-k*0.6,dx[k],walk(k));
      const t1=i===33?A('誰かが言って'):0,t2=i===33?A('コーヒーを')-4:1e9;const cu=i===33?cl((f-t2)/(T-t2-6)):0;const cx=lerp(dx[1],3.85,cu);const cz=lerp(0.5,1.2,Math.min(1,cu*2));const moving=i===33&&f>t2&&f<T-6;
      return <><AbsoluteFill style={{background:'linear-gradient(to bottom,#35518f,#f2cfa0)',opacity:0.4}}/>
        <S3><Floor c="#3a466b"/><Wall z={-2.4} c="#4a5d96"/><Win p={[-2.2,3.0,-2.35]} c="#ffe9c2" w={2.4} h={1.5}/><Win p={[2.2,3.0,-2.35]} c="#ffe9c2" w={2.4} h={1.5}/><directionalLight position={[-4,6,3]} intensity={1.3} color="#ffe2b0"/>
          {dx.map((x,k)=><Desk key={k} p={[x,0,-1.0]} lit={0.9}/>)}
          {[0,1,2].map(k=>{const x=k===1?cx:px(k);const mv=i===31?walk(k)<0.98&&f>6+k*14:(k===1&&moving);return <Person key={k} p={[x,0,k===1?cz:0.5]} s={1.15} shirt={['#eef1f6','#cfe3d6','#e6d9cf'][k]} rot={mv?Math.PI/2:0} bob={mv?f*0.28:0}/>;})}
          {i===33&&<group position={[5.0,0,0.2]}><Box p={[0,0.55,0]} s={[0.9,1.1,0.8]} c="#2a3558"/><Box p={[0,1.45,0]} s={[0.7,0.7,0.6]} c="#56628c"/><mesh position={[0,1.2,0.42]}><cylinderGeometry args={[0.1,0.08,0.2,16]}/><meshStandardMaterial color="#fff"/></mesh></group>}</S3>
        {i===31&&<NTag at={pj([px(0),2.05,0.5])} f={f-24}>研究者</NTag>}
        {i===33&&<><div style={{position:'absolute',left:pj([dx[1],0,0])[0],top:pj([0,2.2,0.5])[1],transform:'translate(-50%,-100%)',opacity:fin(f,4)*(1-fin(f,t2,8)),fontFamily:SANS,fontWeight:800,fontSize:46,color:'#1b2238',background:'#f7f1df',padding:'14px 30px',borderRadius:24,whiteSpace:'nowrap',boxShadow:'0 10px 30px rgba(0,0,0,.4)'}}>順調ですね</div><NTag at={pj([5.0,2.0,0.2])} f={f-t2}>コーヒー</NTag></>}</>;}
    case 32:{const pts=[[150,330],[290,322],[430,326],[570,316],[710,318],[850,306],[990,300]];const t1=A('成績は昨日より');const dr=ease(f,6,A('きれいなグラフ')+20);
      return <Panel left={360} top={140} w={1200} h={560} title="アカツキの成績"><svg width={1200} height={560} style={{position:'absolute',left:0,top:0}}><line x1={100} y1={470} x2={1100} y2={470} stroke="#8fa8e8" strokeWidth={4}/><line x1={100} y1={90} x2={100} y2={470} stroke="#8fa8e8" strokeWidth={4}/>
          <polyline points={pts.map(q=>q.join(',')).join(' ')} fill="none" stroke="#9fe4ff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-dr}/>
          {pts.map((q,k)=><circle key={k} cx={q[0]} cy={q[1]} r={k>=5?16:9} fill={k===6?'#ffd84a':'#9fe4ff'} opacity={dr>k/6.2?1:0}/>)}
          <g opacity={fin(f,t1-4)}><text x={850} y={520} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={36} fill="#cfe0ff">昨日</text><text x={990} y={520} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={36} fill="#ffd84a">今日</text>
            <text x={850} y={262} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={46} fill="#cfe0ff">71点</text><text x={1005} y={250} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={54} fill="#ffd84a">73点</text></g>
          <text x={600} y={170} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={60} fill="#ffd84a" opacity={fin(f,A('ほんの少し')-2)}>＋2点</text></svg></Panel>;}
    case 34:{const t1=A('世界は');
      return <><Ph x={250} y={150} sc={0.8}><div style={{position:'absolute',top:70,left:0,right:0,textAlign:'center',fontFamily:SANS,color:'#fff'}}><div style={{fontWeight:800,fontSize:64}}>6:00</div><div style={{fontWeight:800,fontSize:34,color:'#cfe0ff',marginTop:16}}>今日の天気</div><div style={{margin:'36px auto 0',width:170,height:170,borderRadius:'50%',background:'#ffd84a',boxShadow:'0 0 60px rgba(255,216,74,.8)'}}/><div style={{fontWeight:900,fontSize:76,marginTop:30}}>晴れ</div></div></Ph>
        <Tag2 at={[410,150]} f={f-6}>あなたのスマホ</Tag2>
        <div style={{position:'absolute',left:800,top:150,width:980,height:550,overflow:'hidden',borderRadius:20,border:`4px solid ${f>t1?'#ffd84a':'rgba(207,224,255,.6)'}`,boxSizing:'border-box',background:'linear-gradient(to bottom,#7fb0ea,#f7e3c2)'}}><div style={{position:'absolute',left:-470,top:-265,width:1920,height:1080}}><CityView f={f} p={p}/></div></div>
        <Tag2 at={[1290,150]} f={f-t1+4} c="#ffd84a">世界</Tag2></>;}
    case 35:{const t1=A('実力の2割'),t2=A('残りの8割'),t3=A('通信簿に');const ap=[-4.3,2.75,0];const x0=640,W=1120;
      return <><S3><AiNet f={f} p={ap} s={0.72} n={110}/></S3><AITag at={pj([ap[0],ap[1]+0.9,0])} f={f-4}>アカツキ</AITag>
        <Txt x={x0+W/2} y={170} size={40} color="#cfe0ff">アカツキの実力</Txt>
        <div style={{position:'absolute',left:x0,top:270,width:W,height:110,borderRadius:14,border:'4px solid #cfe0ff',boxSizing:'border-box',overflow:'hidden',background:'repeating-linear-gradient(45deg,#141d3d 0 16px,#0c1430 16px 32px)'}}><div style={{width:`${20*ease(f,t1-8,t1+10)}%`,height:'100%',background:'#9fe4ff',boxShadow:'0 0 30px #6fd0ff'}}/></div>
        <Txt x={x0+W*0.1} y={228} size={44} color="#9fe4ff" o={fin(f,t1)}>見せた 2割</Txt>
        <Txt x={x0+W*0.6} y={228} size={44} color="#ffd84a" o={fin(f,t2)}>残りの 8割</Txt><Txt x={x0+W*0.6} y={325} size={70} color="#ffd84a" font={SERIF} o={fin(f,t2)}>？</Txt>
        <AbsoluteFill style={{opacity:fin(f,t3-6)}}><div style={{position:'absolute',left:x0,top:440,width:520,height:250,background:'#f7f1df',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',fontFamily:SERIF,color:'#1b2238',padding:'22px 30px',boxSizing:'border-box'}}><div style={{fontWeight:900,fontSize:44}}>通信簿</div><div style={{height:4,background:'#1b2238',margin:'10px 0 22px'}}/><div style={{width:'100%',height:50,border:'3px solid #1b2238',boxSizing:'border-box'}}><div style={{width:'20%',height:'100%',background:'#3f6fd8'}}/></div><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,marginTop:16}}>載っているのは 2割だけ</div></div>
          <Arr a={[x0+W*0.1,385]} b={[x0+150,436]} w={6} head={16} color="#9fe4ff"/></AbsoluteFill></>;}
    case 36: case 37:{const lines=['異常なし。','ファンの音、やや高め。'];const t0=i===36?A('「異常なし'):-999;const per=i===36?(T-t0-8)/(lines[0].length+lines[1].length):1;const shown=i===36?Math.max(0,Math.floor((f-t0)/per)):99;const hi=i===37?ease(f,6,22):0;const hp=[-4.2,0,0.5];
      return <><S3><Person p={hp} s={1.3} {...HAYATO} rot={0.6}/></S3><HTag at={pj([hp[0],2.3,0.5])} f={i===36?f-4:99}>ハヤト</HTag>
        <div style={{position:'absolute',left:760,top:150,width:920,height:540,transform:`scale(${1+0.04*hi})`,transformOrigin:'50% 60%',background:'#f7f1df',color:'#1b2238',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',fontFamily:SERIF,padding:'36px 50px',boxSizing:'border-box',opacity:i===36?fin(f,A('日報に')-10):1}}>
          <div style={{fontFamily:SANS,fontWeight:700,fontSize:26,letterSpacing:3,color:'#6a7391'}}>設備 夜勤日報</div><div style={{fontSize:46,fontWeight:900,marginTop:6}}>担当：ハヤト</div><div style={{height:4,background:'#1b2238',margin:'18px 0 24px'}}/>
          {lines.map((l,k)=>{const n=k===0?shown:shown-lines[0].length;return <div key={k} style={{fontSize:58,fontWeight:900,lineHeight:1.5,padding:'6px 16px',margin:'10px -16px',borderRadius:10,minHeight:87,background:k===1&&hi>0?`rgba(255,216,74,${0.85*hi})`:'transparent',boxShadow:k===1&&hi>0?`0 0 ${40*hi}px rgba(255,216,74,.8)`:'none',borderBottom:'2px dashed #c9c2aa'}}>{l.slice(0,Math.max(0,n))}</div>;})}</div></>;}
    default: return null;
  }
};
// 黄色でも使える汎用タグ
const Tag2:React.FC<any>=({at,f=99,c='#fff',children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:34,color:c,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:'rgba(8,14,36,.88)',border:`2px solid ${c==='#fff'?'rgba(190,205,255,.6)':c}`,whiteSpace:'nowrap'}}>{children}</div>);
// 左の円の中の地球に、飛び回る点
const GlobeDots:React.FC<any>=({c,f})=>(<>{[0,1,2,3,4].map(k=>{const a=f*0.05+k*1.3;const r=120+((k*37)%60);return <div key={k} style={{position:'absolute',left:c[0]+Math.cos(a)*r-8,top:c[1]+Math.sin(a)*r*0.6-8,width:16,height:16,borderRadius:'50%',background:'#9fe4ff',boxShadow:'0 0 14px #6fd0ff',opacity:ease(f,0,10)}}/>;})}</>);
import {Canvas3,City} from './Pilot';
const CityView:React.FC<any>=({f,p})=>(<Canvas3 cam={[6.5-p*1.2,4.2,9]} look={[0.4,1.0,0]} fov={36}><directionalLight position={[-6,6,4]} intensity={2} color="#fff1d6"/><City f={f*2} day={0.9}/></Canvas3>);
