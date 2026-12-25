import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #52 TERMINAL COMMAND EXEC
// Location: .\engine\primitives\doc_v9\TerminalCommandExec.tsx
// ============================================================================

export interface TerminalCommandExecProps {
  command?: string;
  statusText?: string;
  startFrame?: number;
}

export const TerminalCommandExec: React.FC<TerminalCommandExecProps> = ({
  command = "sam query --award 70CTD022FR0000170 --verify",
  statusText = "200 OK   SOLE SOURCE CONFIRMED",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const cleanCmd = stripBannedDashes(command);
  const typedLen = Math.min(cleanCmd.length, Math.floor(rel * 3.2) + 6);
  const typed = cleanCmd.slice(0, typedLen);
  const barP = aeExpoOut(Math.max(0, Math.min(1, (rel - 10) / 14)));
  const showOutput = rel >= 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080D",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 44px 360px" : "80px 140px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1220,
          borderRadius: 18,
          backgroundColor: "#0D111A",
          border: "1.5px solid rgba(255,255,255,0.16)",
          boxShadow: "0 34px 90px rgba(0,0,0,0.78)",
          overflow: "hidden",
        }}
      >
        <div style={{ display: "flex", gap: 10, padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.08)", backgroundColor: "rgba(255,255,255,0.03)" }}>
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
          <div style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
        </div>

        <div style={{ padding: isVertical ? "32px 26px" : "42px 44px", fontFamily: "'JetBrains Mono', monospace", fontSize: isVertical ? 20 : 24, lineHeight: 1.65 }}>
          <div>
            <span style={{ color: "#00E5FF", fontWeight: 800 }}>$ </span>
            <span style={{ color: "#F5F7FA" }}>{typed}</span>
            <span style={{ color: "#FF3B1D" }}>_</span>
          </div>

          {showOutput && (
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ color: "#18C964", fontWeight: 800 }}>
                {stripBannedDashes(statusText)}
              </div>
              <div style={{ width: "100%", height: 12, borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                <div style={{ width: `${(barP * 100).toFixed(1)}%`, height: "100%", backgroundColor: "#00E5FF", boxShadow: "0 0 18px #00E5FF" }} />
              </div>
              <div style={{ color: "#9AA7BA", fontSize: isVertical ? 16 : 19 }}>
                {`{ "amount": "$29,898,236", "mod": "P00006", "competition": "NONE" }`}
              </div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
