import { FlagIcon } from '@/components/ui/icons';

interface ConsequenceBannerProps {
  choiceText: string;
  consequence?: string;
}

/** Menampilkan akibat dari pilihan yang baru saja dikirim siswa. */
export function ConsequenceBanner({ choiceText, consequence }: ConsequenceBannerProps) {
  return (
    <div className="mt-5 flex items-start gap-3 rounded-xl border-2 border-ink bg-lavender px-4 py-4 shadow-soft sm:px-5">
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border-2 border-ink bg-surface text-primary"
      >
        <FlagIcon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-primary text-[0.7rem] font-extrabold tracking-[0.16em] uppercase">
          Akibat pilihanmu sebelumnya
        </p>
        <p className="mt-1 text-sm font-bold text-ink">“{choiceText}”</p>
        {consequence ? (
          <p className="text-ink-soft mt-1 text-sm leading-relaxed">{consequence}</p>
        ) : null}
      </div>
    </div>
  );
}
