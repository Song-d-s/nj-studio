import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — MECHANICAL SPLIT-FLAP COUNTER (NUMERIC-ONLY + 3D HINGE)
// Location: .\engine\primitives\doc_v9\SplitFlapCounter.tsx
// ============================================================================

export interface SplitFlapCounterProps {
  targetText: string;
  label?: string;
  startFrame?: number;
  flipDurationFrames?: number;
  accentColor?: string;
}

const NUMERIC_CHARS = "0123456789";
const ALPHA_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const SplitFlapCounter: React.FC<SplitFlapCounterProps> = ({
  targetText,
  label,
  startFrame = 0,
  flipDurationFrames = 26, // Locks all digits crisply by frame 36 (1.2s @ 30fps)
  accentColor = "#F5B82E",
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;
  const cleanTarget = stripBannedDashes(targetText).toUpperCase();
  const chars = cleanTarget.split("");

  const rel = Math.max(0, frame - startFrame);
  const camScale = interpolate(rel, [0, Math.max(1, durationInFrames)], [1.0, 1.06], {
    extrapolateRight: "clamp",
  });

  const tileW = isVertical ? 68 : 98;
  const tileH = isVertical ? 104 : 152;
  const fontSize = isVertical ? 54 : 80;

  return (
    <AbsoluteFill style={{ backgroundColor: "#111216", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("minimalist_glass_pedestal_stage")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.76,
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          gap: 32,
          transform: `scale(${camScale.toFixed(4)})`,
        }}
      >
        {label && (
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: isVertical ? 22 : 28,
              fontWeight: 800,
              color: accentColor,
              letterSpacing: "0.14em",
            }}
          >
            {stripBannedDashes(label)}
          </div>
        )}

        <div
          style={{
            display: "flex",
            gap: isVertical ? 8 : 12,
            flexWrap: "wrap",
            justifyContent: "center",
            padding: "0 32px",
            perspective: 900,
          }}
        >
          {chars.map((ch, idx) => {
            const isFixedPunct = ch === " " || ch === "," || ch === "." || ch === "$";
            const isDigit = /[0-9]/.test(ch);
            // Stagger left-to-right; all characters lock by frame 36
            const lockFrame =
              startFrame +
              Math.round((idx / Math.max(1, chars.length - 1)) * flipDurationFrames) +
              10;
            const locked = isFixedPunct || frame >= lockFrame;
            const flipStep = Math.floor(rel / 2);

            const pool = isDigit ? NUMERIC_CHARS : ALPHA_CHARS;
            const displayChar = locked
              ? ch
              : pool[(flipStep + idx * 3) % pool.length];

            const settleP = aeSnap(Math.max(0, Math.min(1, (frame - lockFrame) / 6)));
            // 3D rotateX flap motion on each flip step before lock
            const flapPhase = locked ? 0 : ((rel % 4) / 4) * -32;
            const blurY = locked ? 0 : 1.8;

            return (
              <div
                key={idx}
                style={{
                  position: "relative",
                  width: ch === "," || ch === "." ? tileW * 0.5 : tileW,
                  height: tileH,
                  borderRadius: 12,
                  background:
                    "linear-gradient(180deg, #2B2F3A 0%, #1E212A 49%, #13151C 51%, #0E1015 100%)",
                  border: "1.5px solid rgba(255,255,255,0.16)",
                  boxShadow: "0 20px 44px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.18)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  overflow: "hidden",
                  transform: `rotateX(${flapPhase.toFixed(1)}deg) scale(${locked ? 0.97 + 0.03 * settleP : 1})`,
                }}
              >
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 900,
                    fontSize,
                    color: ch === "$" || ch === "%" ? accentColor : "#F5F7FA",
                    filter: blurY > 0 ? `blur(${blurY}px)` : undefined,
                  }}
                >
                  {displayChar}
                </span>

                {/* Realistic Horizontal Center Hinge Seam + Pin Dots */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: "50%",
                    height: 3,
                    marginTop: -1.5,
                    backgroundColor: "rgba(0,0,0,0.85)",
                    boxShadow: "0 1px 0 rgba(255,255,255,0.08)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: 5,
                    top: "50%",
                    width: 5,
                    height: 8,
                    marginTop: -4,
                    borderRadius: 2,
                    backgroundColor: "#3B404E",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    right: 5,
                    top: "50%",
                    width: 5,
                    height: 8,
                    marginTop: -4,
                    borderRadius: 2,
                    backgroundColor: "#3B404E",
                  }}
                />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
