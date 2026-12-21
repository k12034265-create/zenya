// しおりの単体（スライドの隅に置く絵と、形の確認用）。背景は透明。
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Shiori, POSE, mixPose} from './Shiori';

export const ShioriCard: React.FC<{pose?: string; view?: number; tone?: string}> = ({pose = 'rest', view = 0, tone = 'paper'}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const p = pose === 'mix' ? mixPose(POSE.rest, POSE.carry, (f % 30) / 30) : POSE[pose] ?? POSE.rest;
  return (
    <ThreeCanvas width={width} height={height} gl={{alpha: true, preserveDrawingBuffer: true}} camera={{position: [Math.sin(view) * 1.25, 0.38, Math.cos(view) * 1.25], fov: 26}} onCreated={({camera}) => camera.lookAt(0, 0.22, 0)}>
      <ambientLight intensity={0.85} color="#fff4e6" />
      <directionalLight position={[1.5, 2.5, 2]} intensity={1.6} color="#ffe9cc" />
      <directionalLight position={[-2, 1, -1]} intensity={0.35} color="#cfe0ff" />
      <Shiori at={[0, 0, 0]} h={0.45} pose={p} shadow={0.22} tone={tone} />
    </ThreeCanvas>
  );
};
