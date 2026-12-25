import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 7. VerticalSlotWordRoller.tsx + LabeledAgentCursor
// ============================================================================

export interface VerticalSlotWordRollerProps {
  words?: string[];
  startFrame?: number;
}

export const VerticalSlotWordRoller: React.FC<VerticalSlotWordRollerProps> = ({
  words = ["PRECISION", "FLUIDITY", "VELOCITY", "REAPER"],
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 25));

  const activeIdx = Math.min(words.length - 1, Math.floor(rel / 22));
  const translateY = activeIdx * 100;

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B", justifyContent: "center", alignItems: "center", overflow: "hidden" }}>
      {/* Masked Vertical Roller Container */}
      <div style={{ height: 100, overflow: "hidden", position: "relative", width: isVertical ? 900 : 1100, textAlign: "center" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            transform: `translateY(-${translateY}px)`,
            transition: "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        >
          {words.map((w, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={w}
                style={{
                  height: 100,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: isVertical ? 72 : 100,
                  color: isActive ? "#F5B82E" : "rgba(255,255,255,0.2)",
                  filter: isActive ? "none" : "blur(4px)",
                  transform: `scale(${isActive ? 1 : 0.92})`,
                  letterSpacing: "0.05em",
                }}
              >
                {stripBannedDashes(w)}
              </div>
            );
          })}
        </div>
      </div>

      {/* LabeledAgentCursor Component */}
      <LabeledAgentCursor startFrame={startFrame} />
    </AbsoluteFill>
  );
};

export const LabeledAgentCursor: React.FC<{ startFrame?: number }> = ({ startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 30));
  const cursorX = 300 + p * 350;
  const cursorY = 400 + Math.sin(rel * 0.1) * 40;

  return (
    <div
      style={{
        position: "absolute",
        left: cursorX,
        top: cursorY,
        zIndex: 99,
        pointerEvents: "none",
        transform: "translate(-10px, -10px)",
      }}
    >
      {/* Pointer SVG */}
      <svg width="32" height="32" viewBox="0 0 24 24" fill="#F5B82E" stroke="#07080B" strokeWidth="2">
        <polygon points="5,3 19,12 12,14 17,21 14,23 9,16 5,20" />
      </svg>

      {/* Floating Pill Badge below the pointer */}
      <div
        style={{
          marginTop: 6,
          marginLeft: 12,
          padding: "6px 14px",
          borderRadius: 20,
          backgroundColor: "#111215",
          border: "1px solid rgba(245,184,46,0.4)",
          boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
          whiteSpace: "nowrap",
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: 12,
          color: "#F5B82E",
          letterSpacing: "0.15em",
        }}
      >
        AGENT // APEX v9.9
      </div>
    </div>
  );
};
