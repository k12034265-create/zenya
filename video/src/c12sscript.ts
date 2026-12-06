import DURS from './c12sdur.json';
export const FPS=30;export const GAP=8;export const LEAD=0.3;
// 12本目A 冒頭30秒版（黒背景・光の線）。[key, 字幕, 読み(nullなら字幕のまま), 前の間]
export type Ln=[string,string,string|null,number];
export const LINES:Ln[]=[
  ["s1","超知能まで、あと12か月。","超知能まで、あと、12ヶ月。",0],
  ["s2","AIの進化が、2倍速になりました。","AIの進化が、にばいそくに、なりました。",0.1],
  ["s3","理由は、AIが、AIの研究を手伝い始めたから。",null,0],
  ["s4","作り話ではありません。外の団体METRの、11月5日の報告書です。","作り話ではありません。外の団体、メーターの、11月5日の報告書です。",0.1],
  ["s5","あなたの来年の手帳。そのどこかに、答えの日付があります。",null,0.1],
  ["s6","来年の春、夏、秋、冬に、何が起きるのか。",null,0],
  ["s7","最後の冬が、一番やっかいです。",null,0.1],
];
export const T=LINES.map(l=>l[1]);export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>KI[l[0]]=i);
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.163+0.87));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const CS_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+1.2)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+k);return st(k)+dur(k)*(p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
