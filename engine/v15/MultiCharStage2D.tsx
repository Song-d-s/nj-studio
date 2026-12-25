import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export type PuppetExpression = 'neutral' | 'happy' | 'shock' | 'angry' | 'idea';

export interface PuppetPose {
  headTiltDeg?: number;
  leftArmDeg?: number;
  rightArmDeg?: number;
  bodyLeanDeg?: number;
  bouncePx?: number;
}

export interface StickPuppetRig2DProps {
  name: string;
  accentColor?: string;
  expression?: PuppetExpression;
  isSpeaking?: boolean;
  scale?: number;
  facing?: 'left' | 'right';
  pose?: PuppetPose;
  speechText?: string;
}

const EXPRESSION_BADGE_MAP: Record<Exclude<PuppetExpression, 'neutral'>, string> = {
  happy: 'assets/v15_assets/svgs/expr_happy.svg',
  shock: 'assets/v15_assets/svgs/expr_shock.svg',
  angry: 'assets/v15_assets/svgs/expr_angry.svg',
  idea: 'assets/v15_assets/svgs/expr_idea.svg',
};

/**
 * Articulated 2D vector puppet rig with deterministic frame-driven talk bounce,
 * squash-and-stretch, limb rotation, expression badges, and speech bubble.
 */
export const StickPuppetRig2D: React.FC<StickPuppetRig2DProps> = ({
  name,
  accentColor = '#38bdf8',
  expression = 'neutral',
  isSpeaking = false,
  scale = 1,
  facing = 'right',
  pose,
  speechText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const talkPhase = isSpeaking ? Math.sin((frame / fps) * 20) : Math.sin((frame / fps) * 2.4) * 0.2;
  const talkBounceY = isSpeaking ? -Math.abs(talkPhase) * 9 : talkPhase * 2;
  const squashX = isSpeaking ? 1 + Math.abs(talkPhase) * 0.045 : 1;
  const stretchY = isSpeaking ? 1 - Math.abs(talkPhase) * 0.035 : 1;

  const headTilt = (pose?.headTiltDeg ?? 0) + (isSpeaking ? talkPhase * 4.5 : talkPhase * 1.5);
  const leftArm = (pose?.leftArmDeg ?? -28) + (isSpeaking ? talkPhase * 18 : 0);
  const rightArm = (pose?.rightArmDeg ?? 32) + (isSpeaking ? -talkPhase * 22 : 0);
  const bodyLean = pose?.bodyLeanDeg ?? 0;
  const extraBounce = pose?.bouncePx ?? 0;
  const flipX = facing === 'left' ? -1 : 1;

  const mouthOpen = isSpeaking ? 4 + Math.abs(talkPhase) * 9 : 2;
  const badgePath = expression !== 'neutral' ? EXPRESSION_BADGE_MAP[expression] : null;

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        transform: `translateY(${talkBounceY + extraBounce}px) scale(${scale})`,
        transformOrigin: 'bottom center',
      }}
    >
      {speechText && isSpeaking ? (
        <div
          style={{
            marginBottom: 14,
            maxWidth: 320,
            padding: '12px 18px',
            borderRadius: 16,
            backgroundColor: 'rgba(15, 23, 42, 0.92)',
            border: `2px solid ${accentColor}`,
            color: '#f8fafc',
            fontSize: 22,
            fontWeight: 700,
            lineHeight: 1.25,
            textAlign: 'center',
            boxShadow: '0 10px 28px rgba(0, 0, 0, 0.45)',
          }}
        >
          {speechText}
        </div>
      ) : null}

      <div
        style={{
          position: 'relative',
          transform: `scaleX(${flipX * squashX}) scaleY(${stretchY}) rotate(${bodyLean}deg)`,
          transformOrigin: 'bottom center',
        }}
      >
        {badgePath ? (
          <div
            style={{
              position: 'absolute',
              top: -22,
              right: -24,
              width: 54,
              height: 54,
              transform: `scaleX(${flipX})`,
            }}
          >
            <Img
              src={staticFile(badgePath)}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
        ) : null}

        <svg width={200} height={280} viewBox="0 0 200 280" fill="none">
          {/* Torso */}
          <line
            x1={100}
            y1={102}
            x2={100}
            y2={198}
            stroke="#f8fafc"
            strokeWidth={11}
            strokeLinecap="round"
          />
          {/* Accent tie / chest badge */}
          <polygon points="100,114 91,148 100,162 109,148" fill={accentColor} />

          {/* Left Arm */}
          <g transform={`translate(100, 120) rotate(${leftArm})`}>
            <line
              x1={0}
              y1={0}
              x2={-48}
              y2={42}
              stroke="#f8fafc"
              strokeWidth={10}
              strokeLinecap="round"
            />
            <circle cx={-48} cy={42} r={8} fill={accentColor} />
          </g>

          {/* Right Arm */}
          <g transform={`translate(100, 120) rotate(${rightArm})`}>
            <line
              x1={0}
              y1={0}
              x2={52}
              y2={36}
              stroke="#f8fafc"
              strokeWidth={10}
              strokeLinecap="round"
            />
            <circle cx={52} cy={36} r={8} fill={accentColor} />
          </g>

          {/* Legs */}
          <line
            x1={100}
            y1={198}
            x2={74}
            y2={266}
            stroke="#f8fafc"
            strokeWidth={11}
            strokeLinecap="round"
          />
          <line
            x1={100}
            y1={198}
            x2={126}
            y2={266}
            stroke="#f8fafc"
            strokeWidth={11}
            strokeLinecap="round"
          />

          {/* Head */}
          <g transform={`translate(100, 62) rotate(${headTilt})`}>
            <circle cx={0} cy={0} r={38} fill="#0f172a" stroke="#f8fafc" strokeWidth={8} />
            <circle cx={-12} cy={-6} r={5} fill="#f8fafc" />
            <circle cx={14} cy={-6} r={5} fill="#f8fafc" />
            {expression === 'angry' ? (
              <>
                <line x1={-20} y1={-17} x2={-5} y2={-12} stroke="#ef4444" strokeWidth={4} strokeLinecap="round" />
                <line x1={22} y1={-17} x2={7} y2={-12} stroke="#ef4444" strokeWidth={4} strokeLinecap="round" />
              </>
            ) : null}
            <ellipse cx={2} cy={14} rx={11} ry={mouthOpen} fill={accentColor} />
          </g>
        </svg>
      </div>

      <div
        style={{
          marginTop: 6,
          padding: '4px 14px',
          borderRadius: 999,
          backgroundColor: isSpeaking ? accentColor : 'rgba(15, 23, 42, 0.85)',
          color: isSpeaking ? '#020617' : '#cbd5e1',
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        }}
      >
        {name}
      </div>
    </div>
  );
};

