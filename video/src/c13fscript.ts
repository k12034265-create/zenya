import LINES_J from './b13lines.json';
import META_J from './b13meta.json';
import DURS from './c13fdur.json';
// 12本目B（檻）全編：行のタイミング。[key, 字幕, 読み, 前の間]
export const FPS=30;export const GAP=8;export const LEAD=0.3;
export type Ln=[string,string,string,number];
export const LINES=LINES_J as Ln[];
export type Meta={sec:string,note:string,enq:string,src:string,est:string,moshi:boolean};
export const META=META_J as Meta[];
export const T:string[]=LINES.map(l=>l[1]);
export const N=LINES.length;
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,LINES[i][2].length*0.14+0.8));
// 間：章の頭・クイズの3秒・ヒヤッとの無音
const EXTRA:{[i:number]:number}={73:3.6,110:1.0,177:0.9,233:1.2};
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=(LINES[i][3]||0)+(EXTRA[i]||0);ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C13F_DUR=Math.round((ST[N-1]+DUR[N-1]+3.0)*FPS);
export const st=(i:number)=>ST[i];export const en=(i:number)=>ST[i]+DUR[i];
export const at=(i:number,sub:string)=>{const t=T[i];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+i);return st(i)+DUR[i]*(p/t.length);};
export const lineAt=(s:number)=>{let i=0;while(i<N-1&&s>=ST[i+1]-0.15)i++;return i;};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
// 鍵が開く行（章の終わり）。5つ目は開かない
export const OPEN_AT=[41,90,121,171];
export const openT=(k:number)=>k<OPEN_AT.length?at(OPEN_AT[k],'開きました')-0.2:1e9;
export const keysLeft=(s:number)=>5-OPEN_AT.filter((_,k)=>s>=openT(k)+0.5).length;
