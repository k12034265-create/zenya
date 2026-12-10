// 作り方の比べ：ハヤト回「異変2 禁止される」の行17〜21（約51秒）を、2D中心の組み立てで作った版。
// 声・BGM・台本は全編（Cine16F）と同じ。3Dは要所の差し込みだけ（全編の書き出しから切った映像を使う）。
// 2Dの札は既存の DKit4o（YearBadge・ChapterTag・BigNum）と Cine16F の字幕（Sub）を使う。
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Sequence,Audio,OffthreadVideo,staticFile,Composition,interpolate,Easing} from 'remotion';
import {YearBadge,ChapterTag} from './DKit4o';
import {subOf,Sub} from './Cine16F';
import {C16F_LINES as LN} from './c16fscript';
import {TextRoot} from './TextFit';
import {HtmlLint} from './SceneLint';
import {getInputProps} from 'remotion';

const FPS=30;
export const CMP_T0=134.55;              // 全編の中での始まり（秒）
export const CMP_SEC=51.3;
const LINES=[17,18,19,20,21];
const LINT=!!(getInputProps() as any).lint;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP",sans-serif';
const INK='#22283a',PAPER='#fffdf6',BG='#efe9dd',RED='#d9604f',GREEN='#2e7d4f',BLUE='#3f74c9';
const cl=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(t:number,a:number,b:number)=>Easing.out(Easing.cubic)(cl((t-a)/(b-a)));
const R=(n:number)=>LN[n-1].start-CMP_T0; // 行の始まり（この動画の中の秒）

// 場面の区切り（秒）
const SC={walk:[0,3.6],phone:[3.6,8.0],map:[8.0,14.9],split:[14.9,23.9],quiz:[23.9,38.5],ans:[38.5,CMP_SEC]} as const;
const inSc=(t:number,k:keyof typeof SC)=>t>=SC[k][0]&&t<SC[k][1];

// 場面の入り：右から押し出し（0.4秒）。中はゆっくり寄る（止まった画面を作らない）
const Stage:React.FC<{t:number,k:keyof typeof SC,children:any,zoom?:number}>=({t,k,children,zoom=0.035})=>{
  if(!inSc(t,k))return null;const [a,b]=SC[k];const L=t-a;
  const x=(1-ease(L,0,0.4))*140;const z=1+zoom*cl(L/(b-a));
  return <AbsoluteFill style={{transform:`translateX(${x}px) scale(${z})`,opacity:ease(L,0,0.25)}}>{children}</AbsoluteFill>;};

const Card:React.FC<{style:React.CSSProperties,children?:any}>=({style,children})=>
  <div style={{position:'absolute',background:PAPER,borderRadius:18,boxShadow:'0 12px 30px rgba(60,40,20,.20)',fontFamily:SANS,color:INK,...style}}>{children}</div>;
const Label:React.FC<{c?:string,style?:React.CSSProperties,children:any}>=({c=INK,style,children})=>
  <div style={{position:'absolute',padding:'6px 18px',borderRadius:8,background:c,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:30,whiteSpace:'nowrap',...style}}>{children}</div>;

// 国旗（横3色）
const Flag:React.FC<{c:string[],w?:number}>=({c,w=120})=><div style={{width:w,height:w*0.6,display:'flex',flexDirection:'column',border:'2px solid rgba(0,0,0,.25)',borderRadius:4,overflow:'hidden',flex:'none'}}>{c.map((x,i)=><div key={i} style={{flex:1,background:x}}/>)}</div>;
const DE=['#111','#d4202a','#f2c230'],AT=['#d4202a','#fff','#d4202a'];

// ---------- 1. 3Dの差し込み：夜道を歩くハヤト ----------
const Walk:React.FC<{t:number}>=({t})=><Stage t={t} k="walk" zoom={0}>
  {/* 全編の3Dを拡大して切り出す（上の札・年表の帯・焼き込みの字幕を枠の外へ出す） */}
  <OffthreadVideo src={staticFile('cmp/A_3d.mp4')} muted style={{position:'absolute',left:-560,top:-310,width:3072,height:1728}}/>
