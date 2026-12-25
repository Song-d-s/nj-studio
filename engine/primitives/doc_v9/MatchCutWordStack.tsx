import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { paper } from "@remotion/effects/paper";
import { roughenEdges } from "@remotion/effects/roughen-edges";
import { blur } from "@remotion/effects/blur";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — FULL-PAGE NEWSPAPER MATCH-CUT WORD STACK (8FPS STEPPED)
// Location: .\engine\primitives\doc_v9\MatchCutWordStack.tsx
// ============================================================================

export interface MatchCutPageVariant {
  readonly paperBg: string;
  readonly fontFamily: "serif" | "mono" | "sans";
  readonly rotationDeg: number;
  readonly leftCol: string[];
  readonly centerAbove: string[];
  readonly centerBefore: string;
  readonly centerAfter: string;
  readonly centerBelow: string[];
  readonly rightCol: string[];
}

export interface MatchCutWordStackProps {
  targetWord: string;
  pages?: MatchCutPageVariant[];
  stepFps?: number; // 8fps default (~4 frames per cut at 30fps)
  highlightColor?: string;
  sfxMeta?: { cue: string; intervalMs: number };
}

const DEFAULT_PAGES: MatchCutPageVariant[] = [
  {
    paperBg: "#F4EFE3",
    fontFamily: "serif",
    rotationDeg: -3.2,
    leftCol: [
      "FEDERAL PROCUREMENT ARCHIVE VOL. IV. Pursuant to FAR 6.302-1, only one responsible source was identified for the integration of legacy enforcement databases across regional field offices.",
      "The modification under contract GS35F0086U establishes a unified query layer linking case management records, visa status logs, and biometric intake streams without competitive bidding.",
    ],
    centerAbove: [
      "CONGRESSIONAL OVERSIGHT BRIEFING ON AUTOMATED DATA FUSION AND INTERAGENCY INDEXING.",
      "Officials confirmed the five-month prototype schedule signed April 11, 2025, obligating $29,898,236 for immediate deployment.",
    ],
    centerBefore: "critics warned the unified",
    centerAfter: "architecture consolidates",
    centerBelow: [
      "multiple federal silos into a single real-time search interface accessible to analysts nationwide.",
      "Follow-on awards scheduled September 25, 2025 extend operational funding through September 2027.",
    ],
    rightCol: [
      "SECTION 4.2 TECHNICAL SCOPE. The platform does not store a single monolithic database; instead, it federates queries across existing agency repositories.",
      "Analysts enter natural identifiers to surface cross-referenced timelines, travel histories, and removal logistics within seconds.",
    ],
  },
  {
    paperBg: "#EBE3D2",
    fontFamily: "mono",
    rotationDeg: 2.8,
    leftCol: [
      "TASK ORDER 70CTD022FR0000170. MODIFICATION P00006. AWARDED APRIL 11, 2025. PUBLISHED APRIL 17, 2025. SOLE SOURCE JUSTIFICATION.",
      "AGENCY: U.S. IMMIGRATION AND CUSTOMS ENFORCEMENT. VENDOR: PALANTIR USG INC. SYSTEM: IMMIGRATIONOS.",
    ],
    centerAbove: [
      "AUDIT LOG EXTRACT: FEDERATED QUERY ENGINE LINKING ICE ICM, EID, AND SEVIS RECORDS.",
      "PROTOTYPE DELIVERY DATE: SEPTEMBER 25, 2025. NO RIVAL OFFERS SOLICITED.",
    ],
    centerBefore: "enabling continuous",
    centerAfter: "across three core",
    centerBelow: [
      "operational missions: criminal targeting, near real-time self-deportation telemetry, and removal logistics.",
      "SUBSEQUENT MODIFICATION ADDS APPROXIMATELY $29.9 MILLION THROUGH FISCAL YEAR 2027.",
    ],
    rightCol: [
      "JUSTIFICATION SUMMARY: Existing Investigative Case Management infrastructure required rapid extension to meet executive directives.",
      "Competitive solicitation was waived under urgent and compelling operational timelines.",
    ],
  },
  {
    paperBg: "#F7F4EC",
    fontFamily: "sans",
    rotationDeg: -4.1,
    leftCol: [
      "WASHINGTON POLICY MONITOR. Civil liberties attorneys reviewed the redacted procurement memo released on SAM.gov last week.",
      "Unlike traditional software upgrades, the new system acts as an overarching search bar across disparate government registries.",
    ],
    centerAbove: [
      "HOW ONE SEARCH BAR CONNECTS SEPARATE FEDERAL DATABASES IN REAL TIME.",
      "By bridging legacy silos, investigators can track case milestones from initial identification through final removal.",
    ],
    centerBefore: "raising questions about",
    centerAfter: "power and oversight",
    centerBelow: [
      "when a single private contractor operates the connective tissue of federal enforcement.",
      "Lawmakers requested a full technical audit prior to the September 2025 production milestone.",
    ],
    rightCol: [
      "TIMELINE OF AWARDS. April 11: $29.89M initial build. September 25: prototype due date and follow-on funding.",
      "Total committed value approaches $60M across the two-year lifecycle window.",
    ],
  },
  {
    paperBg: "#E6DEC8",
    fontFamily: "serif",
    rotationDeg: 3.9,
    leftCol: [
      "THE PROCUREMENT LEDGER. A quiet modification to an existing federal contract has reshaped how immigration agencies query field intelligence.",
      "Signed without public tender, the agreement tasks engineers with unifying fragmented records in under five months.",
    ],
    centerAbove: [
      "INSIDE THE $30 MILLION SOLE-SOURCE PUSH TO BUILD A UNIFIED PEOPLE SEARCH ENGINE.",
      "Documents show three primary workflows prioritized from day one of the sprint.",
    ],
    centerBefore: "critics call it",
    centerAfter: "by another name",
    centerBelow: [
      "while agency spokespersons emphasize that every underlying database remains governed by existing statutory rules.",
      "The debate centers on speed, consolidation, and algorithmic prioritization.",
    ],
    rightCol: [
      "HISTORICAL PRECEDENT. Earlier ICM deployments focused on static case files rather than live telemetry.",
      "The 2025 upgrade introduces near real-time departure tracking and automated logistics routing.",
    ],
  },
  {
    paperBg: "#F4EFE3",
    fontFamily: "mono",
    rotationDeg: -2.2,
    leftCol: [
      "ANNEX B: SYSTEM TELEMETRY & DATA INGESTION. External feeds normalize passport scans, visa expirations, and court dockets.",
      "Query latency targets sub-second response across millions of indexed entity nodes.",
    ],
    centerAbove: [
      "ENGINEERING SPECIFICATION FOR MULTI-AGENCY ENTITY RESOLUTION.",
      "Each record retains source provenance tags while surfacing unified entity graphs.",
    ],
    centerBefore: "supporting automated",
    centerAfter: "workflows for field",
    centerBelow: [
      "officers coordinating detention capacity, transport manifests, and international removals.",
      "STATUS: ACTIVE DEPLOYMENT. PHASE II FUNDING APPROVED SEPTEMBER 25, 2025.",
    ],
    rightCol: [
      "SECURITY & ACCESS CONTROL. Role-based permissions restrict visibility by division.",
      "Audit trails log every search query executed within the ImmigrationOS portal.",
    ],
  },
  {
    paperBg: "#EBE3D2",
    fontFamily: "serif",
    rotationDeg: 4.5,
    leftCol: [
      "EDITORIAL NOTEBOOK. When technology outpaces public debate, procurement filings often tell the clearest story.",
      "Buried inside routine SAM.gov notices is the blueprint for next-generation federal indexing.",
    ],
    centerAbove: [
      "READING THE FINE PRINT OF CONTRACT GS35F0086U.",
      "No press conference announced the April 11 signature; the notice appeared six days later.",
    ],
    centerBefore: "normalizing mass",
    centerAfter: "into a routine",
    centerBelow: [
      "software modification that bypassed open competition in favor of speed.",
      "Whether viewed as modernization or overreach, the architecture is already live.",
    ],
    rightCol: [
      "NEXT MILESTONES. Prototype verification concluded in late September 2025.",
      "Full operational sustainment continues through September 2027 under the follow-on award.",
    ],
  },
  {
    paperBg: "#F7F4EC",
    fontFamily: "mono",
    rotationDeg: -4.8,
    leftCol: [
      "DATA FLOW DIAGRAM 04. Source A: SEVIS Student & Exchange Records. Source B: Enforcement Integrated Database.",
      "Source C: Investigative Case Management. All three converge inside the ImmigrationOS query bus.",
    ],
    centerAbove: [
      "INTEGRATION REPORT: LINKING THREE SEPARATE REGISTRIES.",
      "Operators no longer switch terminals to cross-check visa status against field alerts.",
    ],
    centerBefore: "turning fragmented",
    centerAfter: "into instant",
    centerBelow: [
      "actionable dossiers delivered directly to mobile and desktop endpoints.",
      "RETENTION POLICY: GOVERNED BY DHS SYSTEM OF RECORDS NOTICES.",
    ],
    rightCol: [
      "PERFORMANCE METRICS. Target uptime 99.9% across regional cloud nodes.",
      "Automated alerts trigger whenever linked status indicators change.",
    ],
  },
  {
    paperBg: "#E6DEC8",
    fontFamily: "sans",
    rotationDeg: 1.9,
    leftCol: [
      "TECH & GOVERNANCE QUARTERLY. Silicon Valley defense contractors increasingly shape domestic enforcement tooling.",
      "Rapid prototyping contracts compress multi-year acquisition cycles into 150-day sprints.",
    ],
    centerAbove: [
      "THE RISE OF TURNKEY FEDERAL SEARCH PLATFORMS.",
      "Built on commercial ontology engines, these platforms adapt within weeks.",
    ],
    centerBefore: "scaling automated",
    centerAfter: "across borders",
    centerBelow: [
      "and raising enduring questions about transparency, accuracy, and due process.",
      "Public filings remain the primary window into how these systems operate.",
    ],
    rightCol: [
      "KEY FIGURES: $29.89M initial obligation. $29.9M follow-on run.",
      "Timeline: April 2025 signature through September 2027 sustainment.",
    ],
  },
  {
    paperBg: "#F4EFE3",
    fontFamily: "serif",
    rotationDeg: -1.6,
    leftCol: [
      "ARCHIVAL DISPATCH. Analysts reviewing the September 25, 2025 follow-on award noted the exact alignment with the prototype deadline.",
      "Continuity of service was cited to justify extending the sole-source arrangement.",
    ],
    centerAbove: [
      "FROM PROTOTYPE TO TWO-YEAR PRODUCTION RUN.",
      "Two distinct awards, dated five months apart, form the backbone of the program.",
    ],
    centerBefore: "cementing digital",
    centerAfter: "as permanent",
    centerBelow: [
      "infrastructure across immigration enforcement operations nationwide.",
      "Full documentation remains archived under Task Order 70CTD022FR0000170.",
    ],
    rightCol: [
      "OVERSIGHT OUTLOOK. Inspectors general continue reviewing sole-source justifications.",
      "Meanwhile, system rollouts proceed on schedule across field divisions.",
    ],
  },
  {
    paperBg: "#EBE3D2",
    fontFamily: "mono",
    rotationDeg: 3.1,
    leftCol: [
      "FINAL CASE SUMMARY. CONTRACT GS35F0086U. TASK ORDER 70CTD022FR0000170.",
      "AWARD 01: 11 APR 2025 ($29,898,236). AWARD 02: 25 SEP 2025 (~$29.9M).",
    ],
    centerAbove: [
      "EXECUTIVE DOSSIER: IMMIGRATIONOS CAPABILITIES AND SCOPE.",
      "THREE FUNCTIONS: TARGETING, SELF-DEPORTATION TRACKING, REMOVAL LOGISTICS.",
    ],
    centerBefore: "a new era of",
    centerAfter: "at federal scale",
    centerBelow: [
      "powered by unified search across previously isolated government databases.",
      "END OF FILING EXTRACT.",
    ],
    rightCol: [
      "VERIFICATION: ALL DATES AND DOLLAR FIGURES SOURCED FROM SAM.GOV.",
      "NO UNVERIFIED CLAIMS. PRIMARY SOURCE ARCHIVE.",
    ],
  },
];

