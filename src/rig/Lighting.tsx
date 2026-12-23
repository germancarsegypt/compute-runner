import React, {useEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useQuality} from './quality';

/** Renderer setup: ACES tone mapping + VSM soft shadows (default mode only). */
export const RendererSetup: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const quality = useQuality();
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = quality === 'flat' ? 1.3 : 1.22;
  gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.shadowMap.enabled = quality !== 'flat';
  gl.shadowMap.type = THREE.VSMShadowMap;
  return null;
};

export const Studio: React.FC = () => {
  const quality = useQuality();
  const shadows = quality !== 'flat';
  return (
    <>
      <ambientLight intensity={quality === 'flat' ? 1.25 : 0.45} color="#9fb2c8" />
      {quality === 'flat' && <hemisphereLight intensity={1.5} color="#dfe9f5" groundColor="#0a0f16" />}
      <directionalLight
        position={[3.2, 5.5, 4.5]}
        intensity={quality === 'flat' ? 2.2 : 2.9}
        color="#fff4e2"
        castShadow={shadows}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-radius={7}
        shadow-blurSamples={10}
        shadow-bias={-0.0008}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
      />
      <directionalLight position={[-4.5, 2.5, -2.0]} intensity={quality === 'flat' ? 1.1 : 2.2} color="#5f9fe0" />
      <directionalLight position={[0, -3.5, 3.0]} intensity={0.7} color="#c9a227" />
      <directionalLight position={[1.5, 1.2, 6]} intensity={quality === 'flat' ? 0.6 : 1.15} color="#dfe9f5" />
      {quality !== 'flat' && (
        <pointLight position={[0, 0.45, 1.35]} intensity={3.2} color="#ffcf9a" distance={7} decay={2} />
      )}
      {quality !== 'flat' && <pointLight position={[0, -1.5, 0.2]} intensity={1.0} color="#3f6fa8" distance={6} decay={2} />}
    </>
  );
};

/** RoomEnvironment + PMREM: real studio reflections, computed once per scene. */
export const Env: React.FC = () => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const quality = useQuality();
  const tex = useMemo(() => {
    if (quality === 'flat') return null;
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);
    pmrem.dispose();
    return rt.texture;
  }, [gl, quality]);
  useEffect(() => {
    scene.environment = tex;
    return () => {
      scene.environment = null;
    };
  }, [scene, tex]);
  return null;
};

/** Ground plane that receives the soft shadow (default mode only). */
export const Ground: React.FC<{y?: number}> = ({y = -1.12}) => {
  const quality = useQuality();
  const alpha = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
    // alphaMap samples the GREEN channel, so the fade must be luminance, not alpha
    g.addColorStop(0, 'rgb(255,255,255)');
    g.addColorStop(0.55, 'rgb(230,230,230)');
    g.addColorStop(0.82, 'rgb(64,64,64)');
    g.addColorStop(1, 'rgb(0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    return t;
  }, []);
  if (quality === 'flat') return null;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
      <planeGeometry args={[34, 34]} />
      <meshStandardMaterial color="#06090d" roughness={0.95} metalness={0.05} alphaMap={alpha} transparent depthWrite={false} />
    </mesh>
  );
};

/** Makes every mesh under it cast + receive shadows. */
export const ShadowCaster: React.FC<{children: React.ReactNode}> = ({children}) => {
  const ref = React.useRef<THREE.Group>(null);
  const quality = useQuality();
  useEffect(() => {
    if (quality === 'flat') return;
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh;
      if ((m as any).isMesh) {
        const g = m.geometry as THREE.BufferGeometry;
        if (!g.boundingSphere) g.computeBoundingSphere();
        const r = g.boundingSphere ? g.boundingSphere.radius : 0;
        m.receiveShadow = true;
        // only the silhouette-scale parts cast: keeps the shadow pass cheap on CPU renderers
        m.castShadow = r > 0.55;
      }
    });
  });
  return <group ref={ref}>{children}</group>;
};

/** Soft gradient backdrop plane so the dark part separates from the dark frame. */
export const Backdrop: React.FC<{opacity?: number; y?: number; z?: number}> = ({opacity = 0.9, y = 0.3, z = -5}) => {
  const quality = useQuality();
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(256, 240, 10, 256, 240, 250);
    g.addColorStop(0, 'rgba(96,138,190,0.85)');
    g.addColorStop(0.42, 'rgba(46,74,110,0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  if (quality === 'flat') return null;
  return (
    <mesh position={[0, y, z]}>
      <planeGeometry args={[13, 13]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
};

/** Soft pool of light under the subject so it does not float in pure black. */
export const FloorGlow: React.FC<{y?: number; intensity?: number}> = ({y = -1.45, intensity = 0.55}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
    g.addColorStop(0, 'rgba(150,185,225,0.85)');
    g.addColorStop(0.45, 'rgba(90,130,180,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[6.5, 6.5]} />
      <meshBasicMaterial map={tex} transparent opacity={intensity} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
};
