import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface ScaleSlamDropProps {
  children: React.ReactNode;
  delayFrames?: number;
  initialScale?: number; // default 1.9
  initialBlur?: number; // default 12px
  style?: React.CSSProperties;
}

/**
 * ScaleSlamDrop — Preset 10: Scale-Down Impact Drop
 * Starts at scale(1.9) blur(12px) and slams down to scale(1.0) blur(0) in 9–12 frames
 * synced to a sub-bass hit + 8-frame micro-recoil.
 */
export const ScaleSlamDrop: React.FC<ScaleSlamDropProps> = ({
  children,
  delayFrames = 0,
  initialScale = 1.9,
  initialBlur = 12,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slamSpring = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: springConfig.fluidEntrance,
  });

  const scale = interpolate(slamSpring, [0, 1], [initialScale, 1.0]);
  const blur = interpolate(slamSpring, [0, 0.65], [initialBlur, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(slamSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "inline-block",
        transform: `scale(${scale})`,
        filter: `blur(${blur}px)`,
        opacity,
        willChange: "transform, filter, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

