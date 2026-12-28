import { Mascot, type MascotMood } from '@/components/ui/Mascot';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { cn } from '@/lib/cn';

interface ActorPanelProps {
  talaMood?: MascotMood;
  talaStatus: string;
  userStatus: string;
  activeActor: 'tala' | 'user';
  className?: string;
}

/**
 * Dua aktor yang menemani obrolan: Tala di sisi cerita dan siswa sebagai
 * pengambil keputusan. Di desktop tampil menempel di kolom kiri; di ponsel
 * menjadi strip ringkas dua kolom di atas percakapan.
 */
export function ActorPanel({
  talaMood = 'idle',
  talaStatus,
  userStatus,
  activeActor,
  className,
}: ActorPanelProps) {
  const talaActive = activeActor === 'tala';
  const userActive = activeActor === 'user';

  return (
    <aside
      aria-label="Dua aktor cerita"
      className={cn(
        'rounded-panel border-2 border-ink bg-surface p-3 shadow-card sm:p-4 lg:p-5',
        className,
      )}
    >
      <p className="px-1 text-[11px] font-extrabold tracking-[0.16em] text-primary uppercase lg:text-xs">
        Dua aktor
      </p>

      <ul className="mt-2.5 grid grid-cols-2 gap-2.5 lg:mt-4 lg:grid-cols-1 lg:gap-4">
        <li
          className={cn(
            'flex items-center gap-2.5 rounded-card border-2 border-ink p-2.5 shadow-soft transition-colors duration-200 lg:flex-col lg:gap-3.5 lg:p-5 lg:text-center',
            talaActive ? 'bg-peach/35' : 'bg-canvas',
          )}
        >
          <div
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-surface shadow-soft lg:size-28 lg:rounded-card lg:p-2.5"
          >
            <Mascot
              mood={talaMood}
              size="xs"
              className="animate-float lg:hidden"
            />
            <Mascot
              mood={talaMood}
              size="md"
              className="hidden animate-float lg:block"
            />
          </div>
          <div className="min-w-0 lg:w-full">
            <p className="hidden text-[10px] font-extrabold tracking-[0.14em] text-primary uppercase lg:block">
              Aktor 1
            </p>
            <p className="text-sm font-extrabold text-ink lg:mt-1 lg:text-lg">Tala</p>
            <p className="hidden text-xs font-semibold text-ink-soft sm:block lg:mt-0.5">
              Pemandu cerita
            </p>
            <p
              className={cn(
                'mt-2.5 hidden rounded-lg border-2 border-ink/15 bg-surface/80 px-3 py-2 text-xs leading-snug font-bold lg:block',
                talaActive ? 'text-primary' : 'text-ink-soft',
              )}
            >
              {talaStatus}
            </p>
          </div>
        </li>

        <li
          className={cn(
            'flex items-center gap-2.5 rounded-card border-2 border-ink p-2.5 shadow-soft transition-colors duration-200 lg:flex-col lg:gap-3.5 lg:p-5 lg:text-center',
            userActive ? 'bg-sky/55' : 'bg-canvas',
          )}
        >
          <div
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-ink bg-blush/35 p-1.5 shadow-soft lg:size-28 lg:rounded-card lg:p-4"
          >
            <UserAvatar />
          </div>
          <div className="min-w-0 lg:w-full">
            <p className="hidden text-[10px] font-extrabold tracking-[0.14em] text-primary uppercase lg:block">
              Aktor 2
            </p>
            <p className="text-sm font-extrabold text-ink lg:mt-1 lg:text-lg">Kamu</p>
            <p className="hidden text-xs font-semibold text-ink-soft sm:block lg:mt-0.5">
              Pengambil keputusan
            </p>
            <p
              className={cn(
                'mt-2.5 hidden rounded-lg border-2 border-ink/15 bg-surface/80 px-3 py-2 text-xs leading-snug font-bold lg:block',
                userActive ? 'text-primary' : 'text-ink-soft',
              )}
            >
              {userStatus}
            </p>
          </div>
        </li>
      </ul>
    </aside>
  );
}
