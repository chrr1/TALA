import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { HeroPreview } from '@/components/home/HeroPreview';
import { LearningPath } from '@/components/home/LearningPath';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowRightIcon, CheckIcon, RefreshIcon } from '@/components/ui/icons';
import { InteractiveMascot } from '@/components/ui/Mascot';
import { CASES } from '@/content/cases';
import { getErrorMessage, type CaseProgressSummary } from '@/data/repository';
import { useRepository } from '@/state/repositoryContext';
import type { Case } from '@/types/models';

type CasesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; cases: Case[]; progress: CaseProgressSummary[] };

const HERO_HIGHLIGHTS = [
  `${CASES.length} kasus cerita`,
  'Tanpa jawaban benar-salah',
  'Progres tersimpan otomatis',
];

const STEPS = [
  {
    title: 'Masuk ke dalam cerita',
    body: 'Setiap kasus berangkat dari situasi yang dekat dengan sekolah dan rumah. Baca narasinya, kenali tokohnya, lalu bayangkan kamu ada di posisi itu.',
  },
  {
    title: 'Pilih satu balasan',
    body: 'Di setiap giliran, Tala dan tokoh cerita mengajakmu ngobrol. Cukup ketuk satu balasan untuk melanjutkan—pilihannya berganti di adegan berikutnya dan tidak bisa diubah setelah dikirim.',
  },
  {
    title: 'Lihat ke mana keputusanmu membawa',
    body: 'Pilihanmu mengantar ke adegan berikutnya sampai cerita berakhir. Di akhir cerita, tuliskan satu paragraf refleksi tentang apa yang kamu pelajari.',
  },
];

export function HomePage() {
  const repository = useRepository();
  const location = useLocation();
  const [casesState, setCasesState] = useState<CasesState>({ status: 'loading' });
  const [reloadToken, setReloadToken] = useState(0);

  // Gulir ke bagian tertentu saat tautan beranda memakai hash (mis. /#kasus).
  useEffect(() => {
    if (!location.hash) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [location.hash, location.key]);

  useEffect(() => {
    let active = true;
    Promise.all([repository.listCases(), repository.listCaseProgress()])
      .then(([cases, progress]) => {
        if (active) setCasesState({ status: 'ready', cases, progress });
      })
      .catch((error: unknown) => {
        if (active) setCasesState({ status: 'error', message: getErrorMessage(error) });
      });
    return () => {
      active = false;
    };
  }, [repository, reloadToken]);

  const handleRetry = () => {
    setCasesState({ status: 'loading' });
    setReloadToken((token) => token + 1);
  };

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="relative">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 pt-10 pb-8 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-center lg:gap-12 lg:pt-16 lg:pb-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-lg border-2 border-ink bg-peach px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-soft sm:text-sm">
              <span className="size-2 rounded-xs bg-primary" aria-hidden="true" />
              Latihan berpikir kritis untuk SD &amp; SMP
            </p>
            <h1 className="mt-5 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl lg:text-5xl">
              Setiap pilihan punya alasan.{' '}
              <span className="inline-block rounded-xl border-2 border-ink bg-peach px-3 py-0.5 text-ink shadow-soft">
                Latih caramu berpikir.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
              ThinkTrail mengajakmu masuk ke cerita bercabang yang dekat dengan kehidupan
              sehari-hari. Di setiap persimpangan, pilih satu balasan, lihat akibatnya, lalu
              tuliskan refleksimu di akhir cerita.
            </p>
            <div className="mt-6">
              <InteractiveMascot />
            </div>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <ButtonLink
                to="/main/sungai-hitam-di-desa-kami"
                size="lg"
                className="w-full sm:w-auto"
              >
                Mulai cerita utama
                <ArrowRightIcon className="size-5" />
              </ButtonLink>
              <ButtonLink
                to="/#cara-kerja"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Kenali cara kerjanya
              </ButtonLink>
            </div>
            <ul className="mt-7 flex flex-col gap-2 text-sm font-semibold text-ink-soft sm:flex-row sm:flex-wrap sm:gap-x-5">
              {HERO_HIGHLIGHTS.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                    <CheckIcon className="size-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <HeroPreview />
        </div>
      </section>

      {/* Cara kerja */}
      <section
        id="cara-kerja"
        aria-labelledby="cara-kerja-heading"
        className="scroll-mt-24 py-12 sm:py-16"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.18em] text-primary uppercase">
              Cara kerja
            </p>
            <h2
              id="cara-kerja-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            >
              Tiga langkah, satu kebiasaan berpikir
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-base">
              ThinkTrail tidak mencari jawaban yang paling benar. Yang dilatih adalah kebiasaan
              mempertimbangkan bukti, pilihan lain, dan akibat sebelum memutuskan.
            </p>
          </div>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col rounded-card border-2 border-ink bg-surface p-6 shadow-soft"
              >
                <span className="bg-action inline-grid size-10 shrink-0 place-items-center rounded-xl border-2 border-ink text-base font-extrabold text-ink shadow-soft">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-lg font-extrabold tracking-tight text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Daftar kasus / Learning Path */}
      <section
        id="kasus"
        aria-labelledby="kasus-heading"
        className="scroll-mt-24 py-12 sm:py-16"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold tracking-[0.18em] text-primary uppercase">
                Jalur Belajar
              </p>
              <h2
                id="kasus-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
              >
                Pilih unit kasus yang ingin kamu jelajahi
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                Setiap unit melatih aspek berpikir kritis yang berbeda. Selesaikan satu cerita, lalu
                coba jalur lain untuk membuka semua kemungkinan ending.
              </p>
            </div>
            <ButtonLink to="/buat-kasus" variant="secondary" size="sm" className="shrink-0">
              + Buat / Upload Materi
            </ButtonLink>
          </div>

          <div className="mt-8" aria-busy={casesState.status === 'loading'}>
            {casesState.status === 'loading' ? (
              <div
                role="status"
                className="rounded-card border border-white/70 bg-surface/85 px-6 py-12 text-center shadow-soft"
              >
                <span
                  aria-hidden="true"
                  className="mx-auto block size-9 animate-spin rounded-full border-4 border-primary-soft border-t-primary"
                />
                <p className="mt-4 text-sm font-semibold text-ink-soft">
                  Memuat daftar kasus…
                </p>
              </div>
            ) : null}

            {casesState.status === 'error' ? (
              <div className="rounded-card border border-danger/20 bg-danger-soft px-6 py-10 text-center shadow-soft">
                <AlertIcon className="mx-auto size-8 text-danger" />
                <p role="alert" className="mx-auto mt-3 max-w-md font-bold text-danger">
                  {casesState.message}
                </p>
                <Button variant="secondary" className="mt-5" onClick={handleRetry}>
                  <RefreshIcon className="size-4" />
                  Coba lagi
                </Button>
              </div>
            ) : null}

            {casesState.status === 'ready' && casesState.cases.length === 0 ? (
              <div className="rounded-card border border-white/70 bg-surface/85 px-6 py-12 text-center shadow-soft">
                <p className="font-semibold text-ink-soft">
                  Belum ada kasus yang bisa dimainkan saat ini. Silakan kembali lagi nanti.
                </p>
              </div>
            ) : null}

            {casesState.status === 'ready' && casesState.cases.length > 0 ? (
              <LearningPath cases={casesState.cases} progressList={casesState.progress} />
            ) : null}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
