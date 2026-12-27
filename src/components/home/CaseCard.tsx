import { ButtonLink } from '@/components/ui/Button';
import { ArrowRightIcon } from '@/components/ui/icons';
import type { Case } from '@/types/models';

const COVER_TONES = [
  'bg-[linear-gradient(135deg,#c6d9f6_0%,#d9d2f7_52%,#f9d5e2_100%)]',
  'bg-[linear-gradient(135deg,#f9d5e2_0%,#f9c39a_100%)]',
  'bg-[linear-gradient(135deg,#d9d2f7_0%,#c6d9f6_48%,#f9c39a_100%)]',
];

interface CaseCardProps {
  storyCase: Case;
  index: number;
}

export function CaseCard({ storyCase, index }: CaseCardProps) {
  const tone = COVER_TONES[index % COVER_TONES.length];
  const caseNumber = String(index + 1).padStart(2, '0');

  return (
    <article className="flex h-full flex-col rounded-card border border-white/80 bg-surface/90 p-2 shadow-card backdrop-blur">
      <div className={`relative overflow-hidden rounded-[1.15rem] p-5 ${tone}`}>
        <div
          aria-hidden="true"
          className="absolute -top-10 -right-8 size-28 rounded-full border-[14px] border-white/30"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-12 -left-6 size-24 rounded-full bg-white/20"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border border-white/70 bg-white/70 px-3 py-1 text-xs font-extrabold text-ink">
              {storyCase.category}
            </span>
            <span className="text-xs font-extrabold tracking-[0.16em] text-ink/60">
              KASUS {caseNumber}
            </span>
          </div>
          <h3 className="mt-6 text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
            {storyCase.title}
          </h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3 pt-5 pb-3">
        <p className="text-sm leading-relaxed text-ink-soft">{storyCase.description}</p>

        <dl className="mt-5 flex flex-wrap gap-2 text-xs font-bold text-ink-soft">
          <div className="rounded-full border border-line bg-canvas px-3 py-1.5">
            <dt className="inline">Adegan: </dt>
            <dd className="inline">{storyCase.scenes.length}</dd>
          </div>
          <div className="rounded-full border border-line bg-canvas px-3 py-1.5">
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
