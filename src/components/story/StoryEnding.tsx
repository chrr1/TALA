import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { Link } from 'react-router';
import { HistoryDrawer } from '@/components/story/HistoryDrawer';
import { PixelBackground } from '@/components/story/PixelBackground';
import { SoundToggleButton } from '@/components/story/SoundToggleButton';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  FlagIcon,
  RefreshIcon,
} from '@/components/ui/icons';
import { Mascot } from '@/components/ui/Mascot';
import { getErrorMessage } from '@/data/repository';
import { playEndingChime } from '@/lib/chatAudio';
import { getBgmLabel } from '@/lib/chatBgm';
import { cn } from '@/lib/cn';
import { buildAnsweredTurns } from '@/lib/storyChat';
import type { Answer, Attempt, Case, Ending, Reflection } from '@/types/models';

const MIN_REFLECTION_LENGTH = 10;

const CONFETTI_PIECES = [
  { left: '10%', color: 'bg-peach', delay: '0ms' },
  { left: '24%', color: 'bg-blush', delay: '320ms' },
  { left: '38%', color: 'bg-sky', delay: '650ms' },
  { left: '54%', color: 'bg-lavender', delay: '180ms' },
  { left: '68%', color: 'bg-rose', delay: '500ms' },
  { left: '82%', color: 'bg-primary-soft', delay: '820ms' },
  { left: '92%', color: 'bg-peach', delay: '400ms' },
];

interface StoryEndingProps {
  storyCase: Case;
  ending: Ending;
  attempt: Attempt;
  answers: Answer[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  isStarting: boolean;
  startError: string | null;
  onSaveReflection: (reflection: Reflection) => Promise<void>;
  onReplay: () => void;
}

/**
 * Layar akhir cerita bergaya Visual Novel Pixel-Art penuh layar:
 * - Latar pixel-art cerita dalam suasana cerah + konfeti pixel.
 * - Maskot Tala besar menyambut hasil akhir cerita di tengah panggung.
 * - Kotak dialog akhir + formulir refleksi singkat menempel di bawah tanpa scroll.
 */
export function StoryEnding({
  storyCase,
  ending,
  attempt,
  answers,
  headingRef,
  isStarting,
  startError,
  onSaveReflection,
  onReplay,
}: StoryEndingProps) {
  const existingText =
    attempt.reflection?.changeReason ?? attempt.reflection?.nextConsideration ?? '';
  const [reflection, setReflection] = useState(existingText);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(Boolean(existingText.trim()));
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDockOpen, setIsDockOpen] = useState(true);
  const [talaHop, setTalaHop] = useState(0);

  const trimmedReflection = reflection.trim();
  const turns = buildAnsweredTurns(storyCase, answers);
  const bgmLabel = getBgmLabel(storyCase.id);

  useEffect(() => {
    const soundTimer = window.setTimeout(() => {
      playEndingChime();
    }, 180);
    return () => window.clearTimeout(soundTimer);
  }, [attempt.id, ending.id]);

  const handleReflectionSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    setSaveError(null);
    setSavedSuccess(false);

    if (trimmedReflection.length < MIN_REFLECTION_LENGTH) {
      setSaveError(
        `Tulis refleksimu minimal ${MIN_REFLECTION_LENGTH} karakter agar bisa disimpan.`,
      );
      return;
    }

