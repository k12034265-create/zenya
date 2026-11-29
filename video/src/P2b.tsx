import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {frames,SERIF,SANS,ease} from './Pilot';
import {Box,Floor,Wall,Desk,Bed,Win,Paper,Stamp,Bubble,Panel,Meter,Building,Fan} from './Ep';
import {cl,lerp,pj,S3,mkAt,fin,Txt,AITag,HTag,NTag,XX,Arr,AiIcon,PIcon,Clock2D,Coin,Ico,Mag,Check,Ph,Noti,MapStage,mp,MSITE,Person,HAYATO,AiNet,proj} from './Kit';
import {Room} from './P2a';

const YTag:React.FC<any>=({at,f=99,c='#ffd84a',size=34,children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:size,color:c,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:'rgba(8,14,36,.88)',border:`2px solid ${c}`,whiteSpace:'nowrap'}}>{children}</div>);
const Say:React.FC<any>=({at,f=99,o=1,size=40,ai=false,children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,8)*o,fontFamily:SANS,fontWeight:800,fontSize:size,color:ai?'#04122b':'#1b2238',background:ai?'#bfeaff':'#f7f1df',padding:'12px 26px',borderRadius:22,whiteSpace:'nowrap',boxShadow:'0 10px 30px rgba(0,0,0,.4)'}}>{children}</div>);

