import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — SWISS BRUTALIST TYPE SLAM
// Location: .\engine\primitives\doc_v9\SwissBrutalistTypeSlam.tsx
// ============================================================================

export interface SwissBrutalistTypeSlamProps {
  words?: [string, string, string];
  caption?: string;
  startFrame?: number;
}

export const SwissBrutalistTypeSlam: React.FC<SwissBrutalistTypeSlamProps> = ({
  words = ["ZERO", "COMPETING", "BIDS"],
  caption = "SOLE SOURCE FEDERAL PROCUREMENT",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const rel = Math.max(0, frame - startFrame);
  const w1 = aeSnap(Math.min(1, rel / 11));
  const w2 = aeSnap(Math.max(0, Math.min(1, (rel - 5) / 11)));
  const w3 = aeSnap(Math.max(0, Math.min(1, (rel - 10) / 11)));

  const blur1 = (1 - w1) * 14;
  const blur2 = (1 - w2) * 14;
  const blur3 = (1 - w3) * 14;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0C10",
        overflow: "hidden",
        padding: isVertical ? "90px 54px" : "70px 100px",
      }}
    >
      {/* Subtle Swiss Asymmetric Grid Lines */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: isVertical ? "14%" : "22%",
            top: 0,
            bottom: 0,
            width: 1,
            backgroundColor: "rgba(255,255,255,0.09)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: isVertical ? "12%" : "18%",
            top: 0,
            bottom: 0,
            width: 1,
            backgroundColor: "rgba(255,255,255,0.09)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: "rgba(255,255,255,0.09)",
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "0 48px" : "0 96px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1620,
            display: "flex",
            flexDirection: "column",
            gap: isVertical ? 14 : 8,
          }}
        >
          {/* Row 1: Massive Grotesque Sans + Vivid Vermilion Geometric Accent Block */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 32,
              transform: `translateX(${(1 - w1) * -120}px)`,
              filter: `blur(${blur1}px)`,
              opacity: w1,
            }}
          >
            <div
              style={{
                width: isVertical ? 64 : 96,
                height: isVertical ? 64 : 96,
                backgroundColor: "#FF3B1D",
                flexShrink: 0,
              }}
            />
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isVertical ? 116 : 156,
                lineHeight: 0.92,
                letterSpacing: "-0.04em",
                color: "#F6F7FA",
              }}
            >
              {stripBannedDashes(words[0])}
            </div>
          </div>

          {/* Row 2: Bold Italic Serif Interlocking */}
          <div
            style={{
              alignSelf: "flex-end",
              transform: `translateX(${(1 - w2) * 140}px)`,
              filter: `blur(${blur2}px)`,
              opacity: w2,
              fontFamily: "'Playfair Display', Georgia, serif",
              fontStyle: "italic",
              fontWeight: 900,
              fontSize: isVertical ? 98 : 148,
              lineHeight: 0.96,
              letterSpacing: "-0.02em",
              color: "#FF3B1D",
            }}
          >
            {stripBannedDashes(words[1])}
          </div>

          {/* Row 3: Grotesque Sans + Minimalist White Directional Arrows */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              transform: `translateY(${(1 - w3) * 80}px)`,
              filter: `blur(${blur3}px)`,
              opacity: w3,
            }}
          >
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isVertical ? 116 : 156,
                lineHeight: 0.92,
                letterSpacing: "-0.04em",
                color: "#F6F7FA",
              }}
            >
              {stripBannedDashes(words[2])}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                gap: 14,
              }}
            >
              <svg width="110" height="32" viewBox="0 0 110 32">
                <line x1="0" y1="16" x2="104" y2="16" stroke="#FFFFFF" strokeWidth="3.5" />
                <polyline points="90,4 104,16 90,28" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
              </svg>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: isVertical ? 16 : 18,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "#A8B2C4",
                }}
              >
                {stripBannedDashes(caption)}
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
