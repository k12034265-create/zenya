// 11本目：①後半〜締めの、画面に重ねる文字と全面のカード
// 札は4種類：「予測」（実在の人・機関の予想。出典つき）／「このチャンネルの試算」／「実際にあったこと」／「もしも」（創作）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {scr,Pose,SANS,SERIF,ORANGE,RED,INK,GREEN,BLUE,L0,M0,I0,TT,BX,AIFOOT,ladH,D0,inLad} from './C11world';
import {Tag,Band,Lbl,Face,MONO,TIMES,PURPLE} from './C11ui';
import {st,en,at,dur,cl,ease,fo,C11_DUR,FPS} from './c11script';
const DESK_TOP=0.75;
const BG='#f7f5ef';const GRAY='#6b7280';const YEL='#c98a12';
const TOP=156; // 帯の高さ（左上の章の札・右上のカウンターにかからない位置）
const nw={whiteSpace:'nowrap' as const};
const k_=(s:number,t:number,d=0.4)=>ease((s-t)/d);
// 全面のカード
const Full:React.FC<{o:number,bg?:string,children:any}>=({o,bg=BG,children})=><AbsoluteFill style={{opacity:o,background:bg}}>{children}</AbsoluteFill>;
const Src:React.FC<{k:'予測'|'試算'|'実際'|'もしも',t:string,o?:number}>=({k,t,o=1})=><Tag k={k} t={t} style={{position:'absolute',left:80,bottom:176,opacity:o}}/>;
const Head:React.FC<{a:any,b?:any}>=({a,b})=><><div style={{position:'absolute',left:90,top:54,fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,...nw}}>{a}</div>{b&&<div style={{position:'absolute',left:92,top:136,fontFamily:SANS,fontSize:30,color:GRAY,...nw}}>{b}</div>}</>;

// ================= 人の言葉のカード（顔写真・名前・肩書き・日付・訳と原文） =================
type It={t:()=>number,kind:'q'|'chip'|'big',jp:string,en?:string};
type QC={a:()=>number,b:()=>number,who:string,photo?:string,credit?:string,role:string,date:string,head:string,tag:'予測'|'実際',src:string,items:It[]};
const CR:{[k:string]:string}={altman:'写真：TechCrunch（CC BY 2.0）',amodei:'写真：TechCrunch（CC BY 2.0）',hassabis:'写真：Arthur Petron（CC BY-SA 4.0）',kurzweil:'写真：null0（CC BY-SA 2.0）'};
const q=(k:string,jp:string,enx:string):It=>({t:()=>st(k)-0.1,kind:'q',jp,en:enx});
const QCS:QC[]=[
  {a:()=>at('c1','オープンAI')-0.3,b:()=>st('c4')-0.25,who:'サム・アルトマン',photo:'altman',role:'OpenAI　CEO',date:'2025年・本人の文章',head:'作っている本人が書いた予想',tag:'予測',src:'サム・アルトマン「The Gentle Singularity」（2025年）。訳はこのチャンネル',
    items:[q('c2','2026年には、|新しい発見を|自分でできるシステムが、|おそらく登場する','“2026 will likely see the arrival of systems that can figure out novel insights.”'),q('c3','2027年には、|現実の世界で仕事をこなす|ロボットが、|登場するかもしれない','“2027 may see the arrival of robots that can do tasks in the real world.”')]},
  {a:()=>st('d2')-0.15,b:()=>st('d4')-0.25,who:'サム・アルトマン',photo:'altman',role:'OpenAI　CEO',date:'2025年10月・目標として公表',head:'OpenAIが公開している、日付つきの目標',tag:'予測',src:'サム・アルトマン（2025年10月）／TechRadar 2026年9月10日。訳はこのチャンネル',
    items:[q('d3','2028年3月までに、|本物のAI研究者を','“by March 2028, we have a legitimate AI researcher”')]},
  {a:()=>st('d11')-0.15,b:()=>st('d14')-0.25,who:'ダリオ・アモデイ',photo:'amodei',role:'Anthropic　CEO',date:'2024年10月・本人の文章',head:'AIの研究者が、コピーで増えた状態の呼び名',tag:'予測',src:'ダリオ・アモデイ「Machines of Loving Grace」（2024年10月）。訳はこのチャンネル',
    items:[q('d12','データセンターの中の、|天才たちの国','“a country of geniuses in a datacenter”'),{t:()=>st('d13')-0.1,kind:'chip',jp:'数百万のコピーが、人間の10〜100倍の速さで働く'}]},
  {a:()=>st('e5')-0.15,b:()=>st('e7')-0.25,who:'ダニエル・ココタイロ ほか',photo:'doc',role:'元OpenAIの研究者たち',date:'2025年4月・発表',head:'「知能の爆発」を、月ごとの物語にした予測',tag:'予測',src:'「AI 2027」（2025年4月3日 発表）',
    items:[{t:()=>at('e6','「AI 2027」')-0.2,kind:'big',jp:'AI 2027'}]},
  {a:()=>st('f2')-0.15,b:()=>st('f5')-0.25,who:'ダリオ・アモデイ',photo:'amodei',role:'Anthropic　CEO',date:'2024年10月・本人の文章',head:'爆発のあとの世界についての予想',tag:'予測',src:'ダリオ・アモデイ「Machines of Loving Grace」（2024年10月）。訳はこのチャンネル',
    items:[q('f3','この先50〜100年分の|生物学の進歩が、|5〜10年で起きる','“the next 50-100 years of biological progress in 5-10 years”'),{t:()=>st('f4')-0.1,kind:'chip',jp:'本人の呼び名：「圧縮された21世紀」'}]},
  {a:()=>st('f8')-0.15,b:()=>st('f12')-0.25,who:'デミス・ハサビス',photo:'hassabis',role:'Google DeepMind　CEO／2024年ノーベル化学賞',date:'2025年4月・テレビ番組',head:'タンパク質の形を予測するAIを作った人',tag:'予測',src:'CBS「60 Minutes」（2025年4月20日）。訳はこのチャンネル',
    items:[q('f10','いつか、AIの助けで、|すべての病気を|治せるかもしれない','“I think one day maybe we can cure all disease with the help of AI.”'),q('f11','この先10年ほどのうちに。|そうならない理由が|見当たらない','“Maybe within the next decade or so, I don’t see why not.”')]},
  {a:()=>at('f16','アルトマン')-0.3,b:()=>st('f19')-0.25,who:'サム・アルトマン',photo:'altman',role:'OpenAI　CEO',date:'2025年・本人の文章',head:'病気だけではない。2030年代の予想',tag:'予測',src:'サム・アルトマン「The Gentle Singularity」（2025年）。訳はこのチャンネル',
    items:[q('f17','2030年代、|知能とエネルギーは、|とてつもなく豊富になる','“In the 2030s, intelligence and energy … are going to become wildly abundant.”'),q('f18','ロボットを作るロボット、|データセンターを作る|データセンターは、|そう遠くない','“robots that can build other robots (and in some sense, datacenters that can build other datacenters) aren’t that far off.”')]},
  {a:()=>at('f20','発明家')-0.3,b:()=>st('f24')-0.25,who:'レイ・カーツワイル',photo:'kurzweil',role:'発明家・未来学者',date:'2024年6月・新聞の取材',head:'20年以上前から、同じ2つの年を言い続けている',tag:'予測',src:'レイ・カーツワイル／The Guardian（2024年6月29日）。訳はこのチャンネル',
    items:[{t:()=>st('f22')-0.1,kind:'chip',jp:'2029年　AIが、人間の知能に並ぶ'},{t:()=>at('f22','2045年')-0.1,kind:'chip',jp:'2045年　人間と機械が、溶け合う'},q('f23','2045年までに、|私たちは知能を|100万倍に広げる','“We are going to expand intelligence a millionfold by 2045”')]},
  {a:()=>at('g10','2026年')-0.3,b:()=>st('g12')-0.25,who:'アキル・マシュー',role:'シカゴ大学の数学者',date:'2026年7月・取材への言葉',head:'87年の予想を崩したAIに、問いを出した人',tag:'実際',src:'Fortune（2026年7月21日）。訳はこのチャンネル',
    items:[q('g11','正しいことは、|確かめられる。|でも、物語を|語れたらいいのに','“One can check out that it’s correct, but it would be nice to be able to tell a story.”')]},
];
const QCards:React.FC<{s:number}>=({s})=><>{QCS.map((c,i)=>{const a=c.a(),b=c.b();const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const z=1+0.02*cl((s-a)/(b-a));const k0=k_(s,a+0.15,0.4);const nq=c.items.filter(x=>x.kind==='q').length;const fs=nq>=2?54:c.items.length>=3?66:88;
  return <Full key={i} o={o}>
    <div style={{position:'absolute',left:0,top:0,width:1920,height:1080,transform:`scale(${z})`}}>
    <div style={{position:'absolute',left:80,top:70,width:470,height:760,background:'#fff',borderTop:`8px solid ${c.tag==='実際'?GREEN:BLUE}`,boxShadow:'0 16px 40px rgba(0,0,0,.16)',color:INK,textAlign:'center',opacity:k0,padding:'36px 20px 0',boxSizing:'border-box'}}>
      {c.photo&&c.photo!=='doc'?<Face who={c.photo} size={270} credit={CR[c.photo]} style={{margin:'0 auto'}}/>:c.photo==='doc'?<div style={{width:210,height:270,background:'#f4f1e8',border:'4px solid #c9c2b2',margin:'0 auto',padding:'30px 26px',boxSizing:'border-box'}}>{[1,0.8,0.9,0.6,0.85,0.7,0.5].map((w,n)=><div key={n} style={{height:12,width:`${w*100}%`,background:n===0?'#3b4252':'#c9c2b2',marginBottom:16}}/>)}</div>:<div style={{position:'relative',width:270,height:270,borderRadius:'50%',background:'#e9e4da',margin:'0 auto',overflow:'hidden'}}><div style={{position:'absolute',left:85,top:50,width:100,height:100,borderRadius:'50%',background:'#b9b1a2'}}/><div style={{position:'absolute',left:35,top:165,width:200,height:200,borderRadius:'50%',background:'#b9b1a2'}}/></div>}
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:c.who.length>9?38:48,marginTop:26,...nw}}>{c.who}</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:27,color:GRAY,marginTop:8,lineHeight:1.3}}>{c.role.split('／').map((r,n)=><div key={n} style={nw}>{r}</div>)}</div>
      <div style={{display:'inline-block',marginTop:18,fontFamily:SANS,fontWeight:800,fontSize:26,color:'#fff',background:GREEN,padding:'4px 16px',borderRadius:6,...nw}}>{c.date}</div>
    </div>
    <div style={{position:'absolute',left:610,top:70,fontFamily:SANS,fontWeight:800,fontSize:38,color:INK,opacity:k0,...nw}}>{c.head}</div>
    <div style={{position:'absolute',left:610,top:150,width:1230}}>{c.items.map((it,j)=>{const k=k_(s,it.t(),0.45);
      if(it.kind==='chip')return <div key={j} style={{opacity:k,transform:`translateX(${(1-k)*30}px)`,marginBottom:22}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:50,color:'#fff',background:'rgba(20,24,32,.88)',padding:'10px 34px',...nw}}>{it.jp}</div></div>;
      if(it.kind==='big')return <div key={j} style={{opacity:k,transform:`scale(${0.9+0.1*k})`,transformOrigin:'0 50%',marginTop:60}}><div style={{display:'inline-block',fontFamily:SERIF,fontWeight:700,fontSize:190,color:INK,background:'#fff',padding:'10px 60px',borderLeft:`16px solid ${RED}`,boxShadow:'0 16px 40px rgba(0,0,0,.16)',...nw}}>{it.jp}</div></div>;
      return <div key={j} style={{opacity:k,transform:`translateY(${(1-k)*26}px)`,background:'#fff',boxShadow:'0 14px 36px rgba(0,0,0,.14)',padding:nq>=2?'20px 40px 22px':'40px 50px 44px',marginBottom:26,color:INK}}>
        <div style={{fontFamily:SERIF,fontWeight:700,fontSize:fs,lineHeight:1.38}}>{('「'+it.jp+'」').split('|').map((x,n)=><span key={n} style={{display:'inline-block'}}>{x}</span>)}</div>
        <div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:nq>=2?27:36,lineHeight:1.25,color:'#4b5563',marginTop:8}}>{it.en}</div></div>;})}</div>
    </div>
    <Src k={c.tag} t={c.src}/>
  </Full>;})}</>;

