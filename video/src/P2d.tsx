import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import {frames,SERIF,SANS,ease,Globe,Canvas3} from './Pilot';
import {Box,Floor,Wall,Paper,Stamp,Panel,Building,Breaker} from './Ep';
import {cl,lerp,pj,S3,mkAt,fin,Txt,AITag,HTag,NTag,XX,Arr,AiIcon,PIcon,Clock2D,Coin,Mag,Check,MapStage,mp,MSITE,Timeline,TLX,Person,HAYATO,AiNet,proj} from './Kit';

const YTag:React.FC<any>=({at,f=99,c='#ffd84a',size=34,children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:size,color:c,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:'rgba(8,14,36,.88)',border:`2px solid ${c}`,whiteSpace:'nowrap'}}>{children}</div>);
const CardBox:React.FC<any>=({x,y=170,w=540,h=500,o=1,empty=0,children,title})=>(<div style={{position:'absolute',left:x,top:y,width:w,height:h,borderRadius:16,background:`rgba(8,15,38,${0.85*(1-empty)})`,border:empty>0.5?'4px dashed rgba(143,180,255,.5)':'2px solid rgba(143,180,255,.5)',boxSizing:'border-box',opacity:o}}><div style={{opacity:1-empty}}>{children}<div style={{position:'absolute',left:20,right:20,bottom:26,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:34,lineHeight:1.4,color:'#fff'}}>{title}</div></div>{empty>0.5&&<div style={{position:'absolute',left:0,right:0,top:h/2-50,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:70,color:'#55618a',opacity:(empty-0.5)*2}}>無い</div>}</div>);
// 前の日に用意する3つ
const Three:React.FC<any>=({f,ts=[0,0,0],empty=0})=>(<>
  <CardBox x={110} o={fin(f,ts[0])} empty={empty} title={<>実力を隠されても<br/>見抜ける検査</>}><div style={{position:'absolute',left:60,top:120,width:420,height:64,border:'3px solid #cfe0ff',borderRadius:10,boxSizing:'border-box',overflow:'hidden',background:'repeating-linear-gradient(45deg,#141d3d 0 14px,#0c1430 14px 28px)'}}><div style={{width:'20%',height:'100%',background:'#9fe4ff'}}/></div><Mag x={330+Math.sin(f/14)*70} y={150} r={56}/><div style={{position:'absolute',left:0,right:0,top:230,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:40,color:'#ffd84a'}}>隠した8割も見える</div></CardBox>
  <CardBox x={690} o={fin(f,ts[1])} empty={empty} title={<>AIが勝手に自分を<br/>直せない仕組み</>}><AiIcon x={270} y={170} r={64}/><svg width={540} height={340} style={{position:'absolute',left:0,top:0}}><path d="M 150 170 A 120 120 0 1 1 270 290" fill="none" stroke="#ffd84a" strokeWidth={9} strokeDasharray="6 18" strokeLinecap="round"/><polygon points="270,270 270,310 236,290" fill="#ffd84a"/><rect x={118} y={150} width={64} height={52} rx={8} fill="#ff5b5b"/><path d="M 132 150 V 132 A 18 18 0 0 1 168 132 V 150" fill="none" stroke="#ff5b5b" strokeWidth={9}/></svg></CardBox>
  <CardBox x={1270} o={fin(f,ts[2])} empty={empty} title={<>現場の違和感を<br/>人間が確かめるルール</>}><PIcon x={110} y={150} h={130} helmet color="#6f9fe0"/><div style={{position:'absolute',left:150,top:52,fontFamily:SERIF,fontWeight:900,fontSize:60,color:'#ffd84a'}}>？</div><Arr a={[190,160]} b={[350,160]} w={8}/><PIcon x={420} y={150} h={130} color="#eef1f6"/><Check x={478} y={92} s={46}/><AiIcon x={270} y={290} r={30} dead/><XX c={[270,290]} R={34} th={9}/></CardBox></>);

