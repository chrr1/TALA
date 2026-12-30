import { EndingMapStrip } from '@/components/story/EndingMap';
import { ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { ArrowRightIcon, CheckIcon, FlagIcon } from '@/components/ui/icons';
import type { CaseProgressSummary } from '@/data/repository';
import { cn } from '@/lib/cn';
import type { Case } from '@/types/models';

interface LearningPathProps {
  cases: Case[];
  progressList: CaseProgressSummary[];
}

const UNIT_BADGES = ['bg-peach', 'bg-lavender', 'bg-sky'];

const STATUS_META: Record<
  CaseProgressSummary['status'],
  { label: string; cta: string; badgeClass: string }
> = {
  not_started: {
    label: 'Belum dimulai',
    cta: 'Mulai unit',
    badgeClass: 'bg-surface text-ink',
  },
  in_progress: {
    label: 'Sedang berjalan',
    cta: 'Lanjutkan',
    badgeClass: 'bg-peach text-ink',
  },
  completed: {
    label: 'Unit tuntas',
    cta: 'Mainkan lagi',
    badgeClass: 'bg-primary text-white',
  },
};

export function LearningPath({ cases, progressList }: LearningPathProps) {
  const progressByCase = new Map(progressList.map((item) => [item.caseId, item]));
  const completedUnits = cases.filter(
    (item) => progressByCase.get(item.id)?.status === 'completed',
  ).length;
  const totalPercent = cases.length > 0 ? Math.round((completedUnits / cases.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Bilah progres belajar ala Duolingo */}
      <div className="animate-rise flex flex-col gap-4 rounded-card border-2 border-ink bg-surface p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3.5">
          <div className="grid size-14 shrink-0 place-items-center rounded-xl border-2 border-ink bg-peach/60 shadow-soft">
            <Mascot
              mood={completedUnits > 0 ? 'encouraging' : 'idle'}
              size="sm"
              className="animate-float size-11"
            />
          </div>
          <div>
            <p className="text-xs font-extrabold tracking-[0.14em] text-primary uppercase">
              Jalur Penjelajah TALA
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-ink sm:text-base">
              {completedUnits} dari {cases.length} unit selesai ({totalPercent}%)
            </p>
          </div>
        </div>

        <div className="w-full sm:w-56">
          <div
            aria-label={`Progres ${completedUnits} dari ${cases.length} unit selesai`}
            className="h-4 w-full overflow-hidden rounded-full border-2 border-ink bg-canvas"
          >
            <div
              className="h-full bg-peach transition-all duration-300"
              style={{ width: `${totalPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daftar unit bertingkat */}
      <ol className="relative space-y-5">
        {cases.map((storyCase, index) => {
          const progress = progressByCase.get(storyCase.id) ?? {
            caseId: storyCase.id,
            status: 'not_started' as const,
            discoveredEndings: 0,
            totalEndings: storyCase.endings.length,
            discoveredEndingIds: [],
          };
          const meta = STATUS_META[progress.status];
          const unitTone = UNIT_BADGES[index % UNIT_BADGES.length];
          const isLast = index === cases.length - 1;

          return (
            <li
              key={storyCase.id}
              style={{ animationDelay: `${index * 70}ms` }}
              className="animate-rise relative flex gap-4 sm:gap-5"
            >
              {/* Garis & node nomor unit */}
              <div className="flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-xl border-2 border-ink text-base font-extrabold shadow-soft sm:size-12',
                    progress.status === 'completed' ? 'bg-primary text-white' : unitTone,
                  )}
                >
                  {progress.status === 'completed' ? (
                    <CheckIcon className="size-5" />
                  ) : (
                    index + 1
                  )}
                </span>
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className="mt-2 w-0.5 flex-1 border-l-2 border-dashed border-ink/35"
                  />
                ) : null}
              </div>

              {/* Kartu unit kasus */}
              <article className="flex-1 rounded-card border-2 border-ink bg-surface p-4 shadow-card sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex rounded-lg border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold',
                        unitTone,
                      )}
                    >
                      Unit {index + 1} · {storyCase.category}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 rounded-lg border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold',
                        meta.badgeClass,
                      )}
                    >
                      <FlagIcon className="size-3" />
                      {meta.label}
                    </span>
                  </div>

                  <EndingMapStrip
                    endings={storyCase.endings}
                    discoveredEndingIds={progress.discoveredEndingIds}
                  />
                </div>

                <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                      {storyCase.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                      {storyCase.description}
                    </p>
                  </div>

                  <ButtonLink
                    to={`/main/${storyCase.id}`}
                    size="sm"
                    className="w-full shrink-0 sm:w-auto"
                  >
                    {meta.cta}
                    <ArrowRightIcon className="size-4" />
                  </ButtonLink>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