// ================= 年齢の札（あなたが何歳か） =================
type Ag={a:()=>number,b:()=>number,year:string,rows:[()=>number,string,string][]};
const AGES:Ag[]=[
  {a:()=>st('c12')-0.1,b:()=>at('c12','頭の仕事')-0.2,year:'2027年',rows:[[()=>at('c12','いま30歳')-0.1,'いま30歳のあなた','31歳']]},
  {a:()=>st('d16')-0.1,b:()=>st('d17')-0.25,year:'2028年',rows:[[()=>at('d16','いま高校')-0.1,'いま高校1年生の人','大学を受ける年'],[()=>at('d16','大学を')+0.3,'いま30歳のあなた','32歳']]},
  {a:()=>st('e29')-0.1,b:()=>en('e30')+0.5,year:'爆発の始まり：2027〜2030年ごろ（予測による）',rows:[[()=>st('e30')-0.1,'いま30歳のあなた','35歳になるまでの、どこか']]},
  {a:()=>st('f13')-0.1,b:()=>st('f14')-0.25,year:'2035年',rows:[[()=>at('f13','いま30歳')-0.1,'いま30歳のあなた','39歳'],[()=>at('f13','あなたの親')-0.1,'あなたの親（いま60歳）','69歳']]},
  {a:()=>st('f24')-0.1,b:()=>st('f26')-0.25,year:'2045年',rows:[[()=>at('f24','いま30歳')-0.1,'いま30歳のあなた','49歳'],[()=>st('f25')-0.1,'いま小学4年生の子','28歳']]},
  {a:()=>st('i6')-0.1,b:()=>en('i6')+0.4,year:'残っている時間',rows:[[()=>st('i6'),'いま30歳のあなた','40歳になるまで'],[()=>at('i6','いま小学生')-0.1,'いま小学生の子','大人になるまで']]},
];
const Ages:React.FC<{s:number}>=({s})=><>{AGES.map((g,i)=>{const o=fo(s,g.a(),g.b(),0.25,0.2);if(o<=0)return null;
  return <div key={i} style={{position:'absolute',left:'50%',top:TOP-10,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:g.year.length>8?44:72,color:'#fff',background:'rgba(20,24,32,.88)',padding:'6px 44px',...nw}}>{g.year}</div>
    {g.rows.map(([t,x,y],j)=>{const k=k_(s,t(),0.35);return <div key={j} style={{opacity:k,transform:`translateY(${(1-k)*18}px)`,marginTop:12}}><div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,fontWeight:900,background:'rgba(255,255,255,.97)',boxShadow:'0 8px 22px rgba(0,0,0,.22)',...nw}}>
      <div style={{fontSize:46,color:INK,padding:'6px 26px'}}>{x}</div><div style={{fontSize:46,color:ORANGE,padding:'0 4px'}}>▶</div><div style={{fontSize:y.length>6?46:66,color:'#fff',background:RED,padding:'2px 30px',marginLeft:16}}>{y}</div></div></div>;})}
  </div>;})}</>;

