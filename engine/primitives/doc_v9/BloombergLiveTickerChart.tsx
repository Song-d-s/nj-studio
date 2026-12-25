import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #29 BLOOMBERG LIVE TICKER CHART
// Location: .\engine\primitives\doc_v9\BloombergLiveTickerChart.tsx
// ============================================================================

export interface BloombergLiveTickerChartProps {
  ticker?: string;
  headline?: string;
  priceLabel?: string;
  startFrame?: number;
}

export const BloombergLiveTickerChart: React.FC<BloombergLiveTickerChartProps> = ({
  ticker = "PLTR   CONTRACT SURGE",
  headline = "FEDERAL AWARD MOMENTUM",
  priceLabel = "$29.9M",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 26));

  const curvePath = "M 80 420 L 280 390 L 460 405 L 680 310 L 890 330 L 1120 175 L 1360 95";
  const areaPath = `${curvePath} L 1360 480 L 80 480 Z`;
  const ev = evolvePath(p, curvePath);
  const len = getLength(curvePath);
  const head = getPointAtLength(curvePath, Math.max(0, Math.min(len, len * p)));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090D",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 48px 360px" : "70px 110px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1560,
          padding: isVertical ? "36px 28px" : "44px 52px",
          borderRadius: 18,
          backgroundColor: "#0C1018",
          border: "1.5px solid rgba(255,255,255,0.12)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.7)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 16, fontWeight: 800, color: "#FF5A2A" }}>
              {stripBannedDashes(ticker)}
            </div>
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: isVertical ? 32 : 40, fontWeight: 900, color: "#F5F7FA" }}>
              {stripBannedDashes(headline)}
            </div>
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 10,
              backgroundColor: "rgba(255, 59, 29, 0.16)",
              border: "1.5px solid #FF3B1D",
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 30,
              color: "#FF5A2A",
            }}
          >
            {stripBannedDashes(priceLabel)}
          </div>
        </div>

        <svg viewBox="0 0 1440 500" style={{ width: "100%", height: isVertical ? 380 : 440, overflow: "visible" }}>
          <defs>
            <linearGradient id="nj-v96-bb-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255, 59, 29, 0.36)" />
              <stop offset="100%" stopColor="rgba(255, 59, 29, 0)" />
            </linearGradient>
          </defs>

          {[120, 240, 360].map((y) => (
            <line key={y} x1="80" y1={y} x2="1360" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" />
          ))}

          <path d={areaPath} fill="url(#nj-v96-bb-fill)" opacity={p * 0.85} />
          <path
            d={curvePath}
            fill="none"
            stroke="#FF3B1D"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={ev.strokeDasharray}
            strokeDashoffset={ev.strokeDashoffset}
            style={{ filter: "drop-shadow(0 0 14px rgba(255, 59, 29, 0.7))" }}
          />

          {head && (
            <g>
              <line x1={head.x} y1="60" x2={head.x} y2="470" stroke="rgba(255,255,255,0.22)" strokeDasharray="5 5" />
              <circle cx={head.x} cy={head.y} r="14" fill="rgba(255, 59, 29, 0.35)" />
              <circle cx={head.x} cy={head.y} r="6.5" fill="#FFFFFF" stroke="#FF3B1D" strokeWidth="3" />
            </g>
          )}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
