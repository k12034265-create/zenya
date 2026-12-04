import {Composition} from 'remotion';
import {CineK,CK_DUR,ThumbK} from './CineK';
export const RootK=()=>(<><Composition id="CineK" component={CineK} durationInFrames={CK_DUR} fps={30} width={1920} height={1080}/><Composition id="ThumbK" component={ThumbK} durationInFrames={1} fps={30} width={1920} height={1080}/></>);
