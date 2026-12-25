import React from "react";
import { useCurrentFrame, interpolate } from "remotion";

export interface StudioLightStageProps {
  children: React.ReactNode;
  bg?: string;
  marginHandleText?: string;
  waffleGrid?: boolean;
}

export const StudioLightStage: React.FC<StudioLightStageProps> = ({
  children,
  bg = "#F6F6F6",
  marginHandleText = "NJ STUDIO // EDITORIAL ARCHIVE",
  waffleGrid = true,
}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame * 0.02) * 4;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: bg,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      {/* Waffle Grid 100px dots */}
      {waffleGrid && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(24,24,27,0.06) 1.5px, transparent 1.5px)",
            backgroundSize: "40px 40px",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle Radial Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, transparent 60%, rgba(0,0,0,0.06) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Left Margin Handle (Subtle -90deg rotation) */}
      {marginHandleText && (
        <div
          style={{
            position: "absolute",
            left: 24,
            top: "50%",
            transform: "translateY(-50%) rotate(-90deg)",
            transformOrigin: "center center",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.24em",
            color: "rgba(24,24,27,0.25)",
            zIndex: 10,
            whiteSpace: "nowrap",
          }}
        >
          {marginHandleText}
        </div>
      )}

      {/* Main Content Stage */}
      <div style={{ position: "relative", width: "100%", height: "100%", transform: `translateY(${drift}px)` }}>
        {children}
      </div>
    </div>
  );
};

export interface FeatheredPhotoCutoutProps {
  src: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  featherHeightPercent?: number; // e.g. 25 = bottom 25% fades to 0
  grayscale?: boolean;
  scale?: number;
  style?: React.CSSProperties;
}

export const FeatheredPhotoCutout: React.FC<FeatheredPhotoCutoutProps> = ({
  src,
  alt = "Photo Cutout",
  width = 600,
  height = 800,
  featherHeightPercent = 25,
  grayscale = true,
  scale = 1.0,
  style,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        display: "inline-block",
        overflow: "visible",
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      <img
        src={src}
        alt={alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          filter: grayscale ? "grayscale(100%) contrast(1.18) brightness(0.96)" : "contrast(1.10)",
          maskImage: `linear-gradient(to top, transparent 0%, black ${featherHeightPercent}%, black 100%)`,
          WebkitMaskImage: `linear-gradient(to top, transparent 0%, black ${featherHeightPercent}%, black 100%)`,
        }}
      />
    </div>
  );
};

export interface EchoBackdropLayerProps {
  text: string;
  font?: string;
  color?: string;
  opacity?: number;
  driftPx?: number;
}

