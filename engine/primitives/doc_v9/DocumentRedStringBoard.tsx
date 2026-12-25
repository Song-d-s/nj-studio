import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut, aeHeavySnap, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #41 DOCUMENT RED STRING BOARD
// Location: .\engine\primitives\doc_v9\DocumentRedStringBoard.tsx
// ============================================================================

export interface BoardPinItem {
  tag: string;
  label: string;
  xPct: number;
  yPct: number;
  rot: number;
}

export interface DocumentRedStringBoardProps {
  items?: BoardPinItem[];
  startFrame?: number;
}

const DEFAULT_PINS: BoardPinItem[] = [
  { tag: "FILING 01", label: "GS35F0086U", xPct: 18, yPct: 30, rot: -4 },
  { tag: "MODIFICATION", label: "P00006", xPct: 38, yPct: 62, rot: 3 },
  { tag: "AWARD", label: "$29.89M", xPct: 54, yPct: 28, rot: -2 },
  { tag: "PROTOTYPE", label: "25 SEP 2025", xPct: 72, yPct: 64, rot: 4 },
  { tag: "FOLLOW ON", label: "SEP 2027", xPct: 84, yPct: 32, rot: -3 },
];

export const DocumentRedStringBoard: React.FC<DocumentRedStringBoardProps> = ({
  items = DEFAULT_PINS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const panP = aeExpoOut(Math.min(1, rel / Math.max(18, durationInFrames)));
  const drift = handheldCameraDrift(frame, 5, 0.8);

  const camX = (0.5 - panP) * 90 + drift.x;

  return (
    <AbsoluteFill style={{ backgroundColor: "#14100C", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX.toFixed(1)}px, ${drift.y.toFixed(1)}px, 0) scale(1.08)`,
        }}
      >
        <Img
          src={getV9AssetSrc("cork_evidence_board_clean_dark")}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.86 }}
        />

        {/* Animated Red Yarn Connectors */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
          {items.slice(0, 4).map((it, idx) => {
            const nxt = items[idx + 1];
            const segP = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 4) / 14)));
            const x2 = it.xPct + (nxt.xPct - it.xPct) * segP;
            const y2 = it.yPct + (nxt.yPct - it.yPct) * segP;
            return (
              <line
                key={idx}
                x1={it.xPct}
                y1={it.yPct}
                x2={x2}
                y2={y2}
                stroke="#D92B1E"
                strokeWidth="0.45"
                style={{ filter: "drop-shadow(0 0.4px 0.6px rgba(0,0,0,0.7))" }}
              />
            );
          })}
        </svg>

        {items.slice(0, 5).map((item, idx) => {
          const p = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 3) / 12)));
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: `${item.xPct}%`,
                top: `${item.yPct}%`,
                transform: `translate(-50%, -50%) rotate(${item.rot}deg) scale(${(0.84 + 0.16 * p).toFixed(4)})`,
                opacity: p,
                width: isVertical ? 240 : 250,
                padding: "22px 18px",
                backgroundColor: "#F4EFE3",
                boxShadow: "0 18px 40px rgba(0,0,0,0.65)",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -8,
                  left: "50%",
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  transform: "translateX(-50%)",
                  background: "radial-gradient(circle at 35% 30%, #FF6B5A, #B51D12)",
                  boxShadow: "0 4px 8px rgba(0,0,0,0.45)",
                }}
              />
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 800, color: "#7C231A" }}>
                {stripBannedDashes(item.tag)}
              </div>
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 26, fontWeight: 900, color: "#151515", marginTop: 6 }}>
                {stripBannedDashes(item.label)}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