</Stage>;

// ---------- 2. スマホの通知 ----------
const PhoneSc:React.FC<{t:number}>=({t})=>{const L=t-SC.phone[0];const n=ease(t,R(17)+5.0,R(17)+5.6);
  return <Stage t={t} k="phone">
    <Card style={{left:150,top:300,width:760,padding:'34px 40px'}}>
      <div style={{fontSize:30,fontWeight:800,color:'#6a7286'}}>2033年のスマホ</div>
      <div style={{fontSize:64,fontWeight:900,marginTop:6,lineHeight:1.25}}>命令ではなく<br/><span style={{color:RED}}>「おすすめしません」</span></div>
      <div style={{fontSize:30,fontWeight:700,color:'#5a6378',marginTop:18}}>止める言葉は1つもない</div>
    </Card>
    <div style={{position:'absolute',left:1110,top:150,width:440,height:820,borderRadius:56,background:'#1d2230',padding:18,boxShadow:'0 20px 40px rgba(0,0,0,.3)',transform:`rotate(${-3+L*0.4}deg)`}}>
      <div style={{position:'relative',width:'100%',height:'100%',borderRadius:40,overflow:'hidden',background:'#2a3247'}}>
        <svg width={404} height={784} style={{position:'absolute',left:0,top:0}}>
          {[120,260,400,540,680].map(y=><line key={y} x1={0} x2={404} y1={y} y2={y} stroke="#46506a" strokeWidth={10}/>)}
          {[90,210,330].map(x=><line key={x} x1={x} x2={x} y1={0} y2={784} stroke="#46506a" strokeWidth={10}/>)}
          <path d={`M210 784 L210 ${784-cl(L/3)*380}`} stroke="#5fb0ff" strokeWidth={14} strokeLinecap="round"/>
          <circle cx={210} cy={784-cl(L/3)*380} r={16} fill="#fff" stroke="#5fb0ff" strokeWidth={6}/>
          <path d="M210 400 L210 120" stroke="#5fb0ff" strokeWidth={14} strokeDasharray="4 22" strokeLinecap="round" opacity={1-n*0.8}/>
        </svg>
        <div style={{position:'absolute',left:16,right:16,top:20+(1-n)*-160,padding:'18px 20px',borderRadius:20,background:'rgba(255,253,246,.96)',fontFamily:SANS,opacity:n}}>
          <div style={{fontSize:20,fontWeight:800,color:'#6a7286'}}>アカツキ ・ いま</div>
          <div style={{fontSize:32,fontWeight:900,color:INK,marginTop:4,whiteSpace:'nowrap'}}>この先は、おすすめしません</div>
        </div>
      </div></div>
  </Stage>;};

