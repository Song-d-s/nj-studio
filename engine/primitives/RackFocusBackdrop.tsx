import React from "react";
import { useCurrentFrame, Video, staticFile } from "remotion";

export interface RackFocusBackdropProps {
  src?: string; // e.g. staticFile("video/grid_01.mp4")
  blurRadius?: number; // default 14px
  opacity?: number; // default 0.30
  tint?: string; // background tint
  motesCount?: number; // floating dust motes
  children?: React.ReactNode;
}

export const RackFocusBackdrop: React.FC<RackFocusBackdropProps> = ({
  src = staticFile("video/grid_01.mp4"),
  blurRadius = 14,
  opacity = 0.3,
  tint = "rgba(7, 9, 14, 0.85)",
  motesCount = 18,
  children,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#07090E",
        overflow: "hidden",
        zIndex: 0,
      }}
    >
      {/* Defocused Background Plate */}
      <Video
        src={src}
        loop
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: `blur(${blurRadius}px) contrast(1.15) brightness(0.75)`,
          opacity,
          transform: "scale(1.08)", // avoid blur edge clipping
        }}
      />

      {/* Dark Ambient Tint */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: tint,
          mixBlendMode: "multiply",
        }}
      />

      {/* Drifting Organic Dust Motes */}
      {Array.from({ length: motesCount }).map((_, i) => {
        const seed = i * 137.5;
        const speed = 0.4 + (i % 5) * 0.15;
        const posX = ((seed * 11 + frame * speed) % 1080);
        const posY = ((seed * 23 + Math.sin(frame * 0.02 + i) * 60 + frame * (speed * 0.5)) % 1920);
        const moteSize = 2 + (i % 4) * 1.5;
        const moteOpacity = 0.15 + (Math.sin(frame * 0.05 + i) * 0.1 + 0.1);

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: posX,
              top: posY,
              width: moteSize,
              height: moteSize,
              borderRadius: "50%",
              backgroundColor: i % 2 === 0 ? "#FFD43B" : "#FFFFFF",
              opacity: moteOpacity,
              filter: "blur(1px)",
              pointerEvents: "none",
            }}
          />
        );
      })}

      {/* Children overlay if provided */}
      {children}
    </div>
  );
};

export default RackFocusBackdrop;

