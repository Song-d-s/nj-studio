import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.9 — 6. CurvedArcStepper.tsx
// ============================================================================

export interface CurvedArcStepperProps {
  headline?: string;
  startFrame?: number;
}

export const CurvedArcStepper: React.FC<CurvedArcStepperProps> = ({
  headline = "THE APEX TRAJECTORY",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 30));

  const steps = [
    { num: "01", label: "INITIALIZE PROTOCOL", active: p > 0.15 },
    { num: "02", label: "GOLDEN REAPER WIPE", active: p > 0.45 },
    { num: "03", label: "APEX 60FPS RENDER", active: p > 0.75 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080B", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: isVertical ? "100px 50px" : "80px 120px", overflow: "hidden" }}>
      
      {/* Centered Kinetic Headline */}
      <div style={{ textAlign: "center", zIndex: 2, marginTop: 40 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", color: "#F5B82E", fontSize: 16, letterSpacing: "0.3em", marginBottom: 16 }}>
          MILESTONE SEQUENCE
        </div>
        <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 64 : 88, color: "#FFFFFF", lineHeight: 1.05 }}>
          {stripBannedDashes(headline)}
        </div>
      </div>

      {/* Bottom Curved Arc Stepper */}
      <div style={{ position: "relative", width: "100%", height: 220, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <svg width={isVertical ? 900 : 1200} height={180} viewBox="0 0 1200 180" style={{ position: "absolute", overflow: "visible" }}>
          <path
            d="M 100 140 Q 600 -20 1100 140"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="3"
            strokeDasharray="8 8"
          />
          <path
            d="M 100 140 Q 600 -20 1100 140"
            fill="none"
            stroke="#F5B82E"
            strokeWidth="4"
            strokeDasharray="1200"
            strokeDashoffset={1200 * (1 - p)}
            filter="drop-shadow(0 0 10px #F5B82E)"
          />
        </svg>

        {/* Milestone Nodes */}
        <div style={{ width: isVertical ? 860 : 1100, display: "flex", justifyContent: "space-between", zIndex: 5, padding: "0 40px" }}>
          {steps.map((step) => (
            <div key={step.num} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  backgroundColor: step.active ? "#F5B82E" : "#14161C",
                  color: step.active ? "#07080B" : "#8A8F98",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 800,
                  fontSize: 18,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  border: `2px solid ${step.active ? "#FFFFFF" : "rgba(255,255,255,0.1)"}`,
                  boxShadow: step.active ? "0 0 25px rgba(245,184,46,0.5)" : "none",
                  marginBottom: 16,
                  transition: "all 0.3s ease",
                }}
              >
                {step.num}
              </div>
              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 700,
                  fontSize: 16,
                  color: step.active ? "#FFFFFF" : "#666B78",
                  letterSpacing: "0.1em",
                }}
              >
                {stripBannedDashes(step.label)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
