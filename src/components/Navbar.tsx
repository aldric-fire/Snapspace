'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Aperture,
  Bookmark,
  Camera,
  Menu,
  QrCode,
  Wand2,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/booth', label: 'Photobooth', icon: Camera },
  { href: '/studio', label: 'Studio', icon: Wand2 },
  { href: '/events', label: 'Event Mode', icon: QrCode },
  { href: '/library', label: 'Library', icon: Bookmark },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/85 backdrop-blur-lg border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center shadow-sm group-hover:rotate-12 transition-transform">
            <Aperture className="w-5 h-5" />
          </div>
          <div className="leading-none">
            <span className="font-black tracking-tight text-lg block">SNAPSPACE</span>
            <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-zinc-500">
              Digital Photobooth
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname?.startsWith(item.href + '/');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/booth"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF4D79] text-white text-xs font-bold hover:bg-[#e63d68] transition shadow-sm"
          >
            <Camera className="w-3.5 h-3.5" />
            Open Booth
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setOpen((o) => !o)}
          className="md:hidden p-2 rounded-xl border border-zinc-200 text-zinc-700"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-4 py-3 space-y-1 shadow-lg">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-bold ${
                  active ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
