// ep01L v6 試作：淡い2Dの絵を土台にした作り（2026-12-15 KOH「本家とコマを細かく比べて差を埋めて」から）。
// 決まり：1文に1枚その文の絵／約3秒ごとに絵が替わるか物が足される／淡い色・もや・光の粒・ぼけ／文字は細い字幕と小さな札だけ。
// 絵は SVG（1920×1080）。人は丸い頭＋丸い胴の柔らかい形。カメラは1カット1方向にゆっくり寄るだけ。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,interpolate,Easing,Composition} from 'remotion';
import T from './timeline.json';
import {ZSERIF,ZSANS} from '../zfonts';
import {LINES} from './lines';

const FPS=30;const TL:any=T;
const ez=(t:number,a:number,b:number)=>interpolate(t,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};

// ---------- 共通の部品 ----------
const Defs:React.FC=()=><defs>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="blur24" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>
  <filter id="blur60" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="60"/></filter>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#4a3c30" floodOpacity="0.18"/></filter>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fffbe8" stopOpacity="1"/><stop offset="35%" stopColor="#ffe7a8" stopOpacity="0.75"/><stop offset="100%" stopColor="#ffd27a" stopOpacity="0"/></radialGradient>
  <radialGradient id="aiGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#ffffff"/><stop offset="30%" stopColor="#bfe9ff" stopOpacity="0.9"/><stop offset="100%" stopColor="#7cc8ff" stopOpacity="0"/></radialGradient>
</defs>;
// 光の粒（ゆっくり上へ）
const Dust:React.FC<{t:number,n?:number,c?:string}>=({t,n=26,c='#fff6dc'})=><g>{Array.from({length:n},(_,i)=>{const x=(rnd(i)*1920+t*8*(rnd(i+5)-0.5))%1920;const y=1080-((rnd(i+9)*1080+t*(14+rnd(i+3)*20))%1180);const r=2+rnd(i+1)*5;
  return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={0.25+0.45*Math.abs(Math.sin(t*0.8+i))} filter={r>4?'url(#soft)':undefined}/>;})}</g>;
// 柔らかい人：丸い頭＋丸い胴（顔は描かない／後ろ姿）
const Person:React.FC<{x:number,y:number,s?:number,c?:string,hair?:string,bob?:number,back?:boolean}>=({x,y,s=1,c='#8fb6d9',hair='#5b4a40',bob=0})=><g transform={`translate(${x},${y+bob}) scale(${s})`}>
  <ellipse cx={0} cy={4} rx={34} ry={8} fill="#3d3328" opacity={0.12}/>
  <path d="M-30,0 C-32,-60 -22,-96 0,-96 C22,-96 32,-60 30,0 Z" fill={c}/>
  <circle cx={0} cy={-122} r={28} fill="#f3d6bd"/>
  <path d="M-29,-124 C-30,-152 -12,-160 0,-160 C14,-160 31,-152 29,-122 C20,-134 -18,-136 -29,-124 Z" fill={hair}/>
