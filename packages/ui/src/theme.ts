import { Platform } from 'react-native';

export const C = {
  green: '#99C353',
  greenDark: '#4A7A1E',
  greenSoft: '#EEF5E1',
  greenGlow: 'rgba(153,195,83,0.35)',
  grey: '#666666',
  ink: '#14161A',
  ink2: '#1C1F24',
  ink3: '#262A31',
  night: '#0D0F12',
  paper: '#F6F5F0',
  card: '#FFFFFF',
  line: '#E2DFD4',
  lineDark: '#2C3037',
  muted: '#5B5F66',
  mutedDark: '#9AA0A8',
  white: '#FFFFFF',
  red: '#D64545',
  redSoft: '#FBEAEA',
  amber: '#E0A526',
  amberSoft: '#FCF3DD',
  blue: '#3C7DD9',
  blueSoft: '#E6EFFB',
};

export const F = {
  display: 'SpaceGrotesk_700Bold',
  heading: 'SpaceGrotesk_600SemiBold',
  headingMed: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMed: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  wordmark: 'Arvo_700Bold',
};

export const R = { xs: 8, sm: 12, md: 16, lg: 22, xl: 28, pill: 999 };
export const S = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };

export const shadow = (level: 1 | 2 | 3 = 1, color = '#14161A') =>
  Platform.select({
    web: { boxShadow: [`0 1px 2px ${color}14, 0 2px 8px ${color}10`, `0 6px 18px ${color}1c, 0 2px 4px ${color}10`, `0 18px 40px ${color}2e, 0 4px 10px ${color}14`][level - 1] } as object,
    default: { shadowColor: color, shadowOpacity: [0.06, 0.1, 0.18][level - 1], shadowRadius: [6, 14, 28][level - 1], shadowOffset: { width: 0, height: [2, 6, 14][level - 1] }, elevation: [2, 5, 10][level - 1] },
  });

export const glow = (color = C.green, size = 18) =>
  Platform.select({
    web: { boxShadow: `0 0 ${size}px ${color}88, 0 0 ${size * 2}px ${color}33` } as object,
    default: { shadowColor: color, shadowOpacity: 0.7, shadowRadius: size, shadowOffset: { width: 0, height: 0 }, elevation: 8 },
  });

export const PRODUCT_COLORS = {
  shared: { bg: '#EEF5E1', fg: '#4A7A1E', solid: '#99C353' },
  solo: { bg: '#E8E6F8', fg: '#4B3FA8', solid: '#7B6FE0' },
  static: { bg: '#FCF3DD', fg: '#8A5B00', solid: '#E0A526' },
  classified: { bg: '#E6EFFB', fg: '#1F5BB0', solid: '#3C7DD9' },
} as const;
