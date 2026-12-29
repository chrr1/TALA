import { useState } from 'react';
import { playMessageIn, unlockAudio } from '@/lib/chatAudio';
import { cn } from '@/lib/cn';

export type MascotMood = 'idle' | 'thinking' | 'encouraging' | 'lost';

interface MascotProps {
  mood?: MascotMood;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MascotProps['size']>, string> = {
  xs: 'size-8',
  sm: 'size-12',
  md: 'size-20',
  lg: 'size-28 sm:size-32',
};

/**
 * Tala — Maskot resmi ThinkTrail: Burung Hantu Penjelajah bergaya pixel-kartun.
 * Dibangun dengan SVG grid 24x24 (`crispEdges`) agar tajam di semua layar tanpa aset eksternal.
 */
export function Mascot({ mood = 'idle', size = 'md', className }: MascotProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={cn(SIZE_CLASSES[size], 'select-none', className)}
    >
      {/* Bayangan pijakan pixel */}
      <rect x="6" y="22" width="12" height="1" fill="#18181B" opacity="0.2" />

      {/* Telinga / jambul burung hantu (outline + isi biru) */}
      <rect x="5" y="2" width="2" height="1" fill="#18181B" />
      <rect x="17" y="2" width="2" height="1" fill="#18181B" />
      <rect x="4" y="3" width="1" height="2" fill="#18181B" />
      <rect x="7" y="3" width="2" height="1" fill="#18181B" />
      <rect x="15" y="3" width="2" height="1" fill="#18181B" />
      <rect x="19" y="3" width="1" height="2" fill="#18181B" />
      <rect x="5" y="3" width="2" height="2" fill="#2563EB" />
      <rect x="17" y="3" width="2" height="2" fill="#2563EB" />

      {/* Outline kepala & badan */}
      <rect x="9" y="3" width="6" height="1" fill="#18181B" />
      <rect x="3" y="5" width="1" height="8" fill="#18181B" />
      <rect x="20" y="5" width="1" height="8" fill="#18181B" />
      <rect x="4" y="13" width="1" height="5" fill="#18181B" />
      <rect x="19" y="13" width="1" height="5" fill="#18181B" />
      <rect x="5" y="18" width="2" height="1" fill="#18181B" />
      <rect x="17" y="18" width="2" height="1" fill="#18181B" />
      <rect x="7" y="19" width="10" height="1" fill="#18181B" />

      {/* Isi kepala & sayap (biru kobalt + bayangan biru tua) */}
      <rect x="4" y="5" width="16" height="8" fill="#3B82F6" />
      <rect x="5" y="4" width="14" height="1" fill="#3B82F6" />
      <rect x="5" y="13" width="14" height="5" fill="#3B82F6" />
      <rect x="7" y="18" width="10" height="1" fill="#2563EB" />

      {/* Sayap kiri & kanan */}
      <rect x="4" y="12" width="2" height="5" fill="#1D4ED8" />
      <rect x="18" y="12" width="2" height="5" fill="#1D4ED8" />

      {/* Perut krem lembut */}
      <rect x="8" y="14" width="8" height="4" fill="#FEF3C7" />
      <rect x="9" y="15" width="2" height="1" fill="#FDE68A" />
      <rect x="13" y="15" width="2" height="1" fill="#FDE68A" />
      <rect x="11" y="16" width="2" height="1" fill="#FDE68A" />

      {/* Lingkar wajah & kacamata penjelajah */}
      <rect x="5" y="6" width="6" height="5" fill="#FFFFFF" />
      <rect x="13" y="6" width="6" height="5" fill="#FFFFFF" />
      {/* Frame kacamata */}
      <rect x="5" y="6" width="6" height="1" fill="#18181B" />
      <rect x="13" y="6" width="6" height="1" fill="#18181B" />
      <rect x="5" y="11" width="6" height="1" fill="#18181B" />
      <rect x="13" y="11" width="6" height="1" fill="#18181B" />
      <rect x="5" y="7" width="1" height="4" fill="#18181B" />
      <rect x="10" y="7" width="1" height="4" fill="#18181B" />
      <rect x="13" y="7" width="1" height="4" fill="#18181B" />
      <rect x="18" y="7" width="1" height="4" fill="#18181B" />
      <rect x="11" y="8" width="2" height="1" fill="#18181B" />

      {/* Mata sesuai ekspresi */}
      {mood === 'encouraging' ? (
        <g>
          {/* Mata senang ^ ^ */}
          <rect x="7" y="8" width="2" height="1" fill="#18181B" />
          <rect x="6" y="9" width="1" height="1" fill="#18181B" />
          <rect x="9" y="9" width="1" height="1" fill="#18181B" />
          <rect x="15" y="8" width="2" height="1" fill="#18181B" />
          <rect x="14" y="9" width="1" height="1" fill="#18181B" />
          <rect x="17" y="9" width="1" height="1" fill="#18181B" />
        </g>
      ) : mood === 'lost' ? (
        <g>
          {/* Mata bingung x o */}
          <rect x="7" y="8" width="1" height="1" fill="#18181B" />
          <rect x="9" y="8" width="1" height="1" fill="#18181B" />
          <rect x="8" y="9" width="1" height="1" fill="#18181B" />
          <rect x="7" y="10" width="1" height="1" fill="#18181B" />
          <rect x="9" y="10" width="1" height="1" fill="#18181B" />

          <rect x="15" y="8" width="2" height="2" fill="#18181B" />
          <rect x="15" y="8" width="1" height="1" fill="#BAE6FD" />
        </g>
      ) : (
        <g className="animate-blink">
          {/* Mata normal / berpikir */}
          <rect x={mood === 'thinking' ? '8' : '7'} y="8" width="2" height="2" fill="#18181B" />
          <rect x={mood === 'thinking' ? '8' : '7'} y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x={mood === 'thinking' ? '16' : '15'} y="8" width="2" height="2" fill="#18181B" />
          <rect x={mood === 'thinking' ? '16' : '15'} y="8" width="1" height="1" fill="#FFFFFF" />
        </g>
      )}

      {/* Paruh oranye */}
      <rect x="11" y="10" width="2" height="2" fill="#FB923C" />
      <rect x="11" y="11" width="2" height="1" fill="#EA580C" />

      {/* Syal petualang kuning cerah */}
      <rect x="6" y="12" width="12" height="2" fill="#FACC15" />
      <rect x="7" y="13" width="10" height="1" fill="#EAB308" />
      <rect x="14" y="14" width="2" height="3" fill="#FACC15" />
      <rect x="14" y="16" width="2" height="1" fill="#EAB308" />

      {/* Kaki oranye */}
      <rect x="8" y="20" width="2" height="2" fill="#FB923C" />
      <rect x="14" y="20" width="2" height="2" fill="#FB923C" />

      {/* Aksesori mood */}
      {mood === 'thinking' ? (
        <g>
          {/* Kaca pembesar kecil di sisi kanan */}
          <rect x="19" y="11" width="3" height="3" fill="#BAE6FD" />
          <rect x="19" y="10" width="3" height="1" fill="#18181B" />
          <rect x="19" y="14" width="3" height="1" fill="#18181B" />
          <rect x="18" y="11" width="1" height="3" fill="#18181B" />
          <rect x="22" y="11" width="1" height="3" fill="#18181B" />
          <rect x="21" y="15" width="1" height="2" fill="#18181B" />
        </g>
      ) : null}

      {mood === 'encouraging' ? (
        <g>
          {/* Bintang pixel */}
          <rect x="2" y="3" width="1" height="1" fill="#FACC15" />
          <rect x="21" y="4" width="1" height="1" fill="#FACC15" />
          <rect x="22" y="3" width="1" height="1" fill="#FB923C" />
        </g>
      ) : null}

      {mood === 'lost' ? (
        <g>
          {/* Tanda tanya pixel */}
          <rect x="11" y="0" width="2" height="1" fill="#BE123C" />
          <rect x="12" y="1" width="1" height="1" fill="#BE123C" />
          <rect x="11" y="2" width="1" height="1" fill="#BE123C" />
        </g>
      ) : null}
    </svg>
  );
}

