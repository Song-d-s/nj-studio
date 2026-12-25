import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { aeExpoOut, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — #47 DEVICE 3D PHONE SHOWCASE (CLIPPED VIEWPORT + TITANIUM BEZEL)
// Location: .\engine\primitives\doc_v9\Device3DPhoneShowcase.tsx
// ============================================================================

export interface Device3DPhoneShowcaseProps {
  appTitle?: string;
  cards?: { label: string; value: string; accent?: string }[];
  startFrame?: number;
}

const DEFAULT_CARDS = [
  { label: "ACTIVE CASE INDEX", value: "14,820", accent: "#00E5FF" },
  { label: "CONTRACT CEILING", value: "$29.9M", accent: "#FF3B1D" },
  { label: "SYNC LATENCY", value: "140ms", accent: "#F5B82E" },
  { label: "FIELD UNITS", value: "ONLINE", accent: "#00E5FF" },
];

export const Device3DPhoneShowcase: React.FC<Device3DPhoneShowcaseProps> = ({
  appTitle = "IMMIGRATION OS",
  cards = DEFAULT_CARDS,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;
  const rel = Math.max(0, frame - startFrame);
  const enter = aeExpoOut(Math.min(1, rel / 18));
  const scrollY = -Math.min(44, aeExpoOut(Math.min(1, rel / 26)) * 44);
  const drift = handheldCameraDrift(frame, 4, 0.75);
  const glareX = -140 + (rel / 28) * 420;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("minimalist_glass_pedestal_stage")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.86 }}
      />

      {/* Subtle floor reflection */}
      <div
        style={{
          position: "absolute",
          bottom: isVertical ? 220 : 28,
          left: "50%",
          width: 420,
          height: 60,
          transform: "translateX(-50%)",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,229,255,0.22) 0%, transparent 72%)",
          filter: "blur(16px)",
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          perspective: 1200,
        }}
      >
        <div
          style={{
            position: "relative",
            width: isVertical ? 410 : 376,
            height: isVertical ? 800 : 736,
            borderRadius: 50,
            padding: 14,
            background: "linear-gradient(145deg, #565E6E 0%, #1B1F29 42%, #3B4252 72%, #14171F 100%)",
            boxShadow:
              "0 44px 100px rgba(0,0,0,0.86), inset 0 0 0 2px rgba(255,255,255,0.34), inset 0 0 18px rgba(0,229,255,0.14)",
            transform: `rotateX(10deg) rotateY(-18deg) translate3d(${drift.x.toFixed(1)}px, ${(
              (1 - enter) * 60 +
              drift.y
            ).toFixed(1)}px, 0) scale(${(0.88 + 0.12 * enter).toFixed(4)})`,
            opacity: enter,
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: 38,
              backgroundColor: "#090C12",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Fixed Status / Header Bar (zIndex above clipped scrolling area) */}
            <div
              style={{
                position: "relative",
                zIndex: 5,
                padding: "18px 22px 16px",
                backgroundColor: "rgba(11, 14, 22, 0.96)",
                borderBottom: "1px solid rgba(255,255,255,0.1)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                flexShrink: 0,
              }}
            >
              <div style={{ width: 92, height: 22, borderRadius: 999, backgroundColor: "#000000", border: "1px solid rgba(255,255,255,0.12)" }} />
              <div style={{ fontFamily: "'Montserrat', sans-serif", fontWeight: 900, fontSize: 20, color: "#FFFFFF", letterSpacing: "0.02em" }}>
                {stripBannedDashes(appTitle)}
              </div>
            </div>

            {/* Clipped Inner Viewport Strictly Below Header */}
            <div
              style={{
                position: "relative",
                flex: 1,
                overflow: "hidden",
                paddingTop: 14,
                paddingLeft: 20,
                paddingRight: 20,
                paddingBottom: 18,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 15, transform: `translateY(${scrollY.toFixed(1)}px)` }}>
                {cards.map((c, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: "18px 18px",
                      borderRadius: 16,
                      backgroundColor: "rgba(255,255,255,0.06)",
                      border: `1.5px solid ${c.accent ?? "#00E5FF"}66`,
                    }}
                  >
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 700, color: c.accent ?? "#00E5FF" }}>
                      {stripBannedDashes(c.label)}
                    </div>
                    <div style={{ fontFamily: "'Montserrat', sans-serif", fontSize: 32, fontWeight: 900, color: "#FFFFFF", marginTop: 6 }}>
                      {stripBannedDashes(c.value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Glass glare sweep */}
            <div
              style={{
                position: "absolute",
                top: -60,
                bottom: -60,
                left: glareX,
                width: 96,
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)",
                transform: "rotate(20deg)",
                pointerEvents: "none",
                zIndex: 8,
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
