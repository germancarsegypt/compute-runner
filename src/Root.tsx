import React from 'react';
import {Composition} from 'remotion';
import {OilFilterScene} from './scenes/oil-filter/Scene';
import {SparkPlugScene} from './scenes/spark-plug/Scene';
import {sparkPlugSpec} from './scenes/spark-plug/spec';
import {oilFilterSpec} from './scenes/oil-filter/spec';
import {CabinFilterScene} from './scenes/cabin-filter/Scene';
import {cabinFilterSpec} from './scenes/cabin-filter/spec';
import {FPS, H, W} from './rig/constants';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="OilFilterPreview"
      component={OilFilterScene}
      durationInFrames={oilFilterSpec.durationInFrames}
      fps={FPS}
      width={720}
      height={1280}
    />
    <Composition
      id="OilFilter"
      component={OilFilterScene}
      durationInFrames={oilFilterSpec.durationInFrames}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="SparkPlugPreview"
      component={SparkPlugScene}
      durationInFrames={sparkPlugSpec.durationInFrames}
      fps={FPS}
      width={720}
      height={1280}
    />
    <Composition
      id="SparkPlugFlat"
      component={SparkPlugScene}
      defaultProps={{quality: 'flat'}}
      durationInFrames={sparkPlugSpec.durationInFrames}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="OilFilterFlat"
      component={OilFilterScene}
      defaultProps={{quality: 'flat'}}
      durationInFrames={oilFilterSpec.durationInFrames}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="SparkPlug"
      component={SparkPlugScene}
      durationInFrames={sparkPlugSpec.durationInFrames}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="CabinFilterPreview"
      component={CabinFilterScene}
      durationInFrames={cabinFilterSpec.durationInFrames}
      fps={FPS}
      width={720}
      height={1280}
    />
    <Composition
      id="CabinFilter"
      component={CabinFilterScene}
      durationInFrames={cabinFilterSpec.durationInFrames}
      fps={FPS}
      width={W}
      height={H}
    />
    <Composition
      id="CabinFilterFlat"
      component={CabinFilterScene}
      defaultProps={{quality: 'flat'}}
      durationInFrames={cabinFilterSpec.durationInFrames}
      fps={FPS}
      width={W}
      height={H}
    />
  </>
);
