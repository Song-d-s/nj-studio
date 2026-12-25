import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface BarDataPoint {
  label: string;
  value: string;
  heightPercent: number; // 0 to 100
}

export interface Chart_6BarMetallicGrowthProps {
  title?: string;
  subtitle?: string;
  bars?: BarDataPoint[];
  staggerFrames?: number;
  stylePack?: StylePackId;
}

/**
 * Chart_6BarMetallicGrowth — 9:16 (4.0s = 120 frames)
 * 6 sleek vertical metallic bars scale scaleY(0->1) left-to-right with 3-frame spring staggers.
 * Gradient: Dark steel -> #D4AF37 -> #FEF08A cap.
 */
export const Chart_6BarMetallicGrowth: React.FC<Chart_6BarMetallicGrowthProps> = ({
  title = "REVENUE TRAJECTORY",
  subtitle = "ANNUAL ADVERTISING PAYOUTS",
  bars = [
    { label: "2018", value: "$9.4B", heightPercent: 28 },
    { label: "2019", value: "$12.1B", heightPercent: 42 },
    { label: "2020", value: "$15.8B", heightPercent: 56 },
    { label: "2021", value: "$19.5B", heightPercent: 70 },
    { label: "2022", value: "$22.2B", heightPercent: 84 },
    { label: "2023", value: "$26.3B", heightPercent: 100 },
  ],
  staggerFrames = 3,
  stylePack = "ObsidianGold",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "radial-gradient(ellipse at 50% 40%, #11141d 0%, #060709 90%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "160px 70px 200px 70px",
        boxSizing: "border-box",
      }}
    >
      {/* Header (Zero Card) */}
      <div style={{ textAlign: "center", zIndex: 10 }}>
        <div
          style={{
            fontFamily: `'${pack.typography.mono}', monospace`,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.24em",
            color: pack.palette.accentPrimary,
            textTransform: "uppercase",
            marginBottom: 12,
          }}
        >
          {subtitle}
        </div>
        <div
          style={{
            fontFamily: `'${pack.typography.headline}', sans-serif`,
            fontSize: 76,
            fontWeight: 900,
            letterSpacing: "0.04em",
            color: pack.palette.ink,
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
      </div>

      {/* 6-Bar Growth Stage */}
      <div
        style={{
          width: "100%",
          height: 720,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          borderBottom: "2px solid rgba(255,255,255,0.18)",
          paddingBottom: 4,
          position: "relative",
          zIndex: 10,
        }}
      >
        {bars.map((bar, i) => {
          const delay = i * staggerFrames;
          const barSpring = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: springConfig.fluidEntrance,
          });

          const currentScaleY = interpolate(barSpring, [0, 1], [0, 1]);
          const valueOpacity = interpolate(barSpring, [0.4, 1], [0, 1], {
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={bar.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flex: 1,
                margin: "0 10px",
                height: "100%",
                justifyContent: "flex-end",
              }}
            >
              {/* Value Tag Above Bar */}
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 28,
                  letterSpacing: "0.04em",
                  color: i === bars.length - 1 ? "#FEF08A" : "#EDE8DC",
                  fontWeight: 900,
                  marginBottom: 12,
                  opacity: valueOpacity,
                  textShadow:
                    i === bars.length - 1
                      ? "0 0 20px rgba(254,240,138,0.8)"
                      : "none",
                }}
              >
                {bar.value}
              </div>

              {/* The Metallic Vertical Bar */}
              <div
                style={{
                  width: "100%",
                  height: `${bar.heightPercent * 0.82}%`,
                  transform: `scaleY(${currentScaleY})`,
                  transformOrigin: "bottom center",
                  background:
                    i === bars.length - 1
                      ? "linear-gradient(to top, #1e1e24 0%, #D4AF37 60%, #FEF08A 100%)"
                      : "linear-gradient(to top, #181920 0%, #3f3f46 60%, #a1a1aa 100%)",
                  borderRadius: "8px 8px 0 0",
                  boxShadow:
                    i === bars.length - 1
                      ? "0 0 35px rgba(212,175,55,0.5), inset 0 2px 0 #FEF08A"
                      : "inset 0 1px 0 rgba(255,255,255,0.4)",
                  borderTop: i === bars.length - 1 ? "2px solid #FEF08A" : "none",
                }}
              />

              {/* Label Under Bar */}
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.6)",
                  marginTop: 16,
                }}
              >
                {bar.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Summary Pill */}
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 24,
          fontWeight: 700,
          color: "#D4AF37",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        ▲ +180% INCREASE IN 5 YEARS
      </div>
    </div>
  );
};

