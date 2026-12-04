import {CoreDemo} from './CoreDemo';
import {Composition} from 'remotion';
import {Cine9,Cine9Check,C9_DUR,C9_CHECK} from './Cine9';
export const Root9=()=>(<><Composition id="Cine9" component={Cine9} durationInFrames={C9_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="CoreDemo" component={CoreDemo} durationInFrames={450} fps={30} width={1280} height={720}/>
  <Composition id="Cine9Check" component={Cine9Check} durationInFrames={C9_CHECK} fps={30} width={1920} height={1080}/></>);
