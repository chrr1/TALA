import { BrandMark } from '@/components/ui/Brand';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/70 bg-white/50">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <BrandMark />
          <div>
            <p className="font-extrabold text-ink">ThinkTrail</p>
            <p>Latihan berpikir kritis lewat cerita bercabang.</p>
          </div>
        </div>
        <p className="max-w-sm text-xs leading-relaxed sm:text-right">
          Semua tokoh, tempat, dan peristiwa dalam cerita bersifat fiktif. Dibuat untuk siswa SMP
          dan SMA.
        </p>
      </div>
    </footer>
  );
}
