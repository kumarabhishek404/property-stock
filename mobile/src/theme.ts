export const colors = {
  ink: '#1A2E1C',
  forest: '#2F5D3A',
  mint: '#4A7C59',
  sand: '#EFE6D6',
  copper: '#B87333',
  cream: '#F7F2E8',
  white: '#FFFFFF',
  muted: '#6B7C79',
  border: '#DCCFBA',
  danger: '#B33B2A',
  success: '#1F7A4D',
  overlay: 'rgba(26, 46, 28, 0.55)',
  softShadow: 'rgba(26, 46, 28, 0.12)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 18,
  xl: 28,
} as const;

export const typography = {
  brand: {
    fontSize: 30,
    fontWeight: '800' as const,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  h1: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.ink,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: colors.ink,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.ink,
    lineHeight: 22,
  },
  bodyMuted: {
    fontSize: 15,
    fontWeight: '400' as const,
    color: colors.muted,
    lineHeight: 22,
  },
  caption: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: colors.muted,
    letterSpacing: 0.2,
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.ink,
  },
};
