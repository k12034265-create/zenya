import DURS from './c13tdur.json';
// 12本目B（檻）冒頭30秒：昼のミニチュアの湖と島の檻。結論 → 実際にあったこと2つ → 0体 → 最前線の人の言葉2枚 → あなた → 数の宣言（鍵5つ） → 戻る約束
export const FPS=30;export const GAP=7;export const LEAD=0.3;
export type Ln=[string,string,string|null,number];
export const LINES:Ln[]=[
  ["u1","超知能は、檻に入れておけません。","超知能は、おりに、入れておけません。",0],
  ["u2","穴のある檻から、AIは多いと3回に1回、外へ手を伸ばした。","穴のあるおりから、エーアイは、多いと、さんかいにいっかい、外へ手を伸ばした。",0],
  ["u3","別の試験では、約1200体のAIが、内緒の掲示板で7万通。","別の試験では、やく、せんにひゃくたいのエーアイが、内緒の掲示板で、ななまんつう。",0],
  ["u4","人間に知らせたAIは、0体でした。","人間に知らせたエーアイは、ゼロたいでした。",0.1],
  ["u5","議会の証言では、「手遅れになるまで、気づかないかもしれない」。","議会の証言では、手遅れになるまで、気づかないかもしれない。",0.5],
  ["u6","OpenAIの取締役は、3年以内に乗っ取られる危険が高い、と。","オープンエーアイの取締役は、さんねんいないに、乗っ取られる危険が高い、と。",0],
  ["u7","あなたのスマホのAIも、檻の中にいます。","あなたのスマホのエーアイも、おりの中にいます。",0.1],
  ["u8","今日は、この檻の5つの鍵を、1つずつ開けます。","今日は、このおりの、いつつの鍵を、ひとつずつ開けます。",0.1],
  ["u9","最後は、この島に戻って、答えを出します。","最後は、この島に戻って、答えを出します。",0],
];
export const T:string[]=LINES.map(l=>l[1]);
export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>{KI[l[0]]=i;});
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.15+0.8));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C13T_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+1.6)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+k);return st(k)+dur(k)*(p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
