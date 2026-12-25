import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { StylePackId, getStylePack } from "../primitives/theme/ThemeTokens";

// ============================================================================
// NJ STUDIO OS v8.0 — EDITORIAL TYPOGRAPHY & AFTER-EFFECTS MOTION PHYSICS
// Location: .\engine\type\EditorialType.tsx
// ============================================================================

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

/**
 * aeSnap(progress): Aggressive exponential ease-out mimicking After Effects speed-graph
 * fast whip-in followed by a silky long settle.
 */
export function aeSnap(progress: number): number {
  const t = clamp01(progress);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.pow(2, -10 * t);
}

/**
 * aeOvershoot(progress): Crisp AE spring settle peaking at ~1.04x around t=0.55 and settling at 1.0.
 */
export function aeOvershoot(progress: number, peakOvershoot = 1.04): number {
  const t = clamp01(progress);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const amp = peakOvershoot - 1;
  // Fast exponential rise + damped half-cycle overshoot settle
  const base = 1 - Math.pow(2, -10 * t);
  const wave = Math.sin(t * Math.PI * 1.45) * Math.exp(-3.4 * t);
  return base + amp * 2.4 * wave;
}

/**
 * Convenience scale helper mapping aeOvershoot progress [0..1.04..1] from an entry scale -> 1.0.
 */
export function aeOvershootScale(
  progress: number,
  fromScale = 0.88,
  peakScale = 1.04
): number {
  const eased = aeOvershoot(progress, peakScale);
  return fromScale + (1 - fromScale) * eased;
}

/**
 * aeWhipBlur(velocity): Subtle directional motion blur (0-6px) proportional to instantaneous velocity.
 * Strictly returns 0 when at rest.
 */
export function aeWhipBlur(velocity: number, maxBlurPx = 6): number {
  const mag = Math.abs(velocity);
  if (mag < 0.04) return 0;
  return Math.min(maxBlurPx, mag * maxBlurPx * 0.85);
}

/**
 * recoilKick(frame, impactFrame): Subtle 2-3px downward/scale background recoil when a heavy hero title slams.
 */
export function recoilKick(
  frame: number,
  impactFrame: number,
  amplitudePx = 2.6,
  durationFrames = 14
): { x: number; y: number; scale: number } {
  const rel = frame - impactFrame;
  if (rel < 0 || rel >= durationFrames) {
    return { x: 0, y: 0, scale: 1 };
  }
  const u = rel / Math.max(1, durationFrames);
  const envelope = Math.sin(u * Math.PI) * Math.exp(-2.8 * u);
  return {
    x: 0,
    y: Number((amplitudePx * envelope * 1.65).toFixed(2)),
    scale: Number((1 - 0.014 * envelope).toFixed(4)),
  };
}

/**
 * Strips banned em-dash (U+2014) and en-dash (U+2013) cleanly from editorial copy.
 */
export function stripBannedDashes(input: string): string {
  return input.replace(/\s*[\u2014\u2013]\s*/g, ", ").replace(/,\s*,/g, ",");
}

type ParsedTokenKind = "sans" | "serif_italic" | "impact_num";

interface ParsedToken {
  text: string;
  kind: ParsedTokenKind;
}

