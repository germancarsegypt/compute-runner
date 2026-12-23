import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {CameraState} from './camera';

export const CameraRig: React.FC<{cam: CameraState}> = ({cam}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(cam.position[0], cam.position[1], cam.position[2]);
  camera.fov = cam.fov;
  camera.near = 0.1;
  camera.far = 200;
  camera.updateProjectionMatrix();
  camera.lookAt(cam.target[0], cam.target[1], cam.target[2]);
  camera.updateMatrixWorld();
  return null;
};
