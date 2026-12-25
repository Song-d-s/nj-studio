/**
 * NJ Studio OS v13.0 - 12 High-Retention Motion Primitives
 * Built for 9:16 (1080x1920) with strict safe-zone positioning (y = 200..1248),
 * single accentColor prop discipline, spring physics, Lucide icons, and CreatorFonts.
 */
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  FileVideo,
  Flag,
  Folder,
  Heart,
  MessageCircle,
  Play,
  Share2,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { CREATOR_FONTS } from "./CreatorFonts";

export const SAFE_ZONE_9X16 = {
  minY: 200,
  maxY: 1248,
  width: 1080,
  height: 1920,
  paddingX: 64,
} as const;

function clampSafeY(y: number, componentHeight = 0): number {
  const maxAllowed = Math.max(SAFE_ZONE_9X16.minY, SAFE_ZONE_9X16.maxY - componentHeight);
  return Math.min(maxAllowed, Math.max(SAFE_ZONE_9X16.minY, y));
}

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
/* 1. <GradientPopCaptions>                                                   */
/* -------------------------------------------------------------------------- */

export interface CaptionWordToken {
  text: string;
  startFrame: number;
  endFrame: number;
  emphasize?: boolean;
}

export interface GradientPopCaptionsProps {
  words: CaptionWordToken[];
  accentColor?: string;
  secondaryColor?: string;
  y?: number;
  fontSize?: number;
}

