import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { DEMO_CLASS_CODE } from '@/data/dummy/seed';
import { getErrorMessage } from '@/data/repository';
import { isSupabaseConfigured } from '@/lib/supabaseClient';
import { useRepository } from '@/state/repositoryContext';

export function JoinClassPage() {
  const repository = useRepository();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [joinCode, setJoinCode] = useState(() => (searchParams.get('kode') ?? '').toUpperCase());
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    repository.getStudentSession().then((session) => {
      if (session) navigate('/kelas', { replace: true });
    });
  }, [repository, navigate]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);

    try {
      await repository.joinClassByCode(joinCode, displayName);
      navigate('/kelas');
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  return (
    <SiteLayout>
      <div className="mx-auto w-full max-w-lg px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        <div className="mb-4">
          <ButtonLink to="/" variant="secondary" size="sm">
            <ArrowLeftIcon className="size-4" />
            Beranda
          </ButtonLink>
        </div>

        <article className="animate-rise rounded-panel border-2 border-ink bg-surface p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-4">
            <div className="grid size-16 shrink-0 place-items-center rounded-xl border-2 border-ink bg-peach/50 shadow-soft">
              <Mascot mood="encouraging" size="sm" className="size-12" />
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                Tanpa Login
              </p>
              <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-ink">
                Gabung Kelas
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-ink-soft">
            Masukkan kode dari gurumu dan nama panggilanmu.
          </p>

          {!isSupabaseConfigured ? (
            <div className="mt-4 rounded-card border-2 border-ink bg-peach/30 px-4 py-3 text-xs font-semibold text-ink-soft">
              Mode Lokal · Kode demo:{' '}
              <button
                type="button"
                onClick={() => setJoinCode(DEMO_CLASS_CODE)}
                className="cursor-pointer rounded border border-ink bg-surface px-2 py-0.5 font-extrabold text-ink transition hover:bg-peach"
              >
                {DEMO_CLASS_CODE}
              </button>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="join-code" className="block text-xs font-extrabold text-ink">
                Kode Kelas
              </label>
              <input
                id="join-code"
                type="text"
                required
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Mis. TT-8A42"
                className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-4 py-3 font-mono text-base font-extrabold tracking-wider text-ink uppercase focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="student-name" className="block text-xs font-extrabold text-ink">
                Nama Panggilanmu
              </label>
              <input
                id="student-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Mis. Nadia"
                className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-4 py-3 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            {error ? (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-xs font-semibold text-danger sm:text-sm"
              >
                <AlertIcon className="mt-0.5 size-4" />
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Memeriksa kode…' : 'Masuk ke Kelas'}
              <ArrowRightIcon className="size-4" />
            </Button>
          </form>
        </article>
      </div>
    </SiteLayout>
  );
}
