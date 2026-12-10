import {Composition} from 'remotion';
import {Ep19Proto2,P2_DUR} from './Ep19Proto2';
import {ShortEp19,SHORT19_DUR,ShortBG,ShortEnd} from './ShortEp19';
import {Thumb19} from './Thumb19';
export const RootEp19=()=>(<><Composition id="Ep19Proto" component={Ep19Proto2} durationInFrames={P2_DUR} fps={30} width={1920} height={1080}/>{['A','B'].map(v=><Composition key={v} id={'Thumb19'+v} component={Thumb19} defaultProps={{v}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}<Composition id="ShortEp19" component={ShortEp19} durationInFrames={SHORT19_DUR} fps={30} width={1080} height={1920}/><Composition id="ShortBG" component={ShortBG} durationInFrames={1} fps={30} width={1080} height={1920}/><Composition id="ShortEnd" component={ShortEnd} durationInFrames={1} fps={30} width={1080} height={1920}/></>);
