import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { Circle, StrikeThrough } from "@remotion/rough-notation";
import { aeHeavySnap } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #37 CHECKLIST STAMP AUDIT
// Location: .\engine\primitives\doc_v9\ChecklistStampAudit.tsx
// ============================================================================

export interface AuditChecklistItem {
  label: string;
  passed: boolean;
}

export interface ChecklistStampAuditProps {
  title?: string;
  items?: AuditChecklistItem[];
  startFrame?: number;
}

const DEFAULT_ITEMS: AuditChecklistItem[] = [
  { label: "COMPETITIVE BIDDING", passed: false },
  { label: "SOLE SOURCE WAIVER", passed: true },
  { label: "5 MONTH PROTOTYPE", passed: true },
  { label: "PUBLIC AUDIT TRAIL", passed: false },
];

export const ChecklistStampAudit: React.FC<ChecklistStampAuditProps> = ({
  title = "COMPLIANCE AUDIT",
  items = DEFAULT_ITEMS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F5F2EB",
        justifyContent: "center",
        alignItems: "center",
        padding: isVertical ? "220px 56px 360px" : "70px 160px",
      }}
    >
      <Img
        src={getV9AssetSrc("claude_warm_alabaster_editorial_canvas")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }}
      />

      <div style={{ position: "relative", width: "100%", maxWidth: 1080, display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 900, fontSize: isVertical ? 48 : 56, color: "#181715", marginBottom: 8 }}>
          {stripBannedDashes(title)}
        </div>

        {items.slice(0, 4).map((item, idx) => {
          const p = aeHeavySnap(Math.max(0, Math.min(1, (rel - idx * 5) / 14)));
          return (
            <div
              key={idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "22px 30px",
                borderRadius: 12,
                backgroundColor: "rgba(255,255,255,0.72)",
                border: "1.5px solid rgba(24,23,21,0.16)",
                transform: `translateY(${((1 - p) * 20).toFixed(1)}px)`,
                opacity: p,
              }}
            >
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: isVertical ? 26 : 30, color: "#181715" }}>
                {item.passed ? (
                  <span>{stripBannedDashes(item.label)}</span>
                ) : (
                  <StrikeThrough progress={p} color="#D92B1E" strokeWidth={4} seed={idx + 3}>
                    <span>{stripBannedDashes(item.label)}</span>
                  </StrikeThrough>
                )}
              </div>
              <Circle progress={p} color={item.passed ? "#1F8A4C" : "#D92B1E"} strokeWidth={4} padding={{ top: 6, right: 6, bottom: 6, left: 6 }} seed={idx + 9}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 900, fontSize: 22, color: item.passed ? "#1F8A4C" : "#D92B1E" }}>
                  {item.passed ? "PASS" : "FAIL"}
                </span>
              </Circle>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
