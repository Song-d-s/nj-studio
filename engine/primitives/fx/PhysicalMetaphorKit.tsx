import React from "react";
import {
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { StylePackId, getStylePack } from "../theme/ThemeTokens";
import {
  aeOvershootScale,
  aeSnap,
  aeWhipBlur,
  recoilKick,
  stripBannedDashes,
} from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v8.0 — 8 BESPOKE PHYSICAL METAPHOR PROPS
// Location: .\engine\primitives\fx\PhysicalMetaphorKit.tsx
// ============================================================================

const clamp01 = (t: number): number => Math.max(0, Math.min(1, t));

// ----------------------------------------------------------------------------
// 1. EditorialTopBar — Minimal top metadata strip inside safe margin (no pill slop)
// ----------------------------------------------------------------------------
export interface EditorialTopBarProps {
  sectionCode?: string;
  sectionLabel: string;
  stepIndex?: number;
  totalSteps?: number;
  showProgressDots?: boolean;
  startFrame?: number;
  accentColor?: string;
  inkColor?: string;
  stylePack?: StylePackId;
}

/** @deprecated NJ Studio OS v9.0 enforces 100% full-bleed clean frames (HEADER_CHROME_VIOLATION). */
export const EditorialTopBar: React.FC<EditorialTopBarProps> = () => null;

// ----------------------------------------------------------------------------
// 2. AnimatedCurveWithSpring — SVG retention curve with rolling markers, drop,
//    physical coil spring rehook bounce, and live rolling percentage counter.
// ----------------------------------------------------------------------------
export interface AnimatedCurveWithSpringProps {
  title?: string;
  points?: number[];
  dropIndex?: number;
  targetPercent?: number;
  startFrame?: number;
  springTriggerFrame?: number;
  accentColor?: string;
  dangerColor?: string;
  stylePack?: StylePackId;
}

export const AnimatedCurveWithSpring: React.FC<AnimatedCurveWithSpringProps> = ({
  title = "RETENTION RECOVERY",
  points = [78, 81, 74, 34, 62, 86, 91],
  dropIndex = 3,
  targetPercent = 91,
  startFrame = 0,
  springTriggerFrame = 32,
  accentColor,
  dangerColor = "#FF3B30",
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pack = getStylePack(stylePack ?? "EditorialNewsprint");
  const isLight = pack.mode === "light";
  const accent = accentColor ?? pack.palette.accentPrimary;
  const ink = pack.palette.ink;

  const w = 860;
  const h = 420;
  const padX = 52;
  const padY = 44;

  const enterP = clamp01((frame - startFrame) / 14);
  const enterSnap = aeSnap(enterP);

  // Spring recoil at drop point
  const springBounce = spring({
    frame: Math.max(0, frame - springTriggerFrame),
    fps,
    config: { damping: 9, stiffness: 210, mass: 0.7 },
  });
  const isSprung = frame >= springTriggerFrame;

  const coords = points.map((val, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * (w - padX * 2);
    // Before springTriggerFrame, post-drop points stay low; after trigger, they spring up!
    const effectiveVal =
      i > dropIndex
        ? points[dropIndex] + (val - points[dropIndex]) * (isSprung ? springBounce : 0.12)
        : val;
    const y = h - padY - (effectiveVal / 100) * (h - padY * 2);
    return { x, y, val: effectiveVal };
  });

  // Smooth quadratic polyline path
  const pathD = coords
    .map((pt, idx) => {
      if (idx === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = coords[idx - 1];
      const cx = ((prev.x + pt.x) / 2).toFixed(1);
      return `Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${cx} ${((prev.y + pt.y) / 2).toFixed(1)} T ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    })
    .join(" ");

  const lineDraw = clamp01((frame - startFrame) / 48);
  const pathLength = 1500;
  const dashOffset = pathLength * (1 - aeSnap(lineDraw));

  // Rolling traveler ball position along coords
  const travelProgress = clamp01((frame - startFrame) / 62);
  const travelPosFloat = travelProgress * (coords.length - 1);
  const segIdx = Math.min(coords.length - 2, Math.floor(travelPosFloat));
  const segFrac = travelPosFloat - segIdx;
  const ballX = coords[segIdx].x + (coords[segIdx + 1].x - coords[segIdx].x) * segFrac;
  const ballY = coords[segIdx].y + (coords[segIdx + 1].y - coords[segIdx].y) * segFrac;

  // Live percentage counter
  const dropVal = points[Math.min(points.length - 1, dropIndex)];
  const currentPct = isSprung
    ? Math.round(dropVal + (targetPercent - dropVal) * Math.min(1.04, springBounce))
    : Math.round(
        interpolate(frame - startFrame, [0, Math.max(8, springTriggerFrame - startFrame)], [points[0], dropVal], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );

  // Coil spring geometry directly beneath the drop trough
  const dropPt = coords[Math.min(coords.length - 1, dropIndex)];
  const compression = isSprung
    ? interpolate(springBounce, [0, 0.35, 1], [0.42, 1.18, 0.92])
    : interpolate(frame - startFrame, [16, springTriggerFrame], [1.0, 0.44], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const coilHeight = Math.max(36, 98 * compression);
  const coilTopY = dropPt.y + 12;
  const coilBottomY = Math.min(h - 16, coilTopY + coilHeight);
  const coils = 5;
  const coilPath = Array.from({ length: coils * 2 + 1 }, (_, k) => {
    const cy = coilTopY + (k / (coils * 2)) * (coilBottomY - coilTopY);
    const cx = dropPt.x + (k === 0 || k === coils * 2 ? 0 : k % 2 === 1 ? -18 : 18);
    return `${k === 0 ? "M" : "L"} ${cx.toFixed(1)} ${cy.toFixed(1)}`;
  }).join(" ");

  return (
    <div
      style={{
        width: 920,
        padding: "28px 30px 24px",
        borderRadius: 24,
        backgroundColor: pack.palette.surface,
        border: pack.texture.hairlineBorder ?? `1.5px solid ${ink}22`,
        boxShadow: pack.texture.shadowCss,
        opacity: enterSnap,
        transform: `translate3d(0, ${((1 - enterSnap) * 28).toFixed(2)}px, 0) scale(${aeOvershootScale(enterP, 0.94, 1.03).toFixed(4)})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: pack.palette.muted,
            }}
          >
            {stripBannedDashes(title).toUpperCase()}
          </div>
          <div
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: ink,
              marginTop: 4,
            }}
          >
            {isSprung ? "Rehook Bounce" : "Attention Dip"}
          </div>
        </div>

        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 58,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            color: isSprung ? accent : dangerColor,
          }}
        >
          {Math.max(0, Math.min(100, currentPct))}%
        </div>
      </div>

      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
        {/* Horizontal subtle chart grid lines */}
        {[0.25, 0.5, 0.75].map((g) => {
          const gy = padY + g * (h - padY * 2);
          return (
            <line
              key={g}
              x1={padX}
              y1={gy}
              x2={w - padX}
              y2={gy}
              stroke={isLight ? "rgba(18,18,18,0.10)" : "rgba(255,255,255,0.10)"}
              strokeDasharray="6 6"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Animated SVG Coil Spring underneath drop */}
        <path
          d={coilPath}
          fill="none"
          stroke={isSprung ? accent : dangerColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x={dropPt.x - 24}
          y={coilBottomY}
          width={48}
          height={7}
          rx={3.5}
          fill={ink}
          opacity={0.7}
        />

        {/* Retention Curve Path */}
        <path
          d={pathD}
          fill="none"
          stroke={accent}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
        />

        {/* Node markers */}
        {coords.map((pt, i) => {
          const isDrop = i === dropIndex;
          return (
            <g key={i}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isDrop ? 11 : 7}
                fill={isDrop ? dangerColor : accent}
                stroke={isLight ? "#F4F1EA" : "#111214"}
                strokeWidth="3"
              />
            </g>
          );
        })}

        {/* Active Traveler Marker */}
        <circle
          cx={ballX}
          cy={ballY}
          r="14"
          fill={isSprung ? accent : dangerColor}
          opacity="0.28"
        />
        <circle cx={ballX} cy={ballY} r="8" fill={ink} />
      </svg>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 3. FilmstripScissorCut — 35mm filmstrip with sprocket holes, labeled blocks,
//    moving playhead, and animated 2-blade SVG scissors physically snipping.
// ----------------------------------------------------------------------------
export interface FilmstripSegment {
  label: string;
  color?: string;
  widthRatio?: number;
}

export interface FilmstripScissorCutProps {
  segments?: FilmstripSegment[];
  cutIndex?: number;
  cutFrame?: number;
  startFrame?: number;
  stylePack?: StylePackId;
}

export const FilmstripScissorCut: React.FC<FilmstripScissorCutProps> = ({
  segments = [
    { label: "HOOK", color: "#FF3B1D", widthRatio: 1.0 },
    { label: "DELAY", color: "#F5B82E", widthRatio: 1.1 },
    { label: "REHOOK", color: "#00D4FF", widthRatio: 1.0 },
    { label: "PAYOFF", color: "#CCFF00", widthRatio: 1.15 },
  ],
  cutIndex = 1,
  cutFrame = 34,
  startFrame = 0,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pack = getStylePack(stylePack ?? "EditorialNewsprint");
  const isLight = pack.mode === "light";

  const stripW = 900;
  const stripH = 210;
  const totalRatio = segments.reduce((acc, s) => acc + (s.widthRatio ?? 1), 0);

  // Compute segment pixel ranges
  let cursorX = 0;
  const boxes = segments.map((s) => {
    const bw = ((s.widthRatio ?? 1) / totalRatio) * stripW;
    const x = cursorX;
    cursorX += bw;
    return { ...s, x, w: bw };
  });

  const safeCutIdx = Math.max(0, Math.min(boxes.length - 1, cutIndex));
  const cutX = boxes[safeCutIdx].x + boxes[safeCutIdx].w;

  const enterP = clamp01((frame - startFrame) / 14);
  const enterSnap = aeSnap(enterP);

  // Playhead travels toward cutX then passes
  const playheadX = interpolate(frame - startFrame, [0, 72], [18, stripW - 18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Scissors fly in before cutFrame and snip shut at cutFrame
  const isSnipped = frame >= cutFrame;
  const scissorApproach = spring({
    frame: Math.max(0, frame - Math.max(0, cutFrame - 16)),
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.7 },
  });
  const scissorOpenDeg = isSnipped
    ? interpolate(frame - cutFrame, [0, 6, 16], [28, 3, 18], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 28;

  // After snip, tail segments detach and drop slightly with gravity
  const tailDropP = isSnipped ? clamp01((frame - cutFrame) / 22) : 0;
  const tailDropY = aeSnap(tailDropP) * 58;
  const tailRot = aeSnap(tailDropP) * 7.5;
  const snipSparkOpacity = isSnipped
    ? interpolate(frame - cutFrame, [0, 4, 14], [1, 0.9, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const renderStripSlice = (sliceBoxes: typeof boxes, offsetX = 0) => (
    <div
      style={{
        position: "relative",
        width: sliceBoxes.reduce((a, b) => a + b.w, 0),
        height: stripH,
        backgroundColor: isLight ? "#18181B" : "#090B10",
        borderRadius: 16,
        border: `2px solid ${isLight ? "#121212" : "rgba(255,255,255,0.22)"}`,
        boxShadow: pack.texture.shadowCss,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "12px 0",
        boxSizing: "border-box",
      }}
    >
      {/* Top Sprocket Holes */}
      <div style={{ display: "flex", justifyContent: "space-around", padding: "0 14px" }}>
        {Array.from({ length: Math.max(4, Math.floor(sliceBoxes.reduce((a, b) => a + b.w, 0) / 48)) }, (_, hi) => (
          <div
            key={hi}
            style={{
              width: 22,
              height: 14,
              borderRadius: 4,
              backgroundColor: pack.palette.bg,
              opacity: 0.85,
            }}
          />
        ))}
      </div>

      {/* Beat Cells */}
      <div style={{ display: "flex", height: 118, padding: "0 10px", gap: 8 }}>
        {sliceBoxes.map((b, i) => (
          <div
            key={`${b.label}-${i}`}
            style={{
              width: Math.max(40, b.w - 16),
              height: "100%",
              borderRadius: 10,
              backgroundColor: `${b.color ?? pack.palette.accentPrimary}26`,
              border: `2px solid ${b.color ?? pack.palette.accentPrimary}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 26,
              letterSpacing: "0.04em",
              color: "#FFFFFF",
            }}
          >
            {stripBannedDashes(b.label)}
          </div>
        ))}
      </div>

      {/* Bottom Sprocket Holes */}
      <div style={{ display: "flex", justifyContent: "space-around", padding: "0 14px" }}>
        {Array.from({ length: Math.max(4, Math.floor(sliceBoxes.reduce((a, b) => a + b.w, 0) / 48)) }, (_, hi) => (
          <div
            key={hi}
            style={{
              width: 22,
              height: 14,
              borderRadius: 4,
              backgroundColor: pack.palette.bg,
              opacity: 0.85,
            }}
          />
        ))}
      </div>

      {/* Playhead clipped to left slice */}
      {playheadX >= offsetX && playheadX <= offsetX + sliceBoxes.reduce((a, b) => a + b.w, 0) && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: playheadX - offsetX,
            width: 4,
            backgroundColor: "#FF3B30",
            boxShadow: "0 0 14px #FF3B30",
          }}
        />
      )}
    </div>
  );

  const headBoxes = boxes.slice(0, safeCutIdx + 1);
  const tailBoxes = boxes.slice(safeCutIdx + 1);

  return (
    <div
      style={{
        position: "relative",
        width: stripW,
        height: stripH + 110,
        opacity: enterSnap,
        transform: `translate3d(0, ${((1 - enterSnap) * 24).toFixed(2)}px, 0)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: isSnipped ? 16 : 0 }}>
        {renderStripSlice(headBoxes, 0)}

        {tailBoxes.length > 0 && (
          <div
            style={{
              transform: `translate3d(0, ${tailDropY.toFixed(1)}px, 0) rotate(${tailRot.toFixed(2)}deg)`,
              transformOrigin: "left top",
              opacity: Math.max(0.25, 1 - tailDropP * 0.65),
            }}
          >
            {renderStripSlice(tailBoxes, cutX)}
          </div>
        )}
      </div>

      {/* Animated 2-Blade SVG Scissors */}
      <svg
        width="130"
        height="130"
        viewBox="0 0 130 130"
        style={{
          position: "absolute",
          left: cutX - 65,
          top: interpolate(scissorApproach, [0, 1], [-120, stripH - 58]),
          pointerEvents: "none",
          overflow: "visible",
          zIndex: 10,
          filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.45))",
        }}
      >
        {/* Top Blade */}
        <g transform={`rotate(${-scissorOpenDeg} 65 55)`}>
          <path d="M65 55 L14 26 L68 46 Z" fill="#E5E7EB" stroke="#111827" strokeWidth="2.5" />
          <circle cx="92" cy="76" r="14" fill="none" stroke="#FF3B1D" strokeWidth="6" />
        </g>
        {/* Bottom Blade */}
        <g transform={`rotate(${scissorOpenDeg} 65 55)`}>
          <path d="M65 55 L14 84 L68 64 Z" fill="#D1D5DB" stroke="#111827" strokeWidth="2.5" />
          <circle cx="92" cy="34" r="14" fill="none" stroke="#FF3B1D" strokeWidth="6" />
        </g>
        <circle cx="65" cy="55" r="5" fill="#F5B82E" stroke="#111827" strokeWidth="2" />

        {/* Snip Flash Spark */}
        {snipSparkOpacity > 0.02 && (
          <g opacity={snipSparkOpacity}>
            <line x1="65" y1="-25" x2="65" y2="-4" stroke="#FFD43B" strokeWidth="4" strokeLinecap="round" />
            <line x1="48" y1="-16" x2="58" y2="-4" stroke="#FFD43B" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="82" y1="-16" x2="72" y2="-4" stroke="#FFD43B" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        )}
      </svg>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 4. CalendarRedXStamp — 28-day grid rapidly stamping crimson brush X marks
//    with staggered micro-shakes and optional live frame counter.
// ----------------------------------------------------------------------------
export interface CalendarRedXStampProps {
  monthLabel?: string;
  daysCount?: number;
  stampedCount?: number;
  startFrame?: number;
  stampIntervalFrames?: number;
  frameCounterTarget?: number;
  showFrameCounter?: boolean;
  stylePack?: StylePackId;
}

export const CalendarRedXStamp: React.FC<CalendarRedXStampProps> = ({
  monthLabel = "PRODUCTION SPRINT",
  daysCount = 28,
  stampedCount = 21,
  startFrame = 0,
  stampIntervalFrames = 3,
  frameCounterTarget = 14400,
  showFrameCounter = true,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const pack = getStylePack(stylePack ?? "EditorialNewsprint");
  const isLight = pack.mode === "light";

  const enterP = clamp01((frame - startFrame) / 12);
  const enterSnap = aeSnap(enterP);

  // Subtle recoil on latest stamp
  const elapsed = Math.max(0, frame - startFrame);
  const activeDayIndex = Math.min(stampedCount - 1, Math.floor(elapsed / Math.max(1, stampIntervalFrames)));
  const lastStampFrame = startFrame + Math.max(0, activeDayIndex) * stampIntervalFrames;
  const kick = recoilKick(frame, lastStampFrame, 2.2, 6);

  const counterP = aeSnap(clamp01(elapsed / Math.max(12, stampedCount * stampIntervalFrames)));
  const currentCounter = Math.round(frameCounterTarget * counterP);

  return (
    <div
      style={{
        width: 860,
        padding: "28px 32px",
        borderRadius: 24,
        backgroundColor: pack.palette.surface,
        border: pack.texture.hairlineBorder ?? `1.5px solid ${pack.palette.ink}22`,
        boxShadow: pack.texture.shadowCss,
        opacity: enterSnap,
        transform: `translate3d(0, ${(kick.y + (1 - enterSnap) * 22).toFixed(2)}px, 0) scale(${kick.scale.toFixed(4)})`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 18,
        }}
      >
        <span
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: "-0.02em",
            color: pack.palette.ink,
          }}
        >
          {stripBannedDashes(monthLabel)}
        </span>

        {showFrameCounter && (
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 20,
              fontWeight: 800,
              color: pack.palette.accentPrimary,
            }}
          >
            FRAME {currentCounter.toLocaleString("en-US")}
          </span>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 12,
        }}
      >
        {Array.from({ length: daysCount }, (_, i) => {
          const dayNum = i + 1;
          const stampFrame = startFrame + i * stampIntervalFrames;
          const shouldStamp = i < stampedCount && frame >= stampFrame;
          const stampP = shouldStamp ? clamp01((frame - stampFrame) / 7) : 0;
          const stampScale = shouldStamp ? aeOvershootScale(stampP, 1.35, 1.04) : 1;

          return (
            <div
              key={dayNum}
              style={{
                position: "relative",
                height: 82,
                borderRadius: 14,
                backgroundColor: isLight ? "rgba(18,18,18,0.05)" : "rgba(255,255,255,0.06)",
                border: `1px solid ${isLight ? "rgba(18,18,18,0.14)" : "rgba(255,255,255,0.12)"}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 24,
                color: pack.palette.ink,
              }}
            >
              <span style={{ opacity: shouldStamp ? 0.35 : 0.9 }}>{dayNum}</span>

              {shouldStamp && (
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 64 64"
                  style={{
                    position: "absolute",
                    transform: `scale(${stampScale.toFixed(3)})`,
                    pointerEvents: "none",
                  }}
                >
                  <path
                    d="M12 14 L52 50"
                    stroke="#FF2A55"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                    strokeDasharray="65"
                    strokeDashoffset={65 * (1 - Math.min(1, stampP * 1.8))}
                  />
                  <path
                    d="M52 14 L12 50"
                    stroke="#FF2A55"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                    strokeDasharray="65"
                    strokeDashoffset={65 * (1 - Math.max(0, Math.min(1, (stampP - 0.25) * 1.8)))}
                  />
                </svg>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 5. FanningReelFolder — Physical tabbed folder that opens & fans 3-6 tilted
//    9:16 preview cards with real <Img> or <OffthreadVideo> support.
// ----------------------------------------------------------------------------
export interface ReelFolderCard {
  id?: string;
  title: string;
  subtitle?: string;
  imageSrc?: string;
  videoSrc?: string;
  accentColor?: string;
}

export interface FanningReelFolderProps {
  folderLabel?: string;
  cards?: ReelFolderCard[];
  startFrame?: number;
  fanSpreadDeg?: number;
  stylePack?: StylePackId;
}

export const FanningReelFolder: React.FC<FanningReelFolderProps> = ({
  folderLabel = "REEL KIT",
  cards = [
    { title: "01 HOOK", subtitle: "0.00s SLAM", accentColor: "#FF3B1D" },
    { title: "02 PROOF", subtitle: "TILTED UI", accentColor: "#F5B82E" },
    { title: "03 FLIP", subtitle: "POLARITY", accentColor: "#CCFF00" },
    { title: "04 CTA", subtitle: "AUTO DM", accentColor: "#00D4FF" },
  ],
  startFrame = 0,
  fanSpreadDeg = 34,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pack = getStylePack(stylePack ?? "CarbonAcidLime");

  const folderOpen = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 12, stiffness: 170, mass: 0.8 },
  });

  const safeCards = cards.slice(0, 6);
  const count = Math.max(1, safeCards.length);

  return (
    <div
      style={{
        position: "relative",
        width: 860,
        height: 600,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      {/* Folder Back Flap */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          width: 480,
          height: 300,
          borderRadius: 24,
          backgroundColor: "#1F2229",
          border: pack.texture.hairlineBorder ?? "1.5px solid rgba(255,255,255,0.16)",
          boxShadow: pack.texture.shadowCss,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -36,
            left: 24,
            padding: "8px 24px",
            borderRadius: "14px 14px 0 0",
            backgroundColor: pack.palette.accentPrimary,
            color: pack.mode === "light" ? "#FFFFFF" : "#111214",
            fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 800,
            fontSize: 18,
            letterSpacing: "0.12em",
          }}
        >
          {stripBannedDashes(folderLabel)}
        </div>
      </div>

      {/* Fanned 9:16 Preview Cards */}
      {safeCards.map((card, idx) => {
        const norm = count === 1 ? 0 : idx / (count - 1) - 0.5;
        const cardDelay = startFrame + 6 + idx * 3;
        const cardSpring = spring({
          frame: Math.max(0, frame - cardDelay),
          fps,
          config: { damping: 13, stiffness: 185, mass: 0.75 },
        });
        const rot = norm * fanSpreadDeg * cardSpring;
        const tx = norm * 320 * cardSpring;
        const ty = (-155 - Math.abs(norm) * -28) * cardSpring;
        const accent = card.accentColor ?? pack.palette.accentPrimary;

        return (
          <div
            key={card.id ?? `${card.title}-${idx}`}
            style={{
              position: "absolute",
              bottom: 130,
              width: 225,
              height: 400,
              borderRadius: 22,
              backgroundColor: "#14171E",
              border: `2px solid ${accent}`,
              boxShadow: "0 22px 46px rgba(0,0,0,0.58), 0 4px 12px rgba(0,0,0,0.45)",
              overflow: "hidden",
              transformOrigin: "center bottom",
              transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${(0.84 + 0.16 * cardSpring).toFixed(3)})`,
              zIndex: 10 + idx,
            }}
          >
            {card.videoSrc ? (
              <OffthreadVideo
                src={card.videoSrc}
                muted
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : card.imageSrc ? (
              <Img
                src={card.imageSrc}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  background: `radial-gradient(circle at 50% 25%, ${accent}38 0%, #10131A 72%)`,
                  padding: 20,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: accent,
                  }}
                />
                <div>
                  <div
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontSize: 28,
                      fontWeight: 900,
                      color: "#FFFFFF",
                      lineHeight: 1.05,
                    }}
                  >
                    {stripBannedDashes(card.title)}
                  </div>
                  {card.subtitle && (
                    <div
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 15,
                        fontWeight: 700,
                        color: accent,
                        marginTop: 8,
                      }}
                    >
                      {stripBannedDashes(card.subtitle)}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Folder Front Pocket */}
      <div
        style={{
          position: "absolute",
          bottom: 40,
          width: 492,
          height: 210,
          borderRadius: 24,
          background: "linear-gradient(165deg, #2A2E38 0%, #171920 100%)",
          border: `1.5px solid ${pack.palette.accentPrimary}66`,
          boxShadow: "0 26px 54px rgba(0,0,0,0.68)",
          transform: `perspective(900px) rotateX(${(folderOpen * -16).toFixed(2)}deg)`,
          transformOrigin: "bottom center",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontFamily: "'Montserrat', sans-serif",
            fontSize: 34,
            fontWeight: 900,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
          }}
        >
          {stripBannedDashes(folderLabel)}
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------
// 6. LiveTypingTerminalAndDM — Character-by-character CLI typing + multi-step
//    progress + realistic Comment -> Auto-DM Slide-In Notification Popup CTA.
// ----------------------------------------------------------------------------
export interface LiveTypingTerminalAndDMProps {
  commandText?: string;
  steps?: Array<{ label: string; status?: string }>;
  commentKeyword?: string;
  commentUser?: string;
  dmTitle?: string;
  dmBody?: string;
  startFrame?: number;
  dmTriggerFrame?: number;
  stylePack?: StylePackId;
}

export const LiveTypingTerminalAndDM: React.FC<LiveTypingTerminalAndDMProps> = ({
  commandText = "nj render --style CarbonAcidLime --pace-gate",
  steps = [
    { label: "Aligning Whisper words", status: "OK" },
    { label: "Spotting micro-foley", status: "14 CUES" },
    { label: "Scoring pace & motion", status: "READY" },
  ],
  commentKeyword = "STUDIO",
  commentUser = "@creator_lab",
  dmTitle = "Auto-DM Sent",
  dmBody = "Here is the local ₹0 studio starter link.",
  startFrame = 0,
  dmTriggerFrame = 48,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pack = getStylePack(stylePack ?? "CarbonAcidLime");
  const accent = pack.palette.accentPrimary;

  const enterP = clamp01((frame - startFrame) / 12);
  const enterSnap = aeSnap(enterP);

  const cleanCmd = stripBannedDashes(commandText);
  const rel = Math.max(0, frame - startFrame);
  const charsShown = Math.min(cleanCmd.length, Math.floor(rel * 1.35));
  const typedCmd = cleanCmd.slice(0, charsShown);
  const cursorVisible = Math.floor(frame / 14) % 2 === 0;

  // Comment typing + DM notification slide-in
  const dmActive = frame >= dmTriggerFrame;
  const dmRel = Math.max(0, frame - dmTriggerFrame);
  const commentChars = Math.min(commentKeyword.length, Math.floor(dmRel * 0.9));
  const dmSlide = spring({
    frame: Math.max(0, dmRel - 12),
    fps,
    config: { damping: 13, stiffness: 200, mass: 0.7 },
  });
  const dmVel = dmRel >= 12 && dmRel <= 26 ? (1 - dmSlide) * 1.4 : 0;
  const dmBlur = aeWhipBlur(dmVel, 4);

  return (
    <div
      style={{
        width: 900,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        opacity: enterSnap,
        transform: `translate3d(0, ${((1 - enterSnap) * 24).toFixed(2)}px, 0)`,
      }}
    >
      {/* CLI Terminal Card */}
      <div
        style={{
          padding: "26px 30px",
          borderRadius: 22,
          backgroundColor: "#0E1015",
          border: `1.5px solid ${accent}55`,
          boxShadow: "0 22px 50px rgba(0,0,0,0.62)",
        }}
      >
        <div style={{ display: "flex", gap: 9, marginBottom: 18 }}>
          {["#FF5F56", "#FFBD2E", "#27C93F"].map((c) => (
            <span key={c} style={{ width: 13, height: 13, borderRadius: "50%", backgroundColor: c }} />
          ))}
        </div>

        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 23,
            fontWeight: 700,
            color: "#F5F7FA",
            minHeight: 36,
          }}
        >
          <span style={{ color: accent }}>$ </span>
          <span>{typedCmd}</span>
          <span
            style={{
              display: "inline-block",
              width: 12,
              height: 24,
              backgroundColor: accent,
              marginLeft: 6,
              verticalAlign: "middle",
              opacity: cursorVisible ? 1 : 0,
            }}
          />
        </div>

        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12 }}>
          {steps.map((st, idx) => {
            const stStart = startFrame + 16 + idx * 10;
            const stP = clamp01((frame - stStart) / 14);
            const barW = aeSnap(stP) * 100;
            return (
              <div key={st.label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 17,
                    color: stP >= 1 ? "#F5F7FA" : "rgba(245,247,250,0.58)",
                    marginBottom: 6,
                  }}
                >
                  <span>{stripBannedDashes(st.label)}</span>
                  <span style={{ color: accent, fontWeight: 800 }}>
                    {stP >= 0.9 ? st.status ?? "DONE" : `${Math.round(barW)}%`}
                  </span>
                </div>
                <div
                  style={{
                    height: 7,
                    borderRadius: 4,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${barW.toFixed(1)}%`,
                      height: "100%",
                      backgroundColor: accent,
                      borderRadius: 4,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Comment -> Auto-DM Slide-In Notification Popup */}
      {dmActive && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Comment Box */}
          <div
            style={{
              padding: "16px 24px",
              borderRadius: 18,
              backgroundColor: "rgba(24, 27, 34, 0.94)",
              border: "1.5px solid rgba(255,255,255,0.16)",
              boxShadow: "0 14px 34px rgba(0,0,0,0.48)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 17,
                  fontWeight: 700,
                  color: "rgba(255,255,255,0.68)",
                }}
              >
                {commentUser}:
              </span>
              <span
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontSize: 28,
                  fontWeight: 900,
                  color: accent,
                }}
              >
                {commentKeyword.slice(0, commentChars)}
              </span>
            </div>
            <span
              style={{
                padding: "8px 18px",
                borderRadius: 12,
                backgroundColor: accent,
                color: "#111214",
                fontFamily: "'JetBrains Mono', monospace",
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              COMMENT
            </span>
          </div>

          {/* Sliding DM Notification Card */}
          <div
            style={{
              padding: "20px 26px",
              borderRadius: 20,
              backgroundColor: pack.mode === "light" ? "#121212" : "#1C212C",
              border: `2px solid ${accent}`,
              boxShadow: `0 22px 48px rgba(0,0,0,0.58), 0 0 26px ${accent}33`,
              transform: `translate3d(0, ${((1 - dmSlide) * 48).toFixed(2)}px, 0) scale(${(0.92 + 0.08 * dmSlide).toFixed(4)})`,
              opacity: dmSlide,
              filter: dmBlur > 0.2 ? `blur(${dmBlur.toFixed(1)}px)` : undefined,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 15,
                  fontWeight: 800,
                  color: accent,
                  letterSpacing: "0.1em",
                }}
              >
                {stripBannedDashes(dmTitle).toUpperCase()}
              </div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  marginTop: 4,
                }}
              >
                {stripBannedDashes(dmBody)}
              </div>
            </div>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                backgroundColor: accent,
                color: "#111214",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Montserrat', sans-serif",
                fontWeight: 900,
                fontSize: 22,
              }}
            >
              ✓
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------------
// 7. FramedCreatorStage — Bottom rounded 9:16-safe face-cam frame (or reactive
//    avatar slot with 5 expressions) + giant display text layered BEHIND head.
// ----------------------------------------------------------------------------
export type CreatorAvatarExpression =
  | "idle"
  | "pointing"
  | "thinking"
  | "shocked"
  | "magnifying";

export interface FramedCreatorStageProps {
  backgroundText: string;
  videoSrc?: string;
  cutoutSrc?: string;
  avatarExpression?: CreatorAvatarExpression;
  showAvatarBadge?: boolean;
  frameHeight?: number;
  startFrame?: number;
  stylePack?: StylePackId;
  children?: React.ReactNode;
}

export const FramedCreatorStage: React.FC<FramedCreatorStageProps> = ({
  backgroundText,
  videoSrc,
  cutoutSrc,
  avatarExpression = "idle",
  showAvatarBadge = false,
  frameHeight = 820,
  startFrame = 0,
  stylePack,
  children,
}) => {
  const frame = useCurrentFrame();
  const pack = getStylePack(stylePack ?? "AmberDocumentaryStage");
  const accent = pack.palette.accentPrimary;

  const p = clamp01((frame - startFrame) / 14);
  const snap = aeSnap(p);
  const bobY = Math.sin(frame * 0.08) * 3.5;

  const renderAvatarFace = (expr: CreatorAvatarExpression) => {
    const browY = expr === "shocked" ? 30 : expr === "thinking" ? 33 : 35;
    const mouthPath =
      expr === "shocked"
        ? "M44 64 A7 9 0 1 0 58 64 A7 9 0 1 0 44 64"
        : expr === "thinking"
        ? "M42 66 Q50 63 58 67"
        : "M40 62 Q51 73 62 62";

    return (
      <svg width="104" height="104" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="46" fill="#181512" stroke={accent} strokeWidth="3.5" />
        <circle cx="38" cy={browY + 8} r="4.5" fill="#FFF8E7" />
        <circle cx="62" cy={browY + 8} r="4.5" fill="#FFF8E7" />
        <line x1="31" y1={browY} x2="44" y2={browY - (expr === "thinking" ? 3 : 0)} stroke={accent} strokeWidth="3" strokeLinecap="round" />
        <line x1="56" y1={browY} x2="69" y2={browY} stroke={accent} strokeWidth="3" strokeLinecap="round" />
        <path d={mouthPath} stroke="#FFF8E7" strokeWidth="3.5" strokeLinecap="round" fill={expr === "shocked" ? "#FF3B30" : "none"} />
        {expr === "pointing" && (
          <path d="M76 74 L92 60 M92 60 L82 60 M92 60 L92 70" stroke={accent} strokeWidth="4" strokeLinecap="round" />
        )}
        {expr === "magnifying" && (
          <g>
            <circle cx="64" cy="44" r="14" stroke="#00D4FF" strokeWidth="3.5" fill="rgba(0,212,255,0.14)" />
            <line x1="74" y1="54" x2="86" y2="66" stroke="#00D4FF" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}
      </svg>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: 36,
        left: 44,
        right: 44,
        height: frameHeight,
        borderRadius: 34,
        backgroundColor: pack.palette.surface,
        border: pack.texture.hairlineBorder ?? `1.5px solid ${accent}44`,
        boxShadow: pack.texture.shadowCss,
        overflow: "hidden",
        opacity: snap,
        transform: `translate3d(0, ${((1 - snap) * 32).toFixed(2)}px, 0)`,
      }}
    >
      {/* Layer 1: Giant Display Typography BEHIND Creator Head */}
      <div
        style={{
          position: "absolute",
          top: 38,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'Montserrat', 'Anton', sans-serif",
          fontWeight: 900,
          fontSize: 136,
          lineHeight: 0.9,
          letterSpacing: "-0.04em",
          color: accent,
          opacity: 0.92,
          zIndex: 1,
          pointerEvents: "none",
          padding: "0 20px",
          textTransform: "uppercase",
        }}
      >
        {stripBannedDashes(backgroundText)}
      </div>

      {/* Layer 2: Creator Video / Cutout / Children */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 3,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          transform: `translate3d(0, ${bobY.toFixed(2)}px, 0)`,
        }}
      >
        {cutoutSrc ? (
          <Img
            src={cutoutSrc}
            style={{
              height: "92%",
              width: "auto",
              objectFit: "contain",
              filter: "drop-shadow(0 24px 36px rgba(0,0,0,0.65))",
            }}
          />
        ) : videoSrc ? (
          <OffthreadVideo
            src={videoSrc}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          children
        )}
      </div>

      {/* Optional Reactive Avatar Expression Slot */}
      {showAvatarBadge && (
        <div
          style={{
            position: "absolute",
            right: 26,
            bottom: 26,
            zIndex: 5,
            filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.6))",
          }}
        >
          {renderAvatarFace(avatarExpression)}
        </div>
      )}
    </div>
  );
};

// ----------------------------------------------------------------------------
// 8. InteractiveVoteLoopCard — 2-option live percentage bar poll with spring fill
//    & vote count odometer for closing debate CTAs.
// ----------------------------------------------------------------------------
export interface VoteOption {
  label: string;
  percent: number;
  votes: number;
  color?: string;
}

export interface InteractiveVoteLoopCardProps {
  question?: string;
  optionA?: VoteOption;
  optionB?: VoteOption;
  startFrame?: number;
  stylePack?: StylePackId;
}

export const InteractiveVoteLoopCard: React.FC<InteractiveVoteLoopCardProps> = ({
  question = "WHICH ONE WINS?",
  optionA = { label: "LOCAL ₹0 SETUP", percent: 85, votes: 1420 },
  optionB = { label: "PAID SUBSCRIPTIONS", percent: 15, votes: 251 },
  startFrame = 0,
  stylePack,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pack = getStylePack(stylePack ?? "CarbonAcidLime");
  const isLight = pack.mode === "light";

  const enterP = clamp01((frame - startFrame) / 12);
  const enterSnap = aeSnap(enterP);

  const fillSpring = spring({
    frame: Math.max(0, frame - (startFrame + 6)),
    fps,
    config: { damping: 14, stiffness: 145, mass: 0.8 },
  });

  const rows = [
    { opt: optionA, isWin: optionA.percent >= optionB.percent },
    { opt: optionB, isWin: optionB.percent > optionA.percent },
  ];

  return (
    <div
      style={{
        width: 900,
        padding: "30px 32px",
        borderRadius: 24,
        backgroundColor: pack.palette.surface,
        border: pack.texture.hairlineBorder ?? `1.5px solid ${pack.palette.accentPrimary}55`,
        boxShadow: pack.texture.shadowCss,
        opacity: enterSnap,
        transform: `translate3d(0, ${((1 - enterSnap) * 26).toFixed(2)}px, 0) scale(${aeOvershootScale(enterP, 0.94, 1.03).toFixed(4)})`,
      }}
    >
      <div
        style={{
          fontFamily: "'Montserrat', sans-serif",
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          color: pack.palette.ink,
          marginBottom: 22,
        }}
      >
        {stripBannedDashes(question)}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {rows.map(({ opt, isWin }, idx) => {
          const barColor =
            opt.color ?? (isWin ? pack.palette.accentPrimary : pack.palette.muted);
          const pctShown = Math.round(opt.percent * Math.min(1, fillSpring));
          const votesShown = Math.round(opt.votes * Math.min(1, fillSpring));
          const barWidth = Math.max(4, opt.percent * fillSpring);

          return (
            <div
              key={`${opt.label}-${idx}`}
              style={{
                position: "relative",
                padding: "18px 22px",
                borderRadius: 16,
                backgroundColor: isLight ? "rgba(18,18,18,0.06)" : "rgba(255,255,255,0.06)",
                border: isWin
                  ? `2px solid ${barColor}`
                  : `1px solid ${isLight ? "rgba(18,18,18,0.14)" : "rgba(255,255,255,0.14)"}`,
                overflow: "hidden",
              }}
            >
              {/* Animated Fill Bar */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: `${Math.min(100, barWidth).toFixed(2)}%`,
                  backgroundColor: `${barColor}28`,
                }}
              />

              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: 25,
                      fontWeight: 800,
                      color: pack.palette.ink,
                    }}
                  >
                    {stripBannedDashes(opt.label)}
                  </div>
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 15,
                      fontWeight: 700,
                      color: pack.palette.muted,
                      marginTop: 4,
                    }}
                  >
                    {votesShown.toLocaleString("en-US")} VOTES
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontSize: 44,
                    fontWeight: 900,
                    color: isWin ? barColor : pack.palette.ink,
                  }}
                >
                  {pctShown}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
