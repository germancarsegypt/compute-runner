import React, {useMemo} from 'react';
import * as THREE from 'three';
import * as M from '../materials';

const W = 1.86; // media width
const H = 1.02; // media height
const DEPTH = 0.22; // pleat depth
const PLEATS = 15;
const BAR = 0.11; // frame bar thickness
const FRAME_D = 0.30;

/** Deterministic pseudo-random so every rendered frame matches. */
const rnd = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Accordion filter paper: a folded sheet, pleats running top to bottom. */
const pleatGeometry = () => {
  const seg = PLEATS * 2;
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const clean = new THREE.Color('#e9e3d3');
  const soiled = new THREE.Color('#9a8f79');
  for (let i = 0; i <= seg; i++) {
    const x = -W / 2 + (i / seg) * W;
    const z = i % 2 === 0 ? DEPTH / 2 : -DEPTH / 2;
    // the fold that faces the incoming air carries the dust
    const c = i % 2 === 0 ? soiled.clone().lerp(clean, 0.45) : clean;
    pos.push(x, -H / 2, z, x, H / 2, z);
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
  }
  for (let i = 0; i < seg; i++) {
    const b0 = i * 2;
    const t0 = i * 2 + 1;
    const b1 = (i + 1) * 2;
    const t1 = (i + 1) * 2 + 1;
    idx.push(b0, t0, t1, b0, t1, b1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/**
 * Cabin (pollen) filter: pleated paper panel inside a plastic frame.
 * Air crosses the pleats from front to back; dust is trapped on the upstream face.
 * Generic construction, not a specific product.
 */
export const CabinFilter: React.FC<{frame: number; flow: number; dust: number}> = ({frame, flow, dust}) => {
  const pleats = useMemo(() => pleatGeometry(), []);

  // air streaks travelling through the pleats (front +z -> back -z)
  const air = useMemo(() => {
    const n = 150;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const lane = rnd(i, 1);
      const lane2 = rnd(i, 2);
      const speed = 0.5 + rnd(i, 3) * 0.6;
      const t = ((frame * 0.016 * speed + lane2) % 1 + 1) % 1;
      pos[i * 3] = (-W / 2 + 0.06) + lane * (W - 0.12);
      pos[i * 3 + 1] = (-H / 2 + 0.06) + rnd(i, 4) * (H - 0.12);
      pos[i * 3 + 2] = 0.95 - t * 1.75;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [frame]);

  // dust settled on the upstream folds: count grows with `dust`
  const dustPoints = useMemo(() => {
    const n = Math.floor(dust * 260);
    const pos = new Float32Array(Math.max(n, 1) * 3);
    for (let i = 0; i < n; i++) {
      const fold = Math.floor(rnd(i, 5) * PLEATS);
      const x = -W / 2 + ((fold * 2 + 1) / (PLEATS * 2)) * W;
      pos[i * 3] = x + (rnd(i, 6) - 0.5) * 0.03;
      pos[i * 3 + 1] = (-H / 2 + 0.04) + rnd(i, 7) * (H - 0.08);
      pos[i * 3 + 2] = DEPTH / 2 + 0.012 + rnd(i, 8) * 0.02;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, [dust]);

  const bar = (p: [number, number, number], s: [number, number, number], key: string) => (
    <mesh key={key} position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial color="#20262e" metalness={0.25} roughness={0.55} envMapIntensity={0.9} />
    </mesh>
  );

  return (
    <group>
      {/* pleated media */}
      <mesh geometry={pleats}>
        <meshStandardMaterial vertexColors side={THREE.DoubleSide} metalness={0} roughness={0.95} envMapIntensity={0.5} />
      </mesh>
      {/* soft dark body behind the pleats so gaps never read as holes */}
      <mesh position={[0, 0, -DEPTH * 0.55]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color="#0b0f14" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* frame */}
      {bar([0, H / 2 + BAR / 2, 0], [W + BAR * 2, BAR, FRAME_D], 'ft')}
      {bar([0, -H / 2 - BAR / 2, 0], [W + BAR * 2, BAR, FRAME_D], 'fb')}
      {bar([-W / 2 - BAR / 2, 0, 0], [BAR, H, FRAME_D], 'fl')}
      {bar([W / 2 + BAR / 2, 0, 0], [BAR, H, FRAME_D], 'fr')}
      {/* airflow */}
      <points geometry={air}>
        <pointsMaterial color="#9fd0ff" size={0.036} transparent opacity={0.85 * flow} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      {/* captured dust */}
      {dust > 0.01 && (
        <points geometry={dustPoints}>
          <pointsMaterial color="#c8a86a" size={0.032} transparent opacity={0.95} sizeAttenuation depthWrite={false} />
        </points>
      )}
    </group>
  );
};
