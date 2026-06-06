<div align="center">

# ♛ Shatran

**A full chess studio that runs entirely in your browser.**

A grandmaster engine, a video studio, a computer-vision board scanner, an on-device voice,
and a peer-to-peer game server — with no backend behind any of it.

### → [**Try it live**](https://bhargav-20.github.io/Shatran/) ←

[![Live Demo](https://img.shields.io/badge/demo-bhargav--20.github.io%2FShatran-e9b465?style=flat-square)](https://bhargav-20.github.io/Shatran/)
[![Built with React 19](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![PWA](https://img.shields.io/badge/PWA-installable%20%2B%20offline-7bd389?style=flat-square)](https://web.dev/explore/progressive-web-apps)

</div>

---

## What it does

Shatran is a single-page chess app with **no accounts, no analytics, and no servers** — your games never leave the device.

| | Activity | What it is |
|---|---|---|
| 📖 | **Openings** | Replay 100+ catalogued openings and study the ideas behind each |
| 🧩 | **Puzzles** | Solve tactics and track your streak |
| ⚔️ | **Play** | A live game against a friend on the same WiFi — scan a QR, no account, no server |
| ✨ | **Setup** | Build any position by hand — or scan one from a photo — then send it to the engine |
| 🔬 | **Analyze** | Play moves, branch the loaded game, and get a live Stockfish evaluation |
| 🏆 | **Games** | Replay the games that shaped chess — the Immortal, the Opera Game, the Game of the Century, and more |

You can also **export any game as a narrated MP4** and **share positions via a URL** — both done entirely client-side.

> Curious how it's built? The app ships its own developer page: **[Under the hood →](https://bhargav-20.github.io/Shatran/#/about)**

## How it works

Six subsystems that would normally need a backend, all running in the tab:

- **♟ Stockfish in a Web Worker** — Stockfish 18-lite runs in a dedicated worker, driven over the UCI line protocol. The eval bar deepens live by parsing the engine's streaming `info` lines.
- **🎬 In-browser MP4 export** — the board is rasterised to a JPEG frame sequence and encoded to H.264 with **ffmpeg.wasm** (libx264 + `+faststart`), with optional AAC narration muxed in.
- **👁 Photo → position** — a from-scratch computer-vision pipeline (no OpenCV): Sobel gradient → axis projection to find the board → a hand-rolled 3×3 homography to unwarp it → per-square template matching against every shipped piece set.
- **🔊 On-device neural narration** — the **Kokoro-82M** TTS model runs locally via Transformers.js (WebGPU + fp32, with a universal WASM + q8 fallback), cached in IndexedDB.
- **📡 Same-WiFi play** — raw **WebRTC** with no signaling server: the SDP offer/answer is compressed and passed between phones as a **QR code**, then moves flow over a direct peer data channel.
- **📴 Installable & offline** — a **Workbox** service worker precaches the app shell and engine, so it opens and plays in airplane mode.

## Tech stack

**Core:** React 19 · TypeScript · Vite 8 · Zustand · React Router (HashRouter)
**Chess:** Stockfish 18 · chess.js · chessground
**Media & AI:** ffmpeg.wasm · kokoro-js (ONNX / WebGPU)
**Vision & sharing:** custom Sobel + homography CV · jsQR · qrcode · lz-string
**Offline & storage:** vite-plugin-pwa (Workbox) · idb
**Interface:** Tailwind CSS · Framer Motion · lucide-react

## Run it locally

```bash
# Requires Node 20+
npm install
npm run dev        # start the dev server (Vite)
```

Other scripts:

```bash
npm run build      # type-check (tsc -b) + production build to dist/
npm run preview    # serve the production build locally
npm run lint       # ESLint
```

## Deployment

Every push to `main` triggers the [GitHub Actions workflow](.github/workflows/deploy.yml), which builds the app and publishes `dist/` to **GitHub Pages** at [bhargav-20.github.io/Shatran](https://bhargav-20.github.io/Shatran/). The Vite `base` is set to `/Shatran/` and routing uses `HashRouter`, so deep links work without server-side SPA fallback.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `←` / `→` | Step backward / forward |
| `Space` | Play / pause |
| `F` | Flip the board |

---

<div align="center">
<sub>Client-side chess studio · no accounts, no tracking · your games stay on your device.</sub>
</div>
