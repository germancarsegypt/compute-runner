import React from 'react';
import {interpolate} from 'remotion';
import {CameraState, projectPoint} from './camera';
import {FONT, GOLD, TEXT} from './constants';
import {useLayout} from './layout';
import {LabelSpec} from './types';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Arabic callout layer. Rules enforced by construction:
 * - every box's right edge sits exactly 64px (at 720 design width) from the right edge of frame
 * - every box is vertically clamped inside the safe zone
 * - boxes never overlap (deterministic push-down pass)
 */
export const LabelLayer: React.FC<{labels: LabelSpec[]; cam: CameraState; frame: number}> = ({labels, cam, frame}) => {
  const {w, h, s, labelMargin, safeTop, safeBottom} = useLayout();
  const fontSize = 34 * s;
  const padX = 20 * s;
  const padY = 12 * s;
  const minGap = 96 * s;
  const boxWidth = 330 * s;
  const lineEnd = w - labelMargin - boxWidth - 6 * s;

  const items = labels
    .map((l) => {
      const p = projectPoint(l.anchor, cam, w, h);
      const op = interpolate(frame, [l.appear, l.appear + 14], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const out =
        l.hide === undefined
          ? 0
          : interpolate(frame, [l.hide, l.hide + 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return {...l, p, opacity: op * (1 - out)};
    })
    .filter((i) => i.opacity > 0.001 && i.p.visible);

  const sorted = [...items].sort((a, b) => a.p.y - b.p.y);
  const half = fontSize * 0.75 + padY;
  const bandTop = safeTop + half;
  const bandBottom = h - safeBottom - half;
  const ys = new Map<string, number>();
  const list: number[] = [];
  let last = -1e9;
  for (const it of sorted) {
    let y = clamp(it.p.y, bandTop, bandBottom);
    if (y - last < minGap) y = last + minGap;
    list.push(y);
    last = y;
  }
  // if the stack overflowed the bottom of the safe band, push it back up
  for (let i = list.length - 1; i >= 0; i--) {
    const limit = i === list.length - 1 ? bandBottom : list[i + 1] - minGap;
    if (list[i] > limit) list[i] = limit;
    if (list[i] < bandTop) list[i] = bandTop;
  }
  sorted.forEach((it, i) => ys.set(it.id, list[i]));

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
        {items.map((it) => {
          const y = ys.get(it.id) ?? it.p.y;
          return (
            <g key={it.id} opacity={it.opacity}>
              <circle cx={it.p.x} cy={it.p.y} r={3.2 * s} fill={GOLD} />
              <circle cx={it.p.x} cy={it.p.y} r={7 * s} fill="none" stroke={GOLD} strokeWidth={1.1 * s} opacity={0.55} />
              <line
                x1={it.p.x + 5 * s}
                y1={it.p.y}
                x2={lineEnd}
                y2={y}
                stroke={GOLD}
                strokeWidth={1.6 * s}
                opacity={0.85}
              />
            </g>
          );
        })}
      </svg>
      {items.map((it) => {
        const y = ys.get(it.id) ?? it.p.y;
        return (
          <div
            key={it.id}
            style={{
              position: 'absolute',
              right: labelMargin,
              top: y,
              transform: `translateY(-50%) translateX(${(1 - it.opacity) * 16 * s}px)`,
              opacity: it.opacity,
            }}
          >
            <div
              dir="rtl"
              style={{
                fontFamily: FONT,
                fontWeight: 700,
                fontSize,
                lineHeight: 1.35,
                color: TEXT,
                background: 'rgba(6,8,12,1)',
                border: `1px solid rgba(201,162,39,0.5)`,
                borderRadius: 12 * s,
                padding: `${padY}px ${padX}px`,
                width: boxWidth,
                whiteSpace: 'normal',
                textAlign: 'right',
                boxShadow: '0 8px 28px rgba(0,0,0,0.55)',
              }}
            >
              {it.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};
