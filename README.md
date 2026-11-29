# WalkMa 🚶‍♂️🇲🇦

**Discover Morocco, one step at a time.**

An AI-powered walking-tour platform MVP for Moroccan medinas. Explore curated
routes on an interactive map, listen to an AI audio guide at every stop, share
stylized route cards, and earn badges as you walk.

## Stack

- **Next.js (App Router) + TypeScript + Turbopack**
- **Tailwind CSS v4** with shadcn/ui components (radix-nova style)
- **MapLibre GL** (open-source Mapbox GL JS fork) with free OpenFreeMap tiles
- **Framer Motion** page transitions and micro-animations
- Mock auth and walk history persisted in **localStorage**

## Getting started

```bash
npm install
npm run dev       # http://localhost:3000
```

Other scripts:

```bash
npm run build     # production build (must pass with 0 errors)
npm run lint      # ESLint
npm run typecheck # tsc --noEmit
npm run verify:pages  # headless page verification (needs a server on :3100)
npm run verify:voice  # API + microphone/TTS smoke test (needs a server on :3100)
```

## Voice AI configuration

Copy `.env.example` to `.env.local` and set:

```bash
# Gemini (free tier available; create a key at https://aistudio.google.com/apikey)
AI_PROVIDER=gemini
AI_API_KEY=...
AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
AI_MODEL=gemini-3.5-flash-lite
AI_TRANSCRIPTION_MODEL=gemini-3.5-transcribe
```

Or use OpenAI / any OpenAI-compatible provider:

```bash
AI_PROVIDER=openai
AI_API_KEY=sk-...
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini
AI_TRANSCRIPTION_MODEL=whisper-1
```

`AI_PROVIDER` is optional: WalkMa auto-detects Gemini from an `AIza...` key or a
Google base URL. Gemini's free tier is rate-limited and may use prompts for
product improvement; check Google's current terms before using it with private
data. Without `AI_API_KEY`, the voice UI still requests the microphone and
displays status/errors, but the assistant returns a clear "not configured"
error instead of a fabricated answer. Browser speech synthesis works without a
key for the pre-written stop narrations and for reading AI answers aloud. The
assistant supports English, French, Arabic and Moroccan Darija (Darija quality
depends on the configured model). No API key is ever sent to the browser.

## Notes

- **City gallery database** (`data/morocco-cities.json`): 80 real, freely
  licensed photographs (10 per city × 8 cities) pulled live from
  Wikimedia Commons. Each photo carries its author, license, license URL,
  Commons file page and attribution line; thumbnails are 1200px derivatives
  and originals are full-resolution Commons files. The database is bundled
  statically (no API request at page load) and feeds the landing city cards
  and the `/cities/[id]` gallery pages. To refresh it (e.g. to pick up newly
  uploaded photos):

  ```bash
  npm run generate:db
  ```

  The script queries curated landmark categories per city, verifies every
  original and thumbnail URL with an HTTP HEAD request before writing, and
  refuses to write an incomplete database. It also resolves a dedicated
  Commons photograph for each of the 82 walking-tour stops
  (`stop_images` in the JSON, used for route cards and stop thumbnails).
  Re-run `npm run build` afterwards.

- **Map worker**: MapLibre GL's web worker is served from
  `public/maplibre-gl-worker.mjs` (copied from the package's dist). If you
  upgrade `maplibre-gl`, re-copy the worker file:
  `cp node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs public/`
- **Tiles**: free, keyless tiles from OpenFreeMap. To swap in real Mapbox GL
  JS, replace `STYLE_URL` in `src/components/map/map-view.tsx` and add your
  `NEXT_PUBLIC_MAPBOX_TOKEN`.
- **Auth**: Supabase Auth (email/password) is the intended production path;
  since no Supabase project is configured, accounts are simulated in
  localStorage (`src/lib/auth.tsx` is the swap point).
- **Data**: 21 routes across all 8 cities, defined in `src/lib/data/routes.ts`,
  with EN/FR/AR narrations and Wikimedia Commons stop photos layered over
  Unsplash fallbacks.
- **Audio guide**: uses the browser SpeechSynthesis API for the pre-written
  stop narrations; the selected UI language (EN/FR/AR) sets the language/voice.
- **Voice AI assistant**: a real microphone → speech-to-text → server-side
  Gemini or OpenAI-compatible chat → text-to-speech flow. The browser Web Speech
  API is used for live transcription where available; where it is missing or its
  network service fails, audio is recorded with `MediaRecorder` and sent to
  `/api/transcribe`. `/api/assistant` and `/api/transcribe` keep all API keys on
  the server. Answers are restricted to Morocco, especially its cities and
  WalkMa routes; off-topic questions receive a scoped refusal before any
  provider call. Answers are grounded in the WalkMa route data and never claim
  to book, reserve or verify live availability.
- **Walk Portrait / Share card**: generated on a `<canvas>` in
  `src/lib/canvas-poster.ts` (vintage travel-poster style, downloadable PNG).

## Structure

```
src/
  app/
    api/assistant/      server-side Gemini/OpenAI-compatible chat route
    api/transcribe/     server-side Gemini/OpenAI-compatible transcription fallback
    ...                 landing, /explore, /routes/[id], /profile, /auth
  components/
    voice/              shared voice-assistant panel + floating launcher
    landing, map, route, profile, auth, layout, ui
  lib/
    voice-assistant.ts  singleton mic/STT/AI/TTS state machine
    data/routes.ts      cities, routes, stops (mock data)
    i18n.tsx            EN/FR/AR dictionaries + provider (RTL aware)
    auth.tsx            mock auth + completed-walk history
    gamification.ts     badge definitions and progress
    canvas-poster.ts    Walk Portrait & Share card renderers
```
