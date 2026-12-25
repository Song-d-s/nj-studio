import React from "react";

export interface RasterExtrude3DProps {
  depth?: number; // number of 3D slices, default 16
  bevelColor?: string; // extrusion side color, default "#7A5E10" or darker tone
  faceColor?: string; // front face color
  rimLightColor?: string; // rim lighting tint
  angle?: number; // perspective angle in degrees
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export const RasterExtrude3D: React.FC<RasterExtrude3DProps> = ({
  depth = 16,
  bevelColor = "rgba(122, 94, 16, 0.95)",
  faceColor,
  rimLightColor = "rgba(255, 212, 59, 0.4)",
  angle = 45,
  children,
  style,
}) => {
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  // Stacked 3D extrusion slices
  const slices = Array.from({ length: depth }, (_, i) => i + 1);

  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        transformStyle: "preserve-3d",
        ...style,
      }}
    >
      {/* Extrusion Bevel Layers (rendered back to front) */}
      {slices.map((i) => {
        const offsetX = i * cos;
        const offsetY = i * sin;
        return (
          <div
            key={i}
            aria-hidden="true"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              transform: `translate3d(${offsetX}px, ${offsetY}px, ${-i * 2}px)`,
              color: bevelColor,
              pointerEvents: "none",
              zIndex: -i,
              filter: i === depth ? "drop-shadow(0 15px 30px rgba(0,0,0,0.85))" : undefined,
              userSelect: "none",
            }}
          >
            {children}
          </div>
        );
      })}

      {/* Front Face Layer with Specular Rim Lighting */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          color: faceColor,
          filter: rimLightColor
            ? `drop-shadow(0 0 12px ${rimLightColor}) drop-shadow(0 0 2px rgba(255,255,255,0.8))`
            : undefined,
          transform: "translate3d(0, 0, 0)",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export default RasterExtrude3D;

