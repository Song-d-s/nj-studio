import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.7 — #62 FOCUS BRACKET EXPLAINER
// Location: .\engine\primitives\doc_v9\FocusBracketExplainer.tsx
// ============================================================================

export interface FocusBracketNode {
  tag: string;
  label: string;
}

export interface FocusBracketExplainerProps {
  nodes?: FocusBracketNode[];
  accentColor?: string;
  startFrame?: number;
}

const DEFAULT_NODES: FocusBracketNode[] = [
  { tag: "01", label: "INGEST" },
  { tag: "02", label: "INDEX" },
  { tag: "03", label: "RESOLVE" },
  { tag: "04", label: "SCORE" },
  { tag: "05", label: "DISPATCH" },
];

export const FocusBracketExplainer: React.FC<FocusBracketExplainerProps> = ({
  nodes = DEFAULT_NODES,
  accentColor = "#18C964",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / Math.max(20, durationInFrames - 6)));

  const count = Math.min(5, nodes.length);
  const activeIdxFloat = p * (count - 1);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090F",
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 44px 360px" : "80px 90px",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 44, width: "100%", maxWidth: 1580 }}>
        {/* 5 Aligned Concept Nodes */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: isVertical ? "column" : "row",
            justifyContent: "center",
            alignItems: "center",
            gap: isVertical ? 18 : 26,
            width: "100%",
          }}
        >
          {nodes.slice(0, 5).map((node, idx) => {
            const dist = Math.abs(idx - activeIdxFloat);
            const inFocus = dist < 0.65;
            const blurPx = inFocus ? 0 : Math.min(6, (dist - 0.5) * 3.2);
            const alpha = inFocus ? 1 : 0.42;

            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  width: isVertical ? 460 : 276,
                  padding: isVertical ? "20px 28px" : "34px 22px",
                  borderRadius: 16,
                  backgroundColor: inFocus ? "rgba(18, 26, 38, 0.92)" : "rgba(14, 18, 28, 0.65)",
                  border: inFocus ? `2.5px solid ${accentColor}` : "1px solid rgba(255,255,255,0.14)",
                  boxShadow: inFocus ? `0 0 38px ${accentColor}44` : "none",
                  filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                  opacity: alpha,
                  textAlign: "center",
                  transform: `scale(${inFocus ? 1.05 : 0.96})`,
                }}
              >
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 800, fontSize: 15, color: inFocus ? accentColor : "#7C8798", letterSpacing: "0.18em" }}>
                  {stripBannedDashes(node.tag)}
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 26, color: "#FFFFFF", marginTop: 8 }}>
                  {stripBannedDashes(node.label)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Depth Slider Bar */}
        <div style={{ width: isVertical ? 460 : 720, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'JetBrains Mono', monospace", fontSize: 14, fontWeight: 800, color: "#8D99AE", letterSpacing: "0.14em" }}>
            <span>FOCUS PLANE</span>
            <span style={{ color: accentColor }}>NODE 0{Math.round(activeIdxFloat) + 1} LOCKED</span>
          </div>
          <div style={{ position: "relative", width: "100%", height: 8, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.12)" }}>
            <div
              style={{
                position: "absolute",
                left: `${(p * 100).toFixed(1)}%`,
                top: "50%",
                width: 22,
                height: 22,
                borderRadius: "50%",
                transform: "translate(-50%, -50%)",
                backgroundColor: "#FFFFFF",
                border: `4px solid ${accentColor}`,
                boxShadow: `0 0 18px ${accentColor}`,
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
