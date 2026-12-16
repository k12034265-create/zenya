// lines.ts から声の job_full.json を作る（読み替えつき）
import fs from 'node:fs';
const src=fs.readFileSync(new URL('./lines.ts',import.meta.url),'utf8');
const m=src.match(/export const LINES:Line\[\]=\[([\s\S]*)\];/);
const objs=[...m[1].matchAll(/\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}/g)].map(x=>x[0]).filter(s=>/text:'/.test(s));
const get=(s,k)=>{const r=s.match(new RegExp(k+":'([^']*)'"));return r?r[1]:null;};
const R=[[/OpenAI/g,'オープンエーアイ'],[/ChatGPT/g,'チャットジーピーティー'],[/Gemini/g,'ジェミニ'],[/METR/g,'メーター'],[/Mac/g,'マック'],[/AI/g,'エーアイ'],[/(\d+(?:\.\d+)?)%/g,'$1パーセント'],[/Esc/g,'エスケープ'],[/CLTR/g,'シーエルティーアール'],[/CNAS/g,'シーナス'],[/FBI/g,'エフビーアイ'],[/Gmail/g,'ジーメール'],[/4万3,000/g,'4万3千'],[/5,300/g,'5千3百']];
const lines=objs.map(s=>{let t=get(s,'tts')||get(s,'text');for(const [a,b] of R)t=t.replace(a,b);return t;});
const ch=[];objs.forEach((s,i)=>{if(/ch:true/.test(s))ch.push(i+1);});
const job={speaker:'まい',style:'ノーマル',params:{speedScale:1.15,intonationScale:1.2,tempoDynamicsScale:1.15},chapters:ch,lines};
fs.writeFileSync(new URL('./job_full.json',import.meta.url),JSON.stringify(job,null,1));
console.log(lines.length,'行',ch);
