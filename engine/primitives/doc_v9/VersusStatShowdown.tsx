import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeHeavySnap } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #35 VERSUS STAT SHOWDOWN (SPLIT GLOW + NUMERIC STATS)
// Location: .\engine\primitives\doc_v9\VersusStatShowdown.tsx
// ============================================================================

export interface VersusStatRow {
  label: string;
  leftPct: number;
  rightPct: number;
}

export interface VersusStatShowdownProps {
  optionA?: string;
  optionB?: string;
  winner?: "A" | "B";
  rows?: VersusStatRow[];
  startFrame?: number;
}

const DEFAULT_ROWS: VersusStatRow[] = [
  { label: "SPEED", leftPct: 0.35, rightPct: 0.92 },
  { label: "COVERAGE", leftPct: 0.48, rightPct: 0.96 },
  { label: "BUDGET", leftPct: 0.42, rightPct: 0.88 },
];

export const VersusStatShowdown: React.FC<VersusStatShowdownProps> = ({
  optionA = "LEGACY ICM",
  optionB = "IMMIGRATIONOS",
  winner = "B",
  rows = DEFAULT_ROWS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeHeavySnap(Math.min(1, rel / 20));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090F",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 48px 360px" : "80px 120px",
        overflow: "hidden",
      }}
    >
      {/* Split Ambient Glow: Cool Steel-Blue Left vs Warm Vermilion Right */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 22% 50%, rgba(43, 91, 132, 0.28) 0%, transparent 50%), radial-gradient(circle at 78% 50%, rgba(255, 59, 29, 0.26) 0%, transparent 50%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative", width: "100%", maxWidth: 1460, display: "flex", flexDirection: "column", gap: 36 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
          <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 30 : 42, color: "#9CC8F5" }}>
            {stripBannedDashes(optionA)}
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 22, color: "#F5B82E" }}>VS</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "10px 20px",
              borderRadius: 14,
              backgroundColor: winner === "B" ? "rgba(255, 59, 29, 0.14)" : "transparent",
              border: winner === "B" ? "1.5px solid rgba(255, 255, 255, 0.28)" : "none",
              boxShadow: winner === "B" ? "0 0 36px rgba(255, 59, 29, 0.25)" : "none",
            }}
          >
            <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 30 : 42, color: "#FFFFFF" }}>
              {stripBannedDashes(optionB)}
            </div>
            {winner === "B" && (
              <div style={{ padding: "6px 14px", borderRadius: 6, backgroundColor: "#FF3B1D", fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 14, color: "#FFFFFF" }}>
                SELECTED
              </div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          {rows.map((row, idx) => {
            const leftVal = Math.round(row.leftPct * 100 * p);
            const rightVal = Math.round(row.rightPct * 100 * p);
            return (
              <div key={idx} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ textAlign: "center", fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 16, letterSpacing: "0.18em", color: "#A8B2C4" }}>
                  {stripBannedDashes(row.label)}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14, height: 32 }}>
                  <div style={{ width: 64, textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 20, color: "#9CC8F5" }}>
                    {leftVal}%
                  </div>
                  <div style={{ flex: 1, display: "flex", justifyContent: "flex-end", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 8, overflow: "hidden", height: "100%" }}>
                    <div style={{ width: `${(row.leftPct * 100 * p).toFixed(1)}%`, backgroundColor: "#4C7CA8", height: "100%" }} />
                  </div>
                  <div style={{ flex: 1, display: "flex", justifyContent: "flex-start", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 8, overflow: "hidden", height: "100%" }}>
                    <div style={{ width: `${(row.rightPct * 100 * p).toFixed(1)}%`, backgroundColor: "#FF3B1D", height: "100%", boxShadow: "0 0 22px rgba(255,59,29,0.65)" }} />
                  </div>
                  <div style={{ width: 64, textAlign: "left", fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 20, color: "#FF6B4A" }}>
                    {rightVal}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
