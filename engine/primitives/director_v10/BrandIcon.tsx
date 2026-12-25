import React from 'react';
import { Img, staticFile } from 'remotion';
import brandIconsIndex from '../../../assets/brand_icons_index.json';

export interface BrandIconProps {
  name: string;
  variant?: 'icon' | 'wordmark';
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

interface BrandEntry {
  icon?: string;
  wordmark?: string;
  wordmark_dark?: string;
  wordmark_light?: string;
}

const brandsMap = (brandIconsIndex?.brands ?? {}) as Record<string, BrandEntry>;
const byKeyMap = (brandIconsIndex?.by_key ?? {}) as Record<string, string>;

function normalizeKey(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const aliases: Record<string, string> = {
    vscode: 'visual_studio_code',
    vs_code: 'visual_studio_code',
  };
  return aliases[cleaned] ?? cleaned;
}

function resolveBrandPath(name: string, variant: 'icon' | 'wordmark'): string | null {
  const key = normalizeKey(name);

  if (variant === 'wordmark') {
    const wmKey = `${key}_wordmark`;
    if (byKeyMap[wmKey]) return byKeyMap[wmKey];
    const entry = brandsMap[key];
    if (entry?.wordmark) return entry.wordmark;
    if (entry?.wordmark_light) return entry.wordmark_light;
    if (entry?.wordmark_dark) return entry.wordmark_dark;
  }

  if (byKeyMap[key]) return byKeyMap[key];
  const entry = brandsMap[key];
  if (entry?.icon) return entry.icon;
  if (entry?.wordmark) return entry.wordmark;

  return null;
}

export const BrandIcon: React.FC<BrandIconProps> = ({
  name,
  variant = 'icon',
  size = 48,
  className,
  style,
}) => {
  const relPath = resolveBrandPath(name, variant);
  const [errored, setErrored] = React.useState(false);

  if (!relPath || errored) {
    const label = (name || '?').slice(0, 2).toUpperCase();
    return (
      <svg
        width={variant === 'wordmark' ? size * 2.4 : size}
        height={size}
        viewBox="0 0 48 48"
        className={className}
        style={{ display: 'inline-block', flexShrink: 0, ...style }}
        aria-label={name}
      >
        <rect x="2" y="2" width="44" height="44" rx="12" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
        <text
          x="24"
          y="29"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="16"
          fontWeight="700"
          fontFamily="Inter, sans-serif"
        >
          {label}
        </text>
      </svg>
    );
  }

  return (
    <Img
      src={staticFile(relPath)}
      alt={name}
      className={className}
      onError={() => setErrored(true)}
      style={{
        height: size,
        width: variant === 'wordmark' ? 'auto' : size,
        objectFit: 'contain',
        display: 'inline-block',
        flexShrink: 0,
        ...style,
      }}
    />
  );
};

export default BrandIcon;
