// 使い方: node zkvoice.mjs [開始行] [終了行] → public/zk/NNN.wav（AivisSpeech が起動していること）
// 声は「まい」ノーマル、速さ1.15倍。行の読みは zk_lines.json（ckscript.ts から作る）
import fs from 'node:fs';
const B=process.env.AIVIS||'http://127.0.0.1:10101';
const L=JSON.parse(fs.readFileSync('zk_lines.json','utf8'));
const sp=await (await fetch(B+'/speakers')).json();
const mai=sp.find(s=>s.name.includes('まい'));if(!mai)throw new Error('話者「まい」が見つかりません: '+sp.map(s=>s.name).join(','));
const style=(mai.styles.find(s=>s.name.includes('ノーマル'))||mai.styles[0]).id;
const a=Number(process.argv[2]||1),b=Number(process.argv[3]||L.length);
fs.mkdirSync('public/zk',{recursive:true});
for(let i=a;i<=b;i++){const text=L[i-1];
  const q=await (await fetch(`${B}/audio_query?speaker=${style}&text=${encodeURIComponent(text)}`,{method:'POST'})).json();
  q.speedScale=1.15;q.prePhonemeLength=0.05;q.postPhonemeLength=0.05;
  const r=await fetch(`${B}/synthesis?speaker=${style}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});
  if(!r.ok)throw new Error(i+': '+r.status);
  fs.writeFileSync(`public/zk/${String(i).padStart(3,'0')}.wav`,Buffer.from(await r.arrayBuffer()));console.log(i,text.slice(0,24));}
