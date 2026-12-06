// 使い方: node z12tdur.mjs  → public/z12t/NNN.wav の長さを src/c12tdur.json に書く
import fs from 'node:fs';
const out=[];for(let i=1;;i++){const f=`public/z12t/${String(i).padStart(3,'0')}.wav`;if(!fs.existsSync(f))break;const b=fs.readFileSync(f);
  let p=12,rate=0,data=0;while(p<b.length-8){const id=b.toString('ascii',p,p+4),sz=b.readUInt32LE(p+4);if(id==='fmt ')rate=b.readUInt32LE(p+16);if(id==='data'){data=sz;break;}p+=8+sz+(sz%2);}
  out.push(Math.round(data/rate*1000)/1000);}
fs.writeFileSync('src/c12tdur.json',JSON.stringify(out));console.log(out.length,'lines',out.reduce((a,b)=>a+b,0).toFixed(1),'sec');
