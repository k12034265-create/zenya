// 作りの検査：各行のまん中のコマで、3Dの浮き・めり込み・ちらつき・半透明の重なり・文字のはみ出しを調べる
// 使い方: echo '[[1,45],[2,120]]' | GL=swangle node lintMono.mjs  （2色の図解キットの見本を検査）
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';import fs from 'fs';

const serveUrl=await bundle({entryPoint:path.resolve('src/'+(process.env.ENTRY||'indexMono.ts'))});
const composition=await selectComposition({serveUrl,id:(process.env.COMP||'MonoDemo'),inputProps:{lint:true}});
const a=Number(process.argv[2]||1),b=Number(process.argv[3]||9999);
const CK=JSON.parse(fs.readFileSync('/dev/stdin','utf8')); // [[行,フレーム],...]
const res=[];
for(const [line,f] of CK){if(line<a||line>b)continue;
  await renderStill({serveUrl,composition,frame:f,output:'/tmp/lint_still.jpeg',imageFormat:'jpeg',scale:0.25,inputProps:{lint:true},chromiumOptions:{gl:(process.env.GL||'angle')},
    onBrowserLog:(l)=>{if(l.text.startsWith('[LINT]')){const j=JSON.parse(l.text.slice(6));res.push({line,frame:f,...j});}}});
  process.stderr.write('.');}
fs.writeFileSync('lint_result.json',JSON.stringify(res,null,1));
const seen=new Map();for(const r of res)for(const it of r.items){const key=it.k+'|'+it.d.replace(/中心\([^)]*\)/,'');if(!seen.has(key))seen.set(key,{...it,lines:[]});seen.get(key).lines.push(r.line);}
console.log(`\n問題 ${seen.size} 種類`);for(const v of seen.values())console.log(`[${v.k}] 行${[...new Set(v.lines)].join(',')}  ${v.d}`);
