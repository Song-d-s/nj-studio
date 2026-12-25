import React, { useMemo } from "react";
import "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { aeExpoOut, handheldCameraDrift } from "../../motion/aeCurves";
import { getV9AssetSrc } from "../../assets/v9ViralPack";
import { stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.6 — 3D ARCHIVAL DOSSIER EVIDENCE STAGE (@remotion/three)
// Location: .\engine\primitives\doc_v9\Dossier3DStage.tsx
// ============================================================================

export interface EvidencePlaneItem {
  id: string;
  label: string;
  sublabel?: string;
  paperTone?: "newsprint" | "kraft";
  redactedLine?: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}

export interface Dossier3DStageProps {
  width?: number;
  height?: number;
  planes?: EvidencePlaneItem[];
  cameraStart?: [number, number, number];
  cameraEnd?: [number, number, number];
  orbitAmplitude?: number;
  dustCount?: number;
  spotlightColor?: string;
  backgroundColor?: string;
}

const DEFAULT_PLANES: EvidencePlaneItem[] = [
  {
    id: "ev_1",
    label: "70CTD022FR0000170",
    sublabel: "AWARD 11 APR 2025   $29.89M",
    paperTone: "newsprint",
    redactedLine: "SOLE SOURCE JUSTIFICATION",
    position: [-1.52, 0.22, 0.18],
    rotation: [0.06, 0.24, -0.05],
  },
  {
    id: "ev_2",
    label: "IMMIGRATIONOS",
    sublabel: "MOD P00006   ICE ICM SYSTEM",
    paperTone: "kraft",
    redactedLine: "REAL TIME CASE SEARCH",
    position: [0.06, -0.04, 0.78],
    rotation: [-0.04, -0.08, 0.02],
  },
  {
    id: "ev_3",
    label: "25 SEP 2025",
    sublabel: "PROTOTYPE + $29.9M FOLLOW ON",
    paperTone: "newsprint",
    redactedLine: "EXTENDED THROUGH SEP 2027",
    position: [1.56, 0.16, -0.26],
    rotation: [0.05, -0.25, 0.05],
  },
];

const DustParticles: React.FC<{ count: number; frame: number }> = ({ count, frame }) => {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (((i * 73) % 100) / 100 - 0.5) * 9;
      arr[i * 3 + 1] = (((i * 41) % 100) / 100 - 0.5) * 5.5;
      arr[i * 3 + 2] = (((i * 29) % 100) / 100 - 0.5) * 5;
    }
    return arr;
  }, [count]);

  const driftY = Math.sin(frame * 0.02) * 0.14;
  const driftX = (frame * 0.002) % 0.6;

  return (
    <points position={[driftX - 0.3, driftY, 0]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial color="#F2E4C8" size={0.032} transparent opacity={0.38} />
    </points>
  );
};

