import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";
import {
  GlobeArc3D,
  GlobeArcCoord,
  TerrainNodeMap3D,
  TerrainNodeItem,
  FloatingDevice3D,
  ExtrudedChart3D,
  DocumentStack3D,
} from "../../3d/DocuPropsKit";

export interface CameraKeyframe {
  frame?: number;
  timeSec?: number;
  position: [number, number, number];
  lookAt?: [number, number, number];
  fov?: number;
}

export interface DataBar3DItem {
  label: string;
  value: number; // Normalized 0..100 or absolute
  color?: string;
}

export interface DioramaPinItem {
  x: number; // -2.5 .. +2.5
  z: number; // -2.5 .. +2.5
  elevation?: number;
  color?: string;
  pulseSpeed?: number;
}

export interface WhipPushZConfig {
  triggerFrame: number;
  durationFrames?: number;
  deltaZ?: number; // Negative moves closer
  fovDelta?: number;
}

export type ThreeDStageMode =
  | "cad_wireframe"
  | "data_bars"
  | "isometric_diorama"
  | "glb_model"
  | "globe_arc"
  | "terrain_node_map"
  | "floating_device"
  | "extruded_chart"
  | "document_stack";

export interface ThreeDStageProps {
  mode?: ThreeDStageMode;
  stylePack?: StylePackId;
  width?: number;
  height?: number;
  /** Optional explicit clock override in seconds (for HyperFrames integration). Defaults to frame / fps. */
  timeSec?: number;
  glbSrc?: string;
  glbScale?: number;
  screenImageSrc?: string;
  globeArcs?: GlobeArcCoord[];
  terrainNodes?: TerrainNodeItem[];
  chartValues?: number[];
  docPageCount?: number;
  bars?: DataBar3DItem[];
  pins?: DioramaPinItem[];
  cameraKeyframes?: CameraKeyframe[];
  whipPushZ?: WhipPushZConfig;
  backgroundColor?: string;
  transparent?: boolean;
  children?: React.ReactNode;
}