export interface StageCharacterSpec {
  id: string;
  name: string;
  accentColor: string;
  slotIndex: number;
  facing?: 'left' | 'right';
  expression?: PuppetExpression;
  pose?: PuppetPose;
  avatarSrc?: string;
}

export interface StageBeatCue {
  startFrame: number;
  endFrame: number;
  speakerId: string;
  speechText?: string;
  expressionOverride?: PuppetExpression;
  cameraZoom?: number;
}

export interface MultiCharDirectorStageProps {
  characters: StageCharacterSpec[];
  cues: StageBeatCue[];
  floorColor?: string;
  dimInactiveOpacity?: number;
  stageTitle?: string;
}

/**
 * Multi-character 2D director stage supporting 2 to 5 simultaneous characters
 * with active-speaker spotlight, automatic camera pan/zoom, inactive dimming,
 * and cue-synced expression/dialogue switching.
 */
export const MultiCharDirectorStage: React.FC<MultiCharDirectorStageProps> = ({
  characters,
  cues,
  floorColor = '#1e293b',
  dimInactiveOpacity = 0.48,
  stageTitle,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const count = Math.max(1, Math.min(5, characters.length));
  const activeCue = cues.find((c) => frame >= c.startFrame && frame < c.endFrame) ?? null;
  const activeSpeakerId = activeCue?.speakerId ?? null;

  const activeCharIndex = activeSpeakerId
    ? characters.findIndex((c) => c.id === activeSpeakerId)
    : -1;

  const targetZoom = activeCue?.cameraZoom ?? (activeCharIndex >= 0 ? 1.12 : 1.0);
  const cueLocalFrame = activeCue ? Math.max(0, frame - activeCue.startFrame) : 0;
  const focusSpring = spring({
    frame: cueLocalFrame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.9 },
  });

  const currentZoom = interpolate(focusSpring, [0, 1], [1.0, targetZoom], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const normalizedSlotOffset =
    activeCharIndex >= 0 && count > 1
      ? (activeCharIndex / (count - 1) - 0.5) * -180
      : 0;
  const panX = interpolate(focusSpring, [0, 1], [0, normalizedSlotOffset], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isVertical = height > width;
  const charScale = isVertical
    ? count >= 4
      ? 0.72
      : 0.88
    : count >= 4
      ? 0.92
      : 1.08;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#020617',
        overflow: 'hidden',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      {/* Subtle studio radial backdrop */}
      <Img
        src={staticFile('assets/v15_assets/studio_spotlight_radial.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.55,
        }}
      />

      {/* Stage camera container */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${panX}px) scale(${currentZoom})`,
          transformOrigin: 'center 62%',
        }}
      >
        {/* Floor horizon */}
        <div
          style={{
            position: 'absolute',
            left: '-10%',
            right: '-10%',
            bottom: 0,
            height: isVertical ? '30%' : '26%',
            background: `linear-gradient(180deg, ${floorColor} 0%, #020617 100%)`,
            borderTop: '2px solid rgba(148, 163, 184, 0.25)',
          }}
        />

        {/* Character row */}
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 36 : 96,
            right: isVertical ? 36 : 96,
            bottom: isVertical ? '25%' : '18%',
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-around',
            alignItems: 'flex-end',
            gap: 16,
          }}
        >
          {characters.slice(0, 5).map((char) => {
            const isSpeaking = char.id === activeSpeakerId;
            const expression =
              isSpeaking && activeCue?.expressionOverride
                ? activeCue.expressionOverride
                : char.expression ?? 'neutral';

            return (
              <div
                key={char.id}
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: activeSpeakerId ? (isSpeaking ? 1 : dimInactiveOpacity) : 1,
                  transform: `translateY(${isSpeaking ? -14 : 0}px) scale(${isSpeaking ? 1.06 : 0.96})`,
                }}
              >
                {isSpeaking ? (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: -14,
                      width: 190,
                      height: 36,
                      borderRadius: '50%',
                      background: `radial-gradient(circle, ${char.accentColor}66 0%, transparent 72%)`,
                    }}
                  />
                ) : null}

                {char.avatarSrc ? (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                    }}
                  >
                    {isSpeaking && activeCue?.speechText ? (
                      <div
                        style={{
                          marginBottom: 14,
                          maxWidth: 300,
                          padding: '10px 16px',
                          borderRadius: 14,
                          backgroundColor: 'rgba(15, 23, 42, 0.92)',
                          border: `2px solid ${char.accentColor}`,
                          color: '#f8fafc',
                          fontSize: 20,
                          fontWeight: 700,
                          textAlign: 'center',
                        }}
                      >
                        {activeCue.speechText}
                      </div>
                    ) : null}
                    <Img
                      src={char.avatarSrc}
                      style={{
                        width: 210 * charScale,
                        height: 260 * charScale,
                        objectFit: 'contain',
                        filter: isSpeaking ? 'none' : 'grayscale(25%)',
                      }}
                    />
                    <div
                      style={{
                        marginTop: 8,
                        padding: '4px 14px',
                        borderRadius: 999,
                        backgroundColor: isSpeaking ? char.accentColor : 'rgba(15, 23, 42, 0.85)',
                        color: isSpeaking ? '#020617' : '#cbd5e1',
                        fontSize: 18,
                        fontWeight: 800,
                      }}
                    >
                      {char.name}
                    </div>
                  </div>
                ) : (
                  <StickPuppetRig2D
                    name={char.name}
                    accentColor={char.accentColor}
                    expression={expression}
                    isSpeaking={isSpeaking}
                    scale={charScale}
                    facing={char.facing}
                    pose={char.pose}
                    speechText={isSpeaking ? activeCue?.speechText : undefined}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {stageTitle ? (
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 140 : 44,
            left: 56,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: 'rgba(15, 23, 42, 0.82)',
            border: '1px solid rgba(148, 163, 184, 0.35)',
            color: '#f8fafc',
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {stageTitle}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
