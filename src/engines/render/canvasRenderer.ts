import {
  CapturedPhoto,
  DoodleStroke,
  LayoutDefinition,
  StickerOverlay,
  StudioState,
  TextOverlay,
} from '@/types';
import { getLayout } from '@/engines/layouts/layouts';
import { getFilterCss, ResolvedTheme, resolveTheme } from '@/engines/themes/themes';

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

async function drawBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: ResolvedTheme
) {
  const { palette, backgroundPattern, backgroundImage } = theme;

  ctx.save();
  if (backgroundPattern === 'gradient') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, palette.background);
    g.addColorStop(1, palette.backgroundSecondary);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (backgroundPattern === 'metallic') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, palette.background);
    g.addColorStop(0.35, '#F8FAFC');
    g.addColorStop(0.65, palette.backgroundSecondary);
    g.addColorStop(1, palette.background);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, w, h);
  }

  if (backgroundImage) {
    try {
      const bgImg = await loadImage(backgroundImage);
      const scale = Math.max(w / bgImg.width, h / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } catch {
      // Fallback to pattern color
    }
  }

  if (backgroundPattern === 'dots') {
    ctx.fillStyle = palette.accent + '22';
    const step = Math.round(w * 0.045);
    const dotR = Math.max(2, Math.round(w * 0.004));
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (backgroundPattern === 'paper-grid') {
    ctx.strokeStyle = '#C9BBA366';
    ctx.lineWidth = Math.max(1, w * 0.0012);
    const step = Math.round(w * 0.038);
    ctx.beginPath();
    for (let x = 0; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  } else if (backgroundPattern === 'cyber-grid') {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.2, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    g.addColorStop(0, '#FF2A8528');
    g.addColorStop(0.5, '#00F5D412');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#00F5D418';
    ctx.lineWidth = Math.max(1, w * 0.001);
    const step = Math.round(w * 0.05);
    ctx.beginPath();
    for (let x = 0; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  offsetX = 0,
  offsetY = 0,
  zoom = 1
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const dx = x + (w - drawW) / 2 + offsetX * w;
  const dy = y + (h - drawH) / 2 + offsetY * h;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawGrain(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, amount: number) {
  if (amount <= 0) return;
  ctx.save();
  const alpha = Math.min(0.28, (amount / 100) * 0.25);
  const count = Math.min(4500, Math.floor((w * h) / 140));
  for (let i = 0; i < count; i++) {
    const gx = x + Math.random() * w;
    const gy = y + Math.random() * h;
    const bright = Math.random() > 0.5 ? 255 : 0;
    ctx.fillStyle = `rgba(${bright},${bright},${bright},${(Math.random() * alpha).toFixed(3)})`;
    ctx.fillRect(gx, gy, 2, 2);
  }
  ctx.restore();
}

function drawSlotEffects(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: ResolvedTheme,
  extraGrain: number,
  showTimestamp: boolean,
  dateStampText: string
) {
  const { effects } = theme;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (effects.lightLeak) {
    const leak = ctx.createRadialGradient(x + w * 0.92, y + h * 0.15, w * 0.02, x + w * 0.92, y + h * 0.15, w * 0.65);
    leak.addColorStop(0, 'rgba(255, 130, 50, 0.34)');
    leak.addColorStop(0.5, 'rgba(255, 72, 110, 0.14)');
    leak.addColorStop(1, 'rgba(255, 130, 50, 0)');
    ctx.fillStyle = leak;
    ctx.fillRect(x, y, w, h);
  }

  if (effects.flashBloom) {
    const bloom = ctx.createRadialGradient(x + w * 0.5, y + h * 0.45, w * 0.05, x + w * 0.5, y + h * 0.45, w * 0.72);
    bloom.addColorStop(0, 'rgba(255,255,255,0.14)');
    bloom.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(x, y, w, h);
  }

  if (effects.chromaticAberration) {
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.35)';
    ctx.lineWidth = Math.max(2, w * 0.006);
    ctx.strokeRect(x + 2, y + 1, w - 4, h - 2);
    ctx.strokeStyle = 'rgba(255, 42, 133, 0.35)';
    ctx.strokeRect(x - 1, y - 1, w - 2, h - 2);
  }

  if (effects.scanlines) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    const step = Math.max(3, Math.round(h / 75));
    for (let sy = y; sy < y + h; sy += step) {
      ctx.fillRect(x, sy, w, Math.max(1, Math.floor(step * 0.35)));
    }
  }

  if (effects.glitch) {
    ctx.fillStyle = 'rgba(0, 245, 212, 0.24)';
    ctx.fillRect(x, y + h * 0.22, w * 0.35, Math.max(3, h * 0.012));
    ctx.fillStyle = 'rgba(255, 42, 133, 0.28)';
    ctx.fillRect(x + w * 0.55, y + h * 0.74, w * 0.45, Math.max(3, h * 0.014));
  }

  if (effects.vignette > 0) {
    const vig = ctx.createRadialGradient(
      x + w / 2,
      y + h / 2,
      Math.min(w, h) * 0.3,
      x + w / 2,
      y + h / 2,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${(effects.vignette / 100) * 0.65})`);
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  }

  const totalGrain = Math.min(100, (effects.grain || 0) + (extraGrain || 0));
  if (totalGrain > 0) {
    drawGrain(ctx, x, y, w, h, totalGrain);
  }

  if (showTimestamp || effects.timestamp) {
    const fontSize = Math.max(14, Math.round(w * 0.052));
    ctx.font = `700 ${fontSize}px "Space Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(255, 110, 0, 0.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#FF9E2C';
    ctx.fillText(dateStampText || "'26 12 05", x + w - fontSize * 0.6, y + h - fontSize * 0.45);
    ctx.shadowBlur = 0;
  }

  ctx.restore();
}

function drawDecorativeOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layout: LayoutDefinition,
  theme: ResolvedTheme
) {
  ctx.save();
  const overlay = theme.decorativeOverlay;

  if (overlay === 'film-sprockets') {
    const isHorizontal = w > h;
    ctx.fillStyle = '#F5EFE626';
    if (!isHorizontal) {
      const holeW = w * 0.032;
      const holeH = holeW * 1.45;
      const step = holeH * 1.9;
      for (let y = h * 0.025; y < h - holeH; y += step) {
        roundRectPath(ctx, w * 0.02, y, holeW, holeH, 4);
        ctx.fill();
        roundRectPath(ctx, w - w * 0.02 - holeW, y, holeW, holeH, 4);
        ctx.fill();
      }
      ctx.fillStyle = theme.palette.accent;
      ctx.font = `700 ${Math.round(w * 0.022)}px "Space Mono", monospace`;
      ctx.textAlign = 'left';
      layout.slots.forEach((slot, idx) => {
        ctx.fillText(`${idx + 1}A`, w * 0.018, slot.y * h + 16);
      });
    } else {
      const holeH = h * 0.055;
      const holeW = holeH * 1.35;
      const step = holeW * 1.9;
      for (let x = w * 0.02; x < w - holeW; x += step) {
        roundRectPath(ctx, x, h * 0.025, holeW, holeH, 4);
        ctx.fill();
        roundRectPath(ctx, x, h - h * 0.025 - holeH, holeW, holeH, 4);
        ctx.fill();
      }
    }
  } else if (overlay === 'washi-tape') {
    const colors = ['rgba(244, 162, 97, 0.55)', 'rgba(168, 218, 220, 0.6)', 'rgba(233, 196, 106, 0.55)', 'rgba(242, 132, 130, 0.55)'];
    layout.slots.forEach((slot, idx) => {
      const sx = slot.x * w + (slot.w * w) / 2;
      const sy = slot.y * h;
      const tapeW = slot.w * w * 0.36;
      const tapeH = Math.max(24, h * 0.024);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(((idx % 2 === 0 ? -4 : 5) * Math.PI) / 180);
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
      ctx.restore();
    });
  } else if (overlay === 'cyber-hud') {
    const pad = Math.min(w, h) * 0.022;
    const len = Math.min(w, h) * 0.05;
    ctx.strokeStyle = '#00F5D4';
    ctx.lineWidth = Math.max(3, w * 0.003);
    // Top-left bracket
    ctx.beginPath();
    ctx.moveTo(pad, pad + len);
    ctx.lineTo(pad, pad);
    ctx.lineTo(pad + len, pad);
    // Top-right
    ctx.moveTo(w - pad - len, pad);
    ctx.lineTo(w - pad, pad);
    ctx.lineTo(w - pad, pad + len);
    // Bottom-left
    ctx.moveTo(pad, h - pad - len);
    ctx.lineTo(pad, h - pad);
    ctx.lineTo(pad + len, h - pad);
    // Bottom-right
    ctx.moveTo(w - pad - len, h - pad);
    ctx.lineTo(w - pad, h - pad);
    ctx.lineTo(w - pad, h - pad - len);
    ctx.stroke();

    // REC dot
    ctx.fillStyle = '#FF2A85';
    ctx.beginPath();
    ctx.arc(pad * 2.2, pad * 2.1, Math.max(6, w * 0.008), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 ${Math.round(Math.min(w, h) * 0.024)}px "Space Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('REC', pad * 3.2, pad * 2.5);
  } else if (overlay === 'pastel-hearts') {
    const icons = ['✦', '♡', '✧', '♡'];
    ctx.fillStyle = theme.palette.accent + '88';
    ctx.font = `${Math.round(Math.min(w, h) * 0.032)}px sans-serif`;
    ctx.fillText(icons[0], w * 0.04, h * 0.04);
    ctx.fillText(icons[1], w * 0.92, h * 0.04);
    ctx.fillText(icons[2], w * 0.04, h * 0.94);
    ctx.fillText(icons[3], w * 0.92, h * 0.94);
  } else if (overlay === 'museum-mat') {
    const pad = Math.min(w, h) * 0.028;
    ctx.strokeStyle = theme.palette.border;
    ctx.lineWidth = Math.max(1.5, w * 0.0015);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
  } else if (overlay === 'y2k-timestamp') {
    ctx.fillStyle = theme.palette.accent;
    ctx.font = `700 ${Math.round(Math.min(w, h) * 0.02)}px "Space Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText('⚡ FLASH AUTO', w * 0.06, h * 0.038);
    ctx.textAlign = 'right';
    ctx.fillText('ISO 400 • [FINE]', w * 0.94, h * 0.038);
  }

  ctx.restore();
}

function drawShape(ctx: CanvasRenderingContext2D, sticker: StickerOverlay, px: number, py: number, sizePx: number) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate((sticker.rotation * Math.PI) / 180);
  ctx.fillStyle = sticker.color || '#FF6B9D';
  const r = sizePx / 2;

  if (sticker.content === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const sx = Math.cos(angle) * rad;
      const sy = Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();
  } else if (sticker.content === 'heart') {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.35);
    ctx.bezierCurveTo(-r, -r * 0.4, -r * 0.5, -r, 0, -r * 0.35);
    ctx.bezierCurveTo(r * 0.5, -r, r, -r * 0.4, 0, r * 0.35);
    ctx.fill();
  } else if (sticker.content === 'sparkle') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOverlays(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stickers: StickerOverlay[],
  texts: TextOverlay[],
  doodles: DoodleStroke[]
) {
  // 1. Freehand Doodles
  for (const stroke of doodles) {
    if (stroke.points.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = (stroke.width / 1000) * w;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x * w, stroke.points[0].y * h);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 2. Stickers / Shapes / Badges
  for (const st of stickers) {
    const px = st.x * w;
    const py = st.y * h;
    const sizePx = st.size * w;
    if (st.kind === 'shape') {
      drawShape(ctx, st, px, py, sizePx);
    } else if (st.kind === 'badge') {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((st.rotation * Math.PI) / 180);
      const fontSize = Math.max(16, sizePx * 0.28);
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", sans-serif`;
      const metrics = ctx.measureText(st.content);
      const padX = fontSize * 0.7;
      const padY = fontSize * 0.45;
      const bw = metrics.width + padX * 2;
      const bh = fontSize + padY * 2;
      ctx.fillStyle = st.color || '#111111';
      roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.content, 0, 1);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((st.rotation * Math.PI) / 180);
      ctx.font = `${Math.round(sizePx)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.content, 0, 0);
      ctx.restore();
    }
  }

  // 3. Text Overlays
  for (const t of texts) {
    ctx.save();
    const px = t.x * w;
    const py = t.y * h;
    const fontSize = (t.fontSize / 1000) * w;
    ctx.translate(px, py);
    ctx.rotate((t.rotation * Math.PI) / 180);
    ctx.font = `${t.bold ? '700' : '500'} ${Math.round(fontSize)}px ${t.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (t.backgroundColor && t.backgroundColor !== 'transparent') {
      const metrics = ctx.measureText(t.text);
      const padX = fontSize * 0.45;
      const padY = fontSize * 0.28;
      ctx.fillStyle = t.backgroundColor;
      roundRectPath(
        ctx,
        -metrics.width / 2 - padX,
        -fontSize / 2 - padY,
        metrics.width + padX * 2,
        fontSize + padY * 2,
        fontSize * 0.3
      );
      ctx.fill();
    }
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, 0, 0);
    ctx.restore();
  }
}

export async function renderCompositionToCanvas(
  canvas: HTMLCanvasElement,
  photos: Array<CapturedPhoto | null>,
  state: StudioState,
  scaleFactor = 1
): Promise<void> {
  const layout = getLayout(state.layoutId);
  const theme = resolveTheme(state.themeId, state.overrides);

  const w = Math.round(layout.canvasWidth * scaleFactor);
  const h = Math.round(layout.canvasHeight * scaleFactor);

  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);

  // 1. Background
  await drawBackground(ctx, w, h, theme);

  // 2. Decorative frame/background layer (sprockets, HUD, mat)
  drawDecorativeOverlay(ctx, w, h, layout, theme);

  // 3. Photo Slots
  const spacingRatio = (theme.spacing - 16) * 0.0012; // subtle dynamic spacing adjustment
  const filterCss = getFilterCss(state.filterId, state.adjustments);

  for (let i = 0; i < layout.slots.length; i++) {
    const slot = layout.slots[i];
    const photo = photos[i] ?? null;

    const sx = (slot.x + spacingRatio) * w;
    const sy = (slot.y + spacingRatio) * h;
    const sw = Math.max(40, (slot.w - spacingRatio * 2) * w);
    const sh = Math.max(40, (slot.h - spacingRatio * 2) * h);

    const cx = sx + sw / 2;
    const cy = sy + sh / 2;
    const rot = ((slot.rotation ?? 0) * Math.PI) / 180;
    const borderPx = Math.max(0, (theme.borderThickness / 1000) * w);
    const radiusPx = (theme.borderRadius / 1000) * w;
    const isPolaroid = theme.frameStyle === 'polaroid' || Boolean(slot.polaroidBottomPad);
    const polaroidBottom = isPolaroid ? Math.max(borderPx * 3.2, sh * 0.14) : borderPx;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Frame card shadow for polaroid/minimal
    if (isPolaroid || theme.frameStyle === 'minimal') {
      ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = Math.max(10, w * 0.02);
      ctx.shadowOffsetY = Math.max(4, w * 0.008);
    } else if (theme.frameStyle === 'neon') {
      ctx.shadowColor = theme.palette.border;
      ctx.shadowBlur = Math.max(12, w * 0.02);
    }

    // Outer frame card
    ctx.fillStyle = theme.palette.frame;
    roundRectPath(
      ctx,
      -sw / 2 - borderPx,
      -sh / 2 - borderPx,
      sw + borderPx * 2,
      sh + borderPx + polaroidBottom,
      radiusPx + borderPx * 0.4
    );
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    if (theme.frameStyle === 'neon') {
      ctx.strokeStyle = theme.palette.border;
      ctx.lineWidth = Math.max(2, w * 0.003);
      ctx.stroke();
    } else if (theme.frameStyle === 'editorial' || theme.frameStyle === 'metallic') {
      ctx.strokeStyle = theme.palette.border;
      ctx.lineWidth = Math.max(1.5, w * 0.002);
      ctx.stroke();
    }

    // Clip inner photo rect
    ctx.save();
    roundRectPath(ctx, -sw / 2, -sh / 2, sw, sh, radiusPx);
    ctx.clip();

    if (photo?.dataUrl) {
      try {
        const img = await loadImage(photo.dataUrl);
        ctx.filter = filterCss;
        drawCoverImage(
          ctx,
          img,
          -sw / 2,
          -sh / 2,
          sw,
          sh,
          photo.offsetX ?? 0,
          photo.offsetY ?? 0,
          photo.scale ?? 1
        );
        ctx.filter = 'none';
      } catch {
        ctx.fillStyle = theme.palette.surface;
        ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
      }
    } else {
      // Placeholder slot
      ctx.fillStyle = theme.palette.backgroundSecondary;
      ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
      ctx.fillStyle = theme.palette.mutedText;
      ctx.font = `600 ${Math.round(sw * 0.08)}px ${theme.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SHOT ${i + 1}`, 0, 0);
    }

    // Per-slot image effects
    drawSlotEffects(
      ctx,
      -sw / 2,
      -sh / 2,
      sw,
      sh,
      theme,
      state.adjustments.grain,
      state.showDateStamp,
      state.dateStampText
    );
    ctx.restore();
    ctx.restore();
  }

  // Re-draw washi tape on top of Polaroids so it visually tapes them down!
  if (theme.decorativeOverlay === 'washi-tape') {
    drawDecorativeOverlay(ctx, w, h, layout, theme);
  }

  // 4. Footer / Event Branding
  const footerCenterY = h - (h * layout.footerSpace) / 2;
  const branding = state.branding;
  const footerLabel = branding?.frameText || theme.defaultFooterText;

  ctx.save();
  if (branding?.logoDataUrl) {
    try {
      const logo = await loadImage(branding.logoDataUrl);
      const maxLogoH = h * layout.footerSpace * 0.48;
      const maxLogoW = w * 0.25;
      const scale = Math.min(maxLogoH / logo.naturalHeight, maxLogoW / logo.naturalWidth);
      const lw = logo.naturalWidth * scale;
      const lh = logo.naturalHeight * scale;
      ctx.drawImage(logo, w * 0.06, footerCenterY - lh / 2, lw, lh);
    } catch {
      // Ignore broken logo
    }
  }

  ctx.fillStyle = theme.palette.text;
  const baseFontSize = Math.round(Math.min(w, h) * 0.032);
  ctx.font = `700 ${baseFontSize}px ${theme.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerLabel, w / 2, footerCenterY - (branding?.eventDate ? baseFontSize * 0.35 : 0));

  if (branding?.eventDate || branding?.watermarkText) {
    ctx.fillStyle = theme.palette.mutedText;
    ctx.font = `500 ${Math.round(baseFontSize * 0.56)}px "Space Mono", monospace`;
    const subLine = [branding?.eventName, branding?.eventDate, branding?.watermarkText]
      .filter(Boolean)
      .join('  •  ');
    ctx.fillText(subLine, w / 2, footerCenterY + baseFontSize * 0.65);
  }
  ctx.restore();

  // 5. User Overlays (doodles, stickers, text)
  drawOverlays(ctx, w, h, state.stickers, state.texts, state.doodles);
}
