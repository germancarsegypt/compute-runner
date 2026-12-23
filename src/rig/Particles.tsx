import React, {useMemo} from 'react';
import {interpolate} from 'remotion';
import * as THREE from 'three';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export type FlowPoint = {x: number; y: number; z: number; clean: number};

/** Generic oil-flow path through a spin-on filter: down the outside, inward through the media, up the centre tube, out. */
export const filterFlowPath = (u: number, ang: number, y0: number): FlowPoint => {
  const cx = Math.cos(ang);
  const cz = Math.sin(ang);
  const rOuter = 0.97;
  const rTube = 0.14;
  if (u < 0.3) {
    const t = u / 0.3;
    const y = 1.06 - (1.06 - y0) * t;
    return {x: rOuter * cx, y, z: rOuter * cz, clean: 0};
  }
  if (u < 0.55) {
    const t = (u - 0.3) / 0.25;
    const r = rOuter + (rTube - rOuter) * t;
    return {x: r * cx, y: y0, z: r * cz, clean: clamp01((0.98 - r) / 0.6)};
  }
  if (u < 0.92) {
    const t = (u - 0.55) / 0.37;
    const y = y0 + (1.2 - y0) * t;
    return {x: rTube * cx, y, z: rTube * cz, clean: 1};
  }
  const t = (u - 0.92) / 0.08;
  return {x: rTube * cx, y: 1.2 + 0.6 * t, z: rTube * cz, clean: 1};
};

export const FlowParticles: React.FC<{
  frame: number;
  start: number;
  count?: number;
  speed?: number;
  size?: number;
  path?: (u: number, ang: number, y0: number) => FlowPoint;
  dirty?: string;
  clean?: string;
}> = ({frame, start, count = 150, speed = 0.9, size = 0.038, path = filterFlowPath, dirty = '#6b4a1f', clean = '#e8912a'}) => {
  const opacity = interpolate(frame, [start, start + 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const {positions, colors} = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cDirty = new THREE.Color(dirty);
    const cClean = new THREE.Color(clean);
    const travel = ((frame - start) / 38) * speed;
    for (let i = 0; i < count; i++) {
      const seed = i / count;
      const u = (((seed * 3.1 + travel) % 1) + 1) % 1;
      const ang = (i * 2.399) % (Math.PI * 2);
      const y0 = -0.45 + (((i * 37) % 100) / 100) * 0.9;
      const p = path(u, ang, y0);
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
      const c = cDirty.clone().lerp(cClean, p.clean);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return {positions: pos, colors: col};
  }, [frame, start, count, speed, path, dirty, clean]);

  if (opacity <= 0.001) return null;

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        vertexColors
        transparent
        opacity={opacity}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
