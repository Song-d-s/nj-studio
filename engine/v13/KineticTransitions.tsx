/**
 * NJ Studio OS v13.3 - Kinetic Transitions Pack
 * 6 zero-lag kinetic transitions using SpeedGraphCurves easing, motion blur <= 3 frames.
 * Skill: kinetic_transitions_pack
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { violentSnap, whipZoom, velocityToOptics, type WhipSample } from "../v11/SpeedGraphCurves";

export type KineticTransitionType =
  | "whip_pan"
  | "iris_portal"
  | "shutter_flash"
  | "split_wipe"
  | "match_scale"
  | "impact_strobe";

export type PanDirection = "left" | "right" | "up" | "down";

export interface KineticTransitionProps {
  type: KineticTransitionType;
  direction?: PanDirection;
  durationFrames?: number;
  children: React.ReactNode;
  onComplete?: () => void;
}

const MAX_WHIP_BLUR_FRAMES = 3;

export const KineticTransition: React.FC<KineticTransitionProps> = ({
  type,
  direction = "left",
  durationFrames = 8,
  children,
  onComplete,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame);
  const progress = interpolate(localFrame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: violentSnap,
  });

  if (localFrame > durationFrames && onComplete) {
    onComplete();
  }

  const whip = whipZoom(progress);
  const { motionBlurPx, rgbSplitPx } = velocityToOptics(whip.velocity);
  const clampedBlur = localFrame <= MAX_WHIP_BLUR_FRAMES ? motionBlurPx : 0;
  const clampedSplit = localFrame <= MAX_WHIP_BLUR_FRAMES ? rgbSplitPx : 0;

  const baseStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    overflow: "hidden",
    filter:
      clampedBlur > 0 || clampedSplit > 0
        ? `blur(${clampedBlur}px) drop-shadow(${clampedSplit}px 0 0 #FF2A55) drop-shadow(${-clampedSplit}px 0 0 #00E5FF)`
        : "none",
    transformStyle: "preserve-3d",
    perspective: 1200,
  };

  switch (type) {
    case "whip_pan": {
      const translateX = interpolate(progress, [0, 1], [
        direction === "left" ? 1920 : direction === "right" ? -1920 : 0,
        direction === "left" ? -1920 : direction === "right" ? 1920 : 0,
      ]);
      const translateY = interpolate(progress, [0, 1], [
        direction === "up" ? 1080 : direction === "down" ? -1080 : 0,
        direction === "up" ? -1080 : direction === "down" ? 1080 : 0,
      ]);
      return (
        <div style={{ ...baseStyle, transform: `translate3d(${translateX}px, ${translateY}px, 0)` }}>
          {children}
        </div>
      );
    }
    case "iris_portal": {
      const radius = interpolate(progress, [0, 1], [0, 1440]);
      return (
        <div style={{ ...baseStyle, clipPath: `circle(${radius}px at 50% 50%)` }}>{children}</div>
      );
    }
    case "shutter_flash": {
      const flashOpacity = interpolate(progress, [0, 0.3, 0.5, 1], [0, 1, 0.15, 0]);
      return (
        <>
          <div style={baseStyle}>{children}</div>
          {flashOpacity > 0 && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "#FFFFFF",
                opacity: flashOpacity,
                pointerEvents: "none",
                mixBlendMode: "screen",
              }}
            />
          )}
        </>
      );
    }
    case "split_wipe": {
      const wipeProgress = interpolate(progress, [0, 1], [0, 1920]);
      const isHorizontal = direction === "left" || direction === "right";
      const clipPath = isHorizontal
        ? direction === "left"
          ? `polygon(0 0, ${wipeProgress}px 0, ${wipeProgress}px 1080, 0 1080)`
          : `polygon(${1920 - wipeProgress}px 0, 1920 0, 1920 1080, ${1920 - wipeProgress}px 1080)`
        : direction === "up"
        ? `polygon(0 0, 1920 0, 1920 ${wipeProgress}px, 0 ${wipeProgress}px)`
        : `polygon(0 ${1080 - wipeProgress}px, 1920 ${1080 - wipeProgress}px, 1920 1080, 0 1080)`;
      return <div style={{ ...baseStyle, clipPath }}>{children}</div>;
    }
    case "match_scale": {
      const scale = interpolate(progress, [0, 0.5, 1], [1, 0.92, 1]);
      const opacity = interpolate(progress, [0, 0.3, 0.7, 1], [1, 0.6, 0.6, 1]);
      return (
        <div
          style={{
            ...baseStyle,
            transform: `scale(${scale})`,
            opacity,
            transformOrigin: "center center",
          }}
        >
          {children}
        </div>
      );
    }
    case "impact_strobe": {
      const strobeFrames = [0, 1, 2, 3];
      const isStrobe = strobeFrames.some((f) => localFrame === f);
      return (
        <>
          <div style={baseStyle}>{children}</div>
          {isStrobe && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "#FFFFFF",
                opacity: 0.85,
                pointerEvents: "none",
                mixBlendMode: "difference",
              }}
            />
          )}
        </>
      );
    }
    default:
      return <div style={baseStyle}>{children}</div>;
  }
};

export interface WhipPanTransitionProps {
  direction?: PanDirection;
  durationFrames?: number;
  children: React.ReactNode;
}

export const WhipPanTransition: React.FC<WhipPanTransitionProps> = ({
  direction = "left",
  durationFrames = 8,
  children,
}) => <KineticTransition type="whip_pan" direction={direction} durationFrames={durationFrames}>{children}</KineticTransition>;

export interface IrisPortalTransitionProps {
  durationFrames?: number;
  children: React.ReactNode;
}

export const IrisPortalTransition: React.FC<IrisPortalTransitionProps> = ({
  durationFrames = 10,
  children,
}) => <KineticTransition type="iris_portal" durationFrames={durationFrames}>{children}</KineticTransition>;

export interface ShutterFlashTransitionProps {
  durationFrames?: number;
  children: React.ReactNode;
}

export const ShutterFlashTransition: React.FC<ShutterFlashTransitionProps> = ({
  durationFrames = 6,
  children,
}) => <KineticTransition type="shutter_flash" durationFrames={durationFrames}>{children}</KineticTransition>;

export interface SplitWipeTransitionProps {
  direction?: PanDirection;
  durationFrames?: number;
  children: React.ReactNode;
}

export const SplitWipeTransition: React.FC<SplitWipeTransitionProps> = ({
  direction = "left",
  durationFrames = 8,
  children,
}) => <KineticTransition type="split_wipe" direction={direction} durationFrames={durationFrames}>{children}</KineticTransition>;

export interface MatchScaleTransitionProps {
  durationFrames?: number;
  children: React.ReactNode;
}

export const MatchScaleTransition: React.FC<MatchScaleTransitionProps> = ({
  durationFrames = 10,
  children,
}) => <KineticTransition type="match_scale" durationFrames={durationFrames}>{children}</KineticTransition>;

export interface ImpactStrobeTransitionProps {
  durationFrames?: number;
  children: React.ReactNode;
}

export const ImpactStrobeTransition: React.FC<ImpactStrobeTransitionProps> = ({
  durationFrames = 4,
  children,
}) => <KineticTransition type="impact_strobe" durationFrames={durationFrames}>{children}</KineticTransition>;