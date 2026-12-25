import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type LiveIndianAppVariant = "autopay_mandates" | "bill_summary" | "trial_flip_card";

export interface MandateItem {
  name: string;
  amount: string;
  meta: string;
  badgeLetter: string;
  badgeColor: string;
}

export interface BillFeeRow {
  label: string;
  amount: number;
  highlightColor?: "#FDE047" | "#FDA4AF" | "#FDBA74";
}

export interface LiveIndianAppCardProps {
  variant: LiveIndianAppVariant;
  startFrame?: number;
  mandates?: MandateItem[];
  savedStampText?: string;
  itemName?: string;
  itemTotal?: number;
  fees?: BillFeeRow[];
  trialAmountLabel?: string;
  chargedAmountLabel?: string;
  flipAtFrame?: number;
}

const DEFAULT_MANDATES: MandateItem[] = [
  { name: "CloudVault Storage", amount: "₹199", meta: "DEAD · 7 MO", badgeLetter: "C", badgeColor: "#2563EB" },
  { name: "FitZone Gym", amount: "₹499", meta: "DEAD · 4 MO", badgeLetter: "F", badgeColor: "#EA580C" },
  { name: "StreamMax OTT", amount: "₹299", meta: "DEAD · 6 MO", badgeLetter: "S", badgeColor: "#7C3AED" },
];

const DEFAULT_FEES: BillFeeRow[] = [
  { label: "Late-night surcharge", amount: 55, highlightColor: "#FDE047" },
  { label: "Platform fee", amount: 49, highlightColor: "#FDA4AF" },
  { label: "Packaging & handling", amount: 42, highlightColor: "#FDBA74" },
];

/**
 * NJ Studio OS v14.0 - Watermark-Free Retina Light-Mode Indian App UI Templates
 * Centered full-width cards with zero right-edge black gutters.
 */
