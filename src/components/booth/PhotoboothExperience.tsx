'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  FlipHorizontal2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Timer,
  Upload,
  Wand2,
  Check,
  AlertCircle,
  ImagePlus,
} from 'lucide-react';
import { useCamera } from '@/engines/camera/useCamera';
import { useSession } from '@/store/sessionContext';
import {
  FILTER_PRESETS,
  getFilterCss,
  resolveTheme,
  THEME_LIST,
} from '@/engines/themes/themes';
import { getLayout, LAYOUT_LIST } from '@/engines/layouts/layouts';
import { CapturedPhoto, FilterId, LayoutId, SnapEvent } from '@/types';
import { incrementEventStats } from '@/store/storage';

interface PhotoboothExperienceProps {
  event?: SnapEvent | null;
  onProceedToStudio?: () => void;
}

function generateDemoPortraitDataUrl(shotIndex: number, accent: string, bg: string): string {
  const c = document.createElement('canvas');
  c.width = 960;
  c.height = 720;
  const ctx = c.getContext('2d')!;

  const palettes = [
    ['#FF9A9E', '#FAD0C4', '#FBC2EB'],
    ['#A18CD1', '#FBC2EB', '#8EC5FC'],
    ['#F6D365', '#FDA085', '#FF9A9E'],
    ['#84FAB0', '#8FD3F4', '#A6C1EE'],
  ];
  const p = palettes[shotIndex % palettes.length];
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, p[0]);
  g.addColorStop(0.5, p[1]);
  g.addColorStop(1, p[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // Abstract studio light orbs
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.arc(240 + shotIndex * 110, 220, 170, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = accent + '44';
  ctx.beginPath();
  ctx.arc(720 - shotIndex * 70, 520, 210, 0, Math.PI * 2);
  ctx.fill();

  // Stylized smiley / camera pose badge
  ctx.fillStyle = 'rgba(15,23,42,0.78)';
  ctx.font = '700 130px "Apple Color Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const poses = ['✌️', '😎', '🫶', '✨'];
  ctx.fillText(poses[shotIndex % poses.length], c.width / 2, c.height / 2 - 20);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "Space Mono", monospace';
  ctx.fillText(`STUDIO DEMO SHOT 0${shotIndex + 1}`, c.width / 2, c.height - 90);

  // Subtle frame line
  ctx.strokeStyle = bg;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, c.width - 48, c.height - 48);

  return c.toDataURL('image/jpeg', 0.92);
}

export default function PhotoboothExperience({
  event,
  onProceedToStudio,
}: PhotoboothExperienceProps) {
  const router = useRouter();
  const {
    photos,
    setPhotoAt,
    clearPhotos,
    studio,
    updateStudio,
    applyTheme,
    applyLayout,
  } = useSession();

  const {
    videoRef,
    status,
    errorMessage,
    devices,
    activeDeviceId,
    mirrored,
    setMirrored,
    startCamera,
    switchCamera,
    captureFrame,
  } = useCamera();

  const [countdownDuration, setCountdownDuration] = useState<number>(3);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState<boolean>(false);
  const [uploadTargetSlot, setUploadTargetSlot] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<boolean>(false);

  const resolvedTheme = resolveTheme(studio.themeId, studio.overrides);
  const layout = getLayout(studio.layoutId);
  const shotCount = layout.shotCount;

  const availableLayouts = event
    ? LAYOUT_LIST.filter((l) => event.allowedLayouts.includes(l.id))
    : LAYOUT_LIST;

  const availableFilters = event
    ? FILTER_PRESETS.filter((f) => event.allowedFilters.includes(f.id))
    : FILTER_PRESETS;

  useEffect(() => {
    startCamera();
    return () => {
      abortRef.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerFlash = useCallback(() => {
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 220);
  }, []);

  const sleep = (ms: number) => new Promise((res) => setTimeout(res, ms));

  const captureSingleSlot = useCallback(
    async (slotIdx: number) => {
      setActiveSlotIndex(slotIdx);
      if (countdownDuration > 0) {
        for (let c = countdownDuration; c >= 1; c--) {
          if (abortRef.current) return false;
          setCountdownValue(c);
          await sleep(950);
        }
      }
      if (abortRef.current) return false;
      setCountdownValue(0);
      triggerFlash();

      const dataUrl =
        status === 'ready'
          ? captureFrame()
          : generateDemoPortraitDataUrl(
              slotIdx,
              resolvedTheme.palette.accent,
              resolvedTheme.palette.background
            );

      if (dataUrl) {
        const photo: CapturedPhoto = {
          id: `shot-${Date.now()}-${slotIdx}`,
          dataUrl,
          capturedAt: Date.now(),
        };
        setPhotoAt(slotIdx, photo);
      }

      await sleep(320);
      setCountdownValue(null);
      return true;
    },
    [
      captureFrame,
      countdownDuration,
      resolvedTheme.palette.accent,
      resolvedTheme.palette.background,
      setPhotoAt,
      status,
      triggerFlash,
    ]
  );

  const handleStartAutoSession = async () => {
    if (isCapturing) return;
    abortRef.current = false;
    setIsCapturing(true);

    for (let i = 0; i < shotCount; i++) {
      if (abortRef.current) break;
      await captureSingleSlot(i);
      if (i < shotCount - 1 && !abortRef.current) {
        await sleep(500);
      }
    }

    if (event && !abortRef.current) {
      incrementEventStats(event.slug, 1, shotCount);
    }

    setActiveSlotIndex(null);
    setIsCapturing(false);
  };

  const handleRetakeSingle = async (slotIdx: number) => {
    if (isCapturing) return;
    abortRef.current = false;
    setIsCapturing(true);
    await captureSingleSlot(slotIdx);
    setActiveSlotIndex(null);
    setIsCapturing(false);
  };

  const handleGenerateAllDemoShots = () => {
    for (let i = 0; i < shotCount; i++) {
      setPhotoAt(i, {
        id: `demo-${Date.now()}-${i}`,
        dataUrl: generateDemoPortraitDataUrl(
          i,
          resolvedTheme.palette.accent,
          resolvedTheme.palette.background
        ),
        capturedAt: Date.now(),
      });
    }
    if (event) {
      incrementEventStats(event.slug, 1, shotCount);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files)
      .slice(0, shotCount)
      .forEach((file, offset) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            const targetIdx = files.length > 1 ? offset : uploadTargetSlot;
            setPhotoAt(targetIdx, {
              id: `upload-${Date.now()}-${targetIdx}`,
              dataUrl: reader.result,
              capturedAt: Date.now(),
            });
          }
        };
        reader.readAsDataURL(file);
      });

    e.target.value = '';
  };

  const capturedCount = Array.from({ length: shotCount }).filter((_, i) => Boolean(photos[i])).length;
  const allCaptured = capturedCount === shotCount;

  const handleProceed = () => {
    if (onProceedToStudio) {
      onProceedToStudio();
    } else {
      router.push('/studio');
    }
  };

  const isDarkTheme =
    resolvedTheme.id === 'vintage-film' || resolvedTheme.id === 'cyberpunk';

  return (
    <div
      className="min-h-[calc(100vh-4rem)] transition-colors duration-500 py-6 px-4 sm:px-6 lg:px-8"
      style={{
        backgroundColor: resolvedTheme.palette.background,
        color: resolvedTheme.palette.text,
      }}
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar: Theme / Event Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold"
                style={{
                  backgroundColor: resolvedTheme.palette.accent + '22',
                  color: resolvedTheme.palette.accent,
                  border: `1px solid ${resolvedTheme.palette.accent}44`,
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {event ? `Event Booth • ${event.name}` : resolvedTheme.name}
              </span>
              <span
                className="text-xs font-mono opacity-75"
                style={{ color: resolvedTheme.palette.mutedText }}
              >
                {layout.name} ({shotCount} {shotCount === 1 ? 'shot' : 'shots'})
              </span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-bold mt-1.5 tracking-tight"
              style={{ fontFamily: resolvedTheme.fontFamily }}
            >
              {event ? event.frameText || event.name : resolvedTheme.tagline}
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {capturedCount > 0 && (
              <button
                onClick={clearPhotos}
                disabled={isCapturing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium border transition hover:opacity-80 cursor-pointer"
                style={{
                  borderColor: resolvedTheme.palette.border,
                  backgroundColor: resolvedTheme.palette.surface,
                  color: resolvedTheme.palette.text,
                }}
              >
                <RotateCcw className="w-4 h-4" />
                Retake All
              </button>
            )}
            <button
              onClick={handleProceed}
              disabled={capturedCount === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                backgroundColor: resolvedTheme.palette.accent,
                color: resolvedTheme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
              }}
            >
              <Wand2 className="w-4 h-4" />
              {allCaptured ? 'Open Creative Studio →' : `Edit (${capturedCount}/${shotCount})`}
            </button>
          </div>
        </div>

        {/* Theme Switcher Strip (hidden if locked to an event) */}
        {!event && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {THEME_LIST.map((t) => {
              const active = t.id === studio.themeId;
              return (
                <button
                  key={t.id}
                  onClick={() => applyTheme(t.id)}
                  className="shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer"
                  style={{
                    backgroundColor: active ? t.palette.accent : resolvedTheme.palette.surface,
                    color: active
                      ? t.id === 'cyberpunk'
                        ? '#090912'
                        : '#FFFFFF'
                      : resolvedTheme.palette.text,
                    border: `1px solid ${active ? t.palette.accent : resolvedTheme.palette.border}`,
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/10"
                    style={{ backgroundColor: t.palette.background }}
                  />
                  {t.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Main Booth Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left/Center: Live Camera Viewfinder */}
          <div className="lg:col-span-8 space-y-4">
            <div
              className="relative overflow-hidden rounded-3xl aspect-[4/3] w-full flex items-center justify-center shadow-xl border-2"
              style={{
                backgroundColor: isDarkTheme ? '#0A0A0F' : '#111318',
                borderColor: resolvedTheme.palette.border,
              }}
            >
              {/* Live Video */}
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`w-full h-full object-cover transition-transform duration-300 ${
                  status === 'ready' ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  transform: mirrored ? 'scaleX(-1)' : 'none',
                  filter: getFilterCss(studio.filterId, studio.adjustments),
                }}
              />

              {/* Theme Viewfinder HUD Overlay */}
              {status === 'ready' && (
                <div className="pointer-events-none absolute inset-0 p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-mono text-white/90">
                    <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      LIVE • {resolvedTheme.name.toUpperCase()}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md">
                      {capturedCount}/{shotCount} CAPTURED
                    </span>
                  </div>
                  {resolvedTheme.effects.scanlines && (
                    <div
                      className="absolute inset-0 opacity-20"
                      style={{
                        backgroundImage:
                          'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,245,212,0.4) 4px)',
                      }}
                    />
                  )}
                  <div className="flex items-center justify-between text-xs font-mono text-white/75">
                    <span>{mirrored ? 'MIRROR ON' : 'MIRROR OFF'}</span>
                    <span>TIMER {countdownDuration === 0 ? 'INSTANT' : `${countdownDuration}S`}</span>
                  </div>
                </div>
              )}

              {/* Camera Unavailable / Denied Fallback */}
              {status !== 'ready' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white bg-zinc-950/90">
                  {status === 'requesting' ? (
                    <>
                      <RefreshCw className="w-10 h-10 animate-spin text-white/80 mb-3" />
                      <p className="text-base font-medium">Connecting to camera...</p>
                      <p className="text-xs text-zinc-400 mt-1">
                        Allow browser camera permission to start your live photobooth.
                      </p>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-10 h-10 text-amber-400 mb-3" />
                      <p className="text-base font-semibold max-w-md">
                        {errorMessage || 'Camera preview unavailable'}
                      </p>
                      <p className="text-xs text-zinc-400 mt-1.5 max-w-md">
                        No camera right now? Upload photos from your device or generate instant Studio Demo Shots to test the full editing & export pipeline.
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
                        <button
                          onClick={() => startCamera()}
                          className="px-4 py-2 rounded-xl bg-white text-zinc-900 text-sm font-semibold hover:bg-zinc-200 transition cursor-pointer"
                        >
                          Retry Camera
                        </button>
                        <button
                          onClick={() => {
                            setUploadTargetSlot(0);
                            fileInputRef.current?.click();
                          }}
                          className="px-4 py-2 rounded-xl bg-zinc-800 text-white text-sm font-semibold hover:bg-zinc-700 transition inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          Upload Photos
                        </button>
                        <button
                          onClick={handleGenerateAllDemoShots}
                          className="px-4 py-2 rounded-xl text-sm font-semibold transition inline-flex items-center gap-1.5 cursor-pointer"
                          style={{
                            backgroundColor: resolvedTheme.palette.accent,
                            color: resolvedTheme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
                          }}
                        >
                          <Sparkles className="w-4 h-4" />
                          Use Studio Demo Shots
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Countdown Overlay */}
              <AnimatePresence>
                {countdownValue !== null && (
                  <motion.div
                    key={countdownValue}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 1.5, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/25 backdrop-blur-[2px]"
                  >
                    <span className="text-8xl sm:text-9xl font-black text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
                      {countdownValue === 0 ? 'SNAP!' : countdownValue}
                    </span>
                    {activeSlotIndex !== null && (
                      <span className="mt-2 px-3 py-1 rounded-full bg-black/60 text-white text-xs font-mono">
                        SHOT {activeSlotIndex + 1} OF {shotCount}
                      </span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Shutter Flash Overlay */}
              <AnimatePresence>
                {flashActive && (
                  <motion.div
                    initial={{ opacity: 0.95 }}
                    animate={{ opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24 }}
                    className="pointer-events-none absolute inset-0 bg-white z-30"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Camera Controls Bar */}
            <div
              className="rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: resolvedTheme.palette.surface,
                borderColor: resolvedTheme.palette.border,
              }}
            >
              <div className="flex items-center gap-2 flex-wrap">
                {/* Countdown selector */}
                <div
                  className="inline-flex items-center gap-1 p-1 rounded-xl border"
                  style={{ borderColor: resolvedTheme.palette.border }}
                >
                  <Timer className="w-4 h-4 ml-2 opacity-60" />
                  {[0, 3, 5, 10].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setCountdownDuration(sec)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer"
                      style={{
                        backgroundColor:
                          countdownDuration === sec ? resolvedTheme.palette.accent : 'transparent',
                        color:
                          countdownDuration === sec
                            ? resolvedTheme.id === 'cyberpunk'
                              ? '#090912'
                              : '#FFFFFF'
                            : resolvedTheme.palette.text,
                      }}
                    >
                      {sec === 0 ? '0s' : `${sec}s`}
                    </button>
                  ))}
                </div>

                {/* Mirror toggle */}
                <button
                  onClick={() => setMirrored((m) => !m)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer"
                  style={{
                    borderColor: mirrored ? resolvedTheme.palette.accent : resolvedTheme.palette.border,
                    backgroundColor: mirrored ? resolvedTheme.palette.accent + '18' : 'transparent',
                  }}
                  title="Toggle Mirror Mode"
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  Mirror
                </button>

                {/* Switch camera */}
                <button
                  onClick={() => switchCamera()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer hover:opacity-80"
                  style={{ borderColor: resolvedTheme.palette.border }}
                  title="Switch Front/Rear Camera"
                >
                  <SwitchCamera className="w-4 h-4" />
                  Flip
                </button>

                {devices.length > 1 && (
                  <select
                    value={activeDeviceId ?? ''}
                    onChange={(e) => switchCamera(e.target.value)}
                    className="text-xs px-2.5 py-2 rounded-xl border bg-transparent max-w-[160px]"
                    style={{ borderColor: resolvedTheme.palette.border }}
                  >
                    {devices.map((d) => (
                      <option key={d.deviceId} value={d.deviceId} className="text-zinc-900">
                        {d.label}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  onClick={() => {
                    setUploadTargetSlot(Math.min(capturedCount, shotCount - 1));
                    fileInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer hover:opacity-80"
                  style={{ borderColor: resolvedTheme.palette.border }}
                >
                  <ImagePlus className="w-4 h-4" />
                  Upload
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>

              {/* Primary Capture Button */}
              <button
                onClick={handleStartAutoSession}
                disabled={isCapturing}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold shadow-lg transition transform active:scale-95 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: resolvedTheme.palette.accent,
                  color: resolvedTheme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
                }}
              >
                <Camera className="w-5 h-5" />
                {isCapturing
                  ? `Capturing ${activeSlotIndex !== null ? activeSlotIndex + 1 : 1}/${shotCount}...`
                  : `Start ${shotCount}-Shot Booth`}
              </button>
            </div>

            {/* Quick Theme Mixing Bar: Layout + Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Layout Selector */}
              <div
                className="rounded-2xl p-4 border"
                style={{
                  backgroundColor: resolvedTheme.palette.surface,
                  borderColor: resolvedTheme.palette.border,
                }}
              >
                <p className="text-xs font-mono uppercase tracking-wider opacity-70 mb-2.5">
                  Photo Layout
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableLayouts.map((l) => {
                    const active = l.id === studio.layoutId;
                    return (
                      <button
                        key={l.id}
                        onClick={() => applyLayout(l.id as LayoutId)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                        style={{
                          backgroundColor: active ? resolvedTheme.palette.accent : 'transparent',
                          color: active
                            ? resolvedTheme.id === 'cyberpunk'
                              ? '#090912'
                              : '#FFFFFF'
                            : resolvedTheme.palette.text,
                          border: `1px solid ${
                            active ? resolvedTheme.palette.accent : resolvedTheme.palette.border
                          }`,
                        }}
                      >
                        {l.shortName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Filter Mixer */}
              <div
                className="rounded-2xl p-4 border"
                style={{
                  backgroundColor: resolvedTheme.palette.surface,
                  borderColor: resolvedTheme.palette.border,
                }}
              >
                <p className="text-xs font-mono uppercase tracking-wider opacity-70 mb-2.5">
                  Live Filter (Theme Mix)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {availableFilters.map((f) => {
                    const active = f.id === studio.filterId;
                    return (
                      <button
                        key={f.id}
                        onClick={() =>
                          updateStudio((prev) => ({ ...prev, filterId: f.id as FilterId }))
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer"
                        style={{
                          backgroundColor: active ? resolvedTheme.palette.accent : 'transparent',
                          color: active
                            ? resolvedTheme.id === 'cyberpunk'
                              ? '#090912'
                              : '#FFFFFF'
                            : resolvedTheme.palette.text,
                          border: `1px solid ${
                            active ? resolvedTheme.palette.accent : resolvedTheme.palette.border
                          }`,
                        }}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ background: f.swatch }}
                        />
                        {f.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Captured Filmstrip & Individual Retakes */}
          <div
            className="lg:col-span-4 rounded-3xl p-5 border space-y-4"
            style={{
              backgroundColor: resolvedTheme.palette.surface,
              borderColor: resolvedTheme.palette.border,
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider font-mono">
                  Session Roll
                </h2>
                <p className="text-xs opacity-70">
                  Click any slot to retake or upload a photo.
                </p>
              </div>
              <span
                className="text-xs font-mono font-bold px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: resolvedTheme.palette.accent + '20',
                  color: resolvedTheme.palette.accent,
                }}
              >
                {capturedCount}/{shotCount}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
              {Array.from({ length: shotCount }).map((_, idx) => {
                const photo = photos[idx];
                const isTarget = activeSlotIndex === idx;
                return (
                  <div
                    key={idx}
                    className="group relative rounded-2xl overflow-hidden border aspect-[4/3] flex items-center justify-center transition"
                    style={{
                      borderColor: isTarget
                        ? resolvedTheme.palette.accent
                        : resolvedTheme.palette.border,
                      backgroundColor: resolvedTheme.palette.backgroundSecondary,
                    }}
                  >
                    {photo ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.dataUrl}
                          alt={`Captured shot ${idx + 1}`}
                          className="w-full h-full object-cover"
                          style={{
                            filter: getFilterCss(studio.filterId, studio.adjustments),
                          }}
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleRetakeSingle(idx)}
                            disabled={isCapturing}
                            className="px-3 py-1.5 rounded-lg bg-white text-zinc-900 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            Retake
                          </button>
                          <button
                            onClick={() => {
                              setUploadTargetSlot(idx);
                              fileInputRef.current?.click();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            Replace
                          </button>
                        </div>
                        <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </>
                    ) : (
                      <button
                        onClick={() => handleRetakeSingle(idx)}
                        disabled={isCapturing}
                        className="flex flex-col items-center gap-1.5 text-xs font-semibold opacity-70 hover:opacity-100 transition cursor-pointer p-4"
                      >
                        <Camera className="w-5 h-5" />
                        <span>Capture Shot {idx + 1}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {capturedCount === 0 && (
              <button
                onClick={handleGenerateAllDemoShots}
                className="w-full py-2.5 rounded-xl border text-xs font-semibold transition hover:opacity-80 cursor-pointer flex items-center justify-center gap-1.5"
                style={{ borderColor: resolvedTheme.palette.border }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Fill with Studio Demo Shots
              </button>
            )}

            {capturedCount > 0 && (
              <button
                onClick={handleProceed}
                className="w-full py-3 rounded-2xl text-sm font-bold shadow-md transition hover:opacity-95 cursor-pointer flex items-center justify-center gap-2"
                style={{
                  backgroundColor: resolvedTheme.palette.accent,
                  color: resolvedTheme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
                }}
              >
                <Wand2 className="w-4 h-4" />
                Customize in Creative Studio
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
