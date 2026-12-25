import React, { useEffect, useRef, useState } from "react";
import {
  AbsoluteFill,
  Img,
  continueRender,
  delayRender,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import * as turf from "@turf/turf";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";
import { getV9AssetSrc } from "../../assets/v9ViralPack";

// ============================================================================
// NJ STUDIO OS v9.5 — DOCUMENTARY MAP FLYOVER (TYPE 1: DARK-GRADED SATELLITE + 3D ARC)
// Render note: MapLibre WebGL shots MUST be rendered with `--concurrency=1`.
// Location: .\engine\primitives\doc_v9\DocumentaryMapFlyover.tsx
// ============================================================================

export interface DocumentaryMapFlyoverProps {
  width?: number;
  height?: number;
  waypoints?: [number, number][]; // [[lng, lat], ...]
  waypointLabels?: string[];
  fromCoords?: [number, number];
  toCoords?: [number, number];
  startZoom?: number;
  endZoom?: number;
  pitch?: number;
  bearingStart?: number;
  bearingEnd?: number;
  routeColor?: string;
}

interface ProjectedPin {
  x: number;
  y: number;
  label: string;
  reached: boolean;
  reachProgress: number;
}

interface ProjectedArcState {
  shadowPath: string;
  arcPath: string;
  head: { x: number; y: number } | null;
}

const SATELLITE_DARK_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    "esri-satellite": {
      type: "raster",
      tiles: [
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      ],
      tileSize: 256,
      maxzoom: 18,
    },
    openmaptiles: {
      type: "vector",
      url: "https://tiles.openfreemap.org/backup_planet",
    },
  },
  layers: [
    {
      id: "satellite-base",
      type: "raster",
      source: "esri-satellite",
      minzoom: 0,
      maxzoom: 18,
    },
    {
      id: "country-borders",
      type: "line",
      source: "openmaptiles",
      "source-layer": "boundary",
      filter: ["all", ["<=", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
      paint: {
        "line-color": "rgba(130, 200, 245, 0.52)",
        "line-width": 1.6,
      },
    },
    {
      id: "state-borders",
      type: "line",
      source: "openmaptiles",
      "source-layer": "boundary",
      filter: ["all", ["==", ["get", "admin_level"], 4], ["!=", ["get", "maritime"], 1]],
      paint: {
        "line-color": "rgba(110, 175, 220, 0.32)",
        "line-width": 0.9,
      },
    },
  ],
};

const DEFAULT_LABELS = ["NEW DELHI", "WASHINGTON D.C."];

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export const DocumentaryMapFlyover: React.FC<DocumentaryMapFlyoverProps> = ({
  height = 1080,
  waypoints,
  waypointLabels,
  fromCoords = [77.209, 28.6139], // New Delhi, India
  toCoords = [-77.0369, 38.9072], // Washington, D.C., USA
  startZoom = 2.1,
  endZoom = 2.65,
  pitch = 48,
  bearingStart = -10,
  bearingEnd = 12,
  routeColor = "#FF4B26",
}) => {
  const pts = waypoints && waypoints.length >= 2 ? waypoints : [fromCoords, toCoords];
  const labels = pts.map((pt, i) => {
    if (waypointLabels && waypointLabels[i]) {
      return stripBannedDashes(waypointLabels[i]).toUpperCase();
    }
    if (pts.length === 2 && DEFAULT_LABELS[i]) {
      return DEFAULT_LABELS[i];
    }
    return `${pt[1].toFixed(2)}, ${pt[0].toFixed(2)}`;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [handle] = useState(() =>
    delayRender("MapLibre satellite documentary flyover", { timeoutInMilliseconds: 60000 })
  );
  const [ready, setReady] = useState(false);
  const [pins, setPins] = useState<ProjectedPin[]>([]);
  const [arcState, setArcState] = useState<ProjectedArcState>({
    shadowPath: "",
    arcPath: "",
    head: null,
  });

  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const rawT = Math.max(0, Math.min(1, frame / Math.max(1, durationInFrames)));
  const progress = easeInOutCubic(rawT);

  useEffect(() => {
    if (!containerRef.current) return;
    let settled = false;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: SATELLITE_DARK_STYLE,
      center: pts[0],
      zoom: startZoom,
      pitch,
      bearing: bearingStart,
      interactive: false,
      fadeDuration: 0,
      attributionControl: false,
    });
    map.resize();

    map.on("styleimagemissing", (e) => {
      if (!map.hasImage(e.id)) {
        map.addImage(e.id, {
          width: 1,
          height: 1,
          data: new Uint8Array([0, 0, 0, 0]),
        });
      }
    });

    const finalizeLoad = () => {
      if (settled) return;
      settled = true;
      map.resize();
      mapRef.current = map;
      setReady(true);
      continueRender(handle);
    };

    map.once("load", finalizeLoad);

    const safetyTimer = setTimeout(() => {
      if (!settled && map.isStyleLoaded()) {
        finalizeLoad();
      }
    }, 18000);

    return () => {
      clearTimeout(safetyTimer);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;

    // Build great-circle segments + per-point normalized segment position for 3D arc lift
    const allCoords: number[][] = [];
    const segTList: number[] = [];
    const segThresholds: number[] = [0];

    for (let i = 0; i < pts.length - 1; i++) {
      const seg = turf.greatCircle(turf.point(pts[i]), turf.point(pts[i + 1]), { npoints: 72 });
      const segCoords = seg.geometry.coordinates as number[][];
      const len = segCoords.length;
      for (let j = 0; j < len; j++) {
        if (i > 0 && j === 0) continue;
        allCoords.push(segCoords[j]);
        segTList.push(len > 1 ? j / (len - 1) : 0);
      }
      segThresholds.push((i + 1) / (pts.length - 1));
    }

    const totalPts = allCoords.length;
    const activeCount = Math.max(2, Math.round(totalPts * Math.max(0.02, progress)));
    const visibleCoords = allCoords.slice(0, activeCount);

    // Camera glides smoothly along the route
    const camIdx = Math.min(totalPts - 1, Math.max(0, activeCount - 1));
    const [camLng, camLat] = allCoords[camIdx];
    const zoom = startZoom + (endZoom - startZoom) * progress;
    const bearing = bearingStart + (bearingEnd - bearingStart) * progress;
    map.jumpTo({ center: [camLng, camLat], zoom, pitch, bearing });
    map.triggerRepaint();

    // Project ground shadow + elevated 3D parabolic flight arc
    const maxArcLift = 165;
    const shadowPts: { x: number; y: number }[] = [];
    const arcPts: { x: number; y: number }[] = [];

    for (let k = 0; k < visibleCoords.length; k++) {
      const [lng, lat] = visibleCoords[k];
      const gp = map.project([lng, lat]);
      const lift = Math.sin((segTList[k] ?? 0) * Math.PI) * maxArcLift;
      shadowPts.push({ x: gp.x, y: gp.y });
      arcPts.push({ x: gp.x, y: gp.y - lift });
    }

    const head = arcPts.length > 0 ? arcPts[arcPts.length - 1] : null;
    setArcState({
      shadowPath: pointsToSvgPath(shadowPts),
      arcPath: pointsToSvgPath(arcPts),
      head,
    });

    const nextPins: ProjectedPin[] = pts.map((pt, i) => {
      const projected = map.project(pt);
      const threshold = Math.max(0, segThresholds[i] - 0.04);
      const reached = progress >= threshold;
      const localP = reached ? Math.min(1, (progress - threshold) / 0.14) : 0;
      return {
        x: projected.x,
        y: projected.y,
        label: labels[i],
        reached,
        reachProgress: aeSnap(localP),
      };
    });
    setPins(nextPins);
  }, [ready, progress, startZoom, endZoom, pitch, bearingStart, bearingEnd]);

  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.24);

  return (
    <AbsoluteFill style={{ backgroundColor: "#060910", overflow: "hidden" }}>
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: "100%",
          minHeight: height,
          position: "absolute",
          inset: 0,
          backgroundColor: "#060910",
          filter: "brightness(0.56) contrast(1.30) saturate(0.88)",
        }}
      />

      {/* 3D Elevated Flight Arc + Ground Drop Shadow + Pulsing Radar Rings + Dark-Glass Badges */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {/* Radar rings & ground pins */}
        {pins.map((pin, idx) => {
          if (!pin.reached) return null;
          return (
            <div
              key={`radar-${idx}`}
              style={{
                position: "absolute",
                left: pin.x,
                top: pin.y,
                transform: "translate(-50%, -50%) scaleY(0.56)",
                opacity: Math.min(1, pin.reachProgress * 1.4),
              }}
            >
              {[1, 2, 3, 4].map((ring) => {
                const size = ring * 34 + pulse * 14;
                return (
                  <div
                    key={ring}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      width: size,
                      height: size,
                      transform: "translate(-50%, -50%)",
                      borderRadius: "50%",
                      border: `1.5px solid rgba(255, 75, 38, ${0.72 - ring * 0.14})`,
                      boxShadow: "0 0 12px rgba(255, 75, 38, 0.32)",
                    }}
                  />
                );
              })}
            </div>
          );
        })}

        {/* Elevated 3D Flight Arc & Terrain Shadow SVG */}
        <svg
          width="100%"
          height="100%"
          style={{ position: "absolute", inset: 0, overflow: "visible" }}
        >
          <defs>
            <filter id="nj-v9-arc-shadow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
            <filter id="nj-v9-arc-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="nj-v9-arc-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FF3B1D" />
              <stop offset="50%" stopColor="#FF8C2A" />
              <stop offset="100%" stopColor="#FF4B26" />
            </linearGradient>
          </defs>

          {arcState.shadowPath && (
            <path
              d={arcState.shadowPath}
              fill="none"
              stroke="rgba(0, 0, 0, 0.72)"
              strokeWidth="16"
              strokeLinecap="round"
              filter="url(#nj-v9-arc-shadow)"
            />
          )}

          {arcState.arcPath && (
            <>
              <path
                d={arcState.arcPath}
                fill="none"
                stroke="rgba(255, 110, 42, 0.35)"
                strokeWidth="14"
                strokeLinecap="round"
                filter="url(#nj-v9-arc-glow)"
              />
              <path
                d={arcState.arcPath}
                fill="none"
                stroke="url(#nj-v9-arc-grad)"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </>
          )}

          {arcState.head && (
            <g>
              <circle
                cx={arcState.head.x}
                cy={arcState.head.y}
                r="14"
                fill="rgba(255, 140, 42, 0.42)"
              />
              <circle
                cx={arcState.head.x}
                cy={arcState.head.y}
                r="5.5"
                fill="#FFFFFF"
                stroke="#FF4B26"
                strokeWidth="2.5"
              />
            </g>
          )}
        </svg>

        {/* Sleek Dark-Glass Editorial City Badges on Thin Leader Stems */}
        {pins.map((pin, idx) => {
          if (!pin.reached) return null;
          const badgeScale = 0.7 + 0.3 * pin.reachProgress;
          return (
            <div
              key={`badge-${idx}`}
              style={{
                position: "absolute",
                left: pin.x,
                top: pin.y,
                transform: `translate(-50%, -50%) scale(${badgeScale})`,
                opacity: Math.min(1, pin.reachProgress * 1.4),
              }}
            >
              <div
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  backgroundColor: "#FFFFFF",
                  border: `3px solid ${routeColor}`,
                  boxShadow: `0 0 18px ${routeColor}, 0 0 34px #FF8C2A`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 11,
                  width: 1.5,
                  height: 40,
                  transform: "translateX(-50%)",
                  background: "linear-gradient(to top, rgba(255,90,42,0.9), rgba(255,255,255,0.88))",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: 51,
                  transform: "translateX(-50%)",
                  whiteSpace: "nowrap",
                  padding: "8px 18px",
                  borderRadius: 999,
                  backgroundColor: "rgba(12, 16, 24, 0.88)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.24)",
                  boxShadow: "0 12px 30px rgba(0, 0, 0, 0.72)",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 800,
                  fontSize: 16,
                  letterSpacing: "0.08em",
                  color: "#F7F8FA",
                }}
              >
                {pin.label}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>

      {/* Top & Bottom Gentle Tilt-Shift Blur */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "14%",
          backdropFilter: "blur(3.5px)",
          WebkitBackdropFilter: "blur(3.5px)",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "16%",
          backdropFilter: "blur(3.5px)",
          WebkitBackdropFilter: "blur(3.5px)",
          maskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Subtle Aged Newsprint Physical Texture (6% overlay) */}
      <Img
        src={getV9AssetSrc("aged_newsprint_blank")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.06,
          mixBlendMode: "overlay",
          pointerEvents: "none",
        }}
      />

      {/* Dark Optical Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(6,9,16,0) 48%, rgba(3,5,9,0.78) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
