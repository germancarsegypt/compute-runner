import * as THREE from 'three';
import {CameraKey, Vec3} from './types';

export type CameraState = {
  position: Vec3;
  target: Vec3;
  fov: number;
  az: number;
  el: number;
  dist: number;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** Hard rule: camera never leaves +-45 degrees of azimuth or elevation. */
export const MAX_ANGLE = 45;

export const cameraAt = (frame: number, keys: CameraKey[], target: Vec3, fov: number): CameraState => {
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);
  let k0 = sorted[0];
  let k1 = sorted[sorted.length - 1];
  if (frame <= k0.frame) {
    k1 = k0;
  } else if (frame >= k1.frame) {
    k0 = k1;
  } else {
    for (let i = 0; i < sorted.length - 1; i++) {
      if (frame >= sorted[i].frame && frame <= sorted[i + 1].frame) {
        k0 = sorted[i];
        k1 = sorted[i + 1];
        break;
      }
    }
  }
  const span = Math.max(1, k1.frame - k0.frame);
  const t = k0 === k1 ? 0 : easeInOut(clamp((frame - k0.frame) / span, 0, 1));
  const lerp = (a: number, b: number) => a + (b - a) * t;
  const az = clamp(lerp(k0.az, k1.az), -MAX_ANGLE, MAX_ANGLE);
  const el = clamp(lerp(k0.el, k1.el), -MAX_ANGLE, MAX_ANGLE);
  const dist = lerp(k0.dist, k1.dist);
  const ar = (az * Math.PI) / 180;
  const er = (el * Math.PI) / 180;
  const position: Vec3 = [
    target[0] + dist * Math.sin(ar) * Math.cos(er),
    target[1] + dist * Math.sin(er),
    target[2] + dist * Math.cos(ar) * Math.cos(er),
  ];
  return {position, target, fov, az, el, dist};
};

/** Project a world point to screen pixels using the same camera the 3D scene uses. */
export const projectPoint = (p: Vec3, cam: CameraState, w: number, h: number) => {
  const camera = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 200);
  camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
  camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const v = new THREE.Vector3(p[0], p[1], p[2]).project(camera);
  return {
    x: (v.x * 0.5 + 0.5) * w,
    y: (-v.y * 0.5 + 0.5) * h,
    depth: v.z,
    visible: v.z < 1 && v.z > -1,
  };
};
