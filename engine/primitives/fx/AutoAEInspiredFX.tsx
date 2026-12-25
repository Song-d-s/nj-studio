import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

/**
 * 1. VolumetricBeamSweep
 * AutoAE Flashlight Beam / Swinging Lamp / Volumetric Light Cone
 */
export interface VolumetricBeamSweepProps {
  angle?: number; // degrees
  progress?: number; // 0 to 1
  beamColor?: string;
  intensity?: number;
}

export const VolumetricBeamSweep: React.FC<VolumetricBeamSweepProps> = ({
  angle = 35,
  progress,
  beamColor = "rgba(250, 204, 21, 0.22)",
  intensity = 1.0,
}) => {
  const frame = useCurrentFrame();
  const currentProg = progress !== undefined ? progress : (Math.sin(frame * 0.03) + 1) / 2;
  const sweepX = interpolate(currentProg, [0, 1], [-20, 120]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 12,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-20%",
          left: `${sweepX}%`,
          width: 480,
          height: "150%",
          transform: `rotate(${angle}deg)`,
          transformOrigin: "top center",
          background: `linear-gradient(to bottom, ${beamColor} 0%, rgba(250, 204, 21, 0.05) 60%, transparent 100%)`,
          filter: "blur(28px)",
          opacity: intensity,
          mixBlendMode: "screen",
        }}
      />
    </div>
  );
};

/**
 * 2. HalftoneDotRipple
 * Expanding concentric animated halftone dot ripples
 */
export interface HalftoneDotRippleProps {
  centerX?: number;
  centerY?: number;
  color?: string;
}

export const HalftoneDotRipple: React.FC<HalftoneDotRippleProps> = ({
  centerX = 540,
  centerY = 960,
  color = "rgba(0, 229, 255, 0.35)",
}) => {
  const frame = useCurrentFrame();
  const scale = (frame % 45) / 45;
  const opacity = interpolate(scale, [0, 0.7, 1], [0.8, 0.4, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - 250,
        top: centerY - 250,
        width: 500,
        height: 500,
        borderRadius: "50%",
        border: `3px dashed ${color}`,
        transform: `scale(${1 + scale * 1.5})`,
        opacity,
        pointerEvents: "none",
        boxShadow: `0 0 20px ${color}`,
      }}
    />
  );
};

/**
 * 3. CylindricalWordDrum
 * 3D cylindrical vertical word drum spinning on X/Y axis with gradient mask
 */
export interface CylindricalWordDrumProps {
  words: string[];
  activeIndex?: number;
  font?: string;
  textColor?: string;
  accentColor?: string;
}