export const MATCH_CUT_EFFECTS_PRESET = [
  paper({ amount: 0.4, seed: 9 }),
  roughenEdges({ amount: 0.5, border: 12, seed: 9 }),
  blur({ radius: 3 }),
];

export const MatchCutWordStack: React.FC<MatchCutWordStackProps> = ({
  targetWord,
  pages = DEFAULT_PAGES,
  stepFps = 8,
  highlightColor = "#FFE600",
  sfxMeta = { cue: "paper_flip", intervalMs: Math.round(1000 / 8) },
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const isVertical = height > width;

  const framesPerStep = Math.max(1, Math.round(fps / Math.max(6, Math.min(12, stepFps))));
  const stepIdx = Math.floor(frame / framesPerStep);
  const active = pages[stepIdx % pages.length];
  const cleanTarget = stripBannedDashes(targetWord).toUpperCase();

  const camPush = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.07], {
    extrapolateRight: "clamp",
  });

  const fontStack =
    active.fontFamily === "mono"
      ? "'JetBrains Mono', monospace"
      : active.fontFamily === "sans"
      ? "'Inter', sans-serif"
      : "'Playfair Display', Georgia, serif";

  const bodySize = isVertical ? 20 : 21;
  const targetSize = isVertical ? 40 : 48;

  return (
    <AbsoluteFill
      data-sfx-cue={sfxMeta.cue}
      data-sfx-interval-ms={sfxMeta.intervalMs}
      style={{ backgroundColor: active.paperBg, overflow: "hidden" }}
    >
      {/* Full-Page 3-Column Justified Newspaper Canvas rotated around exact center (50%, 50%) */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${(camPush * 1.12).toFixed(4)}) rotate(${active.rotationDeg}deg)`,
          transformOrigin: "50% 50%",
        }}
      >
        <div
          style={{
            width: isVertical ? 1240 : 2100,
            height: isVertical ? 2100 : 1280,
            padding: "48px 64px",
            display: "grid",
            gridTemplateColumns: isVertical ? "1fr" : "1fr 1.25fr 1fr",
            gap: 44,
            fontFamily: fontStack,
            fontSize: bodySize,
            lineHeight: 1.58,
            color: "rgba(18,18,18,0.72)",
            textAlign: "justify",
          }}
        >
          {/* Left Column (soft outer blur) */}
          {!isVertical && (
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", filter: "blur(1.4px)", opacity: 0.78 }}>
              {[...active.leftCol, ...active.leftCol].map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>{stripBannedDashes(p)}</p>
              ))}
            </div>
          )}

          {/* Center Column with Target Word Anchored Dead Center (960, 540) */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 22 }}>
            <div style={{ filter: "blur(0.9px)", opacity: 0.85, display: "flex", flexDirection: "column", gap: 16 }}>
              {active.centerAbove.map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>{stripBannedDashes(p)}</p>
              ))}
            </div>

            {/* Center Mid-Sentence Row: Target Word anchored at exact (50%, 50%) */}
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 14,
                flexWrap: "nowrap",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ opacity: 0.82 }}>{stripBannedDashes(active.centerBefore)}</span>
              <span
                style={{
                  padding: "4px 16px",
                  backgroundColor: highlightColor,
                  color: "#111111",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: targetSize,
                  letterSpacing: "-0.02em",
                  lineHeight: 1.08,
                  boxShadow: "0 4px 16px rgba(255,230,0,0.45)",
                }}
              >
                {cleanTarget}
              </span>
              <span style={{ opacity: 0.82 }}>{stripBannedDashes(active.centerAfter)}</span>
            </div>

            <div style={{ filter: "blur(0.9px)", opacity: 0.85, display: "flex", flexDirection: "column", gap: 16 }}>
              {active.centerBelow.map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>{stripBannedDashes(p)}</p>
              ))}
            </div>
          </div>

          {/* Right Column (soft outer blur) */}
          {!isVertical && (
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", filter: "blur(1.4px)", opacity: 0.78 }}>
              {[...active.rightCol, ...active.rightCol].map((p, idx) => (
                <p key={idx} style={{ margin: 0 }}>{stripBannedDashes(p)}</p>
              ))}
            </div>
          )}
        </div>
      </AbsoluteFill>

      {/* Subtle Paper Ink Grain & Optical Vignette around Center */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 32%, rgba(18,14,10,0.28) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