</g>;
// 小さな上品な札（数字・名前だけに使う）
const Card:React.FC<{x:number,y:number,w:number,o:number,children:any}>=({x,y,w,o,children})=><div style={{position:'absolute',left:x,top:y,minWidth:w,whiteSpace:'nowrap',opacity:o,transform:`translateY(${(1-o)*14}px)`,background:'rgba(255,253,248,.86)',backdropFilter:'blur(14px)',borderRadius:18,boxShadow:'0 18px 40px rgba(60,45,30,.16)',padding:'22px 28px',fontFamily:ZSERIF,color:'#3b3128'}}>{children}</div>;
// 字幕：細い明朝体＋柔らかい影（本家と同じ置き方：下の中央、1〜2行）
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>30&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur+'。');});return out;};
const subAt=(s:number,lines:any[])=>{for(const l of lines){if(s>=l.start-0.05&&s<l.start+l.dur+0.15){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
const Sub:React.FC<{text:string}>=({text})=>text?<div style={{position:'absolute',left:0,right:0,bottom:70,textAlign:'center',fontFamily:ZSERIF,fontWeight:600,fontSize:46,color:'#fff',letterSpacing:2,textShadow:'0 0 14px rgba(40,30,20,.55),0 2px 4px rgba(40,30,20,.6)'}}>{text}</div>:null;

// 1カット：中身を描き、1方向にゆっくり寄る。前後12コマで重ねて切り替える
const Shot:React.FC<{from:number,to:number,f:number,zoom?:number,ox?:number,oy?:number,children:(t:number,p:number)=>any}>=({from,to,f,zoom=0.06,ox=0,oy=0,children})=>{
  const a=from*FPS,b=to*FPS;if(f<a-12||f>b+12)return null;const t=(f-a)/FPS;const p=cl((f-a)/(b-a));const o=Math.min(cl((f-a+12)/12),cl((b+12-f)/12));const z=1+zoom*ez(f,a-12,b+12);
  return <AbsoluteFill style={{opacity:o}}><AbsoluteFill style={{transform:`scale(${z}) translate(${ox*p}px,${oy*p}px)`,transformOrigin:'50% 50%'}}>{children(t,p)}</AbsoluteFill></AbsoluteFill>;};
const Svg:React.FC<{children:any,bg?:string}>=({children,bg})=><svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position:'absolute',inset:0,background:bg}}><Defs/>{children}</svg>;
// もや（下から明るく）と周辺の暗さ
const Haze:React.FC<{c?:string,o?:number}>=({c='#fff8ea',o=0.55})=><><AbsoluteFill style={{background:`linear-gradient(0deg, ${c} 0%, rgba(255,255,255,0) 45%)`,opacity:o}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,30,20,.22) 100%)'}}/></>;

// ---------- 町のシルエット（淡い） ----------
const Town:React.FC<{y:number,c:string,seed?:number,lit?:number,h?:number}>=({y,c,seed=0,lit=0,h=1})=><g>{Array.from({length:22},(_,i)=>{const w=60+rnd(i+seed)*90;const x=i*92-40+rnd(i*3+seed)*30;const hh=(80+rnd(i*7+seed)*230)*h;
  return <g key={i}><rect x={x} y={y-hh} width={w} height={hh+40} rx={8} fill={c}/>
    {lit>0&&Array.from({length:Math.floor(hh/38)},(_,r)=>Array.from({length:Math.floor(w/30)},(_,q)=>{const on=rnd(i*31+r*7+q+seed)<lit;return on?<rect key={r+'_'+q} x={x+10+q*28} y={y-hh+16+r*36} width={12} height={16} rx={2} fill="#ffe3a0" opacity={0.85}/>:null;}))}</g>;})}</g>;

