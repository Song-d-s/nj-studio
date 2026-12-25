import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { MacOSCursor } from "@remotion/mac-cursors";
import { aeExpoOut, aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #57 GOOGLE SEARCH RESULTS ZOOM
// Location: .\engine\primitives\doc_v9\GoogleSearchResultsZoom.tsx
// ============================================================================

export interface SearchSerpResult {
  domain: string;
  title: string;
  snippetBefore: string;
  snippetHighlight: string;
  snippetAfter: string;
}

export interface GoogleSearchResultsZoomProps {
  query?: string;
  results?: SearchSerpResult[];
  startFrame?: number;
}

const DEFAULT_SERP: SearchSerpResult[] = [
  {
    domain: "sam.gov > opp > 70CTD022FR0000170",
    title: "ImmigrationOS Sole Source Award Modification P00006",
    snippetBefore: "Modification obligates ",
    snippetHighlight: "$29,898,236 sole source",
    snippetAfter: " for real time investigative case visibility.",
  },
  {
    domain: "usaspending.gov > award > GS35F0086U",
    title: "Federal Contract Action History 2025",
    snippetBefore: "Initial prototype due September 25, 2025 with ",
    snippetHighlight: "follow on through 2027",
    snippetAfter: ".",
  },
  {
    domain: "dhs.gov > procurement > icm",
    title: "Enterprise Case Management Architecture",
    snippetBefore: "Legacy ICM platform extended via ",
    snippetHighlight: "commercial ontology",
    snippetAfter: " module.",
  },
];

export const GoogleSearchResultsZoom: React.FC<GoogleSearchResultsZoomProps> = ({
  query = "70CTD022FR0000170 ImmigrationOS",
  results = DEFAULT_SERP,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  const cleanQ = stripBannedDashes(query);
  const typedLen = Math.min(cleanQ.length, Math.floor(rel * 2.2) + 8);
  const typed = cleanQ.slice(0, typedLen);
  const listP = aeHeavySnap(Math.max(0, Math.min(1, (rel - 6) / 12)));
  const cursorP = aeExpoOut(Math.max(0, Math.min(1, (rel - 10) / 10)));
  const zoomP = aeExpoOut(Math.max(0, Math.min(1, (rel - 18) / 12)));

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.78 }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isVertical ? "200px 44px 340px" : "60px 140px",
          transform: `scale(${(1 + 0.14 * zoomP).toFixed(4)})`,
          transformOrigin: "45% 42%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 1180,
            borderRadius: 22,
            backgroundColor: "rgba(14, 18, 28, 0.9)",
            backdropFilter: "blur(24px)",
            border: "1.5px solid rgba(255,255,255,0.18)",
            boxShadow: "0 36px 96px rgba(0,0,0,0.78)",
            padding: isVertical ? "28px 24px" : "34px 42px",
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          {/* Search Input */}
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 24px", borderRadius: 999, backgroundColor: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(0,229,255,0.5)" }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="#00E5FF" strokeWidth="2.4" />
              <line x1="16.5" y1="16.5" x2="21" y2="21" stroke="#00E5FF" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: isVertical ? 20 : 24, color: "#FFFFFF" }}>
              {typed}
            </div>
          </div>

          {/* 3 SERP Results */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18, opacity: listP }}>
            {results.slice(0, 3).map((res, idx) => (
              <div
                key={idx}
                style={{
                  padding: "18px 22px",
                  borderRadius: 14,
                  backgroundColor: idx === 0 ? "rgba(255, 59, 29, 0.1)" : "rgba(255,255,255,0.03)",
                  border: idx === 0 ? "1.5px solid rgba(255, 59, 29, 0.55)" : "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: "#8C98AC", marginBottom: 4 }}>
                  {stripBannedDashes(res.domain)}
                </div>
                <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 800, fontSize: isVertical ? 21 : 24, color: "#5FA8FF", marginBottom: 6 }}>
                  {stripBannedDashes(res.title)}
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: isVertical ? 16 : 18, color: "#C9D1DF", lineHeight: 1.4 }}>
                  {stripBannedDashes(res.snippetBefore)}
                  <span style={{ backgroundColor: "#FFE600", color: "#111214", fontWeight: 800, padding: "1px 6px", borderRadius: 4 }}>
                    {stripBannedDashes(res.snippetHighlight)}
                  </span>
                  {stripBannedDashes(res.snippetAfter)}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              position: "absolute",
              left: 220 + 200 * cursorP,
              top: 320 - 140 * cursorP,
              width: 34,
              height: 34,
              pointerEvents: "none",
            }}
          >
            <MacOSCursor cursor="pointer" style={{ width: 34, height: 34 }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
