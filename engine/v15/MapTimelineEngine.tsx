import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

/* ============================================================================
 * 1. GeoMapFlightRoute: Johnny Harris / Vox Animated Map Route + Camera Track
 * ========================================================================== */
export interface MapPin {
  label: string;
  /** Normalized 0..1000 X/Y on the 1200x600 world map SVG */
  x: number;
  y: number;
}

export const GeoMapFlightRoute: React.FC<{
  fromPin: MapPin;
  toPin: MapPin;
  routeLabel?: string;
  accentColor?: string;
  durationFrames?: number;
}> = ({
  fromPin,
  toPin,
  routeLabel = 'DIRECT ROUTE',
  accentColor = '#00E676',
  durationFrames = 90,
}) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, Math.max(0, frame / Math.max(1, durationFrames)));
  const eased = p >= 1 ? 1 : 1 - Math.pow(2, -8 * p);

  // Quadratic Bezier arc control point above midpoint
  const mx = (fromPin.x + toPin.x) * 0.5;
  const my = Math.min(fromPin.y, toPin.y) - 110;

  // Current flight head position along Bezier
  const u = 1 - eased;
  const hx = u * u * fromPin.x + 2 * u * eased * mx + eased * eased * toPin.x;
  const hy = u * u * fromPin.y + 2 * u * eased * my + eased * eased * toPin.y;

  // Dynamic camera pan & zoom following the flight head
  const camZoom = interpolate(eased, [0, 0.5, 1], [1.45, 1.32, 1.62]);
  const panX = (600 - hx) * 0.55;
  const panY = (300 - hy) * 0.55;

  const pathD = `M ${fromPin.x} ${fromPin.y} Q ${mx} ${my} ${toPin.x} ${toPin.y}`;
  const approxLen = Math.hypot(toPin.x - fromPin.x, toPin.y - fromPin.y) * 1.35;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090D14', overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          position: 'relative',
          width: 1200,
          height: 600,
          transform: `scale(${camZoom}) translate3d(${panX}px, ${panY}px, 0)`,
        }}
      >
        <Img src={staticFile('assets/v15_assets/world_map_dark_vector.svg')} style={{ width: '100%', height: '100%' }} />
        <svg viewBox="0 0 1200 600" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path
            d={pathD}
            fill="none"
            stroke={accentColor}
            strokeWidth={5}
            strokeDasharray={approxLen}
            strokeDashoffset={approxLen * (1 - eased)}
            strokeLinecap="round"
          />
          {/* Origin & Destination Pins */}
          <circle cx={fromPin.x} cy={fromPin.y} r={9} fill="#38BDF8" stroke="#FFFFFF" strokeWidth={2.5} />
          <text x={fromPin.x} y={fromPin.y + 28} textAnchor="middle" fill="#FFFFFF" fontFamily="Roboto Mono, monospace" fontWeight="700" fontSize={18}>
            {fromPin.label}
          </text>
          <circle cx={toPin.x} cy={toPin.y} r={9} fill="#FF2E54" stroke="#FFFFFF" strokeWidth={2.5} opacity={eased > 0.75 ? 1 : 0.45} />
          <text x={toPin.x} y={toPin.y + 28} textAnchor="middle" fill="#FFFFFF" fontFamily="Roboto Mono, monospace" fontWeight="700" fontSize={18}>
            {toPin.label}
          </text>
          {/* Live Flight Head Beacon */}
          <circle cx={hx} cy={hy} r={14} fill={accentColor} fillOpacity={0.32} />
          <circle cx={hx} cy={hy} r={6} fill="#FFFFFF" />
        </svg>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 64,
          padding: '10px 22px',
          borderRadius: 10,
          backgroundColor: 'rgba(9,12,18,0.88)',
          border: `2px solid ${accentColor}`,
          fontFamily: 'Roboto Mono, monospace',
          fontWeight: 700,
          fontSize: 22,
          color: '#FFFFFF',
        }}
      >
        {routeLabel}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. InteractiveTimelineScrubber: 3D Parallax Historical / Case-Study Timeline
 * ========================================================================== */
