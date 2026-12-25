import React from 'react';

export interface SafeZoneOverlayProps {
  /** Toggle visibility (set to true ONLY in local dev). Defaults to false so exports stay clean. */
  visible?: boolean;
  enabled?: boolean;
  width?: number;
  height?: number;
}

/**
 * SafeZoneOverlay
 * Dev-only 1080×1920 YouTube Shorts & Instagram Reels guardrail overlay.
 * Non-negotiable margins:
 * - Top: >= 268px (14% clearance for channel headers & search buttons)
 * - Bottom: <= 1498px (422px / 22% clearance for captions, audio attribution, title)
 * - Right: <= 928px (151px / 14% clearance for Like, Comment, Share, Sound icons)
 *
 * NOTE: Defaults to visible = false / enabled = false. Dev wireframes MUST NEVER render into MP4 exports.
 */
export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({
  visible,
  enabled,
  width = 1080,
  height = 1920,
}) => {
  const isVisible = visible ?? enabled ?? false;
  if (!isVisible) return null;

  const topClearance = 268;
  const bottomClearance = 422;
  const rightClearance = 151;
  const leftClearance = 60;

  const safeTop = topClearance;
  const safeBottom = height - bottomClearance; // 1498px
  const safeLeft = leftClearance;
  const safeRight = width - rightClearance; // 929px

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        fontFamily: 'JetBrains Mono, monospace',
      }}
    >
      {/* Top Danger Zone (Headers / Search) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: topClearance,
          backgroundColor: 'rgba(230, 57, 70, 0.12)',
          borderBottom: '1px dashed #e63946',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#e63946',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.1em',
        }}
      >
        TOP DANGER ZONE (0–268px) — NO TEXT / HEADERS
      </div>

      {/* Bottom Danger Zone (Description / Sound / Meta) */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: bottomClearance,
          backgroundColor: 'rgba(230, 57, 70, 0.14)',
          borderTop: '1px dashed #e63946',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#e63946',
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: '0.1em',
        }}
      >
        BOTTOM DANGER ZONE (1498–1920px) — PLATFORM UI & CAPTION SCRIM
      </div>

      {/* Right Side Danger Zone (Like / Comment / Share / Remix Buttons) */}
      <div
        style={{
          position: 'absolute',
          top: topClearance,
          bottom: bottomClearance,
          right: 0,
          width: rightClearance,
          backgroundColor: 'rgba(212, 175, 55, 0.12)',
          borderLeft: '1px dashed #d4af37',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          writingMode: 'vertical-rl',
          color: '#d4af37',
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.1em',
        }}
      >
        RIGHT UI ICONS (929–1080px)
      </div>

      {/* Center Safe Box Outline */}
      <div
        style={{
          position: 'absolute',
          top: safeTop,
          left: safeLeft,
          width: safeRight - safeLeft,
          height: safeBottom - safeTop,
          border: '1.5px solid rgba(16, 185, 129, 0.55)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: 12,
            backgroundColor: 'rgba(16, 185, 129, 0.85)',
            color: '#000',
            fontSize: 10,
            fontWeight: 800,
            padding: '2px 6px',
            borderRadius: 3,
          }}
        >
          SAFE ZONE (868 × 1230px)
        </div>
      </div>
    </div>
  );
};