export const EchoBackdropLayer: React.FC<EchoBackdropLayerProps> = ({
  text,
  font = "'Inter', sans-serif",
  color = "rgba(24, 24, 27, 0.06)",
  opacity = 0.08,
  driftPx = 25,
}) => {
  const frame = useCurrentFrame();
  const shiftX = Math.sin(frame * 0.02) * driftPx;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 1,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          fontFamily: font,
          fontSize: 240,
          fontWeight: 900,
          letterSpacing: "-0.04em",
          color,
          opacity,
          transform: `translateX(${shiftX}px)`,
          whiteSpace: "nowrap",
          userSelect: "none",
          lineHeight: 0.85,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export interface AppIconTileProps {
  icon?: React.ReactNode;
  label?: string;
  size?: number;
  bg?: string;
  border?: string;
  shadow?: boolean;
}

export const AppIconTile: React.FC<AppIconTileProps> = ({
  icon,
  label,
  size = 96,
  bg = "#FFFFFF",
  border = "1px solid rgba(24,24,27,0.12)",
  shadow = true,
}) => {
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div
        style={{
          width: size,
          height: size,
          backgroundColor: bg,
          border,
          borderRadius: size * 0.28,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: shadow ? "0 10px 25px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.04)" : "none",
        }}
      >
        {icon}
      </div>
      {label && (
        <span
          style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 14,
            fontWeight: 700,
            color: "#18181B",
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export interface ScorecardItem {
  label: string;
  passed: boolean;
  score?: string;
}

export interface ScorecardTrackerProps {
  title?: string;
  items: ScorecardItem[];
  accentColor?: string;
}

export const ScorecardTracker: React.FC<ScorecardTrackerProps> = ({
  title = "VERIFICATION CHECK",
  items,
  accentColor = "#16A34A",
}) => {
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid rgba(24,24,27,0.10)",
        borderRadius: 20,
        padding: "24px 28px",
        boxShadow: "0 14px 35px rgba(0,0,0,0.06)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        width: "100%",
        maxWidth: 520,
      }}
    >
      {title && (
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: "0.15em",
            color: "#71717A",
            textTransform: "uppercase",
            borderBottom: "1px solid rgba(24,24,27,0.08)",
            paddingBottom: 10,
          }}
        >
          {title}
        </div>
      )}
      {items.map((item, idx) => (
        <div
          key={idx}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "'Inter', sans-serif",
            fontSize: 18,
            fontWeight: 700,
            color: "#18181B",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                backgroundColor: item.passed ? "rgba(22,163,74,0.15)" : "rgba(229,57,53,0.15)",
                color: item.passed ? accentColor : "#E53935",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 900,
              }}
            >
              {item.passed ? "✓" : "✕"}
            </div>
            <span>{item.label}</span>
          </div>
          {item.score && (
            <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 16, color: "#71717A" }}>
              {item.score}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

export interface BrushStrikethroughProps {
  progress?: number; // 0 to 1
  color?: string;
  height?: number;
}

export const BrushStrikethrough: React.FC<BrushStrikethroughProps> = ({
  progress = 1,
  color = "#E53935",
  height = 8,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <div
      style={{
        position: "absolute",
        left: "-4%",
        right: "-4%",
        top: "50%",
        height,
        backgroundColor: color,
        borderRadius: 4,
        transformOrigin: "left center",
        transform: `translateY(-50%) scaleX(${clamped}) rotate(-1.5deg)`,
        opacity: 0.95,
      }}
    />
  );
};

export interface CornerSplatsProps {
  color?: string;
  size?: number;
}

export const CornerSplats: React.FC<CornerSplatsProps> = ({
  color = "rgba(24,24,27,0.12)",
  size = 24,
}) => {
  return (
    <>
      <div style={{ position: "absolute", top: 20, left: 20, width: size, height: size, borderTop: `2px solid ${color}`, borderLeft: `2px solid ${color}` }} />
      <div style={{ position: "absolute", top: 20, right: 20, width: size, height: size, borderTop: `2px solid ${color}`, borderRight: `2px solid ${color}` }} />
      <div style={{ position: "absolute", bottom: 20, left: 20, width: size, height: size, borderBottom: `2px solid ${color}`, borderLeft: `2px solid ${color}` }} />
      <div style={{ position: "absolute", bottom: 20, right: 20, width: size, height: size, borderBottom: `2px solid ${color}`, borderRight: `2px solid ${color}` }} />
    </>
  );
};

export interface WaffleGrid100Props {
  dotColor?: string;
  dotSize?: number;
  spacing?: number;
}

export const WaffleGrid100: React.FC<WaffleGrid100Props> = ({
  dotColor = "rgba(24,24,27,0.06)",
  dotSize = 2,
  spacing = 50,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `radial-gradient(${dotColor} ${dotSize}px, transparent ${dotSize}px)`,
        backgroundSize: `${spacing}px ${spacing}px`,
        pointerEvents: "none",
      }}
    />
  );
};

export interface FloatingProofCardProps {
  title?: string;
  subtitle?: string;
  value?: string;
  tag?: string;
  avatarSrc?: string;
  authorName?: string;
  handle?: string;
  date?: string;
  children?: React.ReactNode;
}

export const FloatingProofCard: React.FC<FloatingProofCardProps> = ({
  title,
  subtitle,
  value,
  tag,
  avatarSrc,
  authorName,
  handle,
  date,
  children,
}) => {
  return (
    <div
      style={{
        backgroundColor: "#FFFFFF",
        border: "1px solid rgba(24,24,27,0.10)",
        borderRadius: 24,
        padding: "32px 36px",
        boxShadow: "0 18px 45px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.03)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        width: "100%",
        maxWidth: 580,
      }}
    >
      {(authorName || tag) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            {avatarSrc && (
              <img
                src={avatarSrc}
                alt="Author"
                style={{ width: 44, height: 44, borderRadius: "50%", objectFit: "cover" }}
              />
            )}
            {authorName && (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 800, color: "#18181B" }}>
                  {authorName}
                </span>
                {handle && (
                  <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#71717A" }}>
                    {handle}
                  </span>
                )}
              </div>
            )}
          </div>
          {tag && (
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                fontWeight: 800,
                color: "#16A34A",
                backgroundColor: "rgba(22,163,74,0.12)",
                padding: "4px 12px",
                borderRadius: 8,
              }}
            >
              {tag}
            </span>
          )}
        </div>
      )}

      {title && (
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 24, fontWeight: 800, color: "#18181B", lineHeight: 1.25 }}>
          {title}
        </div>
      )}

      {value && (
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 64, fontWeight: 900, color: "#E53935", lineHeight: 1 }}>
          {value}
        </div>
      )}

      {subtitle && (
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, color: "#71717A", lineHeight: 1.4 }}>
          {subtitle}
        </div>
      )}

      {children}
    </div>
  );
};