// ================= 3Dの上に重ねる帯 =================
// [開始, 終了, 上の文, 下の赤い文, 下の文が出る時刻, 明朝]
type Bd=[()=>number,()=>number,any,any?,(()=>number)?,boolean?];
const H=(x:string)=><span style={{color:'#ffb27a'}}>{x}</span>;
const BANDS:Bd[]=[
  [()=>st('c4')-0.1,()=>st('c5')-0.3,<>1つ目の予想は、もう{H('答え合わせ')}ができる</>],
  [()=>st('c7')-0.1,()=>st('c8')-0.3,<>予想は、{H('当たった')}</>,'2つ目からも、真面目に聞く価値がある',()=>at('c7','だから')-0.1],
  [()=>at('c12','頭の仕事')-0.15,()=>en('c12')+0.5,<>頭の仕事に続いて、{H('体の仕事')}にも</>,'AIが入ってくる年',()=>at('c12','AIが入って')-0.2],
  [()=>st('d4')-0.1,()=>st('d5')-0.3,<>「AIの研究者」＝{H('研究をするAI')}</>],
  [()=>st('d8')-0.1,()=>st('d9')-0.3,<>AI研究者ができると、{H('何が変わる')}のか</>],
  [()=>st('d10')-0.1,()=>st('d11')-0.3,<>AIの研究者は</>,'コピーするだけ',()=>at('d10','コピー')-0.15],
  [()=>st('d17')-0.1,()=>en('d17')+0.6,<>いちばん優秀な研究者は</>,'人間ではないかもしれない',()=>at('d17','人間では')-0.15],
  [()=>at('e1','ここが')-0.1,()=>st('e2')-0.3,<>ここが、{H('「最後の発明」の心臓')}</>],
  [()=>st('e2')-0.1,()=>st('e3')-0.3,<>AIの研究者が、{H('次のAI')}を作る</>,'次のAIは、その次を、もっと速く作る',()=>at('e2','そのAIは')-0.1],
  [()=>st('e3')+0.2,()=>st('e4')-0.3,<>登りながら、上の段を{H('自分で継ぎ足す')}</>],
  [()=>st('e4')-0.1,()=>st('e5')-0.3,<>登るほど、継ぎ足すのが{H('速くなる')}</>,'知能の爆発',()=>at('e4','「知能の爆発」')-0.15],
  [()=>st('e27')-0.1,()=>st('e28')-0.3,<>アクセルを一番強く踏んでいる会社が</>,'ブレーキの位置を確かめ始めた',()=>at('e27','ブレーキ')-0.15],
  [()=>st('e28')-0.1,()=>en('e28')+0.4,<>はしごが勝手に伸び始める日が、{H('もう見えている')}</>],
  [()=>at('f1','ここは')-0.1,()=>st('f2')-0.3,<>爆発のあと：ここは{H('明るい予想')}が並ぶ</>],
  [()=>st('f14')-0.1,()=>st('f16')-0.3,<>がんが{H('「治る病気」')}になっているかもしれない</>,'あなたの家族の予定表に、直接書き込まれる予想',()=>st('f15')-0.1],
  [()=>st('f19')-0.1,()=>en('f19')+0.4,<>頭の仕事のはしごが、{H('体の仕事')}にも伸びる</>,'発明するのもAI。作るのもロボット',()=>at('f19','発明するのも')-0.15],
  [()=>st('f26')-0.1,()=>en('f26')+0.4,<>「自分の頭だけで考える人」は</>,'「暗算だけで仕事をする人」くらい、めずらしくなるかも',()=>at('f26','「暗算')-0.15],
  [()=>st('f27')-0.1,()=>st('f28')-0.3,<>ここまで、{H('全部いい話')}</>,'がんが消える・物は安くなる・知能は水道のように',()=>at('f27','がんが消え')-0.15],
  [()=>at('g1','ここからは')-0.1,()=>st('g2')-0.4,<>ここからは、{H('もしも')}の話</>,'予想をつなぎ合わせて、このチャンネルが描いた1日',()=>at('g1','予想を')-0.15],
  [()=>st('g5')-0.1,()=>st('g6')-0.3,<>その日、発明された物の数は</>,'人類が20世紀の100年間に発明した数より、多い',()=>at('g5','人類が')-0.15],
  [()=>st('g7')-0.1,()=>st('g8')-0.3,<>昼。友だちの研究者は、{H('仕事をやめていない')}</>,'でも、やることは変わった',()=>at('g7','でも')-0.15],
  [()=>st('g8')-0.1,()=>st('g9')-0.3,<>超知能の答えを読んで、{H('分かる言葉に直す')}仕事</>],
  [()=>at('g12','その感想')-0.1,()=>en('g12')+0.4,<>その感想は、2030年代には</>,'人類全員のものになる',()=>at('g12','人類全員')-0.15],
  [()=>st('g13')-0.1,()=>st('g14')-0.3,<>夕方。親が、病院で{H('新しい薬')}を受け取る</>,'10年前なら、治らなかった病気の薬',()=>at('g13','10年前')-0.15],
  [()=>st('g15')-0.1,()=>st('g16')-0.4,<>あなたは、その薬を、親に飲ませますか</>,undefined,undefined,true],
  [()=>st('g16')-0.1,()=>st('g17')-0.3,<>たぶん、{H('飲ませる')}。それでいい</>],
  [()=>st('g17')-0.1,()=>en('g17')+0.5,<>ただその日から、人類は</>,'理由の分からない正解の上で、暮らす',()=>at('g17','理由の')-0.15],
  [()=>st('g18')-0.1,()=>st('g19')-0.3,<>夜。超知能から、{H('1つだけ質問')}が来る</>],
  [()=>st('g20')-0.1,()=>st('g21')-0.3,<>それが、{H('最後の発明の日')}</>,'発明が、人間の手を離れる日',()=>at('g20','発明が、人間')-0.15],
  [()=>st('g21')-0.1,()=>en('g21')+0.2,<>怖いのは、{H('その次の日')}</>,'もう、質問が来なくなっているかもしれない',()=>at('g21','もう、')-0.15],
  [()=>st('g22')-0.2,()=>en('g22')+0.5,<>現実に戻ります</>],
  [()=>at('i1','人類が')-0.1,()=>st('i2')-0.3,<>人類が発明をする時代は</>,'2030年代に終わる',()=>at('i1','2030年代')-0.15],
];
const Bands:React.FC<{s:number}>=({s})=><>{BANDS.map(([a,b,x,y,ty,serif],i)=>{const o=fo(s,a(),b(),0.25,0.2);return o>0?<Band key={i} o={o} top={TOP} size={y&&String(y).length>22?54:60} serif={serif} a={x} b={y} kb={ty?k_(s,ty(),0.35):1}/>:null;})}</>;

// ================= 3Dの物につける名札・吹き出し =================
const Labels:React.FC<{s:number,p:Pose}>=({s,p})=>{const P=(o:any,x:number,y:number,z:number)=>scr(p,[o.x+x,y,o.z+z]);
  const o4=fo(s,st('d4')+0.3,st('d5')-0.3,0.25,0.2);const kx=k_(s,at('d4','という意味')-0.1),ko=k_(s,at('d4','研究をするAI')-0.1);
  const o5=fo(s,st('d5')-0.1,st('d6')-0.3,0.25,0.2);
  const oe=fo(s,st('e2')+0.2,st('e3')-0.3,0.25,0.2);
  const og=fo(s,at('g14','「なぜ')-0.2,st('g15')-0.3,0.25,0.2);const hd=P(M0,-1.75,1.78,-1.7);
  const o19=fo(s,st('g19')-0.15,st('g20')-0.3,0.4,0.3);
  return <>
    {o4>0&&<><Lbl xy={P(L0,0.4,1.12,-0.85)} o={o4*kx} size={34}><span style={{color:GRAY,textDecoration:kx>0.9?'line-through':'none'}}>AIを研究する人</span><span style={{color:RED,marginLeft:10}}>ではない</span></Lbl>
      <Lbl xy={P(L0,-1.05,1.3,-0.05)} o={o4*ko} size={42} c={RED}>研究をするAI</Lbl></>}
    {o5>0&&<div style={{position:'absolute',left:'50%',top:TOP-16,transform:'translateX(-50%)',opacity:o5,background:'rgba(255,255,255,.97)',borderTop:`8px solid ${GREEN}`,padding:'18px 46px 22px',boxShadow:'0 14px 40px rgba(0,0,0,.25)',color:INK,textAlign:'center'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:GRAY,...nw}}>手前の目標「研究の見習い」</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,...nw}}><span style={{color:GREEN}}>2026年9月</span>　予定どおり達成と発表</div>
      <div style={{fontFamily:SANS,fontSize:24,color:GRAY,marginTop:4,...nw}}>出典：TechRadar（2026年9月10日）</div></div>}
    {oe>0&&[0,1,2].map(i=><Lbl key={i} xy={P(I0,BX[i],TT-0.18,0.5)} o={oe*k_(s,[st('e2'),at('e2','次のAIを作る'),at('e2','その次')][i])} size={30+i*4} c={i===2?RED:INK}>{['AIの研究者','次のAI','その次のAI'][i]}</Lbl>)}
    {og>0&&<div style={{position:'absolute',left:hd[0]+70,top:Math.max(170,hd[1]-240),opacity:og,transform:`scale(${0.92+0.08*og})`,transformOrigin:'0 100%'}}>
      <div style={{position:'relative',width:'max-content',background:'#fff',borderRadius:26,padding:'16px 34px',fontFamily:SANS,fontWeight:800,fontSize:44,color:INK,boxShadow:'0 10px 30px rgba(0,0,0,.3)',lineHeight:1.35}}><div style={nw}>なぜ効くのかは、私にも説明できません。</div><div style={{...nw,opacity:k_(s,at('g14','でも、効き')-0.1),color:RED}}>でも、効きます。</div><div style={{position:'absolute',left:50,bottom:-22,width:0,height:0,borderLeft:'18px solid transparent',borderRight:'18px solid transparent',borderTop:'24px solid #fff'}}/></div></div>}
    {o19>0&&<div style={{position:'absolute',left:'50%',top:560,transform:'translateX(-50%)',opacity:o19,background:'#fbf8f1',boxShadow:'0 20px 60px rgba(0,0,0,.6)',padding:'40px 80px 44px',textAlign:'center'}}>
      <div style={{fontFamily:SANS,fontSize:26,color:GRAY,letterSpacing:4,...nw}}>超知能からの質問</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:INK,marginTop:10,...nw}}>次は、何を作りますか</div></div>}
  </>;};

// ================= ① 答え合わせ／計算の続き =================
const Check:React.FC<{s:number}>=({s})=>{const a=st('c5')-0.15,b=st('c7')-0.25;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=k_(s,at('c5','87年間')-0.1),k2=k_(s,at('c5','崩しました')-0.15,0.3),k3=k_(s,st('c6')-0.05);
  return <Full o={o}>
    <Head a={<>答え合わせ：アルトマンの{H('2026年')}の予想</>} b={'「2026年には、新しい発見を自分でできるシステムが、おそらく登場する」（2025年の文章）'}/>
    <div style={{position:'absolute',left:140,top:250,width:1640,background:'#fff',boxShadow:'0 16px 40px rgba(0,0,0,.16)',padding:'40px 60px 46px',color:INK,borderLeft:`14px solid ${GREEN}`,boxSizing:'border-box'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:GREEN,...nw}}>2026年7月</div>
      <div style={{opacity:k1,fontFamily:SERIF,fontWeight:700,fontSize:74,lineHeight:1.35,marginTop:8,...nw}}><span style={{color:RED}}>87年間</span>だれも解けなかった数学の予想を</div>
      <div style={{opacity:k2,fontFamily:SERIF,fontWeight:700,fontSize:92,lineHeight:1.3,...nw}}>AIが、崩した</div>
      <div style={{opacity:k3,fontFamily:SANS,fontWeight:800,fontSize:40,color:GRAY,marginTop:18,...nw}}>世界がサッカーのワールドカップ決勝を見ていた、日曜のこと</div>
      <div style={{position:'absolute',right:40,top:-96,background:'#fff',opacity:k2,transform:`rotate(-8deg) scale(${1.5-0.5*k2})`,width:200,height:200,borderRadius:'50%',border:`16px solid ${RED}`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:58,color:RED,...nw}}>当たり</div>
    </div>
    <Src k={'実際'} t={'出典：Fortune（2026年7月21日）ほか'}/>
  </Full>;};
