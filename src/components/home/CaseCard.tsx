import { ButtonLink } from '@/components/ui/Button';
import { ArrowRightIcon } from '@/components/ui/icons';
import type { Case } from '@/types/models';

const COVER_TONES = [
  'bg-surface',
  'bg-peach',
  'bg-lavender',
];

interface CaseCardProps {
  storyCase: Case;
  index: number;
}

export function CaseCard({ storyCase, index }: CaseCardProps) {
  const tone = COVER_TONES[index % COVER_TONES.length];
  const caseNumber = String(index + 1).padStart(2, '0');

  return (
    <article className="flex h-full flex-col rounded-card border-2 border-ink bg-surface p-2.5 shadow-card">
      <div className={`relative overflow-hidden rounded-xl border-2 border-ink p-5 ${tone}`}>
        <div
          aria-hidden="true"
          className="absolute -top-6 -right-6 size-20 rounded-xl border-2 border-ink/20 bg-white/30 rotate-12"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-lg border-2 border-ink bg-surface px-2.5 py-1 text-xs font-extrabold text-ink">
              {storyCase.category}
            </span>
            <span className="rounded-md bg-ink px-2 py-0.5 text-xs font-extrabold tracking-[0.14em] text-white">
              KASUS {caseNumber}
            </span>
          </div>
          <h3 className="mt-4 text-lg font-extrabold tracking-tight text-ink sm:text-xl">
            {storyCase.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2.5 pt-4 pb-2.5">
        <p className="text-xs leading-relaxed text-ink-soft sm:text-sm">{storyCase.description}</p>

        <dl className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-ink">
          <div className="rounded-lg border-2 border-ink bg-canvas px-3 py-1">
            <dt className="inline">Adegan: </dt>
            <dd className="inline">{storyCase.scenes.length}</dd>
          </div>
          <div className="rounded-lg border-2 border-ink bg-canvas px-3 py-1">
            <dt className="inline">Kemungkinan akhir: </dt>
            <dd className="inline">{storyCase.endings.length}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-6">
          <ButtonLink to={`/main/${storyCase.id}`} className="w-full">
            Mainkan kasus
            <ArrowRightIcon className="size-4" />
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
