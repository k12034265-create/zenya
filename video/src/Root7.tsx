import {Composition} from 'remotion';
import {FPS} from './Pilot';
import {Full7,One7,dur7} from './Main7';
export const Root7=()=>(<><Composition id="Full7" component={Full7} durationInFrames={dur7()} fps={FPS} width={1920} height={1080}/>
  <Composition id="Full7S" component={()=><Full7 upto={17}/>} durationInFrames={dur7(17)} fps={FPS} width={1920} height={1080}/>
  <Composition id="One7" component={One7 as any} defaultProps={{i:1}} durationInFrames={900} fps={FPS} width={1920} height={1080}/></>);
