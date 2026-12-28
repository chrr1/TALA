import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@/components/ui/icons';
import { Mascot } from '@/components/ui/Mascot';
import type { Case } from '@/types/models';

const RULES = [
  'Di setiap adegan, pilih satu balasan untuk melanjutkan obrolan. Kamu tidak perlu menulis alasan saat memilih.',
  'Pilihan yang sudah dikirim tidak bisa diubah dalam permainan yang sama.',
  'Di akhir cerita, tuliskan refleksimu dalam satu paragraf.',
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
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 pb-14 sm:px-6 sm:pt-10">
      <div className="mb-4">
        <ButtonLink to="/" variant="secondary" size="sm">
          <ArrowLeftIcon className="size-4" />
          Beranda
        </ButtonLink>
      </div>

      <article className="rounded-panel border-2 border-ink bg-surface p-4 shadow-card sm:p-7">
        <div className="rounded-card border-2 border-ink bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-lg border-2 border-ink bg-peach px-3 py-1 text-xs font-extrabold text-ink">
              {storyCase.category}
            </span>
            <span className="text-xs font-extrabold text-ink/75">
              {storyCase.scenes.length} adegan · {storyCase.endings.length} kemungkinan akhir
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {storyCase.title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-base">
            {storyCase.description}
          </p>
        </div>

        <div className="mt-5 flex items-start gap-4 rounded-card border-2 border-ink bg-peach/25 p-4 shadow-soft sm:p-5">
          <div className="grid size-14 shrink-0 place-items-center rounded-xl border-2 border-ink bg-surface shadow-soft sm:size-16">
            <Mascot mood="idle" size="sm" className="animate-float" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
              Tala · Pemandu Jejak
            </p>
            <p className="mt-1 text-sm leading-relaxed font-bold text-ink sm:text-base">
              Halo! Aku akan menemani obrolanmu sepanjang cerita. Di setiap adegan, cukup pilih
              satu balasan—pilihannya akan berganti di giliran berikutnya. Di akhir cerita, kita
              berhenti sejenak untuk menulis refleksi.
            </p>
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
            className="mt-5 flex items-start gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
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
