'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, Printer } from 'lucide-react';
import { generatePrintableQRPoster, triggerDownload } from '@/engines/export/exportEngine';

interface QRCodeCardProps {
  slug: string;
  eventName: string;
  eventDate?: string;
  accentColor?: string;
}

export default function QRCodeCard({
  slug,
  eventName,
  eventDate = '',
  accentColor = '#111111',
}: QRCodeCardProps) {
  const [eventUrl, setEventUrl] = useState(`/event/${slug}`);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/event/${slug}`
        : `https://snapspace.app/event/${slug}`;
    setEventUrl(fullUrl);

    QRCode.toDataURL(fullUrl, {
      width: 512,
      margin: 2,
      color: { dark: '#111111', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [slug]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadPoster = async () => {
    const poster = await generatePrintableQRPoster(eventUrl, eventName, eventDate, accentColor);
    triggerDownload(poster, `${slug}-qr-poster.png`);
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200 p-5 flex flex-col items-center text-center space-y-4 shadow-xs">
      <div className="p-3 bg-white rounded-2xl border border-zinc-200 shadow-xs">
        {qrDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt={`QR Code for ${eventName}`} className="w-44 h-44 rounded-lg" />
        ) : (
          <div className="w-44 h-44 bg-zinc-100 rounded-lg animate-pulse" />
        )}
      </div>

      <div className="w-full space-y-1.5">
        <p className="text-[11px] font-mono uppercase text-zinc-500">Dedicated Event URL</p>
        <div className="flex items-center gap-1.5 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2">
          <span className="text-xs font-mono text-zinc-700 truncate flex-1 text-left">
            {eventUrl}
          </span>
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg hover:bg-zinc-200 transition cursor-pointer shrink-0"
            title="Copy Link"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-zinc-600" />
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 w-full">
        <button
          onClick={() => qrDataUrl && triggerDownload(qrDataUrl, `${slug}-qr.png`)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold hover:bg-zinc-50 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          QR PNG
        </button>
        <button
          onClick={handleDownloadPoster}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          Print Poster
        </button>
      </div>
    </div>
  );
}
