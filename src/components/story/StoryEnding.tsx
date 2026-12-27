import type { RefObject } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, RefreshIcon } from '@/components/ui/icons';
import { Mascot } from '@/components/ui/Mascot';
import type { Case, Ending } from '@/types/models';

interface StoryEndingProps {
  storyCase: Case;
  ending: Ending;
  headingRef: RefObject<HTMLHeadingElement | null>;
  isStarting: boolean;
  startError: string | null;
  onReplay: () => void;
}

export function StoryEnding({
  storyCase,
  ending,
  headingRef,
  isStarting,
  startError,
  onReplay,
}: StoryEndingProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10">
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

        <section
          aria-labelledby="reflection-heading"
          className="mt-5 rounded-card border-2 border-ink bg-peach/55 p-5 shadow-soft sm:p-6"
        >
          <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
            Pertanyaan renungan
          </p>
          <h2
            id="reflection-heading"
            className="mt-2 text-lg leading-snug font-extrabold text-ink sm:text-xl"
          >
            {ending.reflectionQuestion}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            Luangkan sejenak untuk memikirkannya sebelum mencoba jalur yang lain.
          </p>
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
        <p className="mt-4 text-xs leading-relaxed text-ink-muted sm:text-sm">
          Memulai permainan baru akan mencatat permainan berikutnya. Jawaban dan akhirmu yang
          sekarang tetap tersimpan.
        </p>
      </article>
    </div>
  );
}
