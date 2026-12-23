// 大自然の映像の bundle を作る（フォントも素材も使わないので public は空）
import {bundle} from '@remotion/bundler'; import fs from 'fs'; import path from 'path';
const out = process.argv[2] || '/tmp/nat/bundle'; const pub = '/tmp/nat/emptypub'; fs.mkdirSync(pub, {recursive: true});
fs.rmSync(out, {recursive: true, force: true});
await bundle({entryPoint: path.resolve('src/indexNature.tsx'), outDir: out, publicDir: pub});
console.log('bundle', out);
