import {SceneSpec} from '../../rig/types';

export const cabinFilterSpec: SceneSpec = {
  id: 'cabin-filter',
  part: 'فِلْتِر الكَابِينَة',
  slug: 'cabin-filter',
  series: 'إِزَاي بِيشْتَغَل',
  durationInFrames: 300,
  fps: 30,
  fov: 30,
  target: [-0.30, 0.0, 0],
  camera: [
    {frame: 0, az: -24, el: 13, dist: 8.6},
    {frame: 80, az: -10, el: 12, dist: 8.3},
    {frame: 170, az: 8, el: 14, dist: 8.1},
    {frame: 250, az: 22, el: 15, dist: 8.2},
    {frame: 299, az: 30, el: 13, dist: 8.4},
  ],
  labels: [
    {id: 'frame', text: 'إِطَار الفِلْتِر', anchor: [0.083, 0.62, -0.482], appear: 60},
    {id: 'media', text: 'وَرَق مَطْوِي', anchor: [-0.536, 0.38, -0.076], appear: 110},
    {id: 'air', text: 'هَوَا بِيْدْخُل', anchor: [-0.978, 0.24, 0.768], appear: 160},
    {id: 'dust', text: 'غُبَار مَحْتُجَز', anchor: [-0.815, -0.12, 0.135], appear: 215},
  ],
  sources: [
    {name: 'MANN-FILTER - cabin air filters', url: 'https://www.mann-filter.com/en/products/cabin-filters/', used: 'pleated media traps dust and pollen as air passes through; frame holds the panel'},
  ],
  summary: 'Cabin filter panel: air crosses the pleated media front to back, dust and pollen stay on the upstream face.',
};
