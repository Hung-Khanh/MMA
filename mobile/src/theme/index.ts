// Design Tokens – Vaporwave / Cyberpunk 80s
export const Colors = {
  void: '#090014',
  magenta: '#FF00FF',
  cyan: '#00FFFF',
  orange: '#FF9900',
  surface: 'rgba(26,16,60,0.85)',
  surfaceSolid: '#1A103C',
  neonPink: '#FF2FC8',
  neonBlue: '#00D4FF',
  dimCyan: '#0A5A5F',
  dimMagenta: '#4A0060',
  white: '#FFFFFF',
  gray: '#8888AA',
  darkGray: '#33224A',
  error: '#FF3333',
  success: '#00FF88',
} as const;

export const Fonts = {
  orbitron: 'Orbitron_400Regular',
  orbitronBold: 'Orbitron_700Bold',
  shareTech: 'ShareTechMono_400Regular',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Shadows = {
  magenta: {
    shadowColor: '#FF00FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 12,
  },
  cyan: {
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 12,
  },
  orange: {
    shadowColor: '#FF9900',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 10,
  },
  subtle: {
    shadowColor: '#00FFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
} as const;

export const BorderRadius = {
  none: 0,
  sm: 2,
} as const;

export const Typography = {
  h1: { fontFamily: Fonts.orbitronBold, fontSize: 28, color: Colors.cyan, letterSpacing: 3 },
  h2: { fontFamily: Fonts.orbitronBold, fontSize: 20, color: Colors.magenta, letterSpacing: 2 },
  h3: { fontFamily: Fonts.orbitron, fontSize: 16, color: Colors.cyan, letterSpacing: 1.5 },
  body: { fontFamily: Fonts.shareTech, fontSize: 14, color: Colors.white },
  bodySmall: { fontFamily: Fonts.shareTech, fontSize: 12, color: Colors.gray },
  label: { fontFamily: Fonts.shareTech, fontSize: 11, color: Colors.cyan, letterSpacing: 1.5 },
  mono: { fontFamily: Fonts.shareTech, fontSize: 13, color: Colors.white },
  username: { fontFamily: Fonts.shareTech, fontSize: 12, color: Colors.orange, letterSpacing: 0.5 },
} as const;

export default { Colors, Fonts, Spacing, Shadows, BorderRadius, Typography };