// ---------- 3. 地図から薄く消える道 ----------
const MapSc:React.FC<{t:number}>=({t})=>{const L=t-SC.map[0];const fade=ease(L,1.0,5.5);
  const roads:[number,number,number,number,boolean][]=[];
  for(let i=0;i<7;i++){roads.push([140+i*190,60,140+i*190,640,i>=4]);}
  for(let j=0;j<4;j++){roads.push([60,90+j*180,1300,90+j*180,false]);}
  const gone=Math.round(fade*23);
  return <Stage t={t} k="map">
    <Card style={{left:120,top:150,width:1360,height:700,overflow:'hidden',padding:0}}>
      <svg width={1360} height={700}>
        <rect width={1360} height={700} fill="#e9efe4"/>
        {[[230,180,250,140],[610,360,220,140],[990,180,230,140]].map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h} rx={14} fill="#cfe0c3"/>)}
        {roads.map(([x1,y1,x2,y2,ahead],i)=>{const right=x1>=900||x2>=900&&x1>=900;const dim=(x1>=900&&x2>=900)||(ahead);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={dim?`rgba(160,168,180,${1-fade*0.85})`:'#ffffff'} strokeWidth={34} strokeLinecap="round"/>;})}
        <rect x={900} y={0} width={460} height={700} fill={`rgba(200,204,210,${fade*0.55})`}/>
        <path d={`M120 630 L520 630 L520 ${630-ease(L,0.2,1.2)*170} L${520+ease(L,1.2,2.4)*360} 460`} stroke={BLUE} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx={520+ease(L,1.2,2.4)*360} cy={630-ease(L,0.2,1.2)*170} r={18} fill="#fff" stroke={BLUE} strokeWidth={7}/>
      </svg>
      <Label c="#6b7383" style={{left:960,top:300,opacity:fade}}>地図から 薄く消えた道</Label>
    </Card>
    <Card style={{left:1520,top:180,width:330,padding:'24px 26px'}}>
      <div style={{fontSize:26,fontWeight:800,color:'#6a7286'}}>禁止された道</div>
      <div style={{fontSize:96,fontWeight:900,lineHeight:1.05}}>0<span style={{fontSize:36}}> 本</span></div>
      <div style={{height:3,background:'#e2dccf',margin:'14px 0'}}/>
      <div style={{fontSize:26,fontWeight:800,color:'#6a7286'}}>消えた道</div>
      <div style={{fontSize:96,fontWeight:900,lineHeight:1.05,color:RED}}>{gone}<span style={{fontSize:36}}> 本</span></div>
    </Card>
  </Stage>;};

// ---------- 4. 保険料と受付の列（右は3Dの差し込み） ----------
const SplitSc:React.FC<{t:number}>=({t})=>{const L=t-SC.split[0];const g=ease(L,0.6,4.2);const r=ease(t,R(19)+4.3,R(19)+4.8);
  const pts=[0,0.12,0.27,0.45,0.66,0.9];const W=640,H=330;
  const path=pts.map((v,i)=>`${i?'L':'M'}${40+i*(W-80)/5} ${H-40-v*(H-90)}`).join(' ');
  return <Stage t={t} k="split" zoom={0.02}>
    <Card style={{left:90,top:160,width:820,height:700,padding:'30px 40px'}}>
      <div style={{fontSize:30,fontWeight:800,color:'#6a7286'}}>手で運転する車</div>
      <div style={{fontSize:56,fontWeight:900,marginTop:4}}>保険料が 年々 上がる</div>
      <svg width={W+60} height={H+70} style={{marginTop:30}}>
        <line x1={40} y1={H-40} x2={W} y2={H-40} stroke="#b9b2a4" strokeWidth={3}/>
        <path d={path} stroke={RED} strokeWidth={10} fill="none" strokeDasharray={1400} strokeDashoffset={1400*(1-g)} strokeLinejoin="round" strokeLinecap="round"/>
        {['2033','34','35','36','37','38'].map((y,i)=><text key={y} x={40+i*(W-80)/5} y={H} textAnchor="middle" fontSize={26} fontWeight={700} fill="#6a7286" fontFamily={SANS}>{y}</text>)}
      </svg>
      <div style={{fontSize:24,fontWeight:700,color:'#8a90a0'}}>グラフ：ハヤトの世界の保険料（物語の中の設定・目安）</div>
    </Card>
    <Card style={{left:970,top:160,width:860,height:700,padding:'30px 30px',opacity:r,transform:`translateY(${(1-r)*30}px)`}}>
      <div style={{fontSize:30,fontWeight:800,color:'#6a7286'}}>手で書く申請書</div>
      <div style={{position:'relative',width:800,height:389,marginTop:14,borderRadius:12,overflow:'hidden',background:'#283044'}}>
        <Sequence from={Math.round((R(19)+4.3)*FPS)} layout="none"><OffthreadVideo src={staticFile('cmp/A_3d.mp4')} startFrom={Math.round(15.0*FPS)} muted style={{position:'absolute',left:-72,top:-138,width:1152,height:648}}/></Sequence>
      </div>
      <div style={{fontSize:64,fontWeight:900,marginTop:22,color:RED}}>受付の列が「別」</div>
    </Card>
  </Stage>;};

