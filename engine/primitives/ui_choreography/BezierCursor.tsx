import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export interface BezierCursorProps {
  /** Start frame for cursor motion */
  startFrame?: number;
  /** Duration of cursor glide in frames (default 26 frames / ~0.85s) */
  durationInFrames?: number;
  /** P0 start point [x%, y%] (default [14, 76]) */
  p0?: [number, number];
  /** P1 control point [x%, y%] (default [52, 22]) */
  p1?: [number, number];
  /** P2 target landing point [x%, y%] (default [80, 54]) */
  p2?: [number, number];
  /** Exact frame at which click micro-interaction occurs */
  clickFrame?: number;
  /** Color of cursor (default #ffffff with dark outline) */
  color?: string;
}

/**
 * BezierCursor:
 * Animates a custom SVG cursor along a smooth quadratic Bézier arc:
 * x(t) = (1-t)^2 * x0 + 2(1-t)t * x1 + t^2 * x2
 * y(t) = (1-t)^2 * y0 + 2(1-t)t * y1 + t^2 * y2
 * where t = 1 - Math.pow(1 - raw, 3) (expo-like ease-out deceleration before click).
 *
 * Spawns an expanding concentric ripple on clickFrame:
 * button depresses scale(0.92) for 3 frames, ripple expands scale(0.2 -> 2.8), opacity(0.9 -> 0).
 */
export const BezierCursor: React.FC<BezierCursorProps> = ({
  startFrame = 0,
  durationInFrames = 26,
  p0 = [14, 76],
  p1 = [52, 22],
  p2 = [80, 54],
  clickFrame,
  color = '#ffffff',
}) => {
  const frame = useCurrentFrame();
  const relFrame = frame - startFrame;

  // Calculate raw progress [0, 1]
  const raw = Math.min(1, Math.max(0, relFrame / durationInFrames));
  // Ease-out deceleration: t = 1 - (1 - raw)^3
  const t = 1 - Math.pow(1 - raw, 3);

  // Quadratic Bezier interpolation
  const x = (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
  const y = (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];

  // Click ripple mechanics
  const isAfterClick = clickFrame !== undefined && frame >= clickFrame;
  const clickRel = clickFrame !== undefined ? frame - clickFrame : -1;
  const showRipple = clickRel >= 0 && clickRel <= 16;

  const rippleScale = showRipple ? interpolate(clickRel, [0, 16], [0.2, 2.8]) : 0;
  const rippleOpacity = showRipple ? interpolate(clickRel, [0, 16], [0.9, 0]) : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 100,
      }}
    >
      {/* Click Ripple Host */}
      {showRipple && (
        <div
          style={{
            position: 'absolute',
            left: `${p2[0]}%`,
            top: `${p2[1]}%`,
            width: 36,
            height: 36,
            marginLeft: -18,
            marginTop: -18,
            borderRadius: '50%',
            border: '2px solid #d4af37',
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* SVG Pointer Cursor */}
      <div
        style={{
          position: 'absolute',
          left: `${x}%`,
          top: `${y}%`,
          transform: 'translate(-2px, -2px)',
          filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.5))',
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24">
          <path
            d="M4 2 L19 12 L12 13.5 L15 20.5 L12.2 21.8 L9.2 14.8 L4 18.5 Z"
            fill={color}
            stroke="#090a0e"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

