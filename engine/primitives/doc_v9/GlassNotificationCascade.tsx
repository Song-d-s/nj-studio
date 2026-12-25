import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { aeOvershootScale, aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.0 — GLASS NOTIFICATION CASCADE (3D Z-SPACE FLY-IN)
// Location: .\engine\primitives\doc_v9\GlassNotificationCascade.tsx
// ============================================================================

export interface GlassNotificationItem {
  readonly appLabel: string;
  readonly title: string;
  readonly body: string;
  readonly timestamp?: string;
  readonly accentColor?: string;
}

export interface GlassNotificationCascadeProps {
  notifications: GlassNotificationItem[];
  startFrame?: number;
  staggerFrames?: number;
}

export const GlassNotificationCascade: React.FC<GlassNotificationCascadeProps> = ({
  notifications,
  startFrame = 0,
  staggerFrames = 14,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isVertical = height > width;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D14", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.85 }}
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
            width: isVertical ? "88%" : "58%",
            height: isVertical ? 680 : 540,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 20,
          }}
        >
          {notifications.map((item, idx) => {
            const cardStart = startFrame + idx * staggerFrames;
            const rawP = Math.max(0, Math.min(1, (frame - cardStart) / 14));
            const snap = aeSnap(rawP);
            const scale = aeOvershootScale(rawP, 0.86, 1.04);
            const isNewest = idx === notifications.length - 1 || frame < cardStart + staggerFrames;
            const blurPx = isNewest ? 0 : Math.min(4, (notifications.length - 1 - idx) * 1.4);
            const zOffset = isNewest ? 24 : -((notifications.length - 1 - idx) * 28);
            const accent = item.accentColor ?? "#3B82F6";

            return (
              <div
                key={idx}
                style={{
                  padding: "22px 26px",
                  borderRadius: 20,
                  backgroundColor: "rgba(18, 22, 32, 0.72)",
                  backdropFilter: "blur(20px)",
                  border: `1.5px solid ${isNewest ? accent : "rgba(255,255,255,0.16)"}`,
                  boxShadow: "0 22px 48px rgba(0,0,0,0.48)",
                  opacity: snap * (isNewest ? 1 : 0.72),
                  filter: blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                  transform: `translate3d(0, ${((1 - snap) * 48).toFixed(1)}px, ${zOffset}px) scale(${scale.toFixed(4)})`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 15,
                      fontWeight: 800,
                      color: accent,
                      letterSpacing: "0.08em",
                    }}
                  >
                    {stripBannedDashes(item.appLabel)}
                  </span>
                  {item.timestamp && (
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: "rgba(255,255,255,0.5)" }}>
                      {stripBannedDashes(item.timestamp)}
                    </span>
                  )}
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 26, color: "#FFFFFF" }}>
                  {stripBannedDashes(item.title)}
                </div>
                <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 19, color: "rgba(255,255,255,0.78)" }}>
                  {stripBannedDashes(item.body)}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
