import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const serveUrl=await bundle({entryPoint:path.resolve('src/indexT15.ts')});
const composition=await selectComposition({serveUrl,id:'Thumb15'});
await renderStill({serveUrl,composition,frame:0,output:process.argv[2],imageFormat:'png',chromiumOptions:{gl:'swangle'}});
console.log('ok');
