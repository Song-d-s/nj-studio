import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { evolvePath } from "@remotion/paths";
import { aeExpoOut, aeHeavySnap } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #40 STOCK CHART CRASH ZOOM
// Location: .\engine\primitives\doc_v9\StockChartCrashZoom.tsx
// ============================================================================

export interface StockChartCrashZoomProps {
  mode?: "crash" | "rally";
  ticker?: string;
  callout?: string;
  startFrame?: number;
}

export const StockChartCrashZoom: React.FC<StockChartCrashZoomProps> = ({
  mode = "crash",
  ticker = "COMPETITOR BIDS",
  callout = "DROPPED TO 0%",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const drawP = aeExpoOut(Math.min(1, rel / 18));
  const zoomP = aeHeavySnap(Math.max(0, Math.min(1, (rel - 8) / 16)));
  const shakeDecay = rel >= 16 && rel <= 24 ? Math.sin(rel * 2.5) * (24 - rel) * 0.9 : 0;

  const isCrash = mode === "crash";
  const color = isCrash ? "#FF3B1D" : "#18C964";
  const path = isCrash
    ? "M 100 180 L 340 165 L 580 190 L 820 140 L 1060 440 L 1360 470"
    : "M 100 450 L 340 430 L 580 410 L 820 390 L 1060 140 L 1360 95";
  const ev = evolvePath(drawP, path);
  const pinX = 1060;
  const pinY = isCrash ? 440 : 140;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${(1 + 0.16 * zoomP).toFixed(4)}) translate3d(${shakeDecay.toFixed(1)}px, ${(
            shakeDecay * 0.6
          ).toFixed(1)}px, 0)`,
          transformOrigin: "68% 58%",
          padding: isVertical ? "220px 44px 360px" : "80px 120px",
        }}
      >
        <div style={{ width: "100%", maxWidth: 1460 }}>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 18, color, letterSpacing: "0.18em", marginBottom: 12 }}>
            {stripBannedDashes(ticker)}
          </div>
          <svg viewBox="0 0 1440 540" style={{ width: "100%", height: isVertical ? 380 : 460, overflow: "visible" }}>
            {[140, 280, 420].map((y) => (
              <line key={y} x1="80" y1={y} x2="1380" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="6 6" />
            ))}
            <path
              d={path}
              fill="none"
              stroke={color}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={ev.strokeDasharray}
              strokeDashoffset={ev.strokeDashoffset}
              style={{ filter: `drop-shadow(0 0 16px ${color})` }}
            />
            {zoomP > 0.2 && (
              <g opacity={zoomP}>
                <circle cx={pinX} cy={pinY} r="20" fill="none" stroke={color} strokeWidth="2.5" />
                <circle cx={pinX} cy={pinY} r="7" fill="#FFFFFF" stroke={color} strokeWidth="3" />
                <rect x={pinX - 135} y={isCrash ? pinY - 76 : pinY + 26} width="270" height="48" rx="8" fill="rgba(12,16,24,0.92)" stroke={color} strokeWidth="1.5" />
                <text
                  x={pinX}
                  y={isCrash ? pinY - 45 : pinY + 57}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="20"
                  fontWeight="900"
                  fontFamily="Montserrat, sans-serif"
                >
                  {stripBannedDashes(callout)}
                </text>
              </g>
            )}
          </svg>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
