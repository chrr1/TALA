import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { HomePixelBackdrop } from '@/components/home/HomePixelBackdrop';
import { LearningPath } from '@/components/home/LearningPath';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import {
  AlertIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  MapIcon,
  MessageSquareIcon,
  RefreshIcon,
} from '@/components/ui/icons';
import { HeroMascot } from '@/components/ui/Mascot';
import { CASES } from '@/content/cases';
import { getErrorMessage, type CaseProgressSummary } from '@/data/repository';
import { useRepository } from '@/state/repositoryContext';
import type { Case } from '@/types/models';

type CasesState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; cases: Case[]; progress: CaseProgressSummary[] };

const HERO_HIGHLIGHTS = [`${CASES.length} cerita interaktif`, 'Banyak ending', 'Tanpa akun siswa'];

const STEPS = [
  {
    Icon: BookOpenIcon,
    bgClass: 'bg-sky/70',
    title: 'Masuk ke cerita',
    body: 'Pahami masalah awal di dunia pixel yang hidup.',
  },
  {
    Icon: MessageSquareIcon,
    bgClass: 'bg-peach',
    title: 'Pilih keputusanmu',
    body: 'Ketuk satu respons dan lihat akibatnya langsung.',
  },
  {
    Icon: MapIcon,
    bgClass: 'bg-lavender',
    title: 'Buka semua ending',
    body: 'Ulangi dengan pilihan berbeda dan tulis refleksi singkat.',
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
      {/* Hero lapang dengan Tala besar interaktif & latar pixel-art */}
      <section className="relative overflow-hidden">
        <HomePixelBackdrop />
        <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-14 lg:pt-20 lg:pb-24">
          <div className="min-w-0 text-center lg:text-left">
            <p className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-peach px-4 py-1.5 text-xs font-extrabold text-ink shadow-soft sm:text-sm">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              Game berpikir kritis · SD &amp; SMP
            </p>

            <h1 className="mt-6 text-4xl font-extrabold tracking-[-0.035em] text-ink sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
              Setiap pilihan{' '}
              <span className="inline-block rounded-2xl border-2 border-ink bg-peach px-3.5 py-0.5 text-ink shadow-soft">
                punya akibat.
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-md text-base leading-relaxed font-semibold text-ink-soft lg:mx-0 lg:text-lg">
              Mainkan cerita bercabang, hadapi dilema seru, dan temukan semua endingnya!
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <ButtonLink
                to="/main/sungai-hitam-di-desa-kami"
                size="lg"
                className="w-full sm:w-auto"
              >
                Mulai bermain
                <ArrowRightIcon className="size-5" />
              </ButtonLink>
              <ButtonLink
                to="/gabung"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                Gabung kelas
              </ButtonLink>
            </div>

            <ul className="mt-8 flex flex-wrap justify-center gap-2.5 lg:justify-start">
              {HERO_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface/95 px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-[2px_2px_0_#18181B]"
                >
                  <CheckIcon className="size-3.5 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-center lg:justify-end">
            <HeroMascot />
          </div>
        </div>
      </section>

      {/* Cara main (3 kartu ringkas & longgar) */}
      <section
        id="cara-kerja"
        aria-labelledby="cara-kerja-heading"
        className="scroll-mt-24 border-b-2 border-ink bg-peach/15 py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="text-center">
            <p className="text-xs font-extrabold tracking-[0.18em] text-primary uppercase">
              Cara Main
            </p>
            <h2
              id="cara-kerja-heading"
              className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
            >
              Gampang, cukup 3 langkah
            </h2>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, index) => {
              const Icon = step.Icon;
              return (
                <li
                  key={step.title}
                  className="group flex flex-col items-center rounded-panel border-2 border-ink bg-surface p-7 text-center shadow-card transition duration-150 hover:-translate-y-1 sm:p-8"
                >
                  <span className="inline-flex items-center rounded-lg border-2 border-ink bg-canvas px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                    Langkah {index + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-5 grid size-14 place-items-center rounded-2xl border-2 border-ink text-ink shadow-soft transition-transform group-hover:scale-105 ${step.bgClass}`}
                  >
                    <Icon className="size-7" />
                  </span>
                  <h3 className="mt-5 text-lg font-extrabold tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Jalur Belajar / Daftar kasus */}
      <section
        id="kasus"
        aria-labelledby="kasus-heading"
        className="bg-chat-dots scroll-mt-24 py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-extrabold tracking-[0.18em] text-primary uppercase">
                Jalur Belajar
              </p>
              <h2
                id="kasus-heading"
                className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl"
              >
                Pilih cerita untuk dimainkan
              </h2>
            </div>
          </div>

          <div className="mt-10" aria-busy={casesState.status === 'loading'}>
            {casesState.status === 'loading' ? (
              <div
                role="status"
                className="rounded-panel border-2 border-ink bg-surface px-6 py-14 text-center shadow-soft"
              >
                <span
                  aria-hidden="true"
                  className="mx-auto block size-9 animate-spin rounded-full border-4 border-primary-soft border-t-primary"
                />
                <p className="mt-4 text-sm font-semibold text-ink-soft">
                  Memuat daftar cerita…
                </p>
              </div>
            ) : null}

            {casesState.status === 'error' ? (
              <div className="rounded-panel border-2 border-danger bg-danger-soft px-6 py-10 text-center shadow-soft">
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
              <div className="rounded-panel border-2 border-ink bg-surface px-6 py-12 text-center shadow-soft">
                <p className="font-semibold text-ink-soft">
                  Belum ada cerita yang tersedia saat ini.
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
