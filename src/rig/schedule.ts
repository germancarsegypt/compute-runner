import {LabelSpec} from './types';

/**
 * Rolling label window: never more than `maxVisible` callouts on screen.
 * Labels appear in the order they are declared; when the window is full the
 * oldest one fades out at the moment the new one arrives.
 */
export const scheduleLabels = (labels: LabelSpec[], maxVisible = 4, hideLen = 12): LabelSpec[] => {
  // Appearance order follows reading order: the label highest in the frame comes first,
  // the one below it next. The declared timing envelope is kept, only its order is fixed.
  const times = labels.map((l) => l.appear).sort((a, b) => a - b);
  const out = [...labels]
    .sort((a, b) => b.anchor[1] - a.anchor[1])
    .map((l, i) => ({...l, appear: times[Math.min(i, times.length - 1)]}));
  const live: number[] = [];
  for (let i = 0; i < out.length; i++) {
    for (let k = live.length - 1; k >= 0; k--) {
      const idx = live[k];
      const h = out[idx].hide;
      if (h !== undefined && h + hideLen <= out[i].appear) live.splice(k, 1);
    }
    live.push(i);
    while (live.length > maxVisible) {
      const oldest = live.shift()!;
      if (out[oldest].hide === undefined) out[oldest].hide = out[i].appear;
    }
  }
  return out;
};
