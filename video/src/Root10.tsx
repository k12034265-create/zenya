import {Composition} from 'remotion';
import {Cine10,C10_DUR} from './Cine10';
export const Root10=()=>(<><Composition id="Cine10" component={Cine10} durationInFrames={C10_DUR} fps={30} width={1920} height={1080}/></>);
