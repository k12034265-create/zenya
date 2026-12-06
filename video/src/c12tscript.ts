import DURS from './c12tdur.json';
export const FPS=30;export const GAP=7;export const LEAD=0.3;
// 12本目A 冒頭30秒（昼のミニチュアの町＋広場の巨大カレンダー）。[key, 字幕, 読み, 前の間]
export type Ln=[string,string,string|null,number];
export const LINES:Ln[]=[
  ["t1","超知能まで、あと12か月。","超知能まで、あと、12ヶ月。",0],
  ["t2","言っているのは、AIの最前線の人たちです。","言っているのは、エーアイの最前線の人たちです。",0],
  ["t3","ある研究者は、人間を超えるAI研究者を、2027年5月と予想。","ある研究者は、人間を超えるエーアイ研究者を、2027年5月と予想。",0],
  ["t4","OpenAIの取締役は、半年から1年でも、AIに乗っ取られる危険がある、と。","オープンエーアイの取締役は、半年から1年でも、エーアイに乗っ取られる危険がある、と。",0],
  ["t5","理由は、AIの進化が、2倍速になったから。","理由は、エーアイの進化が、にばいそくに、なったから。",0],
  ["t6","今日は、このカレンダーを、1か月ずつ、12枚めくります。","今日は、このカレンダーを、いっかげつずつ、じゅうにまい、めくります。",0.1],
  ["t7","そして最後の12月に、この広場へ戻ってきます。","そして最後の、じゅうにがつに、この広場へ戻ってきます。",0],
];
export const T=LINES.map(l=>l[1]);export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>KI[l[0]]=i);
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.15+0.87));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const CT_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+1.4)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+k);return st(k)+dur(k)*(p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
