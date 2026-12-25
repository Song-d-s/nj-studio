import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export interface MacroZoomCameraProps {
  /** Start frame of macro camera zoom */
  startFrame: number;
  /** Duration of zoom in frames (default 18 frames) */
  durationInFrames?: number;
  /** Target zoom scale (default 1.45x - 1.55x) */
  targetScale?: number;
  /** Transform origin coordinates in percent [x%, y%] (default [80%, 54%]) */
  focusPoint?: [number, number];
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * MacroZoomCamera:
 * Smoothly zooms the camera into a target UI toggle or element (scale: 1.0 -> 1.55x)
 * with transform-origin locked on target row.
 */
export const MacroZoomCamera: React.FC<MacroZoomCameraProps> = ({
  startFrame,
  durationInFrames = 18,
  targetScale = 1.45,
  focusPoint = [75, 45],
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const relFrame = frame - startFrame;

  const progress = Math.min(1, Math.max(0, relFrame / durationInFrames));
  // Silky cubic-bezier ease-out
  const eased = 1 - Math.pow(1 - progress, 3);
  const currentScale = interpolate(eased, [0, 1], [1.0, targetScale]);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        transform: `scale(${currentScale})`,
        transformOrigin: `${focusPoint[0]}% ${focusPoint[1]}%`,
        transition: 'none',
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

