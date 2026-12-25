import React, { useMemo } from "react";
import { Freeze, OffthreadVideo, useCurrentFrame, useVideoConfig } from "remotion";

export type VelocityCurvePreset = "phonk_drop" | "trailer_whip" | "smooth_doc";

export interface AudioPeakSample {
  frame: number;
  rms?: number;
  bass?: number;
  peak?: boolean;
}

export interface VelocityRampVideoProps {
  /** Pre-sliced all-keyframe (-c:v libx264 -g 1 -r 60) source clip */
  src: string;
  curve?: VelocityCurvePreset;
  /** Duration of the VelocityRampVideo block in composition frames */
  durationFrames?: number;
  sourceFps?: number;
  /** Target span of source footage (seconds) consumed across durationFrames */
  sourceSpanSec?: number;
  sourceOffsetSec?: number;
  /** Explicit impact frames (local to clip start) where speed drops cleanly into slow-mo */
  impactFrames?: number[];
  /** Optional audio_peaks.json array from extract_audio_peaks.py */
  audioPeaks?: AudioPeakSample[];
  minPeakGapFrames?: number;
  /** Mandatory v6.5+ edge-hygiene scale & anchor */
  scale?: number;
  objectPosition?: string;
  muted?: boolean;
  /** Enable automatic directional motion blur during >1.8x speed bursts */
  motionBlurEnabled?: boolean;
  style?: React.CSSProperties;
}

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

/**
 * Deterministic closed-form non-linear time remapper mirroring GSAP CustomEase curves.
 * Maps normalized composition progress u in [0,1] -> remapped source progress in [0,1].
 */
export function evaluateSpeedRampCurve(
  uRaw: number,
  curve: VelocityCurvePreset,
  impactNorms: number[] = []
): { remappedU: number; velocity: number } {
  const u = clamp01(uRaw);
  const eps = 0.002;

  const evalBase = (x: number): number => {
    const cx = clamp01(x);
    if (curve === "phonk_drop") {
      // Aggressive Phonk speed ramp: burst in, deep slow-mo dip at impact anchor, whip out
      const anchor = impactNorms.length > 0 ? impactNorms[0] : 0.42;
      const dip = 0.16 * Math.sin(Math.PI * cx) - 0.18 * Math.exp(-Math.pow((cx - anchor) / 0.16, 2));
      const base = cx < anchor
        ? Math.pow(cx / Math.max(0.05, anchor), 0.58) * anchor
        : anchor + Math.pow((cx - anchor) / Math.max(0.05, 1 - anchor), 1.45) * (1 - anchor);
      return clamp01(base + dip * 0.22);
    }
    if (curve === "trailer_whip") {
      // Steep S-curve whipInOut (0.76, 0, 0.24, 1)
      return cx < 0.5
        ? 4 * cx * cx * cx
        : 1 - Math.pow(-2 * cx + 2, 3) / 2;
    }
    // smooth_doc: silkyOut (0.16, 1, 0.3, 1) feel
    return 1 - Math.pow(1 - cx, 2.4);
  };

  const remappedU = evalBase(u);
  const nextU = evalBase(Math.min(1, u + eps));
  const prevU = evalBase(Math.max(0, u - eps));
  const velocity = Math.max(0.15, (nextU - prevU) / Math.max(0.0001, Math.min(1, u + eps) - Math.max(0, u - eps)));

  return { remappedU, velocity };
}

/**
 * VelocityRampVideo — NJ Studio OS v6.6 Speed-Ramp Engine
 * Remaps clip playback non-linearly onto all-keyframe <OffthreadVideo> clips using <Freeze>,
 * locking impact slow-mo drops to extract_audio_peaks.py transients.
 */
export const VelocityRampVideo: React.FC<VelocityRampVideoProps> = ({
  src,
  curve = "phonk_drop",
  durationFrames,
  sourceFps = 60,
  sourceSpanSec = 3.5,
  sourceOffsetSec = 0,
  impactFrames,
  audioPeaks,
  minPeakGapFrames = 45,
  scale = 1.09,
  objectPosition = "50% 25%",
  muted = true,
  motionBlurEnabled = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const totalFrames = Math.max(1, durationFrames ?? durationInFrames);

  const detectedImpactsNorm = useMemo(() => {
    if (impactFrames && impactFrames.length > 0) {
      return impactFrames.map((f) => clamp01(f / totalFrames));
    }
    if (audioPeaks && audioPeaks.length > 0) {
      const picked: number[] = [];
      let lastF = -minPeakGapFrames;
      for (const sample of audioPeaks) {
        if (sample.peak && sample.frame - lastF >= minPeakGapFrames && sample.frame < totalFrames) {
          picked.push(clamp01(sample.frame / totalFrames));
          lastF = sample.frame;
        }
      }
      if (picked.length > 0) return picked;
    }
    return [0.42];
  }, [impactFrames, audioPeaks, minPeakGapFrames, totalFrames]);

  const u = clamp01(frame / totalFrames);
  const { remappedU, velocity } = evaluateSpeedRampCurve(u, curve, detectedImpactsNorm);

  const remappedSourceSec = sourceOffsetSec + remappedU * sourceSpanSec;
  const targetSourceFrame = Math.max(0, Math.round(remappedSourceSec * sourceFps));

  const blurPx =
    motionBlurEnabled && velocity > 1.75
      ? Math.min(4.5, (velocity - 1.75) * 1.4)
      : 0;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${scale})`,
          transformOrigin: objectPosition,
          filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(2)}px)` : "none",
          willChange: "transform, filter",
        }}
      >
        <Freeze frame={targetSourceFrame}>
          <OffthreadVideo
            src={src}
            muted={muted}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition,
            }}
          />
        </Freeze>
      </div>
    </div>
  );
};

