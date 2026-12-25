import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface DockIcon {
  id: string;
  label: string;
  bgGradient: string;
  textColor?: string;
}

export interface UI_GlassDockHoverMagnifyProps {
  title?: string;
  icons?: DockIcon[];
  cycleFrames?: number; // frames per icon hover (default 24 frames)
  stylePack?: StylePackId;
}

/**
 * UI_GlassDockHoverMagnify — 16:9 / 9:16 (4.0s = 120 frames)
 * Frosted macOS-style 4-icon glass dock over dark horizon;
 * cursor/hover state glides across icons scaling each 1.32x with upward lift.
 */
export const UI_GlassDockHoverMagnify: React.FC<UI_GlassDockHoverMagnifyProps> = ({
  title = "CREATE WITH NJ STUDIO",
  icons = [
    { id: "ae", label: "AE", bgGradient: "linear-gradient(135deg, #E63946, #991B1B)", textColor: "#FFF" },
    { id: "3d", label: "3D", bgGradient: "linear-gradient(135deg, #D4AF37, #A16207)", textColor: "#000" },
    { id: "ui", label: "UI", bgGradient: "linear-gradient(135deg, #0EA5E9, #0369A1)", textColor: "#FFF" },
    { id: "fx", label: "FX", bgGradient: "linear-gradient(135deg, #10B981, #047857)", textColor: "#FFF" },
  ],
  cycleFrames = 24,
  stylePack = "AppleKeynoteUI",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const totalIcons = icons.length;
  const activeIndex = Math.min(totalIcons - 1, Math.floor(frame / cycleFrames));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "radial-gradient(ellipse at 50% 60%, #151a28 0%, #06070a 85%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
      }}
    >
      {/* Title */}
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "0.22em",
          color: "rgba(255,255,255,0.9)",
          textTransform: "uppercase",
          textShadow: "0 4px 18px rgba(0,0,0,0.8)",
        }}
      >
        {title}
      </div>

      {/* Frosted Glass Dock Container */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          padding: "24px 36px",
          borderRadius: 36,
          background: "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.22)",
          backdropFilter: "blur(10px)",
          boxShadow:
            "0 30px 80px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.35)",
        }}
      >
        {icons.map((ic, i) => {
          const isActive = i === activeIndex;
          const scale = isActive ? 1.34 : 1.0;
          const translateY = isActive ? -14 : 0;
          const shadowGlow = isActive
            ? "0 12px 35px rgba(255,255,255,0.45), 0 0 25px rgba(212,175,55,0.6)"
            : "0 6px 16px rgba(0,0,0,0.4)";

          return (
            <div
              key={ic.id}
              style={{
                width: 100,
                height: 100,
                borderRadius: 24,
                background: ic.bgGradient,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${scale}) translateY(${translateY}px)`,
                boxShadow: shadowGlow,
                border: "1.5px solid rgba(255,255,255,0.3)",
                transition: "transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.18s",
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              <span
                style={{
                  fontFamily: "'Anton', sans-serif",
                  fontSize: 34,
                  fontWeight: 900,
                  color: ic.textColor || "#FFF",
                  letterSpacing: "0.04em",
                }}
              >
                {ic.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

