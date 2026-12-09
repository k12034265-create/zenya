import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const serveUrl=await bundle({entryPoint:path.resolve('src/indexT18.ts')});
const composition=await selectComposition({serveUrl,id:'Thumb18'});
await renderStill({serveUrl,composition,frame:0,output:process.argv[2],imageFormat:'png',scale:2,chromiumOptions:{gl:'swangle'}});
console.log('ok');
