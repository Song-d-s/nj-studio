import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export type EditorialTransitionType =
  | 'clip-wipe'
  | 'film-burn'
  | 'whip-blur'
  | 'paper-tear'
  | 'shutter-slit'
  | 'match-zoom'
  | 'ink-bleed'
  | 'blackout-drop'
  | 'rgb-glitch'
  | 'blind-slice';

export interface EditorialTransitionProps {
  type: EditorialTransitionType;
  sceneA: React.ReactNode;
  sceneB: React.ReactNode;
  /** Frame at which the transition begins (defaults to 0 relative to sequence) */
  startFrame?: number;
  /** Duration of transition in frames (default varies by type: 11-21 frames) */
  durationInFrames?: number;
  /** Width of container (default 1080) */
  width?: number;
  /** Height of container (default 1920) */
  height?: number;
  style?: React.CSSProperties;
}

export const DEFAULT_TRANSITION_DURATIONS: Record<EditorialTransitionType, number> = {
  'clip-wipe': 18,
  'film-burn': 20,
  'whip-blur': 15,
  'paper-tear': 19,
  'shutter-slit': 17,
  'match-zoom': 16,
  'ink-bleed': 21,
  'blackout-drop': 15,
  'rgb-glitch': 11,
  'blind-slice': 17,
};