const Calc:React.FC<{s:number}>=({s})=>{const a=st('c8')-0.15,b=st('c12')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;
  const C:[string,string,string,number][]=[['2026年11月','27','時間',a+0.4],['2027年の終わり','約270','時間',at('c8','3.6か月')-0.2],['2028年の終わり','約2,700','時間',at('c8','3.6か月')+0.5],['2029年の終わり','約27,000','時間',at('c9','約2万')-0.15]];
  const k10=k_(s,at('c10','13年')-0.2),k10b=k_(s,at('c10','新入社員')-0.1),k11=k_(s,at('c11','途中で')-0.2);
  return <Full o={o}>
    <Head a={<>計算を、もう1年先へ：AIが1人で片づけられる{H('仕事の長さ')}</>} b={'出典：METR（2026年11月20日の報告）の「3.6か月ごとに2倍」。1年で約10倍。2027年から先はこのチャンネルの試算'}/>
    <div style={{position:'absolute',left:60,top:210,width:1800,display:'flex',alignItems:'flex-end',gap:0}}>{C.map(([y,n,u,t],i)=>{const k=k_(s,t);const last=i===3;
      return <React.Fragment key={i}>{i>0&&<div style={{opacity:k,width:104,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:30,color:ORANGE,paddingBottom:60,...nw}}>×10 ▶</div>}
        <div style={{opacity:k,transform:`translateY(${(1-k)*24}px)`,flex:last?1.5:1,background:last?RED:'#fff',color:last?'#fff':INK,boxShadow:'0 12px 30px rgba(0,0,0,.16)',borderTop:`8px solid ${i===0?GREEN:last?RED:ORANGE}`,padding:last?'34px 16px 40px':'24px 10px 28px',textAlign:'center'}}>
          <div style={{fontFamily:SANS,fontWeight:800,fontSize:34,...nw}}>{y}{i===0&&<span style={{color:GREEN}}>（実測）</span>}</div>
          <div style={{fontFamily:SANS,fontWeight:900,fontSize:last?100:74,lineHeight:1.15,...nw}}>{n}<span style={{fontSize:last?40:32}}>{u}</span></div></div></React.Fragment>;})}</div>
    <div style={{position:'absolute',left:90,top:540,width:1740,textAlign:'center'}}>
      <div style={{opacity:k10,fontFamily:SANS,fontWeight:900,fontSize:62,color:INK,...nw}}>＝ 人が、大学を出てから<span style={{color:RED}}>約13年</span>働いた時間</div>
      <div style={{opacity:k10b,fontFamily:SANS,fontWeight:800,fontSize:44,color:GRAY,marginTop:6,...nw}}>新入社員が、課長になるまでの仕事（1年を約2,000時間として）</div>
      <div style={{opacity:k11,display:'inline-block',marginTop:22,fontFamily:SANS,fontWeight:900,fontSize:50,color:'#fff',background:'rgba(20,24,32,.88)',padding:'8px 40px',...nw}}>1つのAIが、途中で誰にも聞かずにやり切る計算</div></div>
    <Src k={'試算'} t={'「3.6か月ごとに2倍」がそのまま続いた場合'}/>
  </Full>;};

// ================= ② 8割／20年／100倍 =================
const Eighty:React.FC<{s:number}>=({s})=>{const a=st('d6')-0.15,b=st('d8')-0.25;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const t0=at('d7','8割')-0.6;const k=k_(s,st('d7')-0.1);
  return <Full o={o}>
    <Head a={<>土台は、もうできている</>} b={'Anthropic（AIの会社）の社内。2026年5月の時点'}/>
    <div style={{position:'absolute',left:0,right:0,top:230,textAlign:'center',color:INK}}>
      <div style={{opacity:k,fontFamily:SANS,fontWeight:900,fontSize:60,...nw}}>会社のプログラムのうち、AI自身が書いた割合</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:230,lineHeight:1.1,color:RED,...nw}}>{Math.round(80*ease((s-t0)/0.9))}<span style={{fontSize:110}}>%以上</span></div>
      <div style={{display:'inline-flex',gap:12,marginTop:10}}>{Array.from({length:10},(_,i)=>{const f=k_(s,t0+i*0.09,0.25);return <div key={i} style={{width:120,height:70,background:i<8?`rgba(217,66,59,${0.15+0.85*f})`:'#d9d4c8'}}/>;})}</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,color:GRAY,marginTop:14,...nw}}>10個のうち8個以上を、AIが書いた</div></div>
    <Src k={'実際'} t={'出典：Anthropic Institute「When AI builds itself」（2026年6月）'}/>
  </Full>;};
const Twenty:React.FC<{s:number}>=({s})=>{const a=st('d9')-0.15,b=st('d10')-0.25;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k=cl((s-st('d9')-0.3)/(en('d9')-st('d9')-0.8));const M:[number,string,string][]=[[0,'0歳','生まれる'],[0.27,'6歳','学校へ'],[0.82,'18歳','大学へ'],[1,'27歳ごろ','大学院を出る']];
  return <Full o={o}>
    <Head a={<>人間の研究者を、1人増やすには</>} b={'生まれてから、大学院（博士課程）を出るまで。年齢は日本の場合の目安'}/>
    <div style={{position:'absolute',left:200,top:420,width:1520,height:46,background:'#e2ddd0',borderRadius:23}}><div style={{width:`${k*100}%`,height:'100%',background:ORANGE,borderRadius:23}}/></div>
    {M.map(([x,y,t],i)=>{const kk=k_(s,st('d9')+0.3+x*(en('d9')-st('d9')-0.8)-0.1,0.3);return <div key={i} style={{position:'absolute',left:200+1520*x,top:330,transform:'translateX(-50%)',opacity:kk,textAlign:'center',color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:44,...nw}}>{y}</div><div style={{width:6,height:150,background:INK,margin:'6px auto 0'}}/><div style={{fontFamily:SANS,fontWeight:800,fontSize:36,marginTop:8,...nw}}>{t}</div></div>;})}
    <div style={{position:'absolute',left:0,right:0,top:640,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:120,color:RED,opacity:k_(s,at('d9','20年以上')-0.2),...nw}}>20年以上<span style={{fontSize:56,color:INK}}>　かかる</span></div>
  </Full>;};
const Hundred:React.FC<{s:number}>=({s})=>{const a=st('d14')-0.15,b=st('d16')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const D=['月','火','水','木','金','土','日'];const k1=k_(s,at('d14','1年分')-0.2),k2=k_(s,at('d14','3日半')-0.2);const fill=3.65*ease((s-st('d15')+0.2)/(at('d15','木曜')-st('d15')+0.4));const k3=k_(s,at('d15','1年分')-0.2);
  return <Full o={o}>
    <Head a={<>{H('100倍')}の速さとは</>} b={'アモデイの予想「人間の10〜100倍の速さ」の、100倍のほうを時間に直すと（365日÷100＝約3.65日）'}/>
    <div style={{position:'absolute',left:0,right:0,top:230,textAlign:'center',color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:76,...nw}}><span style={{opacity:k1}}>人間の研究者の1年分</span><span style={{opacity:k2,color:ORANGE}}>　▶　</span><span style={{opacity:k2,color:'#fff',background:RED,padding:'0 30px'}}>3日半</span></div>
      <div style={{display:'inline-flex',gap:14,marginTop:60}}>{D.map((d,i)=>{const f=cl(fill-i);return <div key={i} style={{position:'relative',width:210,height:200,background:'#fff',boxShadow:'0 10px 26px rgba(0,0,0,.14)',overflow:'hidden'}}><div style={{position:'absolute',left:0,top:0,bottom:0,width:`${f*100}%`,background:'#f6c9a2'}}/><div style={{position:'absolute',left:0,right:0,top:46,fontFamily:SANS,fontWeight:900,fontSize:84,color:i>=5?GRAY:INK,...nw}}>{d}</div></div>;})}</div>
      <div style={{opacity:k3,fontFamily:SANS,fontWeight:900,fontSize:60,marginTop:40,...nw}}>月曜に始めた研究が、<span style={{color:RED}}>木曜には、1年分</span>進んでいる</div></div>
    <Src k={'試算'} t={'「100倍の速さ」を日数に直したもの'}/>
  </Full>;};

