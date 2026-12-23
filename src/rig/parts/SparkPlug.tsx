import React, {useMemo} from 'react';
import * as THREE from 'three';
import * as M from '../materials';

/**
 * Spark plug, axis Y, tip at the bottom.
 * Generic construction from the published anatomy: terminal nut, ceramic
 * insulator, hex nut, threaded steel shell, centre electrode, ground electrode.
 */
export const SparkPlug: React.FC<{spark: number}> = ({spark}) => {
  const glow = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(190,220,255,0.85)');
    g.addColorStop(0.45, 'rgba(90,150,255,0.35)');
    g.addColorStop(1, 'rgba(30,60,140,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const ceramic = useMemo(() => {
    const pts: [number, number][] = [
      [0.055, 1.62], [0.085, 1.57], [0.105, 1.48], [0.118, 1.36], [0.128, 1.18],
      [0.142, 0.98], [0.155, 0.86], [0.152, 0.78], [0.138, 0.70], [0.126, 0.58],
    ];
    return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  }, []);
  const threadRings = useMemo(() => new Array(7).fill(0).map((_, i) => -0.02 + i * 0.072), []);

  return (
    <group>
      {/* terminal nut */}
      <mesh position={[0, 1.70, 0]}>
        <cylinderGeometry args={[0.062, 0.062, 0.16, 24]} />
        <meshStandardMaterial {...M.steelBright} envMapIntensity={2.2} />
      </mesh>
      {/* ceramic insulator */}
      <mesh geometry={ceramic}>
        <meshStandardMaterial color="#e8e2d4" metalness={0.05} roughness={0.28} envMapIntensity={1.1} />
      </mesh>
      {/* hex nut */}
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.225, 0.225, 0.20, 6]} />
        <meshStandardMaterial color="#8d97a3" metalness={1} roughness={0.22} envMapIntensity={2.0} />
      </mesh>
      {/* collar under hex */}
      <mesh position={[0, 0.50, 0]}>
        <cylinderGeometry args={[0.178, 0.178, 0.10, 40]} />
        <meshStandardMaterial color="#7c8794" metalness={1} roughness={0.25} envMapIntensity={1.9} />
      </mesh>
      {/* threaded shell */}
      <mesh position={[0, 0.20, 0]}>
        <cylinderGeometry args={[0.166, 0.166, 0.58, 40]} />
        <meshStandardMaterial color="#6f7a86" metalness={1} roughness={0.3} envMapIntensity={1.8} />
      </mesh>
      {threadRings.map((y) => (
        <mesh key={y} position={[0, y + 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.168, 0.016, 8, 40]} />
          <meshStandardMaterial color="#5e6873" metalness={1} roughness={0.38} envMapIntensity={1.6} />
        </mesh>
      ))}
      {/* seat */}
      <mesh position={[0, -0.14, 0]}>
        <cylinderGeometry args={[0.168, 0.118, 0.09, 40]} />
        <meshStandardMaterial color="#6f7a86" metalness={1} roughness={0.32} envMapIntensity={1.8} />
      </mesh>
      {/* centre electrode */}
      <mesh position={[0, -0.32, 0]}>
        <cylinderGeometry args={[0.030, 0.030, 0.40, 20]} />
        <meshStandardMaterial color="#b9a06a" metalness={1} roughness={0.22} envMapIntensity={2.0} />
      </mesh>
      {/* ground electrode: one bent strap welded to the shell, wrapping over the tip */}
      <group rotation={[0, 0.40, 0]}>
      <mesh position={[0.138, -0.375, 0]}>
        <boxGeometry args={[0.046, 0.45, 0.046]} />
        <meshStandardMaterial color="#9aa4af" metalness={1} roughness={0.26} envMapIntensity={2.0} />
      </mesh>
      <mesh position={[0.070, -0.595, 0]}>
        <boxGeometry args={[0.185, 0.048, 0.046]} />
        <meshStandardMaterial color="#9aa4af" metalness={1} roughness={0.26} envMapIntensity={2.0} />
      </mesh>
      <mesh position={[0.138, -0.578, 0]}>
        <boxGeometry args={[0.048, 0.086, 0.046]} />
        <meshStandardMaterial color="#9aa4af" metalness={1} roughness={0.26} envMapIntensity={2.0} />
      </mesh>
      </group>
      {/* ceramic ribs */}
      {[[0.108, 1.34], [0.118, 1.24], [0.128, 1.13], [0.138, 1.02], [0.148, 0.92]].map(([r, y]) => (
        <mesh key={`rib${y}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r as number, 0.011, 8, 40]} />
          <meshStandardMaterial color="#efe9dc" metalness={0.05} roughness={0.3} />
        </mesh>
      ))}
      {/* spark at the gap: a thin arc between the centre electrode tip and the ground bar */}
      {spark > 0.01 && (
        <group>
          <mesh position={[0.0, -0.552, 0]} rotation={[0, 0, -0.90]}>
            <boxGeometry args={[0.095, 0.013, 0.013]} />
            <meshBasicMaterial color="#f2f8ff" transparent opacity={Math.min(1, spark * 1.7)} />
          </mesh>
          <mesh position={[0.0, -0.552, 0]} rotation={[0, 0, -0.90]}>
            <boxGeometry args={[0.105, 0.04, 0.04]} />
            <meshBasicMaterial color="#4d8cff" transparent opacity={0.22 * spark} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <mesh position={[0.0, -0.552, 0]}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial color="#7fb0ff" transparent opacity={0.18 * spark} blending={THREE.AdditiveBlending} depthWrite={false} />
          </mesh>
          <sprite position={[0.0, -0.552, 0]} scale={[0.30, 0.30, 1]}>
            <spriteMaterial map={glow} transparent opacity={Math.min(1, spark * 0.7)} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <pointLight position={[0.0275, -0.57, 0]} intensity={spark * 5} distance={2.4} color="#c8ddff" decay={2} />
        </group>
      )}
    </group>
  );
};