    setIsSaving(true);
    try {
      await onSaveReflection({
        opinionChanged: attempt.reflection?.opinionChanged ?? false,
        changeReason: trimmedReflection,
        nextConsideration: trimmedReflection,
      });
      setSavedSuccess(true);
      setTalaHop((h) => h + 1);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-slate-900">
      {/* Latar pixel-art versi cerah/perayaan */}
      <PixelBackground caseId={storyCase.id} sceneId={ending.id} isEnding />

      {/* Konfeti pixel lembut jatuh di panggung */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-12 z-10 h-40 overflow-hidden">
        {CONFETTI_PIECES.map((piece, idx) => (
          <span
            key={idx}
            className={cn(
              'animate-confetti-fall absolute top-0 size-2.5 border border-ink',
              piece.color,
            )}
            style={{ left: piece.left, animationDelay: piece.delay }}
          />
        ))}
      </div>

      {/* Header HUD tipis */}
      <header className="relative z-20 shrink-0 border-b-2 border-ink bg-surface/90 px-3 py-2 backdrop-blur-[2px] sm:px-5 sm:py-2.5">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              aria-label="Kembali ke beranda"
              className="grid size-8 shrink-0 place-items-center rounded-lg border-2 border-ink bg-surface text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-peach active:translate-y-0 sm:size-9 sm:rounded-xl"
            >
              <ArrowLeftIcon className="size-4" />
            </Link>

            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-ink sm:text-base">
                {storyCase.title}
              </p>
              <p className="flex items-center gap-1.5 truncate text-[10px] font-bold text-ink-soft sm:text-xs">
                <span className="inline-flex items-center gap-1">
                  <FlagIcon className="size-3 text-primary" />
                  Selesai · {turns.length} adegan
                </span>
                <span className="hidden text-ink-muted sm:inline">·</span>
                <span className="hidden text-primary sm:inline">♪ {bgmLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border-2 border-ink bg-surface px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-sky/60 active:translate-y-0"
            >
              <span>Riwayat</span>
              <span className="rounded bg-ink px-1 text-[9px] text-surface">{turns.length}</span>
            </button>
            <SoundToggleButton />
          </div>
        </div>
      </header>

      {/* Panggung perayaan akhir dengan Tala besar */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-end px-4 pt-3 pb-2">
        <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-peach px-3.5 py-1 text-[11px] font-extrabold text-ink shadow-soft sm:text-xs">
          <span>✨</span>
          <span>
            Satu dari {storyCase.endings.length} kemungkinan akhir
          </span>
        </div>

        <button
          type="button"
          onClick={() => setTalaHop((h) => h + 1)}
          aria-label="Sapa Tala yang merayakan akhir cerita"
          className="relative size-36 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:size-48 md:size-56"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 bottom-1 h-3 rounded-full bg-ink/30 blur-[2px]"
          />
          <span
            key={talaHop}
            className={cn(
              'relative block h-full w-full drop-shadow-[0_6px_0_rgba(24,24,27,0.45)]',
              talaHop > 0 ? 'animate-hop' : 'animate-float',
            )}
          >
            <Mascot mood="encouraging" size="lg" className="h-full w-full" />
          </span>
        </button>
      </div>

      {/* Kotak dialog akhir & refleksi di bawah */}
      <footer className="relative z-20 shrink-0 px-3 pb-3 sm:px-5 sm:pb-4">
        <div className="mx-auto w-full max-w-5xl">
          <div className="flex items-end justify-between gap-2 px-2 sm:px-3">
            <span className="inline-flex items-center gap-1.5 rounded-t-xl border-2 border-b-0 border-ink bg-peach px-3.5 py-1 text-xs font-extrabold text-ink shadow-soft sm:text-sm">
              <span>Tala · Akhir Cerita</span>
            </span>

            <button
              type="button"
              onClick={() => setIsDockOpen((open) => !open)}
              aria-expanded={isDockOpen}
              className="mb-1 cursor-pointer rounded-lg border-2 border-ink bg-surface px-2.5 py-0.5 text-[11px] font-extrabold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-peach active:translate-y-0"
            >
              {isDockOpen ? 'Sembunyikan refleksi' : 'Tulis refleksi'}
            </button>
          </div>

          <div className="rounded-panel rounded-tl-none border-2 border-ink bg-surface/95 p-3.5 shadow-card backdrop-blur-[2px] sm:p-4">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-base font-extrabold tracking-tight text-ink outline-none sm:text-lg"
            >
              {ending.title}
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
              {ending.content}
            </p>

            {isDockOpen ? (
              <form
                onSubmit={handleReflectionSubmit}
                noValidate
                className="mt-3 border-t-2 border-dashed border-ink/20 pt-2.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="reflection-text"
                    className="text-xs font-extrabold text-ink sm:text-[13px]"
                  >
                    {ending.reflectionQuestion}
                  </label>
                  {savedSuccess ? (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1 rounded-full border border-ink bg-primary-soft px-2 py-0.5 text-[10px] font-extrabold text-ink"
                    >
                      <CheckIcon className="size-3 text-primary" />
                      Tersimpan
                    </span>
                  ) : null}
                </div>

                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-stretch">
                  <textarea
                    id="reflection-text"
                    rows={2}
                    value={reflection}
                    disabled={isSaving}
                    onChange={(event) => {
                      setReflection(event.target.value);
                      setSavedSuccess(false);
                    }}
                    placeholder="Tulis refleksimu singkat di sini (minimal 10 karakter)…"
                    className="block max-h-24 min-h-[54px] min-w-0 flex-1 resize-y rounded-field border-2 border-ink bg-canvas px-3 py-2 text-sm leading-snug text-ink placeholder:text-ink-muted/70 focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-70"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={isSaving}
                    className="shrink-0 sm:px-5 sm:text-sm"
                  >
                    {isSaving
                      ? 'Menyimpan…'
                      : savedSuccess
                        ? 'Perbarui'
                        : 'Simpan refleksi'}
                  </Button>
                </div>

                {saveError ? (
                  <p
                    role="alert"
                    className="mt-2 flex items-start gap-2 rounded-xl border-2 border-danger bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger"
                  >
                    <AlertIcon className="mt-0.5 size-4 shrink-0" />
                    {saveError}
                  </p>
                ) : null}
              </form>
            ) : null}

            {startError ? (
              <p
                role="alert"
                className="mt-2 flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-1.5 text-xs font-semibold text-danger"
              >
                <AlertIcon className="mt-0.5 size-4 shrink-0" />
                {startError}
              </p>
            ) : null}

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-medium text-ink-muted tabular-nums">
                {trimmedReflection.length}/{MIN_REFLECTION_LENGTH}+ karakter refleksi
              </p>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={onReplay}
                  disabled={isStarting}
                >
                  <RefreshIcon className="size-3.5" />
                  {isStarting ? 'Menyiapkan…' : 'Main lagi'}
                </Button>
                <ButtonLink to="/#kasus" variant="secondary" size="sm">
                  Kasus lain
                  <ArrowRightIcon className="size-3.5" />
                </ButtonLink>
                <ButtonLink to="/" variant="ghost" size="sm">
                  Beranda
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <HistoryDrawer
        caseId={storyCase.id}
        turns={turns}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />
    </div>
  );
}
