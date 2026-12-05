'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Bookmark,
  Download,
  Heart,
  Sparkles,
  Trash2,
  User,
  Wand2,
} from 'lucide-react';
import {
  deletePreset,
  deleteSavedPhoto,
  getProfile,
  getSavedPhotos,
  getSavedPresets,
  saveProfile,
  toggleFavoriteTheme,
} from '@/store/storage';
import { SavedPhoto, SavedPreset, ThemeId, UserProfile } from '@/types';
import { THEME_LIST, THEMES } from '@/engines/themes/themes';
import { useSession } from '@/store/sessionContext';
import { triggerDownload } from '@/engines/export/exportEngine';
import ThemePreviewCard from '@/components/ThemePreviewCard';

export default function PersonalLibraryPage() {
  const router = useRouter();
  const { updateStudio } = useSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [presets, setPresets] = useState<SavedPreset[]>([]);
  const [savedPhotos, setSavedPhotos] = useState<SavedPhoto[]>([]);
  const [editingName, setEditingName] = useState('');
  const [editingHandle, setEditingHandle] = useState('');
  const [showAccountForm, setShowAccountForm] = useState(false);

  useEffect(() => {
    const p = getProfile();
    setProfile(p);
    setEditingName(p.displayName);
    setEditingHandle(p.handle);
    setPresets(getSavedPresets());
    setSavedPhotos(getSavedPhotos());
  }, []);

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const updated: UserProfile = {
      ...profile,
      displayName: editingName.trim() || 'Snapspace Creator',
      handle: editingHandle.trim().startsWith('@')
        ? editingHandle.trim()
        : `@${editingHandle.trim() || 'creator'}`,
      isGuest: false,
    };
    saveProfile(updated);
    setProfile(updated);
    setShowAccountForm(false);
  };

  const handleToggleFav = (id: ThemeId) => {
    const next = toggleFavoriteTheme(id);
    if (profile) setProfile({ ...profile, favoriteThemeIds: next });
  };

  const handleLoadPreset = (preset: SavedPreset) => {
    updateStudio((prev) => ({
      ...prev,
      themeId: preset.baseThemeId,
      layoutId: preset.layoutId,
      filterId: preset.filterId,
      overrides: preset.overrides,
      adjustments: preset.adjustments,
    }));
    router.push('/studio');
  };

  const favoriteThemes = profile
    ? THEME_LIST.filter((t) => profile.favoriteThemeIds.includes(t.id))
    : [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF8F5] text-zinc-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Profile Header */}
        <div className="bg-white rounded-3xl border border-zinc-200 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 text-white flex items-center justify-center text-2xl font-black">
              {profile?.displayName.charAt(0).toUpperCase() || 'G'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black tracking-tight">
                  {profile?.displayName || 'Guest Creator'}
                </h1>
                <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
                  {profile?.isGuest ? 'Guest Mode' : 'Personal Profile'}
                </span>
              </div>
              <p className="text-xs font-mono text-zinc-500 mt-0.5">
                {profile?.handle} • Stored privately in your browser (Supabase cloud sync ready)
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAccountForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold hover:bg-zinc-50 cursor-pointer self-start md:self-auto"
          >
            <User className="w-4 h-4" />
            {profile?.isGuest ? 'Personalise Profile' : 'Edit Profile'}
          </button>
        </div>

        {showAccountForm && (
          <form
            onSubmit={handleSaveAccount}
            className="bg-white rounded-3xl border border-zinc-200 p-6 flex flex-wrap items-end gap-4 shadow-xs"
          >
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={editingName}
                onChange={(e) => setEditingName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm"
              />
            </div>
            <div className="flex-1 min-w-[180px]">
              <label className="text-xs font-mono uppercase text-zinc-500 block mb-1">
                Handle
              </label>
              <input
                type="text"
                value={editingHandle}
                onChange={(e) => setEditingHandle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-bold cursor-pointer"
            >
              Save Profile
            </button>
          </form>
        )}

        {/* Saved Photo Strips */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
              <Bookmark className="w-5 h-5" /> Saved Compositions ({savedPhotos.length})
            </h2>
            <Link href="/booth" className="text-xs font-bold text-indigo-600 hover:underline">
              + Take New Photos
            </Link>
          </div>

          {savedPhotos.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-zinc-300 p-10 text-center space-y-2">
              <p className="text-sm font-bold">No saved photo strips yet</p>
              <p className="text-xs text-zinc-500">
                Click &quot;Save&quot; in the Creative Studio to keep your favorite creations here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedPhotos.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-xs flex flex-col"
                >
                  <div className="p-4 bg-zinc-100 flex-1 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageDataUrl}
                      alt={item.title}
                      className="max-h-80 w-auto rounded-xl shadow-md"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-[11px] font-mono text-zinc-500">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => triggerDownload(item.imageDataUrl, `${item.title}.jpg`)}
                        className="p-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 cursor-pointer"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSavedPhotos(deleteSavedPhoto(item.id))}
                        className="p-2 rounded-xl border border-zinc-200 text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Saved Custom Theme Mix Presets */}
        <section className="space-y-4">
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5" /> Saved Theme Mix Presets ({presets.length})
          </h2>
          {presets.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-zinc-300 p-8 text-center space-y-2">
              <p className="text-sm font-bold">No custom presets saved</p>
              <p className="text-xs text-zinc-500">
                Mix any theme, layout, background, and filter in the Creative Studio and save it as a reusable preset.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {presets.map((p) => {
                const base = THEMES[p.baseThemeId];
                return (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-zinc-200 p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold">{p.name}</p>
                      <p className="text-[11px] font-mono text-zinc-500">
                        {base?.name} • {p.layoutId} • {p.filterId}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleLoadPreset(p)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Wand2 className="w-3 h-3" /> Load
                      </button>
                      <button
                        onClick={() => setPresets(deletePreset(p.id))}
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Favorite Themes */}
        <section className="space-y-4">
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500" /> Favorite Themes ({favoriteThemes.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {favoriteThemes.map((t) => (
              <ThemePreviewCard
                key={t.id}
                theme={t}
                isFavorite
                onToggleFavorite={handleToggleFav}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