// ---------- 5. クイズ ----------
const OPTS=[['A','12人'],['B','52人'],['C','87人']];
const optT=[R(20)+11.3,R(20)+12.3,R(20)+13.3];
const QuizSc:React.FC<{t:number}>=({t})=>{const L=t-SC.quiz[0];
  return <Stage t={t} k="quiz" zoom={0.025}>
    <Label c={RED} style={{left:120,top:200,fontSize:40,transform:`scale(${0.9+ease(L,0,0.3)*0.1})`}}>クイズ</Label>
    <Card style={{left:120,top:275,width:1680,padding:'34px 44px',display:'flex',gap:36,alignItems:'center',opacity:ease(t,R(20)+1.6,R(20)+2.1)}}>
      <Flag c={DE} w={170}/>
      <div><div style={{fontSize:34,fontWeight:800,color:'#5a6378'}}>ドイツ ・ 臓器提供は「自分で登録する」仕組み</div>
        <div style={{fontSize:62,fontWeight:900,marginTop:6,opacity:ease(t,R(20)+6.9,R(20)+7.4)}}>100人のうち、何人が登録している？</div></div>
    </Card>
    {OPTS.map(([k,v],i)=>{const a=ease(t,optT[i],optT[i]+0.35);
      return <Card key={k} style={{left:180+i*540,top:560,width:480,height:220,display:'flex',alignItems:'center',justifyContent:'center',gap:26,opacity:a,transform:`translateY(${(1-a)*40}px)`}}>
        <div style={{width:96,height:96,borderRadius:48,background:[BLUE,'#e0a23a','#6aa65a'][i],color:'#fff',fontSize:60,fontWeight:900,display:'flex',alignItems:'center',justifyContent:'center'}}>{k}</div>
        <div style={{fontSize:92,fontWeight:900}}>{v}</div></Card>;})}
    <div style={{position:'absolute',left:180,top:830,width:1560,height:16,borderRadius:8,background:'#ddd5c6'}}>
      <div style={{width:`${cl(L/14.4)*100}%`,height:'100%',borderRadius:8,background:RED}}/></div>
  </Stage>;};

