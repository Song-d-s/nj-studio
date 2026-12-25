import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import masterCatalog from '../../../assets/master_asset_catalog.json';

interface CatalogItem {
  key: string;
  name: string;
  path: string;
}

const charactersList = (masterCatalog?.characters ?? []) as CatalogItem[];
const lottieList = (masterCatalog?.lottie ?? []) as CatalogItem[];
const overlaysList = (masterCatalog?.overlays ?? []) as CatalogItem[];
const texturesList = (masterCatalog?.textures ?? []) as CatalogItem[];

function findMatch(items: CatalogItem[], query: string, secondary?: string): CatalogItem | undefined {
  const q = query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
  const s = secondary?.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_');
  if (s) {
    const exactBoth = items.find((i) => i.key.includes(q) && i.key.includes(s));
    if (exactBoth) return exactBoth;
  }
  return items.find((i) => i.key === q) ?? items.find((i) => i.key.includes(q));
}

export interface CharacterLayerProps {
  name: string;
  pose?: string;
  tactile12fps?: boolean;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

export const CharacterLayer: React.FC<CharacterLayerProps> = ({
  name,
  pose,
  tactile12fps = true,
  width = 480,
  height = 680,
  style,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.max(1, Math.round(fps / 12));
  const frame = tactile12fps ? Math.floor(rawFrame / step) * step : rawFrame;

  const bobY = Math.sin(frame * 0.08) * 6;
  const breathScale = 1 + Math.sin(frame * 0.06) * 0.014;
  const match = findMatch(charactersList, name, pose);

  if (!match) {
    return (
      <div
        style={{
          width,
          height,
          borderRadius: 32,
          border: '1px solid rgba(255,255,255,0.22)',
          background: 'radial-gradient(circle at 50% 35%, rgba(100,210,255,0.24), rgba(10,14,26,0.75))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#E2E8F0',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 700,
          fontSize: 22,
          transform: `translateY(${bobY.toFixed(1)}px) scale(${breathScale.toFixed(4)})`,
          filter: 'drop-shadow(0 28px 42px rgba(0,0,0,0.55))',
          ...style,
        }}
      >
        {name}
      </div>
    );
  }

  return (
    <Img
      src={staticFile(match.path)}
      alt={name}
      style={{
        width,
        height,
        objectFit: 'contain',
        transform: `translateY(${bobY.toFixed(1)}px) scale(${breathScale.toFixed(4)})`,
        filter: 'drop-shadow(0 28px 42px rgba(0,0,0,0.55))',
        ...style,
      }}
    />
  );
};

export interface LottieLayerProps {
  name: string;
  speed?: number;
  style?: React.CSSProperties;
}

interface LottieJsonMeta {
  nm?: string;
  fr?: number;
  op?: number;
}

export const LottieLayer: React.FC<LottieLayerProps> = ({ name, speed = 1, style }) => {
  const frame = useCurrentFrame();
  const match = findMatch(lottieList, name);
  const [meta, setMeta] = React.useState<LottieJsonMeta | null>(null);

  React.useEffect(() => {
    if (!match) return;
    let cancelled = false;
    fetch(staticFile(match.path))
      .then((r) => r.json())
      .then((data: LottieJsonMeta) => {
        if (!cancelled) setMeta(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [match]);

  if (!match) {
    return null;
  }

  const pulse = 0.92 + 0.08 * Math.sin(frame * 0.14 * speed);
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transform: `scale(${pulse.toFixed(3)})`,
        color: '#E2E8F0',
        fontFamily: 'Inter, sans-serif',
        fontSize: 16,
        fontWeight: 600,
        ...style,
      }}
      data-lottie-name={meta?.nm ?? match.name}
    />
  );
};

export interface StudioOverlayLayerProps {
  name: string;
  blendMode?: React.CSSProperties['mixBlendMode'];
  opacity?: number;
}

export const StudioOverlayLayer: React.FC<StudioOverlayLayerProps> = ({
  name,
  blendMode = 'screen',
  opacity = 0.3,
}) => {
  const match = findMatch(overlaysList, name) ?? findMatch(texturesList, name);
  if (!match) return null;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <Img
        src={staticFile(match.path)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          mixBlendMode: blendMode,
          opacity,
        }}
      />
    </AbsoluteFill>
  );
};
