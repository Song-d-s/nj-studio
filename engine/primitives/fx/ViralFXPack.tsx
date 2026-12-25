import React, { useId } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  LaserSlashCut,
  OpticalShutterBlur,
  LaserSlashCutProps,
  OpticalShutterBlurProps,
} from "./CinemaProFX";

export { LaserSlashCut, OpticalShutterBlur };
export type { LaserSlashCutProps, OpticalShutterBlurProps };

export const VIRAL_FX_PACK = [
  "ImpactShake",
  "RGBChromaticSplit",
  "ExposureFlashPump",
  "RadialZoomBlur",
  "GlitchScanTear",
  "LaserSlashCut",
  "OpticalShutterBlur",
  "HalationBloom",
  "PaperTearSwitch",
  "KineticMaskReveal",
  "TextBehindSubjectLayer",
] as const;

export type ViralFXName = (typeof VIRAL_FX_PACK)[number];

function pseudoNoise(frame: number, seed: number): number {
  const x = Math.sin((frame + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

// ============================================================================
// 1. ImpactShake — Deterministic GSAP RoughEase damped multi-axis camera hit
// ============================================================================
export interface ImpactShakeProps {
  children: React.ReactNode;
  triggerFrame?: number;
  decayFrames?: number;
  intensityPx?: number;
  rotDeg?: number;
  seed?: number;
  style?: React.CSSProperties;
}

export const ImpactShake: React.FC<ImpactShakeProps> = ({
  children,
  triggerFrame = 0,
  decayFrames = 12,
  intensityPx = 10,
  rotDeg = 0.85,
  seed = 7,
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - triggerFrame;
  let tx = 0;
  let ty = 0;
  let rot = 0;

  if (rel >= 0 && rel < decayFrames) {
    const damp = Math.pow(1 - rel / Math.max(1, decayFrames), 2.1);
    tx = pseudoNoise(frame, seed) * intensityPx * damp;
    ty = pseudoNoise(frame, seed + 19) * intensityPx * damp;
    rot = pseudoNoise(frame, seed + 41) * rotDeg * damp;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`,
        willChange: "transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// 2. RGBChromaticSplit — True SVG channel separation on bass hits
// ============================================================================
export interface RGBChromaticSplitProps {
  children: React.ReactNode;
  triggerFrame?: number;
  decayFrames?: number;
  maxOffsetPx?: number;
  constantOffsetPx?: number;
  style?: React.CSSProperties;
}

export const RGBChromaticSplit: React.FC<RGBChromaticSplitProps> = ({
  children,
  triggerFrame = 0,
  decayFrames = 10,
  maxOffsetPx = 9,
  constantOffsetPx = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const rawId = useId().replace(/[:]/g, "");
  const filterId = `rgb-split-${rawId}`;
  const rel = frame - triggerFrame;

  const burst =
    rel >= 0 && rel < decayFrames
      ? Math.pow(1 - rel / Math.max(1, decayFrames), 1.8) * maxOffsetPx
      : 0;
  const offset = constantOffsetPx + burst;

  if (offset <= 0.15) {
    return (
      <div style={{ width: "100%", height: "100%", ...style }}>{children}</div>
    );
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", ...style }}>
      <svg style={{ position: "absolute", width: 0, height: 0 }} aria-hidden>
        <defs>
          <filter id={filterId} x="-10%" y="-10%" width="120%" height="120%">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="redChan"
            />
            <feOffset in="redChan" dx={offset.toFixed(2)} dy="0" result="redShifted" />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="greenChan"
            />
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blueChan"
            />
            <feOffset in="blueChan" dx={(-offset).toFixed(2)} dy="0" result="blueShifted" />
            <feBlend mode="screen" in="redShifted" in2="greenChan" result="rg" />
            <feBlend mode="screen" in="rg" in2="blueShifted" />
          </filter>
        </defs>
      </svg>
      <div style={{ width: "100%", height: "100%", filter: `url(#${filterId})` }}>
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// 3. ExposureFlashPump — 1-frame white/gold bloom strobe decay
// ============================================================================
export interface ExposureFlashPumpProps {
  triggerFrame?: number;
  decayFrames?: number;
  peakOpacity?: number;
  tint?: string;
}

export const ExposureFlashPump: React.FC<ExposureFlashPumpProps> = ({
  triggerFrame = 0,
  decayFrames = 10,
  peakOpacity = 0.85,
  tint = "#FFF7E0",
}) => {
  const frame = useCurrentFrame();
  const rel = frame - triggerFrame;
  if (rel < 0 || rel >= decayFrames) return null;

  const opacity = peakOpacity * Math.pow(1 - rel / Math.max(1, decayFrames), 2.4);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: `radial-gradient(circle at 50% 45%, ${tint} 0%, rgba(255,255,255,0.2) 60%, transparent 100%)`,
        mixBlendMode: "screen",
        opacity: Number(opacity.toFixed(3)),
        zIndex: 85,
      }}
    />
  );
};

// ============================================================================
// 4. RadialZoomBlur — Whip-zoom scale + directional echo blur
// ============================================================================
export interface RadialZoomBlurProps {
  children: React.ReactNode;
  triggerFrame?: number;
  durationFrames?: number;
  peakScale?: number;
  maxBlurPx?: number;
  style?: React.CSSProperties;
}

export const RadialZoomBlur: React.FC<RadialZoomBlurProps> = ({
  children,
  triggerFrame = 0,
  durationFrames = 14,
  peakScale = 1.18,
  maxBlurPx = 10,
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - triggerFrame;

  let scale = 1;
  let blurPx = 0;
  let echoOpacity = 0;

  if (rel >= 0 && rel < durationFrames) {
    const p = rel / Math.max(1, durationFrames);
    const bell = Math.sin(Math.PI * p);
    scale = 1 + (peakScale - 1) * bell;
    blurPx = maxBlurPx * bell;
    echoOpacity = 0.25 * bell;
  }

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...style }}>
      {echoOpacity > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${(scale * 1.045).toFixed(4)})`,
            opacity: echoOpacity,
            filter: `blur(${(blurPx * 1.25).toFixed(1)}px)`,
            pointerEvents: "none",
          }}
        >
          {children}
        </div>
      )}
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${scale.toFixed(4)})`,
          filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "none",
          willChange: "transform, filter",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// ============================================================================
// 5. GlitchScanTear — Horizontal slice displacement bands
// ============================================================================
export interface GlitchScanTearProps {
  children: React.ReactNode;
  triggerFrame?: number;
  durationFrames?: number;
  maxShiftPx?: number;
  accentColor?: string;
  style?: React.CSSProperties;
}

export const GlitchScanTear: React.FC<GlitchScanTearProps> = ({
  children,
  triggerFrame = 0,
  durationFrames = 12,
  maxShiftPx = 36,
  accentColor = "#00E5FF",
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - triggerFrame;
  const active = rel >= 0 && rel < durationFrames;

  if (!active) {
    return <div style={{ width: "100%", height: "100%", ...style }}>{children}</div>;
  }

  const damp = 1 - rel / Math.max(1, durationFrames);
  const shiftA = pseudoNoise(frame, 11) * maxShiftPx * damp;
  const shiftB = pseudoNoise(frame, 37) * maxShiftPx * damp;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", ...style }}>
      <div style={{ width: "100%", height: "100%" }}>{children}</div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "inset(18% 0 64% 0)",
          transform: `translateX(${shiftA.toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: "inset(58% 0 24% 0)",
          transform: `translateX(${shiftB.toFixed(1)}px)`,
          pointerEvents: "none",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          top: "40%",
          left: 0,
          right: 0,
          height: 3,
          backgroundColor: accentColor,
          opacity: 0.65 * damp,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

// ============================================================================
// 8. HalationBloom — 35mm red-gold highlight glow
// ============================================================================
export interface HalationBloomProps {
  children: React.ReactNode;
  intensity?: number;
  blurPx?: number;
  haloTint?: string;
  style?: React.CSSProperties;
}

export const HalationBloom: React.FC<HalationBloomProps> = ({
  children,
  intensity = 0.28,
  blurPx = 18,
  haloTint = "rgba(255, 68, 42, 0.45)",
  style,
}) => {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", ...style }}>
      <div style={{ width: "100%", height: "100%" }}>{children}</div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          mixBlendMode: "screen",
          opacity: intensity,
          filter: `blur(${blurPx}px) contrast(1.4)`,
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(circle at 50% 45%, ${haloTint} 0%, transparent 70%)`,
          mixBlendMode: "screen",
          opacity: intensity * 0.6,
        }}
      />
    </div>
  );
};

// ============================================================================
// 9. PaperTearSwitch — Dark -> Warm Paper (#EDE8DC) organic tear wipe
// ============================================================================
export interface PaperTearSwitchProps {
  children: React.ReactNode;
  triggerFrame?: number;
  durationFrames?: number;
  paperColor?: string;
  direction?: "bottom-up" | "top-down" | "left-right";
}

export const PaperTearSwitch: React.FC<PaperTearSwitchProps> = ({
  children,
  triggerFrame = 0,
  durationFrames = 18,
  paperColor = "#EDE8DC",
  direction = "bottom-up",
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, Math.min(durationFrames, frame - triggerFrame));
  const raw = rel / Math.max(1, durationFrames);
  // silkyOut
  const eased = 1 - Math.pow(1 - raw, 3);

  const clipPct = interpolate(eased, [0, 1], [100, 0]);
  const clipPath =
    direction === "bottom-up"
      ? `inset(${clipPct.toFixed(1)}% 0 0 0)`
      : direction === "top-down"
      ? `inset(0 0 ${clipPct.toFixed(1)}% 0)`
      : `inset(0 ${clipPct.toFixed(1)}% 0 0)`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: paperColor,
        clipPath,
        willChange: "clip-path",
      }}
    >
      {/* Torn paper deckle edge */}
      {raw > 0.02 && raw < 0.98 && (
        <div
          style={{
            position: "absolute",
            top: direction === "bottom-up" ? `${clipPct}%` : undefined,
            left: 0,
            right: 0,
            height: 16,
            background: "linear-gradient(180deg, rgba(17,18,20,0.35), transparent)",
            pointerEvents: "none",
            zIndex: 30,
          }}
        />
      )}
      {children}
    </div>
  );
};

