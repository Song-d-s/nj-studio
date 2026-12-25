import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";

export interface UI_SocialSaveBookmarkProps {
  channelHandle?: string;
  postContent?: string;
  metricLabel?: string;
  cardWidth?: number;
}

/**
 * UI_SocialSaveBookmark — 9:16 (4.0s = 120 frames)
 * Stylized vertical social post scrolls up, cursor taps Save bookmark
 * (snapping to crimson scale 1.15), then camera pulls back into multi-column post wall.
 * Cleared Fonts: Inter, JetBrains Mono
 * Palette: Swiss Brutalist Light Paper / Warm Archival Paper
 */
export const UI_SocialSaveBookmark: React.FC<UI_SocialSaveBookmarkProps> = ({
  channelHandle = "@zerodaylorehq",
  postContent = "Google paid $26.3B to stay Apple's default search engine.",
  metricLabel = "14.2K SAVES",
  cardWidth = 440,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Card entry & scroll up
  const entrySpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });
  const cardY = interpolate(entrySpring, [0, 1], [100, 0]);

  // Bookmark save tap at frame 45
  const isSaved = frame >= 45;
  const saveBounceSpring = spring({
    frame: frame - 45,
    fps,
    config: springConfig.microBounce,
  });
  const saveScale = isSaved ? interpolate(saveBounceSpring, [0, 1], [0.88, 1.12]) : 1.0;

  // Camera pull-back at frame 85
  const pullBackSpring = spring({
    frame: frame - 85,
    fps,
    config: springConfig.fluidEntrance,
  });
  const cameraScale = interpolate(pullBackSpring, [0, 1], [1.0, 0.72]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#E2E8F0",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Surrounding background ghost cards (for camera pull back) */}
      {frame >= 80 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 24,
            padding: 40,
            opacity: interpolate(pullBackSpring, [0, 1], [0, 0.45]),
            pointerEvents: "none",
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((k) => (
            <div
              key={k}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 16,
                boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
                height: 220,
              }}
            />
          ))}
        </div>
      )}

      {/* Main Social Card */}
      <div
        style={{
          width: "100%",
          maxWidth: cardWidth,
          backgroundColor: "#FFFFFF",
          borderRadius: 20,
          boxShadow: "0 18px 45px rgba(15, 23, 42, 0.14)",
          border: "1px solid rgba(226, 232, 240, 0.8)",
          padding: 24,
          transform: `scale(${cameraScale}) translateY(${cardY}px)`,
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Author Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #E63946, #D4AF37)",
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 800,
                  fontSize: 14,
                  color: "#0F172A",
                }}
              >
                {channelHandle}
              </div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 11,
                  color: "#64748B",
                }}
              >
                OFFICIAL REPORT
              </div>
            </div>
          </div>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11,
              fontWeight: 700,
              color: "#3B82F6",
              backgroundColor: "#EFF6FF",
              padding: "4px 10px",
              borderRadius: 9999,
            }}
          >
            VERIFIED
          </span>
        </div>

        {/* Post Text */}
        <div
          style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 700,
            fontSize: "clamp(15px, 2.8vw, 20px)",
            color: "#1E293B",
            lineHeight: 1.35,
            marginBottom: 20,
          }}
        >
          {postContent}
        </div>

        {/* Action Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #F1F5F9",
            paddingTop: 14,
          }}
        >
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 12,
              fontWeight: 700,
              color: "#64748B",
            }}
          >
            {metricLabel}
          </span>

          {/* Bookmark Button */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 18px",
              borderRadius: 9999,
              backgroundColor: isSaved ? "#E63946" : "#0F172A",
              color: "#FFFFFF",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: 13,
              transform: `scale(${saveScale})`,
              boxShadow: isSaved ? "0 4px 16px rgba(230, 57, 70, 0.45)" : "none",
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill={isSaved ? "#FFFFFF" : "none"}>
              <path
                d="M19 21L12 16L5 21V5C5 3.89543 5.89543 3 7 3H17C18.1046 3 19 3.89543 19 5V21Z"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{isSaved ? "Saved ✓" : "Save"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

