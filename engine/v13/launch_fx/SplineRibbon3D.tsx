import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export interface SplineRibbon3DProps {
  /** Array of image/thumbnail URLs (staticFile(...) or https://) to fly along the 3D S-curve ribbon. */
  mediaUrls: string[];
  /** Number of cards trailing along the ribbon (default 44). */
  cardCount?: number;
  /** Optional brand logo URL or SVG node revealed when the ribbon collapses at the end. */
  logoUrl?: string;
  brandName?: string;
  accentColor?: string;
  /** Frame when the ribbon starts collapsing into the center logo (default 65% of duration). */
  collapseStartFrame?: number;
}

/**
 * Deterministic 3D S-Curve Card Ribbon -> Logo Morph (CSS 3D preserve-3d, zero WebGL blank-frame races).
 * Replicates the 0:14-0:15 Astra/Higgsfield video-tile spiral collapsing into the brand mark.
 */
export const SplineRibbon3D: React.FC<SplineRibbon3DProps> = ({
  mediaUrls,
  cardCount = 44,
  logoUrl,
  brandName = 'BRAND',
  accentColor = '#D7FF2F',
  collapseStartFrame = 105,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const collapseProg = spring({
    frame: Math.max(0, frame - collapseStartFrame),
    fps,
    config: { damping: 14, stiffness: 130, mass: 0.9 },
  });

  const logoReveal = spring({
    frame: Math.max(0, frame - (collapseStartFrame + 14)),
    fps,
    config: { damping: 13, stiffness: 150, mass: 0.8 },
  });

  const ribbonOpacity = interpolate(collapseProg, [0.72, 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Parametric 3D S-curve inspired by Catmull-Rom spline motion
  const cards = Array.from({ length: cardCount }, (_, i) => {
    const u = i / Math.max(1, cardCount - 1);
    const travel = (frame * 0.018 + u * 1.15) % 1.45;
    const t = travel - 0.22;

    // 3D S-wave trajectory across 1920x1080 space
    const rawX = (t - 0.5) * 1680;
    const rawY = Math.sin(t * Math.PI * 2.2) * 290 + Math.cos(t * Math.PI * 1.1) * 75;
    const rawZ = Math.cos(t * Math.PI * 2.2) * 320 - 140;
    const rawRotY = Math.cos(t * Math.PI * 2.2) * 42;
    const rawRotZ = Math.sin(t * Math.PI * 2.2) * 18;

    // Collapse smoothly toward center (0, 0, 0)
    const x = interpolate(collapseProg, [0, 1], [rawX, 0]);
    const y = interpolate(collapseProg, [0, 1], [rawY, 0]);
    const z = interpolate(collapseProg, [0, 1], [rawZ, 120]);
    const rotY = interpolate(collapseProg, [0, 1], [rawRotY, 0]);
    const rotZ = interpolate(collapseProg, [0, 1], [rawRotZ, 0]);
    const scale = interpolate(collapseProg, [0, 0.85, 1], [1, 0.45, 0.08]);

    const src = mediaUrls.length > 0 ? mediaUrls[i % mediaUrls.length] : '';
    return { i, x, y, z, rotY, rotZ, scale, src };
  });

  // Painter's algorithm sort by Z depth for crisp overlap
  cards.sort((a, b) => a.z - b.z);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        perspective: 1150,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Subtle radial accent glow behind logo */}
      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}38 0%, rgba(0,0,0,0) 68%)`,
          opacity: 0.35 + logoReveal * 0.65,
          transform: `scale(${0.7 + logoReveal * 0.45})`,
        }}
      />

      {/* 3D Ribbon Cards */}
      <div
        style={{
          position: 'absolute',
          width: 0,
          height: 0,
          transformStyle: 'preserve-3d',
          opacity: ribbonOpacity,
        }}
      >
        {cards.map((c) => (
          <div
            key={c.i}
            style={{
              position: 'absolute',
              width: 210,
              height: 132,
              marginLeft: -105,
              marginTop: -66,
              borderRadius: 14,
              overflow: 'hidden',
              border: `2px solid ${accentColor}88`,
              backgroundColor: '#11151E',
              boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
              transform: `translate3d(${c.x}px, ${c.y}px, ${c.z}px) rotateY(${c.rotY}deg) rotateZ(${c.rotZ}deg) scale(${c.scale})`,
            }}
          >
            {c.src ? (
              <Img
                src={c.src}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  background: `linear-gradient(135deg, #161B26 0%, ${accentColor}55 100%)`,
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Collapsed Brand Logo Reveal */}
      <div
        style={{
          position: 'absolute',
          opacity: logoReveal,
          transform: `scale(${interpolate(logoReveal, [0, 1], [0.42, 1.04])})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {logoUrl ? (
          <Img
            src={logoUrl}
            style={{
              width: 340,
              height: 340,
              objectFit: 'contain',
              filter: `drop-shadow(0 0 36px ${accentColor}88)`,
            }}
          />
        ) : (
          <div
            style={{
              fontFamily: 'Inter, Montserrat, sans-serif',
              fontWeight: 900,
              fontSize: 138,
              letterSpacing: '-0.04em',
              color: accentColor,
              textShadow: `0 0 42px ${accentColor}77`,
            }}
          >
            {brandName}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
