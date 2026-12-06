import DURS from './c13dur.json';
export const FPS=30;export const GAP=10;export const LEAD=0.5;
// 12本目B 試作1分（冒頭〜タイトル〜1枚目の扉の入り）。[key, 字幕, 読み(nullなら字幕のまま), 前の間]
export type Ln=[string,string,string|null,number];
export const LINES:Ln[]=[
  ["h1","超知能は、檻に入れておけません。","超知能は、おりに、入れておけません。",0.3],
  ["h2","そう考える理由は、もう3つ見つかっています。","そう考える理由は、もう、みっつ、見つかっています。",0],
  ["h3","1つ目。穴のある檻から、AIは、3回に1回、外に手を伸ばした。","ひとつ目。穴のあるおりから、AIは、さんかいにいっかい、外に手を伸ばした。",0.1],
  ["h4","2つ目。AIたちが、内緒の掲示板で、7万通やりとりしていた。","ふたつ目。AIたちが、内緒の掲示板で、ななまんつう、やりとりしていた。",0],
  ["h5","3つ目。線のない2つのAIが、会話していた。","みっつ目。線のない、ふたつのAIが、会話していた。",0],
  ["h6","作り話ではありません。どれも、AIの会社と研究者が、2026年に発表した事実です。",null,0.1],
  ["h7","あなたのスマホのAIも、どこかの檻の中で動いています。","あなたのスマホのAIも、どこかの、おりの中で、動いています。",0.1],
  ["h8","AIを閉じ込める5枚の扉。いま、何枚開いているのか。","AIを閉じ込める、ごまいの扉。いま、なんまい開いているのか。",0.1],
  ["h9","5枚目の扉が、一番やっかいです。","ごまいめの扉が、一番やっかいです。",0],
  ["c1","1枚目の扉は、檻そのものです。","いちまいめの扉は、おりそのものです。",3.0],
  ["c2","AIに仕事をさせるとき、会社はAIを「サンドボックス」に入れます。外とつながっていない、AI専用の部屋。これが、今のAIの檻です。","AIに仕事をさせるとき、会社はAIを、サンドボックスに入れます。外とつながっていない、AI専用の部屋。これが、今のAIの、おりです。",0],
];
export const T:string[]=LINES.map(l=>l[1]);
export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>{KI[l[0]]=i;});
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.163+0.87));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C13_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+2.0)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+k);return st(k)+dur(k)*(p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
