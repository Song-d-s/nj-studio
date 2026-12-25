// NJ Studio OS v10.0 ("Director Engine") - Visual Design Tokens

export type DirectorThemeId =
  | 'apple_director'
  | 'vice_neon'
  | 'obsidian_editorial'
  | 'zeroday_dossier';

export interface DirectorThemeTokens {
  id: DirectorThemeId;
  label: string;
  bgPrimary: string;
  bgElevated: string;
  surfaceGlass: string;
  surfaceBorder: string;
  textPrimary: string;
  textSecondary: string;
  accentPrimary: string;
  accentSecondary: string;
  dangerAccent: string;
  plateDefault: string;
  fontDisplay: string;
  fontBody: string;
  fontMono: string;
  topScrimOpacity: 0;
  bottomScrimOpacity: 0;
  vignetteOpacity: number; // strictly <= 0.08
}

export const CLEAN_FRAME_LOCK = {
  topScrimOpacity: 0,
  bottomScrimOpacity: 0,
  maxVignetteOpacity: 0.08,
  allowEditorialTopBar: false,
  allowSlashDividers: false,
  allowEpisodeBadges: false,
} as const;

export const DIRECTOR_EASING = {
  exponentialOutCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
  whipInOutCss: 'cubic-bezier(0.76, 0, 0.24, 1)',
  /** Smooth exponential ease-out matching cubic-bezier(0.16, 1, 0.3, 1) */
  exponentialOut: (t: number): number => {
    const clamped = Math.max(0, Math.min(1, t));
    return clamped === 1 ? 1 : 1 - Math.pow(2, -10 * clamped);
  },
  /** Fast whip S-curve for 3D whip-pan transitions */
  whipInOut: (t: number): number => {
    const c = Math.max(0, Math.min(1, t));
    return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
  },
} as const;

export const DIRECTOR_THEMES: Record<DirectorThemeId, DirectorThemeTokens> = {
  apple_director: {
    id: 'apple_director',
    label: 'Apple Director',
    bgPrimary: '#060A14',
    bgElevated: '#0E1526',
    surfaceGlass: 'rgba(255, 255, 255, 0.14)',
    surfaceBorder: 'rgba(255, 255, 255, 0.32)',
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    accentPrimary: '#0A84FF',
    accentSecondary: '#64D2FF',
    dangerAccent: '#FF3B30',
    plateDefault: 'plates/director_apple_silk_cobalt_16x9.png',
    fontDisplay: '"Inter", "Space Grotesk", sans-serif',
    fontBody: '"Inter", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    topScrimOpacity: 0,
    bottomScrimOpacity: 0,
    vignetteOpacity: 0.06,
  },
  vice_neon: {
    id: 'vice_neon',
    label: 'Vice Neon',
    bgPrimary: '#07060F',
    bgElevated: '#120F24',
    surfaceGlass: 'rgba(18, 15, 36, 0.72)',
    surfaceBorder: 'rgba(0, 240, 255, 0.38)',
    textPrimary: '#FFFFFF',
    textSecondary: '#B8C4E0',
    accentPrimary: '#FF2A85',
    accentSecondary: '#00F0FF',
    dangerAccent: '#FF2A55',
    plateDefault: 'plates/rulebreak_night_plaza_9x16.png',
    fontDisplay: '"Montserrat", "Anton", sans-serif',
    fontBody: '"Inter", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    topScrimOpacity: 0,
    bottomScrimOpacity: 0,
    vignetteOpacity: 0.08,
  },
  obsidian_editorial: {
    id: 'obsidian_editorial',
    label: 'Obsidian Editorial',
    bgPrimary: '#07080B',
    bgElevated: '#11131A',
    surfaceGlass: 'rgba(20, 22, 30, 0.74)',
    surfaceBorder: 'rgba(234, 179, 8, 0.34)',
    textPrimary: '#F5F4EF',
    textSecondary: '#A8A29E',
    accentPrimary: '#EAB308',
    accentSecondary: '#38BDF8',
    dangerAccent: '#EF4444',
    plateDefault: 'plates/director_apple_silk_gold_16x9.png',
    fontDisplay: '"Playfair Display", "Instrument Serif", serif',
    fontBody: '"Inter", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    topScrimOpacity: 0,
    bottomScrimOpacity: 0,
    vignetteOpacity: 0.07,
  },
  zeroday_dossier: {
    id: 'zeroday_dossier',
    label: 'ZeroDay Dossier',
    bgPrimary: '#0B0D10',
    bgElevated: '#161A20',
    surfaceGlass: 'rgba(22, 26, 32, 0.82)',
    surfaceBorder: 'rgba(237, 232, 220, 0.24)',
    textPrimary: '#EDE8DC',
    textSecondary: '#9CA3AF',
    accentPrimary: '#FF3B30',
    accentSecondary: '#FFD43B',
    dangerAccent: '#FF2A55',
    plateDefault: 'plates/zeroday_evidence_desk_16x9.png',
    fontDisplay: '"Anton", "Montserrat", sans-serif',
    fontBody: '"Inter", sans-serif',
    fontMono: '"JetBrains Mono", monospace',
    topScrimOpacity: 0,
    bottomScrimOpacity: 0,
    vignetteOpacity: 0.08,
  },
};

export function getDirectorTheme(themeId: DirectorThemeId = 'apple_director'): DirectorThemeTokens {
  return DIRECTOR_THEMES[themeId] ?? DIRECTOR_THEMES.apple_director;
}
