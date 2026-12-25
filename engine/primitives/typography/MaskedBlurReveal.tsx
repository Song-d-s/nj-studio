import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

export interface MaskedBlurRevealProps {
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
  exitFrames?: number;
}

/**
 * MaskedBlurReveal — Preset 1: Zero-Card Masked Blur-Up Slam
 * Formula: overflow:hidden + translateY(115% -> 0%) + blur(10px -> 0px)
 * Spring: damping: 14, stiffness: 120, mass: 0.8
 * Exits: 0.25–0.35s (8–11 frames) using cubic-bezier
 */
export const MaskedBlurReveal: React.FC<MaskedBlurRevealProps> = ({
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
  exitFrames = 9,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: compDuration } = useVideoConfig();
  const totalDuration = durationInFrames || compDuration;

  const p = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: { damping, stiffness, mass },
  });

  const enterTranslateY = interpolate(p, [0, 1], [translateYPercent, 0]);
  const enterBlurPx = interpolate(p, [0, 0.65], [blurMax, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(p, [0, 0.35], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Fast exit: 0.25-0.35s
  let exitTranslateY = 0;
  let exitOpacity = 1;
  const exitStart = totalDuration - exitFrames;
  if (frame > exitStart) {
    const exitP = Math.min(1, Math.max(0, (frame - exitStart) / exitFrames));
    exitTranslateY = -exitP * 65;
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