export const CylindricalWordDrum: React.FC<CylindricalWordDrumProps> = ({
  words = ["RECORDS", "DOWNLOADS", "METACRITIC", "SALES", "REVENUE"],
  activeIndex,
  font = "'Space Grotesk', sans-serif",
  textColor = "#FFFFFF",
  accentColor = "#00E5FF",
}) => {
  const frame = useCurrentFrame();
  const currentIdx = activeIndex !== undefined ? activeIndex : Math.floor(frame / 20) % words.length;

  return (
    <div
      style={{
        position: "relative",
        height: 180,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        maskImage: "linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 30%, black 70%, transparent 100%)",
      }}
    >
      <div
        style={{
          transform: `translateY(${-currentIdx * 70}px)`,
          transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          alignItems: "center",
        }}
      >
        {words.map((w, idx) => {
          const isActive = idx === currentIdx;
          return (
            <div
              key={idx}
              style={{
                fontFamily: font,
                fontSize: isActive ? 56 : 42,
                fontWeight: 900,
                color: isActive ? accentColor : textColor,
                opacity: isActive ? 1.0 : 0.4,
                transform: `scale(${isActive ? 1.08 : 0.92})`,
                transition: "all 0.3s ease-out",
                textShadow: isActive ? `0 0 25px ${accentColor}` : "none",
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 4. Rotating3DCardRing
 * 3D orbital carousel ring of cards orbiting in 3D perspective
 */
export interface CardRingItem {
  id: string;
  title: string;
  value?: string;
  color?: string;
}

export interface Rotating3DCardRingProps {
  items: CardRingItem[];
  radius?: number;
}

export const Rotating3DCardRing: React.FC<Rotating3DCardRingProps> = ({
  items,
  radius = 380,
}) => {
  const frame = useCurrentFrame();
  const angleStep = 360 / items.length;
  const currentRotation = frame * 0.8;

  return (
    <div
      style={{
        position: "relative",
        width: 600,
        height: 600,
        perspective: 1200,
        transformStyle: "preserve-3d",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {items.map((it, idx) => {
        const itemAngle = idx * angleStep + currentRotation;
        const rad = (itemAngle * Math.PI) / 180;
        const x = Math.sin(rad) * radius;
        const z = Math.cos(rad) * radius;
        const opacity = interpolate(z, [-radius, radius], [0.35, 1.0]);
        const scale = interpolate(z, [-radius, radius], [0.75, 1.15]);

        return (
          <div
            key={it.id}
            style={{
              position: "absolute",
              width: 180,
              height: 240,
              backgroundColor: "rgba(15, 23, 42, 0.85)",
              border: `1.5px solid ${it.color || "#00E5FF"}`,
              borderRadius: 20,
              padding: 20,
              backdropFilter: "blur(10px)",
              boxShadow: `0 10px 30px rgba(0,0,0,0.8), 0 0 20px ${it.color || "#00E5FF"}`,
              transform: `translate3d(${x}px, 0, ${z}px) scale(${scale})`,
              opacity,
              zIndex: Math.round(z + radius),
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 16, fontWeight: 800, color: "#FFFFFF" }}>
              {it.title}
            </span>
            {it.value && (
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 900, color: it.color || "#00E5FF" }}>
                {it.value}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * 5. SignalLineNeuralFan
 * Radiating glowing neural/telecom data lines fanning outward
 */
export const SignalLineNeuralFan: React.FC<{ count?: number; color?: string }> = ({
  count = 8,
  color = "#00E5FF",
}) => {
  const frame = useCurrentFrame();
  const lines = Array.from({ length: count });

  return (
    <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {lines.map((_, i) => {
        const angle = (i / (count - 1)) * 140 - 70; // -70 to +70 deg
        const rad = ((angle + 90) * Math.PI) / 180;
        const length = 420 + Math.sin(frame * 0.05 + i) * 35;
        const x2 = 540 + Math.cos(rad) * length;
        const y2 = 960 - Math.sin(rad) * length;

        return (
          <g key={i}>
            <line
              x1={540}
              y1={960}
              x2={x2}
              y2={y2}
              stroke={color}
              strokeWidth={2}
              strokeDasharray="8 6"
              opacity={0.65}
            />
            <circle cx={x2} cy={y2} r={5} fill={color} filter={`drop-shadow(0 0 8px ${color})`} />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * 6. GlassDiscHalo
 * Glowing translucent glass disc halo with specular rim
 */
export const GlassDiscHalo: React.FC<{ size?: number; glowColor?: string }> = ({
  size = 460,
  glowColor = "#00E5FF",
}) => {
  const frame = useCurrentFrame();
  const pulse = Math.sin(frame * 0.04) * 15;

  return (
    <div
      style={{
        position: "absolute",
        width: size + pulse,
        height: size + pulse,
        borderRadius: "50%",
        backgroundColor: "rgba(255, 255, 255, 0.04)",
        backdropFilter: "blur(10px)",
        border: `1.5px solid rgba(255, 255, 255, 0.3)`,
        boxShadow: `0 0 40px ${glowColor}, inset 0 0 30px rgba(255,255,255,0.15)`,
        pointerEvents: "none",
      }}
    />
  );
};

/**
 * 7. TemporalEchoTrail
 * 5–7 graduated-opacity ghost trails behind rapidly moving objects
 */
export interface TemporalEchoTrailProps {
  children: React.ReactNode;
  echoCount?: number;
}

export const TemporalEchoTrail: React.FC<TemporalEchoTrailProps> = ({
  children,
  echoCount = 5,
}) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ position: "relative" }}>
      {Array.from({ length: echoCount }).map((_, i) => {
        const lagFrame = Math.max(0, frame - (i + 1) * 2);
        const shiftX = Math.sin(lagFrame * 0.08) * 18 * (i + 1);
        const opacity = 0.5 / (i + 1.2);

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              transform: `translateX(${-shiftX}px)`,
              opacity,
              filter: `blur(${i * 2}px)`,
              pointerEvents: "none",
            }}
          >
            {children}
          </div>
        );
      })}
      <div style={{ position: "relative", zIndex: 10 }}>{children}</div>
    </div>
  );
};

/**
 * 8. CelSpinDuplicate
 * Radial clone copies of an element spinning in a circle before snapping together
 */
export const CelSpinDuplicate: React.FC<{ children: React.ReactNode; count?: number }> = ({
  children,
  count = 6,
}) => {
  const frame = useCurrentFrame();
  const rot = frame * 2.5;
  const radius = Math.max(0, 120 - frame * 3);

  return (
    <div style={{ position: "relative", width: 200, height: 200 }}>
      {Array.from({ length: count }).map((_, idx) => {
        const angle = (idx * (360 / count) + rot) * (Math.PI / 180);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px)`,
              opacity: radius > 0 ? 0.75 : 1.0,
            }}
          >
            {children}
          </div>
        );
      })}
    </div>
  );
};

/**
 * 9. ThreeLayerParallaxStage — NJ Studio OS v6.6.1 Agency Depth Standard
 * Strict 3-Plane Parallax Speed Ratio: 0.6x background, 1.0x midground hero, 1.4x foreground halation/bokeh
 * Plus continuous 0.4%/s motivated camera drift.
 */
export interface ThreeLayerParallaxStageProps {
  background: React.ReactNode;
  midground: React.ReactNode;
  foreground: React.ReactNode;
  cameraTravelPx?: number;
  fps?: number;
}

export const ThreeLayerParallaxStage: React.FC<ThreeLayerParallaxStageProps> = ({
  background,
  midground,
  foreground,
  cameraTravelPx = 28,
  fps = 60,
}) => {
  const frame = useCurrentFrame();
  const baseMotion = Math.sin(frame * 0.022) * cameraTravelPx;
  const sec = frame / Math.max(1, fps);
  const driftScale = 1.0 + sec * 0.004; // 0.4%/s motivated drift

  // Strict 0.6x / 1.0x / 1.4x Z-plane ratio
  const bgY = baseMotion * 0.6;
  const midY = baseMotion * 1.0;
  const fgY = baseMotion * 1.4;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(0, ${bgY.toFixed(2)}px, 0) scale(${(driftScale * 1.05).toFixed(4)})`,
          willChange: "transform",
          zIndex: 1,
        }}
      >
        {background}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(0, ${midY.toFixed(2)}px, 0) scale(${driftScale.toFixed(4)})`,
          willChange: "transform",
          zIndex: 5,
        }}
      >
        {midground}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(0, ${fgY.toFixed(2)}px, 0) scale(${(driftScale * 1.02).toFixed(4)})`,
          willChange: "transform",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {foreground}
      </div>
    </div>
  );
};

/**
 * 10. ActionLightningBurst
 * 24fps hand-drawn animated SVG lightning burst with impact circle
 */
export const ActionLightningBurst: React.FC<{ color?: string }> = ({ color = "#FFE600" }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2) % 4;
  if (step > 2) return null;

  return (
    <svg width="300" height="300" viewBox="0 0 100 100" style={{ position: "absolute", pointerEvents: "none", zIndex: 20 }}>
      <path
        d="M 50 10 L 42 45 L 60 48 L 38 90 L 48 54 L 32 50 Z"
        fill={color}
        filter={`drop-shadow(0 0 12px ${color})`}
      />
    </svg>
  );
};

/**
 * 11. NeumorphicToggleCard
 * Tactile soft-shadow neumorphic toggle card
 */
export const NeumorphicToggleCard: React.FC<{ title: string; active?: boolean }> = ({
  title,
  active = true,
}) => {
  return (
    <div
      style={{
        backgroundColor: "#E8ECF2",
        borderRadius: 24,
        padding: "24px 32px",
        boxShadow: active
          ? "inset -6px -6px 12px #FFFFFF, inset 6px 6px 12px #C5CCD6"
          : "-8px -8px 18px #FFFFFF, 8px 8px 18px #C5CCD6",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        maxWidth: 480,
      }}
    >
      <span style={{ fontFamily: "'Inter', sans-serif", fontSize: 20, fontWeight: 800, color: "#1E293B" }}>
        {title}
      </span>
      <div
        style={{
          width: 52,
          height: 30,
          borderRadius: 15,
          backgroundColor: active ? "#2563EB" : "#CBD5E1",
          position: "relative",
          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)",
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            position: "absolute",
            top: 3,
            left: active ? 25 : 3,
            transition: "left 0.2s ease",
            boxShadow: "0 2px 4px rgba(0,0,0,0.25)",
          }}
        />
      </div>
    </div>
  );
};

/**
 * 12. Swiss12ColumnGrid
 * Strict 12-column Swiss printing press guide overlay
 */
export const Swiss12ColumnGrid: React.FC<{ visible?: boolean; color?: string }> = ({
  visible = true,
  color = "rgba(10, 10, 10, 0.08)",
}) => {
  if (!visible) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "grid",
        gridTemplateColumns: "repeat(12, 1fr)",
        gap: 16,
        padding: "0 40px",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          style={{
            height: "100%",
            borderLeft: `1px solid ${color}`,
            borderRight: `1px solid ${color}`,
            backgroundColor: "rgba(10, 10, 10, 0.015)",
          }}
        />
      ))}
    </div>
  );
};

/**
 * 13. AudioReactiveWaveform
 * Algorithmic generative audio/BPM-reactive equalizer waveform
 */
export const AudioReactiveWaveform: React.FC<{ barCount?: number; color?: string }> = ({
  barCount = 24,
  color = "#10B981",
}) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 80, padding: 10 }}>
      {Array.from({ length: barCount }).map((_, idx) => {
        const height = 15 + Math.abs(Math.sin(frame * 0.15 + idx * 0.4)) * 65;
        return (
          <div
            key={idx}
            style={{
              width: 8,
              height,
              backgroundColor: color,
              borderRadius: 4,
              boxShadow: `0 0 10px ${color}`,
              transition: "height 0.05s ease",
            }}
          />
        );
      })}
    </div>
  );
};
