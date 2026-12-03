import {Composition} from 'remotion';
import {Cine8,Cine8Check,C8_DUR,C8_CHECK} from './Cine8';
export const Root8=()=>(<><Composition id="Cine8" component={Cine8} durationInFrames={C8_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="Cine8Check" component={Cine8Check} durationInFrames={C8_CHECK} fps={30} width={1920} height={1080}/></>);