export const EditorialTransition: React.FC<EditorialTransitionProps> = ({
  type,
  sceneA,
  sceneB,
  startFrame = 0,
  durationInFrames,
  width = 1080,
  height = 1920,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const duration = durationInFrames ?? DEFAULT_TRANSITION_DURATIONS[type];
  const relFrame = frame - startFrame;
  const progress = Math.min(1, Math.max(0, relFrame / duration));

  // If before transition starts, show Scene A only
  if (relFrame < 0) {
    return <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>{sceneA}</div>;
  }

  // If after transition ends, show Scene B only
  if (relFrame >= duration) {
    return <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>{sceneB}</div>;
  }

  // Render transition effect based on type
  switch (type) {
    case 'clip-wipe': {
      // Horizontal Clip-Path Mask Wipe: clip-path: inset(0 100% 0 0) -> inset(0 0 0 0)
      const wipeRight = (1 - progress) * 100;
      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>{sceneA}</div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              clipPath: `inset(0 ${wipeRight}% 0 0)`,
            }}
          >
            {sceneB}
          </div>
        </div>
      );
    }

    case 'film-burn': {
      // 35mm Warm Film-Burn Flash: peaking at frame 7 (35% progress) over hard cut.
      // HARD LAW: MUST ramp burnOpacity -> 0 on final 3 frames!
      const burnOpacity =
        relFrame < duration * 0.35
          ? interpolate(relFrame, [0, duration * 0.35], [0, 0.98])
          : relFrame >= duration - 3
            ? interpolate(relFrame, [duration - 3, duration], [0.35, 0], { extrapolateRight: 'clamp' })
            : interpolate(relFrame, [duration * 0.35, duration - 3], [0.98, 0.35]);

      const burnScale = interpolate(progress, [0, 1], [1.05, 1.25]);
      const isSceneB = relFrame >= Math.floor(duration * 0.35);

      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>
            {isSceneB ? sceneB : sceneA}
          </div>
          {burnOpacity > 0 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 3,
                pointerEvents: 'none',
                opacity: burnOpacity,
                transform: `scale(${burnScale})`,
                background:
                  'radial-gradient(circle at 50% 50%, #fff6d6 0%, #ff7b00 30%, #e63946 60%, transparent 88%)',
                mixBlendMode: 'screen',
              }}
            />
          )}
        </div>
      );
    }

    case 'whip-blur': {
      // Directional Whip-Blur Cut:
      // Outgoing translateX(-45%) scaleX(1.3) blur(18px)
      // Incoming translateX(+55%) scaleX(1.3) blur(18px) -> 0
      const isOut = progress < 0.5;
      if (isOut) {
        const outP = progress * 2;
        const tx = interpolate(outP, [0, 1], [0, -45]);
        const blur = interpolate(outP, [0, 1], [0, 18]);
        const sx = interpolate(outP, [0, 1], [1, 1.3]);
        return (
          <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `translateX(${tx}%) scaleX(${sx})`,
                filter: `blur(${blur}px)`,
              }}
            >
              {sceneA}
            </div>
          </div>
        );
      } else {
        const inP = (progress - 0.5) * 2;
        const tx = interpolate(inP, [0, 1], [55, 0]);
        const blur = interpolate(inP, [0, 1], [18, 0]);
        const sx = interpolate(inP, [0, 1], [1.3, 1]);
        return (
          <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `translateX(${tx}%) scaleX(${sx})`,
                filter: `blur(${blur}px)`,
              }}
            >
              {sceneB}
            </div>
          </div>
        );
      }
    }

    case 'paper-tear': {
      // Tactile Paper-Tear Polygon Wipe: Jagged polygon alpha-matte sweep across frame
      const xRight = progress * 100;
      const polygon = `polygon(0 0, ${xRight}% 0, ${Math.max(0, xRight - 3)}% 20%, ${xRight}% 40%, ${Math.max(0, xRight - 2)}% 60%, ${xRight}% 80%, ${Math.max(0, xRight - 2)}% 100%, 0 100%)`;
      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>{sceneA}</div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              clipPath: polygon,
            }}
          >
            {sceneB}
          </div>
        </div>
      );
    }

    case 'shutter-slit': {
      // Vertical Shutter Slit Open:
      // clip-path: inset(48% 0 48% 0) scale(1.18) blur(6px) -> inset(0 0 0 0) scale(1) blur(0)
      const insetY = (1 - progress) * 48;
      const scale = interpolate(progress, [0, 1], [1.18, 1]);
      const blur = interpolate(progress, [0, 1], [6, 0]);
      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>{sceneA}</div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              clipPath: `inset(${insetY}% 0 ${insetY}% 0)`,
              transform: `scale(${scale})`,
              filter: `blur(${blur}px)`,
            }}
          >
            {sceneB}
          </div>
        </div>
      );
    }

    case 'match-zoom': {
      // Match-Zoom Through Subject:
      // Outgoing punches scale(1.0 -> 2.5) + radial blur
      // Incoming lands scale(0.58 -> 1.0) on matching focal point
      const isOut = progress < 0.45;
      if (isOut) {
        const outP = progress / 0.45;
        const scale = interpolate(outP, [0, 1], [1.0, 2.5]);
        const blur = interpolate(outP, [0, 1], [0, 14]);
        const opacity = interpolate(outP, [0.7, 1], [1, 0]);
        return (
          <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `scale(${scale})`,
                filter: `blur(${blur}px)`,
                opacity,
              }}
            >
              {sceneA}
            </div>
          </div>
        );
      } else {
        const inP = (progress - 0.45) / 0.55;
        const scale = interpolate(inP, [0, 1], [0.58, 1.0]);
        const blur = interpolate(inP, [0, 1], [14, 0]);
        const opacity = interpolate(inP, [0, 0.3], [0, 1]);
        return (
          <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `scale(${scale})`,
                filter: `blur(${blur}px)`,
                opacity,
              }}
            >
              {sceneB}
            </div>
          </div>
        );
      }
    }

    case 'ink-bleed': {
      // Ink-Bleed Luma Matte: Radial circle expanding from center, contrast blooming
      const radius = progress * 95;
      const contrast = interpolate(progress, [0, 1], [1.6, 1.0]);
      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>{sceneA}</div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 2,
              clipPath: `circle(${radius}% at 50% 50%)`,
              filter: `contrast(${contrast})`,
            }}
          >
            {sceneB}
          </div>
        </div>
      );
    }

    case 'blackout-drop': {
      // 0.5s Blackout Silence Drop:
      // Hard cut to #060709 solid black + mute for 13-15 frames -> slam into reveal beat
      const isBlackout = progress < 0.85;
      if (isBlackout) {
        return (
          <div
            style={{
              position: 'relative',
              width,
              height,
              backgroundColor: '#060709',
              overflow: 'hidden',
              ...style,
            }}
          />
        );
      }
      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0 }}>{sceneB}</div>
        </div>
      );
    }

    case 'rgb-glitch': {
      // Chromatic RGB Split Glitch: 4-step R/G/B horizontal channel split (±8px) + skewX(±5deg)
      const step = Math.floor(progress * 4);
      const skewMap = [6, -5, 2, 0];
      const shiftXMap = [-8, 7, -3, 0];
      const skew = skewMap[step] || 0;
      const shiftX = shiftXMap[step] || 0;
      const activeScene = progress < 0.5 ? sceneA : sceneB;

      return (
        <div
          style={{
            position: 'relative',
            width,
            height,
            overflow: 'hidden',
            transform: `translateX(${shiftX}px) skewX(${skew}deg)`,
            filter: progress < 0.5 ? 'hue-rotate(45deg) contrast(1.5)' : 'contrast(1.2)',
            ...style,
          }}
        >
          {activeScene}
        </div>
      );
    }

    case 'blind-slice': {
      // Diagonal Venetian Blind Slice: 5 staggered diagonal mask strips
      const strips = [0, 1, 2, 3, 4];
      return (
        <div style={{ position: 'relative', width, height, overflow: 'hidden', ...style }}>
          <div style={{ position: 'absolute', inset: 0, zIndex: 1 }}>{sceneA}</div>
          {strips.map((i) => {
            const stripP = Math.min(1, Math.max(0, (progress - i * 0.1) / 0.6));
            const yOffset = (1 - stripP) * 100;
            const topPct = i * 20;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${topPct}%`,
                  height: '20.5%',
                  overflow: 'hidden',
                  zIndex: 2,
                  transform: `translateY(${yOffset}px)`,
                  opacity: stripP > 0 ? 1 : 0,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: `-${topPct}%`,
                    left: 0,
                    width,
                    height,
                  }}
                >
                  {sceneB}
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    default:
      return <div style={{ position: 'relative', width, height, ...style }}>{sceneB}</div>;
  }
};

