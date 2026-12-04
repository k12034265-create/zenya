import {Composition} from 'remotion';
import {CineK,CK_DUR,ThumbK,ShortK,SHORT_DUR} from './CineK';
export const RootK=()=>(<><Composition id="CineK" component={CineK} durationInFrames={CK_DUR} fps={30} width={1920} height={1080}/><Composition id="ShortK" component={ShortK} durationInFrames={SHORT_DUR} fps={30} width={1080} height={1920}/><Composition id="ThumbK" component={ThumbK} durationInFrames={1} fps={30} width={1920} height={1080}/></>);
