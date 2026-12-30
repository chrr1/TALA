import { EndingMapPath } from '@/components/story/EndingMap';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { Mascot } from '@/components/ui/Mascot';
import type { Case } from '@/types/models';

const CATEGORY_TIPS: Record<string, string> = {
  Lingkungan: 'Cek bukti lapangan sebelum menyimpulkan siapa yang salah.',
  'Literasi Digital': 'Pesan viral belum tentu benar — cek sumber resminya dulu.',
  'Etika & Tanggung Jawab': 'Menolong teman tak harus melanggar aturan.',
};

interface StoryIntroProps {
  storyCase: Case;
  discoveredEndingIds?: string[];
  isStarting: boolean;
  startError: string | null;
  onStart: () => void;
}

export function StoryIntro({
  storyCase,
  discoveredEndingIds = [],
  isStarting,
  startError,
  onStart,
}: StoryIntroProps) {
  const tip =
    storyCase.learningTip ??
    CATEGORY_TIPS[storyCase.category] ??
    'Baca situasinya dengan tenang, lalu pilih langkah terbaikmu.';

  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
      <div className="mb-6">
        <ButtonLink to="/" variant="secondary" size="sm">
          <ArrowLeftIcon className="size-4" />
          Beranda
        </ButtonLink>
      </div>

      <div className="space-y-8">
        {/* Kartu pembuka cerita */}
        <article className="animate-rise rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-9">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex rounded-full border-2 border-ink bg-peach px-3.5 py-1 text-xs font-extrabold text-ink">
              {storyCase.category}
            </span>
            <span className="text-xs font-extrabold text-ink-muted">
              {storyCase.scenes.length} adegan · {storyCase.endings.length} ending
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {storyCase.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            {storyCase.description}
          </p>

          <div className="mt-6 flex items-center gap-4 rounded-card border-2 border-ink bg-peach/25 p-4 sm:p-5">
            <div className="grid size-14 shrink-0 place-items-center rounded-xl border-2 border-ink bg-surface shadow-soft sm:size-16">
              <Mascot mood="idle" size="sm" className="animate-float" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
                Tips Tala
              </p>
              <p className="mt-1 text-sm leading-snug font-bold text-ink sm:text-base">{tip}</p>
            </div>
          </div>

          {startError ? (
            <p
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              {startError}
            </p>
          ) : null}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold text-ink-muted">
              Progres tersimpan otomatis · Bisa diulang kapan saja
            </p>
            <Button
              type="button"
              size="lg"
              onClick={onStart}
              disabled={isStarting}
              className="w-full shrink-0 sm:w-auto"
            >
              {isStarting ? 'Menyiapkan…' : 'Mulai cerita'}
              {isStarting ? null : <ArrowRightIcon className="size-5" />}
            </Button>
          </div>
        </article>

        {/* Peta Ending terpisah agar lapang */}
        <section
          aria-labelledby="peta-ending-heading"
          className="rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-9"
        >
          <h2 id="peta-ending-heading" className="mb-5 text-lg font-extrabold text-ink sm:text-xl">
            Peta Ending
          </h2>
          <EndingMapPath
            endings={storyCase.endings}
            discoveredEndingIds={discoveredEndingIds}
          />
        </section>
      </div>
    </div>
  );
}
