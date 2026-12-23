import {SceneSpec} from '../../rig/types';

export const oilFilterSpec: SceneSpec = {
  id: 'oil-filter',
  part: 'فِلْتِر الزَّيْت',
  slug: 'oil-filter',
  series: 'إِزَاي بِيشْتَغَل',
  durationInFrames: 300,
  fps: 30,
  fov: 32,
  target: [0.48, 0.55, 0],
  camera: [
    {frame: 0, az: 14, el: 30, dist: 9.45},
    {frame: 70, az: 20, el: 27, dist: 9.2},
    {frame: 160, az: 28, el: 24, dist: 8.9},
    {frame: 240, az: 23, el: 27, dist: 9.05},
    {frame: 299, az: 18, el: 25, dist: 9.2},
  ],
  labels: [
    {id: 'inlet', text: 'فَتَحَات الدُّخُول', anchor: [-0.39, 1.02, -0.39], appear: 96},
    {id: 'media', text: 'وَرَق الفِلْتَرَة', anchor: [-0.55, 0.18, -0.42], appear: 126},
    {id: 'tube', text: 'أُنْبُوب المَرْكَز', anchor: [0.02, 0.42, -0.26], appear: 158},
    {id: 'adv', text: 'صَمَّام مَنْع الرُّجُوع', anchor: [-0.33, 0.87, -0.28], appear: 194},
    {id: 'bypass', text: 'صَمَّام التَّجَاوُز', anchor: [-0.10, -0.64, -0.06], appear: 232},
  ],
  sources: [
    {name: 'Bosch Aftermarket - oil filters', url: 'https://www.boschaftermarket.com/', used: 'function of the filter media, anti-drain-back valve, bypass valve'},
  ],
  summary: 'Cutaway of a spin-on oil filter: oil enters the outer holes, passes through the pleated media, clean oil leaves up the centre tube; anti-drain-back and bypass valves shown.',
};
