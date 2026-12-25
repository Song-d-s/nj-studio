import React, { useMemo } from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { paper } from "@remotion/effects/paper";
import { roughenEdges } from "@remotion/effects/roughen-edges";
import { blur } from "@remotion/effects/blur";
import { chromaticAberration } from "@remotion/effects/chromatic-aberration";
import { aeHeavySnap, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — TACTILE PAPER STAGE & LAYERED ARCHIVAL EVIDENCE SPREAD
// Location: .\engine\primitives\doc_v9\TactilePaperStage.tsx
// ============================================================================

export function useSteppedFrame(targetFps = 12): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.max(1, Math.round(fps / Math.max(1, targetFps)));
  return Math.floor(frame / step) * step;
}

export interface TactileEffectsConfig {
  paperAmount?: number;
  roughenAmount?: number;
  lensBlurPx?: number;
  chromaticAmount?: number;
  seed?: number;
}

export function buildTactileEffects(cfg: TactileEffectsConfig = {}) {
  const {
    paperAmount = 0.35,
    roughenAmount = 0.55,
    lensBlurPx = 0,
    chromaticAmount = 0.08,
    seed = 14,
  } = cfg;

  return [
    paper({ amount: paperAmount, seed, colorFront: "#F4F1EA", colorBack: "#E5DEC9" }),
    roughenEdges({ amount: roughenAmount, border: 14, scale: 0.08, seed }),
    ...(lensBlurPx > 0 ? [blur({ radius: lensBlurPx })] : []),
    ...(chromaticAmount > 0 ? [chromaticAberration({ amount: chromaticAmount })] : []),
  ];
}

export interface TactileEvidenceCard {
  tag: string;
  value: string;
  note?: string;
  accent?: string;
  rotateDeg?: number;
}

export interface TactilePaperStageProps {
  children?: React.ReactNode;
  anchorHeadline?: string;
  cards?: TactileEvidenceCard[];
  paperTone?: string;
  roughenEdgesPx?: number;
  lensBlurPx?: number;
  chromaticPx?: number;
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  vignetteOpacity?: number;
}

const DEFAULT_SPREAD_CARDS: TactileEvidenceCard[] = [
  { tag: "AWARD DATE", value: "11 APR 2025", note: "SAM.GOV PUBLIC", rotateDeg: -3.4 },
  { tag: "OBLIGATION", value: "$29.89M", note: "NO COMPETING BIDS", accent: "#C92A1D", rotateDeg: 2.2 },
  { tag: "PROTOTYPE", value: "25 SEP 2025", note: "ICM MOD P00006", rotateDeg: -1.9 },
  { tag: "FOLLOW ON", value: "SEP 2027", note: "TOTAL ~$59.8M", accent: "#C92A1D", rotateDeg: 2.8 },
];

