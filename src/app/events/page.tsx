'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  ExternalLink,
  Lock,
  Plus,
  QrCode,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { getEvents } from '@/store/storage';
import { SnapEvent } from '@/types';
import { THEMES } from '@/engines/themes/themes';

export default function EventsHubPage() {
  const [events, setEvents] = useState<SnapEvent[]>([]);

  useEffect(() => {
    setEvents(getEvents());
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-zinc-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-bold">
              <QrCode className="w-3.5 h-3.5" /> Event Mode
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight mt-3">
              Host a branded photobooth for any event.
            </h1>
            <p className="text-zinc-600 mt-3 text-base">
              Birthdays, weddings, graduations, festivals, or corporate launches. Customise frames,
              upload your logo, print a QR poster, and let guests snap without downloading an app.
            </p>
          </div>
          <Link
            href="/events/create"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-zinc-900 text-white text-sm font-bold hover:bg-zinc-800 transition shadow-lg shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Create Event Photobooth
          </Link>
        </div>

        {/* Event Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((evt) => {
            const theme = THEMES[evt.themeId] ?? THEMES['korean-life4cuts'];
            const accent = evt.customThemeOverrides.accentColor ?? theme.palette.accent;
            return (
              <div
                key={evt.id}
                className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div
                  className="h-3 w-full"
                  style={{ backgroundColor: accent }}
                />
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {evt.logoDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={evt.logoDataUrl}
                          alt={evt.name}
                          className="w-12 h-12 rounded-2xl object-contain border border-zinc-200 bg-zinc-50 p-1"
                        />
                      ) : (
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-lg"
                          style={{ backgroundColor: accent }}
                        >
                          {evt.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h2 className="text-lg font-bold leading-tight">{evt.name}</h2>
                        <p className="text-xs font-mono text-zinc-500 mt-0.5">
                          /event/{evt.slug}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono uppercase font-bold px-2.5 py-1 rounded-full ${
                        evt.status === 'published'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {evt.status}
                    </span>
                  </div>

                  <p className="text-sm text-zinc-600 line-clamp-2">{evt.description}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 font-mono">
                    {evt.eventDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {evt.eventDate}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" /> {theme.name}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {evt.sessionsCount} sessions
                    </span>
                    {evt.accessMode === 'password' && (
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        <Lock className="w-3.5 h-3.5" /> Protected
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/events/${evt.slug}/manage`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-semibold hover:bg-zinc-100 transition"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Organiser Dashboard
                  </Link>
                  <Link
                    href={`/event/${evt.slug}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 transition"
                  >
                    Open Event Booth
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
