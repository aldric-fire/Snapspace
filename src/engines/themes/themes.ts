import { FilterId, ImageAdjustments, ThemeConfig, ThemeId, ThemeOverrides } from '@/types';

export const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  temperature: 0,
  blur: 0,
  grain: 0,
};

export const FILTER_PRESETS: Array<{
  id: FilterId;
  name: string;
  cssFilter: string;
  swatch: string;
}> = [
  { id: 'none', name: 'Original', cssFilter: 'none', swatch: 'linear-gradient(135deg,#e2e8f0,#94a3b8)' },
  { id: 'soft', name: 'Soft Peach', cssFilter: 'brightness(1.06) contrast(0.94) saturate(1.12) sepia(0.08)', swatch: 'linear-gradient(135deg,#fde2e4,#fad2e1)' },
  { id: 'vintage', name: 'Vintage', cssFilter: 'sepia(0.32) contrast(1.08) brightness(0.97) saturate(0.86)', swatch: 'linear-gradient(135deg,#d4a373,#a98467)' },
  { id: 'bw', name: 'B&W Film', cssFilter: 'grayscale(1) contrast(1.22) brightness(1.02)', swatch: 'linear-gradient(135deg,#18181b,#d4d4d8)' },
  { id: 'warm', name: 'Golden Hour', cssFilter: 'sepia(0.18) saturate(1.28) brightness(1.04) hue-rotate(-6deg)', swatch: 'linear-gradient(135deg,#fb923c,#facc15)' },
  { id: 'cool', name: 'Arctic Cool', cssFilter: 'saturate(0.92) contrast(1.06) brightness(1.02) hue-rotate(12deg)', swatch: 'linear-gradient(135deg,#38bdf8,#818cf8)' },
  { id: 'film', name: 'Kodak 400', cssFilter: 'contrast(1.14) saturate(0.92) sepia(0.16) brightness(0.98)', swatch: 'linear-gradient(135deg,#92400e,#f59e0b)' },
  { id: 'retro', name: 'Y2K Flash', cssFilter: 'contrast(1.18) saturate(1.24) brightness(1.06) hue-rotate(-4deg)', swatch: 'linear-gradient(135deg,#3b82f6,#ec4899)' },
  { id: 'high-contrast', name: 'Editorial Hi-Con', cssFilter: 'contrast(1.32) saturate(1.1) brightness(0.99)', swatch: 'linear-gradient(135deg,#0f172a,#f43f5e)' },
];

