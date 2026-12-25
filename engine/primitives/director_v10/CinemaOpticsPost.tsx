import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';

export type CinemaOpticsProfile = 'kodak_2383' | 'clean_digital';
export type CinemaLutId = CinemaOpticsProfile | string;

export interface CinemaOpticsPostProps {
  profile?: CinemaOpticsProfile;
  lut?: CinemaLutId;
  intensity?: number;
  grainOpacity?: number;
  vignetteOpacity?: number; // strictly <= 0.08
  enableDustMotes?: boolean;
  dustDensity?: number;
  dustSeed?: number;
  enableLightLeakFlash?: boolean;
  lightLeakFrames?: number[];
  lightLeakIntensity?: number;
  enableChromaticFringing?: boolean;
  chromaticTriggerVelocity?: number;
  maxChromaticPx?: number;
  velocityBlurPx?: number;
  children: React.ReactNode;
}

export const CinemaOpticsPost: React.FC<CinemaOpticsPostProps> = ({
  profile = 'kodak_2383',
  lut,
  grainOpacity = 0.06,
  vignetteOpacity = 0.08,
  children,
}) => {
  const activeProfile = lut ?? profile;
  const safeVignette = Math.min(0.08, Math.max(0, vignetteOpacity));
  const gradeFilter =
    activeProfile === 'kodak_2383'
      ? 'contrast(1.06) saturate(1.08) brightness(0.99)'
      : undefined;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ filter: gradeFilter }}>{children}</AbsoluteFill>

      {/* Subtle cinema film grain */}
      <Img
        src={staticFile('textures/cinema_film_grain_16x9.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          mixBlendMode: 'overlay',
          opacity: Math.min(0.08, grainOpacity),
          pointerEvents: 'none',
        }}
      />

      {/* Clean-frame compliant micro-vignette (<= 0.08, zero black edge scrims) */}
      {safeVignette > 0 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 62%, rgba(0,0,0,${safeVignette}) 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
