'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CapturedPhoto,
  EventBranding,
  LayoutId,
  SnapEvent,
  StudioState,
  ThemeId,
  ThemeOverrides,
} from '@/types';
import { DEFAULT_ADJUSTMENTS, THEMES } from '@/engines/themes/themes';
import { recordRecentTheme } from '@/store/storage';

const MAX_HISTORY = 30;

function formatTodayStamp(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

export function createInitialStudioState(themeId: ThemeId = 'korean-life4cuts'): StudioState {
  const theme = THEMES[themeId] ?? THEMES['korean-life4cuts'];
  return {
    themeId: theme.id,
    overrides: {},
    layoutId: theme.defaultLayout,
    filterId: theme.defaultFilter,
    adjustments: { ...DEFAULT_ADJUSTMENTS },
    stickers: [],
    texts: [],
    doodles: [],
    showDateStamp: theme.effects.timestamp,
    dateStampText: "'26 12 05",
    branding: undefined,
  };
}

interface SessionContextValue {
  photos: Array<CapturedPhoto | null>;
  setPhotos: React.Dispatch<React.SetStateAction<Array<CapturedPhoto | null>>>;
  setPhotoAt: (index: number, photo: CapturedPhoto | null) => void;
  clearPhotos: () => void;
  studio: StudioState;
  updateStudio: (updater: (prev: StudioState) => StudioState, pushHistory?: boolean) => void;
  applyTheme: (themeId: ThemeId, keepOverrides?: boolean) => void;
  applyLayout: (layoutId: LayoutId) => void;
  applyEventContext: (event: SnapEvent | null) => void;
  activeEvent: SnapEvent | null;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  resetStudio: () => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [photos, setPhotos] = useState<Array<CapturedPhoto | null>>([null, null, null, null]);
  const [studio, setStudio] = useState<StudioState>(() => createInitialStudioState('korean-life4cuts'));
  const [past, setPast] = useState<StudioState[]>([]);
  const [future, setFuture] = useState<StudioState[]>([]);
  const [activeEvent, setActiveEvent] = useState<SnapEvent | null>(null);

  useEffect(() => {
    setStudio((prev) => ({ ...prev, dateStampText: formatTodayStamp() }));
  }, []);

  const updateStudio = useCallback(
    (updater: (prev: StudioState) => StudioState, pushHistory = true) => {
      setStudio((prev) => {
        const next = updater(prev);
        if (pushHistory) {
          setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const setPhotoAt = useCallback((index: number, photo: CapturedPhoto | null) => {
    setPhotos((prev) => {
      const next = [...prev];
      while (next.length <= index) next.push(null);
      next[index] = photo;
      return next;
    });
  }, []);

  const clearPhotos = useCallback(() => {
    setPhotos([null, null, null, null]);
  }, []);

  const applyTheme = useCallback(
    (themeId: ThemeId, keepOverrides = false) => {
      const theme = THEMES[themeId];
      if (!theme) return;
      recordRecentTheme(themeId);
      updateStudio((prev) => ({
        ...prev,
        themeId: theme.id,
        layoutId: keepOverrides ? prev.layoutId : theme.defaultLayout,
        filterId: keepOverrides ? prev.filterId : theme.defaultFilter,
        overrides: keepOverrides ? prev.overrides : {},
        showDateStamp: theme.effects.timestamp,
      }));
    },
    [updateStudio]
  );

  const applyLayout = useCallback(
    (layoutId: LayoutId) => {
      updateStudio((prev) => ({ ...prev, layoutId }));
    },
    [updateStudio]
  );

  const applyEventContext = useCallback((event: SnapEvent | null) => {
    setActiveEvent(event);
    if (!event) {
      setStudio((prev) => ({ ...prev, branding: undefined }));
      return;
    }
    const theme = THEMES[event.themeId] ?? THEMES['korean-life4cuts'];
    const branding: EventBranding = {
      eventId: event.id,
      eventSlug: event.slug,
      eventName: event.name,
      eventDate: event.eventDate,
      logoDataUrl: event.logoDataUrl,
      frameText: event.frameText || event.name,
      watermarkText: event.watermarkText,
      accentColor: event.customThemeOverrides.accentColor ?? theme.palette.accent,
    };
    const overrides: ThemeOverrides = {
      ...event.customThemeOverrides,
      footerText: event.frameText || event.customThemeOverrides.footerText || event.name,
    };
    setStudio({
      themeId: event.themeId,
      overrides,
      layoutId: event.allowedLayouts[0] ?? theme.defaultLayout,
      filterId: event.allowedFilters[0] ?? theme.defaultFilter,
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      stickers: [],
      texts: [],
      doodles: [],
      showDateStamp: theme.effects.timestamp,
      dateStampText: event.eventDate ? event.eventDate.replace(/-/g, ' ') : formatTodayStamp(),
      branding,
    });
    setPast([]);
    setFuture([]);
  }, []);

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [studio, ...f.slice(0, MAX_HISTORY - 1)]);
      setStudio(previous);
      return p.slice(0, -1);
    });
  }, [studio]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), studio]);
      setStudio(next);
      return f.slice(1);
    });
  }, [studio]);

  const resetStudio = useCallback(() => {
    updateStudio((prev) => ({
      ...createInitialStudioState(prev.themeId),
      branding: prev.branding,
    }));
  }, [updateStudio]);

  return (
    <SessionContext.Provider
      value={{
        photos,
        setPhotos,
        setPhotoAt,
        clearPhotos,
        studio,
        updateStudio,
        applyTheme,
        applyLayout,
        applyEventContext,
        activeEvent,
        undo,
        redo,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        resetStudio,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside SessionProvider');
  return ctx;
}
