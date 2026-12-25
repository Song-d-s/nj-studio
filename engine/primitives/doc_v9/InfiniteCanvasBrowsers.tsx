import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut, handheldCameraDrift } from "../../motion/aeCurves";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #26 INFINITE CANVAS BROWSERS
// Location: .\engine\primitives\doc_v9\InfiniteCanvasBrowsers.tsx
// ============================================================================

export interface CanvasBrowserWindow {
  title: string;
  tag: string;
  codeLine: string;
  accent?: string;
}

export interface InfiniteCanvasBrowsersProps {
  windows?: CanvasBrowserWindow[];
  startFrame?: number;
}

const DEFAULT_WINDOWS: CanvasBrowserWindow[] = [
  { title: "SAM.GOV REGISTRY", tag: "70CTD022FR0000170", codeLine: "MOD P00006   $29,898,236", accent: "#FF3B1D" },
  { title: "ONTOLOGY ENGINE", tag: "ENTITY GRAPH", codeLine: "SELECT * FROM case_index WHERE active = true;", accent: "#00E5FF" },
  { title: "PIPELINE TELEMETRY", tag: "SYNC 140MS", codeLine: "STATUS: STREAMING 14 AGENCIES", accent: "#F5B82E" },
  { title: "FIELD DISPATCH", tag: "PRIORITY PACKET", codeLine: "DELIVERY TARGET: 25 SEP 2025", accent: "#00E5FF" },
];

export const InfiniteCanvasBrowsers: React.FC<InfiniteCanvasBrowsersProps> = ({
  windows = DEFAULT_WINDOWS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / Math.max(18, durationInFrames)));
  const drift = handheldCameraDrift(frame, 11, 1.1);

  const panX = (0.5 - p) * (isVertical ? 140 : 280) + drift.x;
  const panY = (0.5 - p) * 60 + drift.y;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080E",
        overflow: "hidden",
        perspective: 1200,
      }}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(0,229,255,0.12) 0%, rgba(255,59,29,0.06) 40%, transparent 75%)",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) rotateX(8deg) rotateY(-10deg) rotate(${drift.rotateDeg.toFixed(
            2
          )}deg)`,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "repeat(2, 620px)",
            gap: isVertical ? 28 : 42,
            padding: isVertical ? "0 48px" : 0,
          }}
        >
          {windows.slice(0, 4).map((win, idx) => {
            const isHero = idx === 1;
            return (
              <div
                key={idx}
                style={{
                  width: isVertical ? 880 : 620,
                  padding: "24px 28px",
                  borderRadius: 16,
                  backgroundColor: "rgba(16, 20, 30, 0.88)",
                  border: `1.5px solid ${isHero ? win.accent ?? "#00E5FF" : "rgba(255,255,255,0.18)"}`,
                  boxShadow: isHero
                    ? "0 30px 80px rgba(0, 229, 255, 0.2)"
                    : "0 20px 50px rgba(0, 0, 0, 0.65)",
                  filter: idx === 0 || idx === 3 ? "blur(1.4px)" : "none",
                  opacity: idx === 0 || idx === 3 ? 0.78 : 1,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                    paddingBottom: 14,
                    marginBottom: 18,
                  }}
                >
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
                    <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
                    <div style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#27C93F" }} />
                  </div>
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 14,
                      fontWeight: 700,
                      color: win.accent ?? "#00E5FF",
                    }}
                  >
                    {stripBannedDashes(win.tag)}
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 900,
                    fontSize: 24,
                    color: "#F5F7FA",
                    marginBottom: 10,
                  }}
                >
                  {stripBannedDashes(win.title)}
                </div>
                <div
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 16,
                    color: "#9AA7BA",
                    backgroundColor: "rgba(0,0,0,0.35)",
                    padding: "12px 16px",
                    borderRadius: 8,
                  }}
                >
                  {stripBannedDashes(win.codeLine)}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
