import {Composition} from 'remotion';
import {Cine10,C10_DUR} from './Cine10';
import {Short10,SHORT10_DUR} from './Short10';
import {Thumb10} from './Thumb10';
export const Root10=()=>(<><Composition id="Cine10" component={Cine10} durationInFrames={C10_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="Short10" component={Short10} durationInFrames={SHORT10_DUR} fps={30} width={1080} height={1920}/>
  <Composition id="Thumb10" component={Thumb10} durationInFrames={1} fps={30} width={1280} height={720}/></>);