// ---------- 6. 答えと実際の調査 ----------
const AnsSc:React.FC<{t:number}>=({t})=>{const L=t-SC.ans[0];const a=ease(L,0,0.3);const sw=ease(L,1.7,2.3);
  const b1=ease(t,R(21)+1.9,R(21)+2.8),b2=ease(t,R(21)+3.0,R(21)+5.2);const fin=ease(t,R(21)+7.0,R(21)+7.6);
  return <Stage t={t} k="ans" zoom={0.02}>
    {/* 答えA（最初の1.7秒） */}
    <div style={{opacity:1-sw}}>
      <Card style={{left:560,top:260,width:800,height:340,display:'flex',alignItems:'center',justifyContent:'center',gap:40,transform:`scale(${0.9+a*0.1})`,border:`8px solid ${RED}`}}>
        <div style={{width:150,height:150,borderRadius:75,background:BLUE,color:'#fff',fontSize:96,fontWeight:900,display:'flex',alignItems:'center',justifyContent:'center'}}>A</div>
        <div style={{fontSize:150,fontWeight:900}}>12人</div></Card>
      <Label c={RED} style={{left:560,top:190,fontSize:40}}>正解</Label>
    </div>
    {/* 2か国の棒グラフ＋出典 */}
    <div style={{opacity:sw}}>
      <Label c={GREEN} style={{left:120,top:196}}>実際の調査（事実）</Label>
      <Card style={{left:120,top:256,width:1680,padding:'36px 48px 40px'}}>
        <div style={{fontSize:30,fontWeight:800,color:'#6a7286',marginBottom:20}}>臓器提供に「同意」している人の割合</div>
        {[[DE,'ドイツ','自分で登録する',12,'12%',BLUE,b1],[AT,'オーストリア','初期設定が「提供する」',99.98,'99.98%',RED,b2]].map(([fl,n,sub,v,txt,c,k]:any,i)=>
          <div key={i} style={{display:'flex',alignItems:'center',gap:26,marginTop:i?28:0}}>
            <Flag c={fl} w={110}/>
            <div style={{width:330,flex:'none'}}><div style={{fontSize:44,fontWeight:900}}>{n}</div><div style={{fontSize:24,fontWeight:700,color:'#6a7286'}}>{sub}</div></div>
            <div style={{flex:1,height:74,background:'#eee8dc',borderRadius:10,position:'relative'}}>
              <div style={{width:`${v*k}%`,height:'100%',background:c,borderRadius:10}}/>
              <div style={{position:'absolute',left:`calc(${Math.min(v,80)}% + 18px)`,top:4,fontSize:56,fontWeight:900,opacity:cl((k-0.85)/0.15)}}>{txt}</div></div>
          </div>)}
      </Card>
      <Card style={{left:120,top:660,width:1000,padding:'20px 30px',opacity:ease(t,R(21)+3.6,R(21)+4.2)}}>
        <div style={{fontSize:22,fontWeight:800,color:GREEN}}>出典（論文）</div>
        <div style={{fontSize:30,fontWeight:900,fontFamily:'Arial,"Liberation Sans",'+SANS}}>“Do Defaults Save Lives?”</div>
        <div style={{fontSize:24,fontWeight:700,color:'#5a6378'}}>Johnson & Goldstein ・ Science 302号（2003年）</div>
      </Card>
      <Card style={{left:1160,top:640,width:640,padding:'22px 30px',background:'#2b2b30',color:'#fff',opacity:fin,transform:`scale(${0.92+fin*0.08})`}}>
        <div style={{fontSize:26,fontWeight:800,color:'#ffd166'}}>違いは たった1つ</div>
        <div style={{fontSize:46,fontWeight:900,lineHeight:1.3}}>最初のチェックが<br/>どちらに入っているか</div>
      </Card>
    </div>
  </Stage>;};

export const Cmp2D:React.FC=()=>{const f=useCurrentFrame();const t=f/FPS;const s=CMP_T0+t;
  const sub=subOf(s);const onWalk=inSc(t,'walk');
  return <AbsoluteFill style={{background:BG}}>
    {LINES.map(n=>{const l=LN[n-1];return <Sequence key={n} from={Math.round((l.start-CMP_T0)*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z16f/${String(n).padStart(3,'0')}.wav`)}/></Sequence>;})}
    {/* BGM：全編と同じ曲・同じ位置（全編の134.46秒から2周目。ここは0.09で一定、最後だけフェード） */}
    <Audio src={staticFile('z16f/bgm.mp3')} startFrom={Math.round((CMP_T0-134.46)*FPS)} volume={(fr:number)=>0.09*Math.min(1,Math.max(0,(CMP_SEC-fr/FPS)/2.5))}/>
    {/* 背景：うすい方眼がゆっくり流れる */}
    <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(120,100,70,.07) 2px,transparent 2px),linear-gradient(90deg,rgba(120,100,70,.07) 2px,transparent 2px)',backgroundSize:'80px 80px',backgroundPosition:`${-t*12}px ${-t*6}px`}}/>
    <TextRoot>
      <Walk t={t}/><PhoneSc t={t}/><MapSc t={t}/><SplitSc t={t}/><QuizSc t={t}/><AnsSc t={t}/>
      <YearBadge year="2033年" sub="ハヤト 42歳" changeT={f}/>
      <ChapterTag n={2} total={5} title="異変2　禁止される" y={128}/>
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={t} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootCmp2D=()=>(<Composition id="Cmp2D" component={Cmp2D} durationInFrames={Math.round(CMP_SEC*FPS)} fps={30} width={1920} height={1080}/>);