export const LiveIndianAppCard: React.FC<LiveIndianAppCardProps> = ({
  variant,
  startFrame = 0,
  mandates = DEFAULT_MANDATES,
  savedStampText = "SAVED ₹997/MO",
  itemName = "Item total",
  itemTotal = 180,
  fees = DEFAULT_FEES,
  trialAmountLabel = "₹1 TRIAL",
  chargedAmountLabel = "₹1,499 DEBITED",
  flipAtFrame = 75,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);

  const fontStack = "'Inter', 'Segoe UI', 'Nirmala UI', 'Noto Sans', Arial, sans-serif";

  if (variant === "autopay_mandates") {
    const markerProgress = interpolate(local, [12, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const savedPop = spring({ frame: Math.max(0, local - 135), fps, config: { damping: 12, stiffness: 190 } });

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "rgba(255, 255, 255, 0.96)",
          borderRadius: 28,
          padding: "24px 30px",
          fontFamily: fontStack,
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 16,
            borderBottom: "1.5px solid #E2E8F0",
            marginBottom: 18,
          }}
        >
          <span style={{ fontSize: 30, fontWeight: 900, color: "#0F172A" }}>← AutoPay</span>
          <span
            style={{
              padding: "6px 16px",
              borderRadius: 999,
              background: "#0F172A",
              color: "#FFFFFF",
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            Profile → AutoPay
          </span>
        </div>

        <div style={{ position: "relative", flex: 1 }}>
          {mandates.map((m, idx) => {
            const tapFrame = 58 + idx * 24;
            const cancelled = local >= tapFrame;
            const flyProgress = interpolate(local, [tapFrame, tapFrame + 36], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={m.name}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "18px 20px",
                  marginBottom: 16,
                  borderRadius: 20,
                  background: "#FFFFFF",
                  border: "1.5px solid #E2E8F0",
                  boxShadow: "0 4px 14px rgba(15, 23, 42, 0.05)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: m.badgeColor,
                      color: "#FFFFFF",
                      fontSize: 26,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {m.badgeLetter}
                  </div>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#0F172A" }}>{m.name}</div>
                    <div style={{ fontSize: 17, fontWeight: 700, color: "#64748B", marginTop: 2 }}>
                      {m.amount}/month · <span style={{ color: "#DC2626" }}>{m.meta}</span>
                    </div>
                  </div>
                </div>

                {/* Floating +₹ badge positioned cleanly LEFT of Cancel button with zero overlap */}
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  {cancelled && (
                    <span
                      style={{
                        padding: "5px 12px",
                        borderRadius: 999,
                        background: "#C3FF2D",
                        color: "#0F172A",
                        fontSize: 18,
                        fontWeight: 900,
                        transform: `translate3d(0, ${-flyProgress * 12}px, 0)`,
                        opacity: 1 - flyProgress * 0.15,
                      }}
                    >
                      +{m.amount}
                    </span>
                  )}
                  <div
                    style={{
                      padding: "10px 24px",
                      borderRadius: 12,
                      fontSize: 20,
                      fontWeight: 800,
                      background: cancelled ? "#DCFCE7" : "#FEF2F2",
                      color: cancelled ? "#15803D" : "#DC2626",
                      border: `2px solid ${cancelled ? "#16A34A" : "#EF4444"}`,
                    }}
                  >
                    {cancelled ? "Cancelled ✓" : "Cancel"}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Hand-drawn red SVG marker circle */}
          <svg
            viewBox="0 0 180 310"
            fill="none"
            style={{
              position: "absolute",
              right: 8,
              top: 4,
              width: 178,
              height: 302,
              pointerEvents: "none",
              opacity: local > 125 ? 0 : 1,
            }}
          >
            <path
              d="M90 8 C154 6, 174 68, 170 156 C166 244, 148 302, 90 300 C28 298, 10 232, 14 150 C18 66, 32 10, 96 8"
              stroke="#EF4444"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="920"
              strokeDashoffset={920 * (1 - markerProgress)}
            />
          </svg>
        </div>

        {local >= 135 && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "52%",
              transform: `translate(-50%, -50%) rotate(-5deg) scale(${savedPop})`,
              padding: "16px 36px",
              borderRadius: 18,
              background: "#C3FF2D",
              color: "#0F172A",
              fontSize: 40,
              fontWeight: 900,
              border: "3px solid #0F172A",
              boxShadow: "0 20px 48px rgba(0, 0, 0, 0.28)",
            }}
          >
            {savedStampText}
          </div>
        )}
      </div>
    );
  }

  if (variant === "bill_summary") {
    const totalFee = fees.reduce((acc, f) => acc + f.amount, 0);
    let running = itemTotal;
    fees.forEach((f, idx) => {
      const p = interpolate(local, [28 + idx * 24, 48 + idx * 24], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      running += Math.round(f.amount * p);
    });
    const extraPct = Math.round((totalFee / Math.max(1, itemTotal)) * 100);
    const stickerPop = spring({ frame: Math.max(0, local - 92), fps, config: { damping: 12, stiffness: 190 } });

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "rgba(255, 255, 255, 0.96)",
          borderRadius: 28,
          padding: "24px 32px",
          fontFamily: fontStack,
          boxShadow: "0 24px 60px rgba(15, 23, 42, 0.22)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            paddingBottom: 14,
            borderBottom: "1.5px solid #E2E8F0",
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 900, color: "#0F172A" }}>← Checkout · 1:12 AM</span>
          <span style={{ fontSize: 18, fontWeight: 800, color: "#DC2626", background: "#FEE2E2", padding: "6px 14px", borderRadius: 10 }}>
            LATE NIGHT
          </span>
        </div>

        <div style={{ flex: 1, paddingTop: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 700, color: "#334155", padding: "12px 14px" }}>
            <span>{itemName}</span>
            <strong style={{ color: "#0F172A" }}>₹{itemTotal}</strong>
          </div>

          {fees.map((f, idx) => {
            const hl = interpolate(local, [28 + idx * 24, 52 + idx * 24], [0, 100], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <div
                key={f.label}
                style={{
                  position: "relative",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#0F172A",
                  padding: "14px 14px",
                  marginTop: 10,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: `${hl}%`,
                    background: f.highlightColor ?? "#FDE047",
                    opacity: 0.72,
                    zIndex: 0,
                  }}
                />
                <span style={{ position: "relative", zIndex: 1 }}>{f.label}</span>
                <strong style={{ position: "relative", zIndex: 1, color: "#DC2626" }}>+₹{f.amount}</strong>
              </div>
            );
          })}
        </div>

        <div
          style={{
            borderTop: "2px dashed #CBD5E1",
            paddingTop: 18,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ fontSize: 30, fontWeight: 900, color: "#0F172A" }}>To Pay</span>
          {local >= 92 && (
            <span
              style={{
                padding: "8px 20px",
                borderRadius: 14,
                background: "#FF3B5C",
                color: "#FFFFFF",
                fontSize: 24,
                fontWeight: 900,
                transform: `rotate(-4deg) scale(${stickerPop})`,
              }}
            >
              +{extraPct}% EXTRA FEES
            </span>
          )}
          <span style={{ fontSize: 52, fontWeight: 900, color: "#DC2626", fontVariantNumeric: "tabular-nums" }}>
            ₹{running}
          </span>
        </div>
      </div>
    );
  }

  // variant === "trial_flip_card"
  const flipProgress = spring({
    frame: Math.max(0, local - flipAtFrame),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const rotY = interpolate(flipProgress, [0, 1], [0, 180]);

  return (
    <div style={{ width: 880, height: 180, perspective: 1200, fontFamily: fontStack }}>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          transformStyle: "preserve-3d",
          transform: `rotateY(${rotY}deg)`,
        }}
      >
        {/* Front Face: DAY 1 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            borderRadius: 28,
            background: "rgba(255, 255, 255, 0.94)",
            backdropFilter: "blur(22px)",
            padding: "24px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 20px 50px rgba(0,0,0,0.28)",
          }}
        >
          <span style={{ fontSize: 48, fontWeight: 900, color: "#0F172A", letterSpacing: "-0.04em" }}>DAY 1</span>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: "#15803D" }}>{trialAmountLabel}</div>
            <div style={{ fontSize: 21, fontWeight: 700, color: "#64748B" }}>AutoPay mandate set up</div>
          </div>
        </div>

        {/* Back Face: DAY 8 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            borderRadius: 28,
            background: "rgba(255, 241, 242, 0.96)",
            border: "3px solid #FF3B5C",
            padding: "24px 36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 20px 50px rgba(255,59,92,0.32)",
          }}
        >
          <span style={{ fontSize: 48, fontWeight: 900, color: "#DC2626", letterSpacing: "-0.04em" }}>DAY 8</span>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: "#0F172A" }}>{chargedAmountLabel}</div>
            <div style={{ fontSize: 21, fontWeight: 800, color: "#DC2626" }}>CANCEL DAY 1 TO DODGE THIS</div>
          </div>
        </div>
      </div>
    </div>
  );
};
