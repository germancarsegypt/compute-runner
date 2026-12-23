import React, {useMemo} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {cameraAt} from '../../rig/camera';
import {CameraRig} from '../../rig/CameraRig';
import {Backdrop, Env, FloorGlow, Ground, RendererSetup, ShadowCaster, Studio} from '../../rig/Lighting';
import {LabelLayer} from '../../rig/Labels';
import {Frame, SeriesTag, Vignette} from '../../rig/Stage';
import {FONT, INK} from '../../rig/constants';
import {useLayout} from '../../rig/layout';
import {CabinFilter} from '../../rig/parts/CabinFilter';
import {scheduleLabels} from '../../rig/schedule';
import {Quality, QualityProvider} from '../../rig/quality';
import {cabinFilterSpec as spec} from './spec';

const PartTitle: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {s, labelMargin} = useLayout();
  const op = interpolate(frame, [12, 32], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 128 * s, right: labelMargin, opacity: op}}>
      <div dir="rtl" style={{fontFamily: FONT, fontWeight: 700, fontSize: 46 * s, color: '#f6f7f9'}}>
        {text}
      </div>
    </div>
  );
};

type SceneProps = {
  quality?: Quality;
  partTitle?: string;
  series?: string;
  labels?: {id: string; text: string; anchor: [number, number, number]; appear: number}[];
};

export const CabinFilterScene: React.FC<SceneProps> = ({quality = 'default', partTitle, series, labels: labelsProp}) => {
  const frame = useCurrentFrame();
  const {w, h} = useLayout();
  const cam = cameraAt(frame, spec.camera, spec.target, spec.fov);
  const labels = useMemo(() => scheduleLabels(labelsProp ?? spec.labels, 4), [labelsProp]);

  const intro = interpolate(frame, [0, 40], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const flow = interpolate(frame, [20, 55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dust = interpolate(frame, [55, 265], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <QualityProvider value={quality}>
      <Frame>
        <ThreeCanvas width={w} height={h} camera={{fov: spec.fov, position: [0, 0, 4.5]}} gl={{antialias: true}}>
          <color attach="background" args={[INK]} />
          <fog attach="fog" args={[INK, 9, 26]} />
          <CameraRig cam={cam} />
          <RendererSetup />
          <Studio />
          <Env />
          <Backdrop opacity={0.8} y={0.5} z={-5} />
          <Ground y={-0.95} />
          <FloorGlow y={-0.93} intensity={0.2} />
          <group position={[-0.85, 0.08 + (1 - intro) * -0.14, 0]} rotation={[0.06, -0.62 + (1 - intro) * -0.4, 0.03]} scale={0.94 + intro * 0.06}>
            <ShadowCaster>
              <CabinFilter frame={frame} flow={flow} dust={dust} />
            </ShadowCaster>
          </group>
        </ThreeCanvas>
        <Vignette />
        <SeriesTag text={series ?? spec.series} />
        <PartTitle text={partTitle ?? spec.part} />
        <LabelLayer labels={labels} cam={cam} frame={frame} />
      </Frame>
    </QualityProvider>
  );
};
