import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { agencyStaggerFrames, studioSnap } from "../primitives/curves";

// ============================================================================
// 1. MaskedLineReveal — overflow:hidden baseline slide-up with studioSnap + 65-95ms stagger
// ============================================================================
export interface MaskedLineRevealProps {
  lines: string[];
  startFrame?: number;
  staggerMs?: number; // 65..95ms default 80ms
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: number | string;
  color?: string;
  accentIndices?: number[];
  accentColor?: string;
  lineHeight?: number;
  textAlign?: "left" | "center" | "right";
  style?: React.CSSProperties;
}

export const MaskedLineReveal: React.FC<MaskedLineRevealProps> = ({
  lines,
  startFrame = 0,
  staggerMs = 80,
  fontFamily = "'Montserrat', 'Inter', sans-serif",
  fontSize = 72,
  fontWeight = 900,
  color = "#FFFFFF",
  accentIndices = [],
  accentColor = "#FFD43B",
  lineHeight = 1.02,
  textAlign = "center",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%", ...style }}>
      {lines.map((line, idx) => {
        const delay = startFrame + agencyStaggerFrames(idx, staggerMs, fps);
        const p = interpolate(frame, [delay, delay + 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: studioSnap,
        });
        const yPct = interpolate(p, [0, 1], [108, 0]);
        const isAccent = accentIndices.includes(idx);

        return (
          <div key={idx} style={{ overflow: "hidden", width: "100%" }}>
            <div
              style={{
                fontFamily,
                fontSize,
                fontWeight,
                lineHeight,
                letterSpacing: "-0.03em",
                textAlign,
                color: isAccent ? accentColor : color,
                transform: `translate3d(0, ${yPct.toFixed(2)}%, 0)`,
                opacity: Math.min(1, p * 2.2),
                willChange: "transform, opacity",
              }}
            >
              {line}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 2. OpticalFocusPullText — blur-to-sharp + -0.03em tracking compression
// ============================================================================
export interface OpticalFocusPullTextProps {
  children: React.ReactNode;
  startFrame?: number;
  durationFrames?: number;
  startBlurPx?: number;
  style?: React.CSSProperties;
}

export const OpticalFocusPullText: React.FC<OpticalFocusPullTextProps> = ({
  children,
  startFrame = 0,
  durationFrames = 20,
  startBlurPx = 14,
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);
  const p = interpolate(rel, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });

  const blur = interpolate(p, [0, 1], [startBlurPx, 0]);
  const trackingEm = interpolate(p, [0, 1], [0.06, -0.03]);
  const scale = interpolate(p, [0, 1], [1.08, 1.0]);

  return (
    <div
      style={{
        filter: blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : "none",
        letterSpacing: `${trackingEm.toFixed(4)}em`,
        transform: `scale(${scale.toFixed(4)})`,
        opacity: Math.min(1, p * 1.6),
        willChange: "filter, transform, opacity",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// 3. AnimatedInkMark & RedactionBarSlam
// Real stroke-dashoffset hand-drawn red/gold ink underline/circle + solid black bar slam
// ============================================================================
export interface AnimatedInkMarkProps {
  children: React.ReactNode;
  variant?: "underline" | "circle";
  color?: string;
  startFrame?: number;
  durationFrames?: number;
  strokeWidth?: number;
}

export const AnimatedInkMark: React.FC<AnimatedInkMarkProps> = ({
  children,
  variant = "underline",
  color = "#E63946",
  startFrame = 8,
  durationFrames = 22,
  strokeWidth = 5,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);
  const p = interpolate(rel, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });

  const pathLen = variant === "circle" ? 560 : 280;
  const dashOffset = pathLen * (1 - p);

  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
      <span style={{ position: "relative", zIndex: 2 }}>{children}</span>
      <svg
        viewBox={variant === "circle" ? "0 0 220 90" : "0 0 260 24"}
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          left: variant === "circle" ? "-8%" : "0%",
          top: variant === "circle" ? "-18%" : undefined,
          bottom: variant === "underline" ? -6 : undefined,
          width: variant === "circle" ? "116%" : "100%",
          height: variant === "circle" ? "136%" : 14,
          pointerEvents: "none",
          zIndex: 1,
          overflow: "visible",
        }}
      >
        {variant === "underline" ? (
          <path
            d="M 4 14 Q 128 4 256 12"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={pathLen}
            strokeDashoffset={dashOffset}
          />
        ) : (
          <path
            d="M 18 45 C 18 12, 202 10, 204 45 C 206 78, 22 82, 16 48"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={pathLen}
            strokeDashoffset={dashOffset}
          />
        )}
      </svg>
    </span>
  );
};

export interface RedactionBarSlamProps {
  children: React.ReactNode;
  slamFrame?: number;
  durationFrames?: number;
  barColor?: string;
}

/**
 * Solid black redaction bar slam (never blur/pixelation, never yellow highlighter bar).
 */
export const RedactionBarSlam: React.FC<RedactionBarSlamProps> = ({
  children,
  slamFrame = 18,
  durationFrames = 8,
  barColor = "#060709",
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - slamFrame);
  const p = interpolate(rel, [0, Math.max(1, durationFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });

  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 8px" }}>
      {children}
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "8%",
          bottom: "6%",
          backgroundColor: barColor,
          transform: `scaleX(${p.toFixed(4)})`,
          transformOrigin: "left center",
          zIndex: 5,
        }}
      />
    </span>
  );
};

// ============================================================================
// 4. OdometerCounter — Mechanical slot-roller counter + SFX tick emitter
// ============================================================================
export interface OdometerCounterProps {
  value: string; // e.g. "$10B CAP", "MAY 14, 2025", "#1", "$3.79B"
  startFrame?: number;
  rollFrames?: number;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  style?: React.CSSProperties;
}

/**
 * Emits exact timestamps for mechanical_ui_tick SFX whenever digits step during odometer roll.
 */
export function emitOdometerSfxCues(
  value: string,
  startFrame: number,
  rollFrames = 26,
  fps = 60
): Array<{ frame: number; time_sec: number; bucket: "mechanical_ui_tick"; reason: string }> {
  const digitCount = value.replace(/[^0-9]/g, "").length;
  const ticks = Math.min(4, Math.max(1, digitCount));
  const step = Math.max(3, Math.floor(rollFrames / ticks));
  return Array.from({ length: ticks }, (_, i) => {
    const f = startFrame + i * step;
    return {
      frame: f,
      time_sec: Number((f / fps).toFixed(3)),
      bucket: "mechanical_ui_tick" as const,
      reason: `odometer_tick:${value}`,
    };
  });
}

export const OdometerCounter: React.FC<OdometerCounterProps> = ({
  value,
  startFrame = 0,
  rollFrames = 28,
  fontFamily = "'JetBrains Mono', monospace",
  fontSize = 86,
  color = "#FFFFFF",
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);
  const chars = value.split("");

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        fontFamily,
        fontSize,
        fontWeight: 900,
        letterSpacing: "-0.03em",
        color,
        ...style,
      }}
    >
      {chars.map((ch, idx) => {
        const isDigit = /[0-9]/.test(ch);
        if (!isDigit) {
          return (
            <span key={idx} style={{ display: "inline-block", whiteSpace: "pre" }}>
              {ch}
            </span>
          );
        }

        const targetDigit = parseInt(ch, 10);
        const charDelay = idx * 2;
        const p = interpolate(rel - charDelay, [0, Math.max(8, rollFrames - charDelay)], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: studioSnap,
        });

        // Slot wheel 0..9 + targetDigit (full 10-step roll before locking on target)
        const totalSteps = 10 + targetDigit;
        const currentYPercent = -(totalSteps * p) * 100;
        const wheelDigits = [...Array(10).keys(), ...Array(10).keys()];

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              height: "1.08em",
              lineHeight: "1.08em",
              overflow: "hidden",
              position: "relative",
              verticalAlign: "top",
            }}
          >
            <span
              style={{
                display: "flex",
                flexDirection: "column",
                transform: `translate3d(0, ${(currentYPercent / wheelDigits.length).toFixed(2)}%, 0)`,
                willChange: "transform",
              }}
            >
              {wheelDigits.map((d, wi) => (
                <span key={wi} style={{ height: "1.08em", lineHeight: "1.08em", textAlign: "center" }}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};