const EvidenceCardMesh: React.FC<{
  item: EvidencePlaneItem;
  frame: number;
  idx: number;
}> = ({ item, frame, idx }) => {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 400;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const isKraft = item.paperTone === "kraft";
      ctx.fillStyle = isKraft ? "#D8C39E" : "#EFE8D8";
      ctx.fillRect(0, 0, 640, 400);

      // Subtle paper fiber grain & aged edge shading
      for (let i = 0; i < 1800; i++) {
        const gx = (i * 197) % 640;
        const gy = (i * 313) % 400;
        ctx.fillStyle = i % 2 === 0 ? "rgba(60,44,24,0.045)" : "rgba(255,252,244,0.06)";
        ctx.fillRect(gx, gy, 2, 2);
      }

      // Subtle archival border rule (no bright neon plastic borders)
      ctx.strokeStyle = "rgba(32, 28, 22, 0.28)";
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, 608, 368);

      // Dark ink stamp header
      ctx.fillStyle = "rgba(24, 22, 20, 0.88)";
      ctx.fillRect(36, 38, 178, 30);
      ctx.fillStyle = isKraft ? "#E8D7B8" : "#F4EFE3";
      ctx.font = "bold 15px monospace";
      ctx.fillText("ARCHIVAL FILING", 48, 58);

      // Primary dark ink headline
      ctx.fillStyle = "#161513";
      ctx.font = "900 38px sans-serif";
      ctx.fillText(stripBannedDashes(item.label).slice(0, 22), 36, 146);

      // Sublabel
      if (item.sublabel) {
        ctx.fillStyle = "#3E3932";
        ctx.font = "bold 20px monospace";
        ctx.fillText(stripBannedDashes(item.sublabel).slice(0, 36), 36, 196);
      }

      // Black redaction bar + archival lines
      ctx.fillStyle = "#141414";
      ctx.fillRect(36, 232, 340, 26);
      ctx.fillStyle = "rgba(24, 22, 20, 0.22)";
      ctx.fillRect(36, 276, 520, 4);
      ctx.fillRect(36, 298, 440, 4);
      ctx.fillRect(36, 320, 490, 4);

      if (item.redactedLine) {
        ctx.fillStyle = "#8C2218";
        ctx.font = "bold 16px monospace";
        ctx.fillText(stripBannedDashes(item.redactedLine), 392, 250);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, [item.paperTone, item.label, item.sublabel, item.redactedLine]);

  const bob = Math.sin(frame * 0.045 + idx * 1.4) * 0.035;
  const rot = item.rotation ?? [0, 0, 0];

  return (
    <group position={[item.position[0], item.position[1] + bob, item.position[2]]} rotation={[rot[0], rot[1], rot[2]]}>
      {/* Realistic drop shadow plane behind archival card */}
      <mesh position={[0.08, -0.09, -0.06]}>
        <planeGeometry args={[(item.width ?? 2.05) * 1.03, (item.height ?? 1.28) * 1.03]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} />
      </mesh>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[item.width ?? 2.05, item.height ?? 1.28, 0.035]} />
        <meshStandardMaterial map={texture} roughness={0.78} metalness={0.04} />
      </mesh>
    </group>
  );
};

export const Dossier3DStage: React.FC<Dossier3DStageProps> = ({
  width = 1920,
  height = 1080,
  planes = DEFAULT_PLANES,
  cameraStart = [-0.65, 0.24, 4.7],
  cameraEnd = [0.42, -0.04, 3.25],
  orbitAmplitude = 0.14,
  dustCount = 70,
  spotlightColor = "#FFE6C2",
  backgroundColor = "#0A0B0F",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = aeExpoOut(Math.max(0, Math.min(1, frame / Math.max(1, durationInFrames))));
  const drift = handheldCameraDrift(frame, 3, 0.012);

  const camX =
    cameraStart[0] +
    (cameraEnd[0] - cameraStart[0]) * p +
    Math.sin(frame * 0.03) * orbitAmplitude +
    drift.x;
  const camY = cameraStart[1] + (cameraEnd[1] - cameraStart[1]) * p + drift.y;
  const camZ = cameraStart[2] + (cameraEnd[2] - cameraStart[2]) * p;

  return (
    <AbsoluteFill style={{ width, height, backgroundColor, overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("obsidian_desk_topdown_plate")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.62,
        }}
      />
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [camX, camY, camZ], fov: 40 }}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.34} color="#D8C9B0" />
        <spotLight
          position={[0.4, 4.6, 4.4]}
          angle={0.46}
          penumbra={0.85}
          intensity={90}
          color={spotlightColor}
        />
        <pointLight position={[-3.2, -1.2, 2.2]} intensity={8} color="#D97757" />

        <group>
          {planes.map((pl, idx) => (
            <EvidenceCardMesh key={pl.id} item={pl} frame={frame} idx={idx} />
          ))}
        </group>

        <DustParticles count={dustCount} frame={frame} />
      </ThreeCanvas>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 48%, rgba(5,6,9,0.78) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
