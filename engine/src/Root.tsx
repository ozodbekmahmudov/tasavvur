import React from 'react';
import {Composition} from 'remotion';
import {Video, VIDEO_TOTAL} from './video/Video';
import {Cover} from './video/Cover';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Video" component={Video} width={1080} height={1920} fps={30} durationInFrames={VIDEO_TOTAL} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
