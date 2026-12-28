import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { LearningPath } from '@/components/home/LearningPath';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { AlertIcon, ArrowLeftIcon, RefreshIcon } from '@/components/ui/icons';
import { getErrorMessage, type CaseProgressSummary, type StudentSession } from '@/data/repository';
import { useRepository } from '@/state/repositoryContext';
import type { Case } from '@/types/models';

type ClassState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; session: StudentSession; cases: Case[]; progress: CaseProgressSummary[] };

export function StudentClassPage() {
  const repository = useRepository();
  const navigate = useNavigate();
  const [state, setState] = useState<ClassState>({ status: 'loading' });
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const session = await repository.getStudentSession();
        if (!active) return;
        if (!session) {
          navigate('/gabung', { replace: true });
          return;
        }

        const assigned = await repository.listClassCases(session.classId);
        const cases = assigned.map((item) => item.storyCase);
        const progress = await repository.listCaseProgress(cases.map((c) => c.id));
        if (!active) return;

        setState({ status: 'ready', session, cases, progress });
      } catch (err) {
        if (active) setState({ status: 'error', message: getErrorMessage(err) });
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [repository, navigate, reloadToken]);

  const handleLeave = async () => {
    await repository.leaveClassSession();
    navigate('/gabung');
  };

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <ButtonLink to="/" variant="secondary" size="sm">
            <ArrowLeftIcon className="size-4" />
            Beranda
          </ButtonLink>
          {state.status === 'ready' ? (
            <Button variant="secondary" size="sm" onClick={handleLeave}>
              Keluar dari kelas
            </Button>
          ) : null}
        </div>

        {state.status === 'loading' ? (
          <div className="rounded-panel border-2 border-ink bg-surface px-6 py-12 text-center shadow-card">
            <span
              aria-hidden="true"
              className="mx-auto block size-9 animate-spin rounded-full border-4 border-primary-soft border-t-primary"
            />
            <p className="mt-4 text-sm font-semibold text-ink-soft">Memuat materi kelas…</p>
          </div>
        ) : null}

        {state.status === 'error' ? (
          <div className="rounded-panel border-2 border-danger bg-danger-soft px-6 py-10 text-center">
            <AlertIcon className="mx-auto size-8 text-danger" />
            <p role="alert" className="mt-3 font-bold text-danger">
              {state.message}
            </p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => setReloadToken((t) => t + 1)}
            >
              <RefreshIcon className="size-4" />
              Coba lagi
            </Button>
          </div>
        ) : null}

        {state.status === 'ready' ? (
          <div className="space-y-6">
            <section className="rounded-panel border-2 border-ink bg-surface p-5 shadow-card sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                    Kelas Aktif · Kode {state.session.joinCode}
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {state.session.className}
                  </h1>
                  <p className="mt-1 text-sm text-ink-soft">
                    Halo <strong className="text-ink">{state.session.displayName}</strong>! Pilih
                    unit cerita yang ditugaskan gurumu di bawah ini, lalu isi refleksi di akhir
                    cerita.
                  </p>
                </div>
              </div>
            </section>

            {state.cases.length === 0 ? (
              <div className="rounded-card border-2 border-ink bg-surface p-8 text-center shadow-soft">
                <p className="text-sm font-semibold text-ink-soft">
                  Guru belum menugaskan cerita di kelas ini.
                </p>
              </div>
            ) : (
              <LearningPath cases={state.cases} progressList={state.progress} />
            )}
          </div>
        ) : null}
      </div>
    </SiteLayout>
  );
}
