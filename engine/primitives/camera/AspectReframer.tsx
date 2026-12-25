import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';

export type AspectReframingMode =
  | 'center-crop'
  | 'pan-scan'
  | 'blurred-letterbox'
  | 'top-footage-bottom-data';

export interface AspectReframerProps {
  mode: AspectReframingMode;
  /** The 16:9 media element (video, image, or canvas) */
  videoElement: React.ReactNode;
  /** Bottom section content for 'top-footage-bottom-data' mode */
  bottomContent?: React.ReactNode;
  /** Target aspect ratio: '9:16' (Shorts/Reels) or '4:5' (Feed). Default '9:16' */
  targetAspect?: '9:16' | '4:5';
  /** Pan range for pan-scan mode: [startX, endX] in percent (-50 to 50) */
  panRange?: [number, number];
  panDurationFrames?: number;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

export const AspectReframer: React.FC<AspectReframerProps> = ({
  mode,
  videoElement,
  bottomContent,
  targetAspect = '9:16',
  panRange = [-20, 20],
  panDurationFrames = 90,
  width = 1080,
  height = 1920,
  style,
}) => {
  const frame = useCurrentFrame();

  switch (mode) {
    case 'center-crop': {
      // 16:9 (1.777) into 9:16 (0.5625) requires scaling up ~3.16x to fill height
      return (
        <div
          style={{
            position: 'relative',
            width,
            height,
            overflow: 'hidden',
            backgroundColor: '#060709',
            ...style,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: height * (16 / 9),
              height: height,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {videoElement}
          </div>
        </div>
      );
    }

    case 'pan-scan': {
      // Smooth dynamic pan across the 16:9 canvas
      const panProgress = Math.min(1, frame / panDurationFrames);
      const panX = interpolate(panProgress, [0, 1], panRange);
      return (
        <div
          style={{
            position: 'relative',
            width,
            height,
            overflow: 'hidden',
            backgroundColor: '#060709',
            ...style,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: height * (16 / 9),
              height: height,
              transform: `translate(calc(-50% + ${panX}%), -50%)`,
            }}
          >
            {videoElement}
          </div>
        </div>
      );
    }

    case 'blurred-letterbox': {
      // Frosted / blurred background filling 9:16 + crisp 16:9 container centered
      return (
        <div
          style={{
            position: 'relative',
            width,
            height,
            overflow: 'hidden',
            backgroundColor: '#060709',
            ...style,
          }}
        >
          {/* Blurred zoomed backdrop */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: height * (16 / 9),
              height: height,
              transform: 'translate(-50%, -50%) scale(1.35)',
              filter: 'blur(28px) brightness(0.65)',
              opacity: 0.85,
            }}
          >
            {videoElement}
          </div>

          {/* Crisp foreground 16:9 video */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              width: width,
              height: width * (9 / 16),
              transform: 'translateY(-50%)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
            }}
          >
            {videoElement}
          </div>
        </div>
      );
    }

    case 'top-footage-bottom-data': {
      // Top 52% contains 16:9 video fitted cleanly; bottom 48% is editorial chart/data stage
      const topHeight = Math.round(height * 0.52);
      return (
        <div
          style={{
            position: 'relative',
            width,
            height,
            overflow: 'hidden',
            backgroundColor: '#060709',
            display: 'flex',
            flexDirection: 'column',
            ...style,
          }}
        >
          {/* Top Video Container */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: topHeight,
              overflow: 'hidden',
              backgroundColor: '#000000',
              borderBottom: '2px solid rgba(212,175,55,0.3)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '100%',
                height: width * (9 / 16),
                transform: 'translate(-50%, -50%)',
              }}
            >
              {videoElement}
            </div>
          </div>

          {/* Bottom Data / Infographic Stage */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              flex: 1,
              backgroundColor: '#090a0e',
            }}
          >
            {bottomContent}
          </div>
        </div>
      );
    }

    default:
      return <div style={{ width, height, ...style }}>{videoElement}</div>;
  }
};

