import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { springConfig } from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface UI_TiltedSocialReplyZoomProps {
  handle?: string;
  avatarText?: string;
  originalPost?: string;
  replyText?: string;
  likesCount?: string;
  timestamp?: string;
  stylePack?: StylePackId;
}

/**
 * UI_TiltedSocialReplyZoom — 9:16 / 16:9 (5.0s = 150 frames)
 * 3 frosted social cards fan out in 2.5D tilt (-4deg); camera zooms 1.7x
 * into reply input as cursor clicks and types live response character-by-character.
 */
export const UI_TiltedSocialReplyZoom: React.FC<UI_TiltedSocialReplyZoomProps> = ({
  handle = "@zerodaylorehq",
  avatarText = "ZD",
  originalPost = "Google paid $26.3 Billion just to stay the default search engine on Apple devices.",
  replyText = "Check your Safari default right now! 🔍",
  likesCount = "24.8K",
  timestamp = "2h ago",
  stylePack = "SwissBrutalist",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring
  const enterSpring = spring({
    frame,
    fps,
    config: springConfig.fluidEntrance,
  });

  // Camera zoom into reply input at frame 40: 1.0 -> 1.55
  const zoomSpring = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: springConfig.silkySettle,
  });

  const cameraScale = interpolate(zoomSpring, [0, 1], [1.0, 1.45]);
  const cameraFocusY = interpolate(zoomSpring, [0, 1], [0, -110]);
  const tiltDeg = interpolate(zoomSpring, [0, 1], [-4, 0]);

  // Live typing simulation starting at frame 55
  const typeStartFrame = 55;
  const charsTyped = Math.max(
    0,
    Math.min(replyText.length, Math.floor((frame - typeStartFrame) / 2))
  );
  const currentTypedText = replyText.slice(0, charsTyped);
  const cursorBlink = Math.floor(frame / 6) % 2 === 0 ? "|" : "";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "linear-gradient(135deg, #0d1117 0%, #060709 100%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1200,
      }}
    >
      {/* Background ambient lighting */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(230,57,70,0.14) 0%, transparent 65%)",
          filter: "blur(50px)",
          pointerEvents: "none",
        }}
      />

      {/* 2.5D Camera Staging Container */}
      <div
        style={{
          transform: `scale(${cameraScale}) translateY(${cameraFocusY}px) rotate(${tiltDeg}deg)`,
          transformOrigin: "50% 65%",
          transition: "transform 0s",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        {/* Main Frosted Social Card */}
        <div
          style={{
            width: 820,
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.14)",
            backdropFilter: "blur(10px)",
            borderRadius: 32,
            padding: "40px 48px",
            boxShadow:
              "0 20px 60px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.2)",
            color: "#F3F4F6",
          }}
        >
          {/* Card Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 24,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #E63946, #D4AF37)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Anton', sans-serif",
                  fontSize: 22,
                  color: "#000",
                }}
              >
                {avatarText}
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 700,
                    fontSize: 26,
                    color: "#FFFFFF",
                  }}
                >
                  {handle}
                </div>
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 18,
                    color: "rgba(255,255,255,0.45)",
                  }}
                >
                  {timestamp}
                </div>
              </div>
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 18,
                color: "#D4AF37",
                fontWeight: 700,
              }}
            >
              ♥ {likesCount}
            </div>
          </div>

          {/* Original Post Body */}
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 32,
              fontWeight: 600,
              lineHeight: 1.4,
              color: "#EDE8DC",
              marginBottom: 36,
            }}
          >
            {originalPost}
          </div>

          {/* Live Reply Input Stage */}
          <div
            style={{
              background: "rgba(0, 0, 0, 0.5)",
              border: "1.5px solid rgba(212, 175, 55, 0.6)",
              borderRadius: 20,
              padding: "20px 28px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              boxShadow: "0 0 25px rgba(212, 175, 55, 0.2)",
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 24,
                color: charsTyped > 0 ? "#FFFFFF" : "rgba(255,255,255,0.4)",
                fontWeight: 600,
              }}
            >
              {charsTyped > 0 ? (
                <>
                  {currentTypedText}
                  <span style={{ color: "#D4AF37" }}>{cursorBlink}</span>
                </>
              ) : (
                "Type a response..."
              )}
            </div>

            <div
              style={{
                background: charsTyped > 0 ? "#E63946" : "rgba(255,255,255,0.15)",
                color: "#FFFFFF",
                fontFamily: "'Inter', sans-serif",
                fontSize: 20,
                fontWeight: 700,
                padding: "10px 24px",
                borderRadius: 14,
                transform: charsTyped === replyText.length ? "scale(1.08)" : "scale(1.0)",
                transition: "background 0.2s, transform 0.15s",
              }}
            >
              Post
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

