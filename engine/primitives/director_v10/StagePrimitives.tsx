import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import platesManifest from '../../../assets/plates_manifest.json';
import { DIRECTOR_EASING } from '../../director/visual_tokens';

export interface PortalZoomStageProps {
  children: React.ReactNode;
  startZoom?: number;
  endZoom?: number;
  rotX?: number;
  rotY?: number;
  rotZ?: number;
  panX?: number;
  panY?: number;
  startPanX?: number;
  startPanY?: number;
  startFrame?: number;
  durationInFrames?: number;
  rgbSplit?: boolean;
  motionBlur?: number;
  style?: React.CSSProperties;
}

export const PortalZoomStage: React.FC<PortalZoomStageProps> = ({
  children,
  startZoom = 1,
  endZoom = 1.08,
  rotX = 0,
  rotY = 0,
  panX = 0,
  panY = 0,
  startPanX = 0,
  startPanY = 0,
  startFrame = 0,
  durationInFrames,
  rgbSplit = false,
  motionBlur = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration } = useVideoConfig();
  const dur = Math.max(1, durationInFrames ?? compDuration - startFrame);
  const rawT = Math.max(0, Math.min(1, (frame - startFrame) / dur));
  const eased = DIRECTOR_EASING.exponentialOut(rawT);

  const prevT = Math.max(0, Math.min(1, (frame - 1 - startFrame) / dur));
  const velocity = Math.abs(eased - DIRECTOR_EASING.exponentialOut(prevT));

  const scale = interpolate(eased, [0, 1], [startZoom, endZoom]);
  const tx = interpolate(eased, [0, 1], [startPanX, panX]);
  const ty = interpolate(eased, [0, 1], [startPanY, panY]);
  const blurPx = motionBlur > 0 ? Math.min(12, velocity * motionBlur * 40) : 0;
  const splitActive = rgbSplit && velocity > 0.035;
  const splitPx = splitActive ? Math.min(6, velocity * 90) : 0;

  return (
    <AbsoluteFill
      style={{
        perspective: 1200,
        overflow: 'hidden',
        ...style,
      }}
    >
      <AbsoluteFill
        style={{
          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotateX(${rotX}deg) rotateY(${rotY}deg) rotate(0.01deg)`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          filter: blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {splitActive && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            mixBlendMode: 'screen',
            opacity: 0.35,
            boxShadow: `inset ${splitPx}px 0 0 rgba(255,42,85,0.55), inset -${splitPx}px 0 0 rgba(0,229,255,0.55)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export interface MacroDOFOverlayProps {
  children?: React.ReactNode;
  focalTopPercent?: number;
  focalBottomPercent?: number;
  blurStrength?: number;
  glassSheen?: boolean;
  filmGrain?: boolean;
  grainOpacity?: number;
}

export const MacroDOFOverlay: React.FC<MacroDOFOverlayProps> = ({
  children,
  focalTopPercent = 28,
  focalBottomPercent = 72,
  blurStrength = 7,
  glassSheen = true,
  filmGrain = true,
  grainOpacity = 0.08,
}) => {
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {children}
      {/* Top optical bokeh falloff */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backdropFilter: `blur(${blurStrength}px)`,
          WebkitBackdropFilter: `blur(${blurStrength}px)`,
          maskImage: `linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) ${focalTopPercent}%, rgba(0,0,0,0) ${focalBottomPercent}%, rgba(0,0,0,0.95) 100%)`,
          WebkitMaskImage: `linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0) ${focalTopPercent}%, rgba(0,0,0,0) ${focalBottomPercent}%, rgba(0,0,0,0.95) 100%)`,
        }}
      />
      {glassSheen && (
        <Img
          src={staticFile('textures/retina_glass_sheen_16x9.png')}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            mixBlendMode: 'screen',
            opacity: 0.32,
          }}
        />
      )}
      {filmGrain && (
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
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export type DevicePortalMode = 'studio_display' | 'iphone' | 'mac_window' | 'chrome_browser';

export interface DeviceScreenPortalProps {
  mode: DevicePortalMode;
  children: React.ReactNode;
  title?: string;
  url?: string;
  glareOpacity?: number;
}

interface PlateManifestEntry {
  file: string;
  screenRect?: { x: number; y: number; w: number; h: number };
}

const manifestPlates = (platesManifest?.plates ?? []) as PlateManifestEntry[];
const studioDisplayRect = manifestPlates.find((p) =>
  p.file.includes('director_studio_display_desk')
)?.screenRect ?? { x: 554, y: 283, w: 857, h: 514 };

export const DeviceScreenPortal: React.FC<DeviceScreenPortalProps> = ({
  mode,
  children,
  title = 'Director Engine',
  url = 'https://agentwin.dev',
  glareOpacity = 0.35,
}) => {
  if (mode === 'studio_display') {
    const { x, y, w, h } = studioDisplayRect;
    return (
      <AbsoluteFill style={{ backgroundColor: '#050608' }}>
        <Img
          src={staticFile('plates/director_studio_display_desk_16x9.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: w,
            height: h,
            overflow: 'hidden',
            borderRadius: 6,
            boxShadow: 'inset 0 0 24px rgba(0,0,0,0.45)',
          }}
        >
          <div
            style={{
              width: 1920,
              height: 1080,
              transform: `scale(${w / 1920}, ${h / 1080})`,
              transformOrigin: 'top left',
              position: 'relative',
            }}
          >
            {children}
          </div>
          <Img
            src={staticFile('textures/retina_glass_sheen_16x9.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              mixBlendMode: 'screen',
              opacity: glareOpacity,
              pointerEvents: 'none',
            }}
          />
        </div>
      </AbsoluteFill>
    );
  }

  if (mode === 'iphone') {
    return (
      <AbsoluteFill style={{ backgroundColor: '#07080B' }}>
        <Img
          src={staticFile('plates/director_iphone_walnut_desk_16x9.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 390,
            height: 780,
            transform: 'translate(-50%, -50%) rotate(-4deg)',
            borderRadius: 46,
            border: '8px solid #1C1C1E',
            overflow: 'hidden',
            boxShadow: '0 32px 72px rgba(0,0,0,0.65)',
            backgroundColor: '#0B0D12',
          }}
        >
          {children}
          <Img
            src={staticFile('textures/retina_glass_sheen_16x9.png')}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              mixBlendMode: 'screen',
              opacity: glareOpacity,
              pointerEvents: 'none',
            }}
          />
        </div>
      </AbsoluteFill>
    );
  }

  const isChrome = mode === 'chrome_browser';
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 18,
        overflow: 'hidden',
        background: 'rgba(15, 18, 28, 0.92)',
        border: '1px solid rgba(255,255,255,0.2)',
        boxShadow: '0 36px 90px rgba(0,0,0,0.6)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          height: isChrome ? 54 : 42,
          padding: '0 18px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          background: 'rgba(255,255,255,0.06)',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#FF5F57' }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#FEBC2E' }} />
          <span style={{ width: 12, height: 12, borderRadius: 99, background: '#28C840' }} />
        </div>
        {isChrome ? (
          <div
            style={{
              flex: 1,
              maxWidth: 680,
              margin: '0 auto',
              height: 30,
              borderRadius: 8,
              background: 'rgba(0,0,0,0.35)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#CBD5E1',
              fontSize: 13,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {url}
          </div>
        ) : (
          <div
            style={{
              flex: 1,
              textAlign: 'center',
              color: '#E2E8F0',
              fontSize: 13,
              fontWeight: 600,
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {title}
          </div>
        )}
      </div>
      <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>{children}</div>
    </div>
  );
};