export const GradientPopCaptions: React.FC<GradientPopCaptionsProps> = ({
  words,
  accentColor = "#D946EF",
  secondaryColor = "#8B5CF6",
  y = 1040,
  fontSize = 68,
}) => {
  const frame = useCurrentFrame();
  const safeY = clampSafeY(y, 180);

  if (words.length === 0) return null;
  const firstStart = words[0].startFrame;
  const lastEnd = words[words.length - 1].endFrame;
  if (frame < firstStart || frame > lastEnd) return null;

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        display: "inline-flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 18,
        rowGap: 10,
        pointerEvents: "none",
      }}
    >
      {words.map((word, idx) => {
        const isActive = frame >= word.startFrame && frame <= word.endFrame;
        const popProgress = isActive
          ? interpolate(frame - word.startFrame, [0, 6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.back(1.8)),
            })
          : 0;
        const scale = isActive ? interpolate(popProgress, [0, 1], [0.92, 1.12]) : 1;

        return (
          <span
            key={`${word.text}-${idx}`}
            style={{
              margin: "0 4px",
              fontFamily: CREATOR_FONTS.Anton,
              fontSize,
              lineHeight: 1.08,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              display: "inline-block",
              ...(isActive || word.emphasize
                ? {
                    backgroundImage: `linear-gradient(135deg, ${accentColor} 0%, ${secondaryColor} 100%)`,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter: `drop-shadow(0 6px 20px ${hexToRgba(accentColor, 0.5)})`,
                  }
                : {
                    color: "#FFFFFF",
                    textShadow: "0 4px 18px rgba(0, 0, 0, 0.78)",
                  }),
            }}
          >
            {word.text}
          </span>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. <SideReadingCaptions>                                                   */
/* -------------------------------------------------------------------------- */

export interface SideCaptionLine {
  text: string;
  startFrame: number;
  note?: string;
}

export interface SideReadingCaptionsProps {
  lines: SideCaptionLine[];
  accentColor?: string;
  align?: "left" | "right";
  y?: number;
}

export const SideReadingCaptions: React.FC<SideReadingCaptionsProps> = ({
  lines,
  accentColor = "#FFD43B",
  align = "left",
  y = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeY = clampSafeY(y, 460);

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: align === "left" ? SAFE_ZONE_9X16.paddingX : undefined,
        right: align === "right" ? SAFE_ZONE_9X16.paddingX : undefined,
        width: 560,
        display: "flex",
        flexDirection: "column",
        gap: 18,
        alignItems: align === "left" ? "flex-start" : "flex-end",
      }}
    >
      {lines.map((line, idx) => {
        const localFrame = frame - line.startFrame;
        if (localFrame < 0) return null;
        const enter = spring({
          frame: localFrame,
          fps,
          config: { damping: 16, stiffness: 180, mass: 0.7 },
        });
        const translateX = interpolate(
          enter,
          [0, 1],
          [align === "left" ? -36 : 36, 0]
        );
        const isCurrent =
          idx === lines.length - 1 || frame < lines[idx + 1].startFrame;

        return (
          <div
            key={`${line.text}-${idx}`}
            style={{
              opacity: isCurrent ? enter : 0.48,
              transform: `translateX(${translateX}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: align === "left" ? "flex-start" : "flex-end",
            }}
          >
            <div
              style={{
                fontFamily: CREATOR_FONTS.PlusJakartaSans,
                fontWeight: 800,
                fontSize: 42,
                lineHeight: 1.15,
                color: isCurrent ? "#FFFFFF" : "#D4D4D8",
                textAlign: align,
                borderLeft: align === "left" ? `4px solid ${isCurrent ? accentColor : "transparent"}` : undefined,
                borderRight: align === "right" ? `4px solid ${isCurrent ? accentColor : "transparent"}` : undefined,
                paddingLeft: align === "left" ? 18 : 0,
                paddingRight: align === "right" ? 18 : 0,
                textShadow: "0 4px 16px rgba(0,0,0,0.65)",
              }}
            >
              {line.text}
            </div>
            {line.note && isCurrent && (
              <div
                style={{
                  marginTop: 4,
                  marginLeft: align === "left" ? 22 : 0,
                  marginRight: align === "right" ? 22 : 0,
                  fontFamily: CREATOR_FONTS.Caveat,
                  fontWeight: 700,
                  fontSize: 34,
                  color: accentColor,
                  transform: "rotate(-2deg)",
                }}
              >
                {line.note}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. <AngledWordWheel>                                                       */
/* -------------------------------------------------------------------------- */

export interface AngledWordWheelProps {
  items: string[];
  activeIndex?: number;
  scrollSpeedFrames?: number;
  accentColor?: string;
  y?: number;
}

export const AngledWordWheel: React.FC<AngledWordWheelProps> = ({
  items,
  activeIndex,
  scrollSpeedFrames = 24,
  accentColor = "#D946EF",
  y = 320,
}) => {
  const frame = useCurrentFrame();
  const safeY = clampSafeY(y, 560);
  const itemHeight = 84;
  const computedIndex =
    activeIndex !== undefined
      ? activeIndex
      : Math.min(items.length - 1, Math.floor(frame / scrollSpeedFrames));
  const smoothScroll =
    activeIndex !== undefined
      ? activeIndex
      : interpolate(
          frame,
          [0, Math.max(1, (items.length - 1) * scrollSpeedFrames)],
          [0, Math.max(0, items.length - 1)],
          { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) }
        );

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        height: 520,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1100,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          transform: "rotateY(-14deg) rotateX(6deg)",
          transformStyle: "preserve-3d",
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 999,
            backgroundColor: hexToRgba(accentColor, 0.2),
            border: `2px solid ${accentColor}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 0 24px ${hexToRgba(accentColor, 0.45)}`,
          }}
        >
          <ChevronRight size={30} color={accentColor} strokeWidth={3} />
        </div>

        <div
          style={{
            height: 460,
            width: 680,
            overflow: "hidden",
            position: "relative",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 230 - itemHeight / 2,
              left: 0,
              right: 0,
              transform: `translateY(${-smoothScroll * itemHeight}px)`,
            }}
          >
            {items.map((item, idx) => {
              const dist = Math.abs(idx - computedIndex);
              const isFocus = dist < 0.5;
              return (
                <div
                  key={`${item}-${idx}`}
                  style={{
                    height: itemHeight,
                    display: "flex",
                    alignItems: "center",
                    fontFamily: CREATOR_FONTS.BricolageGrotesque,
                    fontWeight: 800,
                    fontSize: isFocus ? 58 : 44,
                    color: isFocus ? accentColor : "rgba(255,255,255,0.42)",
                    filter: dist > 1.2 ? `blur(${Math.min(4, dist * 1.4)}px)` : "none",
                    textShadow: isFocus
                      ? `0 0 28px ${hexToRgba(accentColor, 0.55)}`
                      : "none",
                    transition: "none",
                  }}
                >
                  {item}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. <SocialFeedPortal>                                                      */
/* -------------------------------------------------------------------------- */

export interface SocialFeedPortalProps {
  children?: React.ReactNode;
  mediaSrc?: string;
  handle?: string;
  caption?: string;
  likes?: string;
  comments?: string;
  platform?: "instagram" | "youtube";
  zoomOutFrame?: number;
  pushBackFrame?: number;
  accentColor?: string;
  y?: number;
  hideExternalCaptions?: boolean;
}

export function shouldHideExternalCaptions(
  isPortalActive: boolean,
  hideExternalCaptions = true
): boolean {
  return isPortalActive && hideExternalCaptions;
}

export const SocialFeedPortal: React.FC<SocialFeedPortalProps> = ({
  children,
  mediaSrc,
  handle = "@creatorstudio",
  caption = "Watch how the retention curve flips at second 4.",
  likes = "48.2K",
  comments = "1,290",
  platform = "instagram",
  zoomOutFrame = 18,
  pushBackFrame = 150,
  accentColor = "#2563EB",
  y = 260,
  hideExternalCaptions = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  void y;

  const outSpring = spring({
    frame: Math.max(0, frame - zoomOutFrame),
    fps,
    config: { damping: 18, stiffness: 140, mass: 0.9 },
  });
  const backSpring =
    frame >= pushBackFrame
      ? spring({
          frame: frame - pushBackFrame,
          fps,
          config: { damping: 18, stiffness: 150, mass: 0.9 },
        })
      : 0;

  const portalProgress = Math.max(0, outSpring - backSpring);
  const cardScale = interpolate(portalProgress, [0, 1], [1.45, 1]);
  const cardRadius = interpolate(portalProgress, [0, 1], [0, 32]);
  const chromeOpacity = interpolate(portalProgress, [0.35, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      data-hide-external-captions={hideExternalCaptions ? "true" : "false"}
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "120px 48px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 900,
          borderRadius: cardRadius,
          backgroundColor: "rgba(14, 16, 22, 0.92)",
          border: `1.5px solid ${hexToRgba(accentColor, 0.45 * chromeOpacity)}`,
          boxShadow: `0 32px 90px rgba(0,0,0,0.65), 0 0 40px ${hexToRgba(
            accentColor,
            0.22 * chromeOpacity
          )}`,
          overflow: "hidden",
          transform: `scale(${cardScale})`,
          transformOrigin: "center center",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            opacity: chromeOpacity,
            padding: "20px 26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 999,
                background: `linear-gradient(135deg, ${accentColor}, #FFFFFF)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Play size={18} color="#050608" fill="#050608" />
            </div>
            <div>
              <div
                style={{
                  fontFamily: CREATOR_FONTS.PlusJakartaSans,
                  fontWeight: 700,
                  fontSize: 24,
                  color: "#FFFFFF",
                }}
              >
                {handle}
              </div>
              <div
                style={{
                  fontFamily: CREATOR_FONTS.JetBrainsMono,
                  fontSize: 16,
                  color: "#94A3B8",
                  textTransform: "uppercase",
                }}
              >
                {platform}
              </div>
            </div>
          </div>
          <Sparkles size={22} color={accentColor} />
        </div>

        {/* Media Frame */}
        <div
          style={{
            width: "100%",
            height: 780,
            position: "relative",
            backgroundColor: "#050608",
            overflow: "hidden",
          }}
        >
          {mediaSrc ? (
            <OffthreadVideo
              src={mediaSrc}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            children
          )}
        </div>

        {/* Action Row */}
        <div
          style={{
            opacity: chromeOpacity,
            padding: "20px 26px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Heart size={28} color={accentColor} fill={accentColor} />
                <span
                  style={{
                    fontFamily: CREATOR_FONTS.SpaceGrotesk,
                    fontWeight: 700,
                    fontSize: 22,
                    color: "#FFFFFF",
                  }}
                >
                  {likes}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <MessageCircle size={28} color="#E2E8F0" />
                <span
                  style={{
                    fontFamily: CREATOR_FONTS.SpaceGrotesk,
                    fontWeight: 700,
                    fontSize: 22,
                    color: "#E2E8F0",
                  }}
                >
                  {comments}
                </span>
              </div>
              <Share2 size={26} color="#E2E8F0" />
            </div>
            <Bookmark size={28} color="#E2E8F0" />
          </div>
          <div
            style={{
              fontFamily: CREATOR_FONTS.PlusJakartaSans,
              fontWeight: 500,
              fontSize: 22,
              color: "#CBD5E1",
            }}
          >
            {caption}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. <PayoutNotificationCard>                                                */
/* -------------------------------------------------------------------------- */

export interface PayoutNotificationCardProps {
  provider?: "Wise" | "Stripe" | "Revenue";
  title?: string;
  subtitle?: string;
  targetAmount: number;
  currencySymbol?: "$" | "₹" | "€";
  startFrame?: number;
  accentColor?: string;
  y?: number;
}

export const PayoutNotificationCard: React.FC<PayoutNotificationCardProps> = ({
  provider = "Stripe",
  title = "Payout Received",
  subtitle = "Creator Partner Settlement",
  targetAmount,
  currencySymbol = "$",
  startFrame = 0,
  accentColor = "#D4AF37",
  y = 360,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeY = clampSafeY(y, 240);
  const localFrame = Math.max(0, frame - startFrame);

  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });
  const countProgress = interpolate(localFrame, [4, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const currentAmount = Math.round(targetAmount * countProgress).toLocaleString("en-US");
  const translateY = interpolate(pop, [0, 1], [48, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 840,
          padding: "28px 34px",
          borderRadius: 28,
          backgroundColor: "rgba(16, 18, 24, 0.84)",
          backdropFilter: "blur(18px)",
          border: `1.5px solid ${hexToRgba(accentColor, 0.55)}`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.55), 0 0 36px ${hexToRgba(accentColor, 0.28)}`,
          transform: `translateY(${translateY}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
          opacity: pop,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 18,
              backgroundColor: hexToRgba(accentColor, 0.16),
              border: `1px solid ${hexToRgba(accentColor, 0.5)}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <DollarSign size={34} color={accentColor} />
          </div>
          <div>
            <div
              style={{
                fontFamily: CREATOR_FONTS.JetBrainsMono,
                fontSize: 18,
                fontWeight: 700,
                color: accentColor,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {provider}
            </div>
            <div
              style={{
                fontFamily: CREATOR_FONTS.PlusJakartaSans,
                fontSize: 30,
                fontWeight: 700,
                color: "#FFFFFF",
                marginTop: 2,
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontFamily: CREATOR_FONTS.PlusJakartaSans,
                fontSize: 20,
                color: "#94A3B8",
                marginTop: 2,
              }}
            >
              {subtitle}
            </div>
          </div>
        </div>

        <div
          style={{
            fontFamily: CREATOR_FONTS.SpaceGrotesk,
            fontWeight: 700,
            fontSize: 52,
            color: "#FFFFFF",
            fontVariantNumeric: "tabular-nums",
            textShadow: `0 0 24px ${hexToRgba(accentColor, 0.4)}`,
          }}
        >
          +{currencySymbol}
          {currentAmount}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. <TierPyramidStack>                                                      */
/* -------------------------------------------------------------------------- */

export interface TierPyramidStackProps {
  levels: [string, string, string];
  sublabels?: [string, string, string];
  activeLevel?: 0 | 1 | 2;
  accentColor?: string;
  y?: number;
}

export const TierPyramidStack: React.FC<TierPyramidStackProps> = ({
  levels,
  sublabels,
  activeLevel = 2,
  accentColor = "#D4AF37",
  y = 340,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeY = clampSafeY(y, 580);

  /* Ordered bottom (0) to mid (1) to apex (2), stacked top-to-bottom as 2, 1, 0 */
  const renderOrder: Array<0 | 1 | 2> = [2, 1, 0];
  const widths = [780, 580, 380];
  const clipPaths = [
    "polygon(6% 0%, 94% 0%, 100% 100%, 0% 100%)",
    "polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)",
    "polygon(50% 0%, 100% 100%, 0% 100%)",
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
      }}
    >
      {renderOrder.map((levelIdx, visualIdx) => {
        const delay = levelIdx * 6;
        const enter = spring({
          frame: Math.max(0, frame - delay),
          fps,
          config: { damping: 16, stiffness: 160 },
        });
        const isApex = levelIdx === activeLevel;
        const width = widths[levelIdx];
        return (
          <div
            key={levels[levelIdx]}
            style={{
              width,
              height: levelIdx === 2 ? 180 : 150,
              clipPath: clipPaths[levelIdx],
              background: isApex
                ? `linear-gradient(180deg, ${accentColor} 0%, ${hexToRgba(accentColor, 0.45)} 100%)`
                : "rgba(24, 26, 34, 0.85)",
              borderBottom: `3px solid ${isApex ? "#FFFFFF" : hexToRgba(accentColor, 0.35)}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: levelIdx === 2 ? "flex-end" : "center",
              paddingBottom: levelIdx === 2 ? 26 : 0,
              transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
              opacity: enter,
              boxShadow: isApex ? `0 0 42px ${hexToRgba(accentColor, 0.5)}` : "none",
            }}
          >
            <div
              style={{
                fontFamily: CREATOR_FONTS.BricolageGrotesque,
                fontWeight: 800,
                fontSize: levelIdx === 2 ? 36 : 34,
                color: isApex ? "#07080B" : "#F8FAFC",
                textTransform: "uppercase",
              }}
            >
              {levels[levelIdx]}
            </div>
            {sublabels?.[levelIdx] && (
              <div
                style={{
                  fontFamily: CREATOR_FONTS.SpaceGrotesk,
                  fontWeight: 600,
                  fontSize: 20,
                  color: isApex ? "#111827" : "#94A3B8",
                }}
              >
                {sublabels[levelIdx]}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. <CoverFlowCarousel>                                                     */
/* -------------------------------------------------------------------------- */

export interface CoverFlowCard {
  id: string;
  title: string;
  subtitle?: string;
  imageSrc?: string;
  badge?: string;
}

export interface CoverFlowCarouselProps {
  cards: CoverFlowCard[];
  activeIndex?: number;
  autoAdvanceFrames?: number;
  accentColor?: string;
  y?: number;
}

export const CoverFlowCarousel: React.FC<CoverFlowCarouselProps> = ({
  cards,
  activeIndex,
  autoAdvanceFrames = 36,
  accentColor = "#D4AF37",
  y = 350,
}) => {
  const frame = useCurrentFrame();
  const safeY = clampSafeY(y, 620);

  const currentCenter =
    activeIndex !== undefined
      ? activeIndex
      : interpolate(
          frame,
          [0, Math.max(1, (cards.length - 1) * autoAdvanceFrames)],
          [0, Math.max(0, cards.length - 1)],
          { extrapolateRight: "clamp" }
        );

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: 0,
        right: 0,
        height: 600,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1400,
      }}
    >
      {cards.map((card, idx) => {
        const offset = idx - currentCenter;
        const absOffset = Math.abs(offset);
        const isCenter = absOffset < 0.45;
        const translateX = offset * 280;
        const rotateY = Math.max(-42, Math.min(42, -offset * 28));
        const scale = Math.max(0.7, 1.06 - absOffset * 0.18);
        const opacity = Math.max(0.28, 1 - absOffset * 0.36);

        return (
          <div
            key={card.id}
            style={{
              position: "absolute",
              width: 380,
              height: 540,
              borderRadius: 28,
              backgroundColor: "#111319",
              border: isCenter
                ? `2.5px solid ${accentColor}`
                : "1px solid rgba(255,255,255,0.14)",
              boxShadow: isCenter
                ? `0 28px 70px rgba(0,0,0,0.72), 0 0 38px ${hexToRgba(accentColor, 0.45)}`
                : "0 18px 40px rgba(0,0,0,0.5)",
              transform: `translateX(${translateX}px) rotateY(${rotateY}deg) scale(${scale})`,
              opacity,
              zIndex: Math.round(100 - absOffset * 10),
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
            }}
          >
            {card.imageSrc && (
              <Img
                src={card.imageSrc}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: isCenter ? 0.92 : 0.45,
                }}
              />
            )}
            <div
              style={{
                position: "relative",
                padding: 26,
                background:
                  "linear-gradient(180deg, transparent 0%, rgba(7,8,11,0.92) 65%)",
              }}
            >
              {card.badge && (
                <div
                  style={{
                    display: "inline-block",
                    padding: "5px 12px",
                    borderRadius: 999,
                    backgroundColor: hexToRgba(accentColor, 0.22),
                    border: `1px solid ${accentColor}`,
                    fontFamily: CREATOR_FONTS.JetBrainsMono,
                    fontSize: 16,
                    fontWeight: 700,
                    color: accentColor,
                    marginBottom: 10,
                  }}
                >
                  {card.badge}
                </div>
              )}
              <div
                style={{
                  fontFamily: CREATOR_FONTS.BricolageGrotesque,
                  fontWeight: 800,
                  fontSize: 32,
                  color: "#FFFFFF",
                }}
              >
                {card.title}
              </div>
              {card.subtitle && (
                <div
                  style={{
                    fontFamily: CREATOR_FONTS.PlusJakartaSans,
                    fontSize: 20,
                    color: "#CBD5E1",
                    marginTop: 6,
                  }}
                >
                  {card.subtitle}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 8. <MacOSFinderScroll>                                                     */
/* -------------------------------------------------------------------------- */

export interface MacOSFinderScrollProps {
  files: string[];
  folderName?: string;
  scrollDurationFrames?: number;
  accentColor?: string;
  y?: number;
}

export const MacOSFinderScroll: React.FC<MacOSFinderScrollProps> = ({
  files,
  folderName = "Client_Exports",
  scrollDurationFrames = 90,
  accentColor = "#2563EB",
  y = 320,
}) => {
  const frame = useCurrentFrame();
  const rowHeight = 62;
  const visibleRows = 6;
  const paddingTop = 12;
  const paddingBottom = 16;
  const rowsViewportHeight = visibleRows * rowHeight + paddingTop + paddingBottom;
  const safeY = clampSafeY(y, rowsViewportHeight + 62);
  const maxIdx = Math.max(0, files.length - 1);

  const progress = interpolate(frame, [0, scrollDurationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const activeIdx = Math.min(maxIdx, Math.round(progress * maxIdx));
  const maxScrollRows = Math.max(0, files.length - visibleRows);
  const scrollOffset = Math.min(Math.max(0, activeIdx - 3), maxScrollRows) * rowHeight;

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 900,
          borderRadius: 22,
          backgroundColor: "#14161B",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 28px 80px rgba(0,0,0,0.65)",
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {/* Window Header */}
        <div
          style={{
            height: 60,
            padding: "0 22px",
            backgroundColor: "#1C1F26",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: "#FF5F56" }} />
            <span style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: "#FFBD2E" }} />
            <span style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: "#27C93F" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 14 }}>
              <Folder size={20} color={accentColor} />
              <span
                style={{
                  fontFamily: CREATOR_FONTS.PlusJakartaSans,
                  fontWeight: 700,
                  fontSize: 20,
                  color: "#F8FAFC",
                }}
              >
                {folderName}
              </span>
            </div>
          </div>
          <div
            style={{
              fontFamily: CREATOR_FONTS.JetBrainsMono,
              fontSize: 18,
              color: accentColor,
              fontWeight: 700,
            }}
          >
            {activeIdx + 1} of {files.length} items
          </div>
        </div>

        {/* File Rows */}
        <div
          style={{
            height: rowsViewportHeight,
            boxSizing: "border-box",
            overflow: "hidden",
            position: "relative",
            padding: `${paddingTop}px 14px ${paddingBottom}px`,
          }}
        >
          <div style={{ height: visibleRows * rowHeight, overflow: "hidden" }}>
            <div style={{ transform: `translateY(${-scrollOffset}px)` }}>
              {files.map((fileName, idx) => {
                const isSelected = idx === activeIdx;
                const isApproved = fileName.toUpperCase().includes("APPROVED");
                return (
                  <div
                    key={`${fileName}-${idx}`}
                    style={{
                      height: rowHeight,
                      padding: "0 18px",
                      borderRadius: 12,
                      backgroundColor: isSelected ? accentColor : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      boxSizing: "border-box",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <FileVideo size={22} color={isSelected ? "#FFFFFF" : "#94A3B8"} />
                      <span
                        style={{
                          fontFamily: CREATOR_FONTS.JetBrainsMono,
                          fontSize: 22,
                          fontWeight: isSelected ? 700 : 500,
                          color: isSelected ? "#FFFFFF" : "#CBD5E1",
                        }}
                      >
                        {fileName}
                      </span>
                    </div>
                    {isApproved && (
                      <CheckCircle2 size={22} color={isSelected ? "#FFFFFF" : "#22C55E"} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 9. <BreakoutGrowthChart>                                                   */
/* -------------------------------------------------------------------------- */

export interface BreakoutGrowthChartProps {
  points?: number[];
  metricLabel?: string;
  metricValue?: string;
  startFrame?: number;
  accentColor?: string;
  y?: number;
}

export const BreakoutGrowthChart: React.FC<BreakoutGrowthChartProps> = ({
  points = [18, 22, 20, 34, 42, 66, 98, 134],
  metricLabel = "RETENTION SURGE",
  metricValue = "+312%",
  startFrame = 0,
  accentColor = "#D946EF",
  y = 320,
}) => {
  const frame = useCurrentFrame();
  const safeY = clampSafeY(y, 520);
  const localFrame = Math.max(0, frame - startFrame);

  const drawProgress = interpolate(localFrame, [0, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const width = 840;
  const height = 380;
  const padLeft = 64;
  const padRight = 36;
  const padTop = 30;
  const padBottom = 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const rawMax = Math.max(100, ...points);
  const maxVal = Math.ceil(rawMax / 20) * 20;

  const coords = points.map((val, idx) => {
    const px = padLeft + (idx / Math.max(1, points.length - 1)) * plotW;
    const py = padTop + plotH - (val / maxVal) * plotH;
    return { x: px, y: py, val };
  });

  const pathD = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  const shardProgress = interpolate(localFrame, [32, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const breakoutPt = coords[coords.length - 1];
  const midIdx = Math.floor(coords.length / 2);
  const milestoneIdxs = Array.from(new Set([0, midIdx, coords.length - 1]));
  const shards = [
    { dx: -46, dy: -52, rot: -28 },
    { dx: 38, dy: -64, rot: 34 },
    { dx: -18, dy: -78, rot: -12 },
    { dx: 62, dy: -26, rot: 48 },
    { dx: -68, dy: -18, rot: -42 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 900,
          margin: "0 auto",
          padding: 30,
          borderRadius: 28,
          backgroundColor: "rgba(12, 14, 20, 0.86)",
          border: `1.5px solid ${hexToRgba(accentColor, 0.42)}`,
          position: "relative",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <TrendingUp size={26} color={accentColor} />
            <span
              style={{
                fontFamily: CREATOR_FONTS.JetBrainsMono,
                fontSize: 20,
                fontWeight: 700,
                color: "#CBD5E1",
              }}
            >
              {metricLabel}
            </span>
          </div>
          <span
            style={{
              fontFamily: CREATOR_FONTS.SpaceGrotesk,
              fontSize: 42,
              fontWeight: 700,
              color: accentColor,
            }}
          >
            {metricValue}
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} width="100%" style={{ display: "block" }}>
          {[0, 0.5, 1].map((frac) => {
            const gy = padTop + plotH * (1 - frac);
            const labelVal = Math.round(maxVal * frac);
            return (
              <g key={frac}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={gy}
                  y2={gy}
                  stroke="rgba(255,255,255,0.10)"
                  strokeDasharray="6 6"
                />
                <text
                  x={padLeft - 12}
                  y={gy + 6}
                  textAnchor="end"
                  fill="#94A3B8"
                  fontSize={16}
                  fontFamily={CREATOR_FONTS.JetBrainsMono}
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {/* X-axis step labels */}
          {coords.map((pt, idx) => (
            <text
              key={`xl-${idx}`}
              x={pt.x}
              y={height - 12}
              textAnchor="middle"
              fill="#64748B"
              fontSize={15}
              fontFamily={CREATOR_FONTS.JetBrainsMono}
            >
              B{idx + 1}
            </text>
          ))}

          <path
            d={pathD}
            fill="none"
            stroke={accentColor}
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - drawProgress}
            style={{
              filter: `drop-shadow(0 0 16px ${hexToRgba(accentColor, 0.75)})`,
            }}
          />

          {/* Numeric milestone callouts */}
          {milestoneIdxs.map((mIdx) => {
            const pt = coords[mIdx];
            const threshold = mIdx / Math.max(1, coords.length - 1);
            const visible = drawProgress >= threshold * 0.92;
            if (!visible) return null;
            return (
              <g key={`ms-${mIdx}`}>
                <circle cx={pt.x} cy={pt.y} r={7} fill="#FFFFFF" stroke={accentColor} strokeWidth={3} />
                <text
                  x={pt.x}
                  y={pt.y - 16}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={17}
                  fontWeight={700}
                  fontFamily={CREATOR_FONTS.JetBrainsMono}
                >
                  {pt.val}
                </text>
              </g>
            );
          })}

          {/* Glass-shard breakout particles */}
          {shardProgress > 0 &&
            shards.map((s, idx) => (
              <polygon
                key={idx}
                points="0,-10 8,6 -8,4"
                fill={idx % 2 === 0 ? accentColor : "#FFFFFF"}
                opacity={1 - shardProgress}
                transform={`translate(${breakoutPt.x + s.dx * shardProgress}, ${
                  breakoutPt.y + s.dy * shardProgress
                }) rotate(${s.rot * shardProgress}) scale(${1.2 - shardProgress * 0.4})`}
              />
            ))}
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. <BehindSubjectClock>                                                   */
/* -------------------------------------------------------------------------- */

export interface BehindSubjectClockProps {
  label?: string;
  hoursText?: string;
  speedMultiplier?: number;
  accentColor?: string;
  y?: number;
}

export const BehindSubjectClock: React.FC<BehindSubjectClockProps> = ({
  label = "DAILY GRIND",
  hoursText = "10 HR",
  speedMultiplier = 1,
  accentColor = "#D4AF37",
  y = 260,
}) => {
  const frame = useCurrentFrame();
  const safeY = clampSafeY(y, 760);
  const minuteAngle = frame * 4.2 * speedMultiplier;
  const hourAngle = frame * 0.55 * speedMultiplier;

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <div style={{ position: "relative", width: 680, height: 680 }}>
        <svg width={680} height={680} viewBox="0 0 680 680">
          <circle
            cx={340}
            cy={340}
            r={310}
            fill={hexToRgba(accentColor, 0.05)}
            stroke={hexToRgba(accentColor, 0.48)}
            strokeWidth={4}
            strokeDasharray="12 10"
          />
          <circle
            cx={340}
            cy={340}
            r={255}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={2}
          />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 340 + Math.cos(angle) * 270;
            const y1 = 340 + Math.sin(angle) * 270;
            const x2 = 340 + Math.cos(angle) * 298;
            const y2 = 340 + Math.sin(angle) * 298;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={accentColor}
                strokeWidth={i % 3 === 0 ? 6 : 3}
                strokeLinecap="round"
              />
            );
          })}

          {/* Hour Hand */}
          <line
            x1={340}
            y1={340}
            x2={340}
            y2={185}
            stroke="#FFFFFF"
            strokeWidth={10}
            strokeLinecap="round"
            transform={`rotate(${hourAngle} 340 340)`}
          />
          {/* Minute Hand */}
          <line
            x1={340}
            y1={340}
            x2={340}
            y2={110}
            stroke={accentColor}
            strokeWidth={6}
            strokeLinecap="round"
            transform={`rotate(${minuteAngle} 340 340)`}
            style={{ filter: `drop-shadow(0 0 14px ${accentColor})` }}
          />
          <circle cx={340} cy={340} r={14} fill={accentColor} />
        </svg>

        <div
          style={{
            position: "absolute",
            bottom: 120,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={22} color={accentColor} />
            <span
              style={{
                fontFamily: CREATOR_FONTS.JetBrainsMono,
                fontSize: 20,
                fontWeight: 700,
                color: accentColor,
              }}
            >
              {label}
            </span>
          </div>
          <div
            style={{
              fontFamily: CREATOR_FONTS.Anton,
              fontSize: 64,
              color: "#FFFFFF",
              letterSpacing: "0.03em",
            }}
          >
            {hoursText}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 11A. <ArcRosterMorph>                                                      */
/* -------------------------------------------------------------------------- */

export interface ArcRosterMorphProps {
  labels?: [string, string, string, string, string];
  morphStartFrame?: number;
  accentColor?: string;
  y?: number;
}

export const ArcRosterMorph: React.FC<ArcRosterMorphProps> = ({
  labels = ["01", "02", "03", "04", "YOU"],
  morphStartFrame = 36,
  accentColor = "#2563EB",
  y = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeY = clampSafeY(y, 420);

  const morph = spring({
    frame: Math.max(0, frame - morphStartFrame),
    fps,
    config: { damping: 17, stiffness: 130 },
  });

  const fifthUnlock = interpolate(frame - (morphStartFrame + 16), [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const slotCount = labels.length;
  const barWidth = 860;
  const startX = (SAFE_ZONE_9X16.width - barWidth) / 2;

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: 0,
        right: 0,
        height: 360,
      }}
    >
      {/* Horizon Arc */}
      <svg
        width={1080}
        height={320}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          opacity: 1 - morph * 0.75,
        }}
      >
        <path
          d="M 90 250 Q 540 20 990 250"
          fill="none"
          stroke={hexToRgba(accentColor, 0.65)}
          strokeWidth={4}
          style={{ filter: `drop-shadow(0 0 18px ${accentColor})` }}
        />
      </svg>

      {labels.map((label, idx) => {
        const t = idx / (slotCount - 1);
        const arcX = interpolate(t, [0, 1], [140, 940]);
        const arcY = 230 - Math.sin(t * Math.PI) * 165;
        const barX = startX + t * (barWidth - 130) + 65;
        const barY = 170;

        const x = interpolate(morph, [0, 1], [arcX, barX]);
        const nodeY = interpolate(morph, [0, 1], [arcY, barY]);
        const isYou = idx === slotCount - 1;
        const active = !isYou || fifthUnlock > 0.35;

        return (
          <div
            key={`${label}-${idx}`}
            style={{
              position: "absolute",
              left: x - 56,
              top: nodeY - 56,
              width: 112,
              height: 112,
              borderRadius: interpolate(morph, [0, 1], [999, 22]),
              backgroundColor: isYou && active ? accentColor : "rgba(18, 20, 28, 0.92)",
              border: `2px solid ${active ? accentColor : "rgba(255,255,255,0.2)"}`,
              boxShadow: active ? `0 0 28px ${hexToRgba(accentColor, 0.45)}` : "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
            }}
          >
            {isYou ? (
              <UserCheck size={28} color="#FFFFFF" />
            ) : (
              <Users size={26} color={accentColor} />
            )}
            <span
              style={{
                fontFamily: CREATOR_FONTS.JetBrainsMono,
                fontWeight: 700,
                fontSize: 18,
                color: "#FFFFFF",
              }}
            >
              {label}
            </span>
          </div>
        );
      })}

      {/* 4/5 -> YOU 5/5 Status */}
      <div
        style={{
          position: "absolute",
          bottom: 12,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: CREATOR_FONTS.SpaceGrotesk,
          fontWeight: 700,
          fontSize: 28,
          color: fifthUnlock > 0.5 ? accentColor : "#CBD5E1",
        }}
      >
        {fifthUnlock > 0.5 ? "TEAM COMPLETE 5/5" : "ROSTER 4/5"}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 11B. <NeonPathFlag>                                                        */
/* -------------------------------------------------------------------------- */

export interface NeonPathFlagProps {
  milestones?: [string, string, string];
  startFrame?: number;
  accentColor?: string;
  y?: number;
}

export const NeonPathFlag: React.FC<NeonPathFlagProps> = ({
  milestones = ["HOOK", "RETENTION", "SCALE"],
  startFrame = 0,
  accentColor = "#D946EF",
  y = 480,
}) => {
  const frame = useCurrentFrame();
  const safeY = clampSafeY(y, 320);
  const progress = interpolate(Math.max(0, frame - startFrame), [0, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const flagPositions = [
    { x: 180, y: 200, threshold: 0.12 },
    { x: 540, y: 120, threshold: 0.5 },
    { x: 890, y: 84, threshold: 0.88 },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: 0,
        right: 0,
        height: 300,
      }}
    >
      <svg width={1080} height={280}>
        <path
          d="M 120 220 C 310 210, 380 120, 540 120 C 700 120, 760 80, 940 84"
          fill="none"
          stroke={accentColor}
          strokeWidth={6}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - progress}
          style={{ filter: `drop-shadow(0 0 18px ${accentColor})` }}
        />
      </svg>

      {flagPositions.map((pos, idx) => {
        const reached = progress >= pos.threshold;
        return (
          <div
            key={milestones[idx]}
            style={{
              position: "absolute",
              left: pos.x - 44,
              top: pos.y - 76,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              opacity: reached ? 1 : 0.25,
              transform: `scale(${reached ? 1 : 0.82})`,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                backgroundColor: reached ? accentColor : "#1E293B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: reached ? `0 0 22px ${accentColor}` : "none",
              }}
            >
              <Flag size={24} color="#FFFFFF" />
            </div>
            <span
              style={{
                fontFamily: CREATOR_FONTS.JetBrainsMono,
                fontWeight: 700,
                fontSize: 18,
                color: "#FFFFFF",
              }}
            >
              {milestones[idx]}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 12. <VoxHighlighterClip>                                                   */
/* -------------------------------------------------------------------------- */

export interface VoxHighlighterClipProps {
  headline: string;
  highlightedPhrase: string;
  sourceLabel?: string;
  highlightColor?: string;
  accentColor?: string;
  startFrame?: number;
  y?: number;
}

export const VoxHighlighterClip: React.FC<VoxHighlighterClipProps> = ({
  headline,
  highlightedPhrase,
  sourceLabel = "ARCHIVE DOCUMENT",
  highlightColor,
  accentColor = "#FACC15",
  startFrame = 0,
  y = 420,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const safeY = clampSafeY(y, 380);
  const localFrame = Math.max(0, frame - startFrame);

  const cardEnter = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 160 },
  });

  const sweep = interpolate(localFrame, [10, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const markerColor = highlightColor ?? accentColor;
  const idx = headline.indexOf(highlightedPhrase);
  const before = idx >= 0 ? headline.slice(0, idx) : headline;
  const match = idx >= 0 ? highlightedPhrase : "";
  const after = idx >= 0 ? headline.slice(idx + highlightedPhrase.length) : "";

  return (
    <div
      style={{
        position: "absolute",
        top: safeY,
        left: SAFE_ZONE_9X16.paddingX,
        right: SAFE_ZONE_9X16.paddingX,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 900,
          padding: "36px 40px",
          borderRadius: 20,
          backgroundColor: "#F5F0E1",
          color: "#111827",
          boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
          borderLeft: `8px solid ${markerColor}`,
          transform: `translateY(${interpolate(cardEnter, [0, 1], [32, 0])}px)`,
          opacity: cardEnter,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <span
            style={{
              fontFamily: CREATOR_FONTS.JetBrainsMono,
              fontWeight: 700,
              fontSize: 18,
              color: "#4B5563",
              letterSpacing: "0.08em",
            }}
          >
            {sourceLabel}
          </span>
          <ArrowRight size={22} color="#111827" />
        </div>

        <div
          style={{
            fontFamily: CREATOR_FONTS.InstrumentSerif,
            fontSize: 54,
            lineHeight: 1.2,
            color: "#111827",
          }}
        >
          {before}
          {match && (
            <span
              style={{
                position: "relative",
                display: "inline",
                padding: "0 6px",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: "10%",
                  bottom: "6%",
                  width: `${sweep * 100}%`,
                  backgroundColor: hexToRgba(markerColor, 0.45),
                  borderRadius: 6,
                  zIndex: 0,
                }}
              />
              <span style={{ position: "relative", zIndex: 1, fontStyle: "italic" }}>
                {match}
              </span>
            </span>
          )}
          {after}
        </div>
      </div>
    </div>
  );
};
