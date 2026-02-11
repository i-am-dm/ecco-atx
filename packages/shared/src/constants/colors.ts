export const COLORS = {
  background: {
    base: '#0A0E17',
    surface1: '#111827',
    surface2: '#1F2937',
  },
  text: {
    primary: '#F9FAFB',
    secondary: 'rgba(249, 250, 251, 0.6)',
    tertiary: 'rgba(249, 250, 251, 0.35)',
  },
  accent: {
    primary: '#3B82F6',
    fire: '#FF6B35',
    success: '#10B981',
  },
} as const;

export const HEX_COLOR_RAMP = [
  [26, 26, 46],     // #1a1a2e - blends with map
  [22, 33, 62],     // #16213e - low
  [15, 52, 96],     // #0f3460 - medium-low
  [59, 130, 246],   // #3B82F6 - medium
  [139, 92, 246],   // #8B5CF6 - medium-high
  [217, 70, 239],   // #D946EF - high
  [240, 171, 252],  // #F0ABFC - very high
] as const;