// ============================================================================
// 10. KineticMaskReveal — Center-out / split-bar GPU typography mask reveal
// ============================================================================
export interface KineticMaskRevealProps {
  children: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
  mode?: "center-out" | "split-horizontal" | "wipe-up";
  style?: React.CSSProperties;
}

export const KineticMaskReveal: React.FC<KineticMaskRevealProps> = ({
  children,
  startFrame = 0,
  durationFrames = 16,
  mode = "center-out",
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, Math.min(durationFrames, frame - startFrame));
  const u = rel / Math.max(1, durationFrames);
  const eased = 1 - Math.pow(1 - u, 3);

  let clipPath = "inset(0 0 0 0)";
  if (mode === "center-out") {
    const pad = ((1 - eased) * 50).toFixed(2);
    clipPath = `inset(0 ${pad}% 0 ${pad}%)`;
  } else if (mode === "split-horizontal") {
    const padV = ((1 - eased) * 50).toFixed(2);
    clipPath = `inset(${padV}% 0 ${padV}% 0)`;
  } else {
    const padTop = ((1 - eased) * 100).toFixed(2);
    clipPath = `inset(${padTop}% 0 0 0)`;
  }

  return (
    <div
      style={{
        clipPath,
        transform: `translateY(${((1 - eased) * 12).toFixed(2)}px)`,
        willChange: "clip-path, transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

