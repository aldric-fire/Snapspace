'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BookmarkPlus,
  Brush,
  Check,
  Download,
  Image as ImageIcon,
  Layers,
  Palette,
  Redo2,
  RotateCcw,
  Save,
  Send,
  Sliders,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { useSession } from '@/store/sessionContext';
import {
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  resolveTheme,
  THEME_LIST,
} from '@/engines/themes/themes';
import { getLayout, LAYOUT_LIST } from '@/engines/layouts/layouts';
import { renderCompositionToCanvas } from '@/engines/render/canvasRenderer';
import {
  downloadComposition,
  downloadIndividualPhoto,
  exportCompositionDataUrl,
} from '@/engines/export/exportEngine';
import {
  addGallerySubmission,
  savePhotoToLibrary,
  savePreset,
} from '@/store/storage';
import {
  BackgroundPattern,
  DecorativeOverlayType,
  DoodleStroke,
  FilterId,
  ImageAdjustments,
  LayoutId,
  SnapEvent,
  StickerOverlay,
  TextOverlay,
} from '@/types';

type StudioTab = 'theme' | 'filters' | 'stickers' | 'text' | 'doodle';

const FONT_CHOICES = [
  { label: 'Soft Sans', value: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { label: 'Editorial Serif', value: '"Playfair Display", Georgia, serif' },
  { label: 'LCD Mono', value: '"Space Mono", ui-monospace, monospace' },
  { label: 'Handwritten', value: '"Caveat", cursive' },
];

const COLOR_SWATCHES = [
  '#FFFFFF',
  '#FFF4F7',
  '#F5EFE2',
  '#EEF2FF',
  '#171513',
  '#090912',
  '#FF6B9D',
  '#2563EB',
  '#00F5D4',
  '#E09F3E',
  '#D97757',
  '#111111',
];

const EXTRA_EMOJIS = [
  '✨', '💖', '🎀', '🌸', '🦋', '⭐', '🔥', '⚡', '💿', '🎞️', '🎉', '🥂',
  '🍓', '☁️', '🌙', '🧸', '🫶', '👑', '💎', '🌻', '💌', '📌', '🎧', '🪩',
];

const SHAPE_OPTIONS = [
  { id: 'star', label: 'Star ★' },
  { id: 'heart', label: 'Heart ♥' },
  { id: 'sparkle', label: 'Sparkle ✦' },
  { id: 'circle', label: 'Dot ●' },
];

const BADGE_OPTIONS = ['BESTIES', '2026', 'SNAPSPACE', 'LIVE', 'MEMORIES', 'VIP'];

interface CreativeStudioProps {
  event?: SnapEvent | null;
  backHref?: string;
}

export default function CreativeStudio({
  event,
  backHref = '/booth',
}: CreativeStudioProps) {
  const {
    photos,
    studio,
    updateStudio,
    applyTheme,
    applyLayout,
    undo,
    redo,
    canUndo,
    canRedo,
    resetStudio,
  } = useSession();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<StudioTab>('theme');
  const [selectedOverlay, setSelectedOverlay] = useState<{
    kind: 'sticker' | 'text';
    id: string;
  } | null>(null);
  const [draggingId, setDraggingId] = useState<{
    kind: 'sticker' | 'text';
    id: string;
  } | null>(null);

  // Text creator state
  const [newText, setNewText] = useState('Best night ever ✨');
  const [newTextFont, setNewTextFont] = useState(FONT_CHOICES[0].value);
  const [newTextColor, setNewTextColor] = useState('#111111');
  const [newTextBg, setNewTextBg] = useState('#FFFFFF');

  // Doodle state
  const [doodleActive, setDoodleActive] = useState(false);
  const [doodleColor, setDoodleColor] = useState('#FF6B9D');
  const [doodleWidth, setDoodleWidth] = useState(10);
  const activeStrokeRef = useRef<DoodleStroke | null>(null);

  // Export & Save feedback
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [presetName, setPresetName] = useState('');

  // Gallery opt-in modal state
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestCaption, setGuestCaption] = useState('');
  const [submittingGallery, setSubmittingGallery] = useState(false);

  const resolvedTheme = resolveTheme(studio.themeId, studio.overrides);
  const layout = getLayout(studio.layoutId);

  const allowedLayouts = event
    ? LAYOUT_LIST.filter((l) => event.allowedLayouts.includes(l.id))
    : LAYOUT_LIST;

  const allowedFilters = event
    ? FILTER_PRESETS.filter((f) => event.allowedFilters.includes(f.id))
    : FILTER_PRESETS;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  // Re-render canvas whenever photos or studio state changes
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderCompositionToCanvas(canvas, photos, studio, 0.75).catch(() => {});
    return () => {
      cancelled = true;
      void cancelled;
    };
  }, [photos, studio]);

  const getNormalizedCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getNormalizedCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (activeTab === 'doodle' && doodleActive) {
      const stroke: DoodleStroke = {
        id: `doodle-${Date.now()}`,
        color: doodleColor,
        width: doodleWidth,
        points: [pt],
      };
      activeStrokeRef.current = stroke;
      updateStudio((prev) => ({ ...prev, doodles: [...prev.doodles, stroke] }), true);
      return;
    }

    // Hit-test text overlays first (topmost)
    for (let i = studio.texts.length - 1; i >= 0; i--) {
      const t = studio.texts[i];
      if (Math.abs(t.x - pt.x) < 0.16 && Math.abs(t.y - pt.y) < 0.05) {
        setSelectedOverlay({ kind: 'text', id: t.id });
        setDraggingId({ kind: 'text', id: t.id });
        return;
      }
    }

    // Hit-test stickers
    for (let i = studio.stickers.length - 1; i >= 0; i--) {
      const s = studio.stickers[i];
      const hitRadius = Math.max(0.06, s.size * 0.65);
      if (Math.abs(s.x - pt.x) < hitRadius && Math.abs(s.y - pt.y) < hitRadius) {
        setSelectedOverlay({ kind: 'sticker', id: s.id });
        setDraggingId({ kind: 'sticker', id: s.id });
        return;
      }
    }

    setSelectedOverlay(null);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getNormalizedCoords(e);

    if (activeStrokeRef.current) {
      const strokeId = activeStrokeRef.current.id;
      activeStrokeRef.current.points.push(pt);
      updateStudio(
        (prev) => ({
          ...prev,
          doodles: prev.doodles.map((d) =>
            d.id === strokeId ? { ...d, points: [...d.points, pt] } : d
          ),
        }),
        false
      );
      return;
    }

    if (!draggingId) return;

    if (draggingId.kind === 'sticker') {
      updateStudio(
        (prev) => ({
          ...prev,
          stickers: prev.stickers.map((s) =>
            s.id === draggingId.id ? { ...s, x: pt.x, y: pt.y } : s
          ),
        }),
        false
      );
    } else {
      updateStudio(
        (prev) => ({
          ...prev,
          texts: prev.texts.map((t) =>
            t.id === draggingId.id ? { ...t, x: pt.x, y: pt.y } : t
          ),
        }),
        false
      );
    }
  };

  const handleCanvasPointerUp = () => {
    activeStrokeRef.current = null;
    setDraggingId(null);
  };

  const addSticker = (kind: StickerOverlay['kind'], content: string, color?: string) => {
    const item: StickerOverlay = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      content,
      x: 0.25 + Math.random() * 0.5,
      y: 0.2 + Math.random() * 0.55,
      size: kind === 'badge' ? 0.26 : 0.13,
      rotation: Math.round((Math.random() - 0.5) * 18),
      color: color ?? resolvedTheme.palette.accent,
    };
    updateStudio((prev) => ({ ...prev, stickers: [...prev.stickers, item] }));
    setSelectedOverlay({ kind: 'sticker', id: item.id });
  };

  const addTextOverlay = () => {
    if (!newText.trim()) return;
    const item: TextOverlay = {
      id: `txt-${Date.now()}`,
      text: newText.trim(),
      x: 0.5,
      y: 0.5,
      fontSize: 44,
      fontFamily: newTextFont,
      color: newTextColor,
      backgroundColor: newTextBg,
      rotation: 0,
      bold: true,
    };
    updateStudio((prev) => ({ ...prev, texts: [...prev.texts, item] }));
    setSelectedOverlay({ kind: 'text', id: item.id });
  };

  const deleteSelected = () => {
    if (!selectedOverlay) return;
    if (selectedOverlay.kind === 'sticker') {
      updateStudio((prev) => ({
        ...prev,
        stickers: prev.stickers.filter((s) => s.id !== selectedOverlay.id),
      }));
    } else {
      updateStudio((prev) => ({
        ...prev,
        texts: prev.texts.filter((t) => t.id !== selectedOverlay.id),
      }));
    }
    setSelectedOverlay(null);
  };

  const handleAdjustment = (key: keyof ImageAdjustments, value: number) => {
    updateStudio(
      (prev) => ({
        ...prev,
        adjustments: { ...prev.adjustments, [key]: value },
      }),
      false
    );
  };

  const handleDownload = async (format: 'png' | 'jpeg') => {
    setExporting(true);
    try {
      await downloadComposition(
        photos,
        studio,
        format,
        event ? event.slug : 'snapspace'
      );
      showToast(`Exported Hi-Res ${format.toUpperCase()}!`);
    } finally {
      setExporting(false);
    }
  };

  const handleSaveToLibrary = async () => {
    setExporting(true);
    try {
      const dataUrl = await exportCompositionDataUrl(photos, studio, 'jpeg', 0.85);
      savePhotoToLibrary({
        id: `photo-${Date.now()}`,
        title: event ? `${event.name} Strip` : `${resolvedTheme.name} Strip`,
        imageDataUrl: dataUrl,
        themeId: studio.themeId,
        layoutId: studio.layoutId,
        eventName: event?.name,
        createdAt: Date.now(),
      });
      showToast('Saved to your Personal Library!');
    } finally {
      setExporting(false);
    }
  };

  const handleSavePreset = () => {
    const name = presetName.trim() || `${resolvedTheme.name} Mix`;
    savePreset({
      id: `preset-${Date.now()}`,
      name,
      baseThemeId: studio.themeId,
      layoutId: studio.layoutId,
      filterId: studio.filterId,
      overrides: studio.overrides,
      adjustments: studio.adjustments,
      isFavorite: true,
      createdAt: Date.now(),
    });
    setPresetName('');
    showToast(`Saved preset "${name}" to Library!`);
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateStudio((prev) => ({
          ...prev,
          overrides: { ...prev.overrides, backgroundImage: reader.result as string },
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmitToGallery = async () => {
    if (!event) return;
    setSubmittingGallery(true);
    try {
      const dataUrl = await exportCompositionDataUrl(photos, studio, 'jpeg', 0.8);
      addGallerySubmission({
        id: `sub-${Date.now()}`,
        eventId: event.id,
        eventSlug: event.slug,
        authorName: guestName.trim() || 'Guest',
        caption: guestCaption.trim(),
        imageDataUrl: dataUrl,
        status: event.galleryModeration ? 'pending' : 'approved',
        createdAt: Date.now(),
      });
      setGalleryModalOpen(false);
      setGuestName('');
      setGuestCaption('');
      showToast(
        event.galleryModeration
          ? 'Submitted! Pending organiser approval.'
          : 'Published to the Event Gallery!'
      );
    } finally {
      setSubmittingGallery(false);
    }
  };

  const selectedSticker =
    selectedOverlay?.kind === 'sticker'
      ? studio.stickers.find((s) => s.id === selectedOverlay.id)
      : null;

  const selectedText =
    selectedOverlay?.kind === 'text'
      ? studio.texts.find((t) => t.id === selectedOverlay.id)
      : null;

  const capturedPhotos = photos.filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-stone-50 text-zinc-900">
      {/* Studio Top Bar */}
      <div className="sticky top-16 z-20 bg-white/90 backdrop-blur-md border-b border-zinc-200 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Booth
            </Link>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold tracking-tight">
                {event ? `${event.name} — Studio` : 'Creative Editing Studio'}
              </h1>
              <p className="text-[11px] font-mono text-zinc-500">
                Non-destructive Canvas 2D Pipeline • {layout.canvasWidth}×{layout.canvasHeight}px
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={undo}
              disabled={!canUndo}
              className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-100 disabled:opacity-35 cursor-pointer"
              title="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={redo}
              disabled={!canRedo}
              className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-100 disabled:opacity-35 cursor-pointer"
              title="Redo"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              onClick={resetStudio}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-zinc-200 text-xs font-semibold hover:bg-zinc-100 cursor-pointer"
              title="Reset Edits"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            <button
              onClick={handleSaveToLibrary}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-zinc-200 text-xs font-semibold hover:bg-zinc-100 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>

            {event?.galleryEnabled && (
              <button
                onClick={() => setGalleryModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Submit to Gallery
              </button>
            )}

            <button
              onClick={() => handleDownload('png')}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 transition cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting ? 'Rendering...' : 'Download PNG'}
            </button>
            {(!event || event.downloadFormats.includes('jpeg')) && (
              <button
                onClick={() => handleDownload('jpeg')}
                disabled={exporting}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800 text-xs font-semibold hover:bg-zinc-50 transition cursor-pointer"
              >
                JPEG
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white px-4 py-2.5 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Main Workspace */}
      <div className="max-w-7xl mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Live Interactive Canvas Stage */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full rounded-3xl bg-zinc-200/70 border border-zinc-300/80 p-4 sm:p-8 flex flex-col items-center justify-center min-h-[540px] relative">
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              className={`max-h-[72vh] w-auto max-w-full rounded-xl shadow-2xl touch-none select-none ${
                activeTab === 'doodle' && doodleActive ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
              }`}
            />

            <p className="mt-4 text-[11px] font-mono text-zinc-500 text-center">
              {activeTab === 'doodle' && doodleActive
                ? 'Drawing Mode Active — Draw directly on your photostrip'
                : 'Tip: Drag stickers or text directly on the canvas to reposition them.'}
            </p>
          </div>

          {/* Selected Overlay Quick Inspector */}
          {(selectedSticker || selectedText) && (
            <div className="mt-4 w-full bg-white rounded-2xl border border-zinc-200 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-mono uppercase font-bold text-zinc-500">
                  Selected {selectedSticker ? 'Sticker' : 'Text'}
                </span>
                <label className="flex items-center gap-1.5 text-xs">
                  Size
                  <input
                    type="range"
                    min={selectedSticker ? 6 : 20}
                    max={selectedSticker ? 35 : 90}
                    value={
                      selectedSticker
                        ? Math.round(selectedSticker.size * 100)
                        : selectedText?.fontSize ?? 44
                    }
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (selectedSticker) {
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            stickers: prev.stickers.map((s) =>
                              s.id === selectedSticker.id ? { ...s, size: val / 100 } : s
                            ),
                          }),
                          false
                        );
                      } else if (selectedText) {
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            texts: prev.texts.map((t) =>
                              t.id === selectedText.id ? { ...t, fontSize: val } : t
                            ),
                          }),
                          false
                        );
                      }
                    }}
                    className="w-24 accent-zinc-900"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-xs">
                  Rotate
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    value={selectedSticker?.rotation ?? selectedText?.rotation ?? 0}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (selectedSticker) {
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            stickers: prev.stickers.map((s) =>
                              s.id === selectedSticker.id ? { ...s, rotation: val } : s
                            ),
                          }),
                          false
                        );
                      } else if (selectedText) {
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            texts: prev.texts.map((t) =>
                              t.id === selectedText.id ? { ...t, rotation: val } : t
                            ),
                          }),
                          false
                        );
                      }
                    }}
                    className="w-24 accent-zinc-900"
                  />
                </label>
              </div>
              <button
                onClick={deleteSelected}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          )}

          {/* Individual Shot Downloads */}
          {capturedPhotos.length > 0 && (
            <div className="mt-4 w-full bg-white rounded-2xl border border-zinc-200 p-4">
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2.5">
                Original Unedited Shots ({capturedPhotos.length}) — Export Individually
              </p>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {capturedPhotos.map((p, idx) => (
                  <button
                    key={p.id}
                    onClick={() => downloadIndividualPhoto(p, idx)}
                    className="group relative shrink-0 w-20 h-16 rounded-xl overflow-hidden border border-zinc-200 cursor-pointer"
                    title={`Download Original Shot ${idx + 1}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.dataUrl} alt={`Shot ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold">
                      <Download className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Contextual Editing Panel */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="grid grid-cols-5 border-b border-zinc-200 bg-zinc-50/80">
            {(
              [
                { id: 'theme', label: 'Theme', icon: Palette },
                { id: 'filters', label: 'Tone', icon: Sliders },
                { id: 'stickers', label: 'Stickers', icon: Sticker },
                { id: 'text', label: 'Text', icon: Type },
                { id: 'doodle', label: 'Doodle', icon: Brush },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id !== 'doodle') setDoodleActive(false);
                  }}
                  className={`py-3 flex flex-col items-center gap-1 text-[11px] font-semibold transition cursor-pointer border-b-2 ${
                    active
                      ? 'border-zinc-900 text-zinc-900 bg-white'
                      : 'border-transparent text-zinc-500 hover:text-zinc-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
            {/* TAB 1: THEME, MIXING & LAYOUT */}
            {activeTab === 'theme' && (
              <>
                {!event && (
                  <div>
                    <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                      Base Theme
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {THEME_LIST.map((t) => {
                        const active = t.id === studio.themeId;
                        return (
                          <button
                            key={t.id}
                            onClick={() => applyTheme(t.id)}
                            className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center gap-2 ${
                              active
                                ? 'border-zinc-900 bg-zinc-900 text-white'
                                : 'border-zinc-200 hover:border-zinc-400'
                            }`}
                          >
                            <span
                              className="w-5 h-5 rounded-md border border-black/15 shrink-0"
                              style={{ backgroundColor: t.palette.background }}
                            />
                            <span className="text-xs font-semibold truncate">{t.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Photo Layout
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {allowedLayouts.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => applyLayout(l.id as LayoutId)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          studio.layoutId === l.id
                            ? 'bg-zinc-900 text-white border-zinc-900'
                            : 'border-zinc-200 hover:bg-zinc-100'
                        }`}
                      >
                        {l.shortName}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background Color + Image */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono uppercase text-zinc-500">
                      Background & Frame
                    </label>
                    <button
                      onClick={() => bgFileInputRef.current?.click()}
                      className="text-[11px] font-semibold text-indigo-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ImageIcon className="w-3 h-3" />
                      {studio.overrides.backgroundImage ? 'Change BG Image' : 'Upload BG Image'}
                    </button>
                    <input
                      ref={bgFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleBgImageUpload}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        onClick={() =>
                          updateStudio((prev) => ({
                            ...prev,
                            overrides: {
                              ...prev.overrides,
                              backgroundColor: hex,
                              backgroundImage: null,
                            },
                          }))
                        }
                        className="w-7 h-7 rounded-full border border-zinc-300 shadow-xs cursor-pointer transition hover:scale-110"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>

                  {/* Frame Color */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-zinc-600">Frame Color</span>
                    <div className="flex items-center gap-1.5">
                      {['#FFFFFF', '#141210', '#FFE3EC', '#E2E8F0', '#0F1021'].map((hex) => (
                        <button
                          key={hex}
                          onClick={() =>
                            updateStudio((prev) => ({
                              ...prev,
                              overrides: { ...prev.overrides, frameColor: hex },
                            }))
                          }
                          className="w-5 h-5 rounded-md border border-zinc-300 cursor-pointer"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Background Pattern + Decorative Overlay (Theme Mixing!) */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-mono uppercase text-zinc-500 block mb-1">
                      Pattern
                    </label>
                    <select
                      value={resolvedTheme.backgroundPattern}
                      onChange={(e) =>
                        updateStudio((prev) => ({
                          ...prev,
                          overrides: {
                            ...prev.overrides,
                            backgroundPattern: e.target.value as BackgroundPattern,
                          },
                        }))
                      }
                      className="w-full text-xs border border-zinc-200 rounded-lg px-2.5 py-2 bg-white"
                    >
                      <option value="solid">Solid</option>
                      <option value="gradient">Gradient</option>
                      <option value="dots">Pastel Dots</option>
                      <option value="paper-grid">Scrapbook Grid</option>
                      <option value="metallic">Y2K Metallic</option>
                      <option value="cyber-grid">Cyber Grid</option>
                      <option value="film-stock">Film Stock</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-mono uppercase text-zinc-500 block mb-1">
                      Theme Overlay
                    </label>
                    <select
                      value={resolvedTheme.decorativeOverlay}
                      onChange={(e) =>
                        updateStudio((prev) => ({
                          ...prev,
                          overrides: {
                            ...prev.overrides,
                            decorativeOverlay: e.target.value as DecorativeOverlayType,
                          },
                        }))
                      }
                      className="w-full text-xs border border-zinc-200 rounded-lg px-2.5 py-2 bg-white"
                    >
                      <option value="none">None</option>
                      <option value="pastel-hearts">Pastel Sparkles</option>
                      <option value="y2k-timestamp">Y2K Viewfinder</option>
                      <option value="film-sprockets">35mm Sprockets</option>
                      <option value="cyber-hud">Cyberpunk HUD</option>
                      <option value="washi-tape">Washi Tape</option>
                      <option value="museum-mat">Museum Hairline</option>
                    </select>
                  </div>
                </div>

                {/* Spacing, Border, Radius Sliders */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span>Spacing</span>
                    <input
                      type="range"
                      min={6}
                      max={34}
                      value={resolvedTheme.spacing}
                      onChange={(e) =>
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            overrides: { ...prev.overrides, spacing: Number(e.target.value) },
                          }),
                          false
                        )
                      }
                      className="w-40 accent-zinc-900"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Border Thickness</span>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      value={resolvedTheme.borderThickness}
                      onChange={(e) =>
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            overrides: {
                              ...prev.overrides,
                              borderThickness: Number(e.target.value),
                            },
                          }),
                          false
                        )
                      }
                      className="w-40 accent-zinc-900"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span>Corner Radius</span>
                    <input
                      type="range"
                      min={0}
                      max={36}
                      value={resolvedTheme.borderRadius}
                      onChange={(e) =>
                        updateStudio(
                          (prev) => ({
                            ...prev,
                            overrides: {
                              ...prev.overrides,
                              borderRadius: Number(e.target.value),
                            },
                          }),
                          false
                        )
                      }
                      className="w-40 accent-zinc-900"
                    />
                  </div>
                </div>

                {/* Effects Toggles */}
                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Visual Effects
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['lightLeak', 'Light Leak'],
                        ['chromaticAberration', 'Chromatic'],
                        ['scanlines', 'Scanlines'],
                        ['glitch', 'Glitch'],
                        ['flashBloom', 'Flash Bloom'],
                      ] as const
                    ).map(([key, label]) => {
                      const active = Boolean(resolvedTheme.effects[key]);
                      return (
                        <button
                          key={key}
                          onClick={() =>
                            updateStudio((prev) => ({
                              ...prev,
                              overrides: {
                                ...prev.overrides,
                                effects: {
                                  ...(prev.overrides.effects ?? {}),
                                  [key]: !active,
                                },
                              },
                            }))
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            active
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Save Custom Theme Mix Preset */}
                <div className="pt-2 border-t border-zinc-200">
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Save Theme Mix Preset
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      placeholder="e.g., Seoul + 35mm Film"
                      className="flex-1 text-xs px-3 py-2 rounded-lg border border-zinc-200 focus:outline-none focus:border-zinc-900"
                    />
                    <button
                      onClick={handleSavePreset}
                      className="px-3 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-zinc-800"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: FILTERS & ADJUSTMENTS */}
            {activeTab === 'filters' && (
              <>
                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Filter Presets
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {allowedFilters.map((f) => {
                      const active = f.id === studio.filterId;
                      return (
                        <button
                          key={f.id}
                          onClick={() =>
                            updateStudio((prev) => ({ ...prev, filterId: f.id as FilterId }))
                          }
                          className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                            active
                              ? 'border-zinc-900 ring-2 ring-zinc-900/15 bg-zinc-50'
                              : 'border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <div
                            className="h-8 w-full rounded-lg mb-1.5"
                            style={{ background: f.swatch }}
                          />
                          <span className="text-[11px] font-semibold block truncate">{f.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-zinc-200">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-zinc-500">
                      Fine Adjustments
                    </span>
                    <button
                      onClick={() =>
                        updateStudio((prev) => ({
                          ...prev,
                          adjustments: { ...DEFAULT_ADJUSTMENTS },
                        }))
                      }
                      className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-900 cursor-pointer"
                    >
                      Reset Tone
                    </button>
                  </div>

                  {(
                    [
                      ['brightness', 'Brightness', -50, 50],
                      ['contrast', 'Contrast', -50, 50],
                      ['saturation', 'Saturation', -100, 100],
                      ['exposure', 'Exposure', -50, 50],
                      ['temperature', 'Temperature', -50, 50],
                      ['blur', 'Soft Blur', 0, 10],
                      ['grain', 'Film Grain', 0, 100],
                    ] as const
                  ).map(([key, label, min, max]) => (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-zinc-700">{label}</span>
                        <span className="font-mono text-zinc-500">{studio.adjustments[key]}</span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={studio.adjustments[key]}
                        onChange={(e) => handleAdjustment(key, Number(e.target.value))}
                        className="w-full accent-zinc-900"
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* TAB 3: STICKERS, SHAPES & BADGES */}
            {activeTab === 'stickers' && (
              <>
                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    {event ? 'Event & Theme Stickers' : 'Theme Stickers'}
                  </label>
                  <div className="grid grid-cols-6 gap-2">
                    {[
                      ...(event?.customStickers ?? []),
                      ...resolvedTheme.recommendedStickers,
                    ]
                      .slice(0, 12)
                      .map((em, i) => (
                        <button
                          key={`${em}-${i}`}
                          onClick={() => addSticker('emoji', em)}
                          className="h-11 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-2xl flex items-center justify-center cursor-pointer transition hover:scale-105"
                        >
                          {em}
                        </button>
                      ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Shapes
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {SHAPE_OPTIONS.map((sh) => (
                      <button
                        key={sh.id}
                        onClick={() => addSticker('shape', sh.id, resolvedTheme.palette.accent)}
                        className="px-3 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold cursor-pointer"
                      >
                        {sh.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Stamp Badges
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {BADGE_OPTIONS.map((b) => (
                      <button
                        key={b}
                        onClick={() => addSticker('badge', b, resolvedTheme.palette.accent)}
                        className="px-3 py-1.5 rounded-full bg-zinc-900 text-white text-[11px] font-bold tracking-wider hover:opacity-85 cursor-pointer"
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Emoji Pack
                  </label>
                  <div className="grid grid-cols-6 gap-1.5">
                    {EXTRA_EMOJIS.map((em) => (
                      <button
                        key={em}
                        onClick={() => addSticker('emoji', em)}
                        className="h-10 rounded-lg border border-zinc-100 hover:bg-zinc-100 text-xl flex items-center justify-center cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* TAB 4: TEXT, CAPTIONS & DATE STAMPS */}
            {activeTab === 'text' && (
              <>
                <div className="space-y-3">
                  <label className="text-xs font-mono uppercase text-zinc-500 block">
                    Add Floating Text / Caption
                  </label>
                  <input
                    type="text"
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    placeholder="Type a caption..."
                    className="w-full text-sm px-3 py-2 rounded-xl border border-zinc-200 focus:outline-none focus:border-zinc-900"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newTextFont}
                      onChange={(e) => setNewTextFont(e.target.value)}
                      className="text-xs border border-zinc-200 rounded-lg px-2.5 py-2 bg-white"
                    >
                      {FONT_CHOICES.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] flex items-center gap-1">
                        Text
                        <input
                          type="color"
                          value={newTextColor}
                          onChange={(e) => setNewTextColor(e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer"
                        />
                      </label>
                      <label className="text-[11px] flex items-center gap-1">
                        Pill
                        <input
                          type="color"
                          value={newTextBg === 'transparent' ? '#ffffff' : newTextBg}
                          onChange={(e) => setNewTextBg(e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                  <button
                    onClick={addTextOverlay}
                    className="w-full py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 cursor-pointer"
                  >
                    + Add Text to Strip
                  </button>
                </div>

                {/* Strip Footer Caption */}
                <div className="pt-4 border-t border-zinc-200 space-y-2">
                  <label className="text-xs font-mono uppercase text-zinc-500 block">
                    Frame Footer Text
                  </label>
                  <input
                    type="text"
                    value={studio.overrides.footerText ?? resolvedTheme.defaultFooterText}
                    onChange={(e) =>
                      updateStudio(
                        (prev) => ({
                          ...prev,
                          overrides: { ...prev.overrides, footerText: e.target.value },
                        }),
                        false
                      )
                    }
                    className="w-full text-xs px-3 py-2 rounded-xl border border-zinc-200"
                  />
                </div>

                {/* Date Stamp Toggle */}
                <div className="pt-4 border-t border-zinc-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Digicam LCD Date Stamp</span>
                    <button
                      onClick={() =>
                        updateStudio((prev) => ({
                          ...prev,
                          showDateStamp: !prev.showDateStamp,
                        }))
                      }
                      className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                        studio.showDateStamp
                          ? 'bg-amber-500 text-white'
                          : 'bg-zinc-200 text-zinc-600'
                      }`}
                    >
                      {studio.showDateStamp ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  {studio.showDateStamp && (
                    <input
                      type="text"
                      value={studio.dateStampText}
                      onChange={(e) =>
                        updateStudio(
                          (prev) => ({ ...prev, dateStampText: e.target.value }),
                          false
                        )
                      }
                      className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-zinc-200"
                    />
                  )}
                </div>
              </>
            )}

            {/* TAB 5: FREEHAND DOODLE */}
            {activeTab === 'doodle' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Freehand Doodle Pen</p>
                    <p className="text-xs text-zinc-500">
                      Draw hearts, signatures, or outlines directly on the preview.
                    </p>
                  </div>
                  <button
                    onClick={() => setDoodleActive((d) => !d)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                      doodleActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-zinc-900 text-white'
                    }`}
                  >
                    {doodleActive ? 'Drawing ON' : 'Start Drawing'}
                  </button>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-2">
                    Ink Color
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      '#FF6B9D',
                      '#111111',
                      '#FFFFFF',
                      '#00F5D4',
                      '#F59E0B',
                      '#6366F1',
                      '#EF4444',
                      '#10B981',
                    ].map((c) => (
                      <button
                        key={c}
                        onClick={() => setDoodleColor(c)}
                        className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                          doodleColor === c ? 'border-zinc-900 scale-110' : 'border-zinc-200'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Brush Size</span>
                    <span className="font-mono">{doodleWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={28}
                    value={doodleWidth}
                    onChange={(e) => setDoodleWidth(Number(e.target.value))}
                    className="w-full accent-zinc-900"
                  />
                </div>

                {studio.doodles.length > 0 && (
                  <button
                    onClick={() => updateStudio((prev) => ({ ...prev, doodles: [] }))}
                    className="w-full py-2 rounded-xl border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    Clear All Doodles ({studio.doodles.length})
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Opt-In Event Gallery Submission Modal */}
      {galleryModalOpen && event && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-indigo-600 font-mono text-xs uppercase font-bold">
              <Sparkles className="w-4 h-4" />
              Shared Event Gallery (Opt-In)
            </div>
            <h3 className="text-xl font-bold">Share to {event.name}?</h3>
            <p className="text-xs text-zinc-500">
              Your photo is private by default. Submitting is completely optional.
              {event.galleryModeration
                ? ' The event organiser will review it before it appears in the public gallery.'
                : ' It will appear in the event gallery immediately.'}
            </p>
            <div className="space-y-3">
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your name (optional)"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-zinc-200"
              />
              <input
                type="text"
                value={guestCaption}
                onChange={(e) => setGuestCaption(e.target.value)}
                placeholder="Add a caption (optional)"
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-zinc-200"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setGalleryModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold border border-zinc-200 hover:bg-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitToGallery}
                disabled={submittingGallery}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                {submittingGallery ? 'Submitting...' : 'Submit Photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
