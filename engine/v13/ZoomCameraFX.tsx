/**
 * NJ Studio OS v13.3 - Zoom & Camera FX Pack
 * TalkingHeadPunchIn, RegionScreenZoom, CrashZoomImpact, FreezeFramePunch.
 * Skill: zoom_and_camera_fx
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig, OffthreadVideo } from "remotion";
import { violentSnap, whipZoom, velocityToOptics, breatheDrift } from "../v11/SpeedGraphCurves";

/* -------------------------------------------------------------------------- */
/* 1. TalkingHeadPunchIn                                                      */
/* -------------------------------------------------------------------------- */

export interface TalkingHeadPunchInProps {
  src: string;
  cutFrames: number[];
  baseScale?: number;
  punchScale?: number;
  crossfadeFrames?: number;
  style?: React.CSSProperties;
}

export const TalkingHeadPunchIn: React.FC<TalkingHeadPunchInProps> = ({
  src,
  cutFrames,
  baseScale = 1.0,
  punchScale = 1.12,
  crossfadeFrames = 4,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  let currentCut = 0;
  for (let i = 0; i < cutFrames.length; i++) {
    if (frame >= cutFrames[i]) currentCut = i + 1;
  }

  const isPunch = currentCut % 2 === 1;
  const targetScale = isPunch ? punchScale : baseScale;

  const prevCut = currentCut > 0 ? cutFrames[currentCut - 1] : 0;
  const nextCut = currentCut < cutFrames.length ? cutFrames[currentCut] : frame + 1000;
  const localProgress = Math.min(1, Math.max(0, (frame - prevCut) / crossfadeFrames));

  const scale = interpolate(localProgress, [0, 1], [isPunch ? baseScale : punchScale, targetScale], {
    easing: violentSnap,
  });

  const whip = whipZoom(localProgress);
  const { motionBlurPx } = velocityToOptics(whip.velocity);
  const clampedBlur = localProgress <= 0.15 ? motionBlurPx : 0;

  const drift = breatheDrift(frame, fps);

  return (
    <OffthreadVideo
      src={src}
      style={{
        width: width,
        height: height,
        objectFit: "cover",
        transform: `translate3d(${drift.x}px, ${drift.y}px, ${drift.z}px) rotateX(${drift.rx}deg) rotateY(${drift.ry}deg) rotateZ(${drift.rz}deg) scale(${scale})`,
        transformOrigin: "center center",
        filter: clampedBlur > 0 ? `blur(${clampedBlur}px)` : "none",
        willChange: "transform, filter",
        ...style,
      }}
    />
  );
};

/* -------------------------------------------------------------------------- */
/* 2. RegionScreenZoom                                                        */
/* -------------------------------------------------------------------------- */

export interface ZoomTarget {
  startFrame: number;
  endFrame: number;
  xPct: number;
  yPct: number;
  scale: number;
}

export interface RegionScreenZoomProps {
  src: string;
  zoomTargets: ZoomTarget[];
  ambientDimming?: number;
  spotlightRadius?: number;
  bezelThickness?: number;
  bezelColor?: string;
  style?: React.CSSProperties;
}

export const RegionScreenZoom: React.FC<RegionScreenZoomProps> = ({
  src,
  zoomTargets,
  ambientDimming = 0.35,
  spotlightRadius = 320,
  bezelThickness = 3,
  bezelColor = "#D4AF37",
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  let activeTarget: ZoomTarget | null = null;
  for (const target of zoomTargets) {
    if (frame >= target.startFrame && frame <= target.endFrame) {
      activeTarget = target;
      break;
    }
  }

  if (!activeTarget) {
    return (
      <OffthreadVideo
        src={src}
        style={{
          width,
          height,
          objectFit: "cover",
          ...style,
        }}
      />
    );
  }

  const localProgress = (frame - activeTarget.startFrame) / Math.max(1, activeTarget.endFrame - activeTarget.startFrame);
  const easedProgress = violentSnap(Math.max(0, Math.min(1, localProgress)));

  const startX = width / 2;
  const startY = height / 2;
  const targetX = activeTarget.xPct * width;
  const targetY = activeTarget.yPct * height;

  const currentX = interpolate(easedProgress, [0, 1], [startX, targetX]);
  const currentY = interpolate(easedProgress, [0, 1], [startY, targetY]);
  const currentScale = interpolate(easedProgress, [0, 1], [1, activeTarget.scale]);

  const translateX = width / 2 - currentX * currentScale;
  const translateY = height / 2 - currentY * currentScale;

  const dimming = interpolate(easedProgress, [0, 1], [0, ambientDimming]);
  const bezelOpacity = interpolate(easedProgress, [0, 0.3, 1], [0, 1, 1]);

  return (
    <div style={{ position: "relative", width, height, overflow: "hidden", ...style }}>
      <OffthreadVideo
        src={src}
        style={{
          width,
          height,
          objectFit: "cover",
          transform: `translate3d(${translateX}px, ${translateY}px, 0) scale(${currentScale})`,
          transformOrigin: "top left",
          filter: `brightness(${1 - dimming * 0.4})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "#050811",
          opacity: dimming,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: targetX * currentScale + translateX - spotlightRadius / 2,
          top: targetY * currentScale + translateY - spotlightRadius / 2,
          width: spotlightRadius,
          height: spotlightRadius,
          borderRadius: "50%",
          border: `${bezelThickness}px solid ${bezelColor}`,
          boxShadow: `0 0 48px ${bezelColor}, inset 0 0 32px rgba(255,255,255,0.08)`,
          opacity: bezelOpacity,
          pointerEvents: "none",
          background: `radial-gradient(circle at center, rgba(212,175,55,0.06) 0%, transparent 70%)`,
        }}
      />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. CrashZoomImpact                                                         */
/* -------------------------------------------------------------------------- */

export interface CrashZoomImpactProps {
  src: string;
  impactFrame: number;
  preScale?: number;
  impactScale?: number;
  preDurationFrames?: number;
  impactDurationFrames?: number;
  strobeFrames?: number;
  style?: React.CSSProperties;
}

export const CrashZoomImpact: React.FC<CrashZoomImpactProps> = ({
  src,
  impactFrame,
  preScale = 1.0,
  impactScale = 1.45,
  preDurationFrames = 12,
  impactDurationFrames = 6,
  strobeFrames = 2,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const totalDuration = preDurationFrames + impactDurationFrames;
  const localFrame = frame - (impactFrame - preDurationFrames);

  if (localFrame < 0) {
    return <OffthreadVideo src={src} style={{ width, height, objectFit: "cover", transform: `scale(${preScale})`, ...style }} />;
  }

  const progress = Math.min(1, localFrame / totalDuration);

  if (progress < preDurationFrames / totalDuration) {
    const preProgress = progress / (preDurationFrames / totalDuration);
    const scale = interpolate(preProgress, [0, 1], [preScale, preScale * 1.02], { easing: violentSnap });
    const whip = whipZoom(preProgress);
    const { motionBlurPx } = velocityToOptics(whip.velocity);
    const clampedBlur = preProgress < 0.8 ? motionBlurPx : 0;
    return (
      <OffthreadVideo
        src={src}
        style={{
          width,
          height,
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: clampedBlur > 0 ? `blur(${clampedBlur}px)` : "none",
          ...style,
        }}
      />
    );
  }

  const impactProgress = (progress - preDurationFrames / totalDuration) / (impactDurationFrames / totalDuration);
  const scale = interpolate(impactProgress, [0, 1], [preScale * 1.02, impactScale], { easing: (t) => t * t * t });
  const whip = whipZoom(impactProgress);
  const { motionBlurPx, rgbSplitPx } = velocityToOptics(whip.velocity);

  const isStrobe = Math.floor(impactProgress * strobeFrames) % 2 === 0 && impactProgress < 0.4;

  return (
    <>
      <OffthreadVideo
        src={src}
        style={{
          width,
          height,
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: `blur(${motionBlurPx}px) drop-shadow(${rgbSplitPx}px 0 0 #FF2A55) drop-shadow(${-rgbSplitPx}px 0 0 #00E5FF)`,
          ...style,
        }}
      />
      {isStrobe && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFFFFF",
            opacity: 0.75,
            pointerEvents: "none",
            mixBlendMode: "difference",
          }}
        />
      )}
    </>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. FreezeFramePunch                                                        */
/* -------------------------------------------------------------------------- */

export interface FreezeFramePunchProps {
  src: string;
  freezeFrame: number;
  holdFrames: number;
  punchInFrames?: number;
  punchOutFrames?: number;
  punchScale?: number;
  overlay?: React.ReactNode;
  style?: React.CSSProperties;
}

export const FreezeFramePunch: React.FC<FreezeFramePunchProps> = ({
  src,
  freezeFrame,
  holdFrames,
  punchInFrames = 8,
  punchOutFrames = 6,
  punchScale = 1.08,
  overlay,
  style = {},
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const totalDuration = punchInFrames + holdFrames + punchOutFrames;
  const startFrame = freezeFrame - punchInFrames;
  const localFrame = frame - startFrame;

  if (localFrame < 0) {
    return <OffthreadVideo src={src} style={{ width, height, objectFit: "cover", ...style }} />;
  }

  if (localFrame < punchInFrames) {
    const progress = localFrame / punchInFrames;
    const scale = interpolate(progress, [0, 1], [1, punchScale], { easing: violentSnap });
    const whip = whipZoom(progress);
    const { motionBlurPx } = velocityToOptics(whip.velocity);
    return (
      <OffthreadVideo
        src={src}
        style={{
          width,
          height,
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: motionBlurPx > 0 ? `blur(${motionBlurPx}px)` : "none",
          ...style,
        }}
      />
    );
  }

  if (localFrame < punchInFrames + holdFrames) {
    return (
      <>
        <OffthreadVideo
          src={src}
          style={{
            width,
            height,
            objectFit: "cover",
            transform: `scale(${punchScale})`,
            ...style,
          }}
        />
        {overlay}
      </>
    );
  }

  if (localFrame < totalDuration) {
    const progress = (localFrame - punchInFrames - holdFrames) / punchOutFrames;
    const scale = interpolate(progress, [0, 1], [punchScale, 1], { easing: violentSnap });
    const whip = whipZoom(1 - progress);
    const { motionBlurPx } = velocityToOptics(whip.velocity);
    const clampedBlur = progress < 0.8 ? motionBlurPx : 0;
    return (
      <OffthreadVideo
        src={src}
        style={{
          width,
          height,
          objectFit: "cover",
          transform: `scale(${scale})`,
          filter: clampedBlur > 0 ? `blur(${clampedBlur}px)` : "none",
          ...style,
        }}
      />
    );
  }

  return <OffthreadVideo src={src} style={{ width, height, objectFit: "cover", ...style }} />;
};