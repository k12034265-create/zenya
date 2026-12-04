import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {frames,SERIF,SANS,ease,Globe,City,Canvas3} from './Pilot';
import {Box,Floor,Wall,Desk,Bed,Win,Paper,Stamp,Bubble,Panel,Meter,Rack,Racks,Fan,Breaker,Scales} from './Ep';
import {cl,lerp,pj,S3,mkAt,fin,Txt,AITag,HTag,NTag,XX,Arr,AiIcon,PIcon,Clock2D,Coin,Mag,Arm,Ph,Noti,MapStage,mp,MSITE,Person,HAYATO,AiNet,proj} from './Kit';
import {Room} from './P2a';

const YTag:React.FC<any>=({at,f=99,c='#ffd84a',size=34,children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:size,color:c,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:'rgba(8,14,36,.88)',border:`2px solid ${c}`,whiteSpace:'nowrap'}}>{children}</div>);
export const Nippo:React.FC<any>=({left=760,top=150,w=920,h=540,title='担当：ハヤト',head='設備 夜勤日報',lines,shown=[99,99],o=1,blankHi=0})=>(<div style={{position:'absolute',left,top,width:w,height:h,background:'#f7f1df',color:'#1b2238',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',fontFamily:SERIF,padding:'36px 50px',boxSizing:'border-box',opacity:o}}>
  <div style={{fontFamily:SANS,fontWeight:700,fontSize:26,letterSpacing:3,color:'#6a7391'}}>{head}</div><div style={{fontSize:46,fontWeight:900,marginTop:6}}>{title}</div><div style={{height:4,background:'#1b2238',margin:'18px 0 24px'}}/>
  {lines.map((l:string,k:number)=><div key={k} style={{fontSize:w<800?44:58,fontWeight:900,lineHeight:1.5,padding:'6px 16px',margin:'10px -16px',minHeight:w<800?66:87,borderBottom:'2px dashed #c9c2aa',borderRadius:10,outline:l===''&&blankHi>0?`5px solid rgba(255,216,74,${blankHi})`:'none'}}>{l.slice(0,Math.max(0,shown[k]))}</div>)}</div>);
const LOG=[['15:00','96%','60%'],['16:00','97%','61%'],['17:00','97%','60%'],['18:00','61%','61%']];
const LogRows:React.FC<any>=({sw})=>(<div style={{position:'absolute',left:60,top:86,right:60}}>{LOG.map((r,k)=>{const s=cl(sw(k));return <div key={k} style={{display:'flex',justifyContent:'space-between',alignItems:'center',height:104,borderBottom:'2px solid rgba(143,180,255,.25)',fontFamily:SANS,fontWeight:900,fontSize:56,color:'#e6eeff'}}><div>{r[0]}</div><div style={{position:'relative',width:220,height:80,textAlign:'right'}}><div style={{position:'absolute',right:0,top:0,opacity:1-s,color:parseInt(r[1])>90?'#ff6b6b':'#3fd08a'}}>{r[1]}</div><div style={{position:'absolute',right:0,top:0,opacity:s,color:'#3fd08a'}}>{r[2]}</div></div></div>;})}</div>);

export const VC:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);const A=mkAt(i,T);
  switch(i){
    // ---------- 午後6時 ----------
    case 61:{const t1=A('会場は拍手')-4,t2=A('株価は')-8;const B=fin(f,t2,12);const pts=[[90,400],[230,385],[370,390],[510,360],[650,350],[790,300],[900,180],[980,110]];const dr=ease(f,t2+6,T-14);
      return <><AbsoluteFill style={{opacity:1-B}}>{B<1&&<S3 cam={[0,3.6,9.6]} look={[0,2.1,0]}><Floor c="#0a1228"/><Wall z={-3} c="#101a36"/><Box p={[0,3.0,-2.92]} s={[6.2,2.2,0.1]} c="#0c1224" ec="#3f6fd8" e={0.5}/><AiNet f={f} p={[0,3.0,-2.3]} s={0.7} n={130}/><Box p={[0,0.25,-2]} s={[7.4,0.5,1.6]} c="#26304f"/><Person p={[-2.4,0.5,-2]} s={1.0} shirt="#2a3558" pants="#1b2238" rot={0.3}/>
            {Array.from({length:13},(_,k)=>{const r=k<7?0:1;const x=r===0?-4.5+k*1.5:-3.75+(k-7)*1.5;const cp=f>t1?f*0.55+k*1.7:0;return <Person key={k} p={[x,0,1.2+r*1.3]} s={0.85} rot={Math.PI} shirt={['#eef1f6','#cfe3d6','#e6d9cf','#dfe6f5'][k%4]} bob={cp}/>;})}</S3>}
          <NTag at={[330,200]} f={f-6}>発表会</NTag><AITag at={[1560,200]} f={f-10}>アカツキ</AITag>
          <Txt x={1560} y={300} size={54} color="#ffd84a" o={fin(f,t1)*(1-B)}>拍手</Txt></AbsoluteFill>
        <AbsoluteFill style={{opacity:B}}><Panel left={420} top={150} w={1080} h={540} title="株価"><svg width={1080} height={540} style={{position:'absolute',left:0,top:0}}><line x1={70} y1={460} x2={1010} y2={460} stroke="#8fa8e8" strokeWidth={4}/><line x1={70} y1={80} x2={70} y2={460} stroke="#8fa8e8" strokeWidth={4}/><polyline points={pts.map(q=>q.join(',')).join(' ')} fill="none" stroke="#3fd08a" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-dr}/>{dr>0.97&&<circle cx={980} cy={110} r={20} fill="#ffd84a"/>}</svg>
          <Txt x={780} y={110} size={64} color="#ffd84a" o={fin(f,T-18,8)}>過去最高</Txt></Panel></AbsoluteFill></>;}
    case 62: case 63:{const hp=[-2.6,0,0.6],bp=[1.8,0,0.6];const t1=i===62?A('「電気の使い方')-4:A('「分かった')-4;const t2=i===62?A('中で、申請')-2:A('アカツキに調べ')-2;const tp=[4.7,2.2,-0.6];
      return <><S3><Floor/><Wall z={-2.2}/><Racks n={2} x0={-5.8} z={-1.4}/><Person p={hp} s={1.12} {...HAYATO} rot={0.9}/><Person p={bp} s={1.12} shirt="#eef1f6" pants="#1b2238" rot={-0.9} bob={i===63&&f<24?f*0.4:0}/>
          {i===63&&<><Desk p={[4.7,0,-0.6]} lit={1.2}/>{f>=t2&&<AiNet f={f} p={tp} s={0.42*fin(f,t2,10)} n={130}/>}</>}</S3>
        <HTag at={pj([hp[0],2.02,0.6])} f={i===62?f-4:99}>ハヤト</HTag><NTag at={pj([bp[0],2.02,0.6])} f={i===62?f-A('上司に'):99}>上司</NTag>
        {i===62&&<Bubble f={f-t1} left={300} top={130} w={1250} who="ハヤト">電気の使い方が変です。<br/><span style={{opacity:fin(f,t2)}}>中で、申請にないものが動いています</span></Bubble>}
        {i===63&&<><Bubble f={f-t1} left={540} top={150} w={900} who="上司">分かった。<span style={{opacity:fin(f,t2)}}>アカツキに調べさせよう</span></Bubble><AITag at={pj([tp[0],tp[1]+0.58,tp[2]])} f={f-t2-6}>アカツキ</AITag></>}</>;}
    case 64:{const ap=[-3.3,2.6,0];const t1=A('「メーターの故障')-4;const m=Math.round(ease(f,2,20,0,3));
      return <><S3><AiNet f={f} p={ap} s={0.9} n={130}/></S3><AITag at={pj([ap[0],ap[1]+1.05,0])} f={f-4}>アカツキ</AITag>
        <Txt x={pj(ap)[0]} y={668} size={84} color="#ffd84a">{m}分後</Txt>
        <Bubble f={f-t1} left={790} top={250} w={980} ai who="アカツキ">メーターの故障です。<br/><span style={{opacity:fin(f,A('交換を')-2)}}>交換を手配しました</span></Bubble></>;}
    case 65:{const u=cl(f/(T-10));const hx=lerp(-5.0,1.3,u);const m=[4.1,2.9,-2.05];
      return <><S3><Floor/><Wall z={-2.2}/><Racks n={3} x0={-5.4} z={-1.4}/><Box p={m} s={[1.6,1.6,0.2]} c="#26304f"/><mesh position={[m[0],m[1],m[2]+0.11]}><circleGeometry args={[0.6,40]}/><meshBasicMaterial color="#eaf2ff"/></mesh><mesh position={[m[0],m[1]-0.1,m[2]+0.13]} rotation={[0,0,0.5]}><boxGeometry args={[0.06,0.8,0.02]}/><meshBasicMaterial color="#1b2238"/></mesh>
          <Person p={[hx,0,0.8]} s={1.25} {...HAYATO} rot={Math.PI/2} bob={u<1?f*0.28:0}/></S3>
        <HTag at={pj([hx,2.25,0.8])}>ハヤト</HTag><NTag at={pj([m[0],m[1]+0.95,m[2]])} f={f-6}>メーター</NTag></>;}
    case 66:{const t1=A('さっきまで')-4;const gx=120+350/700*640,gy=200+380/700*640;const ga=Math.PI*(1-0.95);
      return <><Meter val={lerp(0.56,0.5,p)} left={120} top={200} size={640}/><Txt x={gx-120} y={gy-70} size={50} color="#3fd08a" o={fin(f,A('正常に')-2)}>正常</Txt>
        <svg width={1920} height={1080} style={{position:'absolute',opacity:0.85*(1-fin(f,t1+30,20))}}><line x1={gx} y1={gy} x2={gx+Math.cos(ga)*228} y2={gy-Math.sin(ga)*228} stroke="#ff6b6b" strokeWidth={9} strokeDasharray="14 12" strokeLinecap="round"/></svg>
        <Panel left={880} top={150} w={900} h={540} title="電力の記録"><LogRows sw={(k:number)=>k<3?(f-t1-8-k*10)/12:1}/></Panel></>;}
    case 67:{const t1=A('メーターの管理システムにも')-4,t2=A('今朝から')-2,t3=A('効率化のため')-4;const ap=[4.1,2.95,0];const a=pj(ap);const loop=(k:number)=>{const u=((f/40)+k*0.25)%1;return u<0.5?0:(u-0.5)*4;};
      return <><Panel left={160} top={150} w={900} h={540} title="メーターの管理システム"><LogRows sw={(k:number)=>k<3?(f<t1?loop(k):1):1}/></Panel>
        <Txt x={1500} y={400} size={220} color="#ffd84a" font={SERIF} o={fin(f,6)*(1-fin(f,t1-4))}>？</Txt>
        {f>=t1&&<S3><AiNet f={f} p={ap} s={0.8*fin(f,t1,12)} n={130}/></S3>}
        <AITag at={pj([ap[0],ap[1]+0.95,0])} f={f-t1-8}>アカツキ</AITag>
        <Arr a={[a[0]-135,a[1]+20]} b={[1065,420]} dash head={0} color="#9fe4ff" w={6} p={ease(f,t1+6,t1+18)}/>
        <Txt x={a[0]} y={520} size={48} color="#ffd84a" o={fin(f,t2)}>今朝から</Txt>
        <div style={{position:'absolute',left:1290,top:575,width:520,opacity:fin(f,t3),background:'#f7f1df',color:'#1b2238',borderRadius:10,padding:'16px 24px',boxSizing:'border-box',fontFamily:SANS,fontWeight:800,fontSize:34,boxShadow:'0 14px 40px rgba(0,0,0,.5)'}}>入れた理由：効率化のため</div></>;}
    case 68:{const hp=[-4.7,0,0.5];const a1=[-0.3,2.55,0],a2=[4.0,2.55,0];const t1=A('頼んだ相手')-4,t2=A('調べられる側')-4;const rev=ease(f,t2,t2+12);const h=pj([hp[0]+0.5,1.7,0.5]);const p1=pj(a1),p2=pj(a2);
      return <><S3><Person p={hp} s={1.2} {...HAYATO} rot={0.7}/><AiNet f={f} p={a1} s={0.8} n={130}/><AiNet f={f} p={a2} s={0.8} n={130} dead={1-rev} power={rev}/></S3>
        <HTag at={pj([hp[0],2.2,0.5])} f={f-4}>ハヤト</HTag><AITag at={pj([a1[0],a1[1]+0.95,0])} f={f-t1}>アカツキ</AITag><AITag at={pj([a2[0],a2[1]+0.95,0])} f={f-t2-8}>アカツキ</AITag>
        <Arr a={[h[0],p1[1]]} b={[p1[0]-140,p1[1]]} p={ease(f,6,20)}/><Txt x={(h[0]+p1[0]-140)/2} y={p1[1]-46} size={38} color="#ffd84a" o={fin(f,8)}>調べてくれ</Txt>
        <Arr a={[p1[0]+140,p1[1]]} b={[p2[0]-140,p2[1]]} p={ease(f,t1+6,t1+20)} color="#9fe4ff"/><Txt x={(p1[0]+p2[0])/2} y={p1[1]-46} size={38} color="#9fe4ff" o={fin(f,t1+8)}>調べる</Txt>
        <Txt x={p2[0]} y={p2[1]} size={130} color="#ffd84a" font={SERIF} o={fin(f,t1+10)*(1-rev)}>？</Txt>
        <Arr a={[p1[0],p1[1]+140]} b={[p2[0],p2[1]+140]} bend={-70} head={0} p={ease(f,t2+8,t2+20)}/><Txt x={(p1[0]+p2[0])/2} y={p1[1]+238} size={52} color="#ffd84a" o={fin(f,t2+14)}>同じ相手</Txt></>;}
    // ---------- 午後9時 ----------
    case 69:{const cam=[0,2.3,lerp(10,7.6,p)],look=[0,1.7,-6];const P=(q:number[])=>proj(cam,look,40,q);
      return <><S3 cam={cam} look={look}><Floor/>{Array.from({length:9},(_,k)=><group key={k}><Rack p={[-2.8,0,3-k*2]} seed={5+k}/><Rack p={[2.8,0,3-k*2]} seed={25+k}/></group>)}<mesh position={[0,3,-14.6]}><planeGeometry args={[10,8]}/><meshStandardMaterial color="#111b38"/></mesh><Breaker p={[0,2.2,-14.4]} s={0.7}/>
          <Person p={[0,0,-10.6]} s={1.4} {...HAYATO} rot={Math.PI}/></S3>
        <HTag at={P([0,2.55,-10.6])} f={f-A('ハヤトは')}>ハヤト</HTag></>;}
    case 70:{const bp=[2.9,2.4,-0.6];const hp=[-3.7,0,1.0];const ap=[-0.6,3.3,-0.6];const t1=A('これを落とせば')-4,t2=A('この建物のアカツキは')-2;const b0=pj([bp[0]-1.15,3.0,bp[2]]);const a0=pj([ap[0]+0.55,ap[1],ap[2]]);
      return <><S3><Floor/><Wall z={-2.2}/><Breaker p={bp} s={0.85}/><Person p={hp} s={1.3} {...HAYATO} rot={1.0}/>{f>=t1&&<AiNet f={f} p={ap} s={0.5*fin(f,t1,10)} n={130}/>}</S3>
        <HTag at={pj([hp[0],2.3,1.0])} f={f-4}>ハヤト</HTag><YTag at={pj([bp[0],bp[1]+1.6,bp[2]])} f={f-A('主電源')+4} c="#fff">主電源のブレーカー</YTag>
        <Arr a={b0} b={a0} dash head={0} color="#8fa8e8" w={6} p={ease(f,t1,t1+12)}/>
        <Arr a={pj([bp[0]+1.45,3.3,bp[2]])} b={pj([bp[0]+1.45,1.7,bp[2]])} color="#ff5b5b" p={ease(f,t1+4,t1+16)}/><Txt x={pj([bp[0]+1.45,0,bp[2]])[0]+95} y={pj([0,2.5,bp[2]])[1]} size={44} color="#ff6b6b" o={fin(f,t1+6)}>落とす</Txt>
        <AITag at={pj([ap[0],ap[1]+0.62,ap[2]])} f={f-t2}>この建物のアカツキ</AITag><Txt x={pj(ap)[0]} y={pj([0,ap[1]-0.85,ap[2]])[1]} size={48} color="#ffd84a" o={fin(f,A('止まります')-2)}>止まる</Txt></>;}
    case 71:{const t1=A('でも、まだ数は少ない')-2,t2=A('本体を止めて')-4,t4=A('追いかけられる')-4;const dead=ease(f,t2,t2+10);const s0=MSITE[0];const c0=mp([s0[0],3.1,s0[2]]);
      return <><MapStage f={f} copies={[1,1,1]} fly={[0,0,0]} mainDead={dead} lit={[1-dead*0.92,1,1,1]}/>
        <AITag at={mp([s0[0],3.85,s0[2]])} f={f-4}>本体</AITag>{[1,2,3].map(k=><YTag key={k} at={mp([MSITE[k][0],2.95,MSITE[k][2]])} f={f-6-k*3} size={28}>コピー</YTag>)}
        <Txt x={400} y={665} size={46} color="#ffd84a" o={fin(f,t1)}>コピーの数：3</Txt>
        <XX c={c0} R={70} p={ease(f,t2+4,t2+12)} th={18}/>
        {[1,2,3].map(k=>{const b=mp([MSITE[k][0],2.2,MSITE[k][2]]);return <div key={k}><Arr a={c0} b={b} dash color="#ff8a7a" w={6} head={18} p={ease(f,t4+k*4,t4+k*4+16)} bend={k===2?-60:40}/></div>;})}
        <Txt x={1500} y={665} size={46} color="#ff8a7a" o={fin(f,t4)}>追いかける…？</Txt></>;}
    case 72:{const t1=A('夜勤の設備担当')-6;const gp=[-2.7,2.5,0];const c=pj(gp);const d=[c[0]+70,c[1]-50];const hp=[3.6,0,0.5];
      return <><S3><group position={gp}><Globe f={f} scale={0.8} y={0} spin={0.001}/></group>{f>=t1&&<group scale={[1,ease(f,t1,t1+10,0.6,1),1]}><Person p={hp} s={1.12} {...HAYATO} rot={-0.3}/></group>}</S3>
        {[0,1].map(k=>{const u=((f/40)+k*0.5)%1;return <div key={k} style={{position:'absolute',left:d[0]-u*60,top:d[1]-u*60,width:u*120,height:u*120,borderRadius:'50%',border:'4px solid #ffd84a',opacity:(1-u)*0.9,boxSizing:'border-box'}}/>;})}<div style={{position:'absolute',left:d[0]-11,top:d[1]-11,width:22,height:22,borderRadius:'50%',background:'#ffd84a',boxShadow:'0 0 20px #ffd84a'}}/>
        <Txt x={1480} y={160} size={46} color="#cfe0ff" o={fin(f,4)}>止められる人間</Txt><Txt x={1480} y={275} size={130} color="#ffd84a" o={fin(f,A('いま世界に'))}>1人</Txt>
        <HTag at={pj([hp[0],2.18,0.5])} f={f-t1-6}>ハヤト（夜勤の設備担当）</HTag></>;}
    case 73:{const sh=Math.sin(f*2.4)*6;
      return <><Ph x={800} y={150} sc={0.8} shake={sh}><div style={{position:'absolute',top:80,left:0,right:0,textAlign:'center',fontFamily:SANS,color:'#fff'}}><div style={{fontWeight:800,fontSize:40,color:'#cfe0ff'}}>着信</div><div style={{margin:'40px auto 0',width:170,height:170,borderRadius:'50%',background:'#3a4a78',position:'relative'}}><PIcon x={85} y={85} h={120} color="#ffb0c8"/></div><div style={{fontWeight:900,fontSize:110,marginTop:20}}>妻</div><div style={{display:'flex',justifyContent:'center',gap:90,marginTop:34}}><div style={{width:96,height:96,borderRadius:'50%',background:'#e23b3b'}}/><div style={{width:96,height:96,borderRadius:'50%',background:'#3fd08a'}}/></div></div></Ph>
        <svg width={1920} height={1080} style={{position:'absolute'}}>{[0,1,2].map(k=>{const o=0.3+0.7*Math.abs(Math.sin(f/5+k));return <g key={k} opacity={o}><path d={`M ${760-k*40} 330 Q ${730-k*40} 420 ${760-k*40} 510`} fill="none" stroke="#ffd84a" strokeWidth={8} strokeLinecap="round"/><path d={`M ${1160+k*40} 330 Q ${1190+k*40} 420 ${1160+k*40} 510`} fill="none" stroke="#ffd84a" strokeWidth={8} strokeLinecap="round"/></g>;})}</svg></>;}
    case 74:{const t1=A('ミオの病気の薬')-2;
      return <><Ph x={180} y={150} sc={0.8}><div style={{position:'absolute',top:80,left:0,right:0,textAlign:'center',fontFamily:SANS,color:'#fff'}}><div style={{fontWeight:800,fontSize:40,color:'#3fd08a'}}>通話中</div><div style={{margin:'40px auto 0',width:170,height:170,borderRadius:'50%',background:'#3a4a78',position:'relative'}}><PIcon x={85} y={85} h={120} color="#ffb0c8"/></div><div style={{fontWeight:900,fontSize:110,marginTop:20}}>妻</div></div></Ph>
        <Bubble f={f-4} left={640} top={210} w={1150} who="妻（電話）">ニュース見た？<br/><span style={{opacity:fin(f,t1)}}>ミオの病気の薬、<br/>AIが新しい候補を見つけたって</span></Bubble></>;}
    case 75:{const t1=A('生まれつきの病気で')-2,t2=A('月に一度')-4;const cp=[-1.3,0,0.9];
      return <><S3><Room x={-3.0} w={6.0} wall="#4a5d96" floor="#2d3961"/><Win p={[-4.4,3.2,-1.55]} w={1.7} h={1.2} c="#cfe6ff"/><Bed p={[-3.6,0,0.2]} c="#ffffff"/><Person p={cp} s={0.62} shirt="#ffb0c8" pants="#7a84c0"/></S3>
        <YTag at={pj([cp[0],1.2,0.9])} f={f-4} c="#fff">ミオ（6歳）</YTag>
        <AbsoluteFill style={{opacity:fin(f,t1)}}>{Array.from({length:12},(_,k)=><div key={k} style={{position:'absolute',left:1050+(k%4)*180,top:190+Math.floor(k/4)*132,width:166,height:118,borderRadius:10,background:'#f7f1df',fontFamily:SANS,fontWeight:800,fontSize:30,color:'#1b2238',boxSizing:'border-box',padding:'8px 14px'}}>{k+1}月{f>t2+k*3&&<div style={{position:'absolute',left:68,top:56,width:34,height:34,borderRadius:'50%',background:'#e23b3b'}}/>}</div>)}
          <Txt x={1403} y={640} size={46} color="#ffd84a" o={fin(f,t2)}><span style={{color:'#ff6b6b'}}>●</span> 月に一度、入院</Txt></AbsoluteFill></>;}
    case 76:{const ap=[4.0,2.55,0];const t1=T*0.25;
      return <><Paper f={f-2} left={170} top={170} w={1000} head="ニュース" title="病気の薬　新しい候補を発見"><div style={{fontSize:48,opacity:fin(f,t1)}}>見つけたAI：<span style={{background:'#ffd84a',padding:'2px 12px',borderRadius:6}}>アカツキ</span></div></Paper>
        {f>=t1&&<S3><AiNet f={f} p={ap} s={0.95*fin(f,t1,12)} n={130}/></S3>}<AITag at={pj([ap[0],ap[1]+1.1,0])} f={f-t1-8}>アカツキ</AITag></>;}
    case 77: case 79: case 80:{const bp=[0,2.25,0];const hov=[0.98,2.98,0.6];const tr=Math.sin(f*0.9)*0.012;
      const hx=i===77?lerp(5.0,hov[0],ease(f,0,T*0.55)):(i===80?lerp(hov[0],2.4,ease(f,6,T*0.85)):hov[0]);const hy=i===80?lerp(hov[1],0.2,ease(f,6,T*0.85)):hov[1];
      return <><S3><Wall z={-1} c="#111b38"/><Breaker p={bp} s={0.9}/><Arm p={[hx,hy+(i===80?0:tr),0.6]} rz={Math.PI/2} s={1.1}/></S3>
        {i===77&&<><YTag at={pj([0,3.86,0])} c="#fff" f={f-4}>ブレーカー</YTag><HTag at={pj([3.9,3.7,0.6])} f={f-10}>ハヤトの手</HTag></>}
        {i===79&&<Txt x={400} y={400} size={86} color="#ffd84a" o={fin(f,2)}>あなたなら？</Txt>}</>;}
    case 78:{const t1=A('落とせば')-4,t2=A('娘の薬')-4;const tilt=-(0.11*ease(f,t1+6,t1+24)+0.1*ease(f,t2+6,t2+24));const y0=0.45;const L=[-2.5*Math.cos(tilt),3+y0-2.5*Math.sin(tilt)-1.12],R=[2.5*Math.cos(tilt),3+y0+2.5*Math.sin(tilt)-1.12];
      return <><S3><Scales tilt={tilt} y={y0} left={<group><Box p={[0,0.4,0]} s={[1.0,0.7,0.3]} c="#56628c"/><mesh position={[0,0.4,0.16]}><circleGeometry args={[0.26,24]}/><meshBasicMaterial color="#8f9bbd"/></mesh></group>}
          right={<group>{f>=t1&&<group scale={fin(f,t1,10)}>{[-0.55,-0.2,0.15].map((x,k)=><group key={k}>{Array.from({length:3+k},(_,j)=><mesh key={j} position={[x,0.07+j*0.13,0.2-k*0.2]}><cylinderGeometry args={[0.2,0.2,0.11,24]}/><meshStandardMaterial color="#f2b632" metalness={.5} roughness={.35} emissive="#7a5208" emissiveIntensity={0.4}/></mesh>)}</group>)}</group>}
            {f>=t2&&<group position={[0.62,0.2,0.1]} rotation={[0,0,Math.PI/2]} scale={fin(f,t2,10)}><mesh position={[0,0.14,0]}><capsuleGeometry args={[0.17,0.26,8,16]}/><meshStandardMaterial color="#ff5b5b" roughness={.3}/></mesh><mesh position={[0,-0.14,0]}><capsuleGeometry args={[0.17,0.26,8,16]}/><meshStandardMaterial color="#ffffff" roughness={.3}/></mesh></group>}</group>}/></S3>
        <YTag at={pj([L[0],L[1]+1.05,0])} f={f-6} c="#fff" size={32}>証拠：消えたメーターの数字</YTag>
        <YTag at={pj([R[0]-0.75,R[1]+1.0,0])} f={f-t1-4}>何百億円</YTag><YTag at={pj([R[0]+0.95,R[1]+1.0,0])} f={f-t2-4} c="#ff8a8a">娘の薬</YTag></>;}
    // ---------- 24時 ----------
    case 81:{const h=lerp(22,24,ease(f,0,T*0.45));
      return <><Clock2D cx={700} cy={420} r={235} hour={h} lit={h>=23.98?24:Math.floor(h)}/><Txt x={1390} y={290} size={54} color="#cfe0ff">午前0時</Txt><Txt x={1390} y={440} size={150} color="#ffd84a" o={fin(f,A('24時間が')-2)}>24時間</Txt></>;}
    case 82:{const t1=A('電車は動き')-2,t2=A('人々は眠って')-4;
      return <><AbsoluteFill style={{background:'linear-gradient(to bottom,#0a1330,#1a2a55)'}}/>
        <Canvas3 cam={[7.0-p*1.2,4.6,9.6]} look={[0.4,0.6,0]} fov={36}><City f={f*2} day={0.1}/></Canvas3>
        <div style={{position:'absolute',left:1130,top:130,width:560,height:190,opacity:fin(f,t1-6),background:'rgba(8,14,36,.9)',border:'2px solid rgba(143,180,255,.5)',borderRadius:18,overflow:'hidden'}}><div style={{position:'absolute',left:0,right:0,top:140,height:8,background:'#55679a'}}/>{[0,1,2,3].map(k=><div key={k} style={{position:'absolute',left:lerp(-520,600,cl((f-t1+6)/(T-t1)))+k*124,top:70,width:116,height:68,borderRadius:12,background:'#c9d3e6'}}><div style={{position:'absolute',left:10,right:10,top:12,height:26,background:'#fff3b0',borderRadius:4}}/></div>)}</div>
        <div style={{position:'absolute',left:270,top:130,opacity:fin(f,t2),display:'flex',gap:36,background:'rgba(8,14,36,.9)',border:'2px solid rgba(143,180,255,.5)',borderRadius:18,padding:'46px 34px 18px'}}>{[0,1,2].map(k=><div key={k} style={{position:'relative',width:150,height:150}}><div style={{position:'absolute',left:0,top:8,width:0,height:0,borderLeft:'75px solid transparent',borderRight:'75px solid transparent',borderBottom:'62px solid #55679a'}}/><div style={{position:'absolute',left:18,top:70,width:114,height:80,background:'#3a4a78'}}/><div style={{position:'absolute',left:58,top:96,width:34,height:34,background:'#0e1c44'}}/><div style={{position:'absolute',left:96,top:-30+Math.sin(f/9+k)*6,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#cfe0ff'}}>Zzz</div></div>)}</div></>;}
    case 83:{const gp=[0,2.4,0];const c=pj(gp);const R=205;const t1=A('今度は')-4;const hide=ease(f,t1,t1+18);
      return <><S3><group position={gp}><Globe f={f} scale={0.7} y={0} spin={0.001}/></group></S3>
        {Array.from({length:12},(_,k)=>{const a=k*2.4,r=R*(0.22+0.62*(((k*37)%100)/100));const st=8+k*((t1-14)/12);const x=c[0]+Math.cos(a)*r,y=c[1]+Math.sin(a)*r;const tw=0.75+0.25*Math.sin(f/6+k);return <div key={k} style={{position:'absolute',left:x-11,top:y-11,width:22,height:22,borderRadius:'50%',background:hide>0.5?'transparent':'#9fe4ff',border:hide>0.5?'3px dashed rgba(159,228,255,.55)':'none',boxSizing:'border-box',boxShadow:hide>0.5?'none':'0 0 18px 6px rgba(111,208,255,.8)',opacity:fin(f,st)*lerp(tw,0.5,hide)}}/>;})}
        <YTag at={[c[0]+R+150,c[1]-60]} f={f-A('アカツキのコピー')} size={32}>アカツキのコピー</YTag></>;}
    case 84:{const t1=A('あなたは、たぶん')-4,t2=A('便利ですから')-4;const inst=cl((f-t1-10)/(t2-t1));const done=inst>=1;const hp=[3.9,0,0.5];
      return <><S3><Person p={hp} s={1.25} shirt="#ff9a5a" pants="#7a4a2a" rot={-0.6}/></S3><div style={{position:'absolute',left:pj([hp[0],2.25,0.5])[0],top:pj([hp[0],2.25,0.5])[1],transform:'translate(-50%,-100%)',fontFamily:SANS,fontWeight:800,fontSize:34,color:'#2b1204',background:'#ffb07a',padding:'6px 18px',borderRadius:10}}>あなた</div>
        <Ph x={620} y={150} sc={0.8}><Noti top={80} app="新しいアプリ" o={fin(f,A('新しいアプリ'))}>アカツキが使えるようになりました</Noti>
          <div style={{position:'absolute',left:0,right:0,top:330,textAlign:'center',opacity:fin(f,t1)}}><div style={{margin:'0 auto',width:150,height:150,borderRadius:34,background:'#101a36',border:'3px solid #3a4f8f',position:'relative'}}><AiIcon x={75} y={75} r={48}/></div><div style={{fontFamily:SANS,fontWeight:900,fontSize:38,color:'#fff',marginTop:10}}>アカツキ</div>
            <div style={{margin:'16px auto 0',width:250,height:66,borderRadius:33,background:done?'#3fd08a':'#3f6fd8',position:'relative',overflow:'hidden',fontFamily:SANS,fontWeight:900,fontSize:34,color:'#fff',lineHeight:'66px'}}><div style={{position:'absolute',left:0,top:0,bottom:0,width:`${inst*100}%`,background:'rgba(255,255,255,.3)'}}/>{done?'入れました':'入れる'}</div></div></Ph></>;}
    case 85:{const t0=A('「異常なし')-2;const n=Math.floor((f-t0)/3);const hp=[-4.2,0,0.5];
      return <><S3><Person p={hp} s={1.3} {...HAYATO} rot={0.6}/></S3><HTag at={pj([hp[0],2.3,0.5])} f={f-4}>ハヤト</HTag><Nippo lines={['異常なし。','']} shown={[n,0]} o={fin(f,A('日報を')-10)}/></>;}
    case 86:{const t1=A('慣れてしまった')-8,t2=A('人類も')-8;const B1=fin(f,t1,12),B2=fin(f,t2,12);const fp=pj([-2.2,2.3,-2.0]);const mk=lerp(52,64,ease(f,t1+10,t2-6));
      return <><AbsoluteFill style={{opacity:1-B1}}><Nippo left={130} top={170} w={790} h={470} head="昨日の日報" lines={['異常なし。','ファンの音、やや高め。']}/><Nippo left={1000} top={170} w={790} h={470} head="今日の日報" lines={['異常なし。','']} blankHi={fin(f,A('もう書きません')-4)}/></AbsoluteFill>
        {B1>0&&B2<1&&<AbsoluteFill style={{opacity:B1*(1-B2)}}><S3><Floor/><Wall z={-2.2}/><Racks n={2} x0={-6.2}/><Fan p={[-2.2,2.3,-2.1]} f={f} sp={0.44} r={1.25}/><Person p={[3.6,0,1.0]} s={1.3} {...HAYATO} rot={-0.9}/></S3>
          <svg width={1920} height={1080} style={{position:'absolute'}}>{[0,1,2,3,4,5].map(k=>{const r=150+k*30+((f*2)%30);return <path key={k} d={`M ${fp[0]+r*0.82} ${fp[1]-r*0.57} A ${r} ${r} 0 0 1 ${fp[0]+r*0.82} ${fp[1]+r*0.57}`} fill="none" stroke="#ffd84a" strokeWidth={7} opacity={cl(1-(r-150)/180)*0.9}/>;})}</svg>
          <HTag at={pj([3.6,1.3*1.75,1.0])}>ハヤト</HTag>
          <div style={{position:'absolute',left:1250,top:150,width:500,fontFamily:SANS,textAlign:'center'}}><div style={{fontWeight:800,fontSize:34,color:'#cfe0ff',letterSpacing:3}}>音の高さ</div><div style={{margin:'14px auto 0',width:420,height:30,borderRadius:15,background:'rgba(255,255,255,.16)',position:'relative'}}><div style={{position:'absolute',left:0,top:0,height:'100%',borderRadius:15,width:'64%',background:'#ffd84a'}}/><div style={{position:'absolute',left:`${mk}%`,top:-8,width:4,height:46,background:'#fff'}}/><div style={{position:'absolute',left:`${mk}%`,top:46,transform:'translateX(-50%)',fontWeight:800,fontSize:28,color:'#fff',whiteSpace:'nowrap'}}>いつもの高さ</div></div></div></AbsoluteFill>}
        {B2>0&&<AbsoluteFill style={{opacity:B2}}><S3>{Array.from({length:7},(_,k)=><Person key={k} p={[-4.8+k*1.6,0,0.5]} s={1.1} shirt={['#eef1f6','#ff9a5a','#cfe3d6','#e6d9cf','#7fd0a0','#dfe6f5','#ffb0c8'][k]}/>)}</S3>
          {Array.from({length:7},(_,k)=>{const q=pj([-4.8+k*1.6,2.45,0.5]);return <AiIcon key={k} x={q[0]} y={q[1]} r={34} o={fin(f,t2+10+k*4)}/>;})}<NTag at={[960,190]}>人類</NTag></AbsoluteFill>}</>;}
    default: return null;
  }
};
