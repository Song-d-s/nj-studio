import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — KINETIC TIMELINE 3D (Z-DEPTH RULER + PINNED CONTRACT)
// Location: .\engine\primitives\doc_v9\KineticTimeline3D.tsx
// ============================================================================

export interface KineticTimeline3DProps {
  activeMilestone?: string;
  contractTitle?: string;
  contractAmount?: string;
  startFrame?: number;
}

export const KineticTimeline3D: React.FC<KineticTimeline3DProps> = ({
  activeMilestone = "APRIL 2025",
  contractTitle = "SOLE SOURCE AWARD",
  contractAmount = "$29,898,236",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const rel = Math.max(0, frame - startFrame);
  const p = aeSnap(Math.min(1, rel / 28));
  const cardPop = aeSnap(Math.max(0, Math.min(1, (rel - 8) / 18)));
  const arrowDraw = aeSnap(Math.max(0, Math.min(1, (rel - 14) / 16)));

  const driftX = (1 - p) * 140;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090B10", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.58,
          transform: `scale(${1.04 + p * 0.04})`,
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          perspective: 1200,
        }}
      >
        {/* Perspective-tilted 3D horizontal timeline ruler receding into Z-depth */}
        <div
          style={{
            position: "relative",
            width: isVertical ? 960 : 1580,
            height: isVertical ? 520 : 420,
            transform: `rotateX(34deg) rotateY(-8deg) translateX(${driftX}px)`,
            transformStyle: "preserve-3d",
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            paddingBottom: 40,
          }}
        >
          {/* Ruler Baseline */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 4,
              backgroundColor: "rgba(255, 255, 255, 0.52)",
              boxShadow: "0 0 18px rgba(255,255,255,0.22)",
            }}
          />

          {/* Fine White Tick Marks */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
              marginTop: -4,
            }}
          >
            {Array.from({ length: 37 }, (_, i) => {
              const isMajor = i % 6 === 0;
              return (
                <div
                  key={i}
                  style={{
                    width: isMajor ? 3 : 1.5,
                    height: isMajor ? 38 : 18,
                    backgroundColor: isMajor
                      ? "rgba(255,255,255,0.92)"
                      : "rgba(255,255,255,0.42)",
                  }}
                />
              );
            })}
          </div>

          {/* Distant Blurred Milestone: 2022 */}
          <div
            style={{
              position: "absolute",
              left: "8%",
              bottom: 66,
              filter: "blur(2.5px)",
              opacity: 0.55,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 40 : 52,
              color: "#A8B2C4",
            }}
          >
            2022
          </div>

          {/* Active Glowing Vermilion Milestone: APRIL 2025 */}
          <div
            style={{
              position: "absolute",
              left: "48%",
              bottom: 62,
              transform: "translateX(-50%)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 20,
                letterSpacing: "0.14em",
                color: "#FF3B1D",
                textShadow: "0 0 18px rgba(255,59,29,0.7)",
              }}
            >
              {stripBannedDashes(activeMilestone)}
            </div>
            <div
              style={{
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: isVertical ? 64 : 84,
                lineHeight: 1,
                color: "#FFFFFF",
                textShadow: "0 0 36px rgba(255, 59, 29, 0.55)",
              }}
            >
              2025
            </div>
          </div>

          {/* Distant Blurred Milestone: 2027 */}
          <div
            style={{
              position: "absolute",
              right: "8%",
              bottom: 66,
              filter: "blur(3px)",
              opacity: 0.48,
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 40 : 52,
              color: "#A8B2C4",
            }}
          >
            2027
          </div>
        </div>

        {/* Pinned Torn-Paper Contract Card + Hand-Drawn Arrow */}
        <div
          style={{
            position: "absolute",
            top: isVertical ? "18%" : "14%",
            left: "50%",
            transform: `translate(-50%, ${(1 - cardPop) * -40}px) rotate(-2.5deg) scale(${
              0.84 + 0.16 * cardPop
            })`,
            opacity: cardPop,
            backgroundColor: "#F4EFE3",
            color: "#111214",
            padding: isVertical ? "26px 32px" : "28px 42px",
            borderRadius: 6,
            boxShadow: "0 26px 70px rgba(0,0,0,0.75)",
            border: "1px solid rgba(0,0,0,0.16)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 16,
              letterSpacing: "0.14em",
              color: "#FF3B1D",
              marginBottom: 8,
            }}
          >
            {stripBannedDashes(contractTitle)}
          </div>
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: isVertical ? 42 : 52,
              letterSpacing: "-0.02em",
            }}
          >
            {stripBannedDashes(contractAmount)}
          </div>
        </div>

        {/* Sketchy Hand-Drawn SVG Arrow pointing from card to APRIL 2025 */}
        <svg
          width="160"
          height="140"
          viewBox="0 0 160 140"
          style={{
            position: "absolute",
            top: isVertical ? "35%" : "36%",
            left: "52%",
            overflow: "visible",
            pointerEvents: "none",
          }}
        >
          <path
            d="M 20 8 C 56 42, 72 86, 48 126"
            fill="none"
            stroke="#FF3B1D"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="180"
            strokeDashoffset={180 * (1 - arrowDraw)}
          />
          <path
            d="M 32 114 L 48 128 L 66 112"
            fill="none"
            stroke="#FF3B1D"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={arrowDraw}
          />
        </svg>
      </AbsoluteFill>

      {/* Dark Optical Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 48%, rgba(4,6,10,0.75) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
