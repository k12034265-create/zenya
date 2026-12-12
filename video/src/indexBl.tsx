import React from 'react';
import {Composition,registerRoot} from 'remotion';
import scenes from './scenes.json';
import {GAP,frames,FPS} from './Pilot';
import {Full,TAIL} from './Main';
import {BlCity,BL_DUR} from './BlCity';
import {BlCatalog} from './BlCatalog';
const open=(scenes as any[]).filter(s=>s.i<=8&&s.i!==7).reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL;
const R:React.FC=()=><>
  <Composition id="BlCity" component={BlCity} durationInFrames={BL_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="BlCatalog" component={BlCatalog} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="OpenBl" component={Full} defaultProps={{upto:8}} durationInFrames={open} fps={FPS} width={1920} height={1080}/>
</>;
registerRoot(R);
