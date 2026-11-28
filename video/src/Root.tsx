import {Composition} from 'remotion';
import scenes from './scenes.json';
import {Pilot, FPS, GAP, frames} from './Pilot';
import {Full, TAIL} from './Ep';
export const Root=()=>{
  const op=scenes.filter((s:any)=>s.i<=8).reduce((a:number,s:any)=>a+frames(s.dur)+GAP,0)+20;
  const total=scenes.reduce((a:number,s:any)=>a+frames(s.dur)+GAP,0)+TAIL;
  return <><Composition id="Pilot" component={Pilot} durationInFrames={op} fps={FPS} width={1920} height={1080}/>
  <Composition id="Full" component={Full} durationInFrames={total} fps={FPS} width={1920} height={1080}/></>;
};
