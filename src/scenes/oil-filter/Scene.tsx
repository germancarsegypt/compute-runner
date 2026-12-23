import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {cameraAt} from '../../rig/camera';
import {CameraRig} from '../../rig/CameraRig';
import {Backdrop, Env, FloorGlow, Ground, RendererSetup, ShadowCaster, Studio} from '../../rig/Lighting';
import {LabelLayer} from '../../rig/Labels';
import {FlowParticles} from '../../rig/Particles';
import {Frame, SeriesTag, Vignette} from '../../rig/Stage';
import {FONT, INK} from '../../rig/constants';
import {useLayout} from '../../rig/layout';
import {OilFilter} from '../../rig/parts/OilFilter';
import {scheduleLabels} from '../../rig/schedule';
import {Quality, QualityProvider} from '../../rig/quality';
import {oilFilterSpec as spec} from './spec';

const PartTitle: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {s, labelMargin} = useLayout();
  const op = interpolate(frame, [14, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 128 * s, right: labelMargin, opacity: op}}>
      <div dir="rtl" style={{fontFamily: FONT, fontWeight: 700, fontSize: 46 * s, color: '#f6f7f9', letterSpacing: -0.4}}>
        {text}
      </div>
    </div>
  );
};

const Caption: React.FC<{text: string; appear: number}> = ({text, appear}) => {
  const frame = useCurrentFrame();
  const {s, h, labelMargin} = useLayout();
  const op = interpolate(frame, [appear, appear + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: h - 300 * s, right: labelMargin, opacity: op * 0.92}}>
      <div dir="rtl" style={{fontFamily: FONT, fontWeight: 500, fontSize: 30 * s, color: '#cfd6df'}}>
        {text}
      </div>
    </div>
  );
};

export const OilFilterScene: React.FC<{quality?: Quality}> = ({quality = 'default'}) => {
  const frame = useCurrentFrame();
  const {w, h} = useLayout();
  const cam = cameraAt(frame, spec.camera, spec.target, spec.fov);
  const labels = useMemo(() => scheduleLabels(spec.labels, 4), []);

  const intro = interpolate(frame, [0, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const cut = interpolate(frame, [52, 122], [1.75, 0.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <QualityProvider value={quality}>
    <Frame>
      <ThreeCanvas width={w} height={h} camera={{fov: spec.fov, position: [0, 0, 8]}} gl={{antialias: true}}>
        <color attach="background" args={[INK]} />
        <fog attach="fog" args={[INK, 8, 24]} />
        <CameraRig cam={cam} />
        <RendererSetup />
        <Studio />
        <Env />
        <Backdrop opacity={0.85} y={0.35} z={-5} />
        <Ground y={-1.15} />
        <FloorGlow y={-1.14} intensity={0.30} />
        <group
          position={[0, (1 - intro) * -0.14, 0]}
          rotation={[0, (1 - intro) * -0.5, 0]}
          scale={0.94 + intro * 0.06}
        >
          <ShadowCaster>
            <OilFilter cut={cut} />
          </ShadowCaster>
        </group>
        <FlowParticles frame={frame} start={64} count={190} speed={1.05} size={0.032} />
      </ThreeCanvas>
      <Vignette />
      <SeriesTag text={spec.series} />
      <PartTitle text={spec.part} />
      <Caption text="يِدْخُل وَسِخ ويِخْرُج نَضِيف" appear={72} />
      <LabelLayer labels={labels} cam={cam} frame={frame} />
    </Frame>
    </QualityProvider>
  );
};