export interface TimelineMilestone {
  year: string;
  title: string;
  detail: string;
  accent?: string;
}

export const InteractiveTimelineScrubber: React.FC<{
  milestones: TimelineMilestone[];
  framesPerMilestone?: number;
}> = ({ milestones, framesPerMilestone = 48 }) => {
  const frame = useCurrentFrame();
  const activeFloat = Math.min(milestones.length - 1, frame / Math.max(1, framesPerMilestone));
  const spacing = 540;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090C12', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
      {/* Horizontal Spine */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: '54%', height: 4, backgroundColor: 'rgba(255,255,255,0.2)' }} />
      {milestones.map((m, idx) => {
        const dist = idx - activeFloat;
        const absD = Math.abs(dist);
        const x = dist * spacing;
        const scale = interpolate(absD, [0, 1, 2], [1.08, 0.82, 0.65], { extrapolateRight: 'clamp' });
        const opacity = interpolate(absD, [0, 1.1, 2], [1, 0.42, 0.08], { extrapolateRight: 'clamp' });
        const col = m.accent ?? '#00E676';

        return (
          <div
            key={m.year + m.title}
            style={{
              position: 'absolute',
              width: 440,
              padding: '28px 30px',
              borderRadius: 20,
              backgroundColor: 'rgba(14, 18, 28, 0.92)',
              border: `3px solid ${absD < 0.4 ? col : 'rgba(255,255,255,0.18)'}`,
              transform: `translate3d(${x}px, -40px, 0) scale(${scale})`,
              opacity,
            }}
          >
            <div style={{ fontFamily: 'Anton, Inter, sans-serif', fontSize: 64, color: col, lineHeight: 1 }}>{m.year}</div>
            <div style={{ fontFamily: 'Inter, Montserrat, sans-serif', fontWeight: 900, fontSize: 30, color: '#FFFFFF', marginTop: 10 }}>
              {m.title}
            </div>
            <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 20, color: '#B6C2D6', marginTop: 8 }}>
              {m.detail}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 3. EvidenceBoardPinZoom: ZeroDay Lore Investigative Board + String + Rack Focus
 * ========================================================================== */
export interface EvidenceNode {
  id: string;
  label: string;
  note: string;
  x: number;
  y: number;
}

export const EvidenceBoardPinZoom: React.FC<{
  nodes: EvidenceNode[];
  focusIndex?: number;
  stringColor?: string;
}> = ({ nodes, focusIndex = 0, stringColor = '#FF2E54' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const focus = nodes[Math.min(nodes.length - 1, Math.max(0, focusIndex))] ?? { x: 640, y: 360 };

  const move = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const tx = interpolate(move, [0, 1], [0, 640 - focus.x]);
  const ty = interpolate(move, [0, 1], [0, 360 - focus.y]);
  const zoom = interpolate(move, [0, 1], [1.0, 1.32]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#0E1016', overflow: 'hidden' }}>
      <Img src={staticFile('assets/v15_assets/dossier_paper_dark.png')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
      <AbsoluteFill style={{ transform: `scale(${zoom}) translate3d(${tx}px, ${ty}px, 0)` }}>
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {nodes.slice(1).map((n, i) => (
            <line
              key={n.id}
              x1={nodes[i].x}
              y1={nodes[i].y}
              x2={n.x}
              y2={n.y}
              stroke={stringColor}
              strokeWidth={4}
              strokeDasharray="10 6"
            />
          ))}
        </svg>
        {nodes.map((n, i) => (
          <div
            key={n.id}
            style={{
              position: 'absolute',
              left: n.x - 150,
              top: n.y - 75,
              width: 300,
              padding: '20px 22px',
              borderRadius: 14,
              backgroundColor: 'rgba(18, 22, 32, 0.95)',
              border: `2px solid ${i === focusIndex ? '#FFB300' : 'rgba(255,255,255,0.22)'}`,
              boxShadow: '0 18px 40px rgba(0,0,0,0.75)',
            }}
          >
            <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 16, color: '#FFB300' }}>{n.label}</div>
            <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, color: '#FFFFFF', marginTop: 6 }}>{n.note}</div>
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
