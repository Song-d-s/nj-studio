import React from "react";
import { useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface ServerRoomCorridorProps {
  width?: number;
  height?: number;
  speed?: number;
  numRacks?: number;
}

/**
 * ServerRoomCorridor — @remotion/three Procedural Dark Server Corridor
 * Dark server racks along Z-axis with blinking crimson & emerald LEDs + fogExp2
 * for ZeroDay outage & cybersecurity dossiers.
 */
function ServerCorridorScene({
  speed = 0.08,
  numRacks = 10,
}: {
  speed?: number;
  numRacks?: number;
}) {
  const frame = useCurrentFrame();

  // Camera traveling forward down corridor
  const camZ = 12 - (frame * speed) % 8;

  return (
    <>
      <perspectiveCamera
        position={[0, 1.2, camZ]}
        fov={55}
        onUpdate={(self) => self.lookAt(0, 1.2, camZ - 10)}
      />

      {/* Atmospheric Fog */}
      <fogExp2 attach="fog" args={["#030508", 0.08]} />

      {/* Low Ambient Light */}
      <ambientLight intensity={0.15} color="#0F172A" />

      {/* Ceiling Blue Guide Light */}
      <pointLight position={[0, 3.5, camZ - 4]} intensity={1.5} color="#38BDF8" distance={12} />

      {/* Server Racks Left & Right */}
      {Array.from({ length: numRacks }).map((_, i) => {
        const rackZ = i * 4 - 10;
        const ledBlinkLeft = Math.sin(frame * 0.25 + i * 1.5) > 0;
        const ledBlinkRight = Math.cos(frame * 0.3 + i * 2.0) > 0;

        return (
          <group key={i}>
            {/* Left Server Rack */}
            <mesh position={[-2.2, 1.5, rackZ]}>
              <boxGeometry args={[1.2, 3.0, 3.2]} />
              <meshStandardMaterial
                color="#0A0E17"
                roughness={0.6}
                metalness={0.7}
              />
            </mesh>
            {/* Left Rack LED Points */}
            <mesh position={[-1.55, 1.8, rackZ]}>
              <boxGeometry args={[0.04, 0.04, 0.4]} />
              <meshBasicMaterial
                color={ledBlinkLeft ? "#10B981" : "#047857"}
              />
            </mesh>

            {/* Right Server Rack */}
            <mesh position={[2.2, 1.5, rackZ]}>
              <boxGeometry args={[1.2, 3.0, 3.2]} />
              <meshStandardMaterial
                color="#0A0E17"
                roughness={0.6}
                metalness={0.7}
              />
            </mesh>
            {/* Right Rack LED Points (Crimson Outage Indicator) */}
            <mesh position={[1.55, 1.8, rackZ]}>
              <boxGeometry args={[0.04, 0.04, 0.4]} />
              <meshBasicMaterial
                color={ledBlinkRight ? "#EF4444" : "#991B1B"}
              />
            </mesh>
          </group>
        );
      })}

      {/* Floor Grid Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[12, 100]} />
        <meshStandardMaterial
          color="#05070B"
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>

      {/* Ceiling Plane */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, 0]}>
        <planeGeometry args={[12, 100]} />
        <meshStandardMaterial color="#080C14" roughness={0.9} />
      </mesh>
    </>
  );
}

export const ServerRoomCorridor: React.FC<ServerRoomCorridorProps> = ({
  width = 1080,
  height = 1920,
  speed = 0.08,
  numRacks = 12,
}) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#030508",
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        gl={{ antialias: true }}
      >
        <ServerCorridorScene speed={speed} numRacks={numRacks} />
      </ThreeCanvas>
    </div>
  );
};

