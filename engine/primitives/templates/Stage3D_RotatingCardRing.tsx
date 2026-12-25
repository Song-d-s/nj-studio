import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { springConfig } from "../curves";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";

export interface MediaCard {
  id: string;
  title: string;
  subtitle: string;
  accentColor?: string;
}

export interface Stage3D_RotatingCardRingProps {
  headline?: string;
  cards?: MediaCard[];
  radius?: number; // Cylinder radius in px (default 340)
  autoRotateSpeed?: number;
  stylePack?: StylePackId;
}

/**
 * Stage3D_RotatingCardRing — 16:9 / 9:16 (5.0s = 150 frames)
 * 8 media cards arranged in a 3D preserve-3d circular cylinder
 * orbiting smoothly around Y-axis before zooming into Card #1.
 */
export const Stage3D_RotatingCardRing: React.FC<Stage3D_RotatingCardRingProps> = ({
  headline = "UNSEALED DOSSIER EVIDENCE",
  cards = [
    { id: "c1", title: "EXHIBIT #1", subtitle: "$26.3B DEAL", accentColor: "#D4AF37" },
    { id: "c2", title: "EXHIBIT #2", subtitle: "SAFARI CODE", accentColor: "#E63946" },
    { id: "c3", title: "EXHIBIT #3", subtitle: "DOJ RULING", accentColor: "#38BDF8" },
    { id: "c4", title: "EXHIBIT #4", subtitle: "INTERNAL MEMO", accentColor: "#D4AF37" },
    { id: "c5", title: "EXHIBIT #5", subtitle: "REVENUE SPLIT", accentColor: "#E63946" },
    { id: "c6", title: "EXHIBIT #6", subtitle: "MARKET SHARE", accentColor: "#38BDF8" },
    { id: "c7", title: "EXHIBIT #7", subtitle: "COURT DECREE", accentColor: "#D4AF37" },
    { id: "c8", title: "EXHIBIT #8", subtitle: "VERDICT 2024", accentColor: "#E63946" },
  ],
  radius = 360,
  autoRotateSpeed = 1.6, // deg per frame
  stylePack = "ObsidianGold",
}) => {
  const pack = getStylePack(stylePack);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Rotation around Y
  const currentAngle = frame * autoRotateSpeed;

  // Zoom into Card #1 during final 40 frames
  const zoomSpring = spring({
    frame: Math.max(0, frame - 110),
    fps,
    config: springConfig.silkySettle,
  });
  const cameraZ = interpolate(zoomSpring, [0, 1], [0, 240]);

  const numCards = cards.length;
  const angleStep = 360 / numCards;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "radial-gradient(ellipse at 50% 50%, #0d121f 0%, #050608 90%)",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1100,
      }}
    >
      {/* Top Headline */}
      <div
        style={{
          position: "absolute",
          top: 140,
          textAlign: "center",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 24,
          fontWeight: 700,
          letterSpacing: "0.25em",
          color: "#D4AF37",
          textTransform: "uppercase",
          zIndex: 30,
          textShadow: "0 0 20px rgba(212,175,55,0.4)",
        }}
      >
        {headline}
      </div>

      {/* 3D Ring Cylinder Stage */}
      <div
        style={{
          width: 220,
          height: 320,
          position: "relative",
          transformStyle: "preserve-3d",
          transform: `translateZ(${cameraZ}px) rotateY(${-currentAngle}deg)`,
          transition: "transform 0s",
        }}
      >
        {cards.map((card, i) => {
          const cardAngle = i * angleStep;
          return (
            <div
              key={card.id}
              style={{
                position: "absolute",
                width: 220,
                height: 320,
                borderRadius: 20,
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 100%)",
                border: "1.5px solid rgba(255,255,255,0.22)",
                backdropFilter: "blur(10px)",
                boxShadow: "0 20px 45px rgba(0,0,0,0.85)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "24px 20px",
                transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                backfaceVisibility: "visible",
                userSelect: "none",
              }}
            >
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 16,
                  color: card.accentColor || "#D4AF37",
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                {card.title}
              </div>
              <div
                style={{
                  fontFamily: "'Anton', sans-serif",
                  fontSize: 32,
                  color: "#FFFFFF",
                  textAlign: "center",
                  letterSpacing: "0.04em",
                  lineHeight: 1.1,
                }}
              >
                {card.subtitle}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

