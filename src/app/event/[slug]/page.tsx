'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Calendar,
  Camera,
  Download,
  Images,
  Lock,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { getEventBySlug, getGallerySubmissions } from '@/store/storage';
import { GallerySubmission, SnapEvent } from '@/types';
import { resolveTheme } from '@/engines/themes/themes';
import { useSession } from '@/store/sessionContext';
import PhotoboothExperience from '@/components/booth/PhotoboothExperience';
import CreativeStudio from '@/components/studio/CreativeStudio';
import { triggerDownload } from '@/engines/export/exportEngine';

type ParticipantView = 'welcome' | 'booth' | 'studio' | 'gallery';

export default function EventParticipantPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const { applyEventContext, clearPhotos } = useSession();

  const [event, setEvent] = useState<SnapEvent | null | undefined>(undefined);
  const [view, setView] = useState<ParticipantView>('welcome');
  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState(false);
  const [gallery, setGallery] = useState<GallerySubmission[]>([]);

  useEffect(() => {
    if (!slug) return;
    const found = getEventBySlug(slug);
    setEvent(found ?? null);
    if (found) {
      applyEventContext(found);
      clearPhotos();
      setUnlocked(found.accessMode !== 'password');
      setGallery(
        getGallerySubmissions(found.slug).filter((s) => s.status === 'approved')
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (event === undefined) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-mono opacity-60">
        Loading Event Photobooth...
      </div>
    );
  }

  if (event === null) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500" />
        <h1 className="text-2xl font-black">Event Not Found</h1>
        <p className="text-sm text-zinc-500 max-w-md">
          We couldn&apos;t find an event at <span className="font-mono">/event/{slug}</span>. Check
          the URL or create a new event photobooth.
        </p>
        <Link
          href="/events"
          className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold"
        >
          Browse Events
        </Link>
      </div>
    );
  }

  const isExpired = Boolean(event.expiresAt && new Date(event.expiresAt) < new Date());
  if (event.status === 'paused' || isExpired) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-amber-500" />
        <h1 className="text-2xl font-black">{event.name}</h1>
        <p className="text-sm text-zinc-500 max-w-md">
          {isExpired
            ? 'This event photobooth has expired.'
            : 'This event photobooth is currently paused by the organiser.'}
        </p>
        <Link
          href="/"
          className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold"
        >
          Go to SNAPSPACE
        </Link>
      </div>
    );
  }

  const theme = resolveTheme(event.themeId, event.customThemeOverrides);

  // Password Gate
  if (!unlocked && event.accessMode === 'password') {
    return (
      <div
        className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4"
        style={{ backgroundColor: theme.palette.background, color: theme.palette.text }}
      >
        <div
          className="max-w-md w-full rounded-3xl p-8 border shadow-xl text-center space-y-5"
          style={{
            backgroundColor: theme.palette.surface,
            borderColor: theme.palette.border,
          }}
        >
          <div
            className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
            style={{ backgroundColor: theme.palette.accent + '22', color: theme.palette.accent }}
          >
            <Lock className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black">{event.name}</h1>
            <p className="text-xs opacity-70 mt-1">
              Enter the event passcode to access this private photobooth.
            </p>
          </div>
          <input
            type="password"
            value={passInput}
            onChange={(e) => {
              setPassInput(e.target.value);
              setPassError(false);
            }}
            placeholder="Event Passcode"
            className="w-full px-4 py-3 rounded-xl border text-center font-mono text-sm bg-transparent"
            style={{ borderColor: passError ? '#F43F5E' : theme.palette.border }}
          />
          {passError && (
            <p className="text-xs text-rose-500 font-semibold">Incorrect passcode. Try again.</p>
          )}
          <button
            onClick={() => {
              if (!event.password || passInput.trim() === event.password) {
                setUnlocked(true);
              } else {
                setPassError(true);
              }
            }}
            className="w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: theme.palette.accent,
              color: theme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
            }}
          >
            Unlock Event Booth
          </button>
        </div>
      </div>
    );
  }

  if (view === 'booth') {
    return (
      <PhotoboothExperience
        event={event}
        onProceedToStudio={() => setView('studio')}
      />
    );
  }

  if (view === 'studio') {
    return (
      <CreativeStudio
        event={event}
        backHref={`/event/${event.slug}`}
      />
    );
  }

  if (view === 'gallery') {
    const approved = getGallerySubmissions(event.slug).filter((s) => s.status === 'approved');
    return (
      <div
        className="min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6"
        style={{ backgroundColor: theme.palette.background, color: theme.palette.text }}
      >
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase opacity-70">Shared Event Gallery</p>
              <h1 className="text-3xl font-black">{event.name}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setView('welcome')}
                className="px-4 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ borderColor: theme.palette.border }}
              >
                Back to Welcome
              </button>
              <button
                onClick={() => setView('booth')}
                className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: theme.palette.accent,
                  color: theme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
                }}
              >
                <Camera className="w-4 h-4" /> Take Photos
              </button>
            </div>
          </div>

          {approved.length === 0 ? (
            <div
              className="rounded-3xl border p-12 text-center space-y-3"
              style={{
                backgroundColor: theme.palette.surface,
                borderColor: theme.palette.border,
              }}
            >
              <Images className="w-10 h-10 mx-auto opacity-40" />
              <p className="text-base font-bold">No photos in the shared gallery yet.</p>
              <p className="text-xs opacity-70">
                Be the first to snap a photo strip and opt in to share it here!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {approved.map((item) => (
                <div
                  key={item.id}
                  className="rounded-3xl border overflow-hidden shadow-sm flex flex-col"
                  style={{
                    backgroundColor: theme.palette.surface,
                    borderColor: theme.palette.border,
                  }}
                >
                  <div className="p-4 flex-1 flex items-center justify-center bg-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageDataUrl}
                      alt={item.caption || item.authorName}
                      className="max-h-96 w-auto rounded-xl shadow-md"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{item.authorName}</p>
                      {item.caption && <p className="text-xs opacity-70">{item.caption}</p>}
                    </div>
                    <button
                      onClick={() => triggerDownload(item.imageDataUrl, `${event.slug}-${item.id}.jpg`)}
                      className="p-2 rounded-xl border hover:opacity-80 cursor-pointer"
                      style={{ borderColor: theme.palette.border }}
                      title="Download"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Branded Event Welcome Screen
  return (
    <div
      className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-8"
      style={{ backgroundColor: theme.palette.background, color: theme.palette.text }}
    >
      <div
        className="max-w-2xl w-full rounded-[2rem] border p-8 sm:p-12 text-center shadow-2xl space-y-6"
        style={{
          backgroundColor: theme.palette.surface,
          borderColor: theme.palette.border,
        }}
      >
        {event.logoDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.logoDataUrl}
            alt={event.name}
            className="h-20 w-auto object-contain mx-auto"
          />
        ) : (
          <div
            className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-2xl font-black shadow-md"
            style={{
              backgroundColor: theme.palette.accent,
              color: theme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
            }}
          >
            {event.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="space-y-2">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider px-3 py-1 rounded-full font-bold"
            style={{
              backgroundColor: theme.palette.accent + '20',
              color: theme.palette.accent,
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Official Event Photobooth
          </span>
          <h1
            className="text-3xl sm:text-5xl font-black tracking-tight"
            style={{ fontFamily: theme.fontFamily }}
          >
            {event.name}
          </h1>
          {event.eventDate && (
            <p className="inline-flex items-center gap-1.5 text-xs font-mono opacity-75">
              <Calendar className="w-3.5 h-3.5" /> {event.eventDate}
            </p>
          )}
          <p className="text-sm sm:text-base opacity-80 max-w-lg mx-auto pt-1">
            {event.description}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setView('booth')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl text-base font-bold shadow-lg transition transform hover:scale-[1.02] cursor-pointer"
            style={{
              backgroundColor: theme.palette.accent,
              color: theme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
            }}
          >
            <Camera className="w-5 h-5" />
            Start Photobooth
          </button>

          {event.galleryEnabled && event.galleryPublic && (
            <button
              onClick={() => {
                setGallery(
                  getGallerySubmissions(event.slug).filter((s) => s.status === 'approved')
                );
                setView('gallery');
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border text-sm font-bold transition hover:opacity-80 cursor-pointer"
              style={{ borderColor: theme.palette.border }}
            >
              <Images className="w-4 h-4" />
              Event Gallery ({gallery.length})
            </button>
          )}
        </div>

        <p className="text-[11px] font-mono opacity-60 pt-2">
          No sign-up required • Photos processed privately in your browser
        </p>
      </div>
    </div>
  );
}