function parseEditorialTokens(raw: string, autoHighlightNumerals: boolean): ParsedToken[] {
  const sanitized = stripBannedDashes(raw).trim();
  if (!sanitized) return [];

  // Supports *italic serif* phrases (may contain spaces) and ^impact^ markers
  const segments = sanitized.split(/(\*[^*]+\*|\^[^^]+\^)/g).filter(Boolean);
  const out: ParsedToken[] = [];

  for (const seg of segments) {
    if (seg.startsWith("*") && seg.endsWith("*") && seg.length > 2) {
      const inner = seg.slice(1, -1).trim();
      for (const word of inner.split(/\s+/)) {
        if (word) out.push({ text: word, kind: "serif_italic" });
      }
      continue;
    }
    if (seg.startsWith("^") && seg.endsWith("^") && seg.length > 2) {
      const inner = seg.slice(1, -1).trim();
      for (const word of inner.split(/\s+/)) {
        if (word) out.push({ text: word, kind: "impact_num" });
      }
      continue;
    }

    for (const word of seg.split(/\s+/)) {
      if (!word) continue;
      const isNumeric =
        autoHighlightNumerals &&
        (/^[\$₹€£#+\-]?\d[\d.,]*[%BMKmkxX+]*[:.,!?]?$/.test(word) ||
          /^\d+(?:fps|ms|s|px|LUFS)$/i.test(word));
      out.push({ text: word, kind: isNumeric ? "impact_num" : "sans" });
    }
  }

  return out;
}

export interface MixedEditorialHeadlineProps {
  /** Supports *word* for italic serif emphasis and ^token^ (or numeric values) for condensed impact numerals */
  text: string;
  startFrame?: number;
  /** 30-50ms per token stagger (default 40ms) */
  staggerMs?: number;
  /** Animation settle duration per token in frames (default 14) */
  tokenDurationFrames?: number;
  fontSize?: number;
  color?: string;
  serifColor?: string;
  impactColor?: string;
  /** Tight per-letter outline (2-3px) for zero-scrim legibility */
  outlineColor?: string;
  outlineWidthPx?: number;
  lineHeight?: number;
  align?: "left" | "center" | "right";
  maxWidth?: number | string;
  autoHighlightNumerals?: boolean;
  enableMotionBlur?: boolean;
  stylePack?: StylePackId;
  style?: React.CSSProperties;
}

/**
 * MixedEditorialHeadline — NJ Studio OS v8.0
 * Renders one cohesive headline pairing:
 *   - Bold grotesque sans (`Inter` / `Space Grotesk`, `-0.03em` tracking)
 *   - *Italic serif* (`Playfair Display` / `Instrument Serif` / Georgia italic) via `*word*`
 *   - Condensed heavy impact numerals (`Montserrat Black` / `Oswald`)
 * Animated with 30-50ms staggered `aeSnap` + `aeOvershoot` + instantaneous `aeWhipBlur`.
 */
export const MixedEditorialHeadline: React.FC<MixedEditorialHeadlineProps> = ({
  text,
  startFrame = 0,
  staggerMs = 40,
  tokenDurationFrames = 14,
  fontSize = 74,
  color,
  serifColor,
  impactColor,
  outlineColor,
  outlineWidthPx = 0,
  lineHeight = 1.04,
  align = "center",
  maxWidth = 940,
  autoHighlightNumerals = true,
  enableMotionBlur = true,
  stylePack,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pack = stylePack ? getStylePack(stylePack) : undefined;

  const resolvedInk = color ?? pack?.palette.ink ?? "#FFFFFF";
  const resolvedSerif = serifColor ?? pack?.palette.accentPrimary ?? "#FF3B1D";
  const resolvedImpact = impactColor ?? pack?.palette.accentPrimary ?? "#CCFF00";
  const isLightMode = pack?.mode === "light";
  const resolvedOutline =
    outlineColor ?? (isLightMode ? "rgba(244, 241, 234, 0.92)" : "#060709");
  const shadowColor = isLightMode ? "rgba(18, 18, 18, 0.16)" : "rgba(0, 0, 0, 0.86)";

  const tokens = React.useMemo(
    () => parseEditorialTokens(text, autoHighlightNumerals),
    [text, autoHighlightNumerals]
  );

  const clampedStaggerMs = Math.max(30, Math.min(50, staggerMs));
  const staggerFrames = Math.max(1, (clampedStaggerMs * fps) / 1000);
  const dur = Math.max(6, tokenDurationFrames);

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        justifyContent:
          align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center",
        columnGap: Math.round(fontSize * 0.28),
        rowGap: Math.round(fontSize * 0.12),
        maxWidth,
        width: "100%",
        margin: align === "center" ? "0 auto" : undefined,
        textAlign: align,
        lineHeight,
        ...style,
      }}
    >
      {tokens.map((tok, idx) => {
        const tokStart = startFrame + idx * staggerFrames;
        const pCur = clamp01((frame - tokStart) / dur);
        const pPrev = clamp01((frame - 1 - tokStart) / dur);

        const snapCur = aeSnap(pCur);
        const snapPrev = aeSnap(pPrev);
        const vel = (snapCur - snapPrev) * 2.4;
        const blurPx = enableMotionBlur ? aeWhipBlur(vel, 5.5) : 0;

        const yOffset = (1 - snapCur) * 34;
        const scaleVal = aeOvershootScale(pCur, 0.92, 1.04);
        const opacity = Math.min(1, snapCur * 1.9);

        let fontFamily = "'Inter', 'Space Grotesk', sans-serif";
        let fontStyle: "normal" | "italic" = "normal";
        let fontWeight = 800;
        let letterSpacing = "-0.03em";
        let tokColor = resolvedInk;
        let tokSize = fontSize;

        if (tok.kind === "serif_italic") {
          fontFamily = `'${pack?.typography.accent ?? "Playfair Display"}', 'Instrument Serif', Georgia, serif`;
          fontStyle = "italic";
          fontWeight = 700;
          letterSpacing = "-0.015em";
          tokColor = resolvedSerif;
          tokSize = Math.round(fontSize * 1.06);
        } else if (tok.kind === "impact_num") {
          fontFamily = "'Montserrat', 'Oswald', sans-serif";
          fontWeight = 900;
          letterSpacing = "-0.02em";
          tokColor = resolvedImpact;
          tokSize = Math.round(fontSize * 1.05);
        }

        const outlineStyle: React.CSSProperties =
          outlineWidthPx > 0
            ? {
                WebkitTextStroke: `${Math.min(3, Math.max(1.5, outlineWidthPx))}px ${resolvedOutline}`,
                paintOrder: "stroke fill",
              }
            : {};

        return (
          <span
            key={`${idx}-${tok.text}`}
            style={{
              display: "inline-block",
              fontFamily,
              fontStyle,
              fontWeight,
              fontSize: tokSize,
              letterSpacing,
              color: tokColor,
              opacity,
              transform: `translate3d(0, ${yOffset.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)})`,
              filter: blurPx > 0.25 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
              textShadow: isLightMode
                ? `0 2px 10px ${shadowColor}`
                : `0 2px 4px ${shadowColor}, 0 8px 24px ${shadowColor}`,
              willChange: "transform, opacity, filter",
              ...outlineStyle,
            }}
          >
            {tok.text}
          </span>
        );
      })}
    </div>
  );
};

export default MixedEditorialHeadline;
