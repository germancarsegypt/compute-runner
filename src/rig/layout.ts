import {useVideoConfig} from 'remotion';

/** Resolution-independent layout: everything is authored on a 720x1280 grid and scaled to the composition. */
export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const s = width / 720;
  return {
    w: width,
    h: height,
    s,
    labelMargin: 64 * s,
    safeTop: 240 * s,
    safeBottom: 300 * s,
  };
};
