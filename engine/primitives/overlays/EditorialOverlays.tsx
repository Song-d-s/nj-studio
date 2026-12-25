import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export interface SeededFilmGrainProps {
  /** Opacity of grain overlay (default 0.18, 12-20% standard) */
  opacity?: number;
  /** Blend mode (overlay or screen) */
  blendMode?: 'overlay' | 'screen' | 'soft-light';
  width?: number;
  height?: number;
}

/**
 * SeededFilmGrain: 24fps frame-seeded procedural noise.
 * Cycles grain seed every Math.round(fps/24) frames to achieve authentic 24fps shutter cadence.
 */
export const SeededFilmGrain: React.FC<SeededFilmGrainProps> = ({
  opacity = 0.18,
  blendMode = 'overlay',
  width = 1080,
  height = 1920,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 24fps stepped seed
  const step = Math.floor((frame * 24) / fps);
  const seed = (step * 17 + 23) % 1000;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 50,
        opacity,
        mixBlendMode: blendMode,
      }}
    >
      <svg width="100%" height="100%">
        <filter id={`film-grain-${seed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves={3}
            seed={seed}
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0.33 0.33 0.33 0 0
                    0    0    0    1 0"
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#film-grain-${seed})`} />
      </svg>
    </div>
  );
};

export interface HalftoneVignetteProps {
  opacity?: number;
  dotSize?: number;
  dotColor?: string;
}

/**
 * HalftoneVignette: Radial halftone dot matrix edge vignette.
 * Darkens edges with high-contrast graphic halftone pattern.
 */
export const HalftoneVignette: React.FC<HalftoneVignetteProps> = ({
  opacity = 0.65,
  dotSize = 8,
  dotColor = 'rgba(255, 255, 255, 0.22)',
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 40,
        opacity,
        backgroundImage: `radial-gradient(${dotColor} 1.5px, transparent 1.5px)`,
        backgroundSize: `${dotSize}px ${dotSize}px`,
        maskImage: 'radial-gradient(circle at center, transparent 38%, black 95%)',
        WebkitMaskImage: 'radial-gradient(circle at center, transparent 38%, black 95%)',
      }}
    />
  );
};

export interface PaperFiberOverlayProps {
  opacity?: number;
  blendMode?: 'multiply' | 'soft-light';
}

/**
 * PaperFiberOverlay: Tactile paper fibers with dual-diagonal subtle grain
 */
export const PaperFiberOverlay: React.FC<PaperFiberOverlayProps> = ({
  opacity = 0.12,
  blendMode = 'multiply',
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 35,
        opacity,
        mixBlendMode: blendMode,
        backgroundImage: `
          repeating-linear-gradient(45deg, rgba(130,110,85,0.08) 0px, rgba(130,110,85,0.08) 1px, transparent 1px, transparent 5px),
          repeating-linear-gradient(-45deg, rgba(0,0,0,0.05) 0px, rgba(0,0,0,0.05) 1px, transparent 1px, transparent 7px)
        `,
      }}
    />
  );
};

export interface WarmLightLeakProps {
  intensity?: number;
}

/**
 * WarmLightLeak: Drifting amber/crimson edge flare with breathing intensity
 */
export const WarmLightLeak: React.FC<WarmLightLeakProps> = ({ intensity = 0.55 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Slow sinusoidal breathing (3.6s loop)
  const cycle = (frame / (fps * 3.6)) * Math.PI * 2;
  const driftX = Math.sin(cycle) * 6;
  const currentOpacity = intensity * (0.65 + 0.35 * Math.sin(cycle));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 45,
        opacity: currentOpacity,
        transform: `translateX(${driftX}%)`,
        background:
          'radial-gradient(ellipse at 0% 48%, rgba(230,57,70,0.65), rgba(212,175,55,0.3) 38%, transparent 72%)',
        mixBlendMode: 'screen',
      }}
    />
  );
};

export interface BottomCaptionScrimProps {
  opacity?: number;
  heightPct?: number;
}

/**
 * BottomCaptionScrim: Optional bottom gradient (defaults to 0 in v8.0 Zero Edge-Scrim Law;
 * prefer tight per-letter text outlines + drop shadows over dark edge bars).
 */
export const BottomCaptionScrim: React.FC<BottomCaptionScrimProps> = ({
  opacity = 0,
  heightPct = 45,
}) => {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: `${heightPct}%`,
        pointerEvents: 'none',
        zIndex: 15,
        opacity,
        background:
          'linear-gradient(to top, rgba(6,7,10,0.88) 0%, rgba(6,7,10,0.55) 30%, transparent 100%)',
      }}
    />
  );
};

export interface ViewfinderHUDProps {
  channelName?: string;
  dossierNumber?: string;
}

/**
 * ViewfinderHUD: Corner brackets + live timecode + REC status.
 * Subtle, high-production look.
 */
export const ViewfinderHUD: React.FC<ViewfinderHUDProps> = () => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 24,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      {/* Top Left Bracket */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 24,
          height: 24,
          borderTop: '2px solid rgba(212,175,55,0.45)',
          borderLeft: '2px solid rgba(212,175,55,0.45)',
        }}
      />
      {/* Top Right Bracket */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 24,
          height: 24,
          borderTop: '2px solid rgba(212,175,55,0.45)',
          borderRight: '2px solid rgba(212,175,55,0.45)',
        }}
      />
      {/* Bottom Left Bracket */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: 24,
          height: 24,
          borderBottom: '2px solid rgba(212,175,55,0.45)',
          borderLeft: '2px solid rgba(212,175,55,0.45)',
        }}
      />
      {/* Bottom Right Bracket */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: 24,
          height: 24,
          borderBottom: '2px solid rgba(212,175,55,0.45)',
          borderRight: '2px solid rgba(212,175,55,0.45)',
        }}
      />
    </div>
  );
};

export interface ShallowDOFBackdropProps {
  blurPx?: number;
  children: React.ReactNode;
}

/**
 * ShallowDOFBackdrop: Defocuses background plate with 2.5-6px depth of field blur
 */
export const ShallowDOFBackdrop: React.FC<ShallowDOFBackdropProps> = ({
  blurPx = 4.0,
  children,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        filter: `blur(${blurPx}px)`,
        transform: 'scale(1.04)', // hide blur edge feathering
        opacity: 0.85,
      }}
    >
      {children}
    </div>
  );
};

export interface EditorialOverlayStackProps {
  grain?: boolean;
  grainOpacity?: number;
  paper?: boolean;
  halftone?: boolean;
  lightLeak?: boolean;
  scrim?: boolean;
  viewfinder?: boolean;
  channelName?: string;
  dossierNumber?: string;
}

/**
 * EditorialOverlayStack: Master stack coordinating all editorial overlays
 */
export const EditorialOverlayStack: React.FC<EditorialOverlayStackProps> = ({
  grain = true,
  grainOpacity = 0.16,
  paper = true,
  halftone = false,
  lightLeak = true,
  scrim = false,
  viewfinder = false,
  channelName,
  dossierNumber,
}) => {
  return (
    <>
      {grain && <SeededFilmGrain opacity={grainOpacity} />}
      {paper && <PaperFiberOverlay />}
      {halftone && <HalftoneVignette />}
      {lightLeak && <WarmLightLeak />}
      {scrim && <BottomCaptionScrim />}
      {viewfinder && <ViewfinderHUD channelName={channelName} dossierNumber={dossierNumber} />}
    </>
  );
};