const TALA_TIPS = [
  'Hoo! Cek dulu siapa sumbernya, ya!',
  'Tidak ada jawaban salah — semua ada dampaknya.',
  'Coba jalur berbeda untuk membuka semua ending!',
  'Ketuk aku lagi buat tips lainnya!',
];

const HERO_MOODS: MascotMood[] = ['idle', 'encouraging', 'thinking', 'encouraging'];
const HERO_WORDS = ['Hoo!', 'Mantap!', 'Cek!', 'Ayo!'];

/**
 * Maskot Tala ukuran BESAR & super interaktif khusus Hero beranda.
 * Klik/ketuk untuk melompat, berganti ekspresi, muncul emoji, & bunyi sapaan.
 */
export function HeroMascot() {
  const [tapCount, setTapCount] = useState(0);

  const handleInteract = () => {
    unlockAudio();
    playMessageIn(1.05 + (tapCount % 3) * 0.08);
    setTapCount((c) => c + 1);
  };

  const tip = TALA_TIPS[tapCount % TALA_TIPS.length];
  const mood = HERO_MOODS[tapCount % HERO_MOODS.length];
  const waveWord = HERO_WORDS[(tapCount - 1) % HERO_WORDS.length];

  return (
    <div className="flex flex-col items-center">
      {/* Gelembung sapaan di atas Tala */}
      <div
        aria-live="polite"
        className="relative mb-3 max-w-xs rounded-2xl border-2 border-ink bg-surface px-4 py-2.5 text-center shadow-card"
      >
        <p className="text-[10px] font-extrabold tracking-[0.14em] text-primary uppercase">
          Tala · Pemandu Jejak
        </p>
        <p className="mt-0.5 text-sm leading-snug font-extrabold text-ink">{tip}</p>
        <span
          aria-hidden="true"
          className="absolute -bottom-2 left-1/2 size-3.5 -translate-x-1/2 rotate-45 border-r-2 border-b-2 border-ink bg-surface"
        />
      </div>

      {/* Tombol Tala Raksasa */}
      <button
        type="button"
        onClick={handleInteract}
        aria-label="Sapa Tala si Burung Hantu Penjelajah"
        className="group relative cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
      >
        {/* Kilauan pixel dekoratif di sekitar Tala */}
        <span
          aria-hidden="true"
          className="animate-pixel-sparkle pointer-events-none absolute top-4 -left-4 size-3 border-2 border-ink bg-peach"
        />
        <span
          aria-hidden="true"
          className="animate-pixel-sparkle pointer-events-none absolute top-10 -right-5 size-3 border-2 border-ink bg-blush [animation-delay:450ms]"
        />
        <span
          aria-hidden="true"
          className="animate-pixel-sparkle pointer-events-none absolute -right-2 bottom-10 size-2.5 border-2 border-ink bg-sky [animation-delay:900ms]"
        />

        {/* Bayangan tanah */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 bottom-1 h-4 rounded-full bg-ink/25 blur-[2px]"
        />

        <span
          key={tapCount}
          className={cn(
            'relative block size-44 drop-shadow-[0_8px_0_rgba(24,24,27,0.28)] transition-transform duration-150 group-hover:-translate-y-1 sm:size-56 lg:size-64',
            tapCount > 0 ? 'animate-hop' : 'animate-float',
          )}
        >
          <Mascot mood={mood} size="lg" className="h-full w-full" />
        </span>

        {tapCount > 0 ? (
          <span
            key={`hero-wave-${tapCount}`}
            aria-hidden="true"
            className="animate-reaction-pop pointer-events-none absolute top-2 right-0 rounded-full border-2 border-ink bg-surface px-2.5 py-1 text-xs font-extrabold leading-none text-ink shadow-soft"
          >
            {waveWord}
          </span>
        ) : null}
      </button>

      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-peach px-3.5 py-1 text-xs font-extrabold text-ink shadow-soft">
        <span>Ketuk Tala!</span>
      </span>
    </div>
  );
}

/**
 * Widget maskot interaktif ringkas.
 */
export function InteractiveMascot() {
  const [tipIndex, setTipIndex] = useState(0);
  const [hopKey, setHopKey] = useState(0);

  const handleInteract = () => {
    unlockAudio();
    playMessageIn(1.08);
    setHopKey((k) => k + 1);
    setTipIndex((i) => (i + 1) % TALA_TIPS.length);
  };

  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
      <button
        type="button"
        onClick={handleInteract}
        aria-label="Sapa Tala si Burung Hantu Penjelajah untuk melihat tips berpikir kritis"
        className="group relative grid shrink-0 cursor-pointer place-items-center rounded-card border-2 border-ink bg-surface p-2.5 shadow-soft transition hover:-translate-y-0.5 hover:bg-peach focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0.5"
      >
        <span key={hopKey} className={hopKey > 0 ? 'animate-hop' : 'animate-float'}>
          <Mascot mood={hopKey % 2 === 1 ? 'encouraging' : 'idle'} size="md" />
        </span>
        <span className="mt-1 rounded-md border border-ink bg-surface px-1.5 py-0.5 text-[10px] font-extrabold tracking-wide text-ink uppercase">
          Klik Tala!
        </span>
      </button>

      <div
        aria-live="polite"
        className="relative rounded-card border-2 border-ink bg-surface px-4 py-3 shadow-soft"
      >
        <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
          Tala · Pemandu Jejak
        </p>
        <p className="mt-1 text-sm leading-snug font-bold text-ink">{TALA_TIPS[tipIndex]}</p>
      </div>
    </div>
  );
}
