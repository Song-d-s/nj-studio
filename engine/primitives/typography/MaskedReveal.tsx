import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

export interface MaskedRevealProps {
  children: React.ReactNode;
  delayFrames?: number;
  durationInFrames?: number;
  damping?: number;
  stiffness?: number;
  mass?: number;
  blurMax?: number;
  translateYPercent?: number;
  style?: React.CSSProperties;
  className?: string;
  exitFrames?: number; // Frames before duration end to start exit
}

/**
 * MaskedReveal — Core NJ Studio v6.2 Zero-Card Spring & Masked Blur-Up Utility
 * overflow:hidden + translateY(115% -> 0%) + blur(10px -> 0px) with tuned spring physics.
 */
export const MaskedReveal: React.FC<MaskedRevealProps> = ({
  children,
  delayFrames = 0,
  durationInFrames,
  damping = 14,
  stiffness = 120,
  mass = 0.8,
  blurMax = 10,
  translateYPercent = 115,
  style = {},
  className = "",
  exitFrames = 10,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compDuration } = useVideoConfig();
  const totalDuration = durationInFrames || compDuration;

  // Entrance spring
  const p = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping, stiffness, mass },
  });

  const enterTranslateY = interpolate(p, [0, 1], [translateYPercent, 0]);
  const enterBlurPx = interpolate(p, [0, 0.65], [blurMax, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(p, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Fast exit (0.25s - 0.35s) if near end of slot
  let exitTranslateY = 0;
  let exitOpacity = 1;
  const exitStartFrame = totalDuration - exitFrames;
  if (frame > exitStartFrame) {
    const exitP = Math.min(1, Math.max(0, (frame - exitStartFrame) / exitFrames));
    exitTranslateY = -exitP * 60;
    exitOpacity = 1 - exitP;
  }

  return (
    <div
      className={className}
      style={{
        overflow: "hidden",
        display: "inline-block",
        ...style,
      }}
    >
      <div
        style={{
          transform: `translateY(${enterTranslateY + exitTranslateY}%)`,
          filter: `blur(${enterBlurPx}px)`,
          opacity: opacity * exitOpacity,
          willChange: "transform, filter, opacity",
        }}
      >
        {children}
      </div>
    </div>
  );
};