export const THEMES: Record<ThemeId, ThemeConfig> = {
  'korean-life4cuts': {
    id: 'korean-life4cuts',
    name: 'Korean Life4Cuts',
    tagline: 'Pastel Seoul Photobooth',
    description: 'Classic vertical four-cut strips with soft pastel frames, dreamy lighting, and playful kawaii stickers.',
    badge: 'Most Popular',
    defaultLayout: 'strip-4',
    defaultFilter: 'soft',
    palette: {
      background: '#FFF4F7',
      backgroundSecondary: '#FFE3EC',
      surface: '#FFFFFF',
      frame: '#FFFFFF',
      accent: '#FF6B9D',
      text: '#3A2332',
      mutedText: '#9C6B82',
      border: '#FBCFE8',
    },
    backgroundPattern: 'dots',
    frameStyle: 'minimal',
    borderRadius: 16,
    borderThickness: 12,
    spacing: 18,
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    fontDisplayName: 'Soft Rounded',
    defaultFooterText: 'LIFE4CUTS ♡ SNAPSPACE',
    decorativeOverlay: 'pastel-hearts',
    effects: {
      grain: 6,
      lightLeak: false,
      chromaticAberration: false,
      scanlines: false,
      glitch: false,
      flashBloom: true,
      timestamp: false,
      vignette: 4,
    },
    recommendedStickers: ['🎀', '🌸', '💖', '✨', '🧸', '🍓', '☁️', '🦋'],
    uiClassName: 'theme-life4cuts',
  },

  'y2k-digicam': {
    id: 'y2k-digicam',
    name: 'Y2K Digital Camera',
    tagline: '2004 Compact Digicam',
    description: 'Metallic chrome framing, punchy direct flash, glowing LCD date stamps, and subtle chromatic bloom.',
    badge: 'Retro Digital',
    defaultLayout: 'grid-2x2',
    defaultFilter: 'retro',
    palette: {
      background: '#D9E2EC',
      backgroundSecondary: '#9FB3C8',
      surface: '#F0F4F8',
      frame: '#E2E8F0',
      accent: '#2563EB',
      text: '#0F172A',
      mutedText: '#475569',
      border: '#94A3B8',
    },
    backgroundPattern: 'metallic',
    frameStyle: 'metallic',
    borderRadius: 6,
    borderThickness: 10,
    spacing: 14,
    fontFamily: '"Space Mono", ui-monospace, monospace',
    fontDisplayName: 'LCD Mono',
    defaultFooterText: 'CYBER-SHOT DSC • 4.0MP',
    decorativeOverlay: 'y2k-timestamp',
    effects: {
      grain: 18,
      lightLeak: false,
      chromaticAberration: true,
      scanlines: false,
      glitch: false,
      flashBloom: true,
      timestamp: true,
      vignette: 14,
    },
    recommendedStickers: ['💿', '⭐', '⚡', '📱', '🌀', '💎', '🦋', '🎧'],
    uiClassName: 'theme-y2k',
  },

  'vintage-film': {
    id: 'vintage-film',
    name: 'Vintage Film',
    tagline: '35mm Analog Darkroom',
    description: 'Authentic 35mm film stock sprockets, dramatic monochrome contrast, warm amber light leaks, and tactile grain.',
    badge: 'Analog 35mm',
    defaultLayout: 'strip-4',
    defaultFilter: 'bw',
    palette: {
      background: '#171513',
      backgroundSecondary: '#26221E',
      surface: '#1F1C19',
      frame: '#141210',
      accent: '#E09F3E',
      text: '#F5EFE6',
      mutedText: '#A89F91',
      border: '#3D352E',
    },
    backgroundPattern: 'film-stock',
    frameStyle: 'film',
    borderRadius: 4,
    borderThickness: 8,
    spacing: 16,
    fontFamily: '"Playfair Display", Georgia, serif',
    fontDisplayName: 'Editorial Serif',
    defaultFooterText: 'KODAK 400TX • FRAME 36A',
    decorativeOverlay: 'film-sprockets',
    effects: {
      grain: 42,
      lightLeak: true,
      chromaticAberration: false,
      scanlines: false,
      glitch: false,
      flashBloom: false,
      timestamp: false,
      vignette: 32,
    },
    recommendedStickers: ['🎞️', '📷', '✦', '🌙', '☕', '🕯️', '🎞', '🖤'],
    uiClassName: 'theme-film',
  },

  cyberpunk: {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    tagline: 'Neon Night City HUD',
    description: 'Electric magenta & cyan neon frames, holographic HUD reticles, CRT scanlines, and chromatic glitch slices.',
    badge: 'Experimental',
    defaultLayout: 'strip-horizontal',
    defaultFilter: 'high-contrast',
    palette: {
      background: '#090912',
      backgroundSecondary: '#160B2E',
      surface: '#121226',
      frame: '#0F1021',
      accent: '#00F5D4',
      text: '#F8FAFC',
      mutedText: '#A5B4FC',
      border: '#FF2A85',
    },
    backgroundPattern: 'cyber-grid',
    frameStyle: 'neon',
    borderRadius: 2,
    borderThickness: 6,
    spacing: 16,
    fontFamily: '"Space Mono", ui-monospace, monospace',
    fontDisplayName: 'Cyber Telemetry',
    defaultFooterText: 'SYS//SNAPSPACE_2077 [REC]',
    decorativeOverlay: 'cyber-hud',
    effects: {
      grain: 14,
      lightLeak: false,
      chromaticAberration: true,
      scanlines: true,
      glitch: true,
      flashBloom: false,
      timestamp: true,
      vignette: 26,
    },
    recommendedStickers: ['⚡', '👾', '🔮', '💾', '🧬', '🛸', '💠', '🔥'],
    uiClassName: 'theme-cyberpunk',
  },

  'scrapbook-journal': {
    id: 'scrapbook-journal',
    name: 'Scrapbook Journal',
    tagline: 'Polaroid & Washi Tape',
    description: 'Tilted instant Polaroids taped onto warm grid paper with pastel washi tape, handwritten notes, and doodles.',
    badge: 'Tactile Craft',
    defaultLayout: 'polaroid-collage',
    defaultFilter: 'warm',
    palette: {
      background: '#F5EFE2',
      backgroundSecondary: '#EBE1CE',
      surface: '#FFFDF8',
      frame: '#FFFFFF',
      accent: '#D97757',
      text: '#3B3026',
      mutedText: '#857463',
      border: '#DFD3BE',
    },
    backgroundPattern: 'paper-grid',
    frameStyle: 'polaroid',
    borderRadius: 4,
    borderThickness: 14,
    spacing: 22,
    fontFamily: '"Caveat", "Comic Sans MS", cursive',
    fontDisplayName: 'Handwritten',
    defaultFooterText: 'memories worth keeping ✎',
    decorativeOverlay: 'washi-tape',
    effects: {
      grain: 12,
      lightLeak: true,
      chromaticAberration: false,
      scanlines: false,
      glitch: false,
      flashBloom: false,
      timestamp: false,
      vignette: 10,
    },
    recommendedStickers: ['📌', '🌿', '🌻', '💌', '✂️', '⭐', '🎨', '🫶'],
    uiClassName: 'theme-scrapbook',
  },

  'minimalist-studio': {
    id: 'minimalist-studio',
    name: 'Minimalist Studio',
    tagline: 'Gallery Monograph Edition',
    description: 'Museum-grade whitespace, crisp architectural hairlines, refined typography, and balanced studio tones.',
    badge: 'Editorial',
    defaultLayout: 'freeform-collage',
    defaultFilter: 'none',
    palette: {
      background: '#FAFAFA',
      backgroundSecondary: '#F1F1EF',
      surface: '#FFFFFF',
      frame: '#FFFFFF',
      accent: '#111111',
      text: '#111111',
      mutedText: '#71717A',
      border: '#E4E4E7',
    },
    backgroundPattern: 'solid',
    frameStyle: 'editorial',
    borderRadius: 0,
    borderThickness: 4,
    spacing: 24,
    fontFamily: '"Playfair Display", Georgia, serif',
    fontDisplayName: 'Gallery Serif',
    defaultFooterText: 'SNAPSPACE — STUDIO ARCHIVE',
    decorativeOverlay: 'museum-mat',
    effects: {
      grain: 4,
      lightLeak: false,
      chromaticAberration: false,
      scanlines: false,
      glitch: false,
      flashBloom: false,
      timestamp: false,
      vignette: 0,
    },
    recommendedStickers: ['✦', '○', '□', '✧', '—', '№', '●', '◇'],
    uiClassName: 'theme-minimalist',
  },
};

