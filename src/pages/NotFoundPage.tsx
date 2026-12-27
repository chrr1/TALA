import { SiteLayout } from '@/components/layout/SiteLayout';
import { ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { ArrowRightIcon } from '@/components/ui/icons';

export function NotFoundPage() {
  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="rounded-panel border-2 border-ink bg-surface p-8 text-center shadow-card sm:p-12">
          <div className="mx-auto mb-4 grid size-24 place-items-center rounded-card border-2 border-ink bg-blush shadow-soft">
            <Mascot mood="lost" size="md" className="animate-float" />
          </div>
          <span className="inline-flex items-center rounded-lg border-2 border-ink bg-peach px-3.5 py-1 text-sm font-extrabold tracking-wide text-ink">
            404
          </span>
          <h1 className="text-title mt-5 font-extrabold text-ink sm:text-4xl">
            Halaman tidak ditemukan
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-soft">
            Alamat yang kamu buka tidak tersedia. Kembali ke beranda untuk memilih cerita dan
            melanjutkan latihanmu.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink to="/" size="lg">
              Kembali ke beranda
              <ArrowRightIcon className="size-5" />
            </ButtonLink>
            <ButtonLink to="/#kasus" variant="secondary" size="lg">
              Lihat daftar kasus
            </ButtonLink>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
