// 新しく作った部品が、既存の部品と同じ名前・似た名前でないかを調べる。
// 使い方: node tools/kit_dupe_check.mjs src/ArenaKit.tsx   （0件ならOK。出たら既存を使えないか確認する）
import fs from 'fs';import path from 'path';
const target=process.argv.slice(2);if(!target.length){console.log('使い方: node tools/kit_dupe_check.mjs <ファイル>...');process.exit(2);}
const dir='src';const all={};
for(const f of fs.readdirSync(dir).filter(x=>x.endsWith('.tsx'))){const t=fs.readFileSync(path.join(dir,f),'utf8');
  for(const m of t.matchAll(/^export const ([A-Z][A-Za-z0-9_]*)\s*[:=]/gm))(all[m[1]]??=[]).push(f);}
let n=0;
for(const tf of target){const base=path.basename(tf);const t=fs.readFileSync(tf,'utf8');
  for(const m of t.matchAll(/^export const ([A-Z][A-Za-z0-9_]*)\s*[:=]/gm)){const name=m[1];
    const same=(all[name]||[]).filter(f=>f!==base);
    const like=Object.keys(all).filter(o=>o!==name&&all[o].some(f=>f!==base)&&(o.toLowerCase().includes(name.toLowerCase())||name.toLowerCase().includes(o.toLowerCase()))&&Math.min(o.length,name.length)>=4);
    if(same.length){n++;console.log(`[同名] ${name}（${base}）は ${same.join(', ')} にもある。既存を使うか、作る理由を書く`);}
    else if(like.length){n++;console.log(`[似た名前] ${name}（${base}）は ${like.slice(0,4).map(o=>o+'('+all[o][0]+')').join(', ')} に似ている。既存で足りないか確認`);}}}
console.log(`重なりの疑い ${n} 件`);process.exit(n?1:0);
