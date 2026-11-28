import {Composition} from 'remotion';
import scenes from './scenes.json';
import {Pilot, FPS, GAP, frames} from './Pilot';
export const Root=()=>{
  const total=scenes.reduce((a,s)=>a+frames(s.dur)+GAP,0)+20;
  return <Composition id="Pilot" component={Pilot} durationInFrames={total} fps={FPS} width={1920} height={1080}/>;
};
