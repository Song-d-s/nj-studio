import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.8 — #64 DOCUMENTARY PAGE CURL (DIAGONAL 3D FOLDED CORNER)
// Location: .\engine\primitives\doc_v9\DocumentaryPageCurl.tsx
// ============================================================================

export interface DocumentaryPageCurlProps {
  revealHeadline?: string;
  revealSub?: string;
  pageTitle?: string;
  startFrame?: number;
}

export const DocumentaryPageCurl: React.FC<DocumentaryPageCurlProps> = ({
  revealHeadline = "SYSTEM DEPLOYED",
  revealSub = "INTERNAL REGISTRY ACTIVATED",
  pageTitle = "PROCUREMENT MEMORANDUM 70CTD022",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  // Slow curl peak across frames 6..26
  const curlP = aeExpoOut(Math.max(0, Math.min(1, (rel - 6) / 20)));

  // Sweeping diagonal fold from bottom-right corner toward top-left
  const foldX = 100 - curlP * 145;
  const foldY = 100 - curlP * 145;
  const topEdgeX = Math.max(-45, 100 - curlP * 125);
  const leftEdgeY = Math.max(-45, 100 - curlP * 125);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      {/* Revealed Layer Underneath */}
      <AbsoluteFill>
        <Img
          src={getV9AssetSrc("dark_server_corridor_plate")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${1.04 + (1 - curlP) * 0.05})`,
          }}
        />
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 50%, rgba(12,18,32,0.38) 0%, rgba(5,7,12,0.84) 100%)",
            justifyContent: "center",
            alignItems: "center",
            padding: isVertical ? "0 56px" : "0 120px",
          }}
        >
          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontSize: isVertical ? 76 : 108,
              fontWeight: 900,
              color: "#F6F7F9",
              textAlign: "center",
              letterSpacing: "-0.03em",
              lineHeight: 0.96,
              textShadow: "0 20px 54px rgba(0,0,0,0.88)",
            }}
          >
            {stripBannedDashes(revealHeadline)}
          </div>
          <div
            style={{
              marginTop: 22,
              padding: "10px 24px",
              borderRadius: 8,
              backgroundColor: "#FF3B1D",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: "0.14em",
              color: "#FFFFFF",
            }}
          >
            {stripBannedDashes(revealSub)}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* Deep Cast Shadow Along the Diagonal Fold onto Revealed Scene */}
      {curlP > 0.02 && curlP < 0.98 && (
        <AbsoluteFill
          style={{
            background: `linear-gradient(135deg, transparent ${Math.max(
              0,
              (topEdgeX + leftEdgeY) * 0.42 - 14
            )}%, rgba(0,0,0,0.82) ${Math.max(0, (topEdgeX + leftEdgeY) * 0.42)}%, transparent ${Math.min(
              100,
              (topEdgeX + leftEdgeY) * 0.42 + 18
            )}%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Foreground Archival Page Clipped Along Diagonal Fold */}
      {curlP < 0.98 && (
        <AbsoluteFill
          style={{
            clipPath: `polygon(0% 0%, ${Math.max(0, topEdgeX)}% 0%, 100% ${Math.max(
              0,
              foldY
            )}%, ${Math.max(0, foldX)}% 100%, 0% ${Math.max(0, leftEdgeY)}%)`,
          }}
        >
          <Img
            src={getV9AssetSrc("aged_newsprint_blank")}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
          />
          <AbsoluteFill
            style={{
              padding: isVertical ? "180px 54px" : "120px 140px",
              fontFamily: "'JetBrains Mono', monospace",
              color: "#1B1915",
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 900, marginBottom: 24 }}>
              {stripBannedDashes(pageTitle)}
            </div>
            <div style={{ fontSize: 19, lineHeight: 1.8, maxWidth: 920 }}>
              Pursuant to urgent operational authorization, the sole-source award establishes rapid prototype delivery across regional command nodes under Contract GS35F0086U. Public filing disclosures confirm phased implementation through September 2027.
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* Bold Diagonal 3D Curled White-Cream Paper Underside + Specular Crease Highlight */}
      {curlP > 0.02 && curlP < 0.98 && (
        <AbsoluteFill
          style={{
            clipPath: `polygon(${Math.max(0, topEdgeX)}% 0%, ${Math.min(
              100,
              topEdgeX + 24
            )}% ${Math.min(100, 22 + curlP * 18)}%, ${Math.min(
              100,
              22 + curlP * 18
            )}% ${Math.min(100, leftEdgeY + 24)}%, 0% ${Math.max(0, leftEdgeY)}%)`,
            background:
              "linear-gradient(135deg, #D5CCB8 0%, #F7F2E7 42%, #FFFFFF 52%, #CFC5B0 100%)",
            boxShadow: "0 24px 70px rgba(0,0,0,0.85)",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