// ================= ③ 階段のグラフ／2,000倍／注記／2つの結末／クイズ =================
const Stairs:React.FC<{s:number}>=({s})=>{const a=st('e7')-0.15,b=st('e12')-0.25;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;
  const S:[string,string,number,string][]=[['e8','人間を超えるプログラマーAI',4,'4倍'],['e9','人間を超える研究者AI',25,'25倍'],['e10','超知能の研究者',250,'250倍'],['e11','人工超知能',2000,'2,000倍']];
  const X0=250,Y0=770,GW=1480,GH=480;const Y=(v:number)=>Y0-Math.log10(v)/3.5*GH;const xs=(i:number)=>X0+GW*(i/4),xe=(i:number)=>X0+GW*((i+1)/4);
  return <Full o={o}>
    <Head a={<>AIの研究が進む{H('速さ')}（人間だけのときを1倍として）</>} b={'出典：「AI 2027」（2025年4月3日 発表）の予測。縦の目盛りは10倍ごとに同じ幅'}/>
    <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
      {[1,10,100,1000].map(v=><g key={v}><line x1={X0} y1={Y(v)} x2={X0+GW} y2={Y(v)} stroke="#d6d1c4" strokeWidth={2}/><text x={X0-18} y={Y(v)+11} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={30} fill={GRAY}>{v.toLocaleString()}倍</text></g>)}
      <line x1={X0} y1={Y0} x2={X0+GW} y2={Y0} stroke="#9aa0a8" strokeWidth={3}/>
      {S.map(([k,n,v],i)=>{const kk=k_(s,at(k,S[i][3].replace(',',','))-0.5,0.5);const top=Y(v);const h=(Y0-top)*kk;return <g key={k} opacity={kk>0?1:0}><rect x={xs(i)+8} y={Y0-h} width={GW/4-16} height={h} fill={i===3?RED:i===2?'#e3743a':i===1?ORANGE:'#f3b27e'}/></g>;})}
    </svg>
    {S.map(([k,n,v,t],i)=>{const kk=k_(s,at(k,t)-0.2,0.35);const k0=k_(s,st(k)-0.1,0.3);return <React.Fragment key={k}>
      <div style={{position:'absolute',left:xs(i)+GW/8,top:Y0+14,transform:'translateX(-50%)',opacity:k0,fontFamily:SANS,fontWeight:800,fontSize:27,color:INK,...nw}}>{n}</div>
      <div style={{position:'absolute',left:xs(i)+GW/8,top:Y(v)-16,transform:`translate(-50%,-100%) scale(${0.85+0.15*kk})`,opacity:kk,fontFamily:SANS,fontWeight:900,fontSize:i===3?120:84,lineHeight:1,color:i===3?RED:INK,...nw}}>{t}</div></React.Fragment>;})}
    <Src k={'予測'} t={'「AI 2027」（ダニエル・ココタイロほか、2025年4月）'}/>
  </Full>;};
const FourHalf:React.FC<{s:number}>=({s})=>{const a=st('e12')-0.15,b=st('e14')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=k_(s,at('e12','1年かかる')-0.2),k2=k_(s,at('e12','4時間半')-0.2);const kb=cl((s-st('e13'))/(at('e13','1年分')-st('e13')));const k3=k_(s,at('e13','1年分')-0.15),k4=k_(s,at('e13','1週間')-0.15);
  return <Full o={o}>
    <Head a={<>{H('2,000倍')}の速さとは</>} b={'「AI 2027」の2,000倍を時間に直すと（1年＝8,760時間÷2,000＝約4.4時間。1週間＝168時間÷4.4＝約38年分）'}/>
    <div style={{position:'absolute',left:0,right:0,top:220,textAlign:'center',color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,...nw}}><span style={{opacity:k1}}>人間だけなら1年かかる進歩</span><span style={{opacity:k2,color:ORANGE}}>　▶　</span><span style={{opacity:k2,color:'#fff',background:RED,padding:'0 30px'}}>約4時間半</span></div></div>
    <div style={{position:'absolute',left:260,top:430,width:1400,color:INK}}>
      <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontWeight:900,fontSize:46,opacity:k_(s,st('e13')-0.1)}}><div style={nw}>朝ごはん　7:00</div><div style={nw}>昼ごはん　11:30</div></div>
      <div style={{height:54,background:'#e2ddd0',borderRadius:27,marginTop:12,overflow:'hidden'}}><div style={{width:`${kb*100}%`,height:'100%',background:RED}}/></div>
      <div style={{textAlign:'center',opacity:k3,fontFamily:SANS,fontWeight:900,fontSize:70,color:RED,marginTop:14,...nw}}>この間に、1年分</div>
      <div style={{textAlign:'center',opacity:k4,marginTop:20}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',background:'rgba(20,24,32,.88)',padding:'6px 44px',...nw}}>1週間で、30年分以上</div></div></div>
    <Src k={'試算'} t={'「2,000倍の速さ」を時間に直したもの'}/>
  </Full>;};
const Note27:React.FC<{s:number}>=({s})=>{const a=st('e14')-0.15,b=st('e17')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=k_(s,st('e15')-0.1),k2=k_(s,at('e15','実際は')-0.15),k3=k_(s,at('e16','でも')-0.15);const W3=['プログラマー','研究者','超知能'];
  return <Full o={o}>
    <Head a={<>著者たちが、後から{H('書き足した')}こと</>} b={'「AI 2027」の著者による注記（2025年11月）'}/>
    <div style={{position:'absolute',left:140,top:230,width:1640,background:'#fff',boxShadow:'0 16px 40px rgba(0,0,0,.16)',padding:'36px 60px 40px',color:INK,borderLeft:`14px solid ${BLUE}`,boxSizing:'border-box'}}>
      <div style={{opacity:k1,fontFamily:SERIF,fontWeight:700,fontSize:60,lineHeight:1.4,...nw}}>2027年は「<span style={{color:BLUE}}>一番ありそうな年</span>」として選んだ</div>
      <div style={{opacity:k2,fontFamily:SERIF,fontWeight:700,fontSize:60,lineHeight:1.4,...nw}}>実際は、<span style={{color:RED}}>もう少し後</span>になる見込み</div></div>
    <div style={{position:'absolute',left:0,right:0,top:560,textAlign:'center',opacity:k3,color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:54,...nw}}>数年ずれるかもしれない。でも、<span style={{color:RED}}>順番は変えていない</span></div>
      <div style={{display:'inline-flex',alignItems:'center',gap:18,marginTop:22}}>{W3.map((w,i)=>{const k=k_(s,at('e16',w)-0.15,0.3);return <React.Fragment key={w}>{i>0&&<div style={{opacity:k,fontFamily:SANS,fontWeight:900,fontSize:50,color:ORANGE}}>▶</div>}<div style={{opacity:k,fontFamily:SANS,fontWeight:900,fontSize:58,color:'#fff',background:i===2?RED:'rgba(20,24,32,.88)',padding:'6px 36px',...nw}}>{w}</div></React.Fragment>;})}</div></div>
    <Src k={'予測'} t={'「AI 2027」著者の注記（2025年11月）'}/>
  </Full>;};