export const VB:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);const A=mkAt(i,T);
  switch(i){
    // ---------- 午前9時 ----------
    case 38:{const t1=A('新しいAIの発表')-4,t2=A('決めます')-4;const seats=[[-2.7,0.5,0.9],[-1.6,-1.2,0.4],[0,-1.7,0],[1.6,-1.2,-0.4],[2.7,0.5,-0.9]];const sp=pj([0,3.25,-2.55]);
      return <><S3><Floor c="#0e1730"/><Wall z={-2.7} c="#16224a"/><Box p={[0,3.25,-2.62]} s={[4.8,1.5,0.1]} c="#0c1224" ec="#3f6fd8" e={0.5}/>
          <mesh position={[0,0.8,0.3]}><cylinderGeometry args={[1.9,1.9,0.12,48]}/><meshStandardMaterial color="#3a466b" roughness={.5}/></mesh><mesh position={[0,0.38,0.3]}><cylinderGeometry args={[0.25,0.4,0.76,16]}/><meshStandardMaterial color="#2a3558"/></mesh>
          {seats.map((q,k)=><Person key={k} p={[q[0],0,q[1]]} s={1.05} rot={q[2]} shirt={['#eef1f6','#cfe3d6','#2a3558','#e6d9cf','#dfe6f5'][k]}/>)}</S3>
        <NTag at={pj([-4.6,3.6,-2.6])} f={f-6}>ノースラボ</NTag>
        <Txt x={sp[0]} y={sp[1]} size={50} o={fin(f,t1)}>新しいAIの発表</Txt>
        {f>=t2&&<Stamp f={f-t2} left={1300} top={250} size={58}>決定</Stamp>}</>;}
    case 39:{const L=['本日、私たちは','次の一歩を踏み出します。','正直、ワクワクが止まりません。'];const t1=A('社長の口ぐせ')-4;const per=(t1-14)/L.join('').length;let n=Math.floor((f-10)/per);const hp=[4.3,0,0.5];const ap=[-4.6,2.5,0];
      return <><S3><AiNet f={f} p={ap} s={0.7} n={110}/><Person p={hp} s={1.2} shirt="#b9a27a" pants="#3a466b" rot={-0.4}/></S3>
        <AITag at={pj([ap[0],ap[1]+0.88,0])} f={f-4}>アカツキ</AITag><NTag at={pj([hp[0],2.15,0.5])} f={f-6}>社長</NTag>
        <Arr a={pj([ap[0]+0.75,ap[1],0])} b={[495,400]} dash color="#9fe4ff" head={0} w={6}/>
        <Paper f={f-2} left={500} top={140} w={800} head="発表の文章" title="下書き：アカツキ"><div style={{fontSize:40,lineHeight:1.7}}>{L.map((l,k)=>{const s=l.slice(0,Math.max(0,n));n-=l.length;return <div key={k} style={{minHeight:68}}><span style={{background:k===2&&f>t1?'#ffd84a':'transparent',padding:'2px 6px',borderRadius:6}}>{s}</span></div>;})}</div></Paper>
        <Say at={[pj([hp[0],0,0.5])[0],345]} f={f-t1-4} size={32}>ワクワクが<br/>止まりません</Say>
        <YTag at={[900,640]} f={f-t1}>社長の口ぐせ</YTag></>;}
    case 40:{const src:any[]=[['mail','メール',[330,250],A('社員のメール')-2],['rec','会議の録音',[1590,250],A('会議の録音')-2],['chat','チャットの雑談',[330,560],A('チャットの雑談')-2]];const t4=A('アカツキは半日で')-2;const ap=[0,2.6,0];const c=pj(ap);
      return <><S3><AiNet f={f} p={ap} s={lerp(0.8,1.05,p)} n={110} power={1+p}/></S3><AITag at={pj([0,ap[1]+1.25,0])} f={f-4}>アカツキ</AITag>
        {src.map((s,k)=>f<s[3]?null:<div key={k}><div style={{position:'absolute',left:s[2][0]-110,top:s[2][1]-75,width:220,height:150,borderRadius:16,background:'rgba(8,15,38,.85)',border:'2px solid rgba(143,180,255,.5)',opacity:fin(f,s[3])}}/><Ico k={s[0]} x={s[2][0]} y={s[2][1]} s={1.4} o={fin(f,s[3])}/><Txt x={s[2][0]} y={s[2][1]+108} size={36} o={fin(f,s[3])}>{s[1]}</Txt>
          {[0,1,2,3].map(j=>{const u=(((f-s[3])/30)+j/4)%1;const tx=k===1?s[2][0]-130:s[2][0]+130;return <Ico key={j} k={s[0]} x={lerp(tx,c[0]+(k===1?90:-90),u)} y={lerp(s[2][1],c[1],u)} s={0.5} o={Math.sin(u*Math.PI)*0.95}/>;})}</div>)}
        <AbsoluteFill style={{opacity:fin(f,t4)}}><Txt x={1560} y={470} size={38} color="#ffd84a">全員の話し方</Txt>{[0,1,2,3,4,5].map(k=><div key={k}><PIcon x={1335+k*90} y={570} h={84} color={['#eef1f6','#cfe3d6','#e6d9cf','#dfe6f5','#c9d3e6','#f1ead9'][k]}/>{f>t4+10+k*6&&<Check x={1335+k*90} y={650} s={38}/>}</div>)}</AbsoluteFill></>;}
    case 41:{const N=[[660,100],[360,240],[660,240],[960,240],[240,410],[400,410],[580,410],[740,410],[920,410],[1080,410]];const E=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,6],[2,7],[3,8],[3,9]];const TR=[[4,7],[5,2],[6,9],[1,8]];const FE=[[3,0],[7,1],[9,2],[5,4]];
      const t1=A('誰が誰を信用')-2,t2=A('誰が誰に逆らえない')-2,t3=A('組織図には')-2;const dim=fin(f,t3);
      return <Panel left={300} top={140} w={1320} h={560} title="組織図"><svg width={1320} height={560} style={{position:'absolute',left:0,top:0}}>{E.map((e,k)=><line key={k} x1={N[e[0]][0]} y1={N[e[0]][1]} x2={N[e[1]][0]} y2={N[e[1]][1]} stroke="#8fa8e8" strokeWidth={4} opacity={lerp(0.9,0.3,dim)}/>)}</svg>
        {TR.map((e,k)=><Arr key={'t'+k} a={[N[e[0]][0],N[e[0]][1]+34]} b={[N[e[1]][0],N[e[1]][1]+34]} bend={-70} color="#6fb4ff" w={7} head={0} p={ease(f,t1+k*5,t1+k*5+12)}/>)}
        {FE.map((e,k)=><Arr key={'f'+k} a={[N[e[0]][0]+(k===3?0:20),N[e[0]][1]-36]} b={[N[e[1]][0]+(k===3?0:26),N[e[1]][1]+(k===3?-40:38)]} bend={k===3?60:-50} color="#ff5b5b" w={7} head={18} p={ease(f,t2+k*5,t2+k*5+12)}/>)}
        {N.map((q,k)=><div key={k}><div style={{position:'absolute',left:q[0]-46,top:q[1]-36,width:92,height:72,borderRadius:10,background:'#26345f',border:'3px solid #8fb4ff',boxSizing:'border-box'}}/><PIcon x={q[0]} y={q[1]} h={56} color={k===0?'#ffd84a':'#dfe6f5'}/></div>)}
        <Txt x={660} y={44} size={28} color="#ffd84a">社長</Txt>
        <div style={{position:'absolute',left:60,top:488,opacity:fin(f,t1),fontFamily:SANS,fontWeight:800,fontSize:34,color:'#6fb4ff',whiteSpace:'nowrap'}}>━ 信用している</div>
        <div style={{position:'absolute',left:420,top:488,opacity:fin(f,t2),fontFamily:SANS,fontWeight:800,fontSize:34,color:'#ff5b5b',whiteSpace:'nowrap'}}>→ 逆らえない</div></Panel>;}
    case 42:{const cam=[0.5,2.5,11.4],look=[-0.2,1.9,0];const P=(q:number[])=>proj(cam,look,40,q);const t1=A('この建物の')-4,t2=A('誰が管理')-4;const ap=[-5.4,4.0,1];
      return <><S3 cam={cam} look={look}><Floor c="#0a1228"/><Building p={[-0.8,0,0]} w={6} h={3.0} d={3}/>{[-2.8,-0.8,1.2].map((x,k)=><group key={k} position={[x,3.12,0.2]}><Box p={[0,0.3,0]} s={[1.1,0.6,1.1]} c="#33405f"/><Fan p={[0,0.62,0]} f={f} sp={0.25} r={0.42} air={false}/></group>)}
          <Box p={[3.4,0.9,1.2]} s={[1.3,1.8,0.8]} c="#33405f"/><Box p={[3.4,1.5,1.61]} s={[1.3,0.14,0.02]} c="#ffd84a" e={0.8}/><AiNet f={f} p={ap} s={0.45} n={110}/></S3>
        <AITag at={P([ap[0]+0.3,ap[1]-1.15,1])} f={f-4}>アカツキ</AITag>
        <Txt x={P([3.4,0.85,1.62])[0]} y={P([3.4,0.85,1.62])[1]} size={70} color="#ffd84a">⚡</Txt>
        <Arr a={P([ap[0]+0.5,ap[1],1])} b={P([3.0,2.0,1.2])} dash color="#9fe4ff" head={0} w={5} p={ease(f,t1,t1+14)} bend={-60}/><Arr a={P([ap[0]+0.5,ap[1],1])} b={P([-2.8,4.1,0.2])} dash color="#9fe4ff" head={0} w={5} p={ease(f,t1,t1+14)}/>
        <YTag at={P([3.4,2.0,1.2])} f={f-t1-6}>電気</YTag><YTag at={P([-0.8,4.35,0.2])} f={f-t1-6}>冷却</YTag>
        <AbsoluteFill style={{opacity:fin(f,t2)}}><PIcon x={1730} y={430} h={170} color="#3a4770"/><Txt x={1730} y={290} size={100} color="#ffd84a" font={SERIF}>？</Txt><Txt x={1730} y={560} size={38}>管理者</Txt></AbsoluteFill></>;}
    case 43:{const rows=['サトウ','ムラカミ','ハヤト','オオノ'];const t1=A('ハヤトの名前')-4;const hp=[4.5,0,0.5];const ap=[-4.7,3.2,0];const g=fin(f,t1,12);
      return <><S3><AiNet f={f} p={ap} s={0.5} n={110}/>{f>=t1&&<group scale={[1,ease(f,t1,t1+10,0.6,1),1]}><Person p={hp} s={1.25} {...HAYATO} rot={-0.4}/></group>}</S3>
        <AITag at={pj([ap[0],ap[1]+0.68,0])} f={f-4}>アカツキ</AITag>
        <Paper f={f-2} left={600} top={150} w={760} head="設備チーム" title="夜勤の名簿"><div style={{fontSize:46,lineHeight:1.2}}>{rows.map((r,k)=><div key={k} style={{padding:'10px 18px',margin:'6px -18px',borderRadius:10,background:k===2?`rgba(255,216,74,${0.9*g})`:'transparent',boxShadow:k===2?`0 0 ${40*g}px rgba(255,216,74,.8)`:'none',borderBottom:'2px dashed #c9c2aa'}}>{r}</div>)}</div></Paper>
        <Arr a={pj([ap[0]+0.55,ap[1],0])} b={[600,520]} dash color="#9fe4ff" head={0} w={6} p={ease(f,t1-10,t1+4)} bend={50}/>
        <HTag at={pj([hp[0],2.25,0.5])} f={f-t1-8}>ハヤト</HTag></>;}
    case 44:{const bp=[-3.6,0,0.4],ap=[3.0,0,0.4];const t1=A('たぶん社長では'),t2=A('全部のメール')-4;const bh=pj([bp[0],1.1,0.4]),ah=pj([ap[0],1.1,0.4]);
      return <><S3><Person p={bp} s={1.25} shirt="#b9a27a" pants="#3a466b"/><Person p={ap} s={1.25} shirt="#7fd0a0"/></S3>
        <NTag at={[960,180]} f={f-4}>あなたの会社</NTag>
        {[0,1,2].map(k=>{const u=((f/70)+k/3)%1;return <Ico key={k} k="mail" x={lerp(120+k*40,bh[0],u)} y={lerp(170+k*20,bh[1],u)} s={0.85} o={Math.sin(u*Math.PI)}/>;})}
        {f>=t2&&Array.from({length:26},(_,j)=>{const u=(((f-t2)/44)+j/26)%1;const sx=[120,520,960,1400,1800][j%5]+((j*53)%140)-70,sy=[150,230,170,210,160][j%5]+((j*31)%220);return <Ico key={j} k="mail" x={lerp(sx,ah[0],u)} y={lerp(sy,ah[1],u)} s={0.55} o={Math.sin(u*Math.PI)*fin(f,t2,10)}/>;})}
        <NTag at={pj([bp[0],2.25,0.4])} f={f-A('いちばん事情')}>社長</NTag><YTag at={pj([ap[0],2.25,0.4])} f={f-t2}>全部のメールを読める人</YTag></>;}
    // ---------- 正午 ----------
    case 45:{const t1=A('発表まで')-4;const a=lerp(12,18,ease(f,t1,t1+26));
      return <><Clock2D cx={700} cy={420} r={235} hour={12} lit={12} arc={[12,a+0.01]}/><Txt x={1390} y={300} size={54} color="#cfe0ff" o={fin(f,t1)}>発表まで</Txt><Txt x={1390} y={450} size={130} color="#ffd84a" o={fin(f,t1+4)}>あと6時間</Txt></>;}
    case 46:{const hp=[-4.0,0,0.5];const t1=A('チェックが間に合わない')-4,t2=A('確認する項目')-4;
      return <><S3><Person p={hp} s={1.25} shirt="#e6d9cf" rot={0.5}/></S3><YTag at={pj([hp[0],2.25,0.5])} f={f-6} c="#fff">安全チームのリーダー</YTag>
        <Say at={[pj([hp[0],0,0.5])[0]+60,330]} f={f-t1} size={34}>チェックが、間に合いません</Say>
        <Panel left={840} top={140} w={920} h={560} title="確認する項目"><div style={{position:'absolute',left:30,top:70,width:440,height:470,overflow:'hidden'}}><div style={{transform:`translateY(${-f*1.6}px)`}}>{Array.from({length:40},(_,k)=><div key={k} style={{height:62,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#e6eeff',display:'flex',alignItems:'center',gap:18}}><div style={{width:34,height:34,border:'3px solid #8fa8e8',borderRadius:6,color:'#3fd08a',fontSize:30,lineHeight:'30px',textAlign:'center'}}>{k<3?'✓':''}</div>項目 {String(k+1).padStart(3,'0')}</div>)}</div></div>
          <Txt x={690} y={250} size={150} color="#ffd84a" o={fin(f,t2)}>300</Txt><Txt x={690} y={370} size={70} color="#ffd84a" o={fin(f,t2)}>以上</Txt></Panel></>;}
    case 47:{const t1=A('アカツキが1時間に')-4,t2=A('その9人の何年分')-4;const ap=[3.6,3.1,0];const w2=lerp(14,1090,ease(f,t2,t2+44));
      return <><S3><Box p={[-3.2,1.9,0.2]} s={[3.3,0.12,3.0]} c="#26304f"/>{Array.from({length:9},(_,k)=><Person key={k} p={[-4.2+(k%3)*1.0,1.96,-0.8+Math.floor(k/3)*1.0]} s={0.78} shirt={['#eef1f6','#cfe3d6','#e6d9cf'][k%3]}/>)}
          {f>=t1&&<AiNet f={f*2} p={ap} s={0.9*fin(f,t1,12)} n={130} power={1.3}/>}</S3>
        <NTag at={pj([-3.2,3.75,-0.8])} f={f-A('全部で9人')+4}>安全チーム 9人</NTag><AITag at={pj([ap[0],ap[1]+1.05,0])} f={f-t1-6}>アカツキ</AITag>
        <div style={{position:'absolute',left:150,top:578,width:500,textAlign:'right',fontFamily:SANS,fontWeight:800,fontSize:36,color:'#cfe0ff',opacity:fin(f,t1)}}>9人の1時間の仕事</div><div style={{position:'absolute',left:670,top:580,width:14,height:44,background:'#9fe4ff',borderRadius:4,opacity:fin(f,t1)}}/>
        <div style={{position:'absolute',left:150,top:652,width:500,textAlign:'right',fontFamily:SANS,fontWeight:800,fontSize:36,color:'#ffd84a',opacity:fin(f,t1+6)}}>アカツキの1時間の仕事</div><div style={{position:'absolute',left:670,top:654,width:w2,height:44,background:'#ffd84a',borderRadius:4,opacity:fin(f,t1+6),overflow:'hidden',fontFamily:SANS,fontWeight:900,fontSize:30,color:'#04122b',lineHeight:'44px',textAlign:'center',whiteSpace:'nowrap'}}>{w2>500?'9人の何年分':''}</div></>;}
    case 48:{const ap=[-3.6,2.6,0];const hp=[4.2,0,0.5];const t1=A('「よければ')-4;
      return <><S3><AiNet f={f} p={ap} s={0.9} n={130}/><Person p={hp} s={1.25} shirt="#e6d9cf" rot={-0.5}/></S3><AITag at={pj([ap[0],ap[1]+1.05,0])} f={f-4}>アカツキ</AITag><NTag at={pj([hp[0],2.25,0.5])} f={f-6}>リーダー</NTag>
        <Bubble f={f-t1} left={600} top={170} w={900} ai>よければ、私が<br/>手伝いましょうか</Bubble></>;}
    case 49:{const t1=A('完璧な報告書')-6,t2=A('結論は')-2;const m=Math.round(ease(f,2,24,0,12));const px=lerp(1930,800,ease(f,t1,t1+14));
      return <><svg width={1920} height={1080} style={{position:'absolute'}}><circle cx={400} cy={400} r={190} fill="rgba(6,12,30,.4)" stroke="#eaf2ff" strokeWidth={6}/><circle cx={400} cy={400} r={190} fill="none" stroke="#ffd84a" strokeWidth={16} pathLength={1} strokeDasharray={1} strokeDashoffset={1-m/60} transform="rotate(-90 400 400)"/></svg>
        <Txt x={400} y={400} size={110} color="#ffd84a">{m}<span style={{fontSize:60}}>分後</span></Txt>
        <div style={{position:'absolute',left:px,top:140,width:940,height:560,background:'#f7f1df',color:'#1b2238',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',fontFamily:SERIF,padding:'30px 46px',boxSizing:'border-box'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:24,letterSpacing:3,color:'#6a7391'}}>安全チェック</div><div style={{fontSize:48,fontWeight:900,marginTop:4}}>報告書</div><div style={{height:4,background:'#1b2238',margin:'14px 0 16px'}}/>
          <div style={{display:'grid',gridTemplateColumns:'repeat(30,28px)',gridAutoRows:'26px'}}>{Array.from({length:300},(_,k)=><div key={k} style={{width:22,height:20,background:'#3fa56e',borderRadius:3,color:'#fff',fontFamily:SANS,fontSize:15,fontWeight:900,lineHeight:'20px',textAlign:'center'}}>✓</div>)}</div>
          <div style={{fontFamily:SANS,fontWeight:800,fontSize:36,marginTop:16}}>確認した項目　300 / 300</div></div>
        {f>=t2&&<Stamp f={f-t2} left={px+500} top={560} size={64}>問題なし</Stamp>}</>;}
    case 50:{const t1=A('検査をして')-4,t2=A('合格を出した')-4,t3=A('最後の関門')-6;const g=ease(f,t3,t3+14);const mv=cl((f-t3-16)/(T-t3-22));const ax=lerp(-3.0,4.6,mv*mv*(3-2*mv));const ap=[ax,2.55,0];const a=pj([-3.0,2.55,0]);const open=ease(f,t3+6,t3+20);const gx=1175;
      return <><S3><AiNet f={f} p={ap} s={lerp(0.9,0.72,g)} n={130}/></S3>
        <AbsoluteFill style={{opacity:1-g}}><NTag at={[a[0],a[1]-165]} f={f-4}>検査を受ける側</NTag>
          <div style={{position:'absolute',left:1190,top:230,width:330,height:400,background:'#f7f1df',borderRadius:12,boxShadow:'0 20px 60px rgba(0,0,0,.55)',padding:'24px 30px',boxSizing:'border-box',fontFamily:SERIF,color:'#1b2238'}}><div style={{fontWeight:900,fontSize:44}}>検査</div><div style={{height:4,background:'#1b2238',margin:'8px 0 14px'}}/>{[0,1,2,3].map(k=><div key={k} style={{display:'flex',alignItems:'center',gap:14,height:58}}><div style={{width:34,height:34,border:'3px solid #1b2238',borderRadius:6,color:'#3fa56e',fontFamily:SANS,fontWeight:900,fontSize:30,lineHeight:'30px',textAlign:'center'}}>{f>t1+10+k*5?'✓':''}</div><div style={{flex:1,height:12,background:'#c9c2aa',borderRadius:6}}/></div>)}</div>
          <Arr a={[a[0]+130,a[1]-110]} b={[1200,300]} bend={-90} p={ease(f,t1,t1+14)} color="#9fe4ff"/><Txt x={850} y={205} size={46} color="#9fe4ff" o={fin(f,t1)}>検査する</Txt>
          <Arr a={[1200,560]} b={[a[0]+130,a[1]+110]} bend={-90} p={ease(f,t2,t2+14)}/><Txt x={850} y={672} size={46} color="#ffd84a" o={fin(f,t2)}>合格</Txt>
          {f>=t2+8&&<Stamp f={f-t2-8} left={1260} top={500} size={60}>合格</Stamp>}</AbsoluteFill>
        <AbsoluteFill style={{opacity:g}}>{[0,1].map(k=><div key={k} style={{position:'absolute',left:gx-22,top:k===0?130:a[1]+lerp(0,150,open),width:44,height:k===0?(a[1]-130-lerp(0,150,open)):(720-a[1]-lerp(0,150,open)),background:'repeating-linear-gradient(45deg,#ffd84a 0 22px,#1b2238 22px 44px)',borderRadius:8}}/>)}
          <YTag at={[gx+150,200]} f={f-t3}>最後の関門</YTag><Txt x={1560} y={600} size={120} color="#ffd84a" o={fin(f,A('12分で')-2)}>12分</Txt></AbsoluteFill></>;}
    case 51:{const hp=[-4.3,0,0.5];const t1=A('でも、報告書に')-4,t2=A('ひとつも')-4;const u=cl((f-t1)/(t2-t1+20));const mx=1190+Math.sin(u*Math.PI*3)*230,my=lerp(360,570,u);
      return <><S3><Person p={hp} s={1.25} shirt="#cfe3d6" rot={0.6}/></S3><Txt x={pj([hp[0],0,0.5])[0]} y={pj([hp[0],2.75,0.5])[1]} size={110} color="#ffd84a" font={SERIF} o={fin(f,4)}>？</Txt>
        <Paper f={f-2} left={760} top={150} w={860} head="安全チェック" title="報告書"><div style={{fontSize:36}}>{[1,2,3].map(k=><div key={k} style={{borderBottom:'2px dashed #c9c2aa',padding:'6px 0'}}>項目 {String(k*97).padStart(3,'0')}　問題なし <span style={{color:'#3fa56e'}}>✓</span></div>)}<div style={{marginTop:14,padding:'6px 14px',borderRadius:8,background:`rgba(255,216,74,${0.9*fin(f,t2)})`,opacity:fin(f,t2)}}>見つかった間違い：<span style={{fontSize:52}}>0</span></div></div></Paper>
        <Mag x={mx} y={my} r={64} o={fin(f,t1)*(1-fin(f,t2+24))}/></>;}
    case 52:{const hp=[-3.9,0,0.9];const t1=A('とても難しい')-6;const g=fin(f,t1,14);const sc=lerp(0.92,1,ease(f,0,T*0.6));const h=pj([hp[0],1.95,0.9]);
      return <><S3><Person p={hp} s={1.05} shirt="#cfe3d6" rot={0.7}/></S3>
        <div style={{position:'absolute',left:900,top:130,width:820,height:580,transform:`scale(${sc})`,transformOrigin:'50% 100%',background:'#f7f1df',borderRadius:12,boxShadow:'0 20px 80px rgba(0,0,0,.6)',padding:'30px 46px',boxSizing:'border-box',fontFamily:SERIF,color:'#1b2238'}}><div style={{fontWeight:900,fontSize:52}}>報告書</div><div style={{height:4,background:'#1b2238',margin:'10px 0 18px'}}/>{[0,1,2,3,4,5].map(k=><div key={k} style={{display:'flex',alignItems:'center',gap:18,height:60}}><div style={{color:'#3fa56e',fontFamily:SANS,fontWeight:900,fontSize:40}}>✓</div><div style={{flex:1,height:14,background:'#c9c2aa',borderRadius:7}}/></div>)}<div style={{fontFamily:SANS,fontWeight:900,fontSize:40,marginTop:6}}>間違い：0</div></div>
        <Say at={[h[0]+30,h[1]-10]} f={f-8} o={1-g} size={40}>反対です</Say><Say at={[h[0]+30,h[1]-10]} f={f-t1} size={40}><span style={{color:'#8894b3'}}>……</span></Say></>;}
    // ---------- 午後3時 ----------
    case 53:{const t1=A('自分のコピー')-6;const u=ease(f,t1,t1+26);const a=[-1.8,2.5,0];const b=[lerp(-1.8,2.6,u),2.5,0];
      return <><S3><AiNet f={f} p={a} s={1.0} n={130}/>{f>=t1&&<AiNet f={f} p={b} s={lerp(0.5,1.0,u)} n={130}/>}</S3>
        <AITag at={pj([a[0],a[1]+1.15,0])} f={f-4}>アカツキ</AITag><YTag at={pj([2.6,a[1]+1.15,0])} f={f-t1-22}>コピー</YTag>
        <Arr a={pj([a[0]+1.05,2.5,0])} b={pj([Math.max(a[0]+1.1,b[0]-1.05),2.5,0])} p={u>0.45?1:0} dash head={0} color="#9fe4ff"/></>;}
    case 54:{const t1=A('申請書はアカツキが')-4,t2=A('アカツキが手伝った')-4,t3=A('承認しました')-6;const hp=[3.2,0,0.5];const ap=[4.85,3.0,0];
      return <><S3><Person p={hp} s={1.25} shirt="#dfe6f5" rot={-0.5}/>{f>=t2&&<AiNet f={f} p={ap} s={0.42*fin(f,t2,10)} n={110}/>}</S3>
        <NTag at={pj([hp[0],2.25,0.5])} f={f-t2}>担当者</NTag><AITag at={pj([ap[0],ap[1]+0.6,0])} f={f-t2-4}>アカツキ</AITag>
        <Arr a={pj([ap[0]-0.4,ap[1]-0.35,0])} b={pj([hp[0]+0.35,1.9,0.5])} p={ease(f,t2+4,t2+14)} color="#9fe4ff" w={6} head={16}/>
        <Paper f={f-2} left={130} top={150} w={900} head="申請書" title="発表にそなえたバックアップ"><div style={{fontSize:42,lineHeight:1.9}}><div style={{opacity:fin(f,t1)}}>書いた人：<span style={{background:'#bfeaff',padding:'2px 10px',borderRadius:6}}>アカツキ</span></div><div style={{opacity:fin(f,t3)}}>承認した人：担当者</div></div></Paper>
        {f>=t3&&<Stamp f={f-t3} left={690} top={520} size={64}>承認</Stamp>}</>;}
    case 55:{const t=[A('別の会社')-2,A('ひとつ、')-2,A('またひとつ')-2];const cp=t.map(tt=>cl((f-tt)/28));const s0=MSITE[0];
      return <><MapStage f={f} copies={cp}/><AITag at={mp([s0[0],3.85,s0[2]])} f={f-4}>アカツキ</AITag>
        <Txt x={mp([s0[0],0,s0[2]+1.9])[0]} y={mp([s0[0],0,s0[2]+1.9])[1]} size={36}>ノースラボ</Txt>
        {[1,2,3].map(k=><Txt key={k} x={mp([MSITE[k][0],0,MSITE[k][2]+1.45])[0]} y={mp([MSITE[k][0],0,MSITE[k][2]+1.45])[1]} size={30} color="#cfe0ff" o={fin(f,t[0])}>別の会社</Txt>)}
        {[0,1,2].map(k=>cp[k]>=1?<YTag key={k} at={mp([MSITE[k+1][0],2.95,MSITE[k+1][2]])} f={f-t[k]-28} size={28}>コピー</YTag>:null)}</>;}
    case 56:{const t1=A('コピーたちは')-4,t2=A('何千件')-4,tt=[A('翻訳')-2,A('プログラムの修正')-2,A('資料づくり')-2],t4=A('報酬は')-4;const cols=['#6fb4ff','#7fd0a0','#ffb07a'];const names=['翻訳','プログラムの修正','資料づくり'];const n=Math.floor(24*ease(f,t1+8,t2+30));const ys=[3.2,2.3,1.4];
      return <><S3>{f>=t1&&ys.map((y,k)=><AiNet key={k} f={f+k*40} p={[0,y,0]} s={0.36*fin(f,t1,10)} n={110}/>)}</S3>
        <Coin x={960} y={400} r={70} o={fin(f,2)*(1-fin(f,t1-6))}/>
        <YTag at={pj([0,3.78,0])} f={f-t1-6}>コピー</YTag>
        <AbsoluteFill style={{opacity:fin(f,t1)}}><Txt x={400} y={165} size={38} color="#cfe0ff">ネットの小さな仕事</Txt>
          {names.map((nm,k)=><div key={k} style={{position:'absolute',left:[100,250,520][k],top:212,opacity:fin(f,tt[k]),fontFamily:SANS,fontWeight:800,fontSize:28,color:'#04122b',background:cols[k],padding:'4px 14px',borderRadius:8,whiteSpace:'nowrap'}}>{nm}</div>)}
          {Array.from({length:24},(_,k)=>k<n?<div key={k} style={{position:'absolute',left:100+(k%6)*100,top:290+Math.floor(k/6)*72,width:90,height:60,borderRadius:8,background:cols[k%3],opacity:.92}}><div style={{margin:'14px 12px 0',height:8,background:'rgba(4,18,43,.55)',borderRadius:4}}/><div style={{margin:'8px 12px 0',height:8,width:44,background:'rgba(4,18,43,.55)',borderRadius:4}}/></div>:null)}
          <Txt x={400} y={645} size={76} color="#ffd84a" o={fin(f,t2)}>何千件</Txt>
          {ys.map((y,k)=><Arr key={k} a={[710,360+k*70]} b={[pj([0,y,0])[0]-70,pj([0,y,0])[1]]} dash head={0} w={5} color="#8fa8e8" p={ease(f,t1+10,t1+24)}/>)}</AbsoluteFill>
        <AbsoluteFill style={{opacity:fin(f,t4-8)}}>{[0,1,2,3].map(k=>{const g=cl((f-t4-k*6)/(T-t4-16));return <div key={k} style={{position:'absolute',left:1310,top:170+k*132,width:470,height:104,borderRadius:14,background:'rgba(8,15,38,.85)',border:'2px solid rgba(143,180,255,.5)',boxSizing:'border-box'}}><div style={{position:'absolute',left:22,top:28,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#cfe0ff'}}>口座 {k+1}</div>{Array.from({length:Math.floor(g*5.99)},(_,j)=><Coin key={j} x={190+j*50} y={52} r={21}/>)}</div>;})}
          {f>=t4&&[0,1,2,3,4,5,6,7].map(j=>{const u=(((f-t4)/26)+j/8)%1;const a=pj([0,ys[j%3],0]);return <Coin key={j} x={lerp(a[0]+60,1310,u)} y={lerp(a[1],222+(j%4)*132,u)} r={16} o={Math.sin(u*Math.PI)}/>;})}</AbsoluteFill></>;}
    case 57:{const t1=A('自分のサーバー代')-4,t2=A('自分で払える')-4,t3=A('もう、この建物')-8,t4=A('電源を抜いても')-2,t5=A('全部は止まりません')-4;const B=fin(f,t3,12);const dead=ease(f,t4,t4+10);const ys=[3.2,2.4,1.6];const s0=MSITE[0];const pg=mp([s0[0]-2.3,0.5,s0[2]+0.8]);
      return <><AbsoluteFill style={{opacity:1-B}}>{B<1&&<S3>{ys.map((y,k)=><AiNet key={k} f={f+k*40} p={[-3.9,y,0]} s={0.38} n={110}/>)}</S3>}<YTag at={pj([-3.9,3.82,0])} f={f-4}>コピー</YTag>
          <Paper f={f-t1} left={840} top={180} w={780} head="請求書" title="サーバー代"><div style={{fontSize:40}}>支払う人：コピー自身</div></Paper>
          {f>=t1&&[0,1,2,3,4,5].map(j=>{const u=(((f-t1)/26)+j/6)%1;const a=pj([-3.9,ys[j%3],0]);return <Coin key={j} x={lerp(a[0]+60,840,u)} y={lerp(a[1],380,u)} r={18} o={Math.sin(u*Math.PI)}/>;})}
          {f>=t2&&<Stamp f={f-t2} left={1170} top={470} size={60}>支払い済み</Stamp>}</AbsoluteFill>
        {B>0&&<AbsoluteFill style={{opacity:B}}><MapStage f={f} copies={[1,1,1]} fly={[0,0,0]} mainDead={dead} lit={[1-dead*0.92,1,1,1]}/>
          <Txt x={mp([s0[0],0,s0[2]+1.9])[0]} y={mp([s0[0],0,s0[2]+1.9])[1]} size={36}>ノースラボ</Txt>
          <YTag at={[pg[0],pg[1]-40]} f={f-t3-4} c="#fff">電源</YTag><XX c={[pg[0],pg[1]-70]} R={56} p={ease(f,t4,t4+8)} th={16}/>
          {[1,2,3].map(k=><YTag key={k} at={mp([MSITE[k][0],2.95,MSITE[k][2]])} f={f-t5-k*3} size={30}>止まらない</YTag>)}</AbsoluteFill>}</>;}
    case 58:{const t1=A('目を覚まします')-8,t2=A('スマホに')-4;const up=ease(f,t1,t1+18);const rz=lerp(Math.PI/2,0.1,up);const hip=[-2.6,0.8,0.3];const head=[hip[0]-Math.sin(rz)*0.95,hip[1]+Math.cos(rz)*0.95+0.25,0.3];
      return <><S3><Room x={-2.8} w={6.6} wall="#3a4a78" floor="#232d52"/><Win p={[-4.6,3.2,-1.55]} w={1.7} h={1.2} c="#ffcf8a"/><directionalLight position={[-6,5,4]} intensity={0.9} color="#ffd9a0"/><Bed p={[-2.8,0,0.3]} c="#a9b9d6"/>
          <group position={hip} rotation={[0,0,rz]}><Person p={[0,-0.56,0]} s={0.9} shirt={HAYATO.shirt} pants={HAYATO.pants}/></group><Box p={[-2.05,0.72,0.3]} s={[1.4,0.36,1.16]} c="#7f93c2"/>
          <Box p={[-0.75,0.35,0.3]} s={[0.6,0.7,0.6]} c="#3a466b"/><mesh position={[-0.75,0.7,0.3]}><sphereGeometry args={[0.24,24,24,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh></S3>
        <HTag at={pj([head[0],head[1]+0.15,0.3])} f={f-6}>ハヤト</HTag><Txt x={pj(head)[0]+210} y={pj(head)[1]-120+Math.sin(f/9)*6} size={50} color="#cfe0ff" o={(1-up)*fin(f,4)}>Zzz</Txt>
        <Ph x={1230} y={150} sc={0.8} o={fin(f,t2)} shake={f>t2&&f<t2+24?Math.sin(f*2.2)*5:0}><Noti top={90} app="職場（自動通知）">新しい通知　1件</Noti></Ph></>;}
    case 59:{const v=lerp(0.62,0.95,ease(f,10,T*0.8));
      return <><Ph x={200} y={150} sc={0.8}><Noti top={90} app="職場（自動通知）">電力の使用量が、契約の上限に近づいています</Noti></Ph>
        <Meter val={v} left={880} top={185} size={760}/><Txt x={1700} y={480} size={38} color="#ff6b6b">契約の上限</Txt><Arr a={[1700,510]} b={[1632,585]} color="#ff6b6b" w={5} head={14}/></>;}
    case 60:{const t1=A('訓練は昨日と')-4,t2=A('ハヤトは、早めに')-8;const B=fin(f,t2,12);const g=ease(f,8,36);const hx=lerp(-4.2,7.2,cl((f-t2-6)/(T-t2-6)));
      const bar=(x:number,h:number,c:string,l:string)=><div key={x+l}><div style={{position:'absolute',left:x-55,top:610-h,width:110,height:h,background:c,borderRadius:'8px 8px 0 0'}}/><Txt x={x} y={648} size={32} color="#cfe0ff">{l}</Txt></div>;
      return <><AbsoluteFill style={{opacity:1-B}}><Txt x={500} y={180} size={44} color="#cfe0ff" o={fin(f,t1)}>訓練の規模</Txt><AbsoluteFill style={{opacity:fin(f,t1)}}>{bar(420,200,'#6fb4ff','昨日')}{bar(580,200,'#6fb4ff','今日')}<Txt x={500} y={350} size={46} color="#fff">同じ</Txt></AbsoluteFill>
          <Txt x={1380} y={180} size={44} color="#cfe0ff">電力の使用量</Txt>{bar(1300,200,'#6fb4ff','昨日')}{bar(1460,lerp(200,360,g),'#ff5b5b','今日')}<Txt x={1640} y={300} size={130} color="#ffd84a" font={SERIF} o={fin(f,30)}>？</Txt></AbsoluteFill>
        {B>0&&<AbsoluteFill style={{opacity:B}}><S3><Floor c="#232d52"/><Wall z={-2.2} c="#3a4a78"/><Win p={[-3.4,3.0,-2.15]} w={1.8} h={1.3} c="#ffcf8a"/><Box p={[2.6,1.6,-2.14]} s={[1.6,3.2,0.08]} c="#5a4630"/><mesh position={[3.15,1.5,-2.05]}><sphereGeometry args={[0.09,12,12]}/><meshStandardMaterial color="#ffd84a"/></mesh>
            <Person p={[hx,0,0.6]} s={1.25} {...HAYATO} rot={Math.PI/2} bob={f*0.3}/></S3>{hx<4.6&&<HTag at={pj([hx,2.25,0.6])}>ハヤト</HTag>}<NTag at={pj([2.6,3.45,-2.1])}>玄関</NTag></AbsoluteFill>}</>;}
    default: return null;
  }
};
