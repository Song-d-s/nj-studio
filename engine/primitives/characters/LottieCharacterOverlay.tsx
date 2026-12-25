import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate, Img } from "remotion";
import { Lottie, LottieAnimationData } from "@remotion/lottie";
import { springConfig } from "../curves";

export interface LottieCharacterOverlayProps {
  /** Real Open Peeps / LottieFiles JSON animation data */
  animationData?: LottieAnimationData | null;
  /** Real transparent photographic/Flow cutout image path */
  imageSrc?: string;
  width?: number;
  height?: number;
  position?: "left" | "right" | "center";
  accentColor?: string;
  delayFrames?: number;
}

/**
 * LottieCharacterOverlay — Editorial Real-Asset Character Overlay
 * Strictly consumes real Lottie JSONs (Open Peeps) or real transparent PNG cutouts.
 * Hand-coded geometric / MS Paint cartoon people are permanently banned.
 */
export const LottieCharacterOverlay: React.FC<LottieCharacterOverlayProps> = ({
  animationData,
  imageSrc,
  width = 380,
  height = 560,
  position = "right",
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // If neither real Lottie JSON nor real cutout image is supplied, render nothing
  if (!animationData && !imageSrc) {
    return null;
  }

  // Entrance spring
  const enterSpring = spring({
    frame: Math.max(0, frame - delayFrames),
    fps,
    config: springConfig.fluidEntrance,
  });
  const translateY = interpolate(enterSpring, [0, 1], [80, 0]);
  const opacity = interpolate(enterSpring, [0, 0.3], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Alive floating breathing bob
  const bob = Math.sin(frame * 0.06) * 3;

  const getPositionStyle = () => {
    switch (position) {
      case "left":
        return { left: 40, bottom: 40 };
      case "center":
        return { left: "50%", marginLeft: -width / 2, bottom: 40 };
      case "right":
      default:
        return { right: 40, bottom: 40 };
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        ...getPositionStyle(),
        width,
        height,
        transform: `translateY(${translateY + bob}px)`,
        opacity,
        zIndex: 25,
        pointerEvents: "none",
        filter: "drop-shadow(0 18px 35px rgba(0,0,0,0.45))",
      }}
    >
      {animationData && (
        <Lottie
          animationData={animationData}
          style={{ width: "100%", height: "100%" }}
        />
      )}
      {imageSrc && !animationData && (
        <Img
          src={imageSrc}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      )}
    </div>
  );
};
