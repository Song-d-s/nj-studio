import React from 'react';

export interface StylizedUIScreenProps {
  /** Title of the settings screen */
  title?: string;
  /** Active toggled state for Search Engine row (default false) */
  isToggled?: boolean;
  /** Whether 2.5D perspective tilt is enabled (perspective(1100px) rotateX(10deg) rotateY(-8deg)) */
  tilt25D?: boolean;
  /** Index of focused row (0-3), dims others if set */
  focusedRowIndex?: number | null;
  /** Button scale override for click depression (e.g. 0.92) */
  buttonScale?: number;
  style?: React.CSSProperties;
}

export const StylizedUIScreen: React.FC<StylizedUIScreenProps> = ({
  title = 'Settings • Search Preferences',
  isToggled = false,
  tilt25D = true,
  focusedRowIndex = null,
  buttonScale = 1.0,
  style,
}) => {
  const tiltTransform = tilt25D
    ? 'perspective(1100px) rotateX(10deg) rotateY(-8deg)'
    : 'none';

  const rows = [
    {
      id: 0,
      icon: '🌐',
      label: 'Default Browser App',
      value: 'Safari (System)',
      isTarget: false,
    },
    {
      id: 1,
      icon: '🔍',
      label: 'Default Search Engine',
      value: isToggled ? 'DuckDuckGo ✓' : 'Google',
      subtext: isToggled ? 'User Took Back Default' : '$26.3B Default Deal',
      isTarget: true,
    },
    {
      id: 2,
      icon: '🔐',
      label: 'Auto-Fill Passwords',
      value: 'iCloud Keychain',
      isTarget: false,
    },
    {
      id: 3,
      icon: '🛡️',
      label: 'Prevent Cross-Site Tracking',
      value: 'Enabled',
      isTarget: false,
    },
  ];

  return (
    <div
      style={{
        transform: tiltTransform,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.3s ease-out',
        width: '100%',
        maxWidth: 720,
        margin: '0 auto',
        ...style,
      }}
    >
      {/* Device / Mockup Card Container */}
      <div
        style={{
          borderRadius: 24,
          backgroundColor: '#0c0e14',
          border: '1.5px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 10px 24px rgba(0,0,0,0.34), 0 28px 64px rgba(0,0,0,0.52)',
          overflow: 'hidden',
          fontFamily: 'Inter, sans-serif',
        }}
      >
        {/* Safari / iOS Header Bar */}
        <div
          style={{
            padding: '16px 20px',
            backgroundColor: '#131722',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#ff5f56' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#27c93f' }} />
          </div>

          {/* URL Pill */}
          <div
            style={{
              padding: '4px 16px',
              borderRadius: 20,
              backgroundColor: 'rgba(0,0,0,0.45)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#94a3b8',
              fontSize: 12,
              fontFamily: 'JetBrains Mono, monospace',
            }}
          >
            🔒 court-records.gov/unsealed/3010
          </div>

          <div style={{ width: 48 }} />
        </div>

        {/* Title */}
        <div style={{ padding: '16px 24px 8px 24px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#d4af37', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {title}
          </div>
        </div>

        {/* 4 Clean Mobile-Readable Settings Rows */}
        <div style={{ padding: '8px 16px 24px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rows.map((r) => {
            const isDimmed = focusedRowIndex !== null && focusedRowIndex !== r.id;
            return (
              <div
                key={r.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderRadius: 14,
                  backgroundColor: r.isTarget && isToggled ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                  border: r.isTarget && isToggled ? '1.5px solid #10b981' : '1px solid rgba(255, 255, 255, 0.08)',
                  opacity: isDimmed ? 0.24 : 1.0,
                  filter: isDimmed ? 'blur(2px)' : 'none',
                  transition: 'opacity 0.25s ease, filter 0.25s ease, background-color 0.25s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontSize: 20 }}>{r.icon}</span>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#f1f5f9' }}>{r.label}</div>
                    {r.subtext && (
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 500,
                          color: isToggled ? '#34d399' : '#f87171',
                          marginTop: 2,
                        }}
                      >
                        {r.subtext}
                      </div>
                    )}
                  </div>
                </div>

                {r.isTarget ? (
                  <div
                    style={{
                      padding: '8px 18px',
                      borderRadius: 10,
                      backgroundColor: isToggled ? '#10b981' : '#e63946',
                      color: '#ffffff',
                      fontSize: 14,
                      fontWeight: 700,
                      boxShadow: isToggled
                        ? '0 4px 14px rgba(16, 185, 129, 0.35)'
                        : '0 4px 14px rgba(230, 57, 70, 0.35)',
                      transform: `scale(${r.id === 1 ? buttonScale : 1})`,
                      transition: 'background-color 0.2s ease, transform 0.1s ease',
                    }}
                  >
                    {r.value}
                  </div>
                ) : (
                  <div style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>
                    {r.value}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

