import { useState, type FormEvent, type RefObject } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  RefreshIcon,
} from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import { findScene } from '@/engine/storyEngine';
import { cn } from '@/lib/cn';
import type { Answer, Attempt, Case, Ending, Reflection } from '@/types/models';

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
  const existing = attempt.reflection;
  const [opinionChanged, setOpinionChanged] = useState<boolean>(existing?.opinionChanged ?? false);
  const [changeReason, setChangeReason] = useState(existing?.changeReason ?? '');
  const [nextConsideration, setNextConsideration] = useState(existing?.nextConsideration ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(Boolean(existing));

  const handleReflectionSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    setSaveError(null);
    setSavedSuccess(false);

    if (changeReason.trim().length < 10 || nextConsideration.trim().length < 10) {
      setSaveError('Isi kedua kolom refleksi minimal 10 karakter agar tersimpan.');
      return;
    }

    setIsSaving(true);
    try {
      await onSaveReflection({
        opinionChanged,
        changeReason: changeReason.trim(),
        nextConsideration: nextConsideration.trim(),
      });
      setSavedSuccess(true);
    } catch (error) {
      setSaveError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <ButtonLink to="/" variant="secondary" size="sm">
          <ArrowLeftIcon className="size-4" />
          Beranda
        </ButtonLink>
        <span className="inline-flex items-center rounded-lg border-2 border-ink bg-peach px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-soft">
          Cerita selesai
        </span>
      </div>

      <article className="rounded-panel border-2 border-ink bg-surface p-4 shadow-card sm:p-7">
        <p className="px-1 text-xs font-extrabold tracking-[0.18em] text-primary uppercase sm:px-2">
          {storyCase.title}
        </p>

        <div className="mt-3 rounded-card border-2 border-ink bg-surface p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                Akhir cerita · satu dari {storyCase.endings.length} kemungkinan
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-xl font-extrabold tracking-tight text-ink outline-none sm:text-2xl"
              >
                {ending.title}
              </h1>
            </div>
            <div className="hidden shrink-0 rounded-xl border-2 border-ink bg-surface p-2 shadow-soft sm:block">
              <Mascot mood="encouraging" size="sm" className="animate-float size-14" />
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
            {ending.content}
          </p>
        </div>

        {/* Ringkasan jejak pilihan selama permainan */}
        {answers.length > 0 ? (
          <section className="mt-5 rounded-card border-2 border-ink bg-surface p-5 sm:p-6">
            <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
              Jejak keputusanmu
            </p>
            <ol className="mt-3 space-y-2.5">
              {answers.map((answer, index) => {
                const scene = findScene(storyCase, answer.sceneId);
                const choice = scene?.choices.find((item) => item.id === answer.choiceId);
                return (
                  <li
                    key={answer.id}
                    className="rounded-xl border-2 border-ink/20 bg-surface px-4 py-3 text-sm"
                  >
                    <p className="font-extrabold text-ink">
                      {index + 1}. {scene?.title ?? answer.sceneId} →{' '}
                      <span className="text-primary">{choice?.text ?? answer.choiceId}</span>
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">Alasan: {answer.reason}</p>
                  </li>
                );
              })}
            </ol>
          </section>
        ) : null}

        {/* Form paragraf refleksi akhir (setelah cerita tamat) */}
        <section
          aria-labelledby="reflection-heading"
          className="mt-5 rounded-card border-2 border-ink bg-peach/45 p-5 shadow-soft sm:p-6"
        >
          <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
            Refleksi akhir
          </p>
          <h2
            id="reflection-heading"
            className="mt-1.5 text-lg leading-snug font-extrabold text-ink sm:text-xl"
          >
            {ending.reflectionQuestion}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Sekarang cerita sudah selesai. Tuliskan pendapat dan refleksimu dalam paragraf singkat
            di bawah ini.
          </p>

          <form onSubmit={handleReflectionSubmit} className="mt-5 space-y-4">
            <fieldset className="min-w-0">
              <legend className="text-sm font-extrabold text-ink">
                1. Apakah pendapatmu berubah setelah melihat konsekuensi cerita?
              </legend>
              <div className="mt-2 flex flex-wrap gap-2.5">
                {[
                  { value: true, label: 'Ya, pendapatku berubah' },
                  { value: false, label: 'Tetap pada pendapat awal' },
                ].map((option) => (
                  <button
                    key={String(option.value)}
                    type="button"
                    aria-pressed={opinionChanged === option.value}
                    onClick={() => {
                      setOpinionChanged(option.value);
                      setSavedSuccess(false);
                    }}
                    className={cn(
                      'rounded-xl border-2 border-ink px-4 py-2 text-xs font-extrabold transition sm:text-sm',
                      opinionChanged === option.value
                        ? 'bg-primary text-white shadow-soft'
                        : 'bg-surface text-ink hover:bg-peach/40',
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="change-reason" className="block text-sm font-extrabold text-ink">
                2. Apa alasan utama yang membuatmu tetap pada pendapat atau mengubahnya?
              </label>
              <textarea
                id="change-reason"
                rows={3}
                value={changeReason}
                disabled={isSaving}
                onChange={(event) => {
                  setChangeReason(event.target.value);
                  setSavedSuccess(false);
                }}
                placeholder="Tulis paragraf refleksimu di sini…"
                className="mt-2 w-full resize-y rounded-field border-2 border-ink bg-surface px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="next-consideration"
                className="block text-sm font-extrabold text-ink"
              >
                3. Hal apa yang akan kamu pertimbangkan jika menghadapi situasi serupa?
              </label>
              <textarea
                id="next-consideration"
                rows={2}
                value={nextConsideration}
                disabled={isSaving}
                onChange={(event) => {
                  setNextConsideration(event.target.value);
                  setSavedSuccess(false);
                }}
                placeholder="Contoh: Aku akan memeriksa sumber informasi dulu dan memikirkan dampaknya…"
                className="mt-2 w-full resize-y rounded-field border-2 border-ink bg-surface px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-ink-muted/70 focus:border-primary focus:outline-none"
              />
            </div>

            {saveError ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
              >
                <AlertIcon className="mt-0.5 size-4" />
                {saveError}
              </p>
            ) : null}

            {savedSuccess ? (
              <p
                role="status"
                className="flex items-center gap-2 rounded-xl border-2 border-ink bg-surface px-4 py-3 text-sm font-extrabold text-primary"
              >
                <CheckIcon className="size-4" />
                Refleksimu sudah tersimpan!
              </p>
            ) : null}

            <Button type="submit" size="md" disabled={isSaving}>
              {isSaving
                ? 'Menyimpan refleksi…'
                : savedSuccess
                  ? 'Perbarui refleksi'
                  : 'Simpan refleksi'}
            </Button>
          </form>
        </section>

        {startError ? (
          <p
            role="alert"
            className="bg-danger-soft mt-5 flex items-start gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-danger"
          >
            <AlertIcon className="mt-0.5 size-4" />
            {startError}
          </p>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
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
      </article>
    </div>
  );
}