// =================== 冒頭（1〜4行目）の絵 ===================
const Open:React.FC<{f:number}>=({f})=>{const L=TL.lines;const s=f/FPS;
  return <AbsoluteFill style={{background:'#f3ece2'}}>
    {/* 1-1 */}
    <Shot f={f} from={0} to={3.1} zoom={0.08}>{(t,p)=><Svg bg="linear-gradient(180deg,#3d4a6e 0%,#8c88a8 55%,#e9c7b5 100%)">
      <circle cx={960} cy={420} r={40+260*ez(t,0.3,3)} fill="url(#glow)" opacity={0.95}/><circle cx={960} cy={420} r={10+16*ez(t,0.2,1.5)} fill="#fffef5"/>
      <g filter="url(#blur8)" opacity={0.6}><Town y={980} c="#6f6a86" seed={3}/></g><Town y={1040} c="#5a5672" seed={9}/>
      <Dust t={t} n={30}/></Svg>}</Shot>
    {/* 1-2 */}
    <Shot f={f} from={3.1} to={5.6} zoom={0.05}>{(t,p)=><Svg bg="linear-gradient(180deg,#4d5a80 0%,#a79fbd 60%,#f0d2bd 100%)">
      <circle cx={960} cy={470} r={300} fill="url(#glow)" opacity={0.8}/>
      {Array.from({length:24},(_,i)=>{const a=-Math.PI/2+i/24*Math.PI*2;const on=ez(t,i*0.07,i*0.07+0.3);return <g key={i} opacity={on}><line x1={960+Math.cos(a)*250} y1={470+Math.sin(a)*250} x2={960+Math.cos(a)*(i%6===0?300:280)} y2={470+Math.sin(a)*(i%6===0?300:280)} stroke="#fff8ea" strokeWidth={i%6===0?7:4} strokeLinecap="round"/></g>;})}
      <circle cx={960} cy={470} r={22} fill="#fffef5"/>
      <Town y={1050} c="#6a6684" seed={9}/><Dust t={t+3}/></Svg>}</Shot>
    {/* 1-3 */}
    <Shot f={f} from={5.6} to={8.6} zoom={0.06} oy={-10}>{(t,p)=><Svg bg="linear-gradient(180deg,#8fa2c8 0%,#e4cdd0 55%,#f7e6d4 100%)">
      <circle cx={1180} cy={260} r={210} fill="url(#glow)"/><circle cx={1180} cy={260} r={20} fill="#fffef5"/>
      <g filter="url(#blur8)" opacity={0.55}><Town y={760} c="#b4abc2" seed={5} h={0.8}/></g>
      <rect x={0} y={760} width={1920} height={320} fill="#efe2d3"/>
      {Array.from({length:16},(_,i)=><Person key={i} x={120+i*112+rnd(i)*40} y={840+rnd(i+2)*40} s={0.55+rnd(i+7)*0.1} c={['#a9c3dd','#e7b7a6','#c4d6b4','#d9c6e6','#f0d6a0'][i%5]} hair={['#5b4a40','#3c3430','#7a5c44'][i%3]} bob={Math.sin(t*2+i)*1.5}/>)}
      <g transform="translate(230,1130) scale(1.6)"><ellipse cx={0} cy={4} rx={34} ry={8} fill="#3d3328" opacity={0.12}/><path d="M-34,0 C-36,-60 -24,-96 0,-96 C24,-96 36,-60 34,0 Z" fill="#7fa6cc"/><circle cx={0} cy={-124} r={30} fill="#3c3430"/></g>
      <Dust t={t+6}/></Svg>}</Shot>
    {/* 2-1 */}
    <Shot f={f} from={9.0} to={11.2} zoom={0.04}>{(t,p)=><Svg bg="linear-gradient(180deg,#b8cbe3 0%,#e9e2e6 70%,#f6ece0 100%)">
      <path d="M 200 900 Q 960 80 1720 900" fill="none" stroke="#c7a9a6" strokeWidth={6} strokeDasharray="4 22" strokeLinecap="round" opacity={0.8*(1-ez(t,1.0,1.9))} strokeDashoffset={-t*40}/>
      {[0,1,2].map(i=><path key={i} d={`M ${700+i*90+t*30} ${300+i*40} q 14 -12 28 0 q 14 -12 28 0`} fill="none" stroke="#6d7690" strokeWidth={4} strokeLinecap="round" opacity={0.6}/>)}
      <g filter="url(#blur24)"><ellipse cx={600} cy={330} rx={220} ry={60} fill="#ffffff" opacity={0.8}/><ellipse cx={1350} cy={260} rx={260} ry={70} fill="#ffffff" opacity={0.7}/></g>
      <Town y={1080} c="#c9c2cf" seed={12} h={0.7}/><Dust t={t}/></Svg>}</Shot>
    {/* 2-2 */}
    <Shot f={f} from={11.2} to={13.2} zoom={0.05}>{(t,p)=><Svg bg="linear-gradient(180deg,#2f3a5c 0%,#59607f 70%,#8a7f92 100%)">
      <g filter="url(#blur8)" opacity={0.7}><Town y={820} c="#4a5272" seed={21} lit={0.75} h={0.9}/></g>
      <Town y={1090} c="#3b4262" seed={4} lit={0.8} h={1.3}/>
      <circle cx={1600} cy={180} r={46} fill="#fff6dc" opacity={0.9}/><circle cx={1600} cy={180} r={120} fill="url(#glow)" opacity={0.35}/>
      <Dust t={t} c="#ffe9b8" n={20}/></Svg>}</Shot>
    {/* 2-3 */}
    <Shot f={f} from={13.2} to={15.1} zoom={0.06}>{(t,p)=><Svg bg="linear-gradient(180deg,#f4e9dc 0%,#efe0cf 100%)">
      <rect x={0} y={780} width={1920} height={300} fill="#e3d0bb"/>
      <rect x={640} y={300} width={640} height={380} rx={22} fill="#3b3a40" filter="url(#shadow)"/>
      <rect x={662} y={322} width={596} height={336} rx={10} fill="#bcd9ef"/>
      <circle cx={860} cy={470} r={54} fill="#ffd37a"/>{[0,1,2,3,4,5,6,7].map(i=>{const a=i/8*Math.PI*2+t*0.5;return <line key={i} x1={860+Math.cos(a)*72} y1={470+Math.sin(a)*72} x2={860+Math.cos(a)*92} y2={470+Math.sin(a)*92} stroke="#ffd37a" strokeWidth={8} strokeLinecap="round"/>;})}
      <ellipse cx={1080} cy={520} rx={110} ry={46} fill="#ffffff"/><ellipse cx={1030} cy={500} rx={60} ry={40} fill="#ffffff"/>
      <rect x={900} y={690} width={120} height={60} fill="#3b3a40"/><rect x={800} y={740} width={320} height={40} rx={10} fill="#a07a58"/>
      <rect x={180} y={560} width={300} height={220} rx={40} fill="#c9a98a"/><rect x={200} y={500} width={260} height={120} rx={36} fill="#d8bb9c"/>
      <g transform="translate(1500,600)"><rect x={-40} y={0} width={80} height={180} rx={10} fill="#b88f68"/><circle cx={0} cy={-40} r={70} fill="#8fbf8a" filter="url(#soft)"/></g>
      <Dust t={t} n={14}/></Svg>}</Shot>
    {/* 2-4 */}
    <Shot f={f} from={15.1} to={17.1} zoom={0.04} ox={-30}>{(t,p)=><Svg bg="linear-gradient(180deg,#cfe2f1 0%,#f3e9dc 70%)">
      <g filter="url(#blur8)" opacity={0.6}><Town y={700} c="#d6cbbf" seed={33} h={0.8}/></g>
      <rect x={0} y={700} width={1920} height={380} fill="#eadccb"/><rect x={0} y={860} width={1920} height={14} fill="#d8c6b2"/>
      <g transform="translate(1180,700)"><rect x={0} y={-300} width={420} height={300} rx={10} fill="#f6efe4" filter="url(#shadow)"/><path d="M -20 -300 h 460 l -30 60 h -400 z" fill="#e59a8a"/><rect x={40} y={-200} width={140} height={200} rx={6} fill="#c9a27a"/><rect x={230} y={-210} width={150} height={110} rx={6} fill="#bcd9ef"/></g>
      {[0,1,2,3].map(i=>{const x=(200+i*380+t*(60+i*12))%2100-100;return <Person key={i} x={x} y={930+(i%2)*40} s={0.8} c={['#a9c3dd','#e7b7a6','#c4d6b4','#f0d6a0'][i]} bob={Math.abs(Math.sin(t*6+i))*-6}/>;})}
      <Dust t={t} n={16}/></Svg>}</Shot>
    {/* 3-1 */}
    <Shot f={f} from={17.0} to={21.6} zoom={0.05}>{(t,p)=>{const hr=Math.min(6,Math.floor(t*1.5));return <Svg bg="linear-gradient(180deg,#e9ddd0 0%,#f6efe6 100%)">
      <circle cx={960} cy={500} r={360} fill="#fffaf2" filter="url(#shadow)"/><circle cx={960} cy={500} r={360} fill="none" stroke="#d9c7b3" strokeWidth={6}/>
      {Array.from({length:24},(_,i)=>{const a=-Math.PI/2+i/24*Math.PI*2;const past=i<=hr;return <circle key={i} cx={960+Math.cos(a)*310} cy={500+Math.sin(a)*310} r={i%6===0?14:9} fill={past?'#e0a35a':'#d9cdbf'}/>;})}
      <path d={`M 960 500 L ${960} ${500-300} A 300 300 0 0 1 ${960+Math.sin(hr/24*Math.PI*2)*300} ${500-Math.cos(hr/24*Math.PI*2)*300} Z`} fill="#f4c98a" opacity={0.35}/>
      <g transform={`rotate(${(hr+ez(t%0.667,0,0.25))/24*360} 960 500)`}><rect x={954} y={240} width={12} height={270} rx={6} fill="#4a3c30"/></g><circle cx={960} cy={500} r={18} fill="#4a3c30"/>
      <Dust t={t} n={14}/></Svg>;}}</Shot>
    {/* 3-2 */}
    <Shot f={f} from={21.6} to={27.6} zoom={0.04}>{(t,p)=><Svg bg="linear-gradient(180deg,#e9ddd0 0%,#f6efe6 100%)">
      <circle cx={960} cy={520} r={170} fill="#fffaf2" filter="url(#shadow)"/>
      {Array.from({length:24},(_,i)=>{const a=-Math.PI/2+i/24*Math.PI*2;return <circle key={i} cx={960+Math.cos(a)*140} cy={520+Math.sin(a)*140} r={5} fill="#d9cdbf"/>;})}
      {Array.from({length:12},(_,i)=>{const a=-Math.PI/2+i/12*Math.PI*2;const k=ez(t,0.2+i*0.32,0.7+i*0.32);const x=960+Math.cos(a)*(330+120*(1-k)),y=520+Math.sin(a)*(330+120*(1-k))*0.9;const st=ez(t,1.0+i*0.32,1.25+i*0.32);
        return <g key={i} opacity={k} transform={`translate(${x},${y}) rotate(${(rnd(i)-0.5)*10})`}><rect x={-62} y={-78} width={124} height={156} rx={8} fill="#fffdf8" filter="url(#shadow)"/>
          {[0,1,2,3].map(r=><rect key={r} x={-44} y={-52+r*22} width={88-(r%2)*24} height={8} rx={4} fill="#d8ccbd"/>)}
          <circle cx={30} cy={44} r={20*st} fill="none" stroke="#d2564a" strokeWidth={6} opacity={st}/></g>;})}
      <Dust t={t} n={14}/></Svg>}</Shot>
    {/* 4-1 */}
    <Shot f={f} from={28.3} to={31.4} zoom={0.07}>{(t,p)=><Svg bg="linear-gradient(180deg,#d9c3a8 0%,#c8ab8a 100%)">
      <rect x={560} y={220} width={800} height={620} rx={12} fill="#fffdf8" filter="url(#shadow)" transform="rotate(-3 960 530)"/>
      {Array.from({length:12},(_,r)=><rect key={r} x={640} y={300+r*42} width={620-(r%3)*120} height={12} rx={6} fill="#ddd2c4" transform="rotate(-3 960 530)"/>)}
      <rect x={640} y={510} width={460*ez(t,0.6,1.6)} height={22} rx={8} fill="#ffe27a" opacity={0.75} transform="rotate(-3 960 530)"/>
      <g transform={`translate(${1060-60*ez(t,0,2)},${600-30*ez(t,0,2)})`}><circle cx={0} cy={0} r={120} fill="#ffffff" opacity={0.25} stroke="#8a6a4e" strokeWidth={16}/><rect x={80} y={80} width={36} height={170} rx={16} fill="#6b5240" transform="rotate(-45 80 80)"/></g>
      <Dust t={t} n={12}/></Svg>}</Shot>
    {/* 4-2 */}
    <Shot f={f} from={31.4} to={33.6} zoom={0.05}>{(t,p)=><Svg bg="linear-gradient(180deg,#efe4d6 0%,#e7d8c4 100%)">
      <rect x={700} y={200} width={520} height={600} rx={20} fill="#fffdf8" filter="url(#shadow)"/><rect x={700} y={200} width={520} height={120} rx={20} fill="#d2564a"/>
      <text x={960} y={286} textAnchor="middle" fontFamily={ZSERIF} fontSize={64} fill="#fff" fontWeight={700}>11月</text>
      <text x={960} y={620} textAnchor="middle" fontFamily={ZSERIF} fontSize={260} fill="#3b3128" fontWeight={700}>10</text>
      <clipPath id="calc"><rect x={700} y={320} width={520} height={480}/></clipPath><g clipPath="url(#calc)"><g opacity={1-ez(t,0.1,0.8)} transform={`translate(0,${-480*ez(t,0.1,0.8)})`}><rect x={700} y={320} width={520} height={480} fill="#fffdf8"/><text x={960} y={620} textAnchor="middle" fontFamily={ZSERIF} fontSize={260} fill="#3b3128" fontWeight={700}>9</text></g></g>
      <Dust t={t} n={12}/></Svg>}</Shot>
    {/* 4-3 */}
    <Shot f={f} from={33.6} to={38.4} zoom={0.04}>{(t,p)=>{const k=ez(t,0.8,2.6);const x0=1400,x1=880;const x=x0+(x1-x0)*k;return <Svg bg="linear-gradient(180deg,#f3ece2 0%,#efe2d1 100%)">
      <line x1={260} y1={620} x2={1660} y2={620} stroke="#cbb9a5" strokeWidth={8} strokeLinecap="round"/>
      {[2026,2027,2028,2029].map((y,i)=><g key={y}><circle cx={360+i*400} cy={620} r={10} fill="#a8927c"/><text x={360+i*400} y={690} textAnchor="middle" fontFamily={ZSERIF} fontSize={40} fill="#6b5a4a">{y}</text></g>)}
      <circle cx={x0} cy={620} r={22} fill="none" stroke="#b9a896" strokeWidth={5} strokeDasharray="6 8" opacity={k}/>
      <path d={`M ${x0} 580 Q ${(x0+x)/2} 420 ${x} 580`} fill="none" stroke="#d2564a" strokeWidth={6} strokeDasharray="10 12" opacity={k}/>
      <circle cx={x} cy={620} r={30} fill="#d2564a"/><circle cx={x} cy={620} r={70} fill="url(#glow)" opacity={0.6}/>
      <Dust t={t} n={12}/></Svg>;}}</Shot>
    <Haze/>
    {/* 札：数字と出典だけ、小さく */}
    {s>34.5&&s<38.6&&<Card x={1180} y={120} w={560} o={ez(s,34.5,35.2)*(1-ez(s,38.0,38.6))}><div style={{fontSize:24,color:'#8a7766'}}>AI Futures Project ・ 2026年11月10日</div><div style={{fontSize:30,marginTop:8}}>AIの研究者を超えるAIが現れる時期</div><div style={{fontSize:76,fontWeight:700,color:'#c4473c',marginTop:4}}>19か月 早まった</div><div style={{fontSize:28,marginTop:4,color:'#6b5a4a'}}>2028年12月 → 2027年5月</div></Card>}
    {s>3.4&&s<5.6&&<Card x={150} y={120} w={360} o={ez(s,3.4,3.9)*(1-ez(s,5.2,5.6))}><div style={{fontSize:28,color:'#8a7766'}}>超知能が生まれてから</div><div style={{fontSize:56,fontWeight:700}}>最初の24時間</div></Card>}
    {s>22&&s<27.6&&<Card x={150} y={120} w={330} o={ez(s,22,22.5)*(1-ez(s,27.1,27.6))}><div style={{fontSize:56,fontWeight:700}}>12の記録</div><div style={{fontSize:26,color:'#8a7766'}}>実際にあったこと</div></Card>}
    <AbsoluteFill style={{background:'linear-gradient(0deg, rgba(45,35,28,.55) 0%, rgba(45,35,28,.0) 24%)'}}/>
    <Sub text={subAt(s,L.slice(0,4).map((l:any,i:number)=>({...l,text:LINES[i].text})))}/>
  </AbsoluteFill>;};

const PROTO_SEC=38.6;
const SoftAudio:React.FC=()=>{const L=TL.lines;return <>
  {L.slice(0,4).map((l:any,i:number)=><Sequence key={i} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+8}><Audio src={staticFile(`z01L/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
  <Audio src={staticFile('bgm/suno01.wav')} volume={(fr:number)=>{const t=fr/FPS;return 0.06*Math.min(1,t/1.5)*Math.min(1,(PROTO_SEC-t)/2);}}/>
</>;};
export const Ep01LSoft:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><SoftAudio/><Open f={f}/></AbsoluteFill>;};
export const RootSoft01L=()=><Composition id="Ep01LSoft" component={Ep01LSoft} durationInFrames={Math.round(PROTO_SEC*FPS)} fps={FPS} width={1920} height={1080}/>;
