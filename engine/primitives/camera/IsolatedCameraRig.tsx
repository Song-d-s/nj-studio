import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { noise2D } from '@remotion/noise';

export interface IsolatedCameraRigProps {
  /** Background footage / graphics layer that receives camera push, drift, and recoil */
  background: React.ReactNode;
  /** Foreground typography / HUD / captions that remain 100% crisp and NEVER shake */
  foreground?: React.ReactNode;
  children?: React.ReactNode;
  /** Continuous slow push-in (scale 1.0 -> 1.09). Defaults to true. */
  pushIn?: boolean;
  /** Ambient Perlin noise drift (±2px X/Y, ±0.25° rot). Defaults to true. */
  drift?: boolean;
  /** Snap punch-in trigger (e.g. at important beat). Scale 1.08 -> 1.22 */
  punchIn?: boolean;
  punchInFrame?: number;
  /** 2.5D perspective tilt (perspective(1100px) rotateX(10deg) rotateY(-8deg)) */
  tilt25D?: boolean;
  /** Impact recoil frame: max ±5px pure X/Y damped decay over 8-10 frames strictly on background */
  impactRecoilFrame?: number;
  /** Override duration in frames for continuous calculations */
  durationInFrames?: number;
  style?: React.CSSProperties;
}

export const IsolatedCameraRig: React.FC<IsolatedCameraRigProps> = ({
  background,
  foreground,
  children,
  pushIn = true,
  drift = true,
  punchIn = false,
  punchInFrame,
  tilt25D = false,
  impactRecoilFrame,
  durationInFrames,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: configDuration } = useVideoConfig();
  const totalFrames = durationInFrames ?? configDuration;

  // 1. Continuous Push-In (1.0 -> 1.09)
  const pushScale = pushIn
    ? interpolate(frame, [0, totalFrames], [1.0, 1.09], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1.0;

  // 2. Ambient Perlin Noise Drift (±2px X/Y, ±0.25° rot)
  let driftX = 0;
  let driftY = 0;
  let driftRot = 0;
  if (drift) {
    driftX = noise2D('cam-drift-x', frame / 60, 0) * 2;
    driftY = noise2D('cam-drift-y', 0, frame / 60) * 2;
    driftRot = noise2D('cam-drift-r', frame / 90, 0.5) * 0.25;
  }

  // 3. Snap Punch-In (1.08 -> 1.22 over 6 frames with silky settle)
  let punchScale = 1.0;
  if (punchIn && punchInFrame !== undefined && frame >= punchInFrame) {
    const pRel = frame - punchInFrame;
    punchScale = interpolate(pRel, [0, 6, 20], [1.0, 1.14, 1.12], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  }

  // 4. Impact Recoil Micro-Shake (max ±5px pure X/Y damped decay over 8-10 frames, zero rotational jello)
  let recoilX = 0;
  let recoilY = 0;
  if (impactRecoilFrame !== undefined && frame >= impactRecoilFrame) {
    const fRel = frame - impactRecoilFrame;
    if (fRel <= 10) {
      const decay = Math.exp(-fRel / 3.0);
      recoilX = Math.sin(fRel * 1.5) * 5 * decay;
      recoilY = Math.cos(fRel * 1.8) * 4 * decay;
    }
  }

  // Combined background transform
  const totalScale = pushScale * punchScale;
  const totalX = driftX + recoilX;
  const totalY = driftY + recoilY;

  const bgTransform = tilt25D
    ? `perspective(1100px) rotateX(10deg) rotateY(-8deg) scale(${totalScale}) translate3d(${totalX}px, ${totalY}px, 0px) rotate(${driftRot}deg)`
    : `scale(${totalScale}) translate3d(${totalX}px, ${totalY}px, 0px) rotate(${driftRot}deg)`;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        ...style,
      }}
    >
      {/* Background layer: Receives camera push-in, Perlin drift, and impact recoil */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: bgTransform,
          transformOrigin: 'center center',
          willChange: 'transform',
        }}
      >
        {background}
      </div>

      {/* Foreground layer: 100% Locked, NEVER shakes, pristine typography & HUD */}
      {(foreground || children) && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {foreground}
          {children}
        </div>
      )}
    </div>
  );
};

