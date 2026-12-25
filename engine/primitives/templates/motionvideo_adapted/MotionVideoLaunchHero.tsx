import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import {
  getStylePack,
  StylePackId,
  StylePackToken,
} from "../../theme/ThemeTokens";
import {
  TiltedMacroDOFStage,
  MotivatedCameraDrift,
  AutonomousUIAction,
  DenseProductEvidenceCard,
  EvidenceRow,
} from "../../fx/CinemaProFX";

export interface MotionVideoLaunchHeroProps {
  stylePack?: StylePackId | StylePackToken;
  title?: string;
  subtitle?: string;
  promptText?: string;
  streamingChips?: string[];
  evidenceRows?: EvidenceRow[];
  aspectRatio?: "9:16" | "16:9";
  fps?: number;
  durationFrames?: number;
}

export const MotionVideoLaunchHero: React.FC<MotionVideoLaunchHeroProps> = ({
  stylePack = "AppleKeynoteUI",
  title = "TITAN V3 // CINEMATIC DP STAGE",
  subtitle = "High-Density Autonomous Interface",
  promptText = "Audit security enclave, trace transaction tree, and verify zero-bypass state...",
  streamingChips = ["SHA-256 OK", "ZERO-BYPASS", "LATENCY 8ms", "100% FAITHFUL"],
  evidenceRows,
  aspectRatio = "9:16",
  durationFrames = 300,
}) => {
  const frame = useCurrentFrame();
  const pack = typeof stylePack === "string" ? getStylePack(stylePack) : stylePack;

  const width = aspectRatio === "9:16" ? 1080 : 1920;
  const height = aspectRatio === "9:16" ? 1920 : 1080;

  // Scene transition timeline:
  // Act 1 (f0-f130): Autonomous Live Chip-Typing in Macro Focus
  // Act 2 (f130-f300): Smooth rack to Dense Evidence Grid + motivated drift
  const act2Progress = interpolate(frame, [120, 150], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <TiltedMacroDOFStage
      stylePack={pack}
      mag={aspectRatio === "9:16" ? 2.6 : 3.2}
      pitch={36}
      roll={12}
      yaw={6}
      focalBandYPercent={48}
      width={width}
      height={height}
    >
      <MotivatedCameraDrift
        durationFrames={durationFrames}
        trackDistancePx={64}
        pushScaleDelta={0.04}
        turnRollDeltaDeg={1.2}
        direction="right-down"
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            padding: "60px 40px",
            fontFamily: pack.typography.accent,
          }}
        >
          {/* Top Category Badge */}
          <div
            style={{
              marginBottom: 28,
              padding: "6px 18px",
              borderRadius: 24,
              backgroundColor: "rgba(255, 255, 255, 0.06)",
              border: `1px solid rgba(255, 255, 255, 0.15)`,
              fontFamily: pack.typography.mono,
              fontSize: 13,
              color: pack.palette.accentPrimary || "#00E5FF",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
            }}
          >
            {title}
          </div>

          {/* Subtitle */}
          <div
            style={{
              fontSize: aspectRatio === "9:16" ? 38 : 48,
              fontWeight: 800,
              fontFamily: pack.typography.headline,
              color: pack.palette.ink || "#FFFFFF",
              textAlign: "center",
              marginBottom: 36,
              letterSpacing: "-0.02em",
            }}
          >
            {subtitle}
          </div>

          {/* Act 1: Autonomous UI Action (fades slightly as Act 2 emerges) */}
          <div
            style={{
              width: "100%",
              maxWidth: 880,
              opacity: 1 - act2Progress * 0.4,
              transform: `scale(${1 - act2Progress * 0.05})`,
              transition: "transform 0.4s ease",
            }}
          >
            <AutonomousUIAction
              textToType={promptText}
              streamingChips={streamingChips}
              stylePack={pack}
              typingSpeedCps={13.0}
            />
          </div>

          {/* Act 2: Dense Product Evidence Card */}
          <div
            style={{
              width: "100%",
              maxWidth: 880,
              marginTop: 28,
              opacity: act2Progress,
              transform: `translateY(${(1 - act2Progress) * 30}px)`,
            }}
          >
            <DenseProductEvidenceCard
              stylePack={pack}
              rows={evidenceRows}
              activeRowIndex={2}
              compact={aspectRatio === "9:16"}
            />
          </div>
        </div>
      </MotivatedCameraDrift>
    </TiltedMacroDOFStage>
  );
};
