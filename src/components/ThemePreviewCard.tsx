'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Heart } from 'lucide-react';
import { ThemeConfig } from '@/types';

interface ThemePreviewCardProps {
  theme: ThemeConfig;
  isFavorite?: boolean;
  onToggleFavorite?: (id: ThemeConfig['id']) => void;
}

export default function ThemePreviewCard({
  theme,
  isFavorite = false,
  onToggleFavorite,
}: ThemePreviewCardProps) {
  const isDark = theme.id === 'vintage-film' || theme.id === 'cyberpunk';

  return (
    <div
      className="group relative rounded-3xl border overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between"
      style={{
        backgroundColor: theme.palette.background,
        borderColor: theme.palette.border,
        color: theme.palette.text,
      }}
    >
      {/* Visual Mini-Strip Preview */}
      <div className="p-5 pb-3">
        <div className="flex items-center justify-between mb-3">
          <span
            className="text-[10px] font-mono uppercase tracking-wider font-bold px-2.5 py-1 rounded-full"
            style={{
              backgroundColor: theme.palette.accent + '22',
              color: theme.palette.accent,
            }}
          >
            {theme.badge}
          </span>
          {onToggleFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onToggleFavorite(theme.id);
              }}
              className="p-1.5 rounded-full transition hover:scale-110 cursor-pointer"
              style={{
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
              }}
              title="Favorite Theme"
            >
              <Heart
                className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : 'opacity-60'}`}
              />
            </button>
          )}
        </div>

        {/* Stylized Miniature Photobooth Frame */}
        <div
          className="rounded-2xl p-3 border shadow-sm transition-transform duration-300 group-hover:scale-[1.02]"
          style={{
            backgroundColor: theme.palette.frame,
            borderColor: theme.palette.border,
          }}
        >
          <div className="grid grid-cols-2 gap-1.5">
            {theme.recommendedStickers.slice(0, 4).map((icon, i) => (
              <div
                key={i}
                className="aspect-[4/3] rounded-lg flex items-center justify-center text-lg relative overflow-hidden"
                style={{
                  backgroundColor: theme.palette.backgroundSecondary,
                }}
              >
                <span>{icon}</span>
                {theme.effects.timestamp && i === 3 && (
                  <span className="absolute bottom-1 right-1 text-[7px] font-mono text-amber-500 font-bold">
                    &apos;26 12 05
                  </span>
                )}
              </div>
            ))}
          </div>
          <p
            className="text-[10px] text-center font-bold mt-2 truncate"
            style={{
              fontFamily: theme.fontFamily,
              color: theme.id === 'vintage-film' || theme.id === 'cyberpunk'
                ? theme.palette.text
                : '#18181B',
            }}
          >
            {theme.defaultFooterText}
          </p>
        </div>
      </div>

      {/* Info & Launch */}
      <div className="p-5 pt-2 flex flex-col justify-between flex-1 space-y-4">
        <div>
          <h3
            className="text-xl font-black tracking-tight"
            style={{ fontFamily: theme.fontFamily }}
          >
            {theme.name}
          </h3>
          <p className="text-xs opacity-75 mt-1 leading-relaxed">{theme.description}</p>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            {[theme.palette.background, theme.palette.accent, theme.palette.text].map((hex, i) => (
              <span
                key={i}
                className="w-4 h-4 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <Link
            href={`/booth?theme=${theme.id}`}
            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs"
            style={{
              backgroundColor: theme.palette.accent,
              color: theme.id === 'cyberpunk' ? '#090912' : '#FFFFFF',
            }}
          >
            Try Theme
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
