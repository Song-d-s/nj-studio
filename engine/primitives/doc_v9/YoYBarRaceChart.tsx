import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #53 YOY BAR RACE CHART
// Location: .\engine\primitives\doc_v9\YoYBarRaceChart.tsx
// ============================================================================

export interface YoYBarItem {
  year: string;
  valueNum: number;
  suffix?: string;
  isPeak?: boolean;
}

export interface YoYBarRaceChartProps {
  title?: string;
  bars?: YoYBarItem[];
  startFrame?: number;
}

const DEFAULT_BARS: YoYBarItem[] = [
  { year: "2023", valueNum: 8.4, suffix: "M" },
  { year: "2024", valueNum: 14.2, suffix: "M" },
  { year: "2025", valueNum: 29.9, suffix: "M", isPeak: true },
  { year: "2027", valueNum: 59.8, suffix: "M", isPeak: true },
];

export const YoYBarRaceChart: React.FC<YoYBarRaceChartProps> = ({
  title = "ANNUAL CONTRACT RUN RATE",
  bars = DEFAULT_BARS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const maxVal = Math.max(...bars.map((b) => b.valueNum), 1);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 52px 360px" : "70px 140px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 1380, display: "flex", flexDirection: "column", gap: 34 }}>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 38 : 48, color: "#F5F7FA" }}>
          {stripBannedDashes(title)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {bars.map((b, idx) => {
            const p = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 3) / 16)));
            const pct = (b.valueNum / maxVal) * 100 * p;
            const valNow = (b.valueNum * p).toFixed(1);
            return (
              <div key={idx} style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 90, fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 22, color: b.isPeak ? "#FFFFFF" : "#8D99AE" }}>
                  {stripBannedDashes(b.year)}
                </div>
                <div style={{ flex: 1, height: 42, borderRadius: 10, backgroundColor: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${pct.toFixed(1)}%`,
                      height: "100%",
                      backgroundColor: b.isPeak ? "#FF3B1D" : "#3A4E6C",
                      boxShadow: b.isPeak ? "0 0 24px rgba(255,59,29,0.55)" : "none",
                      borderRadius: 10,
                    }}
                  />
                </div>
                <div style={{ width: 130, textAlign: "right", fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 28, color: b.isPeak ? "#FF5A2A" : "#C4CDDC" }}>
                  ${valNow}{b.suffix ?? ""}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
