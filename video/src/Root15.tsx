import {Composition} from 'remotion';
import {Cine15,Cine15Check,C15_DUR,C15_CK} from './Cine15';
export const Root15=()=>(<><Composition id="Cine15" component={Cine15} durationInFrames={C15_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="Cine15Check" component={Cine15Check} durationInFrames={C15_CK.length} fps={30} width={1920} height={1080}/></>);
