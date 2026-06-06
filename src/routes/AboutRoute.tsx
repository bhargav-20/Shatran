import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  animate,
  type Variants,
} from 'framer-motion';
import {
  Cpu,
  Film,
  Eye,
  AudioLines,
  WifiOff,
  Radio,
  Boxes,
  Swords,
  Layers,
  Palette,
  Type as TypeIcon,
  Code2,
  ArrowRight,
  Crown,
  Zap,
  ServerOff,
} from 'lucide-react';

/**
 * Developer-facing "about" page — a colophon and living style guide rolled
 * into one. Everything here is rendered with the app's own component classes
 * (.panel, .btn, .chip, the bg/ink/accent tokens) so the design-system
 * section is self-referential: what you see *is* the system, not a screenshot
 * of it.
 *
 * Deliberately data-driven (TECH / SUBSYSTEMS / TOKENS arrays) so adding a
 * dependency or a subsystem is a one-line edit, not a layout rewrite. Reveal
 * animations degrade to "always visible" under prefers-reduced-motion.
 */

// ── Reveal-on-scroll wrapper ────────────────────────────────────────────────

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduce = useReducedMotion();
  return (
    <motion.div
      ref={ref}
      variants={revealVariants}
      initial={reduce ? 'shown' : 'hidden'}
      animate={inView || reduce ? 'shown' : 'hidden'}
      transition={{ delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Count-up stat ───────────────────────────────────────────────────────────

function CountUp({ to, suffix = '', decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const [display, setDisplay] = useState('0');

  useEffect(() => {
    if (reduce) {
      setDisplay(to.toFixed(decimals));
      return;
    }
    if (!inView) return;
    const controls = animate(mv, to, {
      duration: 1.1,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v.toFixed(decimals)),
    });
    return () => controls.stop();
  }, [inView, to, decimals, reduce, mv]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

// ── Data ────────────────────────────────────────────────────────────────────

interface TechGroup {
  title: string;
  icon: ReactNode;
  items: { name: string; version: string; role: string }[];
}

const TECH: TechGroup[] = [
  {
    title: 'Core',
    icon: <Boxes size={16} />,
    items: [
      { name: 'React', version: '19', role: 'UI runtime — concurrent rendering, the new compiler-friendly hooks' },
      { name: 'TypeScript', version: '6.0', role: 'End-to-end types, project-reference builds (tsc -b)' },
      { name: 'Vite', version: '8', role: 'Dev server + Rollup production bundler, lazy chunking' },
      { name: 'Zustand', version: '5', role: 'Eight small stores, each persisted to localStorage' },
      { name: 'React Router', version: '7', role: 'HashRouter — zero-config routing under GitHub Pages' },
    ],
  },
  {
    title: 'Chess core',
    icon: <Swords size={16} />,
    items: [
      { name: 'Stockfish', version: '18', role: 'Full-strength engine, sandboxed in a Web Worker' },
      { name: 'chess.js', version: '1.4', role: 'Move legality, FEN / PGN parsing, game tree' },
      { name: 'chessground', version: '9.2', role: "Lichess's board renderer — drag, premove, theming" },
    ],
  },
  {
    title: 'Media & AI',
    icon: <Film size={16} />,
    items: [
      { name: '@ffmpeg/ffmpeg', version: '0.12', role: 'WASM H.264 encoder — frames → narrated MP4 in-browser' },
      { name: 'kokoro-js', version: '1.2', role: '82M-param TTS, WebGPU-accelerated narration' },
    ],
  },
  {
    title: 'Sharing & vision',
    icon: <Eye size={16} />,
    items: [
      { name: 'jsQR', version: '1.4', role: 'Decodes pairing codes straight from the camera feed' },
      { name: 'qrcode', version: '1.5', role: 'Renders dark-on-light pairing QRs for same-WiFi play' },
      { name: 'Custom CV', version: '—', role: 'Sobel board detection + homography unwarp (no OpenCV)' },
    ],
  },
  {
    title: 'Offline & storage',
    icon: <WifiOff size={16} />,
    items: [
      { name: 'vite-plugin-pwa', version: '1.3', role: 'Workbox service worker, install + update prompts' },
      { name: 'idb', version: '8', role: 'IndexedDB for cached models and saved positions' },
      { name: 'lz-string', version: '1.5', role: 'Compresses full games into shareable URL hashes' },
    ],
  },
  {
    title: 'Interface',
    icon: <Palette size={16} />,
    items: [
      { name: 'Tailwind CSS', version: '3.4', role: 'Token-driven utilities + a thin component layer' },
      { name: 'Framer Motion', version: '12', role: 'Scroll reveals, count-ups, slide-overs' },
      { name: 'lucide-react', version: '1.16', role: 'The single icon set across the whole app' },
    ],
  },
];

interface Subsystem {
  icon: ReactNode;
  title: string;
  tag: string;
  body: string;
  bullets: string[];
  stack: string[];
}

const SUBSYSTEMS: Subsystem[] = [
  {
    icon: <Cpu size={18} />,
    title: 'Stockfish in a Web Worker',
    tag: 'engine',
    body: 'The Stockfish 18-lite build is spawned as a dedicated `new Worker()`, so deep searches never block the UI thread. The main thread drives it over the UCI line protocol — `ucinewgame` once, then `position fen … / go depth N` per request — and parses the streaming `info … score cp … pv …` lines so the eval bar deepens live as the search runs.',
    bullets: [
      'A monotonic searchId tags every request so callbacks from a superseded position are dropped',
      'Cancelling a search via `stop` emits a phantom `bestmove`; a discardNextBestmove flag swallows it so the eval bar never sticks',
      'Bot strength is the UCI Skill Level (0–20), reset to 20 at the top of every analysis call',
    ],
    stack: ['Web Worker', 'UCI protocol', 'Stockfish 18-lite'],
  },
  {
    icon: <Film size={18} />,
    title: 'In-browser MP4 export',
    tag: 'ffmpeg.wasm',
    body: 'The board is rasterised to a sequence of JPEG frames (`f00000.jpg`…) written into ffmpeg.wasm\'s in-memory filesystem, then encoded to H.264 in a single `ffmpeg` invocation — no render farm, no upload. The ~32 MB single-threaded core loads only on the first export and is cached thereafter.',
    bullets: [
      'libx264 + yuv420p + `+faststart` puts the moov atom first so the <video> tag plays instantly',
      'The core is fetched as text and wrapped in a Blob URL — sidesteps Vite\'s public/ import ban and the COOP/COEP headers GitHub Pages can\'t set',
      'Optional Kokoro narration is muxed in as 128 kbps AAC and clipped to length with `-shortest`',
    ],
    stack: ['ffmpeg.wasm', 'libx264', 'MEMFS', 'Blob URL'],
  },
  {
    icon: <Eye size={18} />,
    title: 'Photo → position, by sight',
    tag: 'computer vision',
    body: 'A from-scratch pipeline (no OpenCV) reads a position back from a board photo. The image is downscaled to 512px, reduced to a Sobel gradient field, and the gradient is summed onto the X and Y axes — a board\'s grid of edges shows up as a dense band, whose bounding extent above 20% of peak locates the board. The detected quad is then unwarped to a flat 480×480 grid.',
    bullets: [
      'Perspective correction solves a 3×3 homography via hand-rolled 8×8 Gaussian elimination — ~50 lines, zero dependencies',
      'Each square is segmented by distance from its own median luma, so detection is board-theme agnostic; color comes from a lighter-vs-darker pixel vote',
      'Piece kind is template-matched (silhouette IoU + vertical centroid + bbox height) against ~132 templates rendered from all 11 shipped piece sets',
      'Reports honest per-square confidence and suggests a 180° flip without rotating — the overlay stays aligned to the photo',
    ],
    stack: ['Sobel', 'homography', 'template matching', 'Canvas 2D'],
  },
  {
    icon: <AudioLines size={18} />,
    title: 'Neural narration, on-device',
    tag: 'WebGPU TTS',
    body: 'Commentary is synthesised by the Kokoro-82M ONNX model running locally via Transformers.js. The first run streams the weights from the Hugging Face Hub and caches them in IndexedDB; nothing is sent to a TTS API. It actually requests a WebGPU adapter (not just sniffing `navigator.gpu`) and commits to GPU only if one comes back.',
    bullets: [
      'WebGPU + fp32 (~1 s/sentence, ~80 MB) when a real adapter exists; WASM + q8 (~20 MB, universal) everywhere else',
      'Deliberately skips the webgpu + q8 combo — it renders English IPA as Chinese-sounding audio on some adapters',
      'SAN is expanded to natural English, and a timeline scheduler aligns each clip to the move it narrates',
    ],
    stack: ['ONNX Runtime', 'WebGPU', 'Transformers.js', 'IndexedDB'],
  },
  {
    icon: <Radio size={18} />,
    title: 'Same-WiFi play, no server',
    tag: 'peer-to-peer',
    body: 'Two devices play live over raw WebRTC with no signaling server. The host generates an SDP offer and the joiner an answer; trickle ICE is disabled by waiting for `icegatheringstate === "complete"` so the entire descriptor — LAN candidate included — fits in one QR. Each blob is compacted to JSON, LZString-compressed, and rendered as a code the other phone scans.',
    bullets: [
      '`iceServers: []` — on the same WiFi the host\'s local candidate is enough, so there\'s no STUN/TURN and traffic goes direct (~1–5 ms RTT)',
      'Once open, an ordered RTCDataChannel carries ~30-byte JSON messages: moves (UCI + remaining clock), a 2 s ping/pong RTT heartbeat, resign/draw/rematch',
      'A rAF loop runs the clocks locally with a 60 s disconnect grace; chess.js re-validates every move that arrives over the wire',
    ],
    stack: ['WebRTC', 'RTCDataChannel', 'QR signaling', 'LZString'],
  },
  {
    icon: <WifiOff size={18} />,
    title: 'Installable & fully offline',
    tag: 'PWA',
    body: 'A Workbox service worker precaches the app shell and the Stockfish worker, so a reload in airplane mode still opens to a working engine. The heavy, opt-in assets cache on demand the first time they\'re used, and the app prompts — never forces — its own updates.',
    bullets: [
      'CacheFirst for ffmpeg (90 days) and the Kokoro / ONNX weights (1 year); StaleWhileRevalidate for Google Fonts',
      '`registerType: "prompt"` surfaces an update banner instead of silently reloading mid-game',
      'A single maskable SVG icon scales losslessly to every launcher and adaptive-icon mask',
    ],
    stack: ['Workbox', 'Service Worker', 'Cache API'],
  },
];

interface TokenSwatch {
  name: string;
  token: string;
  value: string;
  swatch: string; // tailwind bg class
  ring?: boolean; // light value → add a ring so it shows on dark bg
}

const SURFACE_TOKENS: TokenSwatch[] = [
  { name: 'Background', token: 'bg', value: '#0b0d12', swatch: 'bg-bg' },
  { name: 'Raised', token: 'bg-raised', value: '#13161d', swatch: 'bg-bg-raised' },
  { name: 'Subtle', token: 'bg-subtle', value: '#1a1e27', swatch: 'bg-bg-subtle' },
  { name: 'Panel', token: 'bg-panel', value: 'rgba(20,24,33,.72)', swatch: 'bg-bg-panel' },
];

const ACCENT_TOKENS: TokenSwatch[] = [
  { name: 'Accent', token: 'accent', value: '#e9b465', swatch: 'bg-accent' },
  { name: 'Soft', token: 'accent-soft', value: '#f6d29a', swatch: 'bg-accent-soft' },
  { name: 'Deep', token: 'accent-deep', value: '#b88646', swatch: 'bg-accent-deep' },
];

const SEMANTIC_TOKENS: TokenSwatch[] = [
  { name: 'Ink', token: 'ink', value: '#e7e9ee', swatch: 'bg-ink', ring: true },
  { name: 'Muted', token: 'ink-muted', value: '#9aa1b1', swatch: 'bg-ink-muted' },
  { name: 'Good', token: 'good', value: '#7bd389', swatch: 'bg-good' },
  { name: 'Bad', token: 'bad', value: '#ef6f6f', swatch: 'bg-bad' },
];

// ── Page ─────────────────────────────────────────────────────────────────────

export function AboutRoute() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col gap-20 sm:gap-28 overflow-y-auto">
      <Hero />
      <StatStrip />
      <TechStack />
      <Architecture />
      <DesignSystem />
      <Colophon />
    </div>
  );
}

// ── Hero ──────────────────────────────────────────────────────────────────────

function Hero() {
  const reduce = useReducedMotion();
  return (
    <header className="relative">
      {/* faint board lattice + accent glow, on-brand with the 'checkered' app background */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-6 -top-16 -bottom-10 -z-10 opacity-[0.5]"
        style={{
          background:
            'radial-gradient(60% 50% at 30% 0%, rgba(233,180,101,0.14), transparent 70%), radial-gradient(50% 40% at 100% 20%, rgba(123,211,137,0.06), transparent 70%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(70% 60% at 50% 30%, black, transparent)',
          WebkitMaskImage: 'radial-gradient(70% 60% at 50% 30%, black, transparent)',
        }}
      />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col gap-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center">
            <Crown size={18} className="text-accent" />
          </div>
          <span className="label">Under the hood</span>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl leading-[1.05] max-w-3xl">
          A full chess studio that runs{' '}
          <span className="text-accent">entirely in your browser</span>.
        </h1>

        <p className="text-ink-muted text-base sm:text-lg max-w-2xl leading-relaxed">
          Shatran is a grandmaster engine, a video studio, a computer-vision board scanner, an
          on-device voice and a peer-to-peer game server — with{' '}
          <span className="text-ink font-medium">no backend behind any of it</span>. Here&apos;s how
          it&apos;s put together.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="chip-accent">
            <Zap size={12} /> Client-side only
          </span>
          <span className="chip">
            <ServerOff size={12} /> Zero servers
          </span>
          <span className="chip">React 19 · TypeScript · Vite 8</span>
        </div>
      </motion.div>
    </header>
  );
}

// ── Stats ──────────────────────────────────────────────────────────────────────

function StatStrip() {
  const stats: { value: ReactNode; label: string }[] = [
    { value: <CountUp to={100} suffix="%" />, label: 'runs on the client' },
    { value: <CountUp to={0} />, label: 'servers required' },
    { value: <><CountUp to={6} />+</>, label: 'WASM / GPU subsystems' },
    { value: <CountUp to={8} />, label: 'persisted state stores' },
  ];
  return (
    <Reveal>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s, i) => (
          <div key={i} className="panel-tight p-5 flex flex-col gap-1">
            <div className="font-display text-3xl sm:text-4xl text-accent tabular-nums">{s.value}</div>
            <div className="text-xs text-ink-muted">{s.label}</div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

// ── Tech stack ──────────────────────────────────────────────────────────────────

function SectionHeading({ kicker, title, blurb }: { kicker: string; title: string; blurb?: string }) {
  return (
    <Reveal className="flex flex-col gap-2 max-w-2xl">
      <span className="label text-accent">{kicker}</span>
      <h2 className="font-display text-2xl sm:text-3xl leading-tight">{title}</h2>
      {blurb && <p className="text-ink-muted text-sm sm:text-base leading-relaxed">{blurb}</p>}
    </Reveal>
  );
}

function TechStack() {
  return (
    <section className="flex flex-col gap-6">
      <SectionHeading
        kicker="The stack"
        title="Everything it's built from"
        blurb="A deliberately small, modern dependency set — each one pulling real weight. Versions are the ranges shipped in package.json."
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TECH.map((group, gi) => (
          <Reveal key={group.title} delay={gi * 0.04}>
            <div className="panel p-5 h-full flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                  {group.icon}
                </div>
                <h3 className="font-display text-lg">{group.title}</h3>
              </div>
              <ul className="flex flex-col gap-3">
                {group.items.map((item) => (
                  <li key={item.name} className="flex flex-col gap-0.5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-sm text-ink">{item.name}</span>
                      {item.version !== '—' && (
                        <span className="font-mono text-[11px] text-accent/80">v{item.version}</span>
                      )}
                    </div>
                    <span className="text-xs text-ink-muted leading-snug">{item.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── Architecture ────────────────────────────────────────────────────────────────

function Architecture() {
  return (
    <section className="flex flex-col gap-6">
      <SectionHeading
        kicker="Hard parts, made boring"
        title="Six subsystems doing a server's job"
        blurb="Each of these would normally need a backend. Here's how each one runs in the tab instead — the actual algorithms, protocols and browser APIs behind it."
      />
      <div className="grid md:grid-cols-2 gap-3">
        {SUBSYSTEMS.map((sub, i) => (
          <Reveal key={sub.title} delay={(i % 2) * 0.05}>
            <div className="panel p-6 h-full flex flex-col gap-4 group hover:border-accent/30 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                  {sub.icon}
                </div>
                <span className="chip text-[10px] uppercase tracking-wider">{sub.tag}</span>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-display text-xl">{sub.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{sub.body}</p>
              </div>
              <ul className="flex flex-col gap-1.5 pt-1">
                {sub.bullets.map((b, bi) => (
                  <li key={bi} className="flex items-start gap-2 text-xs text-ink-muted">
                    <ArrowRight size={12} className="text-accent/70 mt-0.5 shrink-0" />
                    <span className="leading-snug">{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-3 border-t border-edge">
                {sub.stack.map((s) => (
                  <span key={s} className="font-mono text-[10px] text-ink-faint bg-bg-raised border border-edge rounded px-1.5 py-0.5">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ── Design system (living style guide) ─────────────────────────────────────────

function SwatchRow({ title, tokens }: { title: string; tokens: TokenSwatch[] }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs text-ink-faint uppercase tracking-wider">{title}</span>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {tokens.map((t) => (
          <div key={t.token} className="panel-tight p-2.5 flex flex-col gap-2">
            <div
              className={`h-12 rounded-md ${t.swatch} ${t.ring ? 'ring-1 ring-edge' : ''}`}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-ink font-medium leading-none">{t.name}</span>
              <span className="font-mono text-[10px] text-ink-faint leading-none mt-1">{t.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DesignSystem() {
  return (
    <section className="flex flex-col gap-6">
      <SectionHeading
        kicker="The design system"
        title="A living style guide"
        blurb="Nothing below is a mockup. Every swatch, typeface and control on this page is rendered with the exact tokens and component classes the rest of the app uses."
      />

      {/* Color */}
      <Reveal>
        <div className="panel p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <Layers size={16} className="text-accent" />
            <h3 className="font-display text-lg">Color tokens</h3>
            <span className="text-xs text-ink-faint">— a warm gold on near-black, always dark</span>
          </div>
          <div className="flex flex-col gap-5">
            <SwatchRow title="Surfaces" tokens={SURFACE_TOKENS} />
            <SwatchRow title="Accent" tokens={ACCENT_TOKENS} />
            <SwatchRow title="Ink & semantic" tokens={SEMANTIC_TOKENS} />
          </div>
        </div>
      </Reveal>

      {/* Typography */}
      <Reveal>
        <div className="panel p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <TypeIcon size={16} className="text-accent" />
            <h3 className="font-display text-lg">Type scale</h3>
            <span className="text-xs text-ink-faint">— three typefaces, one job each</span>
          </div>
          <div className="flex flex-col divide-y divide-edge">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-3">
              <span className="font-mono text-[11px] text-ink-faint w-28 shrink-0">Fraunces · display</span>
              <span className="font-display text-3xl">The Immortal Game</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-3">
              <span className="font-mono text-[11px] text-ink-faint w-28 shrink-0">Inter · body</span>
              <span className="font-sans text-base text-ink-muted">
                Replay the openings, solve the tactics, study the classics.
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-3">
              <span className="font-mono text-[11px] text-ink-faint w-28 shrink-0">JetBrains · mono</span>
              <span className="font-mono text-sm text-accent">1. e4 e5 2. Nf3 Nc6 3. Bb5 a6</span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Components */}
      <Reveal>
        <div className="panel p-6 flex flex-col gap-6">
          <div className="flex items-center gap-2.5">
            <Boxes size={16} className="text-accent" />
            <h3 className="font-display text-lg">Components</h3>
            <span className="text-xs text-ink-faint">— a thin layer over Tailwind utilities</span>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs text-ink-faint uppercase tracking-wider">Buttons</span>
              <div className="flex flex-wrap items-center gap-2">
                <button className="btn-primary">
                  <Crown size={14} /> Primary
                </button>
                <button className="btn">Default</button>
                <button className="btn-ghost">Ghost</button>
                <button className="btn" disabled>
                  Disabled
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-ink-faint uppercase tracking-wider">Chips</span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip-accent">Brilliant</span>
                <span className="chip">ECO C65</span>
                <span className="chip">
                  <span className="h-1.5 w-1.5 rounded-full bg-good" /> Solved
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs text-ink-faint uppercase tracking-wider">Input</span>
              <div className="max-w-sm">
                <input className="input" placeholder="Paste a PGN or FEN…" />
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

// ── Colophon ────────────────────────────────────────────────────────────────────

function Colophon() {
  return (
    <Reveal>
      <div className="panel p-8 flex flex-col items-center text-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center">
          <Crown size={22} className="text-accent" />
        </div>
        <h2 className="font-display text-2xl">Built to be opened up</h2>
        <p className="text-ink-muted text-sm max-w-md leading-relaxed">
          Shatran is a single-page app with no analytics, no accounts and no tracking — your games
          never leave the device. Curious how a piece of it works? The source tells the whole story.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <a
            className="btn-primary"
            href="https://github.com/bhargav-20/Shatran"
            target="_blank"
            rel="noreferrer"
          >
            <Code2 size={14} /> View the source
          </a>
          <Link to="/" className="btn">
            Back to the board <ArrowRight size={14} />
          </Link>
        </div>
        <p className="text-[11px] text-ink-faint pt-4">
          Shatran · client-side chess studio · {new Date().getFullYear()}
        </p>
      </div>
    </Reveal>
  );
}
