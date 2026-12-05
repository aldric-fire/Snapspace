import {
  GallerySubmission,
  SavedPhoto,
  SavedPreset,
  SnapEvent,
  ThemeId,
  UserProfile,
} from '@/types';

const KEYS = {
  PROFILE: 'snapspace_profile_v1',
  EVENTS: 'snapspace_events_v1',
  GALLERY: 'snapspace_gallery_v1',
  PRESETS: 'snapspace_presets_v1',
  SAVED_PHOTOS: 'snapspace_saved_photos_v1',
};

const SEED_EVENTS: SnapEvent[] = [
  {
    id: 'evt-summer-2026',
    slug: 'summer-party-2026',
    name: 'Summer Rooftop Party 2026',
    description: 'Golden hour cocktails, polaroid memories, and instant digital strips for all guests.',
    eventDate: '2026-07-18',
    logoDataUrl: null,
    themeId: 'scrapbook-journal',
    customThemeOverrides: {
      accentColor: '#D97757',
      footerText: 'SUMMER ROOFTOP • 2026',
    },
    allowedLayouts: ['polaroid-collage', 'strip-4', 'grid-2x2'],
    allowedFilters: ['warm', 'vintage', 'soft', 'none'],
    frameText: 'SUMMER ROOFTOP PARTY 2026',
    watermarkText: 'SNAPSPACE LIVE',
    customStickers: ['🌴', '🍹', '✨', '☀️', '🪩'],
    accessMode: 'public',
    galleryEnabled: true,
    galleryModeration: true,
    galleryPublic: true,
    downloadFormats: ['png', 'jpeg'],
    status: 'published',
    sessionsCount: 14,
    photosGeneratedCount: 52,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'evt-seoul-grad',
    slug: 'class-of-2026-grad',
    name: 'Class of 2026 Graduation',
    description: 'Celebrate graduation night with Korean 4-cut strips and custom class stamps.',
    eventDate: '2026-06-20',
    logoDataUrl: null,
    themeId: 'korean-life4cuts',
    customThemeOverrides: {
      backgroundColor: '#EEF2FF',
      accentColor: '#4F46E5',
      footerText: 'CLASS OF 2026 🎓',
    },
    allowedLayouts: ['strip-4', 'strip-3', 'grid-2x2'],
    allowedFilters: ['soft', 'none', 'warm', 'bw'],
    frameText: 'CLASS OF 2026 • CONGRATS!',
    watermarkText: 'GRADUATION NIGHT',
    customStickers: ['🎓', '🎉', '⭐', '💐', '🥂'],
    accessMode: 'public',
    galleryEnabled: true,
    galleryModeration: false,
    galleryPublic: true,
    downloadFormats: ['png', 'jpeg'],
    status: 'published',
    sessionsCount: 28,
    photosGeneratedCount: 112,
    createdAt: Date.now() - 86400000 * 7,
  },
];

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getProfile(): UserProfile {
  return safeRead<UserProfile>(KEYS.PROFILE, {
    id: 'guest-local',
    displayName: 'Guest Creator',
    handle: '@guest',
    isGuest: true,
    favoriteThemeIds: ['korean-life4cuts', 'vintage-film'],
    recentThemeIds: ['korean-life4cuts'],
    defaultCountdown: 3,
    createdAt: Date.now(),
  });
}

export function saveProfile(profile: UserProfile): void {
  safeWrite(KEYS.PROFILE, profile);
}

export function recordRecentTheme(themeId: ThemeId): void {
  const profile = getProfile();
  const next = [themeId, ...profile.recentThemeIds.filter((t) => t !== themeId)].slice(0, 4);
  saveProfile({ ...profile, recentThemeIds: next });
}

export function toggleFavoriteTheme(themeId: ThemeId): ThemeId[] {
  const profile = getProfile();
  const exists = profile.favoriteThemeIds.includes(themeId);
  const next = exists
    ? profile.favoriteThemeIds.filter((t) => t !== themeId)
    : [...profile.favoriteThemeIds, themeId];
  saveProfile({ ...profile, favoriteThemeIds: next });
  return next;
}

export function getEvents(): SnapEvent[] {
  const stored = safeRead<SnapEvent[] | null>(KEYS.EVENTS, null);
  if (!stored) {
    safeWrite(KEYS.EVENTS, SEED_EVENTS);
    return SEED_EVENTS;
  }
  return stored;
}

export function getEventBySlug(slug: string): SnapEvent | undefined {
  return getEvents().find((e) => e.slug === slug);
}

export function upsertEvent(event: SnapEvent): SnapEvent[] {
  const list = getEvents();
  const idx = list.findIndex((e) => e.id === event.id || e.slug === event.slug);
  const next = idx >= 0 ? list.map((item, i) => (i === idx ? event : item)) : [event, ...list];
  safeWrite(KEYS.EVENTS, next);
  return next;
}

export function incrementEventStats(slug: string, sessionsDelta = 0, photosDelta = 0): void {
  const list = getEvents();
  const next = list.map((e) =>
    e.slug === slug
      ? {
          ...e,
          sessionsCount: e.sessionsCount + sessionsDelta,
          photosGeneratedCount: e.photosGeneratedCount + photosDelta,
        }
      : e
  );
  safeWrite(KEYS.EVENTS, next);
}

export function getGallerySubmissions(eventSlug?: string): GallerySubmission[] {
  const all = safeRead<GallerySubmission[]>(KEYS.GALLERY, []);
  if (!eventSlug) return all;
  return all.filter((s) => s.eventSlug === eventSlug);
}

export function addGallerySubmission(sub: GallerySubmission): GallerySubmission[] {
  const all = getGallerySubmissions();
  const next = [sub, ...all].slice(0, 60);
  safeWrite(KEYS.GALLERY, next);
  return next;
}

export function updateGallerySubmissionStatus(
  id: string,
  status: 'pending' | 'approved' | 'rejected'
): GallerySubmission[] {
  const all = getGallerySubmissions();
  const next = all.map((s) => (s.id === id ? { ...s, status } : s));
  safeWrite(KEYS.GALLERY, next);
  return next;
}

export function getSavedPresets(): SavedPreset[] {
  return safeRead<SavedPreset[]>(KEYS.PRESETS, []);
}

export function savePreset(preset: SavedPreset): SavedPreset[] {
  const all = getSavedPresets();
  const next = [preset, ...all.filter((p) => p.id !== preset.id)];
  safeWrite(KEYS.PRESETS, next);
  return next;
}

export function deletePreset(id: string): SavedPreset[] {
  const next = getSavedPresets().filter((p) => p.id !== id);
  safeWrite(KEYS.PRESETS, next);
  return next;
}

export function getSavedPhotos(): SavedPhoto[] {
  return safeRead<SavedPhoto[]>(KEYS.SAVED_PHOTOS, []);
}

export function savePhotoToLibrary(photo: SavedPhoto): SavedPhoto[] {
  const all = getSavedPhotos();
  const next = [photo, ...all].slice(0, 24);
  safeWrite(KEYS.SAVED_PHOTOS, next);
  return next;
}

export function deleteSavedPhoto(id: string): SavedPhoto[] {
  const next = getSavedPhotos().filter((p) => p.id !== id);
  safeWrite(KEYS.SAVED_PHOTOS, next);
  return next;
}
