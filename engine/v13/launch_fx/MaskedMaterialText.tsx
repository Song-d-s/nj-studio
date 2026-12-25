import React from 'react';
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export type MaterialStage = 'solid' | 'flowers' | 'water' | 'stone' | 'halftone';

export interface MaskedMaterialTextProps {
  text: string;
  /** Ordered sequence of material textures to cycle through on the beat. */
  stages?: MaterialStage[];
  /** Frames per material swap (default 20 frames = 1/3s at 60fps). */
  framesPerStage?: number;
  fontSize?: number;
  solidColor?: string;
}

const TEXTURE_MAP: Record<Exclude<MaterialStage, 'solid'>, string> = {
  flowers: 'assets/fx_overlays/tex_botanical_flowers.png',
  water: 'assets/fx_overlays/tex_liquid_water.png',
  stone: 'assets/fx_overlays/tex_cracked_stone.png',
  halftone: 'assets/fx_overlays/tex_halftone_pop.png',
};

/**
 * Kinetic Material-Morph Typography (0:16-0:18 Astra/Higgsfield "Prompt it." effect).
 * Cycles bold editorial typography cleanly across solid white, flowers, liquid water, and cracked stone.
 */
export const MaskedMaterialText: React.FC<MaskedMaterialTextProps> = ({
  text,
  stages = ['solid', 'flowers', 'water', 'stone'],
  framesPerStage = 22,
  fontSize = 188,
  solidColor = '#FFFFFF',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const stageIdx = Math.min(stages.length - 1, Math.floor(frame / Math.max(1, framesPerStage)));
  const localFrame = frame - stageIdx * framesPerStage;
  const stage = stages[stageIdx];

  const hitPop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
  });

  const scale = interpolate(hitPop, [0, 1], [1.14, 1.0]);
  const bgPanX = (frame * 3.2) % 512;
  const bgPanY = (frame * 1.4) % 256;

  const isTextured = stage !== 'solid';
  const texUrl = isTextured ? staticFile(TEXTURE_MAP[stage]) : undefined;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#000000',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          fontFamily: 'Inter, Montserrat, sans-serif',
          fontWeight: 900,
          fontSize,
          letterSpacing: '-0.04em',
          lineHeight: 1.02,
          textAlign: 'center',
          transform: `scale(${scale})`,
          ...(isTextured && texUrl
            ? {
                backgroundImage: `url("${texUrl}")`,
                backgroundSize: '760px 380px',
                backgroundPosition: `${-bgPanX}px ${-bgPanY}px`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
                filter: 'drop-shadow(0 12px 32px rgba(255,255,255,0.12))',
              }
            : {
                color: solidColor,
              }),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};
