import {Composition} from 'remotion';
import {Cine8,Cine8Check,C8_DUR,C8_CHECK,Thumb8,Thumb8B} from './Cine8';
export const Root8=()=>(<><Composition id="Cine8" component={Cine8} durationInFrames={C8_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="Cine8Check" component={Cine8Check} durationInFrames={C8_CHECK} fps={30} width={1920} height={1080}/>  {[1,2].map(v=><Composition key={'b'+v} id={`Thumb8B${v}`} component={()=><Thumb8B v={v}/>} durationInFrames={1} fps={30} width={1920} height={1080}/>)}{[1,2,3].map(v=><Composition key={v} id={`Thumb8v${v}`} component={()=><Thumb8 v={v}/>} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>);
