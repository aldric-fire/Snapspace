'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Clock,
  Layers,
  Lock,
  Palette,
  QrCode,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { THEME_LIST, THEMES } from '@/engines/themes/themes';
import { getEvents, getProfile, toggleFavoriteTheme } from '@/store/storage';
import { SnapEvent, ThemeId } from '@/types';
import ThemePreviewCard from '@/components/ThemePreviewCard';

export default function HomePage() {
  const [recentThemes, setRecentThemes] = useState<ThemeId[]>([]);
  const [favoriteThemes, setFavoriteThemes] = useState<ThemeId[]>([]);
  const [featuredEvents, setFeaturedEvents] = useState<SnapEvent[]>([]);

  useEffect(() => {
    const profile = getProfile();
    setRecentThemes(profile.recentThemeIds);
    setFavoriteThemes(profile.favoriteThemeIds);
    setFeaturedEvents(getEvents().slice(0, 2));
  }, []);

  const handleToggleFav = (id: ThemeId) => {
    setFavoriteThemes(toggleFavoriteTheme(id));
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-zinc-900 overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-14 pb-20 px-4 sm:px-6 lg:px-8 border-b border-zinc-200/80">
        {/* Subtle atmospheric blobs */}
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="pointer-events-none absolute top-20 right-1/5 w-80 h-80 rounded-full bg-indigo-200/35 blur-3xl" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-zinc-200 shadow-xs text-xs font-mono font-semibold text-zinc-700"
            >
              <span className="w-2 h-2 rounded-full bg-[#FF4D79] animate-pulse" />
              No sign-up required • 100% private in-browser camera & canvas
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.02]"
            >
              Create your own{' '}
              <span className="italic font-serif font-normal text-[#FF4D79]">
                photobooth
              </span>{' '}
              universe.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="text-lg sm:text-xl text-zinc-600 max-w-xl leading-relaxed"
            >
              Snap instant photo strips, mix Korean 4-cut layouts with 35mm film grain or
              Cyberpunk HUDs, decorate in Creative Studio, or launch a branded QR photobooth
              for your next event.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <Link
                href="/booth"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-zinc-900 text-white text-sm font-bold hover:bg-zinc-800 transition shadow-xl shadow-zinc-900/15"
              >
                <Camera className="w-4 h-4" />
                Start Photobooth
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/events/create"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white border border-zinc-300 text-zinc-900 text-sm font-bold hover:bg-zinc-50 transition shadow-xs"
              >
                <QrCode className="w-4 h-4 text-indigo-600" />
                Create Event Booth
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 px-4 py-4 text-sm font-bold text-zinc-600 hover:text-zinc-900 transition"
              >
                <Wand2 className="w-4 h-4" />
                Open Studio
              </Link>
            </motion.div>

            {/* Quick Capability Pills */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-mono text-zinc-500">
              <span>✦ 6 Modular Themes</span>
              <span>✦ 7 Strip & Collage Layouts</span>
              <span>✦ Hi-Res Canvas Export</span>
              <span>✦ Printable Event QR Posters</span>
            </div>
          </div>

          {/* Right Visual: Expressive Layered Photostrip Playground */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[420px]">
            {/* Back Left: Vintage Film Strip */}
            <motion.div
              initial={{ opacity: 0, rotate: -14, x: -30 }}
              animate={{ opacity: 1, rotate: -9, x: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="w-44 bg-[#171513] text-[#F5EFE6] rounded-2xl p-3 shadow-2xl border border-[#3D352E] -mr-10 mt-10 hidden sm:block"
            >
              <div className="space-y-2">
                {['🎞️', '🌙', '☕'].map((ic, i) => (
                  <div
                    key={i}
                    className="aspect-[4/3] rounded-md bg-[#26221E] flex items-center justify-center text-2xl relative"
                  >
                    {ic}
                    <span className="absolute top-1 left-1.5 text-[8px] font-mono text-[#E09F3E]">
                      {i + 1}A
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[9px] font-serif text-center mt-2.5 tracking-widest opacity-80">
                KODAK 400TX
              </p>
            </motion.div>

            {/* Center Hero: Korean Life4Cuts Strip */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="relative z-10 w-56 bg-[#FFF4F7] rounded-3xl p-3.5 shadow-2xl border-2 border-[#FBCFE8]"
            >
              <div className="space-y-2.5">
                {[
                  { emoji: '🎀', bg: '#FFE3EC' },
                  { emoji: '✨', bg: '#FCE7F3' },
                  { emoji: '🍓', bg: '#FFF1F2' },
                  { emoji: '🫶', bg: '#FDE8EF' },
                ].map((slot, i) => (
                  <div
                    key={i}
                    className="aspect-[16/10] rounded-xl flex items-center justify-center text-3xl border border-white shadow-inner"
                    style={{ backgroundColor: slot.bg }}
                  >
                    {slot.emoji}
                  </div>
                ))}
              </div>
              <div className="text-center pt-3 pb-1">
                <p className="text-[11px] font-black tracking-wider text-[#3A2332]">
                  LIFE4CUTS ♡ 2026
                </p>
              </div>
              <span className="absolute -top-3 -right-3 px-2.5 py-1 rounded-full bg-[#FF4D79] text-white text-[10px] font-mono font-bold shadow-md rotate-6">
                LIVE BOOTH
              </span>
            </motion.div>

            {/* Back Right: Cyberpunk HUD Card */}
            <motion.div
              initial={{ opacity: 0, rotate: 14, x: 30 }}
              animate={{ opacity: 1, rotate: 8, x: 0 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="w-44 bg-[#090912] text-[#00F5D4] rounded-2xl p-3 shadow-2xl border border-[#FF2A85] -ml-10 -mt-12 hidden sm:block"
            >
              <div className="flex items-center justify-between text-[8px] font-mono mb-2">
                <span className="text-[#FF2A85]">● REC</span>
                <span>2077</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {['⚡', '👾', '🔮', '💾'].map((ic, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded bg-[#160B2E] border border-[#00F5D4]/30 flex items-center justify-center text-xl"
                  >
                    {ic}
                  </div>
                ))}
              </div>
              <p className="text-[8px] font-mono text-center mt-2.5 text-white/80">
                SYS//SNAPSPACE
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* RECENTLY USED THEMES */}
      {recentThemes.length > 0 && (
        <section className="py-6 px-4 sm:px-6 lg:px-8 bg-white border-b border-zinc-200/80">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-zinc-500 font-bold">
              <Clock className="w-3.5 h-3.5" /> Recently Used:
            </span>
            {recentThemes.map((id) => {
              const t = THEMES[id];
              if (!t) return null;
              return (
                <Link
                  key={id}
                  href={`/booth?theme=${id}`}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border border-zinc-200 hover:border-zinc-900 transition"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: t.palette.accent }}
                  />
                  {t.name}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* EXPLORE 6 MODULAR THEMES */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#FF4D79]">
                Modular Theme Engine
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight mt-1">
                Six distinct worlds. Mix them freely.
              </h2>
              <p className="text-zinc-600 mt-2 max-w-2xl text-sm sm:text-base">
                Every theme transforms the entire photobooth—frames, typography, overlays, film
                grain, and lighting. Want a Korean 4-cut layout with Vintage Film grain? Mix any
                property in one click.
              </p>
            </div>
            <Link
              href="/booth"
              className="text-sm font-bold inline-flex items-center gap-1.5 text-zinc-900 hover:text-[#FF4D79] transition shrink-0"
            >
              Launch Photobooth <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {THEME_LIST.map((theme) => (
              <ThemePreviewCard
                key={theme.id}
                theme={theme}
                isFavorite={favoriteThemes.includes(theme.id)}
                onToggleFavorite={handleToggleFav}
              />
            ))}
          </div>
        </div>
      </section>

      {/* THREE EXPERIENCES / CREATIVE STUDIO */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-zinc-200/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Camera,
              badge: '01 • Personal Booth',
              title: 'Instant camera capture',
              desc: 'Front/rear switching, mirror mode, configurable countdowns, shutter flash, and individual slot retakes—zero registration required.',
              href: '/booth',
              cta: 'Open Booth',
            },
            {
              icon: Palette,
              badge: '02 • Creative Studio',
              title: 'Non-destructive editing',
              desc: '9 filters, 7 fine tone sliders, draggable stickers, shapes, freehand doodles, Undo/Redo, and crisp Hi-Res PNG/JPEG rendering.',
              href: '/studio',
              cta: 'Explore Studio',
            },
            {
              icon: Layers,
              badge: '03 • Theme Mixing',
              title: 'Save custom presets',
              desc: 'Combine any layout, background pattern, decorative overlay, and color palette. Save your favorite mixes to your Personal Library.',
              href: '/library',
              cta: 'View Library',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-3xl bg-[#FAF8F5] border border-zinc-200 p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase font-bold text-zinc-500">
                      {card.badge}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-xl font-black tracking-tight">{card.title}</h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{card.desc}</p>
                </div>
                <Link
                  href={card.href}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-900 hover:text-[#FF4D79] transition"
                >
                  {card.cta} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* EVENT MODE SPOTLIGHT */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto rounded-[2.5rem] bg-zinc-900 text-white p-8 sm:p-12 lg:p-14 overflow-hidden relative">
          <div className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/25 blur-3xl" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 font-bold">
                <Sparkles className="w-3.5 h-3.5" /> First-Class Event Mode
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Turn any phone into your event&apos;s custom photobooth.
              </h2>
              <p className="text-zinc-300 text-base leading-relaxed max-w-xl">
                Upload your event logo, lock in branded frames and colors, generate a printable QR
                poster, and optionally collect guest strips in a moderated shared gallery.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/events/create"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-zinc-900 text-sm font-bold hover:bg-zinc-100 transition"
                >
                  <QrCode className="w-4 h-4" />
                  Launch Event Wizard
                </Link>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/10 text-white border border-white/15 text-sm font-bold hover:bg-white/15 transition"
                >
                  Explore Live Events
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                Try Live Demo Event Booths
              </p>
              {featuredEvents.map((evt) => (
                <Link
                  key={evt.id}
                  href={`/event/${evt.slug}`}
                  className="block rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 p-4 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm">{evt.name}</p>
                      <p className="text-xs font-mono text-zinc-400 mt-0.5">/event/{evt.slug}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-indigo-300 shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACY FOOTER */}
      <footer className="py-10 px-4 sm:px-6 lg:px-8 border-t border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2 font-mono">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Client-side photography • Zero forced accounts • Opt-in galleries only</span>
          </div>
          <p className="font-mono">SNAPSPACE © 2026</p>
        </div>
      </footer>
    </div>
  );
}
