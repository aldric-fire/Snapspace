'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Camera,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  PauseCircle,
  PlayCircle,
  Save,
  Shield,
  Users,
  XCircle,
} from 'lucide-react';
import {
  getEventBySlug,
  getGallerySubmissions,
  updateGallerySubmissionStatus,
  upsertEvent,
} from '@/store/storage';
import { GallerySubmission, SnapEvent } from '@/types';
import { THEMES } from '@/engines/themes/themes';
import QRCodeCard from '@/components/events/QRCodeCard';
import { triggerDownload } from '@/engines/export/exportEngine';

export default function OrganiserDashboardPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [event, setEvent] = useState<SnapEvent | null | undefined>(undefined);
  const [submissions, setSubmissions] = useState<GallerySubmission[]>([]);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const found = getEventBySlug(slug);
    setEvent(found ?? null);
    if (found) {
      setSubmissions(getGallerySubmissions(found.slug));
    }
  }, [slug]);

  if (event === undefined) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm font-mono opacity-60">
        Loading Organiser Dashboard...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 space-y-4">
        <h1 className="text-2xl font-black">Event not found</h1>
        <Link href="/events" className="px-4 py-2 rounded-xl bg-zinc-900 text-white text-xs font-bold">
          Back to Events
        </Link>
      </div>
    );
  }

  const theme = THEMES[event.themeId] ?? THEMES['korean-life4cuts'];
  const accent = event.customThemeOverrides.accentColor ?? theme.palette.accent;

  const handleSave = (updated: SnapEvent) => {
    setEvent(updated);
    upsertEvent(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleModerate = (id: string, status: 'approved' | 'rejected') => {
    updateGallerySubmissionStatus(id, status);
    setSubmissions(getGallerySubmissions(event.slug));
  };

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const approvedCount = submissions.filter((s) => s.status === 'approved').length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-zinc-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Events
            </Link>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl font-black tracking-tight">{event.name}</h1>
              <span
                className={`text-xs font-mono uppercase font-bold px-2.5 py-1 rounded-full ${
                  event.status === 'published'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {event.status}
              </span>
            </div>
            <p className="text-xs font-mono text-zinc-500 mt-1">
              Organiser Dashboard • Theme: {theme.name}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() =>
                handleSave({
                  ...event,
                  status: event.status === 'published' ? 'paused' : 'published',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-bold hover:bg-zinc-50 cursor-pointer"
            >
              {event.status === 'published' ? (
                <>
                  <PauseCircle className="w-4 h-4 text-amber-600" /> Pause Booth
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4 text-emerald-600" /> Resume Booth
                </>
              )}
            </button>
            <Link
              href={`/event/${event.slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800"
            >
              Open Participant Booth
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Booth Sessions', value: event.sessionsCount, icon: Users },
            { label: 'Photos Captured', value: event.photosGeneratedCount, icon: Camera },
            { label: 'Approved Gallery', value: approvedCount, icon: CheckCircle2 },
            { label: 'Pending Review', value: pendingCount, icon: Shield },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div
                key={m.label}
                className="bg-white rounded-2xl border border-zinc-200 p-5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-mono uppercase text-zinc-500">{m.label}</p>
                  <p className="text-3xl font-black mt-1">{m.value}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-700">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Grid: QR + Live Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4">
            <QRCodeCard
              slug={event.slug}
              eventName={event.name}
              eventDate={event.eventDate}
              accentColor={accent}
            />
          </div>

          <div className="lg:col-span-8 bg-white rounded-3xl border border-zinc-200 p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Live Event Configuration</h2>
              {savedToast && (
                <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Changes Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                  Frame Footer Text
                </label>
                <input
                  type="text"
                  value={event.frameText}
                  onChange={(e) => setEvent({ ...event, frameText: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                  Watermark Text
                </label>
                <input
                  type="text"
                  value={event.watermarkText}
                  onChange={(e) => setEvent({ ...event, watermarkText: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                  Access Mode
                </label>
                <select
                  value={event.accessMode}
                  onChange={(e) =>
                    setEvent({
                      ...event,
                      accessMode: e.target.value as SnapEvent['accessMode'],
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm bg-white"
                >
                  <option value="public">Public Event Link</option>
                  <option value="unlisted">Unlisted Link</option>
                  <option value="password">Password Protected</option>
                </select>
              </div>
              {event.accessMode === 'password' && (
                <div>
                  <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                    Passcode
                  </label>
                  <input
                    type="text"
                    value={event.password ?? ''}
                    onChange={(e) => setEvent({ ...event, password: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm font-mono"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 pt-2">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={event.galleryEnabled}
                  onChange={(e) => setEvent({ ...event, galleryEnabled: e.target.checked })}
                  className="accent-zinc-900 w-4 h-4"
                />
                Shared Gallery Opt-In Enabled
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={event.galleryModeration}
                  onChange={(e) => setEvent({ ...event, galleryModeration: e.target.checked })}
                  className="accent-zinc-900 w-4 h-4"
                />
                Require Moderation Before Publishing
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={event.galleryPublic}
                  onChange={(e) => setEvent({ ...event, galleryPublic: e.target.checked })}
                  className="accent-zinc-900 w-4 h-4"
                />
                Participants Can Browse Approved Gallery
              </label>
            </div>

            <div className="flex justify-end pt-2 border-t border-zinc-100">
              <button
                onClick={() => handleSave(event)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold hover:bg-zinc-800 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Event Settings
              </button>
            </div>
          </div>
        </div>

        {/* Shared Gallery Moderation Queue */}
        <div className="bg-white rounded-3xl border border-zinc-200 p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Shared Event Gallery & Moderation</h2>
              <p className="text-xs text-zinc-500">
                Review participant submissions before they appear publicly.
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-500">
              {submissions.length} total submissions
            </span>
          </div>

          {submissions.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 space-y-2">
              <p className="text-sm font-bold text-zinc-700">No gallery submissions yet</p>
              <p className="text-xs text-zinc-500">
                Open the participant booth, snap a photo strip, and submit it to see moderation in action.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-zinc-200 overflow-hidden flex flex-col bg-zinc-50"
                >
                  <div className="p-3 flex-1 flex items-center justify-center bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sub.imageDataUrl}
                      alt={sub.authorName}
                      className="max-h-72 w-auto rounded-lg shadow-xs"
                    />
                  </div>
                  <div className="p-3.5 bg-white space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold">{sub.authorName}</p>
                        {sub.caption && (
                          <p className="text-[11px] text-zinc-500 truncate max-w-[160px]">
                            {sub.caption}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full ${
                          sub.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : sub.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleModerate(sub.id, 'approved')}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 cursor-pointer inline-flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleModerate(sub.id, 'rejected')}
                        className="flex-1 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-[11px] font-bold hover:bg-rose-100 cursor-pointer inline-flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        onClick={() =>
                          triggerDownload(sub.imageDataUrl, `${event.slug}-${sub.id}.jpg`)
                        }
                        className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 cursor-pointer"
                        title="Download"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
