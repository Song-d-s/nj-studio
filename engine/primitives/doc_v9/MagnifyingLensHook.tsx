import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — MAGNIFYING LENS HOOK (ANOMALY SCANNER)
// Location: .\engine\primitives\doc_v9\MagnifyingLensHook.tsx
// ============================================================================

export interface MagnifyingLensHookProps {
  anomalyValue?: string;
  anomalyLabel?: string;
  documentTitle?: string;
  startFrame?: number;
}

const LEDGER_ROWS = [
  { code: "LINE 041", desc: "LEGACY INFRASTRUCTURE MAINTENANCE", amt: "$412,000", highlight: false },
  { code: "LINE 042", desc: "STANDARD LICENSE RENEWAL TIER B", amt: "$890,500", highlight: false },
  { code: "LINE 043", desc: "SOLE SOURCE ONTOLOGY MODIFICATION", amt: "$29.9M", highlight: true },
  { code: "LINE 044", desc: "REGIONAL FIELD TERMINAL SUPPORT", amt: "$620,400", highlight: false },
  { code: "LINE 045", desc: "ARCHIVAL STORAGE MIGRATION", amt: "$315,200", highlight: false },
  { code: "LINE 046", desc: "INTERAGENCY AUDIT COMPLIANCE", amt: "$240,000", highlight: false },
];

const LedgerSheet: React.FC<{
  isVertical: boolean;
  anomalyValue: string;
  anomalyLabel: string;
  documentTitle: string;
}> = ({ isVertical, anomalyValue, anomalyLabel, documentTitle }) => {
  return (
    <div
      style={{
        width: isVertical ? 940 : 1480,
        padding: isVertical ? "44px 36px" : "48px 56px",
        borderRadius: 14,
        backgroundColor: "#11141C",
        border: "1px solid rgba(255, 255, 255, 0.12)",
        boxShadow: "0 30px 90px rgba(0, 0, 0, 0.78)",
        fontFamily: "'JetBrains Mono', monospace",
        color: "#C9D1DF",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "2px solid rgba(255, 255, 255, 0.14)",
          paddingBottom: 18,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontWeight: 900,
            fontSize: isVertical ? 22 : 26,
            letterSpacing: "0.08em",
            color: "#F4F6FA",
          }}
        >
          {stripBannedDashes(documentTitle)}
        </div>
        <div
          style={{
            fontSize: 16,
            fontWeight: 700,
            color: "#7C8798",
            letterSpacing: "0.1em",
          }}
        >
          FY 2025 AUDIT LEDGER
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {LEDGER_ROWS.map((row, idx) => {
          const displayAmt = row.highlight ? anomalyValue : row.amt;
          const displayDesc = row.highlight ? anomalyLabel : row.desc;
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: row.highlight ? "20px 22px" : "14px 22px",
                borderRadius: 8,
                backgroundColor: row.highlight
                  ? "rgba(255, 59, 29, 0.16)"
                  : "rgba(255, 255, 255, 0.03)",
                border: row.highlight
                  ? "1.5px solid #FF3B1D"
                  : "1px solid rgba(255, 255, 255, 0.06)",
                boxShadow: row.highlight ? "0 0 32px rgba(255, 59, 29, 0.32)" : "none",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: row.highlight ? "#FF7B63" : "#6D7788",
                  }}
                >
                  {row.code}
                </span>
                <span
                  style={{
                    fontSize: isVertical ? 16 : 20,
                    fontWeight: row.highlight ? 800 : 600,
                    color: row.highlight ? "#FFFFFF" : "#AEB8C8",
                  }}
                >
                  {stripBannedDashes(displayDesc)}
                </span>
              </div>
              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: row.highlight ? (isVertical ? 32 : 38) : 22,
                  color: row.highlight ? "#FF3B1D" : "#9AA5B7",
                  textShadow: row.highlight ? "0 0 24px rgba(255, 59, 29, 0.75)" : "none",
                }}
              >
                {stripBannedDashes(displayAmt)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const MagnifyingLensHook: React.FC<MagnifyingLensHookProps> = ({
  anomalyValue = "$29.9M",
  anomalyLabel = "SOLE SOURCE ONTOLOGY MODIFICATION",
  documentTitle = "FEDERAL OBLIGATION LEDGER",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  const rel = Math.max(0, frame - startFrame);
  const p = aeSnap(Math.min(1, rel / 38));

  // Lens glides from upper-left to lock dead-center onto the highlighted $29.9M anomaly
  const startX = width * 0.24;
  const startY = height * 0.34;
  const targetX = isVertical ? width * 0.805 : width * 0.808;
  const targetY = isVertical ? height * 0.455 : height * 0.452;

  const lensX = startX + (targetX - startX) * p;
  const lensY = startY + (targetY - startY) * p;
  const radius = isVertical ? 160 : 195;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#07090E",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {/* Blurred Outer Ledger Sheet */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          filter: "blur(2.5px) brightness(0.76)",
        }}
      >
        <LedgerSheet
          isVertical={isVertical}
          anomalyValue={anomalyValue}
          anomalyLabel={anomalyLabel}
          documentTitle={documentTitle}
        />
      </AbsoluteFill>

      {/* Magnified Razor-Sharp Circular Glass Interior (1.75x) */}
      <AbsoluteFill
        style={{
          clipPath: `circle(${radius}px at ${lensX}px ${lensY}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "scale(1.75)",
            transformOrigin: `${lensX}px ${lensY}px`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <LedgerSheet
            isVertical={isVertical}
            anomalyValue={anomalyValue}
            anomalyLabel={anomalyLabel}
            documentTitle={documentTitle}
          />
        </div>
      </AbsoluteFill>

      {/* Matte-Black Rimmed Lens Ring + Chromatic Edge + Specular Glare */}
      <div
        style={{
          position: "absolute",
          left: lensX,
          top: lensY,
          width: radius * 2,
          height: radius * 2,
          transform: "translate(-50%, -50%)",
          borderRadius: "50%",
          border: "18px solid #12141A",
          boxShadow:
            "0 26px 70px rgba(0,0,0,0.85), inset 0 0 0 2px rgba(0,229,255,0.35), inset 0 0 18px rgba(255,59,29,0.28)",
          pointerEvents: "none",
          background:
            "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 42%, rgba(255,59,29,0.06) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
