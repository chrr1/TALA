import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@/components/ui/icons';
import { Mascot } from '@/components/ui/Mascot';
import type { Case } from '@/types/models';

const RULES = [
  'Di setiap persimpangan, pilih satu tindakan lalu tulis alasanmu minimal 20 karakter.',
  'Pilihan yang sudah dikirim tidak bisa diubah dalam permainan yang sama.',
  'Progres tersimpan otomatis di peramban ini, jadi kamu bisa menutup halaman dan melanjutkannya nanti.',
];

interface StoryIntroProps {
  storyCase: Case;
  isStarting: boolean;
  startError: string | null;
  onStart: () => void;
}

export function StoryIntro({ storyCase, isStarting, startError, onStart }: StoryIntroProps) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10">
      <div className="mb-4">
        <ButtonLink to="/" variant="secondary" size="sm">
          <ArrowLeftIcon className="size-4" />
          Beranda
        </ButtonLink>
      </div>

      <article className="rounded-panel border-2 border-ink bg-surface p-4 shadow-card sm:p-7">
        <div className="flex flex-col gap-4 rounded-card border-2 border-ink bg-surface p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-lg border-2 border-ink bg-peach px-3 py-1 text-xs font-extrabold text-ink">
                {storyCase.category}
              </span>
              <span className="text-xs font-extrabold text-ink/75">
                {storyCase.scenes.length} adegan · {storyCase.endings.length} kemungkinan akhir
              </span>
            </div>
            <h1 className="mt-3 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              {storyCase.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              {storyCase.description}
            </p>
          </div>
          <div className="hidden shrink-0 rounded-card border-2 border-ink bg-surface p-3 shadow-soft sm:block">
            <Mascot mood="idle" size="md" className="animate-float" />
          </div>
        </div>

        <section className="mt-6 px-1 sm:px-2" aria-labelledby="aturan-heading">
          <h2 id="aturan-heading" className="text-base font-extrabold text-ink sm:text-lg">
            Sebelum mulai
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-soft">
            {RULES.map((rule) => (
              <li key={rule} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"
                >
                  <CheckIcon className="size-3.5" />
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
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

        <div className="mt-7 px-1 sm:px-2">
          <Button
            type="button"
            size="lg"
            onClick={onStart}
            disabled={isStarting}
            className="w-full"
          >
            {isStarting ? 'Menyiapkan cerita…' : 'Mulai cerita'}
            {isStarting ? null : <ArrowRightIcon className="size-5" />}
          </Button>
        </div>
      </article>
    </div>
  );
}
