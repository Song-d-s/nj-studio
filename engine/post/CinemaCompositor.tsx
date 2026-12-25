import React, { useId } from "react";
import { Img, useCurrentFrame, useVideoConfig } from "remotion";
import { FILM_GRAIN_256_DATA_URI } from "./filmGrainDataUri";

export type ColorGradePreset =
  | "ObsidianTealGold"
  | "Kodak2383Warm"
  | "EditorialPaperFilm"
  | "NoirCrimsonPunch";

export interface CameraVelocitySample {
  dx: number; // px/frame horizontal
  dy: number; // px/frame vertical
  dScale: number; // scale delta/frame
  dRot: number; // deg/frame
}

export interface CinemaCompositorProps {
  children: React.ReactNode;
  /** Optional foreground hero graphics rendered strictly unblurred above shallow-DOF background */
  foregroundOverlay?: React.ReactNode;
  colorGrade?: ColorGradePreset;
  /** Optional explicit per-frame camera velocity vector (or pass `whipActive` / keyframes) */
  velocity?: CameraVelocitySample;
  /** Optional velocity sampler receiving timeSec so optical shutter blur locks cleanly to camera motion */
  sampleVelocityAtTime?: (timeSec: number) => CameraVelocitySample;
  /** Film grain cadence (24fps stepped inside 60fps by default) */
  grainOpacity?: number;
  grainFps?: number;
  /** Chromatic edge fringing strength driven by velocity + subtle base amount */
  chromaticBasePx?: number;
  /** Optional film_halation_screen_overlay.jpg URL (via staticFile) composited with screen blend @ 0.22-0.28 */
  halationSrc?: string;
  halationOpacity?: number;
  /**
   * NJ Studio OS v8.0: Zero Black Edge-Scrims law.
   * Default topScrimOpacity and bottomScrimOpacity are strictly 0.
   */
  topScrimOpacity?: number;
  bottomScrimOpacity?: number;
  /**
   * NJ Studio OS v8.0: Soft edge vignette capped strictly <= 0.08 by default.
   * (For Concat MCP GPU base renders, keep concat.adjust vignette <= 12.)
   */
  vignette?: number;
  /**
   * NJ Studio OS v8.0: Shallow Depth-of-Field backdrop blur (default 0; 4-6px when a floating hero graphic is active).
   * Applies blur + 12% subtle dim ONLY to the background layer so foreground graphics pop without black bars.
   */
  backgroundDofBlur?: number;
  /** Optional dim ratio when backgroundDofBlur > 0 (defaults to 0.12 = 12% dim) */
  backgroundDofDim?: number;
  width?: number;
  height?: number;
  /** Disable all SVG color-matrix/blur filters, grain, and halation (for razor-sharp 16-bit pixel art) */
  bypassFilters?: boolean;
}

/**
 * Tight per-letter outline + multi-layer drop shadow helper (replaces black edge-scrim bars).
 */
export function getEditorialTextLegibilityStyle(options?: {
  outlineColor?: string;
  outlinePx?: number;
  shadowColor?: string;
}): React.CSSProperties {
  const outlineColor = options?.outlineColor ?? "#060709";
  const outlinePx = Math.max(1.5, Math.min(3.5, options?.outlinePx ?? 2.5));
  const shadowColor = options?.shadowColor ?? "rgba(0, 0, 0, 0.88)";

  return {
    WebkitTextStroke: `${outlinePx}px ${outlineColor}`,
    paintOrder: "stroke fill",
    textShadow: `0 2px 4px ${shadowColor}, 0 6px 18px ${shadowColor}, 0 12px 32px rgba(0, 0, 0, 0.55)`,
  };
}

/**
 * Unified 4x5 feColorMatrix + CSS post-grade presets matching FFmpeg lut/colorbalance targets.
 * v8.0: vignetteRgba alpha capped strictly <= 0.08 to eliminate dark edge frames.
 */
export const COLOR_GRADE_PROFILES: Record<
  ColorGradePreset,
  {
    matrix: string;
    cssFilter: string;
    vignetteRgba: string;
    ffmpegFilter: string;
  }
