import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { roughenEdges } from "@remotion/effects/roughen-edges";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeSnap } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — PAPER RIP PORTAL TRANSITION (CENTER-SPLIT FULL-FRAME PEEL)
// Location: .\engine\primitives\doc_v9\PaperRipPortal.tsx
// ============================================================================

export const PAPER_RIP_EFFECTS = [roughenEdges({ amount: 0.75, border: 22, seed: 19 })];

export interface PaperRipPortalProps {
  outgoing: React.ReactNode;
  incoming: React.ReactNode;
  transitionFrame?: number;
  durationFrames?: number;
}

export const PaperRipPortal: React.FC<PaperRipPortalProps> = ({
  outgoing,
  incoming,
  transitionFrame = 0,
  durationFrames = 24,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - transitionFrame;
  const rawP = Math.max(0, Math.min(1, rel / Math.max(1, durationFrames)));
  const p = aeSnap(rawP);

  if (rel <= 0) {
    return <AbsoluteFill>{outgoing}</AbsoluteFill>;
  }
  if (rel >= durationFrames) {
    return <AbsoluteFill>{incoming}</AbsoluteFill>;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {/* Incoming scene opens dramatically from the center */}
      <AbsoluteFill style={{ transform: `scale(${(1.06 - 0.06 * p).toFixed(4)})` }}>
        {incoming}
      </AbsoluteFill>

      {/* Left torn half sliding & rotating left (-105% X, -4deg) */}
      <AbsoluteFill
        style={{
          transformOrigin: "50% 50%",
          transform: `translate3d(${(-p * 105).toFixed(2)}%, 0, 0) rotate(${(-p * 4).toFixed(2)}deg)`,
          filter: "drop-shadow(16px 0 28px rgba(0,0,0,0.65))",
        }}
      >
        <AbsoluteFill style={{ clipPath: "inset(0 50% 0 0)" }}>{outgoing}</AbsoluteFill>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "calc(50% - 70px)",
            width: 140,
            pointerEvents: "none",
          }}
        >
          <Img
            src={getV9AssetSrc("torn_paper_edge_vertical_mask")}
            style={{ width: "100%", height: "100%", objectFit: "fill" }}
          />
        </div>
      </AbsoluteFill>

      {/* Right torn half sliding & rotating right (+105% X, +4deg) */}
      <AbsoluteFill
        style={{
          transformOrigin: "50% 50%",
          transform: `translate3d(${(p * 105).toFixed(2)}%, 0, 0) rotate(${(p * 4).toFixed(2)}deg)`,
          filter: "drop-shadow(-16px 0 28px rgba(0,0,0,0.65))",
        }}
      >
        <AbsoluteFill style={{ clipPath: "inset(0 0 0 50%)" }}>{outgoing}</AbsoluteFill>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: "calc(50% - 70px)",
            width: 140,
            pointerEvents: "none",
            transform: "scaleX(-1)",
          }}
        >
          <Img
            src={getV9AssetSrc("torn_paper_edge_vertical_mask")}
            style={{ width: "100%", height: "100%", objectFit: "fill" }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
