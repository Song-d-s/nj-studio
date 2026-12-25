import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeOvershootScale, aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — REDACTION BAR PEEL REVEAL
// Location: .\engine\primitives\doc_v9\RedactionBarPeel.tsx
// ============================================================================

export interface RedactedLine {
  readonly prefix: string;
  readonly revealedPhrase: string;
  readonly suffix?: string;
}

export interface RedactionBarPeelProps {
  memoTitle: string;
  lines: RedactedLine[];
  startFrame?: number;
  staggerFrames?: number;
  tiltDeg?: number;
}

export const RedactionBarPeel: React.FC<RedactionBarPeelProps> = ({
  memoTitle,
  lines,
  startFrame = 0,
  staggerFrames = 14,
  tiltDeg = -2.2,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const entryP = aeOvershootScale(Math.max(0, Math.min(1, (frame - startFrame) / 14)), 0.94, 1.02);

  return (
    <AbsoluteFill style={{ backgroundColor: "#141312", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
      />

      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: isVertical ? "88%" : "68%",
            padding: isVertical ? "44px 36px" : "56px 64px",
            borderRadius: 10,
            backgroundColor: "#F4F1EA",
            border: "2px solid rgba(18,18,18,0.28)",
            boxShadow: "0 30px 70px rgba(0,0,0,0.55)",
            transform: `rotate(${tiltDeg}deg) scale(${entryP.toFixed(4)})`,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: isVertical ? 18 : 22,
              fontWeight: 800,
              color: "#FF3B1D",
              letterSpacing: "0.1em",
              borderBottom: "2px solid rgba(18,18,18,0.18)",
              paddingBottom: 12,
            }}
          >
            {stripBannedDashes(memoTitle)}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {lines.map((ln, idx) => {
              const peelStart = startFrame + 8 + idx * staggerFrames;
              const peelP = aeSnap(Math.max(0, Math.min(1, (frame - peelStart) / 18)));
              const barLeftPct = peelP * 102;

              return (
                <div
                  key={idx}
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: isVertical ? 24 : 30,
                    fontWeight: 700,
                    color: "#121212",
                    lineHeight: 1.45,
                  }}
                >
                  <span>{stripBannedDashes(ln.prefix)} </span>
                  <span
                    style={{
                      position: "relative",
                      display: "inline-block",
                      padding: "2px 10px",
                      backgroundColor: "#FFE600",
                      overflow: "hidden",
                      verticalAlign: "bottom",
                    }}
                  >
                    <span>{stripBannedDashes(ln.revealedPhrase)}</span>
                    {/* Black Redaction Bar peeling open left-to-right */}
                    <span
                      style={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: `${barLeftPct.toFixed(1)}%`,
                        right: 0,
                        backgroundColor: "#111111",
                      }}
                    />
                  </span>
                  {ln.suffix && <span> {stripBannedDashes(ln.suffix)}</span>}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