export const TactilePaperStage: React.FC<TactilePaperStageProps> = ({
  children,
  anchorHeadline = "THE SOLE SOURCE PAPER TRAIL",
  cards = DEFAULT_SPREAD_CARDS,
  paperTone = "#EFE7D6",
  roughenEdgesPx = 3,
  lensBlurPx = 0,
  cameraScale = 1,
  cameraX = 0,
  cameraY = 0,
  vignetteOpacity = 0.24,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const steppedFrame = useSteppedFrame(12);
  const drift = handheldCameraDrift(frame, 7, 0.85);
  const filterId = useMemo(
    () => `nj-v9-roughen-${Math.abs(Math.round(roughenEdgesPx * 10))}`,
    [roughenEdgesPx]
  );

  const grainShiftX = (steppedFrame * 13) % 48;
  const grainShiftY = (steppedFrame * 7) % 48;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: paperTone,
        overflow: "hidden",
      }}
    >
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <filter id={filterId}>
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.04"
              numOctaves="2"
              seed={12}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={roughenEdgesPx}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Camera-tracked tactile layer */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${(cameraX + drift.x).toFixed(1)}px, ${(
            cameraY + drift.y
          ).toFixed(1)}px, 0) scale(${(cameraScale * 1.02).toFixed(4)}) rotate(${drift.rotateDeg.toFixed(
            2
          )}deg)`,
          filter: lensBlurPx > 0 ? `blur(${lensBlurPx}px)` : undefined,
        }}
      >
        <Img
          src={getV9AssetSrc("aged_newsprint_blank")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.78,
          }}
        />
        <Img
          src={getV9AssetSrc("kraft_manila_dossier_folder_texture")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.16,
            mixBlendMode: "multiply",
          }}
        />

        {children ? (
          children
        ) : (
          <AbsoluteFill
            style={{
              justifyContent: "center",
              alignItems: "center",
              padding: isVertical ? "200px 48px 340px" : "70px 100px",
              gap: isVertical ? 36 : 48,
            }}
          >
            {/* Editorial Anchor Headline */}
            <div
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 900,
                fontSize: isVertical ? 54 : 64,
                color: "#161513",
                letterSpacing: "-0.02em",
                textAlign: "center",
                borderBottom: "3px solid #161513",
                paddingBottom: 14,
              }}
            >
              {stripBannedDashes(anchorHeadline)}
            </div>

            {/* Pinned Archival Evidence Cards + Connecting Red Thread */}
            <div
              style={{
                position: "relative",
                display: "flex",
                flexWrap: isVertical ? "wrap" : "nowrap",
                justifyContent: "center",
                alignItems: "center",
                gap: isVertical ? 28 : 34,
                maxWidth: 1680,
              }}
            >
              {!isVertical && (
                <svg
                  width="100%"
                  height="120"
                  viewBox="0 0 1560 120"
                  style={{
                    position: "absolute",
                    top: -28,
                    left: 0,
                    pointerEvents: "none",
                    zIndex: 4,
                  }}
                >
                  <path
                    d="M 195 40 Q 390 92 585 40 T 975 40 T 1365 40"
                    fill="none"
                    stroke="#C92A1D"
                    strokeWidth="3"
                    strokeDasharray="1600"
                    strokeDashoffset={1600 * (1 - aeHeavySnap(Math.min(1, frame / 28)))}
                    opacity="0.85"
                  />
                </svg>
              )}

              {cards.map((card, i) => {
                const enter = aeHeavySnap(Math.max(0, Math.min(1, (frame - i * 4) / 16)));
                const jitter = ((steppedFrame / 3 + i) % 2 === 0 ? 0.35 : -0.35);
                const rot = (card.rotateDeg ?? 0) + jitter;

                return (
                  <div
                    key={i}
                    style={{
                      position: "relative",
                      width: isVertical ? 410 : 350,
                      padding: "38px 28px 32px",
                      backgroundColor: i % 2 === 0 ? "#FAF6EC" : "#EFE3CA",
                      border: "1.5px solid rgba(22, 21, 19, 0.24)",
                      boxShadow: "0 22px 48px rgba(28, 22, 14, 0.24)",
                      transform: `translateY(${((1 - enter) * 60).toFixed(1)}px) rotate(${rot.toFixed(
                        2
                      )}deg) scale(${(0.86 + 0.14 * enter).toFixed(4)})`,
                      opacity: Math.min(1, enter * 1.4),
                      textAlign: "center",
                    }}
                  >
                    {/* 3D Red Pushpin */}
                    <div
                      style={{
                        position: "absolute",
                        top: -10,
                        left: "50%",
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        transform: "translateX(-50%)",
                        background: "radial-gradient(circle at 35% 30%, #FF6B5A, #B51D12)",
                        boxShadow: "0 6px 12px rgba(0,0,0,0.42)",
                        border: "1.5px solid rgba(0,0,0,0.28)",
                      }}
                    />

                    <div
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontWeight: 800,
                        fontSize: 15,
                        letterSpacing: "0.18em",
                        color: "#5F584D",
                        marginBottom: 12,
                      }}
                    >
                      {stripBannedDashes(card.tag)}
                    </div>
                    <div
                      style={{
                        fontFamily: "'Montserrat', sans-serif",
                        fontWeight: 900,
                        fontSize: 40,
                        lineHeight: 1.05,
                        color: card.accent ?? "#161513",
                        marginBottom: 10,
                      }}
                    >
                      {stripBannedDashes(card.value)}
                    </div>
                    {card.note && (
                      <div
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontWeight: 700,
                          fontSize: 14,
                          color: "#3F3A33",
                        }}
                      >
                        {stripBannedDashes(card.note)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* Subtle 12fps tactile grain + soft archival vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          backgroundImage:
            "radial-gradient(rgba(18,18,18,0.06) 1px, transparent 0)",
          backgroundSize: "24px 24px",
          backgroundPosition: `${grainShiftX}px ${grainShiftY}px`,
          opacity: 0.45,
        }}
      />
      {vignetteOpacity > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background: `radial-gradient(ellipse at center, transparent 58%, rgba(20,16,10,${vignetteOpacity}) 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
