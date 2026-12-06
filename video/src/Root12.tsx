import {Composition} from 'remotion';
import './zfonts';
import {Cine12,C12_DUR} from './Cine12';
export const Root12=()=>(<><Composition id="Cine12" component={Cine12} durationInFrames={C12_DUR} fps={30} width={1920} height={1080}/></>);
