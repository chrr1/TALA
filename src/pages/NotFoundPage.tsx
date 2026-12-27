import { SiteLayout } from '@/components/layout/SiteLayout';
import { ButtonLink } from '@/components/ui/Button';
import { ArrowRightIcon } from '@/components/ui/icons';

export function NotFoundPage() {
  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="rounded-panel border border-white/70 bg-surface/90 p-8 text-center shadow-card backdrop-blur sm:p-12">
          <span className="bg-panel-soft inline-flex items-center rounded-full border border-white/60 px-4 py-1.5 text-sm font-extrabold tracking-wide text-ink">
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
