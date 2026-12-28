import { useState, type FormEvent, type RefObject } from 'react';
import { ActorPanel } from '@/components/story/ActorPanel';
import {
  ChatConsequence,
  ChatEnding,
  ChatSceneOpening,
  ChatUserReply,
} from '@/components/story/ChatMessages';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  RefreshIcon,
} from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import { buildAnsweredTurns } from '@/lib/storyChat';
import type { Answer, Attempt, Case, Ending, Reflection } from '@/types/models';

const MIN_REFLECTION_LENGTH = 10;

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

  const trimmedReflection = reflection.trim();
  const turns = buildAnsweredTurns(storyCase, answers);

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
        // Kontrak lama menyimpan dua kolom teks; paragraf refleksi tunggal
        // dipetakan ke keduanya agar penyimpanan tetap kompatibel.
        changeReason: trimmedReflection,
        nextConsideration: trimmedReflection,
      });
      setSavedSuccess(true);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ButtonLink to="/" variant="secondary" size="sm">
          <ArrowLeftIcon className="size-4" />
          Beranda
        </ButtonLink>
        <span className="inline-flex items-center rounded-lg border-2 border-ink bg-peach px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-soft">
          Cerita selesai
        </span>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[300px_minmax(0,1fr)]">
        <ActorPanel
          talaMood="encouraging"
          talaStatus="Cerita sudah selesai"
          userStatus={savedSuccess ? 'Refleksimu tersimpan' : 'Tulis refleksi di akhir'}
          activeActor="tala"
          className="lg:sticky lg:top-24"
        />

        <div className="min-w-0 space-y-6">
          <article className="overflow-hidden rounded-panel border-2 border-ink bg-surface shadow-card">
            <header className="border-b-2 border-ink bg-lavender/35 px-5 py-5 sm:px-7 sm:py-6">
              <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                {storyCase.title}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Cerita selesai
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                Ini akhir dari jalur yang kamu pilih. Baca lagi percakapannya, lalu tuliskan
                refleksimu di bagian bawah.
              </p>
            </header>

            <div className="px-4 py-6 sm:px-7 sm:py-8">
              <ol className="space-y-7 sm:space-y-8">
                {turns.map((turn, index) => (
                  <li key={turn.answer.id} className="space-y-4 sm:space-y-5">
                    <ChatSceneOpening scene={turn.scene} sceneNumber={index + 1} />
                    {turn.choice ? <ChatUserReply text={turn.choice.text} /> : null}
                    {turn.choice?.consequence ? (
                      <ChatConsequence consequence={turn.choice.consequence} />
                    ) : null}
                  </li>
                ))}

                <li data-chat-turn className="animate-rise scroll-mt-28">
                  <ChatEnding
                    ending={ending}
                    endingCount={storyCase.endings.length}
                    headingRef={headingRef}
                  />
                </li>
              </ol>
            </div>
          </article>

          {/* Refleksi baru muncul setelah cerita selesai. */}
          <section
            aria-labelledby="reflection-heading"
            className="rounded-panel border-2 border-ink bg-surface p-5 shadow-card sm:p-7"
          >
            <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
              Refleksi akhir
            </p>
            <h2
              id="reflection-heading"
              className="mt-2 text-xl leading-snug font-extrabold tracking-tight text-ink sm:text-2xl"
            >
              {ending.reflectionQuestion}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
              Cerita sudah selesai. Tuliskan pendapat dan refleksimu dalam satu paragraf di bawah
              ini.
            </p>

            <form onSubmit={handleReflectionSubmit} noValidate className="mt-5">
              <label htmlFor="reflection-text" className="block text-sm font-extrabold text-ink">
                Paragraf refleksimu
              </label>
              <textarea
                id="reflection-text"
                rows={6}
                value={reflection}
                disabled={isSaving}
                aria-describedby="reflection-help"
                onChange={(event) => {
                  setReflection(event.target.value);
                  setSavedSuccess(false);
                }}
                placeholder="Contoh: Setelah melihat akibat dari pilihanku, aku jadi sadar bahwa…"
                className="mt-2 w-full resize-y rounded-field border-2 border-ink bg-canvas px-4 py-3.5 text-base leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-70"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p id="reflection-help" className="text-xs leading-relaxed text-ink-muted">
                  Minimal {MIN_REFLECTION_LENGTH} karakter. Refleksi disimpan bersama hasil
                  ceritamu.
                </p>
                <p className="text-xs font-semibold text-ink-muted tabular-nums">
                  {trimmedReflection.length} karakter
                </p>
              </div>

              {saveError ? (
                <p
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
                >
                  <AlertIcon className="mt-0.5 size-4 shrink-0" />
                  {saveError}
                </p>
              ) : null}

              {savedSuccess ? (
                <p
                  role="status"
                  className="mt-4 flex items-center gap-2 rounded-xl border-2 border-ink bg-primary-soft px-4 py-3 text-sm font-extrabold text-ink"
                >
                  <CheckIcon className="size-4 text-primary" />
                  Refleksimu sudah tersimpan.
                </p>
              ) : null}

              <div className="mt-4">
                <Button type="submit" size="md" disabled={isSaving} className="w-full sm:w-auto">
                  {isSaving
                    ? 'Menyimpan refleksi…'
                    : savedSuccess
                      ? 'Perbarui refleksi'
                      : 'Simpan refleksi'}
                </Button>
              </div>
            </form>
          </section>

          {startError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              {startError}
            </p>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button
              type="button"
              size="lg"
              onClick={onReplay}
              disabled={isStarting}
              className="w-full sm:w-auto"
            >
              <RefreshIcon className="size-5" />
              {isStarting ? 'Menyiapkan cerita…' : 'Mainkan lagi'}
            </Button>
            <ButtonLink to="/#kasus" variant="secondary" size="lg" className="w-full sm:w-auto">
              Coba kasus lain
              <ArrowRightIcon className="size-5" />
            </ButtonLink>
            <ButtonLink to="/" variant="ghost" size="lg" className="w-full sm:w-auto">
              Kembali ke beranda
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
