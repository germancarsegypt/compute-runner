import {SceneSpec} from '../../rig/types';

export const sparkPlugSpec: SceneSpec = {
  id: 'spark-plug',
  part: 'بُوجِيه',
  slug: 'spark-plug',
  series: 'إِزَاي بِيشْتَغَل',
  durationInFrames: 360,
  fps: 30,
  fov: 30,
  target: [0.10, 0.42, 0],
  camera: [
    {frame: 0, az: 10, el: 12, dist: 5.85},
    {frame: 90, az: 18, el: 10, dist: 5.6},
    {frame: 200, az: 26, el: 13, dist: 5.45},
    {frame: 300, az: 20, el: 16, dist: 5.55},
    {frame: 359, az: 15, el: 13, dist: 5.65},
  ],
  labels: [
    {id: 'terminal', text: 'طَرَف التَّوْصِيل', anchor: [0.0, 1.72, 0.0], appear: 70},
    {id: 'ceramic', text: 'عَازِل سِيرَامِيك', anchor: [-0.14, 1.05, 0.05], appear: 110},
    {id: 'hex', text: 'صَامُولَة سُدَاسِيَّة', anchor: [-0.19, 0.64, 0.09], appear: 150},
    {id: 'shell', text: 'قَاعِدَة مُلَوْلَبَة', anchor: [-0.16, 0.18, 0.06], appear: 195},
    {id: 'center', text: 'قُطْب مَرْكَزِي', anchor: [-0.02, -0.34, 0.03], appear: 240},
    {id: 'ground', text: 'قُطْب أَرْضِي', anchor: [0.138, -0.46, 0.04], appear: 285},
    {id: 'gap', text: 'فَجْوَة الشَّرَارَة', anchor: [0.0, -0.585, 0.0], appear: 320},
  ],
  sources: [
    {name: 'NGK - spark plug structure', url: 'https://www.ngksparkplugs.com/', used: 'parts named: terminal, insulator, hex, threaded shell, centre and ground electrode'},
  ],
  summary: 'Spark plug in section: terminal, ceramic insulator, hex nut, threaded shell, centre electrode, ground electrode and the spark gap.',
};