function cubicBezierWhip(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function lerpTuple3(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function sampleCameraState(
  t: number,
  fps: number,
  keyframes?: CameraKeyframe[],
  whipPushZ?: WhipPushZConfig
): { position: [number, number, number]; lookAt: [number, number, number]; fov: number } {
  const defaultPos: [number, number, number] = [
    Math.sin(t * 0.55) * 1.4,
    2.4 + Math.sin(t * 0.4) * 0.25,
    5.6,
  ];
  const defaultLook: [number, number, number] = [0, 0.4, 0];
  let pos: [number, number, number] = defaultPos;
  let look: [number, number, number] = defaultLook;
  let fov = 42;

  if (keyframes && keyframes.length > 0) {
    const resolved = keyframes
      .map((k) => ({
        tSec: k.timeSec !== undefined ? k.timeSec : (k.frame ?? 0) / fps,
        position: k.position,
        lookAt: k.lookAt ?? defaultLook,
        fov: k.fov ?? 42,
      }))
      .sort((a, b) => a.tSec - b.tSec);

    if (t <= resolved[0].tSec) {
      pos = [...resolved[0].position];
      look = [...resolved[0].lookAt];
      fov = resolved[0].fov;
    } else if (t >= resolved[resolved.length - 1].tSec) {
      const last = resolved[resolved.length - 1];
      pos = [...last.position];
      look = [...last.lookAt];
      fov = last.fov;
    } else {
      for (let i = 0; i < resolved.length - 1; i++) {
        const cur = resolved[i];
        const nxt = resolved[i + 1];
        if (t >= cur.tSec && t <= nxt.tSec) {
          const span = Math.max(0.0001, nxt.tSec - cur.tSec);
          const u = cubicBezierWhip((t - cur.tSec) / span);
          pos = lerpTuple3(cur.position, nxt.position, u);
          look = lerpTuple3(cur.lookAt, nxt.lookAt, u);
          fov = cur.fov + (nxt.fov - cur.fov) * u;
          break;
        }
      }
    }
  }

  if (whipPushZ) {
    const trigT = whipPushZ.triggerFrame / fps;
    const durT = (whipPushZ.durationFrames ?? 18) / fps;
    if (t >= trigT) {
      const p = Math.min(1, (t - trigT) / Math.max(0.01, durT));
      const e = cubicBezierWhip(p);
      pos = [pos[0], pos[1], pos[2] + (whipPushZ.deltaZ ?? -2.0) * e];
      fov = fov + (whipPushZ.fovDelta ?? -6) * e;
    }
  }

  return { position: pos, lookAt: look, fov };
}

const LoadedGLBModel: React.FC<{ src: string; scale: number; t: number; accent: string }> = ({
  src,
  scale,
  t,
  accent,
}) => {
  const [sceneGroup, setSceneGroup] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const handle = delayRender(`Loading 3D GLB model ${src}`);
    const loader = new GLTFLoader();
    loader.load(
      src,
      (gltf) => {
        if (cancelled) return;
        const root = gltf.scene.clone(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const norm = (2.4 / maxDim) * scale;
        root.scale.setScalar(norm);
        const center = new THREE.Vector3();
        box.getCenter(center);
        root.position.set(-center.x * norm, -box.min.y * norm, -center.z * norm);
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        setSceneGroup(root);
        continueRender(handle);
      },
      undefined,
      (err) => {
        console.warn("[ThreeDStage] GLTFLoader failed:", err);
        if (!cancelled) {
          setFailed(true);
          continueRender(handle);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [src, scale]);

  if (failed || !sceneGroup) {
    return (
      <group position={[0, 1.0, 0]} rotation={[t * 0.4, t * 0.9, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial color={accent} wireframe emissive={accent} emissiveIntensity={0.4} />
        </mesh>
      </group>
    );
  }

  return (
    <group rotation={[0, t * 0.6, 0]}>
      <primitive object={sceneGroup} />
    </group>
  );
};

const StageSceneContent: React.FC<
  Required<
    Pick<
      ThreeDStageProps,
      "mode" | "stylePack" | "glbScale"
    >
  > &
    Omit<ThreeDStageProps, "mode" | "stylePack" | "glbScale"> & { t: number; fps: number }
> = ({
  mode,
  stylePack,
  glbSrc,
  glbScale,
  screenImageSrc,
  globeArcs,
  terrainNodes,
  chartValues,
  docPageCount,
  bars,
  pins,
  cameraKeyframes,
  whipPushZ,
  t,
  fps,
  children,
}) => {
  const pack = getStylePack(stylePack);
  const activeCamera = useThree((s) => s.camera);
  const camState = sampleCameraState(t, fps, cameraKeyframes, whipPushZ);

  const primary = pack.palette.accentPrimary;
  const secondary = pack.palette.accentSecondary;

  const defaultBars: DataBar3DItem[] = useMemo(
    () =>
      bars && bars.length > 0
        ? bars
        : [
            { label: "Q1", value: 38, color: secondary },
            { label: "Q2", value: 64, color: primary },
            { label: "Q3", value: 82, color: secondary },
            { label: "Q4", value: 100, color: primary },
          ],
    [bars, primary, secondary]
  );

  const defaultPins: DioramaPinItem[] = useMemo(
    () =>
      pins && pins.length > 0
        ? pins
        : [
            { x: -1.3, z: -0.9, elevation: 0.7, color: primary },
            { x: 0.2, z: 0.3, elevation: 1.0, color: secondary },
            { x: 1.4, z: -0.4, elevation: 0.85, color: primary },
          ],
    [pins, primary, secondary]
  );

  const dioramaArcGeo = useMemo(() => {
    if (defaultPins.length < 2) return null;
    const p0 = new THREE.Vector3(defaultPins[0].x, (defaultPins[0].elevation ?? 0.6) * 0.5 + 0.15, defaultPins[0].z);
    const p1 = new THREE.Vector3(defaultPins[1].x, (defaultPins[1].elevation ?? 0.8) * 0.5 + 0.15, defaultPins[1].z);
    const mid = p0.clone().lerp(p1, 0.5).add(new THREE.Vector3(0, 1.35, 0));
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    return new THREE.TubeGeometry(curve, 36, 0.035, 8, false);
  }, [defaultPins]);

  useLayoutEffect(() => {
    const persp = activeCamera as THREE.PerspectiveCamera;
    persp.position.set(...camState.position);
    if ("fov" in persp && persp.fov !== camState.fov) {
      persp.fov = camState.fov;
      persp.updateProjectionMatrix();
    }
    persp.lookAt(...camState.lookAt);
    persp.updateMatrixWorld();
  }, [activeCamera, camState.position, camState.lookAt, camState.fov]);

  return (
    <>
      <ambientLight intensity={0.72} color="#FFFFFF" />
      <hemisphereLight args={[primary, pack.palette.bg, 0.65]} />
      <directionalLight position={[5, 8, 5]} intensity={1.8} color="#FFFFFF" castShadow />
      <directionalLight position={[-5, 4, -3]} intensity={1.1} color={primary} />
      <pointLight position={[0, 3.5, 3.5]} intensity={1.2} color={secondary} />

      {/* Ground CAD / Telemetry Grid */}
      <gridHelper args={[18, 24, primary, "rgba(148,163,184,0.22)"]} position={[0, 0, 0]} />

      {mode === "cad_wireframe" && (
        <group position={[0, 1.15, 0]}>
          <mesh rotation={[t * 0.55, t * 0.85, 0]}>
            <torusKnotGeometry args={[0.72, 0.22, 96, 16]} />
            <meshStandardMaterial
              color={primary}
              wireframe
              emissive={primary}
              emissiveIntensity={0.65}
            />
          </mesh>
          <mesh rotation={[-t * 0.35, t * 0.4, 0.3]}>
            <boxGeometry args={[2.1, 2.1, 2.1]} />
            <meshBasicMaterial color={secondary} wireframe transparent opacity={0.35} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, t * 0.7]}>
            <torusGeometry args={[1.55, 0.025, 12, 64]} />
            <meshBasicMaterial color={primary} transparent opacity={0.8} />
          </mesh>
        </group>
      )}

      {mode === "data_bars" && (
        <group position={[0, 0, 0]}>
          {defaultBars.map((bar, idx) => {
            const count = defaultBars.length;
            const spacing = 0.95;
            const xPos = (idx - (count - 1) / 2) * spacing;
            const staggerT = Math.max(0, Math.min(1, (t - idx * 0.14) / 0.75));
            const eased = cubicBezierWhip(staggerT);
            const h = Math.max(0.12, (bar.value / 100) * 2.6 * eased);
            const col = bar.color ?? (idx === count - 1 ? secondary : primary);
            return (
              <group key={bar.label} position={[xPos, 0, 0]}>
                <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.56, h, 0.56]} />
                  <meshStandardMaterial
                    color={col}
                    metalness={0.55}
                    roughness={0.25}
                    emissive={col}
                    emissiveIntensity={0.28}
                  />
                </mesh>
                <mesh position={[0, h + 0.04, 0]}>
                  <boxGeometry args={[0.6, 0.05, 0.6]} />
                  <meshBasicMaterial color="#FFFFFF" transparent opacity={0.75} />
                </mesh>
              </group>
            );
          })}
        </group>
      )}

      {mode === "isometric_diorama" && (
        <group position={[0, 0, 0]}>
          {/* Tiered Topographic Terrain Slabs */}
          <mesh position={[0, 0.12, 0]} receiveShadow>
            <boxGeometry args={[4.4, 0.24, 3.6]} />
            <meshStandardMaterial color={pack.palette.surface} roughness={0.6} metalness={0.2} />
          </mesh>
          <mesh position={[-0.6, 0.34, -0.3]} receiveShadow>
            <boxGeometry args={[2.2, 0.2, 1.8]} />
            <meshStandardMaterial color={primary} transparent opacity={0.28} />
          </mesh>
          {defaultPins.map((pin, idx) => {
            const pulse = 1 + Math.sin(t * (pin.pulseSpeed ?? 5.0) + idx) * 0.22;
            const elev = pin.elevation ?? 0.7;
            const c = pin.color ?? primary;
            return (
              <group key={idx} position={[pin.x, 0.24, pin.z]}>
                <mesh position={[0, elev / 2, 0]}>
                  <cylinderGeometry args={[0.045, 0.045, elev, 12]} />
                  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.6} />
                </mesh>
                <mesh position={[0, elev, 0]} scale={[pulse, pulse, pulse]}>
                  <sphereGeometry args={[0.14, 16, 16]} />
                  <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.95} />
                </mesh>
              </group>
            );
          })}
          {dioramaArcGeo && (
            <mesh geometry={dioramaArcGeo}>
              <meshStandardMaterial color={secondary} emissive={secondary} emissiveIntensity={0.85} />
            </mesh>
          )}
        </group>
      )}

      {mode === "glb_model" && glbSrc && (
        <LoadedGLBModel src={glbSrc} scale={glbScale} t={t} accent={primary} />
      )}

      {mode === "globe_arc" && (
        <GlobeArc3D t={t} primaryColor={primary} secondaryColor={secondary} arcs={globeArcs} />
      )}

      {mode === "terrain_node_map" && (
        <TerrainNodeMap3D t={t} primaryColor={primary} secondaryColor={secondary} nodes={terrainNodes} />
      )}

      {mode === "floating_device" && (
        <FloatingDevice3D t={t} primaryColor={primary} secondaryColor={secondary} screenImageSrc={screenImageSrc} />
      )}

      {mode === "extruded_chart" && (
        <ExtrudedChart3D t={t} primaryColor={primary} secondaryColor={secondary} values={chartValues} />
      )}

      {mode === "document_stack" && (
        <DocumentStack3D t={t} primaryColor={primary} secondaryColor={secondary} pageCount={docPageCount} />
      )}

      {children}
    </>
  );
};

/**
 * ThreeDStage — NJ Studio OS v6.6 Deterministic 60fps Three.js Stage
 * Strictly synced to HyperFrames/Remotion clock `t` (never Date.now() or rAF).
 */
export const ThreeDStage: React.FC<ThreeDStageProps> = ({
  mode = "cad_wireframe",
  stylePack = "BlueprintTechnicalCAD",
  width = 1080,
  height = 1920,
  timeSec,
  glbSrc,
  glbScale = 1.0,
  screenImageSrc,
  globeArcs,
  terrainNodes,
  chartValues,
  docPageCount,
  bars,
  pins,
  cameraKeyframes,
  whipPushZ,
  backgroundColor,
  transparent = false,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = timeSec !== undefined ? timeSec : frame / Math.max(1, fps);
  const pack = getStylePack(stylePack);
  const bg = transparent ? "transparent" : backgroundColor ?? pack.palette.bg;

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: bg,
        overflow: "hidden",
      }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{
          antialias: true,
          alpha: transparent,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
      >
        <StageSceneContent
          mode={mode}
          stylePack={stylePack}
          glbSrc={glbSrc}
          glbScale={glbScale}
          screenImageSrc={screenImageSrc}
          globeArcs={globeArcs}
          terrainNodes={terrainNodes}
          chartValues={chartValues}
          docPageCount={docPageCount}
          bars={bars}
          pins={pins}
          cameraKeyframes={cameraKeyframes}
          whipPushZ={whipPushZ}
          t={t}
          fps={fps}
        >
          {children}
        </StageSceneContent>
      </ThreeCanvas>
    </div>
  );
};

