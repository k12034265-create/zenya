// 使い方: node thumbK.mjs 出力.jpg
import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const out=process.argv[2]||'out/thumbK.jpg';
const serveUrl=await bundle({entryPoint:path.resolve('src/indexK.ts')});
const composition=await selectComposition({serveUrl,id:'ThumbK',inputProps:{v:process.env.V||'A'}});
await renderStill({serveUrl,composition,inputProps:{v:process.env.V||'A'},frame:0,output:out,imageFormat:'jpeg',jpegQuality:92,chromiumOptions:{gl:(process.env.GL||'angle')}});
console.log('ok',out);
