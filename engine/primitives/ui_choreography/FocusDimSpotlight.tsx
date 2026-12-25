import React from 'react';

export interface FocusDimSpotlightProps {
  /** Index of target row that remains 100% focused */
  activeRowIndex: number;
  /** Current index of this specific child row */
  rowIndex: number;
  /** Dim opacity (default 0.24) */
  dimOpacity?: number;
  /** Blur radius for dimmed rows (default 2px) */
  blurPx?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * FocusDimSpotlight:
 * Dims non-target UI rows to 24% opacity & 2px blur when cursor lands on target row.
 */
export const FocusDimSpotlight: React.FC<FocusDimSpotlightProps> = ({
  activeRowIndex,
  rowIndex,
  dimOpacity = 0.24,
  blurPx = 2,
  children,
  style,
}) => {
  const isTarget = activeRowIndex === rowIndex;

  return (
    <div
      style={{
        opacity: isTarget ? 1.0 : dimOpacity,
        filter: isTarget ? 'none' : `blur(${blurPx}px)`,
        transition: 'opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1), filter 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

