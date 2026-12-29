import { CheckIcon, LockIcon, MapIcon, RefreshIcon, StarIcon } from '@/components/ui/icons';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import type { Ending } from '@/types/models';

interface EndingMapProps {
  endings: Ending[];
  discoveredEndingIds: string[];
  currentEndingId?: string | null;
  newlyUnlockedId?: string | null;
  className?: string;
}

/**
 * Strip node ending ringkas bergaya Duolingo untuk kartu jalur belajar & layar akhir.
 * Node yang sudah ditemukan menyala emas/biru dengan judul di tooltip; yang belum tetap terkunci.
 */
export function EndingMapStrip({
  endings,
  discoveredEndingIds,
  currentEndingId = null,
  newlyUnlockedId = null,
  className,
}: EndingMapProps) {
  const discoveredSet = new Set(discoveredEndingIds);
  if (currentEndingId) discoveredSet.add(currentEndingId);
  const unlockedCount = endings.filter((e) => discoveredSet.has(e.id)).length;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <div className="flex items-center" role="list" aria-label={`Peta ending: ${unlockedCount} dari ${endings.length} ditemukan`}>
        {endings.map((ending, idx) => {
          const isUnlocked = discoveredSet.has(ending.id);
          const isCurrent = currentEndingId === ending.id;
          const isNew = newlyUnlockedId === ending.id;
          const isLast = idx === endings.length - 1;

          return (
            <div key={ending.id} role="listitem" className="flex items-center">
              <span
                title={isUnlocked ? `${ending.id}: ${ending.title}` : `${ending.id}: Belum ditemukan`}
                aria-label={isUnlocked ? `Ending ${idx + 1} terbuka: ${ending.title}` : `Ending ${idx + 1} masih terkunci`}
                className={cn(
                  'relative grid size-7 shrink-0 place-items-center rounded-full border-2 text-[10px] font-extrabold transition-transform',
                  isCurrent
                    ? 'scale-110 border-ink bg-peach text-ink shadow-soft'
                    : isUnlocked
                      ? 'border-ink bg-primary text-white shadow-[1px_1px_0_#18181B]'
                      : 'border-dashed border-ink/35 bg-canvas text-ink-muted',
                )}
              >
                {isCurrent ? (
                  <StarIcon className="size-3.5 fill-current" />
                ) : isUnlocked ? (
                  <CheckIcon className="size-3.5" />
                ) : (
                  <LockIcon className="size-3" />
                )}
                {isNew ? (
                  <span
                    aria-hidden="true"
                    className="animate-status-pulse absolute -top-1 -right-1 size-2.5 rounded-full border border-ink bg-rose"
                  />
                ) : null}
              </span>

              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-0.5 w-2.5 sm:w-3.5',
                    isUnlocked && discoveredSet.has(endings[idx + 1].id)
                      ? 'bg-primary'
                      : 'border-t-2 border-dashed border-ink/25',
                  )}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <span className="text-[11px] font-extrabold text-ink-soft tabular-nums">
        {unlockedCount}/{endings.length} ending
      </span>
    </div>
  );
}

const ZIGZAG_OFFSETS = ['sm:ml-0', 'sm:ml-10', 'sm:ml-20', 'sm:ml-10'];

/**
 * Peta ending berkelok ala Duolingo yang memperlihatkan ending mana yang
 * sudah terbuka (dengan judul) dan mana yang masih misteri (terkunci).
 */
export function EndingMapPath({
  endings,
  discoveredEndingIds,
  currentEndingId = null,
  newlyUnlockedId = null,
  className,
}: EndingMapProps) {
  const discoveredSet = new Set(discoveredEndingIds);
  if (currentEndingId) discoveredSet.add(currentEndingId);
  const unlockedCount = endings.filter((e) => discoveredSet.has(e.id)).length;
  const percent = endings.length > 0 ? Math.round((unlockedCount / endings.length) * 100) : 0;
  const allUnlocked = endings.length > 0 && unlockedCount === endings.length;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Ringkasan progres */}
      <div className="rounded-card border-2 border-ink bg-peach/25 p-3.5 shadow-soft sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapIcon className="size-4 text-primary" />
            <p className="text-xs font-extrabold tracking-[0.12em] text-primary uppercase">
              Koleksi Ending
            </p>
          </div>
          <span className="rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 text-xs font-extrabold text-ink tabular-nums">
            {unlockedCount}/{endings.length} terbuka ({percent}%)
          </span>
        </div>

        <div
          aria-label={`${unlockedCount} dari ${endings.length} ending sudah ditemukan`}
          className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full border-2 border-ink bg-surface"
        >
          <div
            className={cn(
              'h-full transition-all duration-500',
              allUnlocked ? 'bg-emerald-400' : 'bg-peach',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>

        <p className="mt-2 text-xs font-semibold text-ink-soft">
          {allUnlocked
            ? 'Hebat! Semua ending di cerita ini sudah berhasil kamu temukan.'
            : 'Coba ambil keputusan berbeda saat bermain lagi untuk membuka ending yang masih terkunci.'}
        </p>
      </div>

      {/* Jalur node berkelok ala Duolingo */}
      <ol className="space-y-2.5">
        {endings.map((ending, idx) => {
          const isUnlocked = discoveredSet.has(ending.id);
          const isCurrent = currentEndingId === ending.id;
          const isNew = newlyUnlockedId === ending.id;
          const isLast = idx === endings.length - 1;
          const offsetClass = ZIGZAG_OFFSETS[idx % ZIGZAG_OFFSETS.length];

          return (
            <li key={ending.id} className={cn('relative flex items-center gap-3', offsetClass)}>
              {/* Node lingkaran & konektor */}
              <div className="relative flex flex-col items-center">
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-12 shrink-0 place-items-center rounded-2xl border-2 text-sm font-extrabold transition-transform',
                    isCurrent
                      ? 'scale-105 border-ink bg-peach text-ink shadow-card'
                      : isUnlocked
                        ? 'border-ink bg-primary text-white shadow-soft'
                        : 'border-dashed border-ink/40 bg-canvas text-ink-muted',
                  )}
                >
                  {isCurrent ? (
                    <StarIcon className="size-5 fill-current" />
                  ) : isUnlocked ? (
                    <CheckIcon className="size-5" />
                  ) : (
                    <LockIcon className="size-4" />
                  )}
                </span>
                {!isLast ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -bottom-3 h-3 w-0.5 border-l-2 border-dashed',
                      isUnlocked ? 'border-primary' : 'border-ink/25',
                    )}
                  />
                ) : null}
              </div>

              {/* Kartu info ending */}
              <div
                className={cn(
                  'min-w-0 flex-1 rounded-card border-2 px-3.5 py-2.5 transition-colors',
                  isCurrent
                    ? 'border-ink bg-peach/40 shadow-soft'
                    : isUnlocked
                      ? 'border-ink bg-surface shadow-soft'
                      : 'border-dashed border-ink/30 bg-canvas/80',
                )}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-extrabold tracking-[0.12em] text-ink-muted uppercase">
                    Ending {idx + 1} · {ending.id}
                  </span>
                  {isNew ? (
                    <span className="animate-reaction-pop rounded-full border border-ink bg-rose px-2 py-0.5 text-[9px] font-extrabold text-white uppercase">
                      Baru!
                    </span>
                  ) : isCurrent ? (
                    <span className="rounded-full border border-ink bg-peach px-2 py-0.5 text-[9px] font-extrabold text-ink uppercase">
                      Jalur ini
                    </span>
                  ) : null}
                </div>
                <p
                  className={cn(
                    'mt-0.5 truncate text-sm font-extrabold',
                    isUnlocked ? 'text-ink' : 'text-ink-muted',
                  )}
                >
                  {isUnlocked ? ending.title : 'Ending masih terkunci (???)'}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface EndingMapDrawerProps {
  caseTitle: string;
  endings: Ending[];
  discoveredEndingIds: string[];
  currentEndingId?: string | null;
  newlyUnlockedId?: string | null;
  isOpen: boolean;
  onClose: () => void;
  onReplay?: () => void;
}

/**
 * Laci/panel samping Peta Ending yang bisa dibuka dari header saat bermain atau di layar ending.
 */
export function EndingMapDrawer({
  caseTitle,
  endings,
  discoveredEndingIds,
  currentEndingId = null,
  newlyUnlockedId = null,
  isOpen,
  onClose,
  onReplay,
}: EndingMapDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Peta ending cerita"
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="animate-chat-right flex h-full w-full max-w-md flex-col border-l-2 border-ink bg-surface shadow-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-2 border-ink bg-peach/35 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-primary uppercase">
              Peta Ending
            </p>
            <h2 className="truncate text-base font-extrabold text-ink">{caseTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-lg border-2 border-ink bg-surface px-3 py-1.5 text-xs font-extrabold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-peach active:translate-y-0"
          >
            Tutup ✕
          </button>
        </div>

        <div className="bg-chat-dots min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
          <EndingMapPath
            endings={endings}
            discoveredEndingIds={discoveredEndingIds}
            currentEndingId={currentEndingId}
            newlyUnlockedId={newlyUnlockedId}
          />
        </div>

        {onReplay ? (
          <div className="shrink-0 border-t-2 border-ink bg-surface px-4 py-3 sm:px-5">
            <Button
              type="button"
              size="sm"
              className="w-full"
              onClick={() => {
                onClose();
                onReplay();
              }}
            >
              <RefreshIcon className="size-4" />
              Main lagi untuk buka ending lain
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
