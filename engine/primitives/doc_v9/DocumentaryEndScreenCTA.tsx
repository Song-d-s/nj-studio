import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { MacOSCursor } from "@remotion/mac-cursors";
import { getV9AssetSrc, getV9AssetStyle } from "../../assets/v9ViralPack";
import { aeSnap, stripBannedDashes } from "../../type/EditorialType";

// ============================================================================
// NJ STUDIO OS v9.5 — DOCUMENTARY END SCREEN CTA (3-MODE SMART CTA)
// Location: .\engine\primitives\doc_v9\DocumentaryEndScreenCTA.tsx
// ============================================================================

export type EndScreenMode = "longform_16x9" | "shorts_debate_9x16" | "reels_share_9x16";

export interface DocumentaryEndScreenCTAProps {
  mode?: EndScreenMode;
  teaserLine?: string;
  nextVideoTitle?: string;
  nextThumbnailSrc?: string;
  channelHandle?: string;
  optionA?: string;
  optionB?: string;
  sharePrompt?: string;
  startFrame?: number;
}

export const DocumentaryEndScreenCTA: React.FC<DocumentaryEndScreenCTAProps> = ({
  mode = "longform_16x9",
  teaserLine = "THE FULL STORY CONTINUES HERE",
  nextVideoTitle = "HOW SURVEILLANCE DATA FLOWS",
  nextThumbnailSrc,
  channelHandle = "@ZeroDayLoreHQ",
  optionA = "NECESSARY SECURITY",
  optionB = "OVERREACH",
  sharePrompt = "Send this to someone who needs to see it",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const rel = Math.max(0, frame - startFrame);
  const enterP = aeSnap(Math.min(1, rel / 16));
  const pulse = 0.5 + 0.5 * Math.sin(rel * 0.22);

  if (mode === "longform_16x9") {
    const cardW = 680;
    const cardH = 382;
    const perimeter = 2 * (cardW + cardH);
    const countdownP = Math.min(1, rel / Math.max(24, durationInFrames));
    const cursorMove = aeSnap(Math.max(0, Math.min(1, (rel - 12) / 18)));
    const isClicked = rel >= 32;
    const clickDip = rel >= 32 && rel <= 38 ? 0.94 : 1.0;
    const ringP = isClicked ? Math.min(1, (rel - 32) / 14) : 0;
    const curX = interpolate(cursorMove, [0, 1], [310, 225]);
    const curY = interpolate(cursorMove, [0, 1], [86, 26]);

    const resolvedThumb = nextThumbnailSrc ?? getV9AssetSrc("dark_server_corridor_plate");

    return (
      <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
        <Img
          src={getV9AssetSrc("obsidian_desk_topdown_plate")}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.72,
          }}
        />
        <Img
          src={getV9AssetSrc("golden_bokeh_dust_motes_screen")}
          style={{
            ...getV9AssetStyle("golden_bokeh_dust_motes_screen", 0.36),
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(6,8,14,0.12) 35%, rgba(4,5,9,0.82) 100%)",
            pointerEvents: "none",
          }}
        />

        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "70px 110px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 1580,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 72,
              opacity: enterP,
              transform: `translateY(${((1 - enterP) * 24).toFixed(1)}px)`,
            }}
          >
            {/* Left Column: Editorial Headline + Teaser + Sleek Frosted-Glass Channel Pill */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 24,
              }}
            >
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontWeight: 800,
                  fontSize: 18,
                  letterSpacing: "0.22em",
                  color: "#F5B82E",
                }}
              >
                NEXT DOSSIER
              </div>

              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: 78,
                  lineHeight: 0.96,
                  letterSpacing: "-0.03em",
                  color: "#F7F8FA",
                  textShadow: "0 14px 40px rgba(0,0,0,0.75)",
                }}
              >
                WATCH NEXT
              </div>

              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: 600,
                  fontSize: 26,
                  lineHeight: 1.35,
                  color: "#C4CDDC",
                  maxWidth: 580,
                }}
              >
                {stripBannedDashes(teaserLine)}
              </div>

              {/* Sleek Frosted-Glass Channel Pill with Animated Cursor Click Micro-Pulse */}
              <div
                style={{
                  position: "relative",
                  marginTop: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 18,
                  padding: "12px 14px 12px 24px",
                  borderRadius: 999,
                  backgroundColor: "rgba(15, 19, 28, 0.84)",
                  backdropFilter: "blur(20px)",
                  border: "1.5px solid rgba(255, 255, 255, 0.22)",
                  boxShadow: "0 20px 52px rgba(0, 0, 0, 0.6)",
                  transform: `scale(${clickDip})`,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 800,
                    fontSize: 19,
                    color: "#F5F7FA",
                  }}
                >
                  {stripBannedDashes(channelHandle)}
                </div>

                <div
                  style={{
                    position: "relative",
                    padding: "10px 22px",
                    borderRadius: 999,
                    backgroundColor: isClicked ? "#1E2534" : "#FF3B1D",
                    border: isClicked
                      ? "1px solid rgba(255,255,255,0.28)"
                      : "1px solid transparent",
                    fontFamily: "'Montserrat', sans-serif",
                    fontWeight: 900,
                    fontSize: 15,
                    letterSpacing: "0.08em",
                    color: "#FFFFFF",
                    boxShadow: isClicked ? "none" : "0 0 24px rgba(255, 59, 29, 0.45)",
                  }}
                >
                  {isClicked ? "SUBSCRIBED" : "SUBSCRIBE"}

                  {isClicked && ringP < 1 && (
                    <div
                      style={{
                        position: "absolute",
                        inset: -8 * ringP,
                        borderRadius: 999,
                        border: "2px solid #FF3B1D",
                        opacity: 1 - ringP,
                      }}
                    />
                  )}
                </div>

                {rel >= 10 && rel <= 54 && (
                  <div
                    style={{
                      position: "absolute",
                      left: curX,
                      top: curY,
                      width: 34,
                      height: 34,
                      zIndex: 10,
                    }}
                  >
                    <MacOSCursor cursor="pointer" style={{ width: 34, height: 34 }} />
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: 3D-Tilted Preview Card + Glowing Countdown Progress Border */}
            <div
              style={{
                position: "relative",
                width: cardW,
                height: cardH,
                transform: "perspective(1100px) rotateY(-8deg) rotateX(4deg)",
                borderRadius: 20,
                boxShadow: "0 36px 90px rgba(0, 0, 0, 0.8)",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "100%",
                  borderRadius: 20,
                  overflow: "hidden",
                  backgroundColor: "#0D111A",
                }}
              >
                <Img
                  src={resolvedThumb}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${(1.04 + countdownP * 0.05).toFixed(4)})`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(6,8,14,0.94) 0%, rgba(6,8,14,0.35) 55%, rgba(6,8,14,0.2) 100%)",
                  }}
                />

                <div
                  style={{
                    position: "absolute",
                    top: 24,
                    left: 26,
                    padding: "7px 14px",
                    borderRadius: 6,
                    backgroundColor: "rgba(255, 59, 29, 0.92)",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontWeight: 800,
                    fontSize: 14,
                    letterSpacing: "0.14em",
                    color: "#FFFFFF",
                  }}
                >
                  NEXT DOSSIER
                </div>

                <div
                  style={{
                    position: "absolute",
                    left: 28,
                    right: 28,
                    bottom: 28,
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "space-between",
                    gap: 20,
                  }}
                >
                  <div
                    style={{
                      fontFamily: "'Montserrat', sans-serif",
                      fontWeight: 900,
                      fontSize: 34,
                      lineHeight: 1.12,
                      color: "#FFFFFF",
                      textShadow: "0 6px 24px rgba(0,0,0,0.85)",
                    }}
                  >
                    {stripBannedDashes(nextVideoTitle)}
                  </div>

                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      backgroundColor: "rgba(255, 255, 255, 0.16)",
                      backdropFilter: "blur(10px)",
                      border: "1.5px solid rgba(255, 255, 255, 0.35)",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF">
                      <polygon points="6,4 20,12 6,20" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Animated Glowing Vermilion-to-Amber Countdown Progress Border */}
              <svg
                width={cardW}
                height={cardH}
                viewBox={`0 0 ${cardW} ${cardH}`}
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  overflow: "visible",
                }}
              >
                <defs>
                  <linearGradient id="nj-v9-cta-border" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FF3B1D" />
                    <stop offset="100%" stopColor="#F5B82E" />
                  </linearGradient>
                </defs>
                <rect
                  x="1.5"
                  y="1.5"
                  width={cardW - 3}
                  height={cardH - 3}
                  rx="20"
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="3"
                />
                <rect
                  x="1.5"
                  y="1.5"
                  width={cardW - 3}
                  height={cardH - 3}
                  rx="20"
                  fill="none"
                  stroke="url(#nj-v9-cta-border)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={perimeter}
                  strokeDashoffset={perimeter * (1 - countdownP)}
                  style={{ filter: "drop-shadow(0 0 12px rgba(255, 59, 29, 0.75))" }}
                />
              </svg>
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  if (mode === "shorts_debate_9x16") {
    const fadeOut = interpolate(
      rel,
      [Math.max(10, durationInFrames - 18), Math.max(11, durationInFrames)],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    const activeA = Math.floor(rel / 22) % 2 === 0;

    return (
      <AbsoluteFill style={{ backgroundColor: "#060709", overflow: "hidden" }}>
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "220px 64px 380px",
            gap: 28,
            opacity: enterP,
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: "0.18em",
              color: "#FF3B1D",
            }}
          >
            WHERE DO YOU STAND
          </div>

          {[
            { tag: "A", text: optionA, active: activeA },
            { tag: "B", text: optionB, active: !activeA },
          ].map((opt) => (
            <div
              key={opt.tag}
              style={{
                width: "100%",
                maxWidth: 880,
                padding: "30px 34px",
                borderRadius: 18,
                backgroundColor: opt.active
                  ? "rgba(255, 59, 29, 0.18)"
                  : "rgba(255, 255, 255, 0.05)",
                border: opt.active
                  ? "2px solid #FF3B1D"
                  : "1.5px solid rgba(255, 255, 255, 0.16)",
                boxShadow: opt.active ? "0 0 36px rgba(255, 59, 29, 0.35)" : "none",
                display: "flex",
                alignItems: "center",
                gap: 22,
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  backgroundColor: opt.active ? "#FF3B1D" : "rgba(255,255,255,0.1)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: 26,
                  color: "#FFFFFF",
                }}
              >
                {opt.tag}
              </div>
              <div
                style={{
                  fontFamily: "'Montserrat', sans-serif",
                  fontWeight: 900,
                  fontSize: 32,
                  color: "#F5F7FA",
                }}
              >
                {stripBannedDashes(opt.text)}
              </div>
            </div>
          ))}
        </AbsoluteFill>

        <AbsoluteFill
          style={{
            backgroundColor: "#060709",
            opacity: fadeOut,
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#080B12", overflow: "hidden" }}>
      <Img
        src={getV9AssetSrc("aurora_mesh_dark_satin_plate")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.8,
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "220px 64px 380px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 860,
            padding: "46px 42px",
            borderRadius: 28,
            backgroundColor: "rgba(14, 18, 28, 0.8)",
            backdropFilter: "blur(22px)",
            border: "1.5px solid rgba(255, 255, 255, 0.22)",
            boxShadow: "0 30px 80px rgba(0, 0, 0, 0.68)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 26,
            opacity: enterP,
            transform: `scale(${(0.9 + 0.1 * enterP).toFixed(4)})`,
          }}
        >
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: "50%",
              backgroundColor: "rgba(0, 229, 255, 0.14)",
              border: "2px solid #00E5FF",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              transform: `translate(${(pulse * 6).toFixed(1)}px, ${(-pulse * 6).toFixed(1)}px)`,
              boxShadow: "0 0 28px rgba(0, 229, 255, 0.35)",
            }}
          >
            <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
              <path
                d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"
                stroke="#00E5FF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div
            style={{
              fontFamily: "'Montserrat', sans-serif",
              fontWeight: 900,
              fontSize: 40,
              lineHeight: 1.18,
              color: "#F5F7FA",
            }}
          >
            {stripBannedDashes(sharePrompt)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
