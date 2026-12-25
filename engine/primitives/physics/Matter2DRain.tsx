import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
// @ts-ignore
import Matter from "matter-js";

export interface MatterItem {
  id: number;
  type: "box" | "circle";
  x: number;
  y: number;
  angle: number;
  width?: number;
  height?: number;
  radius?: number;
  label?: string;
  color: string;
}

export interface Matter2DRainProps {
  itemCount?: number;
  canvasWidth?: number;
  canvasHeight?: number;
  itemType?: "currency" | "coins" | "brands";
}

/**
 * Matter2DRain — Frame-Deterministic 2D Rigid-Body Physics
 * Simulates falling dollar bills or coins with deterministic step replay.
 * Every frame seek yields exact identical positions and angles across renders.
 */
export const Matter2DRain: React.FC<Matter2DRainProps> = ({
  itemCount = 18,
  canvasWidth = 1080,
  canvasHeight = 1920,
  itemType = "currency",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Deterministically simulate physics up to current frame
  const items: MatterItem[] = useMemo(() => {
    const { Engine, World, Bodies } = Matter;

    const engine = Engine.create({
      gravity: { x: 0, y: 1.2, scale: 0.001 },
    });
    const world = engine.world;

    // Static Boundaries (Floor & Walls)
    const ground = Bodies.rectangle(
      canvasWidth / 2,
      canvasHeight + 30,
      canvasWidth * 2,
      60,
      { isStatic: true, friction: 0.8, restitution: 0.3 }
    );
    const leftWall = Bodies.rectangle(-30, canvasHeight / 2, 60, canvasHeight * 2, {
      isStatic: true,
    });
    const rightWall = Bodies.rectangle(
      canvasWidth + 30,
      canvasHeight / 2,
      60,
      canvasHeight * 2,
      { isStatic: true }
    );
    World.add(world, [ground, leftWall, rightWall]);

    // Spawn Bodies
    const colors = ["#059669", "#10B981", "#D4AF37", "#FEF08A", "#047857"];
    const bodies: { body: any; color: string; label: string; w: number; h: number }[] = [];

    for (let i = 0; i < itemCount; i++) {
      // Seeded spawn position based on index
      const spawnX = ((i * 137.5) % (canvasWidth - 160)) + 80;
      const spawnY = -60 - (i * 90);
      const w = itemType === "coins" ? 70 : 160;
      const h = itemType === "coins" ? 70 : 80;

      const body =
        itemType === "coins"
          ? Bodies.circle(spawnX, spawnY, 35, {
              restitution: 0.6,
              friction: 0.2,
              density: 0.002,
            })
          : Bodies.rectangle(spawnX, spawnY, w, h, {
              restitution: 0.25,
              friction: 0.4,
              density: 0.001,
            });

      World.add(world, body);
      bodies.push({
        body,
        color: colors[i % colors.length],
        label: itemType === "coins" ? "$" : "$100M",
        w,
        h,
      });
    }

    // Step simulation deterministically up to `frame`
    const deltaMs = 1000 / fps;
    for (let f = 0; f < frame; f++) {
      Engine.update(engine, deltaMs);
    }

    // Extract rendered items
    return bodies.map((b, idx) => ({
      id: idx,
      type: itemType === "coins" ? "circle" : "box",
      x: b.body.position.x,
      y: b.body.position.y,
      angle: b.body.angle,
      width: b.w,
      height: b.h,
      radius: 35,
      label: b.label,
      color: b.color,
    }));
  }, [frame, fps, itemCount, canvasWidth, canvasHeight, itemType]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {items.map((it) => (
        <div
          key={it.id}
          style={{
            position: "absolute",
            left: it.x,
            top: it.y,
            width: it.width,
            height: it.height,
            marginLeft: -(it.width || 0) / 2,
            marginTop: -(it.height || 0) / 2,
            borderRadius: it.type === "circle" ? "50%" : 8,
            backgroundColor: it.color,
            transform: `rotate(${it.angle}rad)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.45)",
            border: "1.5px solid rgba(255, 255, 255, 0.35)",
            color: "#FFFFFF",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 800,
            fontSize: it.type === "circle" ? 28 : 18,
            letterSpacing: "0.08em",
            userSelect: "none",
          }}
        >
          {it.label}
        </div>
      ))}
    </div>
  );
};