> = {
  ObsidianTealGold: {
    matrix:
      "1.04 -0.02 0.00 0 0.005  0.00 1.01 0.02 0 0.004  -0.02 0.04 1.05 0 0.008  0 0 0 1 0",
    cssFilter: "contrast(1.06) saturate(1.08)",
    vignetteRgba: "rgba(4, 8, 14, 0.08)",
    ffmpegFilter: "colorbalance=rs=-0.02:gs=0.01:bs=0.04:rh=0.04:gh=0.02:bh=-0.03,eq=contrast=1.06:saturation=1.08",
  },
  Kodak2383Warm: {
    matrix:
      "1.07 0.02 -0.02 0 0.012  0.01 1.02 -0.01 0 0.006  -0.04 0.01 0.96 0 0.004  0 0 0 1 0",
    cssFilter: "contrast(1.08) saturate(1.12)",
    vignetteRgba: "rgba(12, 7, 4, 0.08)",
    ffmpegFilter: "colorbalance=rs=0.03:gs=0.01:bs=-0.03:rh=0.05:gh=0.02:bh=-0.05,eq=contrast=1.08:saturation=1.12",
  },
  EditorialPaperFilm: {
    matrix:
      "1.02 0.01 0.00 0 0.008  0.01 1.01 0.00 0 0.006  0.00 0.00 0.97 0 0.002  0 0 0 1 0",
    cssFilter: "contrast(1.04) saturate(0.96)",
    vignetteRgba: "rgba(22, 18, 12, 0.06)",
    ffmpegFilter: "colorbalance=rs=0.02:gs=0.01:bs=-0.02,eq=contrast=1.04:saturation=0.96",
  },
  NoirCrimsonPunch: {
    matrix:
      "1.08 -0.03 -0.01 0 0.006  -0.02 0.98 0.00 0 0.000  -0.02 0.01 1.03 0 0.004  0 0 0 1 0",
    cssFilter: "contrast(1.11) saturate(1.14)",
    vignetteRgba: "rgba(10, 4, 6, 0.08)",
    ffmpegFilter: "colorbalance=rs=0.05:gs=-0.02:bs=0.02:rh=0.04:gh=-0.02:bh=0.0,eq=contrast=1.11:saturation=1.14",
  },
};

/**
 * CinemaCompositor — NJ Studio OS v8.0 Unified Post-Processing Pipeline
 * Applies across all composited layers:
 *   1. Velocity-coupled 180-degree optical camera motion blur
 *   2. Unified color-grade matrix preset
 *   3. Optional shallow-DOF background blur (4-6px + 12% subtle dim ONLY when foreground hero graphics are active)
 *   4. 24fps-stepped GPU-tiled 35mm organic film grain inside 60fps timeline
 *   5. Zero black edge-scrims by default (topScrimOpacity=0, bottomScrimOpacity=0, vignette <= 0.08)
 */
