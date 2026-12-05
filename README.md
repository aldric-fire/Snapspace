# SNAPSPACE — Customisable Web Photobooth Platform

SNAPSPACE is a browser-based digital photobooth platform combining a **Personal Photobooth**, a non-destructive **Creative Editing Studio**, and a first-class **Event Mode** with branded QR photobooths and moderated shared galleries—all powered by one modular client-side engine.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Camera Note:** WebRTC camera capture requires `localhost` or `https://`. If no camera is connected or permissions are denied, SNAPSPACE automatically offers **Upload Photos** and **Studio Demo Shots** so you can still test the full editing and export pipeline.

## Core Modules

- **Theme Engine** (`src/engines/themes/themes.ts`): 6 distinct declarative themes (*Korean Life4Cuts*, *Y2K Digital Camera*, *Vintage Film*, *Cyberpunk*, *Scrapbook Journal*, *Minimalist Studio*) + **Theme Mixing** overrides.
- **Layout Engine** (`src/engines/layouts/layouts.ts`): 7 layouts (*4-Cut Strip*, *2-Cut*, *3-Cut*, *2×2 Grid*, *Horizontal Cinema Strip*, *Polaroid Collage*, *Editorial Freeform*).
- **Camera Engine** (`src/engines/camera/useCamera.ts`): WebRTC `MediaDevices` capture, front/rear switching, mirror mode, configurable countdowns (0s/3s/5s/10s), shutter flash, and individual slot retakes.
- **Canvas 2D Render & Export Engine** (`src/engines/render/canvasRenderer.ts`, `src/engines/export/exportEngine.ts`): Dedicated high-resolution PNG/JPEG rendering pipeline (no DOM screenshot hacks) supporting filters, 7 tone sliders, film sprockets, light leaks, scanlines, glitch, washi tape, draggable stickers/shapes/text, freehand doodles, event logos, and printable QR posters.
- **Event Mode** (`src/app/events/`, `src/app/event/[slug]/`): 4-step Event Creation Wizard, dedicated `/event/[slug]` URLs, printable QR posters, password & expiry access controls, Organiser Dashboard, and opt-in moderated Shared Galleries.
- **Personal Library** (`src/app/library/`): Zero-signup guest access, optional local profile, saved Theme Mix presets, favorite themes, and saved compositions.
- **Supabase Cloud Schema** (`supabase/schema.sql`): Production PostgreSQL schema with Row-Level Security ready when you want to add multi-user cloud persistence.