const Fork:React.FC<{s:number}>=({s})=>{const a=st('e17')-0.15,b=st('e20')-0.5;const o=fo(s,a,b,0.2,0.3);if(o<=0)return null;const k0=cl((s-st('e17'))/2.0);const k1=cl((s-at('e18','1つは'))/1.6),k2=cl((s-at('e18','もう1つ'))/1.6);const kq=k_(s,at('e19','あえて')-0.2),kd=k_(s,at('e19','明るい話')-0.15);
  return <Full o={o} bg={'#141a2a'}>
    <div style={{position:'absolute',left:90,top:54,fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',...nw}}>「AI 2027」には、結末が{H('2つ')}用意されている</div>
    <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
      <line x1={140} y1={520} x2={140+620*k0} y2={520} stroke="#e9e4da" strokeWidth={14} strokeLinecap="round"/>
      {k1>0&&<path d={`M760,520 C${760+200*k1},520 ${760+260*k1},${520-200*k1} ${760+560*k1},${520-200*k1}`} fill="none" stroke={RED} strokeWidth={14} strokeLinecap="round"/>}
      {k2>0&&<path d={`M760,520 C${760+200*k2},520 ${760+260*k2},${520+200*k2} ${760+560*k2},${520+200*k2}`} fill="none" stroke="#6fb3d2" strokeWidth={14} strokeLinecap="round"/>}
      <circle cx={760} cy={520} r={20*cl(k0*1.2)} fill="#e9e4da"/>
    </svg>
    <div style={{position:'absolute',left:1350,top:268,opacity:cl(k1*2-1),color:'#fff',fontFamily:SANS,fontWeight:900}}><div style={{fontSize:66,color:'#ff9a90',...nw}}>競争</div><div style={{fontSize:36,...nw}}>国と会社が、競争を続ける結末</div></div>
    <div style={{position:'absolute',left:1350,top:668,opacity:cl(k2*2-1),color:'#fff',fontFamily:SANS,fontWeight:900}}><div style={{fontSize:66,color:'#9fd0e8',...nw}}>減速</div><div style={{fontSize:36,...nw}}>いったん、速度を落とす結末</div></div>
    <div style={{position:'absolute',left:1350,top:412,opacity:kq,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#141a2a',background:'#ff9a90',padding:'6px 16px',...nw}}>人類の結末は、ここでは言いません</div>
    <div style={{position:'absolute',left:140,top:650,opacity:kd,fontFamily:SERIF,fontWeight:700,fontSize:60,color:'#fff',...nw}}>明るい話では、ありません</div>
    <Src k={'予測'} t={'「AI 2027」（2025年4月）の2つの結末'}/>
  </Full>;};
const Quiz:React.FC<{s:number}>=({s})=>{const a=st('e20')-0.3,b=st('e27')-0.3;const o=fo(s,a,b,0.25,0.25);if(o<=0)return null;const ans=s>=st('e25')-0.05;const kA=k_(s,at('e25','B。')-0.1,0.3);
  const C:[string,string,string][]=[['e21','A','もっと速くAIを作る競争'],['e22','B','世界一斉の、一時停止'],['e23','C','AIを国が持つこと']];
  const cnt=s>=at('e24','3、')-0.1&&s<st('e25')-0.1?(s<at('e24','2、')-0.05?3:s<at('e24','1。')-0.05?2:1):0;const cT=cnt===3?at('e24','3、'):cnt===2?at('e24','2、'):at('e24','1。');
  const ke=k_(s,at('e25','確かめ')-0.15),ke2=k_(s,st('e26')-0.1);
  return <Full o={o} bg={'#fff7ea'}>
    <div style={{position:'absolute',left:90,top:50,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:ORANGE,padding:'4px 40px',transform:'rotate(-2deg)',...nw}}>クイズ</div>
    <div style={{position:'absolute',left:360,top:50,fontFamily:SANS,fontWeight:900,fontSize:48,color:INK,lineHeight:1.35}}><div style={nw}>2026年6月、Anthropicが自分たちの報告書の中で</div><div style={nw}>世界に向けて出した<span style={{color:RED}}>提案</span>は、どれ？</div></div>
    <div style={{position:'absolute',left:90,top:250,width:1740,display:'flex',gap:30}}>{C.map(([k,l,t],i)=>{const kk=k_(s,st(k)-0.1,0.35);const hit=ans&&i===1;const dim=ans&&i!==1?1-0.6*kA:1;
      return <div key={k} style={{flex:1,opacity:kk*dim,transform:`translateY(${(1-kk)*30}px) scale(${hit?1+0.04*kA:1})`,background:hit?`rgb(${255-208*kA},${255-133*kA},${255-176*kA})`:'#fff',color:hit&&kA>0.5?'#fff':INK,boxShadow:'0 14px 36px rgba(0,0,0,.16)',borderTop:`10px solid ${hit?GREEN:ORANGE}`,padding:'26px 20px 34px',textAlign:'center'}}>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:110,lineHeight:1.1}}>{l}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:42,marginTop:6,...nw}}>{t}</div></div>;})}</div>
    {cnt>0&&<div style={{position:'absolute',left:0,right:0,top:560,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:200,lineHeight:1,color:ORANGE,opacity:0.4+0.6*k_(s,cT-0.05,0.2)}}>{cnt}</div>}
    {ans&&<div style={{position:'absolute',left:0,right:0,top:560,textAlign:'center',color:INK}}>
      <div style={{opacity:ke,fontFamily:SANS,fontWeight:900,fontSize:58,...nw}}>確かめられる形で、<span style={{color:GREEN}}>世界一斉に開発を止める</span></div>
      <div style={{opacity:ke2,fontFamily:SANS,fontWeight:800,fontSize:44,color:GRAY,marginTop:10,...nw}}>「ほかの会社も止めるなら、自分たちも止める」という提案</div></div>}
    <Src k={'実際'} t={'出典：Anthropic Institute「When AI builds itself」（2026年6月）／The Decoder'} o={ans?ke:0}/>
  </Full>;};

// ================= ④ 薬の棚の予想／薬を作る時間／人間は何を =================
const MedCards:React.FC<{s:number}>=({s})=>{const o=fo(s,st('f5')-0.1,st('f8')-0.3,0.25,0.2);if(o<=0)return null;const k1=k_(s,st('f6')-0.1),k2=k_(s,st('f7')-0.1),k3=k_(s,at('f7','95%')-0.3);
  return <div style={{position:'absolute',left:'50%',top:TOP-14,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',background:BLUE,padding:'6px 34px',...nw}}>アモデイが挙げた予想（2024年10月）</div>
    <div style={{opacity:k1,marginTop:12}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,background:'rgba(255,255,255,.97)',padding:'6px 36px',boxShadow:'0 8px 22px rgba(0,0,0,.22)',...nw}}>ほぼすべての<span style={{color:RED}}>感染症</span>を、防ぎ、治せる</div></div>
    <div style={{opacity:k2,marginTop:12}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,background:'rgba(255,255,255,.97)',padding:'6px 36px',boxShadow:'0 8px 22px rgba(0,0,0,.22)',...nw}}>ほとんどの<span style={{color:RED}}>がん</span>が、なくなる<span style={{opacity:k3,color:'#fff',background:RED,padding:'0 18px',marginLeft:20}}>95%以上減</span></div></div></div>;};
const Drug:React.FC<{s:number}>=({s})=>{const a=st('f12')-0.15,b=st('f13')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=k_(s,at('f12','いまは')-0.1),k2=k_(s,at('f12','それが')-0.1);
  return <Full o={o}>
    <Head a={<>薬を1つ作るのに、かかる{H('時間')}</>} b={'デミス・ハサビス（Google DeepMind CEO）がテレビ番組で話した内容'}/>
    <Face who={'hassabis'} size={150} style={{position:'absolute',right:120,top:40}}/>
    <div style={{position:'absolute',left:140,top:280,width:1640,display:'flex',alignItems:'center',gap:30,color:INK}}>
      <div style={{flex:1,opacity:k1,background:'#fff',boxShadow:'0 14px 36px rgba(0,0,0,.14)',padding:'30px 20px 36px',textAlign:'center',borderTop:`8px solid ${GRAY}`}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:GRAY}}>いま</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:92,...nw}}>10年</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:54,...nw}}>と、数十億ドル</div></div>
      <div style={{opacity:k2,fontFamily:SANS,fontWeight:900,fontSize:90,color:ORANGE}}>▶</div>
      <div style={{flex:1.2,opacity:k2,background:RED,color:'#fff',boxShadow:'0 14px 36px rgba(0,0,0,.2)',padding:'30px 20px 36px',textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:40}}>予想</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:92,...nw}}>数か月</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:54,...nw}}>もしかしたら、数週間に</div></div></div>
    <Src k={'予測'} t={'CBS「60 Minutes」（2025年4月20日）'}/>
  </Full>;};
