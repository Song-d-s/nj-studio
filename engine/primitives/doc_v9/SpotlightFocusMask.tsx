import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #54 SPOTLIGHT FOCUS MASK (DENSE ARCHIVAL DOCUMENT)
// Location: .\engine\primitives\doc_v9\SpotlightFocusMask.tsx
// ============================================================================

export interface SpotlightFocusMaskProps {
  leftFocus?: string;
  rightFocus?: string;
  startFrame?: number;
}

export const SpotlightFocusMask: React.FC<SpotlightFocusMaskProps> = ({
  leftFocus = "TASK ORDER 70CTD022FR0000170",
  rightFocus = "$29,898,236 SOLE SOURCE",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const p = aeExpoOut(Math.min(1, rel / 32));

  const spotX = (isVertical ? 0.28 : 0.20) + p * (isVertical ? 0.44 : 0.60);
  const spotY = isVertical ? 0.25 : 0.265;
  const spotXPx = spotX * width;
  const spotYPx = spotY * height;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aged_newsprint_blank")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.92 }}
      />

      {/* Dense Full-Bleed Multi-Column Archival Contract Page */}
      <AbsoluteFill
        style={{
          padding: isVertical ? "180px 44px 320px" : "150px 88px",
          display: "grid",
          gridTemplateColumns: isVertical ? "1fr" : "repeat(3, 1fr)",
          gap: 36,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 17,
          lineHeight: 1.72,
          color: "#22201C",
        }}
      >
        <div>
          <div style={{ fontWeight: 900, fontSize: 19, marginBottom: 14 }}>SECTION I. PROCUREMENT AUTHORITY</div>
          <p>
            Pursuant to urgent operational requirements, the contracting officer executed{" "}
            <span style={{ backgroundColor: "#FFE600", fontWeight: 900, padding: "2px 6px" }}>
              {stripBannedDashes(leftFocus)}
            </span>{" "}
            modifying the existing enterprise investigative case management infrastructure.
          </p>
          <div style={{ height: 18, width: "86%", backgroundColor: "#141414", margin: "14px 0" }} />
          <p>
            Supporting vendor capabilities were evaluated against immediate deployment timelines across regional command centers without open market solicitation.
          </p>
        </div>

        <div>
          <div style={{ fontWeight: 900, fontSize: 19, marginBottom: 14 }}>SECTION II. OBLIGATION SCHEDULE</div>
          <p>
            The modification establishes a firm ceiling under Contract GS35F0086U with initial prototype delivery mandated within one hundred fifty calendar days.
          </p>
          <div style={{ height: 18, width: "74%", backgroundColor: "#141414", margin: "14px 0" }} />
          <p>
            Interagency synchronization modules connect disparate enforcement registries into a unified query interface prior to September 2025.
          </p>
        </div>

        {!isVertical && (
          <div>
            <div style={{ fontWeight: 900, fontSize: 19, marginBottom: 14 }}>SECTION III. FINANCIAL CEILING</div>
            <p>
              Total obligated funding for the initial phase is authorized at{" "}
              <span style={{ backgroundColor: "#FF3B1D", color: "#FFFFFF", fontWeight: 900, padding: "2px 6px" }}>
                {stripBannedDashes(rightFocus)}
              </span>{" "}
              with follow-on sustainment extending through September 2027.
            </p>
            <div style={{ height: 18, width: "92%", backgroundColor: "#141414", margin: "14px 0" }} />
            <p>
              Public registry disclosures remain the primary record of contract scope, timeline, and modification value.
            </p>
          </div>
        )}
      </AbsoluteFill>

      {/* Deep Optical Veil with Crystal-Clear Transparent Spotlight */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 220px at ${spotXPx.toFixed(1)}px ${spotYPx.toFixed(
            1
          )}px, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 58%, rgba(6,8,12,0.90) 100%)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
