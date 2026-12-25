import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/* ============================================================================
 * 1. FaceFocusAutoZoom: Talking-Head Punch-In Zoom Anchored to Speaker's Eyes
 * ========================================================================== */
export const FaceFocusAutoZoom: React.FC<{
  children: React.ReactNode;
  /** Normalized focal point (0..100%) on speaker's face/eyes (default 50%, 34%). */
  faceOriginX?: number;
  faceOriginY?: number;
  /** Frames where dynamic zoom punch-ins trigger (e.g., [0, 75, 160]). */
  punchFrames?: number[];
  maxZoom?: number;
}> = ({ children, faceOriginX = 50, faceOriginY = 34, punchFrames = [0, 90, 180], maxZoom = 1.2 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  let zoom = 1.02 + Math.sin(frame * 0.025) * 0.015;
  for (let i = 0; i < punchFrames.length; i++) {
    const start = punchFrames[i];
    if (frame >= start) {
      const toggleIn = i % 2 === 0;
      const sp = spring({ frame: frame - start, fps, config: { damping: 16, stiffness: 150 } });
      zoom = toggleIn
        ? interpolate(sp, [0, 1], [1.03, maxZoom])
        : interpolate(sp, [0, 1], [maxZoom, 1.04]);
    }
  }

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transformOrigin: `${faceOriginX}% ${faceOriginY}%`,
          transform: `scale(${zoom})`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. CharacterDisplacementSplit: Smoothly Shifts Speaker Aside to Reveal Visual
 * ========================================================================== */
export const CharacterDisplacementSplit: React.FC<{
  speakerLayer: React.ReactNode;
  sideVisualLayer: React.ReactNode;
  splitStartFrame?: number;
  speakerSide?: 'left' | 'right';
}> = ({ speakerLayer, sideVisualLayer, splitStartFrame = 24, speakerSide = 'left' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sp = spring({
    frame: Math.max(0, frame - splitStartFrame),
    fps,
    config: { damping: 15, stiffness: 140, mass: 0.85 },
  });

  const sign = speakerSide === 'left' ? -1 : 1;
  const speakerShiftPct = interpolate(sp, [0, 1], [0, 24 * sign]);
  const panelEnterPct = interpolate(sp, [0, 1], [100 * -sign, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#090C12', overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          transform: `translateX(${speakerShiftPct}%) scale(${interpolate(sp, [0, 1], [1, 0.96])})`,
        }}
      >
        {speakerLayer}
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          top: 72,
          bottom: 72,
          width: '46%',
          ...(speakerSide === 'left' ? { right: 48 } : { left: 48 }),
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: 'rgba(11, 15, 24, 0.92)',
          border: '2px solid rgba(255,255,255,0.2)',
          boxShadow: '0 28px 70px rgba(0,0,0,0.8)',
          transform: `translateX(${panelEnterPct}%)`,
          opacity: sp,
        }}
      >
        {sideVisualLayer}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 3. LowerThirdSpeakerTag: Broadcast Glass Speaker Name & Role Lower-Third
 * ========================================================================== */
export const LowerThirdSpeakerTag: React.FC<{
  name: string;
  role: string;
  accentColor?: string;
}> = ({ name, role, accentColor = '#00E676' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        bottom: 96,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 28px',
        borderRadius: 16,
        backgroundColor: 'rgba(9, 12, 18, 0.88)',
        borderLeft: `6px solid ${accentColor}`,
        transform: `translateX(${interpolate(enter, [0, 1], [-120, 0])}px)`,
        opacity: enter,
      }}
    >
      <div>
        <div style={{ fontFamily: 'Inter, Montserrat, sans-serif', fontWeight: 900, fontSize: 32, color: '#FFFFFF' }}>
          {name}
        </div>
        <div style={{ fontFamily: 'Roboto Mono, monospace', fontWeight: 700, fontSize: 18, color: accentColor }}>
          {role}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. FaceReactionPiP: Floating Speaker Bubble Over Gameplay / Screen Recording
 * ========================================================================== */
export const FaceReactionPiP: React.FC<{
  children: React.ReactNode;
  size?: number;
  accentColor?: string;
  corner?: 'bottomLeft' | 'bottomRight' | 'topRight';
}> = ({ children, size = 240, accentColor = '#00E676', corner = 'bottomRight' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 180 } });

  const posStyle: React.CSSProperties =
    corner === 'bottomLeft'
      ? { left: 48, bottom: 48 }
      : corner === 'topRight'
      ? { right: 48, top: 48 }
      : { right: 48, bottom: 48 };

  return (
    <div
      style={{
        position: 'absolute',
        ...posStyle,
        width: size,
        height: size,
        borderRadius: '50%',
        overflow: 'hidden',
        border: `5px solid ${accentColor}`,
        boxShadow: `0 16px 46px rgba(0,0,0,0.75), 0 0 28px ${accentColor}55`,
        transform: `scale(${pop})`,
      }}
    >
      {children}
    </div>
  );
};
