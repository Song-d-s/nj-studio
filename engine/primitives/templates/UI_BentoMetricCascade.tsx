import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  AGENCY_CARD_SHADOW,
  AGENCY_CARD_TOP_RIM,
  AGENCY_SPOTLIGHT_GRADIENT,
  agencyStaggerFrames,
  motivatedDriftScale,
  studioSnap,
} from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface BentoMetricCard {
  label: string;
  value: string;
  delta?: string;
  fillPercent?: number;
  highlight?: boolean;
}

export interface UI_BentoMetricCascadeProps {
  title?: string;
  subtitle?: string;
  cards?: BentoMetricCard[];
  stylePack?: StylePackId;
}

/**
 * UI_BentoMetricCascade — NJ Studio OS v6.6.1 Agency Cinema Slab Edition
 * Matte smoked-glass cinema slabs with 1px top specular rim, multi-layer cinema shadow,
 * overhead radial spotlight, studioSnap staggered overshoot (80ms cadence),
 * continuous 0.4%/s drift, and live pulsing secondary telemetry indicator bars.
 */
export const UI_BentoMetricCascade: React.FC<UI_BentoMetricCascadeProps> = ({
  title = "LIVE TELEMETRY // BENTO CASCADE",
  subtitle = "VERIFIED REAL-TIME METRICS",
  cards = [
    { label: "CONCURRENT STREAMS", value: "2.48M", delta: "+34.2%", fillPercent: 86, highlight: true },
    { label: "PEAK RETENTION", value: "84.6%", delta: "+12.1%", fillPercent: 85 },
    { label: "LATENCY FLOOR", value: "11.4ms", delta: "-41.0%", fillPercent: 92 },
    { label: "VERIFIED NODES", value: "1,289", delta: "ACTIVE", fillPercent: 78 },
  ],
  stylePack = "Tilted3DMacroEditorial",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerEnter = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });
  const stageDrift = motivatedDriftScale(frame, fps, 1.0);
  const livePulse = 0.55 + 0.45 * Math.sin(frame * 0.14);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "90px 64px",
        boxSizing: "border-box",
        transform: `scale(${stageDrift.toFixed(4)})`,
        willChange: "transform",
      }}
    >
      {/* Header Lockup (-0.03em tracking) */}
      <div
        style={{
          marginBottom: 34,
          opacity: headerEnter,
          transform: `translate3d(0, ${interpolate(headerEnter, [0, 1], [22, 0]).toFixed(2)}px, 0)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: pack.palette.accentPrimary,
            marginBottom: 10,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: pack.palette.accentPrimary,
              boxShadow: `0 0 ${Math.round(8 + 8 * livePulse)}px ${pack.palette.accentPrimary}`,
              opacity: livePulse,
            }}
          />
          {title}
        </div>
        <div
          style={{
            fontFamily: `'${pack.typography.headline}', 'Inter', sans-serif`,
            fontSize: 52,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1.02,
            color: pack.palette.ink,
          }}
        >
          {subtitle}
        </div>
      </div>

      {/* 2x2 Smoked-Glass Cinema Slab Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          width: "100%",
        }}
      >
        {cards.slice(0, 4).map((card, idx) => {
          const delay = agencyStaggerFrames(idx + 1, 80, fps);
          const p = interpolate(frame, [delay, delay + 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: studioSnap,
          });
          const scaleP = interpolate(p, [0, 1], [0.92, 1.0]);
          const ty = interpolate(p, [0, 1], [32, 0]);
          const barWidth =
            (card.fillPercent ?? 80) * p +
            Math.sin(frame * 0.08 + idx * 1.3) * 3.5;

          return (
            <div
              key={card.label}
              style={{
                position: "relative",
                borderRadius: 20,
                padding: "30px 28px",
                background: `${AGENCY_SPOTLIGHT_GRADIENT}, linear-gradient(180deg, rgba(24, 29, 40, 0.90) 0%, rgba(10, 13, 20, 0.96) 100%)`,
                backdropFilter: "blur(10px)",
                WebkitBackdropFilter: "blur(10px)",
                border: "1px solid rgba(255, 255, 255, 0.07)",
                borderTop: AGENCY_CARD_TOP_RIM,
                boxShadow: `${AGENCY_CARD_SHADOW}, inset 0 1px 0 rgba(255,255,255,0.08)`,
                opacity: Math.min(1, p * 1.25),
                transform: `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scaleP.toFixed(4)})`,
                willChange: "transform, opacity",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: pack.palette.muted,
                  }}
                >
                  {card.label}
                </span>
                {card.delta && (
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 12,
                      fontWeight: 800,
                      padding: "4px 10px",
                      borderRadius: 999,
                      color: card.highlight ? "#060709" : pack.palette.accentPrimary,
                      backgroundColor: card.highlight
                        ? pack.palette.accentPrimary
                        : "rgba(255,255,255,0.08)",
                    }}
                  >
                    {card.delta}
                  </span>
                )}
              </div>

              <div
                style={{
                  fontFamily: `'${pack.typography.headline}', 'Montserrat', sans-serif`,
                  fontSize: 56,
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  color: "#FFFFFF",
                  marginBottom: 20,
                }}
              >
                {card.value}
              </div>

              {/* Continuous Live Secondary Micro-Motion Progress Bar */}
              <div
                style={{
                  width: "100%",
                  height: 7,
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.08)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.max(8, Math.min(100, barWidth)).toFixed(1)}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: card.highlight
                      ? `linear-gradient(90deg, ${pack.palette.accentPrimary}, ${pack.palette.accentSecondary})`
                      : pack.palette.accentPrimary,
                    boxShadow: `0 0 12px ${pack.palette.accentPrimary}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