const Big:React.FC<{s:number}>=({s})=>{const o1=fo(s,at('f28','そのとき')-0.4,en('f28')+0.9,0.5,0.4);const o2=fo(s,st('i7')-0.2,st('i9')-0.4,0.5,0.4);const k8=k_(s,st('i8')-0.1);
  return <>{o1>0&&<AbsoluteFill style={{opacity:o1,background:'rgba(14,17,24,.82)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:96,color:'#fff',marginTop:-60,...nw}}>そのとき、<span style={{color:'#ffb27a'}}>人間は何をしているのか</span></div></AbsoluteFill>}
    {o2>0&&<AbsoluteFill style={{opacity:o2,background:'rgba(14,17,24,.82)',alignItems:'center',justifyContent:'center'}}><div style={{marginTop:-70,textAlign:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:104,color:'#fff',...nw}}>最後の発明の前に、<span style={{color:'#ffb27a'}}>最後の問い</span>を。</div>
      <div style={{opacity:k8,fontFamily:SANS,fontWeight:800,fontSize:50,color:'#fff',marginTop:36,...nw}}>「次は、何を作りますか」に、何と答えるか</div><div style={{opacity:k_(s,at('i8','それを考える')-0.1),fontFamily:SANS,fontWeight:800,fontSize:44,color:'#ffb27a',marginTop:10,...nw}}>それを考えるのは、まだ、私たちの仕事</div></div></AbsoluteFill>}</>;};

// ================= ⑤ もしもの1日 =================
const Phone:React.FC<{s:number}>=({s})=>{const a=st('g2')-0.4,b=st('g5')-0.3;const o=fo(s,a,b,0.4,0.25);if(o<=0)return null;const N:[string,string,string,string][]=[['新しい電池','午前 2:14','新しい電池が、発明されました','#f2a65a'],['新しい抗がん剤','午前 3:40','新しい抗がん剤が、発明されました','#e86a6a'],['新しい数学の定理','午前 5:02','新しい数学の定理が、証明されました','#6fb3d2']];
  const k4=k_(s,st('g4')-0.1),k4b=k_(s,at('g4','発明したのは')-0.15);const kc=k_(s,at('g2','朝7時')-0.3);
  return <Full o={o} bg={'linear-gradient(180deg,#1b2747 0%,#3c4a78 45%,#e89a7a 100%)'}>
    <div style={{position:'absolute',left:140,top:200,color:'#fff'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:48,...nw}}>2030年代の、ある火曜日</div>
      <div style={{opacity:kc,fontFamily:SANS,fontWeight:900,fontSize:260,lineHeight:1.05,...nw}}>7:00</div>
      <div style={{opacity:k4,fontFamily:SANS,fontWeight:900,fontSize:56,marginTop:20,...nw}}>全部、あなたが<span style={{color:'#ffd58a'}}>寝ている間</span>に</div>
      <div style={{opacity:k4b,display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:56,marginTop:12,color:'#fff',background:RED,padding:'4px 30px',...nw}}>発明したのは、人間ではない</div></div>
    <div style={{position:'absolute',left:1060,top:70,width:640,height:800,borderRadius:60,background:'#12151c',boxShadow:'0 30px 80px rgba(0,0,0,.5)',border:'6px solid #3a3f4a',boxSizing:'border-box'}}>
      <div style={{position:'absolute',left:26,right:26,top:26,bottom:0,borderRadius:'38px 38px 0 0',background:'linear-gradient(180deg,#26335c,#5a5f8a)',overflow:'hidden'}}>
        <div style={{textAlign:'center',color:'#fff',fontFamily:SANS,fontWeight:300,fontSize:110,marginTop:36,...nw}}>7:00</div>
        <div style={{textAlign:'center',color:'#dfe4f2',fontFamily:SANS,fontWeight:700,fontSize:28,...nw}}>火曜日</div>
        {N.map(([w,t,x,c],i)=>{const k=k_(s,at('g3',w)-0.2,0.35);return <div key={i} style={{position:'absolute',left:22,right:22,top:250+i*150,opacity:k,transform:`translateY(${(1-k)*40}px)`,background:'rgba(255,255,255,.94)',borderRadius:24,padding:'16px 22px',color:INK}}>
          <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontWeight:700,fontSize:22,color:GRAY}}><div style={{...nw}}><span style={{display:'inline-block',width:20,height:20,borderRadius:6,background:c,marginRight:10,verticalAlign:'-2px'}}/>発明のお知らせ</div><div style={nw}>{t}</div></div>
          <div style={{fontFamily:SANS,fontWeight:900,fontSize:31,marginTop:6,...nw}}>{x}</div></div>;})}
      </div></div>
  </Full>;};
const Patent:React.FC<{s:number}>=({s})=>{const a=st('g6')-0.15,b=st('g7')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=k_(s,at('g6','空欄')-0.3);const bl=0.5+0.5*Math.sin(s*6)>0.5?1:0.15;const k2=k_(s,at('g6','書く名前')-0.1);
  const row=(l:string,v:any,hot=false)=><div style={{display:'flex',borderBottom:'2px solid #d6d1c4'}}><div style={{width:300,fontFamily:SANS,fontWeight:800,fontSize:38,color:hot?RED:GRAY,padding:'22px 0',...nw}}>{l}</div><div style={{flex:1,fontFamily:SERIF,fontWeight:700,fontSize:46,padding:'16px 20px',border:hot?`5px solid rgba(217,66,59,${k1})`:'5px solid transparent',...nw}}>{v}</div></div>;
  return <Full o={o} bg={'#e9e4da'}>
    <div style={{position:'absolute',left:260,top:60,width:1100,height:800,background:'#fff',boxShadow:'0 20px 60px rgba(0,0,0,.25)',padding:'50px 70px',boxSizing:'border-box',color:INK}}>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,letterSpacing:14,textAlign:'center',...nw}}>特　許　願</div><div style={{height:4,background:INK,margin:'20px 0 10px'}}/>
      {row('発明の名前','新しい電池')}{row('出願の日','2030年代の、ある火曜日')}{row('発明者',<span style={{opacity:bl,color:RED}}>｜</span>,true)}{row('この日の出願','ほかに多数')}
    </div>
    <div style={{position:'absolute',left:1410,top:330,opacity:k1,color:INK}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:76,color:RED,...nw}}>◀ 空欄</div><div style={{opacity:k2,fontFamily:SANS,fontWeight:900,fontSize:46,marginTop:14,lineHeight:1.3}}><div style={nw}>書く名前が</div><div style={nw}>ないから</div></div></div>
  </Full>;};
const Workbook:React.FC<{s:number}>=({s})=>{const a=st('g9')-0.15,b=at('g10','2026年')-0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=k_(s,at('g9','答えは全部')-0.15),k2=k_(s,at('g9','でも')-0.1);const late=k_(s,st('g10')-0.1);
  return <Full o={o} bg={'#e9e4da'}>
    <Head a={<>渡されるのは、{H('答えだけ')}が書いてある問題集</>}/>
    <div style={{position:'absolute',left:200,top:170,width:740,height:680,background:'#fff',boxShadow:'0 20px 50px rgba(0,0,0,.2)',padding:'34px 50px',boxSizing:'border-box',color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:50,...nw}}>答え</div><div style={{height:4,background:INK,margin:'10px 0 20px'}}/>
      {Array.from({length:7},(_,i)=><div key={i} style={{display:'flex',alignItems:'center',height:66}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:GRAY,width:80}}>問{i+1}</div><div style={{height:18,width:300+((i*97)%190),background:'#3b4252',borderRadius:4}}/><div style={{marginLeft:'auto',opacity:k_(s,at('g9','答えは全部')-0.15+i*0.07,0.2),fontFamily:SANS,fontWeight:900,fontSize:46,color:RED}}>○</div></div>)}</div>
    <div style={{position:'absolute',left:980,top:170,width:740,height:680,background:'#fff',boxShadow:'0 20px 50px rgba(0,0,0,.2)',padding:'34px 50px',boxSizing:'border-box',color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:50,...nw}}>解き方</div><div style={{height:4,background:INK,margin:'10px 0 20px'}}/>
      <div style={{opacity:k2,textAlign:'center',marginTop:190,fontFamily:SERIF,fontWeight:700,fontSize:84,color:'#c9c2b2',...nw}}>（白紙）</div></div>
    <div style={{position:'absolute',left:0,right:0,top:650,textAlign:'center',opacity:late}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:GREEN,padding:'6px 40px',...nw}}>これは、もう始まっている</div></div>
  </Full>;};

