import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface CommentBubbleItem {
  initials: string;
  avatarColor: string;
  username: string;
  timeAgo: string;
  commentText: string;
  tiltDeg?: number;
}

export interface SocialProofCTAProps {
  startFrame: number;
  headlineText?: string;
  handle?: string;
  tagline?: string;
  comments?: [CommentBubbleItem, CommentBubbleItem];
}

const DEFAULT_COMMENTS: [CommentBubbleItem, CommentBubbleItem] = [
  {
    initials: "AK",
    avatarColor: "#2563EB",
    username: "aarav.k",
    timeAgo: "2m",
    commentText: "just found a ₹499 gym autopay!",
    tiltDeg: -2,
  },
  {
    initials: "SN",
    avatarColor: "#E11D48",
    username: "sneha_m",
    timeAgo: "5m",
    commentText: "cancelled ₹299 OTT from 6 months ago",
    tiltDeg: 2,
  },
];

/**
 * NJ Studio OS v14.0 - 3-Stage High-Conversion Social Proof CTA
 * Stage A: Animated SVG checkmark pill above eyes.
 * Stage B: Two realistic light-mode Indian IG comment bubbles cleanly below chin.
 * Stage C: Frosted @handle bar with bookmark fill (SAVED) and FOLLOW -> FOLLOWING ✓.
 * Strictly stays inside y=40..1248.
 */
export const SocialProofCTA: React.FC<SocialProofCTAProps> = ({
  startFrame,
  headlineText = "CHECK AUTOPAY RIGHT NOW",
  handle = "@riyatech.in",
  tagline = "UPI & money hacks, in Hinglish",
  comments = DEFAULT_COMMENTS,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;
  const local = frame - startFrame;

  const fontStack = "'Inter', 'Segoe UI', 'Nirmala UI', Arial, sans-serif";
  const stageAPop = spring({ frame: local, fps, config: { damping: 14, stiffness: 180 } });
  const checkDraw = interpolate(local, [10, 32], [24, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const b1Pop = spring({ frame: Math.max(0, local - 38), fps, config: { damping: 13, stiffness: 180 } });
  const b2Pop = spring({ frame: Math.max(0, local - 64), fps, config: { damping: 13, stiffness: 180 } });

  const stageCPop = spring({ frame: Math.max(0, local - 92), fps, config: { damping: 14, stiffness: 170 } });
  const isSaved = local >= 112;
  const isFollowing = local >= 126;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 75, fontFamily: fontStack }}>
      {/* Stage A: Top Checkmark Pill */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 96,
          transform: `translateX(-50%) scale(${stageAPop})`,
          padding: "16px 32px",
          borderRadius: 999,
          background: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(22px)",
          boxShadow: "0 18px 46px rgba(0,0,0,0.28)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          whiteSpace: "nowrap",
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#C3FF2D" stroke="#0F172A" strokeWidth="2" />
          <path
            d="M7.5 12.2l3 3 6-6.2"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="24"
            strokeDashoffset={checkDraw}
          />
        </svg>
        <span style={{ fontSize: 29, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em" }}>
          {headlineText}
        </span>
      </div>

      {/* Stage B: Two Light-Mode Indian IG Comment Bubbles */}
      {local >= 38 && (
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 892,
            transform: `rotate(${comments[0].tiltDeg ?? -2}deg) scale(${b1Pop})`,
            padding: "14px 22px",
            borderRadius: 24,
            background: "rgba(255, 255, 255, 0.94)",
            backdropFilter: "blur(22px)",
            boxShadow: "0 16px 36px rgba(0,0,0,0.25)",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: comments[0].avatarColor,
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {comments[0].initials}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#64748B" }}>
              {comments[0].username} · {comments[0].timeAgo}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>{comments[0].commentText}</div>
          </div>
        </div>
      )}

      {local >= 64 && (
        <div
          style={{
            position: "absolute",
            right: 68,
            top: 980,
            transform: `rotate(${comments[1].tiltDeg ?? 2}deg) scale(${b2Pop})`,
            padding: "14px 22px",
            borderRadius: 24,
            background: "rgba(255, 255, 255, 0.94)",
            backdropFilter: "blur(22px)",
            boxShadow: "0 16px 36px rgba(0,0,0,0.25)",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              background: comments[1].avatarColor,
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {comments[1].initials}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#64748B" }}>
              {comments[1].username} · {comments[1].timeAgo}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A" }}>{comments[1].commentText}</div>
          </div>
        </div>
      )}

      {/* Stage C: Frosted @handle Save + Follow Bar */}
      {local >= 92 && (
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            top: 1098,
            height: 112,
            borderRadius: 999,
            background: "rgba(255, 255, 255, 0.94)",
            backdropFilter: "blur(22px)",
            boxShadow: "0 20px 50px rgba(0,0,0,0.34)",
            padding: "0 24px 0 34px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            transform: `translate3d(0, ${(1 - stageCPop) * 32}px, 0) scale(${0.92 + stageCPop * 0.08})`,
          }}
        >
          <div>
            <div style={{ fontSize: 30, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em" }}>{handle}</div>
            <div style={{ fontSize: 17, fontWeight: 600, color: "#475569" }}>{tagline}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "12px 20px",
                borderRadius: 999,
                background: isSaved ? "#0F172A" : "#F1F5F9",
                color: isSaved ? "#C3FF2D" : "#0F172A",
                fontSize: 21,
                fontWeight: 900,
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" fill={isSaved ? "#C3FF2D" : "none"} />
              </svg>
              <span>{isSaved ? "SAVED" : "SAVE"}</span>
            </div>
            <div
              style={{
                padding: "14px 28px",
                borderRadius: 999,
                background: isFollowing ? "#0F172A" : "#C3FF2D",
                color: isFollowing ? "#FFFFFF" : "#0F172A",
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              {isFollowing ? "FOLLOWING ✓" : "FOLLOW"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
