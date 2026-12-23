import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, GOLD, INK} from './constants';
import {useLayout} from './layout';

/** Vignette + top light haze: pure DOM, deterministic, no extra GPU cost. */
export const Vignette: React.FC = () => (
  <>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse 62% 46% at 50% 38%, rgba(86,132,190,0.18) 0%, rgba(20,32,48,0.05) 45%, rgba(0,0,0,0) 70%)',
        mixBlendMode: 'screen',
      }}
    />
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(ellipse 80% 64% at 50% 46%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.45) 66%, rgba(0,0,0,0.92) 100%)',
      }}
    />
  </>
);

/** Series tag, top-right, inside the same 64px margin as the labels. */
export const SeriesTag: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {s, labelMargin} = useLayout();
  const op = interpolate(frame, [4, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 70 * s, right: labelMargin, opacity: op}}>
      <div
        dir="rtl"
        style={{
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 26 * s,
          color: GOLD,
          border: `1px solid rgba(201,162,39,0.45)`,
          borderRadius: 999,
          padding: `${7 * s}px ${18 * s}px`,
          background: 'rgba(6,8,12,0.55)',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const Frame: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {w, h} = useLayout();
  return (
    <div style={{position: 'absolute', inset: 0, width: w, height: h, backgroundColor: INK, overflow: 'hidden'}}>
      {children}
    </div>
  );
};
