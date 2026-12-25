/**
 * NJ Studio OS v13.2 - AspectSafeBroll
 * Zero-crop 2-layer wrapper for mismatched source/target aspect ratios
 * (e.g. 9:16 clips inside 16:9 or landscape captures inside 9:16).
 * Layer 1: Blurred darkened cover ambient backdrop.
 * Layer 2: Razor-sharp un-cropped objectFit: 'contain' foreground with thin accent side rails.
 */
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo } from "remotion";

export interface AspectSafeBrollProps {
  src: string;
  mediaType?: "video" | "image";
  accentColor?: string;
  playbackRate?: number;
  startFrom?: number;
  muted?: boolean;
  volume?: number;
  backdropBlurPx?: number;
  backdropOpacity?: number;
  railWidthPx?: number;
  borderRadiusPx?: number;
  style?: React.CSSProperties;
}

export const AspectSafeBroll: React.FC<AspectSafeBrollProps> = ({
  src,
  mediaType = "video",
  accentColor = "#38BDF8",
  playbackRate = 1,
  startFrom = 0,
  muted = true,
  volume = 0,
  backdropBlurPx = 28,
  backdropOpacity = 0.42,
  railWidthPx = 2,
  borderRadiusPx = 18,
  style,
}) => {
  const isVideo = mediaType === "video";

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        backgroundColor: "#06080F",
        ...style,
      }}
    >
      {/* Layer 1: Blurred, darkened ambient cover backdrop */}
      <AbsoluteFill
        style={{
          transform: "scale(1.12)",
          filter: `blur(${backdropBlurPx}px) brightness(0.45) saturate(1.15)`,
          opacity: backdropOpacity,
        }}
      >
        {isVideo ? (
          <OffthreadVideo
            src={src}
            startFrom={startFrom}
            playbackRate={playbackRate}
            muted={true}
            volume={0}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <Img
            src={src}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </AbsoluteFill>

      {/* Subtle dark ambient wash to preserve foreground contrast */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(6, 8, 15, 0.25) 0%, rgba(6, 8, 15, 0.72) 100%)",
        }}
      />

      {/* Layer 2: Razor-sharp un-cropped contain foreground with thin accent side rails */}
      <AbsoluteFill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 16,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: borderRadiusPx,
            overflow: "hidden",
            borderLeft: `${railWidthPx}px solid ${accentColor}`,
            borderRight: `${railWidthPx}px solid ${accentColor}`,
            boxShadow: `0 20px 60px rgba(0, 0, 0, 0.65), 0 0 28px ${accentColor}33`,
            backgroundColor: "rgba(6, 8, 15, 0.55)",
          }}
        >
          {isVideo ? (
            <OffthreadVideo
              src={src}
              startFrom={startFrom}
              playbackRate={playbackRate}
              muted={muted}
              volume={volume}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          ) : (
            <Img
              src={src}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
              }}
            />
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
