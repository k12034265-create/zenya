import {Composition} from 'remotion';
import {CineV,VS_DUR} from './CineV';
import {ThumbV13} from './ThumbV13';
export const RootV=()=>(<>
  <Composition id="CineV" component={CineV} durationInFrames={VS_DUR} fps={30} width={1920} height={1080}/>
  {[1,2,3].map(v=><Composition key={v} id={`ThumbV13v${v}`} component={ThumbV13 as any} defaultProps={{v}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
</>);
