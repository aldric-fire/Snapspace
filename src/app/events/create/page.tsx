'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ImagePlus,
  Lock,
  Palette,
  Rocket,
  Shield,
  Sparkles,
} from 'lucide-react';
import { FILTER_PRESETS, THEME_LIST, THEMES } from '@/engines/themes/themes';
import { LAYOUT_LIST } from '@/engines/layouts/layouts';
import { upsertEvent } from '@/store/storage';
import { FilterId, LayoutId, SnapEvent, ThemeId } from '@/types';

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40) || `event-${Date.now().toString().slice(-4)}`
  );
}

export default function CreateEventWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);

  // Step 1: Event Basics
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('2026-08-15');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);

  // Step 2: Theme & Branding
  const [themeId, setThemeId] = useState<ThemeId>('korean-life4cuts');
  const [accentColor, setAccentColor] = useState('#FF6B9D');
  const [bgColor, setBgColor] = useState('');
  const [frameText, setFrameText] = useState('');
  const [watermarkText, setWatermarkText] = useState('SNAPSPACE EVENT');
  const [customStickers, setCustomStickers] = useState('🎉,✨,🥂,💖,🎂');

  // Step 3: Layouts & Filters
  const [allowedLayouts, setAllowedLayouts] = useState<LayoutId[]>([
    'strip-4',
    'grid-2x2',
    'polaroid-collage',
  ]);
  const [allowedFilters, setAllowedFilters] = useState<FilterId[]>([
    'none',
    'soft',
    'warm',
    'vintage',
    'bw',
  ]);

  // Step 4: Access & Gallery
  const [accessMode, setAccessMode] = useState<'public' | 'unlisted' | 'password'>('public');
  const [password, setPassword] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [galleryEnabled, setGalleryEnabled] = useState(true);
  const [galleryModeration, setGalleryModeration] = useState(true);
  const [galleryPublic, setGalleryPublic] = useState(true);
  const [downloadFormats, setDownloadFormats] = useState<Array<'png' | 'jpeg'>>(['png', 'jpeg']);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toggleLayout = (id: LayoutId) => {
    setAllowedLayouts((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const toggleFilter = (id: FilterId) => {
    setAllowedFilters((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const handlePublish = () => {
    const finalName = name.trim() || 'My Snapspace Event';
    const finalSlug = slug.trim() ? slugify(slug) : slugify(finalName);

    const newEvent: SnapEvent = {
      id: `evt-${Date.now()}`,
      slug: finalSlug,
      name: finalName,
      description:
        description.trim() || `Welcome to the ${finalName} interactive digital photobooth!`,
      eventDate,
      logoDataUrl,
      themeId,
      customThemeOverrides: {
        accentColor: accentColor || undefined,
        backgroundColor: bgColor || undefined,
        footerText: frameText.trim() || finalName.toUpperCase(),
      },
      allowedLayouts,
      allowedFilters,
      frameText: frameText.trim() || finalName.toUpperCase(),
      watermarkText: watermarkText.trim(),
      customStickers: customStickers
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      accessMode,
      password: accessMode === 'password' ? password : undefined,
      expiresAt: expiresAt || undefined,
      galleryEnabled,
      galleryModeration,
      galleryPublic,
      downloadFormats,
      status: 'published',
      sessionsCount: 0,
      photosGeneratedCount: 0,
      createdAt: Date.now(),
    };

    upsertEvent(newEvent);
    router.push(`/events/${finalSlug}/manage`);
  };

  const activeTheme = THEMES[themeId];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-zinc-900 py-8 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-900"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>
          <span className="text-xs font-mono text-zinc-500">Step {step} of 4</span>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-2">
          {['1. Event Info', '2. Theme & Brand', '3. Layouts & Tone', '4. Access & Publish'].map(
            (label, idx) => {
              const s = idx + 1;
              return (
                <button
                  key={label}
                  onClick={() => setStep(s)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer text-left ${
                    step === s
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : step > s
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-zinc-500 border-zinc-200'
                  }`}
                >
                  {label}
                </button>
              );
            }
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Wizard Form */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 space-y-6 shadow-xs">
            {step === 1 && (
              <div className="space-y-4">
                <h1 className="text-2xl font-black tracking-tight">Event Details & Logo</h1>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                      Event Name *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (!slug) setSlug(slugify(e.target.value));
                      }}
                      placeholder="e.g., Maya's 25th Birthday Bash"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                        Custom URL Slug
                      </label>
                      <div className="flex items-center border border-zinc-200 rounded-xl overflow-hidden">
                        <span className="px-3 py-2.5 bg-zinc-50 text-xs font-mono text-zinc-500 border-r border-zinc-200">
                          /event/
                        </span>
                        <input
                          type="text"
                          value={slug}
                          onChange={(e) => setSlug(slugify(e.target.value))}
                          placeholder="maya-25th"
                          className="flex-1 px-3 py-2.5 text-sm font-mono focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                        Event Date
                      </label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                      Welcome Message / Description
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Strike a pose and grab a keepsake photo strip!"
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:border-zinc-900"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono uppercase text-zinc-500 block mb-1.5">
                      Event Logo (Appears on Welcome Screen & Printed Frame)
                    </label>
                    <label className="flex items-center justify-center gap-2 border-2 border-dashed border-zinc-300 rounded-2xl p-5 cursor-pointer hover:border-zinc-500 transition">
                      <ImagePlus className="w-5 h-5 text-zinc-500" />
                      <span className="text-xs font-semibold text-zinc-600">
                        {logoDataUrl ? 'Logo Uploaded — Click to Replace' : 'Upload PNG / JPG Logo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoUpload}
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                  <Palette className="w-6 h-6" /> Theme & Frame Branding
                </h1>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {THEME_LIST.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setThemeId(t.id);
                        setAccentColor(t.palette.accent);
                      }}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                        themeId === t.id
                          ? 'border-zinc-900 ring-2 ring-zinc-900/15 bg-zinc-50'
                          : 'border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <div
                        className="h-8 rounded-lg mb-2 border border-black/10"
                        style={{
                          background: `linear-gradient(135deg, ${t.palette.background} 55%, ${t.palette.accent} 100%)`,
                        }}
                      />
                      <p className="text-xs font-bold">{t.name}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{t.tagline}</p>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                      Frame Footer Text
                    </label>
                    <input
                      type="text"
                      value={frameText}
                      onChange={(e) => setFrameText(e.target.value)}
                      placeholder="e.g., MAYA TURNS 25 ♡"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                      Subtle Watermark
                    </label>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="e.g., #MAYA2026"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <label className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 text-xs font-semibold">
                    Brand Accent Color
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-xl border border-zinc-200 text-xs font-semibold">
                    Custom Frame BG
                    <input
                      type="color"
                      value={bgColor || activeTheme.palette.background}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                  </label>
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                    Custom Event Stickers (comma-separated emojis)
                  </label>
                  <input
                    type="text"
                    value={customStickers}
                    onChange={(e) => setCustomStickers(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <h1 className="text-2xl font-black tracking-tight">
                  Configure Available Layouts & Filters
                </h1>
                <div>
                  <p className="text-xs font-mono uppercase text-zinc-500 mb-2.5">
                    Layouts Participants Can Choose
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {LAYOUT_LIST.map((l) => {
                      const active = allowedLayouts.includes(l.id);
                      return (
                        <button
                          key={l.id}
                          onClick={() => toggleLayout(l.id)}
                          className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? 'border-zinc-900 bg-zinc-900 text-white'
                              : 'border-zinc-200 hover:bg-zinc-50'
                          }`}
                        >
                          <p className="text-xs font-bold">{l.name}</p>
                          <p className={`text-[11px] mt-0.5 ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                            {l.shotCount} shots
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase text-zinc-500 mb-2.5">
                    Allowed Filters
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {FILTER_PRESETS.map((f) => {
                      const active = allowedFilters.includes(f.id);
                      return (
                        <button
                          key={f.id}
                          onClick={() => toggleFilter(f.id)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'border-zinc-200 hover:bg-zinc-50'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          {f.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase text-zinc-500 mb-2">
                    Download Formats
                  </p>
                  <div className="flex gap-2">
                    {(['png', 'jpeg'] as const).map((fmt) => {
                      const active = downloadFormats.includes(fmt);
                      return (
                        <button
                          key={fmt}
                          onClick={() =>
                            setDownloadFormats((prev) =>
                              prev.includes(fmt)
                                ? prev.length > 1
                                  ? prev.filter((x) => x !== fmt)
                                  : prev
                                : [...prev, fmt]
                            )
                          }
                          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase border cursor-pointer ${
                            active
                              ? 'bg-zinc-900 text-white border-zinc-900'
                              : 'border-zinc-200 text-zinc-600'
                          }`}
                        >
                          {fmt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <h1 className="text-2xl font-black tracking-tight flex items-center gap-2">
                  <Shield className="w-6 h-6" /> Access Controls & Shared Gallery
                </h1>

                <div className="space-y-2.5">
                  <p className="text-xs font-mono uppercase text-zinc-500">Event Access</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['public', 'Public Link', 'Anyone with link'],
                        ['unlisted', 'Unlisted', 'Hidden from hub'],
                        ['password', 'Password', 'Requires passcode'],
                      ] as const
                    ).map(([mode, title, desc]) => (
                      <button
                        key={mode}
                        onClick={() => setAccessMode(mode)}
                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                          accessMode === mode
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 hover:bg-zinc-50'
                        }`}
                      >
                        <p className="text-xs font-bold">{title}</p>
                        <p className={`text-[11px] mt-0.5 ${accessMode === mode ? 'text-zinc-300' : 'text-zinc-500'}`}>
                          {desc}
                        </p>
                      </button>
                    ))}
                  </div>
                  {accessMode === 'password' && (
                    <div className="flex items-center gap-2 pt-1">
                      <Lock className="w-4 h-4 text-zinc-400" />
                      <input
                        type="text"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Set event passcode (e.g., PARTY2026)"
                        className="flex-1 px-3.5 py-2 rounded-xl border border-zinc-200 text-sm font-mono"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                    Optional Event Expiry Date
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="px-3.5 py-2 rounded-xl border border-zinc-200 text-sm"
                  />
                </div>

                <div className="space-y-3 pt-2 border-t border-zinc-200">
                  <p className="text-xs font-mono uppercase text-zinc-500">
                    Privacy-First Shared Gallery
                  </p>
                  <label className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 cursor-pointer">
                    <div>
                      <p className="text-sm font-bold">Enable Opt-In Event Gallery</p>
                      <p className="text-xs text-zinc-500">
                        Participants can optionally submit finished strips to the event gallery.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={galleryEnabled}
                      onChange={(e) => setGalleryEnabled(e.target.checked)}
                      className="w-5 h-5 accent-zinc-900"
                    />
                  </label>
                  {galleryEnabled && (
                    <>
                      <label className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 cursor-pointer">
                        <div>
                          <p className="text-sm font-bold">Require Organiser Moderation</p>
                          <p className="text-xs text-zinc-500">
                            Approve submissions in your dashboard before they become visible.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={galleryModeration}
                          onChange={(e) => setGalleryModeration(e.target.checked)}
                          className="w-5 h-5 accent-zinc-900"
                        />
                      </label>
                      <label className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 cursor-pointer">
                        <div>
                          <p className="text-sm font-bold">Allow Participants to Browse Gallery</p>
                          <p className="text-xs text-zinc-500">
                            Turn off for organiser-only private collection.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={galleryPublic}
                          onChange={(e) => setGalleryPublic(e.target.checked)}
                          className="w-5 h-5 accent-zinc-900"
                        />
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Wizard Navigation */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-200">
              <button
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1}
                className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-semibold disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              {step < 4 ? (
                <button
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 cursor-pointer"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handlePublish}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 shadow-md cursor-pointer"
                >
                  <Rocket className="w-4 h-4" />
                  Publish Event Photobooth
                </button>
              )}
            </div>
          </div>

          {/* Live Branded Preview Card */}
          <div className="lg:col-span-4 rounded-3xl border border-zinc-200 p-6 shadow-xs space-y-4" style={{ backgroundColor: bgColor || activeTheme.palette.background, color: activeTheme.palette.text }}>
            <div className="flex items-center justify-between text-[11px] font-mono uppercase opacity-75">
              <span>Live Frame Preview</span>
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white/90 text-zinc-900 rounded-2xl p-4 shadow-md space-y-3">
              {logoDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoDataUrl} alt="Event logo" className="h-10 object-contain mx-auto" />
              )}
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="aspect-[4/3] rounded-lg flex items-center justify-center text-[10px] font-mono text-zinc-400"
                    style={{ backgroundColor: activeTheme.palette.backgroundSecondary }}
                  >
                    SHOT 0{n}
                  </div>
                ))}
              </div>
              <div className="text-center pt-1">
                <p className="text-xs font-black tracking-wide" style={{ color: accentColor }}>
                  {frameText || name || 'YOUR EVENT NAME'}
                </p>
                <p className="text-[10px] font-mono text-zinc-400">
                  {eventDate} • {watermarkText}
                </p>
              </div>
            </div>
            <p className="text-xs opacity-80">
              URL: <span className="font-mono font-bold">/event/{slug || 'your-event'}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