// ================= 確かさの3色 =================
const Colors:React.FC<{s:number}>=({s})=>{const a=st('h1')-0.3,b=en('h7')+0.7;const o=fo(s,a,b,0.3,0.3);if(o<=0)return null;
  const COL:[string,string,string,[()=>number,string][]][]=[
    ['もう起きたこと',GREEN,'h2',[[()=>at('h2','AIが87年')-0.1,'AIが87年の数学の予想を崩した'],[()=>at('h2','AIの会社')-0.1,'プログラムの8割をAIが書く会社'],[()=>at('h2','AIの物差し')-0.1,'AIの物差しは3.6か月で2倍']]],
    ['本人が、名前と日付つきで予想',YEL,'h3',[[()=>at('h3','2028年')-0.1,'2028年：AIの研究者'],[()=>at('h3','2030年代')-0.1,'2030年代：がんと感染症'],[()=>at('h3','研究の速さ')-0.1,'研究の速さ 2,000倍']]],
    ['このチャンネルの想像',GRAY,'h6',[[()=>at('h6','火曜日')-0.1,'火曜日の1日'],[()=>at('h6','空欄')-0.1,'空欄の発明者'],[()=>at('h6','来なくなる')-0.1,'来なくなる質問']]]];
  const k4=k_(s,st('h4')-0.1),k5=k_(s,st('h5')-0.1),k7=k_(s,st('h7')-0.1),k7b=k_(s,at('h7','でも')-0.1);
  return <Full o={o}>
    <Head a={<>ここまでの未来を、{H('出どころ')}で色分け</>}/>
    <div style={{position:'absolute',left:70,top:150,width:1780,display:'flex',gap:24}}>{COL.map(([t,c,k,items],i)=>{const kk=k_(s,st(k)-0.15);return <div key={i} style={{flex:1,opacity:0.25+0.75*kk,background:'#fff',boxShadow:'0 14px 36px rgba(0,0,0,.14)',height:i===1?600:440,color:INK}}>
      <div style={{background:c,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:t.length>10?34:42,padding:'12px 24px',textAlign:'center',...nw}}>{t}</div>
      <div style={{padding:'16px 24px'}}>{items.map(([tt,x],j)=>{const q2=k_(s,tt(),0.3);return <div key={j} style={{opacity:q2,transform:`translateX(${(1-q2)*-20}px)`,fontFamily:SANS,fontWeight:800,fontSize:33,padding:'24px 0',borderBottom:'2px solid #eee9dd',...nw}}><span style={{color:c,marginRight:10}}>●</span>{x}</div>;})}
        {i===1&&<div style={{marginTop:16}}><div style={{opacity:k4,fontFamily:SANS,fontWeight:800,fontSize:25,color:'#fff',background:'#8a6410',padding:'8px 14px',lineHeight:1.4}}><div style={nw}>注意：予想した人は、AIを売る会社のトップ</div><div style={nw}>大きく言う理由がある、という見方も</div></div>
          <div style={{opacity:k5,fontFamily:SANS,fontWeight:800,fontSize:25,color:'#8a6410',border:'3px solid #8a6410',padding:'6px 14px',marginTop:10,...nw}}>「AI 2027」の著者は、時期を後ろに直した</div></div>}</div></div>;})}</div>
    <div style={{position:'absolute',left:0,right:0,top:772,textAlign:'center',color:INK}}><span style={{opacity:k7,fontFamily:SANS,fontWeight:900,fontSize:52,...nw}}>時期は、ずれるかもしれない。</span><span style={{opacity:k7b,fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',background:GREEN,padding:'4px 24px',marginLeft:14,...nw}}>でも、2026年の予想は当たった</span></div>
  </Full>;};

// ================= 締め：グッドの文の続き／登録／次の動画 =================
const Quote2:React.FC<{s:number}>=({s})=>{const a=st('i2')-0.15,b=st('i6')-0.4;const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const k1=k_(s,st('i3')-0.1,0.5),k2=k_(s,at('i3','私たちに')-0.1,0.5),k3=k_(s,at('i3','従順')-0.15,0.5);const k4=k_(s,at('i4','言うことを')-0.2),k5=k_(s,at('i5','ただし書き')-0.2);const z=1+0.02*cl((s-a)/(b-a));
  return <Full o={o}>
    <div style={{position:'absolute',left:210,top:36,width:1500,transform:`scale(${z})`,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'34px 70px 38px',color:INK,border:'1px solid #e5e1d8',boxSizing:'border-box'}}>
      <div style={{fontFamily:MONO,fontSize:22,color:GRAY,...nw}}>Advances in Computers, Vol. 6 (1965) ― Irving John Good</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:40,lineHeight:1.4,color:'#9aa0a8',marginTop:14,...nw}}>「最初の超知能の機械は、人間が作る必要のある、最後の発明になる。</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,lineHeight:1.5,marginTop:6}}>
        <span style={{opacity:k1,...nw}}><span style={{color:'#fff',background:RED,padding:'0 12px'}}>ただし</span>、その機械が、</span><br/><span style={{opacity:k2,...nw}}>自分を制御するやり方を、私たちに教えてくれるほど、</span><br/><span style={{opacity:k3,...nw}}><span style={{color:RED}}>従順</span>ならば」</span></div>
      <div style={{opacity:k3,fontFamily:TIMES,fontStyle:'italic',fontSize:30,lineHeight:1.35,color:'#4b5563',marginTop:18}}>“… <span style={{color:RED,fontWeight:700,fontStyle:'normal'}}>provided that</span> the machine is docile enough to tell us how to keep it under control.”</div>
    </div>
    <div style={{position:'absolute',left:0,right:0,top:600,textAlign:'center'}}>
      <div style={{opacity:k4,display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',background:'rgba(20,24,32,.88)',padding:'8px 40px',...nw}}>最高の発明になるのは、機械が<span style={{color:'#ffb27a'}}>言うことを聞いてくれた場合だけ</span></div><br/>
      <div style={{opacity:k5,display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:46,color:'#fff',background:RED,padding:'6px 34px',marginTop:12,...nw}}>60年前の予想には、ただし書きがついていた</div></div>
    <Src k={'予測'} t={'I・J・グッド（1965年）の論文より。訳はこのチャンネル'}/>
  </Full>;};
const Outro:React.FC<{s:number}>=({s})=>{const o=fo(s,st('i9')-0.2,st('i11')-0.3,0.3,0.25);const o2=fo(s,st('i11')-0.2,st('i12')-1.0,0.3,0.2);const kb=k_(s,at('i10','チャンネル登録')-0.2);const kp=1+0.04*Math.sin(Math.max(0,s-at('i10','チャンネル登録'))*5)*kb;
  return <>{o>0&&<div style={{position:'absolute',left:'50%',top:TOP+40,transform:'translateX(-50%)',opacity:o,background:'rgba(255,255,255,.97)',boxShadow:'0 20px 60px rgba(0,0,0,.3)',padding:'40px 70px 46px',textAlign:'center',color:INK}}>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:84,...nw}}>超知能の前夜</div>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:GRAY,marginTop:6,...nw}}>この先に予想されている未来を、出どころつきで追いかける</div>
      <div style={{opacity:k_(s,st('i10')-0.1),fontFamily:SANS,fontWeight:800,fontSize:40,marginTop:20,...nw}}>年表の次の札がめくれたら、ここで報告します</div>
      <div style={{opacity:kb,transform:`scale(${kp})`,display:'inline-block',marginTop:22,fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:RED,padding:'10px 60px',borderRadius:50,...nw}}>チャンネル登録</div></div>}
    {o2>0&&<div style={{position:'absolute',left:120,top:TOP+30,opacity:o2,background:'rgba(255,255,255,.97)',boxShadow:'0 20px 60px rgba(0,0,0,.3)',padding:'30px 50px 36px',color:INK,borderLeft:`14px solid ${ORANGE}`}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:36,color:GRAY,...nw}}>次に見るなら</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,lineHeight:1.35,marginTop:6}}><div style={nw}>超知能が生まれた、</div><div style={nw}><span style={{color:RED}}>最初の24時間</span>に、何が起きるのか</div></div></div>}</>;};

// ================= いつも出ている物 =================
// 「もしも」の札（⑤の間ずっと。実際の言葉のカードの間だけ消す）
const Moshimo:React.FC<{s:number}>=({s})=>{const o=fo(s,at('g1','もしも')-0.2,st('g22')-0.9,0.3,0.4)*(1-fo(s,at('g10','2026年')-0.4,at('g12','その感想')-0.3,0.2,0.3));
  return o>0?<Tag k={'もしも'} t={'このチャンネルが描いた、予想の先の1日'} style={{position:'absolute',left:80,bottom:176,opacity:o}}/>:null;};
// 左上の章の札
const CH:[string,string,boolean][]=[['a1','はじめに',false],['b1','① 2027年',true],['d1','② 2028年',true],['e1','③ 知能の爆発',true],['f1','④ 2030年代',true],['g1','⑤ 最後の発明の日',true],['h1','予想の出どころ',false],['i1','最後の問い',false]];
export const chapOf=(s:number):[string,boolean,number]=>{let r:[string,boolean,number]=['',false,0];for(const [k,t,red] of CH){const t0=st(k)-(k==='a1'?0.2:0.6);if(s>=t0)r=[t,red,cl((s-t0)/0.4)];}return r;};
// 右上のカウンター：最後に「？」が 9 → 8 に変わる
export const hudNum=(s:number)=>s>=at('i12','あなた次第')-0.1?'8':s>=st('i12')-0.6?'9':'？';
// 最後のオチ：AIの側からの一言（画面の左上。右側は終了画面の枠のために空ける）
const Last:React.FC<{s:number}>=({s})=>{const a=st('i12')-0.1;if(s<a-1.0)return null;const k1=k_(s,a,0.5),k2=k_(s,at('i12','何がある')-0.1,0.5),k3=k_(s,at('i12','あなた次第')-0.1,0.4);
  return <><AbsoluteFill style={{background:'#000',opacity:fo(s,st('i12')-1.0,st('i12')-0.5,0.12,0.35)}}/>
    <div style={{position:'absolute',left:110,top:170,fontFamily:SERIF,fontWeight:700,color:'#f4f1e6',lineHeight:1.5}}>
      <div style={{opacity:k1,fontSize:66,...nw}}>私たちが、あなたたち人類を</div><div style={{opacity:k2,fontSize:66,...nw}}>超えた先に、何があるかは、</div>
      <div style={{opacity:k3,fontSize:104,color:'#ff6b5e',marginTop:10,...nw}}>あなた次第です。</div></div></>;};
// 3Dの上に重ねる物（章の札・カウンターより下）
export const RestA:React.FC<{s:number,p:Pose}>=({s,p})=><><Labels s={s} p={p}/><Bands s={s}/><Ages s={s}/><MedCards s={s}/><Outro s={s}/></>;
// 全面のカード（章の札・カウンターより上）
export const RestB:React.FC<{s:number}>=({s})=><><Big s={s}/><QCards s={s}/><Check s={s}/><Calc s={s}/><Eighty s={s}/><Twenty s={s}/><Hundred s={s}/><Stairs s={s}/><FourHalf s={s}/><Note27 s={s}/><Fork s={s}/><Quiz s={s}/><Drug s={s}/><Phone s={s}/><Patent s={s}/><Workbook s={s}/><Colors s={s}/><Quote2 s={s}/>
  {/* ⑤の終わり：暗くなってから現実へ */}
  <AbsoluteFill style={{background:'#05070c',opacity:fo(s,st('g21')+2.0,st('g22')-0.9,2.5,0.1)}}/>
  <Moshimo s={s}/><Last s={s}/></>;