export const CinemaCompositor: React.FC<CinemaCompositorProps> = ({
  children,
  foregroundOverlay,
  colorGrade = "ObsidianTealGold",
  velocity,
  sampleVelocityAtTime,
  grainOpacity = 0.04,
  grainFps = 24,
  chromaticBasePx = 0.55,
  halationSrc,
  halationOpacity = 0.22,
  topScrimOpacity = 0,
  bottomScrimOpacity = 0,
  vignette = 0.06,
  backgroundDofBlur = 0,
  backgroundDofDim = 0.12,
  width = 1080,
  height = 1920,
  bypassFilters = false,
}) => {
  if (bypassFilters) {
    return (
      <div
        style={{
          position: "relative",
          width,
          height,
          overflow: "hidden",
          backgroundColor: "#060709",
          imageRendering: "pixelated",
        }}
      >
        {children}
        {foregroundOverlay}
      </div>
    );
  }
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const uid = useId().replace(/:/g, "");
  const gradeFilterId = `nj_grade_${uid}`;
  const blurFilterId = `nj_mob_blur_${uid}`;
  const chromaFilterId = `nj_chroma_${uid}`;

  const timeSec = frame / Math.max(1, fps);
  const vel: CameraVelocitySample =
    velocity ?? (sampleVelocityAtTime ? sampleVelocityAtTime(timeSec) : { dx: 0, dy: 0, dScale: 0, dRot: 0 });

  // 180-degree shutter optical directional blur
  const blurX = Math.min(18, Math.abs(vel.dx) * 0.48 + Math.abs(vel.dScale) * 280 + Math.abs(vel.dRot) * 1.4);
  const blurY = Math.min(14, Math.abs(vel.dy) * 0.48 + Math.abs(vel.dScale) * 280 + Math.abs(vel.dRot) * 1.1);
  const hasBlur = blurX > 0.35 || blurY > 0.35;

  // 24fps stepped seed for authentic 35mm cadence inside 60fps timeline
  const grainStep = Math.floor((frame * Math.max(1, grainFps)) / Math.max(1, fps));
  const speedScalar = Math.sqrt(vel.dx * vel.dx + vel.dy * vel.dy) + Math.abs(vel.dScale) * 420;
  const edgeFringePx = Math.min(4.2, chromaticBasePx + speedScalar * 0.09);

  const profile = COLOR_GRADE_PROFILES[colorGrade] ?? COLOR_GRADE_PROFILES.ObsidianTealGold;
  const clampedHalation = Math.max(0.22, Math.min(0.28, halationOpacity));
  const clampedVignette = Math.max(0, Math.min(0.08, vignette));
  const dofPx = Math.max(0, Math.min(12, backgroundDofBlur));
  const hasDof = dofPx > 0.1;
  const dofDimClamped = Math.max(0, Math.min(0.35, backgroundDofDim));

  const filterChain = [
    hasBlur ? `url(#${blurFilterId})` : "",
    `url(#${gradeFilterId})`,
    profile.cssFilter,
    hasDof ? `blur(${dofPx.toFixed(1)}px) brightness(${(1 - dofDimClamped).toFixed(3)})` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        backgroundColor: "#060709",
      }}
    >
      {/* Hidden SVG Filter Definitions */}
      <svg width={0} height={0} style={{ position: "absolute", pointerEvents: "none" }}>
        <defs>
          <filter id={gradeFilterId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={profile.matrix} />
          </filter>

          <filter id={blurFilterId}>
            <feGaussianBlur stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} />
          </filter>

          <filter id={chromaFilterId} x="-5%" y="-5%" width="110%" height="110%">
            <feOffset in="SourceGraphic" dx={edgeFringePx.toFixed(2)} dy="0" result="rShift" />
            <feColorMatrix
              in="rShift"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0"
              result="rOnly"
            />
            <feOffset in="SourceGraphic" dx={(-edgeFringePx).toFixed(2)} dy="0" result="bShift" />
            <feColorMatrix
              in="bShift"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0.35 0"
              result="bOnly"
            />
            <feBlend in="rOnly" in2="bOnly" mode="screen" />
          </filter>
        </defs>
      </svg>

      {/* Master Graded + Velocity-Blurred + Optional Shallow-DOF Background Stage */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: filterChain,
          transform: hasDof ? "scale(1.03)" : "none",
          transformOrigin: "center center",
          willChange: "filter, transform",
        }}
      >
        {children}
      </div>

      {/* Subtle Edge Chromatic Fringing Overlay (peaks cleanly on high-velocity whip moves) */}
      {edgeFringePx > 0.7 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 82,
            boxShadow: `inset ${edgeFringePx.toFixed(1)}px 0 ${(edgeFringePx * 5).toFixed(
              1
            )}px rgba(255, 42, 85, 0.14), inset -${edgeFringePx.toFixed(1)}px 0 ${(
              edgeFringePx * 5
            ).toFixed(1)}px rgba(0, 229, 255, 0.14)`,
          }}
        />
      )}

      {/* Film Halation Screen Overlay (mix-blend-mode: screen; opacity 0.22-0.28) */}
      {halationSrc && (
        <Img
          src={halationSrc}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            mixBlendMode: "screen",
            opacity: clampedHalation,
            pointerEvents: "none",
            zIndex: 84,
            transform: `scale(${(1.04 + (frame / Math.max(1, fps)) * 0.0056).toFixed(4)})`,
          }}
        />
      )}

      {/* 24fps-Stepped GPU-Tiled 35mm Film Grain Overlay (zero CPU feTurbulence) */}
      <div
        style={{
          position: "absolute",
          inset: -256,
          pointerEvents: "none",
          zIndex: 86,
          opacity: grainOpacity,
          mixBlendMode: "overlay",
          backgroundImage: `url(${FILM_GRAIN_256_DATA_URI})`,
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
          transform: `translate3d(${((grainStep * 73) % 256) - 128}px, ${((grainStep * 137) % 256) - 128}px, 0)`,
          willChange: "transform",
        }}
      />

      {/* Unified Soft Cinema Edge Vignette (capped <= 0.08 per v8.0 Zero Edge-Scrim Law) */}
      {clampedVignette > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 88,
            background: `radial-gradient(circle at 50% 48%, transparent 56%, rgba(4, 6, 10, ${clampedVignette.toFixed(3)}) 100%)`,
          }}
        />
      )}

      {/* Optional Top/Bottom Scrims (default 0 per v8.0 Zero Black Edge-Scrim Law) */}
      {topScrimOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 360,
            pointerEvents: "none",
            zIndex: 89,
            opacity: topScrimOpacity,
            background: "linear-gradient(to bottom, rgba(6, 7, 9, 0.72) 0%, transparent 100%)",
          }}
        />
      )}
      {bottomScrimOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 360,
            pointerEvents: "none",
            zIndex: 89,
            opacity: bottomScrimOpacity,
            background: "linear-gradient(to top, rgba(6, 7, 9, 0.72) 0%, transparent 100%)",
          }}
        />
      )}

      {/* Unblurred Foreground Graphics Slot (sits strictly above shallow-DOF background) */}
      {foregroundOverlay && (
        <div style={{ position: "absolute", inset: 0, zIndex: 92, pointerEvents: "none" }}>
          {foregroundOverlay}
        </div>
      )}
    </div>
  );
};

export default CinemaCompositor;