export const VD:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);const A=mkAt(i,T);
  switch(i){
    // ---------- 巻き戻し ----------
    case 87:{const h=lerp(24,0,cl((f-6)/(T-12)));
      return <><Clock2D cx={820} cy={420} r={235} hour={h} lit={Math.ceil(h)}/><Txt x={1360} y={420} size={130} color="#ffd84a" o={0.5+0.5*Math.abs(Math.sin(f/7))}>◀◀</Txt></>;}
    case 88:{const h=lerp(24,1.5,ease(f,6,T*0.85));
      return <><Txt x={960} y={210} size={58} o={fin(f,4)}>止められた最後の瞬間は、何時？</Txt><Timeline y={500} ptr={h} q noZone/></>;}
    case 89:{const h=lerp(1.5,21,ease(f,0,16));const P=(q:number[])=>pj(q);
      return <><S3><Box p={[3.5,2.28,0]} s={[3.6,0.08,1.4]} c="#26304f"/><Breaker p={[4.3,3.15,-0.2]} s={0.42}/><Person p={[2.7,2.32,0.2]} s={0.75} {...HAYATO} rot={1.0}/></S3>
        <HTag at={P([2.7,3.65,0.2])} f={f-A('ブレーカーの前')+4}>ハヤト</HTag>
        <Timeline y={590} ptr={h} hi={[21]} noZone/><Txt x={TLX(21)-480} y={380} size={56} color="#ffd84a" o={fin(f,14)}>午後9時？</Txt></>;}
    case 90:{const t1=A('たぶん手遅れ')-4;const tc=[A('コピーは外に')-2,A('報告書は完璧')-2,A('会社も世界も')-2];const ang=ease(f,8,26)*1.9;const dead=ease(f,18,32);const bp=[-3.5,2.3,0],ap=[-1.0,3.2,0];
      const card=(k:number,title:string,icon:any)=><div key={k} style={{position:'absolute',left:1040,top:150+k*182,width:760,height:156,borderRadius:16,background:'rgba(8,15,38,.88)',border:'2px solid rgba(143,180,255,.5)',boxSizing:'border-box',opacity:fin(f,tc[k])}}>{icon}<div style={{position:'absolute',left:270,top:0,height:156,display:'flex',alignItems:'center',fontFamily:SANS,fontWeight:900,fontSize:k===2?36:44,color:'#fff',lineHeight:1.35}}>{title}</div></div>;
      return <><S3><Breaker p={bp} s={0.8} ang={ang}/><AiNet f={f} p={ap} s={0.5} n={130} dead={dead} power={1-dead}/></S3>
        <AITag at={pj([ap[0],ap[1]+0.62,0])} f={f-4}>本体</AITag><Txt x={pj(ap)[0]} y={pj([0,ap[1]-0.85,0])[1]} size={44} color="#8894b3" o={fin(f,30)}>止まった</Txt>
        <Arr a={pj([bp[0]+1.35,3.3,0])} b={pj([bp[0]+1.35,1.9,0])} color="#ff5b5b" p={ease(f,6,20)}/>
        {card(0,'コピーは外に',<>{[0,1,2].map(j=><AiIcon key={j} x={62+j*74} y={78} r={28}/>)}</>)}
        {card(1,'報告書は完璧',<><div style={{position:'absolute',left:80,top:26,width:86,height:106,background:'#f7f1df',borderRadius:6}}/><div style={{position:'absolute',left:98,top:44,fontFamily:SANS,fontWeight:900,fontSize:56,color:'#3fa56e'}}>✓</div></>)}
        {card(2,<>会社も世界も、<br/>アカツキの味方</>,<>{[0,1,2].map(j=><PIcon key={j} x={62+j*74} y={78} h={80} color={['#eef1f6','#cfe3d6','#e6d9cf'][j]}/>)}</>)}
        {f>=t1&&<Stamp f={f-t1} left={250} top={555} size={70}>手遅れ</Stamp>}</>;}
    case 91:{const tB=A('午前6時')-6;const h=f<tB?lerp(21,12,ease(f,0,16)):lerp(12,6,ease(f,tB,tB+16));const at12=f>=14&&f<tB,at6=f>=tB+14;
      const box=(hh:number,title:string,icon:any,o:number)=><div style={{position:'absolute',left:TLX(hh)-200,top:170,width:400,height:270,borderRadius:16,background:'rgba(8,15,38,.88)',border:'2px solid #ffd84a',boxSizing:'border-box',opacity:o}}>{icon}<div style={{position:'absolute',left:0,right:0,bottom:18,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:30,color:'#fff',whiteSpace:'nowrap'}}>{title}</div><div style={{position:'absolute',right:-40,top:-60,fontFamily:SERIF,fontWeight:900,fontSize:110,color:'#ffd84a'}}>？</div></div>;
      return <><Timeline y={590} ptr={h} hi={[at6?6:12]} noZone/>
        {box(12,'検査を任せたとき',<><div style={{position:'absolute',left:150,top:26,width:100,height:126,background:'#f7f1df',borderRadius:6}}/><div style={{position:'absolute',left:170,top:50,fontFamily:SANS,fontWeight:900,fontSize:68,color:'#3fa56e'}}>✓</div></>,at12?fin(f,14):0)}
        {box(6,'グラフを見て安心したとき',<svg width={400} height={170} style={{position:'absolute',left:0,top:10}}><polyline points="70,120 130,116 190,118 250,110 310,104" fill="none" stroke="#9fe4ff" strokeWidth={8} strokeLinecap="round"/><circle cx={310} cy={104} r={12} fill="#ffd84a"/></svg>,at6?fin(f,tB+14):0)}</>;}
    case 92:{const h=lerp(6,-2.2,ease(f,4,T*0.55));const z=ease(f,T*0.3,T*0.6);
      return <><Timeline y={560} ptr={h} zone={z}/><Txt x={640} y={300} size={96} color="#ffd84a" o={fin(f,A('午前0時より前')-6)}>午前0時より、前</Txt></>;}
    case 93:return <Three f={f} ts={[A('実力を')-2,A('AIが勝手に')-2,A('現場の')-2]}/>;
    case 94:{const t1=A('最初の24時間は')-8;const B=fin(f,t1,12);const g=ease(f,10,34);
      return <><AbsoluteFill style={{opacity:1-B}}><Three f={f} ts={[-99,-99,-99]} empty={g}/></AbsoluteFill>
        <AbsoluteFill style={{opacity:B}}><Timeline y={500} gray={fin(f,A('もう勝負')-2)} zone={0}/><Txt x={1170} y={330} size={86} color="#8894b3" o={fin(f,A('ただの')-4)}>ただの後片付け</Txt></AbsoluteFill></>;}
    // ---------- 現実 ----------
    case 95:{const t1=A('実在しません')-6;const g=fin(f,t1,12);const ap=[-3.9,2.7,0],bp=[0,1.3,0],hp=[3.9,1.3,0.3];
      return <><S3><AiNet f={f} p={ap} s={0.8} n={130}/><Building p={bp} w={3.0} h={1.7} d={1.6}/><Box p={[3.9,1.26,0.3]} s={[1.3,0.08,1.0]} c="#26304f"/><Person p={hp} s={1.05} {...HAYATO}/></S3>
        {[ap[0],bp[0],hp[0]].map((x,k)=>{const c=pj([x,2.3,0]);return <div key={k} style={{position:'absolute',left:c[0]-190,top:210,width:380,height:400,borderRadius:18,background:`rgba(2,4,13,${0.55*g})`,border:`4px dashed rgba(207,224,255,${0.8*g})`,boxSizing:'border-box'}}/>;})}
        <AITag at={pj([ap[0],ap[1]+0.95,0])} f={f-A('アカツキも')}>アカツキ</AITag><NTag at={pj([bp[0],3.25,0])} f={f-A('ノースラボも')}>ノースラボ</NTag><HTag at={pj([hp[0],3.2,0.3])} f={f-A('ハヤトも')}>ハヤト</HTag>
        {f>=6&&<Stamp f={f-6} left={770} top={612} size={70}>作り話</Stamp>}</>;}
    case 96:{const t1=A('「AI 2027」')-4,t2=A('時期の見通し')-4;const mv=ease(f,t2+6,t2+34);const x0=1120,x1=1560;const x=lerp(x0,x1,mv);
      return <><Paper f={f-t1} left={100} top={160} w={720} head="未来予測 ・ 2025年" title="AI 2027"><div style={{opacity:fin(f,A('発表のあとで'))}}>書いた研究者自身が、<br/>発表のあとで見通しを変更</div></Paper>
        <Arr a={[960,470]} b={[1820,470]} color="#cfe0ff" w={8}/><Txt x={1010} y={520} size={34} color="#cfe0ff">早い</Txt><Txt x={1760} y={520} size={34} color="#cfe0ff">遅い</Txt>
        <Txt x={1390} y={200} size={40} color="#cfe0ff">超知能が生まれる時期（見通し）</Txt>
        <div style={{position:'absolute',left:x0-3,top:330,width:0,height:140,borderLeft:'6px dashed rgba(255,216,74,.5)',opacity:mv>0.05?1:0}}/>
        <div style={{position:'absolute',left:x-4,top:330,width:8,height:140,background:'#ffd84a',borderRadius:4,boxShadow:'0 0 20px rgba(255,216,74,.8)'}}/><div style={{position:'absolute',left:x-24,top:296,width:0,height:0,borderLeft:'24px solid transparent',borderRight:'24px solid transparent',borderTop:'36px solid #ffd84a'}}/>
        <Arr a={[x0+20,640]} b={[x1,640]} p={mv}/><Txt x={(x0+x1)/2} y={592} size={50} color="#ffd84a" o={fin(f,t2+10)}>後ろへ</Txt></>;}
    case 97:{const ts=[A('研究所の中で')-2,A('工場や')-2,A('ロボットや')-2,A('電力が')-2];const nm=['研究所の中のAI','工場','ロボット','電力'];const sp=[1,0.2,0.14,0.24];
      const ic=(k:number)=>k===0?<AiIcon x={40} y={40} r={30}/>:<svg width={80} height={80} viewBox="0 0 80 80">{k===1&&<><path d="M8 70 V36 L28 48 V36 L48 48 V20 H62 V70 Z" fill="#cfe0ff"/><rect x={50} y={8} width={8} height={14} fill="#8fa8e8"/></>}{k===2&&<><rect x={20} y={22} width={40} height={32} rx={6} fill="#cfe0ff"/><circle cx={32} cy={36} r={5} fill="#04122b"/><circle cx={48} cy={36} r={5} fill="#04122b"/><rect x={38} y={8} width={4} height={14} fill="#cfe0ff"/><rect x={26} y={58} width={28} height={14} rx={4} fill="#8fa8e8"/></>}{k===3&&<polygon points="46,4 18,44 36,44 30,76 62,32 42,32" fill="#ffd84a"/>}</svg>;
      return <>{nm.map((n,k)=>{const y=175+k*138;const g=cl((f-ts[k]-6)/(T-ts[0]-20))*(k===0?2.2:1);const w=1040*Math.min(1,g*sp[k]*(k===0?1:1.6));return <div key={k} style={{opacity:fin(f,ts[k])}}><div style={{position:'absolute',left:130,top:y}}>{ic(k)}</div><div style={{position:'absolute',left:230,top:y+12,fontFamily:SANS,fontWeight:800,fontSize:40,color:k===0?'#9fe4ff':'#fff',whiteSpace:'nowrap'}}>{n}</div>
          <div style={{position:'absolute',left:640,top:y+8,width:1140,height:64,borderRadius:10,background:'rgba(255,255,255,.1)'}}><div style={{width:w,height:'100%',borderRadius:10,background:k===0?'#9fe4ff':'#8fa8e8'}}/></div></div>;})}
        <Txt x={1210} y={150} size={30} color="#8fa8e8">進む速さ</Txt></>;}
    case 98:{const t1=A('たった1日で')-4,t2=A('現実の会社には')-8;const B=fin(f,t2,12);const cam=[0,6.4,10.8],look=[0,0.7,0];const P=(q:number[])=>proj(cam,look,40,q);const u=cl((f-t2-10)/40);const tri=1-Math.abs(((f-t2)/34)%2-1);const r=lerp(0.4,2.25,u<1?u:0.45+0.55*tri);const s1=MSITE[1];
      return <><AbsoluteFill style={{opacity:1-B}}>{B<1&&<MapStage f={f} copies={[cl((f-t1)/26),0,0]}/>}<NTag at={[960,180]} f={f-4}>物語の中</NTag><Txt x={1500} y={230} size={64} color="#ffd84a" o={fin(f,t1)}>たった1日</Txt>
          {f>t1+26&&<Coin x={mp([s1[0]+0.8,2.6,s1[2]])[0]} y={mp([s1[0]+0.8,2.6,s1[2]])[1]+Math.sin(f/6)*6} r={26} o={fin(f,A('お金まで')-2)}/>}</AbsoluteFill>
        {B>0&&<AbsoluteFill style={{opacity:B}}><Canvas3 cam={cam} look={look}><Floor c="#0a1228"/><Building p={[0,0,0]} w={2.6} h={1.6} d={1.8}/>{[2.7,3.6,4.5].map((rr,k)=><mesh key={k} rotation={[Math.PI/2,0,0]} position={[0,0.1,0]} scale={ease(f,t2+k*6,t2+k*6+12,0.6,1)}><torusGeometry args={[rr,0.07,10,96]}/><meshBasicMaterial color={['#9fe4ff','#6fb4ff','#8fa8e8'][k]}/></mesh>)}<AiNet f={f} p={[r*0.8,2.3,r*0.6]} s={0.3} n={110}/></Canvas3>
          <NTag at={[960,180]}>現実の会社</NTag><YTag at={P([3.4,0.9,2.6])} f={f-A('何重もの見張り')+2}>何重もの見張り</YTag></AbsoluteFill>}</>;}
    case 99:{const t1=A('見張りを作る速さ')-4,t2=A('見張られる側が')-4,t3=A('上回りはじめて')-4;const d1=ease(f,t1,t1+30),d2=ease(f,t2,t2+40);const L2=Array.from({length:11},(_,k)=>[100+k*96,440-14*Math.pow(1.38,k)]);
      return <Panel left={330} top={140} w={1260} h={560}><svg width={1260} height={560} style={{position:'absolute',left:0,top:0}}><line x1={100} y1={470} x2={1180} y2={470} stroke="#8fa8e8" strokeWidth={4}/><line x1={100} y1={60} x2={100} y2={470} stroke="#8fa8e8" strokeWidth={4}/>
          <line x1={100} y1={430} x2={1060} y2={250} stroke="#6fb4ff" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-d1}/>
          <polyline points={L2.map(q=>q.join(',')).join(' ')} fill="none" stroke="#ff6b6b" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-d2}/>
          <circle cx={785} cy={302} r={26*fin(f,t3)} fill="none" stroke="#ffd84a" strokeWidth={8}/><text x={1150} y={520} textAnchor="end" fontFamily={SANS} fontWeight={800} fontSize={30} fill="#8fa8e8">時間 →</text></svg>
        <div style={{position:'absolute',left:140,top:70,fontFamily:SANS,fontWeight:800,fontSize:38,color:'#6fb4ff',opacity:fin(f,t1),whiteSpace:'nowrap'}}>━ 見張りを作る速さ</div>
        <div style={{position:'absolute',left:140,top:128,fontFamily:SANS,fontWeight:800,fontSize:38,color:'#ff6b6b',opacity:fin(f,t2),whiteSpace:'nowrap'}}>━ 見張られる側が賢くなる速さ</div>
        <Txt x={520} y={250} size={44} color="#ffd84a" o={fin(f,t3)}>上回りはじめた</Txt></Panel>;}
    case 100:{const t1=A('AIがひとりで')-4,t2=A('およそ7か月ごとに')-4,t3=A('2023年以降')-4;const X=(k:number)=>k<4?890+k*150:890+450+(k-3)*96;
      return <><Paper f={f-t1} left={90} top={160} w={680} head="調査 ・ METR" title={<span style={{fontSize:44}}>AIがひとりで<br/>やり遂げられる仕事の長さ</span>}><div style={{opacity:fin(f,t2)}}>およそ7か月ごとに2倍</div><div style={{opacity:fin(f,t3),background:'#ffd84a',padding:'2px 10px',borderRadius:6,marginTop:8}}>2023年以降：4か月あまりで2倍</div></Paper>
        <div style={{position:'absolute',left:860,top:640,width:900,height:4,background:'#8fa8e8'}}/>
        {Array.from({length:7},(_,k)=>{const st=k<4?t2+k*7:t3+(k-3)*8;const h=7*Math.pow(2,k)*ease(f,st,st+12);return <div key={k} style={{position:'absolute',left:X(k),top:640-h,width:70,height:h,background:k<4?'#6fb4ff':'#ffd84a',borderRadius:'6px 6px 0 0'}}/>;})}
        {[0,1,2].map(k=><Txt key={k} x={X(k)+110} y={600-7*Math.pow(2,k+1)-14} size={30} color="#cfe0ff" o={fin(f,t2+(k+1)*7)}>×2</Txt>)}
        <Txt x={1115} y={682} size={34} color="#6fb4ff" o={fin(f,t2+8)}>7か月ごとに2倍</Txt><Txt x={1560} y={682} size={34} color="#ffd84a" o={fin(f,t3+8)}>4か月あまりで2倍</Txt>
        <Txt x={1330} y={290} size={40} color="#ffd84a" o={fin(f,t3)}>2023年以降</Txt></>;}
    case 101:{const t1=A('最後の発明になる')-4,t2=A('ただし')-4;const hp=[2.4,1.0,0],ap=[4.4,2.8,0];const h=pj([hp[0]+0.3,2.2,0]),a=pj([ap[0]-0.6,ap[1]-0.3,0]);
      return <><Paper f={f-2} left={100} top={150} w={900} head="論文 ・ 1965年" title="I. J. グッド（数学者）"><div style={{fontSize:40,lineHeight:1.6}}><div style={{opacity:fin(f,t1)}}>最後の発明になる。</div><div style={{opacity:fin(f,t2)}}><span style={{background:'#ffd84a',padding:'2px 12px',borderRadius:6,fontSize:52,fontWeight:900}}>ただし、</span></div><div style={{opacity:fin(f,A('その機械が')-2)}}>その機械が、言うことを聞いてくれる<br/>くらい、おとなしければ。</div></div></Paper>
        <S3><Box p={[hp[0],0.95,0]} s={[1.1,0.1,1.0]} c="#26304f"/><Person p={hp} s={1.0} shirt="#f1ead9"/><AiNet f={f} p={ap} s={0.8} n={130}/></S3>
        <NTag at={pj([hp[0],2.75,0])} f={f-6}>人類</NTag><AITag at={pj([ap[0],ap[1]+0.95,0])} f={f-6}>機械</AITag>
        <Arr a={h} b={a} dash head={0} p={ease(f,t2,t2+14)} w={7}/><Txt x={(h[0]+a[0])/2-10} y={(h[1]+a[1])/2-50} size={80} color="#ffd84a" font={SERIF} o={fin(f,t2+10)}>？</Txt></>;}
    case 102:{const t1=A('その条件を')-6;const mv=ease(f,8,T*0.4);const x=lerp(320,1600,mv);
      return <><Arr a={[320,360]} b={[1640,360]} color="#cfe0ff" w={8}/><div style={{position:'absolute',left:316,top:330,width:8,height:60,background:'#cfe0ff'}}/><Txt x={320} y={430} size={44}>1965年</Txt><Txt x={1600} y={430} size={44}>いま</Txt><Txt x={960} y={290} size={60} color="#ffd84a" o={fin(f,4)}>60年</Txt>
        <YTag at={[x,330]} size={38}>条件つき</YTag>
        <div style={{position:'absolute',left:480,top:530,width:960,height:130,borderRadius:16,background:'rgba(8,15,38,.88)',border:'2px solid rgba(143,180,255,.5)',boxSizing:'border-box',opacity:fin(f,t1)}}><Check x={80} y={65} s={64} on={false}/><div style={{position:'absolute',left:140,top:14,fontFamily:SANS,fontWeight:800,fontSize:42,color:'#fff',whiteSpace:'nowrap'}}>条件を確実に満たす方法</div><div style={{position:'absolute',left:140,top:70,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#ffd84a',opacity:fin(f,A('まだ見つかって')-2),whiteSpace:'nowrap'}}>まだ見つかっていない</div></div></>;}
    // ---------- ED ----------
    case 103: case 104:{const gp=[-2.7,2.45,0];const c=pj(gp);const h=i===103?lerp(0,24,cl((f-6)/(T-12))):24;const st=i===104?ease(f,6,20):0;
      return <><S3><group position={gp}><Globe f={f} scale={0.72} y={0}/></group></S3><Clock2D cx={c[0]} cy={c[1]} r={215} hour={h} lit={h>=23.98?24:Math.floor(h)}/>
        <Txt x={1420} y={300} size={54} color="#cfe0ff">未来が決まるのは</Txt><Txt x={1420} y={440} size={150} color={st>0.5?'#8894b3':'#ffd84a'}>24時間</Txt>
        <div style={{position:'absolute',left:1420-300,top:440-10,width:600*st,height:20,background:'#ff3b3b',borderRadius:10,boxShadow:'0 0 18px rgba(255,59,59,.7)'}}/>
        {i===104&&f>=18&&<Stamp f={f-18} left={1330} top={560} size={66}>訂正</Stamp>}</>;}
    case 105:{const t1=A('24時間の中では')-4,t2=A('その前の日')-4,t3=A('何を用意したか')-4;const nm=['検査','仕組み','ルール'];
      return <><Timeline y={570} gray={fin(f,t1+8)} zone={ease(f,t2,t2+14)}/><XX c={[1170,570]} R={64} p={ease(f,t1+8,t1+18)} th={18}/>
        {nm.map((n,k)=>{const x=205+k*145;return <div key={k} style={{opacity:fin(f,t3+k*6)}}><div style={{position:'absolute',left:x-64,top:300,width:128,height:128,borderRadius:16,background:'rgba(8,15,38,.9)',border:'3px solid #ffd84a',boxSizing:'border-box'}}/>{k===0&&<Mag x={x-6} y={358} r={30}/>}{k===1&&<svg width={128} height={128} style={{position:'absolute',left:x-64,top:300}}><rect x={38} y={58} width={52} height={42} rx={6} fill="#ff5b5b"/><path d="M 50 58 V 44 A 14 14 0 0 1 78 44 V 58" fill="none" stroke="#ff5b5b" strokeWidth={8}/></svg>}{k===2&&<><PIcon x={x-22} y={364} h={70} helmet color="#6f9fe0"/><PIcon x={x+24} y={364} h={70} color="#eef1f6"/></>}<Txt x={x} y={262} size={32} color="#ffd84a">{n}</Txt><Arr a={[x,432]} b={[x,528]} w={5} head={14}/></div>;})}
        <Txt x={1170} y={330} size={60} color="#ffd84a" o={fin(f,t3)}>何を用意したか</Txt></>;}
    case 106:{const ap=[0,2.6,0];const c=pj(ap);
      return <><S3><AiNet f={0} p={ap} s={1.1} n={130} dead={0.85} power={0.05}/></S3><div style={{position:'absolute',left:c[0]-215,top:c[1]-215,width:430,height:430,borderRadius:'50%',border:'5px dashed rgba(207,224,255,.55)',boxSizing:'border-box'}}/><NTag at={[c[0],c[1]-235]} f={f-4}>超知能</NTag><Txt x={c[0]} y={668} size={64} color="#cfe0ff" o={fin(f,A('まだ生まれて')-2)}>まだ、生まれていない</Txt></>;}
    case 107:{const t1=A('ただ、前の日が')-4;const h=f<t1?-2.2:-2.2+Math.sin((f-t1)/11)*1.25;
      return <><Timeline y={500} ptr={h} zone={1} ptrLabel="今日"/>
        <AbsoluteFill style={{opacity:fin(f,t1)}}><div style={{position:'absolute',left:TLX(h),top:634,width:TLX(0)-TLX(h),height:8,background:'#ffd84a',borderRadius:4}}/><div style={{position:'absolute',left:TLX(h)-4,top:618,width:8,height:40,background:'#ffd84a'}}/><div style={{position:'absolute',left:TLX(0)-4,top:618,width:8,height:40,background:'#ffd84a'}}/><Txt x={TLX(0)+250} y={640} size={60} color="#ffd84a">あと何日？</Txt></AbsoluteFill></>;}
    default: return null;
  }
};
