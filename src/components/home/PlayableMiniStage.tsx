import { useState } from 'react';
import { PixelBackground } from '@/components/story/PixelBackground';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ArrowRightIcon, RefreshIcon } from '@/components/ui/icons';
import { Mascot, type MascotMood } from '@/components/ui/Mascot';
import { playAdvanceTick, playConsequence, unlockAudio } from '@/lib/chatAudio';
import { cn } from '@/lib/cn';

interface MiniChoice {
  id: string;
  label: string;
  text: string;
  mood: MascotMood;
  reaction: string;
}

const MINI_CHOICES: readonly MiniChoice[] = [
  {
    id: 'jebakan',
    label: 'A',
    text: 'Langsung pasang jebakan di kebun',
    mood: 'lost',
    reaction:
      'Kancil terperangkap, tapi ternyata ia mengambil timun untuk anaknya yang kelaparan saat kemarau!',
  },
  {
    id: 'tanya',
    label: 'B',
    text: 'Ajak Kancil bicara & dengar alasannya',
    mood: 'encouraging',
    reaction:
      'Kancil jujur hutan sedang kering. Kamu mulai mencari jalan tengah agar kebun aman dan Kancil tidak kelaparan!',
  },
  {
    id: 'runding',
    label: 'C',
    text: 'Usulkan kerja sama jaga kebun bersama',
    mood: 'encouraging',
    reaction:
      'Menarik! Sebagian warga setuju, tapi ada yang khawatir hewan lain ikut masuk. Bagaimana mengaturnya?',
  },
];

/**
 * Panggung mini Visual Novel interaktif di Hero beranda.
 * Pengunjung bisa langsung mencoba memilih keputusan dan melihat reaksi Tala
 * sebelum masuk ke cerita penuh.
 */
export function PlayableMiniStage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hopKey, setHopKey] = useState(0);

  const selected = MINI_CHOICES.find((item) => item.id === selectedId) ?? null;
  const currentMood: MascotMood = selected ? selected.mood : 'thinking';

  const handlePick = (choice: MiniChoice) => {
    unlockAudio();
    playAdvanceTick();
    setSelectedId(choice.id);
    setHopKey((k) => k + 1);
    window.setTimeout(() => {
      playConsequence();
    }, 120);
  };

  const handleReset = () => {
    unlockAudio();
    playAdvanceTick();
    setSelectedId(null);
    setHopKey((k) => k + 1);
  };

  return (
    <div className="relative overflow-hidden rounded-panel border-2 border-ink bg-surface shadow-card">
      {/* Bilah judul ala jendela game */}
      <div className="flex items-center justify-between gap-2 border-b-2 border-ink bg-peach px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full border border-ink bg-rose" />
            <span className="size-2.5 rounded-full border border-ink bg-surface" />
            <span className="size-2.5 rounded-full border border-ink bg-sky" />
          </span>
          <span className="text-xs font-extrabold tracking-wide text-ink uppercase">
            Coba Main · Mini Demo
          </span>
        </div>
        <span className="rounded-md border border-ink bg-surface px-2 py-0.5 text-[10px] font-extrabold text-ink">
          Kancil &amp; Pak Tani
        </span>
      </div>

      {/* Panggung pixel-art dengan karakter Tala */}
      <div className="relative flex h-44 flex-col items-center justify-end overflow-hidden border-b-2 border-ink bg-slate-900 px-4 pt-4 pb-3 sm:h-48">
        <PixelBackground
          caseId="kancil-dan-kebun-timun"
          sceneId={selected ? 'S3' : 'S1'}
          isEnding={Boolean(selected)}
        />
        <div
          key={hopKey}
          className={cn(
            'relative z-10 flex flex-col items-center',
            hopKey > 0 ? 'animate-hop' : 'animate-float',
          )}
        >
          <div className="rounded-2xl border-2 border-ink bg-surface/95 p-2 shadow-soft">
            <Mascot mood={currentMood} size="md" className="size-20 sm:size-24" />
          </div>
        </div>
      </div>

      {/* Kotak dialog & pilihan interaktif */}
      <div className="space-y-3.5 bg-surface p-4 sm:p-5">
        <div
          key={selected ? selected.id : 'prompt'}
          className="animate-chat-badge rounded-xl border-2 border-ink bg-canvas p-3.5"
        >
          <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
            {selected ? 'Akibat pilihanmu' : 'Tala bertanya'}
          </p>
          <p className="mt-1 text-sm leading-relaxed font-bold text-ink">
            {selected
              ? selected.reaction
              : '“Pagi ini timun Pak Tani hilang lagi, dan semua menuduh Kancil! Apa langkah pertamamu?”'}
          </p>
        </div>

        {!selected ? (
          <div className="space-y-2">
            {MINI_CHOICES.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                style={{ animationDelay: `${idx * 70}ms` }}
                onClick={() => handlePick(choice)}
                className="animate-rise flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-ink bg-surface px-3.5 py-2.5 text-left text-xs font-extrabold text-ink shadow-[2px_2px_0_#18181B] transition hover:-translate-y-0.5 hover:bg-peach/45 active:translate-y-0.5 sm:text-sm"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-md border-2 border-ink bg-peach text-xs font-extrabold text-ink">
                  {choice.label}
                </span>
                <span className="min-w-0 flex-1">{choice.text}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="animate-chat-badge flex flex-col gap-2.5 sm:flex-row">
            <ButtonLink
              to="/main/kancil-dan-kebun-timun"
              size="sm"
              className="flex-1"
            >
              Mainkan cerita penuh
              <ArrowRightIcon className="size-4" />
            </ButtonLink>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleReset}
            >
              <RefreshIcon className="size-4" />
              Coba lagi
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
