export type Vec3 = [number, number, number];

export type CameraKey = {
  frame: number;
  /** azimuth in degrees from +Z toward +X, clamped to +-45 */
  az: number;
  /** elevation in degrees, clamped to +-45 */
  el: number;
  dist: number;
};

export type LabelSpec = {
  id: string;
  /** Arabic label, written with full tashkeel */
  text: string;
  /** 3D anchor point the leader line points at */
  anchor: Vec3;
  /** frame at which the label starts fading in */
  appear: number;
  hide?: number;
};

export type SourceRef = {
  name: string;
  url: string;
  /** what the scene takes from this source */
  used: string;
};

export type SceneSpec = {
  id: string;
  /** Arabic part name with tashkeel */
  part: string;
  /** short latin slug for filenames */
  slug: string;
  series: string;
  durationInFrames: number;
  fps: number;
  fov: number;
  target: Vec3;
  camera: CameraKey[];
  labels: LabelSpec[];
  sources: SourceRef[];
  /** one-line description of what the scene shows, for the library record */
  summary: string;
};
