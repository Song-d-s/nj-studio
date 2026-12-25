import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #44 CIRCULAR RADIAL GAUGE KPI
// Location: .\engine\primitives\doc_v9\CircularRadialGaugeKPI.tsx
// ============================================================================

export interface RadialGaugeItem {
  label: string;
  valueText: string;
  pct: number; // 0 to 1
  color: string;
}

export interface CircularRadialGaugeKPIProps {
  title?: string;
  gauges?: [RadialGaugeItem, RadialGaugeItem];
  startFrame?: number;
}

export const CircularRadialGaugeKPI: React.FC<CircularRadialGaugeKPIProps> = ({
  title = "DEPLOYMENT VELOCITY",
  gauges = [
    { label: "AUTOMATION", valueText: "94%", pct: 0.94, color: "#FF3B1D" },
    { label: "SPEEDUP", valueText: "3.4x", pct: 0.82, color: "#00E5FF" },
  ],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 22));

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("minimalist_glass_pedestal_stage")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "220px 56px 360px" : "70px 140px",
          gap: 44,
        }}
      >
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 40 : 48, color: "#F5F7FA", textAlign: "center" }}>
          {stripBannedDashes(title)}
        </div>

        <div style={{ display: "flex", flexDirection: isVertical ? "column" : "row", gap: isVertical ? 40 : 90 }}>
          {gauges.map((g, idx) => {
            const radius = 128;
            const circ = 2 * Math.PI * radius;
            const offset = circ * (1 - g.pct * p);
            return (
              <div key={idx} style={{ position: "relative", width: 310, height: 310, display: "flex", justifyContent: "center", alignItems: "center" }}>
                <svg width="310" height="310" viewBox="0 0 310 310" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="155" cy="155" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="22" />
                  <circle
                    cx="155"
                    cy="155"
                    r={radius}
                    fill="none"
                    stroke={g.color}
                    strokeWidth="22"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    style={{ filter: `drop-shadow(0 0 16px ${g.color})` }}
                  />
                </svg>
                <div style={{ position: "absolute", textAlign: "center" }}>
                  <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 56, color: "#FFFFFF" }}>
                    {stripBannedDashes(g.valueText)}
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 15, color: g.color, letterSpacing: "0.14em" }}>
                    {stripBannedDashes(g.label)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
