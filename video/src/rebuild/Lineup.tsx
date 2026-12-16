// 部品の作り直しの前後を見比べる並べ（2026-12-16）。同じカメラ・同じ光で部品を横に並べる
import React from 'react';
import {Composition,AbsoluteFill} from 'remotion';
import {DioStage} from '../dio/DioStage';
import {Tree,Pine,Bush} from '../TownKit';
import {StreetTree,Ginkgo,Maple,Sakura} from '../NatureKit';

const Trees:React.FC=()=><DioStage time="day" cam={[0,1.6,7.2]} look={[0,0.7,0]} fov={34} tag="lineup-trees" ground="#a9cd8c">
  <Tree at={[-3.3,0,0]} s={1.25} seed={1}/>
  <Pine at={[-2.1,0,0]} s={1.25}/>
  <Bush at={[-1.15,0,0.6]} s={1.6} seed={2}/>
  <StreetTree at={[-0.2,0,0]} s={1.25}/>
  <Ginkgo at={[0.95,0,0]} s={1.25}/>
  <Maple at={[2.15,0,0]} s={1.25}/>
  <Sakura at={[3.4,0,0]} s={1.15} seed={3}/>
</DioStage>;

export const RootRebuild:React.FC=()=><>
  <Composition id="LineTrees" component={Trees} durationInFrames={30} fps={30} width={1600} height={700}/>
</>;
