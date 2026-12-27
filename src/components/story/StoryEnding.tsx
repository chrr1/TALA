import type { RefObject } from 'react';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, RefreshIcon } from '@/components/ui/icons';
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
        <span className="bg-panel-soft shadow-soft inline-flex items-center rounded-full border border-white/70 px-4 py-1.5 text-xs font-extrabold text-ink">
          Cerita selesai
        </span>
      </div>

      <article className="rounded-panel border border-white/70 bg-surface/90 p-4 shadow-card backdrop-blur sm:p-7">
        <p className="px-1 text-xs font-bold tracking-[0.18em] text-primary uppercase sm:px-2">
          {storyCase.title}
        </p>

        <div className="bg-panel-soft mt-3 rounded-card p-5 sm:p-8">
          <p className="text-xs font-bold tracking-[0.16em] text-ink/70 uppercase">
            Akhir cerita · satu dari {storyCase.endings.length} kemungkinan
          </p>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-title mt-1 font-extrabold text-ink outline-none sm:text-4xl"
          >
            {ending.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            {ending.content}
          </p>
        </div>

        <section
          aria-labelledby="reflection-heading"
          className="border-line bg-primary-soft/70 mt-5 rounded-card border p-5 sm:p-6"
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
