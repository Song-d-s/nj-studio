import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface AppleNotificationBannerProps {
  appName: string;
  timeLabel?: string;
  title: string;
  subtitle: string;
  accentIcon?: React.ReactNode;
  accentColor?: string;
  slideStartFrame: number;
  slideEndFrame?: number;
  topPx?: number;
}

/**
 * NJ Studio OS v14.0 - Authentic Light-Mode iOS Frosted Push Notification
 * Slides down with realistic spring physics and sits cleanly above y=245.
 */
export const AppleNotificationBanner: React.FC<AppleNotificationBannerProps> = ({
  appName,
  timeLabel = "now",
  title,
  subtitle,
  accentIcon,
  accentColor = "#2563EB",
  slideStartFrame,
  slideEndFrame,
  topPx = 92,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < slideStartFrame) return null;
  if (typeof slideEndFrame === "number" && frame > slideEndFrame + 12) return null;

  const enter = spring({
    frame: frame - slideStartFrame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.85 },
  });

  const exitProgress =
    typeof slideEndFrame === "number"
      ? interpolate(frame, [slideEndFrame, slideEndFrame + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  const translateY = interpolate(enter, [0, 1], [-140, 0]) - exitProgress * 120;
  const opacity = interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }) * (1 - exitProgress);
  const scale = interpolate(enter, [0, 1], [0.94, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        right: 36,
        top: topPx,
        maxHeight: 150,
        zIndex: 60,
        transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
        opacity,
        borderRadius: 28,
        background: "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(22px)",
        WebkitBackdropFilter: "blur(22px)",
        border: "1px solid rgba(255, 255, 255, 0.78)",
        boxShadow:
          "0 20px 52px rgba(0, 0, 0, 0.28), 0 4px 16px rgba(15, 23, 42, 0.12), inset 0 1px 0 rgba(255,255,255,0.9)",
        padding: "18px 24px",
        display: "flex",
        alignItems: "center",
        gap: 18,
        fontFamily: "'Inter', 'Segoe UI', 'Noto Sans', Arial, sans-serif",
      }}
    >
      <div
        style={{
          width: 60,
          height: 60,
          borderRadius: 16,
          background: accentColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          boxShadow: "0 6px 16px rgba(15, 23, 42, 0.18)",
        }}
      >
        {accentIcon ?? (
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.3">
            <path d="M12 2L3 7v2h18V7l-9-5z" />
            <path d="M5 11v7M9 11v7M15 11v7M19 11v7M3 20h18" />
          </svg>
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            fontWeight: 700,
            color: "#475569",
          }}
        >
          <span>{appName}</span>
          <span style={{ color: "#64748B", fontWeight: 600 }}>{timeLabel}</span>
        </div>
        <div
          style={{
            marginTop: 3,
            fontSize: 27,
            fontWeight: 800,
            color: "#0F172A",
            letterSpacing: "-0.02em",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: 21,
            fontWeight: 600,
            color: "#334155",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {subtitle}
        </div>
      </div>
    </div>
  );
};