export const THEME_LIST: ThemeConfig[] = Object.values(THEMES);

export interface ResolvedTheme extends ThemeConfig {
  backgroundImage: string | null;
}

/**
 * Theme Mixing resolver: merges a base ThemeConfig with any user/event overrides
 * so users can combine e.g. Korean layout + Vintage Film filter + Scrapbook background.
 */
export function resolveTheme(themeId: ThemeId, overrides?: ThemeOverrides): ResolvedTheme {
  const base = THEMES[themeId] ?? THEMES['korean-life4cuts'];
  if (!overrides) {
    return { ...base, backgroundImage: null };
  }
  return {
    ...base,
    defaultLayout: overrides.layoutId ?? base.defaultLayout,
    defaultFilter: overrides.filterId ?? base.defaultFilter,
    backgroundPattern: overrides.backgroundPattern ?? base.backgroundPattern,
    borderThickness: overrides.borderThickness ?? base.borderThickness,
    borderRadius: overrides.borderRadius ?? base.borderRadius,
    spacing: overrides.spacing ?? base.spacing,
    fontFamily: overrides.fontFamily ?? base.fontFamily,
    decorativeOverlay: overrides.decorativeOverlay ?? base.decorativeOverlay,
    defaultFooterText: overrides.footerText ?? base.defaultFooterText,
    backgroundImage: overrides.backgroundImage ?? null,
    palette: {
      ...base.palette,
      background: overrides.backgroundColor ?? base.palette.background,
      frame: overrides.frameColor ?? base.palette.frame,
      accent: overrides.accentColor ?? base.palette.accent,
      text: overrides.textColor ?? base.palette.text,
    },
    effects: {
      ...base.effects,
      ...(overrides.effects ?? {}),
    },
  };
}

export function getFilterCss(filterId: FilterId, adjustments?: ImageAdjustments): string {
  const preset = FILTER_PRESETS.find((f) => f.id === filterId)?.cssFilter ?? 'none';
  if (!adjustments) return preset;

  const parts: string[] = [];
  if (preset !== 'none') parts.push(preset);

  const bright = 1 + adjustments.brightness / 100 + adjustments.exposure / 120;
  const contrast = 1 + adjustments.contrast / 100;
  const sat = 1 + adjustments.saturation / 100;

  if (Math.abs(bright - 1) > 0.01) parts.push(`brightness(${Math.max(0.2, bright).toFixed(2)})`);
  if (Math.abs(contrast - 1) > 0.01) parts.push(`contrast(${Math.max(0.2, contrast).toFixed(2)})`);
  if (Math.abs(sat - 1) > 0.01) parts.push(`saturate(${Math.max(0, sat).toFixed(2)})`);
  if (adjustments.temperature > 0) {
    parts.push(`sepia(${(adjustments.temperature / 140).toFixed(2)})`);
  } else if (adjustments.temperature < 0) {
    parts.push(`hue-rotate(${(adjustments.temperature * 0.45).toFixed(1)}deg)`);
  }
  if (adjustments.blur > 0) {
    parts.push(`blur(${(adjustments.blur * 0.6).toFixed(1)}px)`);
  }

  return parts.length ? parts.join(' ') : 'none';
}
