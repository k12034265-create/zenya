import {Composition} from 'remotion';
import {CineK,CK_DUR} from './CineK';
export const RootK=()=>(<><Composition id="CineK" component={CineK} durationInFrames={CK_DUR} fps={30} width={1920} height={1080}/></>);
