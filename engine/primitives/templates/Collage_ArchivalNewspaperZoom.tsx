import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { agencyStaggerFrames, motivatedDriftScale, studioSnap } from "../curves";
import { TiltedMacroDOFStage } from "../fx/CinemaProFX";
import { MASTER_VAULT_ASSETS, StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface Collage_ArchivalNewspaperZoomProps {
  masthead?: string;
  issueMeta?: string;
  headlineLead?: string;
  highlightedStat?: string;
  headlineTail?: string;
  subdeck?: string;
  bodySnippet?: string;
  underlineGradient?: string;
  backdropSrc?: string;
  tiltedDof?: boolean;
  stylePack?: StylePackId;
}

/**
 * Collage_ArchivalNewspaperZoom — NJ Studio OS v6.6.1 Overhaul
 * Permanently bans horizontal yellow highlighter bars.
 * Locks 3D tilted macro DOF (`TiltedMacroDOFStage`), masking-tape corners,
 * archival photographic paper texture backdrop, deep cast shadow, 0.4%/s drift,
 * and a headline-only animated red-to-gold gradient underline (`studioSnap`).
 */
export const Collage_ArchivalNewspaperZoom: React.FC<Collage_ArchivalNewspaperZoomProps> = ({
  masthead = "THE DAILY CHRONICLE • UNSEALED RECORD",
  issueMeta = "WASHINGTON, D.C. • VOL. CXXIV NO. 48 • AUGUST 2024",
  headlineLead = "Court unseals evidence revealing Google paid",
  highlightedStat = "$26.3 BILLION",
  headlineTail = "to lock down default search status.",
  subdeck = "Federal judge rules multi-billion annual payouts to Apple constituted illegal monopoly maintenance under Section 2.",
  bodySnippet = "Under confidential terms struck in 2021, Google handed over 36% of all Safari search advertising revenue. Documents produced at trial confirm the financial dependency reached tens of billions annually, foreclosing rival search engines from meaningful mobile distribution.",
  underlineGradient = "linear-gradient(90deg, #E63946 0%, #D4AF37 100%)",
  backdropSrc,
  tiltedDof = true,
  stylePack = "WarmPaperEditorial",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Motivated continuous 0.4%/s drift + studioSnap card settle (zero linear bounce-less pop)
  const enterDelay = agencyStaggerFrames(1, 75, fps);
  const entrance = interpolate(frame, [enterDelay, enterDelay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });

  const underlineStart = agencyStaggerFrames(2, 85, fps) + 10;
  const underlineProgress = interpolate(frame, [underlineStart, underlineStart + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });

  const stampDelay = agencyStaggerFrames(3, 85, fps) + 12;
  const tapeOpacity = interpolate(frame, [stampDelay, stampDelay + 12], [0, 0.88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: studioSnap,
  });

  const pushScale = motivatedDriftScale(frame, fps, 0.97);
  const cardScale = pushScale * interpolate(entrance, [0, 1], [0.94, 1.0]);
  const cardTranslateY = interpolate(entrance, [0, 1], [34, 0]);

  const resolvedBackdrop = backdropSrc ?? staticFile(MASTER_VAULT_ASSETS.backdrops.paperArchivalMaster);

  const paperCard = (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "70px 56px",
        boxSizing: "border-box",
        backgroundColor: "#EAE3D2",
      }}
    >
      {/* Layer 0: Master Archival Paper Backdrop (0.6x parallax scale) */}
      <Img
        src={resolvedBackdrop}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${(1.06 + (frame / Math.max(1, fps)) * 0.0024).toFixed(4)})`,
          filter: "contrast(1.04) brightness(0.98)",
          pointerEvents: "none",
        }}
      />

      {/* Newspaper Sheet with Cast Shadow & Masking-Tape Corners */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 910,
          backgroundColor: "rgba(249, 245, 236, 0.96)",
          color: "#111214",
          border: "1px solid rgba(17, 18, 20, 0.22)",
          borderTop: "4px solid #111214",
          borderBottom: "4px solid #111214",
          padding: "42px 34px",
          boxShadow: "0 28px 65px rgba(17,18,20,0.38), 0 8px 20px rgba(17,18,20,0.22)",
          transform: `translate3d(0, ${cardTranslateY.toFixed(2)}px, 0) scale(${cardScale.toFixed(4)})`,
          willChange: "transform",
          zIndex: 10,
        }}
      >
        {/* Masking Tape Corner Top-Left */}
        <div
          style={{
            position: "absolute",
            top: -16,
            left: -24,
            width: 112,
            height: 34,
            background: "linear-gradient(135deg, rgba(226, 208, 166, 0.86), rgba(212, 191, 145, 0.72))",
            border: "1px solid rgba(120, 100, 60, 0.28)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.16)",
            transform: "rotate(-28deg)",
            opacity: tapeOpacity,
            pointerEvents: "none",
          }}
        />
        {/* Masking Tape Corner Top-Right */}
        <div
          style={{
            position: "absolute",
            top: -14,
            right: -22,
            width: 112,
            height: 34,
            background: "linear-gradient(135deg, rgba(226, 208, 166, 0.86), rgba(212, 191, 145, 0.72))",
            border: "1px solid rgba(120, 100, 60, 0.28)",
            boxShadow: "0 4px 10px rgba(0,0,0,0.16)",
            transform: "rotate(26deg)",
            opacity: tapeOpacity,
            pointerEvents: "none",
          }}
        />

        {/* Masthead */}
        <div
          style={{
            fontFamily: `'${pack.typography.accent}', Georgia, serif`,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: "0.14em",
            textAlign: "center",
            textTransform: "uppercase",
            borderBottom: "1.5px solid rgba(17,18,20,0.3)",
            paddingBottom: 10,
            marginBottom: 8,
          }}
        >
          {masthead}
        </div>

        {/* Metadata */}
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 15,
            fontWeight: 700,
            textAlign: "center",
            letterSpacing: "0.16em",
            color: "rgba(17,18,20,0.72)",
            borderBottom: "3px double #111214",
            paddingBottom: 12,
            marginBottom: 24,
          }}
        >
          {issueMeta}
        </div>

        {/* Headline with Headline-Only Red-to-Gold Animated Underline */}
        <div
          style={{
            fontFamily: `'${pack.typography.accent}', 'Playfair Display', Georgia, serif`,
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.24,
            letterSpacing: "-0.03em",
            textAlign: "center",
            marginBottom: 22,
          }}
        >
          {headlineLead}{" "}
          <span
            style={{
              position: "relative",
              display: "inline-block",
              padding: "0 4px 6px 4px",
              fontStyle: "italic",
              fontWeight: 900,
              color: "#111214",
            }}
          >
            {highlightedStat}
            <span
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 4,
                borderRadius: 2,
                background: underlineGradient,
                transform: `scaleX(${underlineProgress.toFixed(4)})`,
                transformOrigin: "left center",
              }}
            />
          </span>{" "}
          {headlineTail}
        </div>

        {/* Subdeck */}
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 21,
            fontWeight: 600,
            lineHeight: 1.42,
            color: "#26282C",
            textAlign: "center",
            borderTop: "1px solid rgba(17,18,20,0.22)",
            borderBottom: "1px solid rgba(17,18,20,0.22)",
            padding: "14px 0",
            marginBottom: 20,
          }}
        >
          {subdeck}
        </div>

        {/* 2-Column Archival Body Copy */}
        <div
          style={{
            fontFamily: "'Inter', Georgia, serif",
            fontSize: 17,
            lineHeight: 1.55,
            color: "#33353A",
            columnCount: 2,
            columnGap: 36,
            textAlign: "justify",
          }}
        >
          {bodySnippet}
        </div>
      </div>
    </div>
  );

  if (!tiltedDof) {
    return paperCard;
  }

  return (
    <TiltedMacroDOFStage
      stage="light"
      stylePack={stylePack}
      mag={1.08}
      pitch={16}
      roll={-4.5}
      yaw={4.0}
      focalBandYPercent={48}
      sharpBandHeightPx={540}
      nearBlurPx={5}
      farBlurPx={7}
    >
      {paperCard}
    </TiltedMacroDOFStage>
  );
};
