export type ThemeId =
  | 'korean-life4cuts'
  | 'y2k-digicam'
  | 'vintage-film'
  | 'cyberpunk'
  | 'scrapbook-journal'
  | 'minimalist-studio';

export type LayoutId =
  | 'strip-4'
  | 'strip-2'
  | 'strip-3'
  | 'grid-2x2'
  | 'strip-horizontal'
  | 'polaroid-collage'
  | 'freeform-collage';

export type FilterId =
  | 'none'
  | 'bw'
  | 'vintage'
  | 'warm'
  | 'cool'
  | 'film'
  | 'retro'
  | 'soft'
  | 'high-contrast';

export type DecorativeOverlayType =
  | 'none'
  | 'pastel-hearts'
  | 'y2k-timestamp'
  | 'film-sprockets'
  | 'cyber-hud'
  | 'washi-tape'
  | 'museum-mat';

export type BackgroundPattern =
  | 'solid'
  | 'gradient'
  | 'paper-grid'
  | 'dots'
  | 'cyber-grid'
  | 'metallic'
  | 'film-stock';

export interface ThemePalette {
  background: string;
  backgroundSecondary: string;
  surface: string;
  frame: string;
  accent: string;
  text: string;
  mutedText: string;
  border: string;
}

export interface ThemeEffects {
  grain: number; // 0 - 100
  lightLeak: boolean;
  chromaticAberration: boolean;
  scanlines: boolean;
  glitch: boolean;
  flashBloom: boolean;
  timestamp: boolean;
  vignette: number; // 0 - 100
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  description: string;
  badge: string;
  defaultLayout: LayoutId;
  defaultFilter: FilterId;
  palette: ThemePalette;
  backgroundPattern: BackgroundPattern;
  frameStyle: 'minimal' | 'polaroid' | 'film' | 'neon' | 'metallic' | 'editorial';
  borderRadius: number;
  borderThickness: number;
  spacing: number;
  fontFamily: string;
  fontDisplayName: string;
  defaultFooterText: string;
  decorativeOverlay: DecorativeOverlayType;
  effects: ThemeEffects;
  recommendedStickers: string[];
  uiClassName: string;
}

export interface ThemeOverrides {
  layoutId?: LayoutId;
  filterId?: FilterId;
  backgroundColor?: string;
  backgroundImage?: string | null;
  backgroundPattern?: BackgroundPattern;
  frameColor?: string;
  accentColor?: string;
  textColor?: string;
  fontFamily?: string;
  borderThickness?: number;
  borderRadius?: number;
  spacing?: number;
  decorativeOverlay?: DecorativeOverlayType;
  effects?: Partial<ThemeEffects>;
  footerText?: string;
}

export interface LayoutSlot {
  index: number;
  /** Normalized 0..1 coordinates on the composition canvas */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number; // degrees
  polaroidBottomPad?: number; // extra white bottom margin for polaroids
}

export interface LayoutDefinition {
  id: LayoutId;
  name: string;
  shortName: string;
  description: string;
  shotCount: number;
  canvasWidth: number;
  canvasHeight: number;
  headerSpace: number; // normalized 0..1
  footerSpace: number; // normalized 0..1
  slots: LayoutSlot[];
}

export interface ImageAdjustments {
  brightness: number; // -50 to 50
  contrast: number; // -50 to 50
  saturation: number; // -100 to 100
  exposure: number; // -50 to 50
  temperature: number; // -50 to 50 (cool to warm)
  blur: number; // 0 to 10
  grain: number; // 0 to 100
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  capturedAt: number;
  /** Optional per-slot pan offset (-0.5..0.5) */
  offsetX?: number;
  offsetY?: number;
  scale?: number;
}

export interface StickerOverlay {
  id: string;
  kind: 'emoji' | 'shape' | 'badge';
  content: string; // emoji char, shape id, or badge label
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  size: number; // normalized width relative to canvas width (e.g., 0.12)
  rotation: number; // degrees
  color?: string;
}

export interface TextOverlay {
  id: string;
  text: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  fontSize: number; // px at 1000px base width
  fontFamily: string;
  color: string;
  backgroundColor?: string;
  rotation: number;
  bold?: boolean;
}

export interface DoodleStroke {
  id: string;
  color: string;
  width: number; // relative to 1000px canvas width
  points: Array<{ x: number; y: number }>; // normalized 0..1
}

export interface EventBranding {
  eventId?: string;
  eventSlug?: string;
  eventName?: string;
  eventDate?: string;
  logoDataUrl?: string | null;
  frameText?: string;
  watermarkText?: string;
  primaryColor?: string;
  accentColor?: string;
}

export interface StudioState {
  themeId: ThemeId;
  overrides: ThemeOverrides;
  layoutId: LayoutId;
  filterId: FilterId;
  adjustments: ImageAdjustments;
  stickers: StickerOverlay[];
  texts: TextOverlay[];
  doodles: DoodleStroke[];
  showDateStamp: boolean;
  dateStampText: string;
  branding?: EventBranding;
}

export interface SnapEvent {
  id: string;
  slug: string;
  name: string;
  description: string;
  eventDate: string;
  logoDataUrl: string | null;
  themeId: ThemeId;
  customThemeOverrides: ThemeOverrides;
  allowedLayouts: LayoutId[];
  allowedFilters: FilterId[];
  frameText: string;
  watermarkText: string;
  customStickers: string[];
  accessMode: 'public' | 'unlisted' | 'password';
  password?: string;
  expiresAt?: string;
  galleryEnabled: boolean;
  galleryModeration: boolean;
  galleryPublic: boolean;
  downloadFormats: Array<'png' | 'jpeg'>;
  status: 'published' | 'paused' | 'draft';
  sessionsCount: number;
  photosGeneratedCount: number;
  createdAt: number;
}

export interface GallerySubmission {
  id: string;
  eventId: string;
  eventSlug: string;
  authorName: string;
  caption: string;
  imageDataUrl: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: number;
}

export interface SavedPreset {
  id: string;
  name: string;
  baseThemeId: ThemeId;
  layoutId: LayoutId;
  filterId: FilterId;
  overrides: ThemeOverrides;
  adjustments: ImageAdjustments;
  isFavorite: boolean;
  createdAt: number;
}

export interface SavedPhoto {
  id: string;
  title: string;
  imageDataUrl: string;
  themeId: ThemeId;
  layoutId: LayoutId;
  eventName?: string;
  createdAt: number;
}

export interface UserProfile {
  id: string;
  displayName: string;
  handle: string;
  isGuest: boolean;
  favoriteThemeIds: ThemeId[];
  recentThemeIds: ThemeId[];
  defaultCountdown: number;
  createdAt: number;
}
