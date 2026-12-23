import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import * as M from '../materials';

const R_OUT = 1.05;
const R_IN = 1.005;
const R_MEDIA_IN = 0.56;
const R_MEDIA_OUT = 0.84;
const MEDIA_H = 1.30;

/**
 * Accordion filter paper: a zigzag wall around the centre axis.
 * Vertex colours carry the story: dirty oil side (outer folds) -> clean paper (inner folds).
 */
const pleatGeometry = (steps = 120) => {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const half = MEDIA_H / 2;
  const dirty = new THREE.Color('#6b4a26');
  const clean = new THREE.Color('#e2d8bd');
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? R_MEDIA_OUT : R_MEDIA_IN;
    const t = (R_MEDIA_OUT - r) / (R_MEDIA_OUT - R_MEDIA_IN);
    const c = dirty.clone().lerp(clean, t);
    pos.push(r * Math.cos(a), -half, r * Math.sin(a));
    pos.push(r * Math.cos(a), half, r * Math.sin(a));
    col.push(c.r, c.g, c.b, c.r, c.g, c.b);
  }
  for (let i = 0; i < steps; i++) {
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
 * Spin-on oil filter, cut away on the camera-facing side.
 * Generic construction, not a specific product: canister, pleated media,
 * centre tube, anti-drain-back valve, bypass valve, gasket, inlet holes.
 */
export const OilFilter: React.FC<{cut: number}> = ({cut}) => {
  const gl = useThree((s) => s.gl);
  gl.localClippingEnabled = true;
  const clip = useMemo(() => [new THREE.Plane(new THREE.Vector3(-1, 0, -1).normalize(), cut)], [cut]);
  const pleats = useMemo(() => pleatGeometry(96), []);
  const inlets = useMemo(() => new Array(8).fill(0).map((_, i) => (i / 8) * Math.PI * 2 + 0.18), []);
  const perf = useMemo(() => {
    const out: {a: number; y: number}[] = [];
    for (let r = 0; r < 2; r++) {
      for (let i = 0; i < 8; i++) out.push({a: (i / 8) * Math.PI * 2 + r * 0.22, y: -0.34 + r * 0.58});
    }
    return out;
  }, []);

  return (
    <group>
      {/* canister shell, with wall thickness so the cut reads as a section */}
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[R_OUT, R_OUT, 1.96, 72, 1, true]} />
        <meshStandardMaterial {...M.shellPaint} side={THREE.DoubleSide} clippingPlanes={clip} envMapIntensity={1.3} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[R_IN, R_IN, 1.96, 72, 1, true]} />
        <meshStandardMaterial color="#333d49" metalness={0.45} roughness={0.7} side={THREE.DoubleSide} clippingPlanes={clip} />
      </mesh>
      {/* rolled seam */}
      <mesh position={[0, -1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.03, 0.05, 12, 64]} />
        <meshStandardMaterial {...M.steelMid} clippingPlanes={clip} />
      </mesh>
      {/* base plate */}
      <mesh position={[0, 0.96, 0]}>
        <cylinderGeometry args={[0.99, 0.99, 0.12, 72]} />
        <meshStandardMaterial color="#9aa5b1" metalness={1} roughness={0.3} clippingPlanes={clip} envMapIntensity={1.5} />
      </mesh>
      {/* gasket */}
      <mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.80, 0.06, 14, 64]} />
        <meshStandardMaterial {...M.rubber} clippingPlanes={clip} />
      </mesh>
      {/* centre port + threads */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.08, 32]} />
        <meshStandardMaterial {...M.cavity} clippingPlanes={clip} />
      </mesh>
      {[0.98, 1.01, 1.04].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.27, 0.016, 8, 32]} />
          <meshStandardMaterial {...M.steelBright} clippingPlanes={clip} />
        </mesh>
      ))}
      {/* oil inlet holes */}
      {inlets.map((a) => (
        <mesh key={`h${a}`} position={[0.55 * Math.cos(a), 1.0, 0.55 * Math.sin(a)]}>
          <cylinderGeometry args={[0.062, 0.062, 0.11, 16]} />
          <meshStandardMaterial {...M.cavity} clippingPlanes={clip} />
        </mesh>
      ))}
      {/* anti-drain-back valve */}
      <mesh position={[0, 0.87, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.50, 0.065, 14, 64]} />
        <meshStandardMaterial {...M.rubber} clippingPlanes={clip} />
      </mesh>
      {/* pleated media */}
      <mesh geometry={pleats}>
        <meshStandardMaterial vertexColors color="#ffffff" roughness={0.95} metalness={0} side={THREE.DoubleSide} clippingPlanes={clip} />
      </mesh>
      {/* media end caps */}
      {[MEDIA_H / 2, -MEDIA_H / 2].map((y) => (
        <mesh key={`c${y}`} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[R_MEDIA_IN - 0.02, R_MEDIA_OUT + 0.01, 72]} />
          <meshStandardMaterial color="#2a323c" metalness={0.6} roughness={0.6} side={THREE.DoubleSide} clippingPlanes={clip} />
        </mesh>
      ))}
      {/* centre tube */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.30, 0.30, 1.34, 40, 1, true]} />
        <meshStandardMaterial color="#aeb9c6" metalness={1} roughness={0.26} side={THREE.DoubleSide} clippingPlanes={clip} envMapIntensity={1.7} />
      </mesh>
      {/* tube perforations */}
      {perf.map((p, i) => (
        <mesh key={`f${i}`} position={[0.305 * Math.cos(p.a), p.y, 0.305 * Math.sin(p.a)]} rotation={[0, Math.PI / 2 - p.a, 0]}>
          <circleGeometry args={[0.055, 14]} />
          <meshStandardMaterial color="#04060a" metalness={0.3} roughness={0.85} clippingPlanes={clip} />
        </mesh>
      ))}
      {/* bypass valve + spring */}
      <mesh position={[0, -0.60, 0]}>
        <cylinderGeometry args={[0.19, 0.19, 0.025, 24]} />
        <meshStandardMaterial {...M.steelBright} clippingPlanes={clip} />
      </mesh>
      {[-0.65, -0.69, -0.73, -0.77, -0.81].map((y) => (
        <mesh key={`s${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.014, 8, 24]} />
          <meshStandardMaterial {...M.steelMid} clippingPlanes={clip} />
        </mesh>
      ))}
      {/* oil pool at the bottom of the canister */}
      <mesh position={[0, -0.93, 0]}>
        <cylinderGeometry args={[0.99, 0.99, 0.04, 64]} />
        <meshStandardMaterial color="#7a4d12" emissive="#3a2206" emissiveIntensity={0.15} metalness={0.35} roughness={0.12} transparent opacity={0.9} clippingPlanes={clip} />
      </mesh>
      {/* inner floor */}
      <mesh position={[0, -0.96, 0]}>
        <cylinderGeometry args={[1.0, 1.0, 0.02, 64]} />
        <meshStandardMaterial {...M.cavity} clippingPlanes={clip} />
      </mesh>
    </group>
  );
};
