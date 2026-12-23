import React, {useMemo} from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {cameraAt, projectPoint} from '../../rig/camera';
import {CameraRig} from '../../rig/CameraRig';
import {Backdrop, Env, FloorGlow, Ground, RendererSetup, ShadowCaster, Studio} from '../../rig/Lighting';
import {LabelLayer} from '../../rig/Labels';
import {Frame, SeriesTag, Vignette} from '../../rig/Stage';
import {FONT, INK} from '../../rig/constants';
import {useLayout} from '../../rig/layout';
import {SparkPlug} from '../../rig/parts/SparkPlug';
import {scheduleLabels} from '../../rig/schedule';
import {Quality, QualityProvider} from '../../rig/quality';
import {sparkPlugSpec as spec} from './spec';

const PartTitle: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {s, labelMargin} = useLayout();
  const op = interpolate(frame, [14, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 128 * s, right: labelMargin, opacity: op}}>
      <div dir="rtl" style={{fontFamily: FONT, fontWeight: 700, fontSize: 46 * s, color: '#f6f7f9'}}>
        {text}
      </div>
    </div>
  );
};

export const SparkPlugScene: React.FC<{quality?: Quality}> = ({quality = 'default'}) => {
  const frame = useCurrentFrame();
  const {w, h, s} = useLayout();
  const cam = cameraAt(frame, spec.camera, spec.target, spec.fov);
  const labels = useMemo(() => scheduleLabels(spec.labels, 4), []);

  const intro = interpolate(frame, [0, 45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  // spark fires every 45 frames from frame 60
  const cycle = ((frame - 60) % 45 + 45) % 45;
  const spark = frame < 60 ? 0 : Math.max(0, 1 - cycle / 7) * (0.82 + 0.18 * Math.sin(frame * 2.7));

  const sparkAt = projectPoint([0.0, -0.552, 0], cam, w, h);
  const k = w / 720;

  return (
    <QualityProvider value={quality}>
    <Frame>
      <ThreeCanvas width={w} height={h} camera={{fov: spec.fov, position: [0, 0, 6.4]}} gl={{antialias: true}}>
        <color attach="background" args={[INK]} />
        <fog attach="fog" args={[INK, 8, 24]} />
        <CameraRig cam={cam} />
        <RendererSetup />
        <Studio />
        <Env />
        <Backdrop opacity={0.8} y={0.6} z={-5} />
        <Ground y={-1.12} />
        <FloorGlow y={-1.05} intensity={0.22} />
        <group
          position={[0, (1 - intro) * -0.18, 0]}
          rotation={[0, (1 - intro) * -0.6, 0.05]}
          scale={0.95 + intro * 0.05}
        >
          <ShadowCaster>
            <SparkPlug spark={spark} />
          </ShadowCaster>
        </group>
      </ThreeCanvas>
      <Vignette />
      <SeriesTag text={spec.series} />
      <PartTitle text={spec.part} />
      {spark > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: sparkAt.x - 78 * k,
            top: sparkAt.y - 78 * k,
            width: 156 * k,
            height: 156 * k,
            background:
              'radial-gradient(circle, rgba(240,248,255,0.9) 0%, rgba(170,205,255,0.35) 24%, rgba(70,120,230,0.12) 48%, rgba(0,0,0,0) 72%)',
            opacity: Math.min(1, spark * 0.7),
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}
      <LabelLayer labels={labels} cam={cam} frame={frame} />
    </Frame>
    </QualityProvider>
  );
};
