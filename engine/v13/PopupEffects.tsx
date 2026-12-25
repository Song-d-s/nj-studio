/**
 * NJ Studio OS v13.3 - Popup Effects Pack
 * 6 spring-animated components for talking-head retention: GlassStatPopup, AnimatedChecklistCard,
 * VoxHighlighterSwipe, FloatingProofPill, ComparisonBarCard, CleanNameplate.
 * Skill: popup_effects_pack
 */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, CheckCircle2, TrendingUp, Target, BarChart2, Shield } from "lucide-react";
import { CREATOR_FONTS } from "./CreatorFonts";

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(217, 70, 239, ${alpha})`;
}

/* -------------------------------------------------------------------------- */
/* 1. GlassStatPopup                                                          */
/* -------------------------------------------------------------------------- */

export interface GlassStatPopupProps {
  stat: string;
  label?: string;
  startFrame: number;
  accentColor?: string;
  x?: number;
  y?: number;
  durationFrames?: number;
}

export const GlassStatPopup: React.FC<GlassStatPopupProps> = ({
  stat,
  label = "",
  startFrame,
  accentColor = "#D4AF37",
  x = 960,
  y = 420,
  durationFrames = 24,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = fps ?? 60;
  const localFrame = Math.max(0, frame - startFrame);

  const pop = spring({ frame: localFrame, fps: safeFps, config: { damping: 14, stiffness: 180, mass: 0.6 } });
  const shimmer = interpolate(localFrame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hold = interpolate(localFrame, [0, 8, durationFrames - 8, durationFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (localFrame > durationFrames) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 280,
        top: y,
        opacity: hold,
        transform: `translateY(${interpolate(pop, [0, 1], [32, 0])}px) scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
        transformOrigin: "center center",
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: 560,
          padding: "28px 36px",
          borderRadius: 24,
          backgroundColor: "rgba(12, 14, 20, 0.88)",
          backdropFilter: "blur(24px)",
          border: `1.5px solid ${hexToRgba(accentColor, 0.65)}`,
          boxShadow: `0 28px 70px rgba(0,0,0,0.65), 0 0 48px ${hexToRgba(accentColor, 0.35)}, inset 0 1px 0 ${hexToRgba("#FFFFFF", 0.15)}`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, transparent 0%, ${hexToRgba(accentColor, 0.18)} 50%, transparent 100%)`,
            transform: `translateX(${interpolate(shimmer, [0, 1], [-560, 560])}px)`,
            pointerEvents: "none",
          }}
        />
        <TrendingUp size={28} color={accentColor} style={{ filter: `drop-shadow(0 0 12px ${accentColor})` }} />
        <div
          style={{
            fontFamily: CREATOR_FONTS.SpaceGrotesk,
            fontWeight: 800,
            fontSize: 56,
            color: "#FFFFFF",
            lineHeight: 1,
            letterSpacing: "0.02em",
            textShadow: `0 0 28px ${hexToRgba(accentColor, 0.55)}`,
          }}
        >
          {stat}
        </div>
        {label && (
          <div
            style={{
              fontFamily: CREATOR_FONTS.PlusJakartaSans,
              fontWeight: 600,
              fontSize: 22,
              color: "#CBD5E1",
              textTransform: "uppercase",
              letterSpacing: "0.12em",
            }}
          >
            {label}
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. AnimatedChecklistCard                                                   */
/* -------------------------------------------------------------------------- */

export interface ChecklistItem {
  text: string;
  delayFrames?: number;
}

export interface AnimatedChecklistCardProps {
  title: string;
  items: ChecklistItem[];
  startFrame: number;
  accentColor?: string;
  x?: number;
  y?: number;
}

export const AnimatedChecklistCard: React.FC<AnimatedChecklistCardProps> = ({
  title,
  items,
  startFrame,
  accentColor = "#00E5FF",
  x = 960,
  y = 460,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeFps = fps ?? 60;
  const localFrame = Math.max(0, frame - startFrame);

  const cardPop = spring({ frame: localFrame, fps: safeFps, config: { damping: 16, stiffness: 150, mass: 0.8 } });

  return (
    <div
      style={{
        position: "absolute",
        left: x - 340,
        top: y,
        transform: `translateY(${interpolate(cardPop, [0, 1], [40, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.92, 1])})`,
        opacity: cardPop,
        transformOrigin: "center center",
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: 680,
          padding: "32px 40px",
          borderRadius: 28,
          backgroundColor: "rgba(8, 10, 16, 0.92)",
          backdropFilter: "blur(28px)",
          border: `1.5px solid ${hexToRgba(accentColor, 0.55)}`,
          boxShadow: `0 32px 80px rgba(0,0,0,0.7), 0 0 56px ${hexToRgba(accentColor, 0.3)}`,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div
          style={{
            fontFamily: CREATOR_FONTS.BricolageGrotesque,
            fontWeight: 800,
            fontSize: 36,
            color: "#FFFFFF",
            letterSpacing: "0.01em",
            borderBottom: `1px solid ${hexToRgba(accentColor, 0.3)}`,
            paddingBottom: 18,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {items.map((item, idx) => {
            const itemStart = (item.delayFrames ?? idx * 12);
            const itemFrame = Math.max(0, localFrame - itemStart);
            const itemPop = spring({ frame: itemFrame, fps: safeFps, config: { damping: 15, stiffness: 170, mass: 0.6 } });
            const checkScale = interpolate(itemPop, [0, 1], [0, 1]);
            return (
              <div
                key={item.text}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  opacity: itemPop,
                  transform: `translateX(${interpolate(itemPop, [0, 1], [-24, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: checkScale > 0.5 ? accentColor : "transparent",
                    border: `2px solid ${accentColor}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${checkScale})`,
                    transformOrigin: "center center",
                    boxShadow: checkScale > 0.5 ? `0 0 20px ${hexToRgba(accentColor, 0.6)}` : "none",
                  }}
                >
                  <Check size={20} color="#050811" strokeWidth={3} />
                </div>
                <div
                  style={{
                    fontFamily: CREATOR_FONTS.PlusJakartaSans,
                    fontWeight: 600,
                    fontSize: 26,
                    color: "#F8FAFC",
                    letterSpacing: "0.01em",
                  }}
                >
                  {item.text}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. VoxHighlighterSwipe                                                     */
/* -------------------------------------------------------------------------- */

export interface VoxHighlighterSwipeProps {
  text: string;
  startFrame: number;
  accentColor?: string;
  x?: number;
  y?: number;
  durationFrames?: number;
  fontSize?: number;
}

export const VoxHighlighterSwipe: React.FC<VoxHighlighterSwipeProps> = ({
  text,
  startFrame,
  accentColor = "#FFD43B",
  x = 960,
  y = 380,
  durationFrames = 28,
  fontSize = 72,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startFrame);

  const swipeProgress = interpolate(localFrame, [0, durationFrames * 0.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hold = interpolate(localFrame, [0, 6, durationFrames - 6, durationFrames], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (localFrame > durationFrames) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 720,
        top: y,
        opacity: hold,
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <div
        style={{
          width: 1440,
          padding: "20px 32px",
          borderRadius: 18,
          backgroundColor: "rgba(5, 8, 17, 0.94)",
          border: `2px solid ${accentColor}`,
          boxShadow: `0 0 60px ${hexToRgba(accentColor, 0.4)}, inset 0 1px 0 ${hexToRgba("#FFFFFF", 0.1)}`,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: "100%",
            width: `${swipeProgress * 100}%`,
            backgroundColor: hexToRgba(accentColor, 0.18),
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "relative",
            fontFamily: CREATOR_FONTS.Anton,
            fontWeight: 400,
            fontSize,
            lineHeight: 1.05,
            color: "#FFFFFF",
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            textShadow: `0 4px 24px rgba(0,0,0,0.8), 0 0 32px ${hexToRgba(accentColor, 0.4)}`,
            backgroundImage: `linear-gradient(90deg, ${accentColor} ${swipeProgress * 100}%, #FFFFFF ${swipeProgress * 100}%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. FloatingProofPill                                                       */
/* -------------------------------------------------------------------------- */

export interface FloatingProofPillProps {
  text: string;
  icon?: "target" | "shield" | "trending" | "chart";
  startFrame: number;
  accentColor?: string;
  x?: number;
  y?: number;
  durationFrames?: number;
  driftSpeed?: number;
}

export const FloatingProofPill: React.FC<FloatingProofPillProps> = ({
  text,
  icon = "target",
  startFrame,
  accentColor = "#22C55E",
  x = 960,
  y = 280,
  durationFrames = 200,
  driftSpeed = 0.35,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startFrame);

  const pop = spring({ frame: localFrame, fps: 60, config: { damping: 14, stiffness: 160, mass: 0.6 } });
  const driftX = Math.sin(localFrame * driftSpeed * 0.015) * 24;
  const driftY = Math.cos(localFrame * driftSpeed * 0.012) * 14;

  const IconComp = icon === "target" ? Target : icon === "shield" ? Shield : icon === "trending" ? TrendingUp : BarChart2;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 220 + driftX,
        top: y + driftY,
        opacity: interpolate(pop, [0, 1], [0, 1]),
        transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
        transformOrigin: "center center",
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "14px 24px",
          borderRadius: 999,
          backgroundColor: "rgba(8, 10, 16, 0.94)",
          backdropFilter: "blur(20px)",
          border: `1.5px solid ${hexToRgba(accentColor, 0.7)}`,
          boxShadow: `0 16px 48px rgba(0,0,0,0.6), 0 0 32px ${hexToRgba(accentColor, 0.4)}`,
        }}
      >
        <IconComp size={22} color={accentColor} style={{ filter: `drop-shadow(0 0 8px ${accentColor})` }} />
        <div
          style={{
            fontFamily: CREATOR_FONTS.SpaceGrotesk,
            fontWeight: 700,
            fontSize: 24,
            color: "#FFFFFF",
            whiteSpace: "nowrap",
            letterSpacing: "0.02em",
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. ComparisonBarCard                                                       */
/* -------------------------------------------------------------------------- */

export interface ComparisonMetric {
  label: string;
  value: number;
  maxValue: number;
  accentColor?: string;
}

export interface ComparisonBarCardProps {
  title: string;
  metrics: ComparisonMetric[];
  startFrame: number;
  x?: number;
  y?: number;
  width?: number;
}

export const ComparisonBarCard: React.FC<ComparisonBarCardProps> = ({
  title,
  metrics,
  startFrame,
  x = 960,
  y = 480,
  width = 720,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startFrame);

  const cardPop = spring({ frame: localFrame, fps: 60, config: { damping: 16, stiffness: 140, mass: 0.9 } });

  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: y,
        transform: `translateY(${interpolate(cardPop, [0, 1], [36, 0])}px) scale(${interpolate(cardPop, [0, 1], [0.93, 1])})`,
        opacity: cardPop,
        transformOrigin: "center center",
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <div
        style={{
          width,
          padding: "28px 36px",
          borderRadius: 24,
          backgroundColor: "rgba(5, 8, 17, 0.96)",
          backdropFilter: "blur(28px)",
          border: "1.5px solid rgba(255,255,255,0.12)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.75)",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div
          style={{
            fontFamily: CREATOR_FONTS.BricolageGrotesque,
            fontWeight: 800,
            fontSize: 32,
            color: "#FFFFFF",
            letterSpacing: "0.01em",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            paddingBottom: 18,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {metrics.map((metric, idx) => {
            const metricStart = idx * 8;
            const metricFrame = Math.max(0, localFrame - metricStart);
            const fillProgress = interpolate(metricFrame, [0, 24], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: (t) => 1 - Math.pow(1 - t, 3),
            });
            const accent = metric.accentColor ?? "#D4AF37";
            return (
              <div
                key={metric.label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  opacity: metricFrame > 0 ? 1 : 0,
                  transform: `translateX(${metricFrame > 0 ? 0 : -30}px)`,
                  transition: "opacity 0.2s, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div
                    style={{
                      fontFamily: CREATOR_FONTS.PlusJakartaSans,
                      fontWeight: 600,
                      fontSize: 22,
                      color: "#E2E8F0",
                    }}
                  >
                    {metric.label}
                  </div>
                  <div
                    style={{
                      fontFamily: CREATOR_FONTS.JetBrainsMono,
                      fontWeight: 700,
                      fontSize: 22,
                      color: accent,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {metric.value.toLocaleString()}
                  </div>
                </div>
                <div
                  style={{
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${fillProgress * (metric.value / metric.maxValue) * 100}%`,
                      borderRadius: 5,
                      background: `linear-gradient(90deg, ${accent}, ${hexToRgba(accent, 0.6)})`,
                      boxShadow: `0 0 16px ${hexToRgba(accent, 0.6)}`,
                      transformOrigin: "left center",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. CleanNameplate                                                          */
/* -------------------------------------------------------------------------- */

export interface CleanNameplateProps {
  primary: string;
  secondary?: string;
  startFrame: number;
  accentColor?: string;
  x?: number;
  y?: number;
  primarySize?: number;
  secondarySize?: number;
}

export const CleanNameplate: React.FC<CleanNameplateProps> = ({
  primary,
  secondary = "",
  startFrame,
  accentColor = "#FFFFFF",
  x = 960,
  y = 500,
  primarySize = 108,
  secondarySize = 30,
}) => {
  const frame = useCurrentFrame();
  const localFrame = Math.max(0, frame - startFrame);

  const pop = spring({ frame: localFrame, fps: 60, config: { damping: 18, stiffness: 120, mass: 1.0 } });
  const primaryOp = interpolate(localFrame, [0, 6, 200, 210], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const secondaryOp = interpolate(localFrame, [8, 14, 200, 210], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (localFrame > 210) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: x - 800,
        top: y,
        width: 1600,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        pointerEvents: "none",
        zIndex: 100,
      }}
    >
      <div
        style={{
          opacity: primaryOp,
          transform: `translateY(${interpolate(pop, [0, 1], [16, 0])}px)`,
          whiteSpace: "nowrap",
        }}
      >
        <div
          style={{
            fontFamily: CREATOR_FONTS.Anton,
            fontWeight: 400,
            fontSize: primarySize,
            lineHeight: 1.02,
            color: accentColor,
            letterSpacing: "-0.015em",
            textShadow: "0 8px 32px rgba(0,0,0,0.9)",
          }}
        >
          {primary}
        </div>
      </div>
      {secondary && (
        <div
          style={{
            opacity: secondaryOp,
            transform: `translateY(${interpolate(pop, [0, 1], [12, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: CREATOR_FONTS.PlusJakartaSans,
              fontWeight: 500,
              fontSize: secondarySize,
              color: "rgba(255,255,255,0.78)",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {secondary}
          </div>
        </div>
      )}
    </div>
  );
};