import { CapturedPhoto, StudioState } from '@/types';
import { renderCompositionToCanvas } from '@/engines/render/canvasRenderer';
import QRCode from 'qrcode';

export async function exportCompositionDataUrl(
  photos: Array<CapturedPhoto | null>,
  state: StudioState,
  format: 'png' | 'jpeg' = 'png',
  scaleFactor = 1.5
): Promise<string> {
  const offscreen = document.createElement('canvas');
  await renderCompositionToCanvas(offscreen, photos, state, scaleFactor);
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  return offscreen.toDataURL(mime, format === 'jpeg' ? 0.94 : undefined);
}

export function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadComposition(
  photos: Array<CapturedPhoto | null>,
  state: StudioState,
  format: 'png' | 'jpeg' = 'png',
  filenamePrefix = 'snapspace'
): Promise<string> {
  const dataUrl = await exportCompositionDataUrl(photos, state, format, 1.5);
  const timestamp = new Date().toISOString().slice(0, 10);
  triggerDownload(dataUrl, `${filenamePrefix}-${state.themeId}-${timestamp}.${format}`);
  return dataUrl;
}

export function downloadIndividualPhoto(photo: CapturedPhoto, index: number) {
  triggerDownload(photo.dataUrl, `snapspace-shot-${index + 1}.png`);
}

/**
 * Generates a print-ready branded QR poster PNG for physical events.
 */
export async function generatePrintableQRPoster(
  eventUrl: string,
  eventName: string,
  eventDate: string,
  accentColor = '#111111'
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d')!;

  // Paper background
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Accent top ribbon
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, canvas.width, 28);

  // Header
  ctx.fillStyle = '#111111';
  ctx.font = '700 42px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SNAPSPACE EVENT BOOTH', 600, 140);

  ctx.font = '800 72px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(eventName.slice(0, 28), 600, 240);

  if (eventDate) {
    ctx.fillStyle = '#64748B';
    ctx.font = '500 34px "Space Mono", monospace';
    ctx.fillText(eventDate, 600, 305);
  }

  // QR Code
  const qrDataUrl = await QRCode.toDataURL(eventUrl, {
    width: 720,
    margin: 2,
    color: { dark: '#111111', light: '#FFFFFF' },
  });
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrDataUrl;
  });

  // Card behind QR
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.fillRect(210, 380, 780, 780);
  ctx.strokeRect(210, 380, 780, 780);
  ctx.drawImage(qrImg, 240, 410, 720, 720);

  // Instructions
  ctx.fillStyle = '#111111';
  ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Scan to Open Photobooth', 600, 1280);

  ctx.fillStyle = '#64748B';
  ctx.font = '500 28px "Space Mono", monospace';
  ctx.fillText('No app or sign-up required • Instant downloads', 600, 1345);

  ctx.fillStyle = accentColor;
  ctx.font = '600 24px "Space Mono", monospace';
  ctx.fillText(eventUrl, 600, 1450);

  return canvas.toDataURL('image/png');
}
