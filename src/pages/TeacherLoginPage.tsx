import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';
import { AlertIcon, ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { getErrorMessage } from '@/data/repository';
import { cn } from '@/lib/cn';
import { useRepository } from '@/state/repositoryContext';

type AuthMode = 'login' | 'register';

export function TeacherLoginPage() {
  const repository = useRepository();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    repository.getTeacherSession().then((session) => {
      if (session) navigate('/guru', { replace: true });
    });
  }, [repository, navigate]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await repository.loginTeacher(email, password);
      } else {
        await repository.registerTeacher(displayName, email, password);
      }
      navigate('/guru');
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);
    try {
      await repository.loginDemoTeacher();
      navigate('/guru');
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
              <Mascot mood="idle" size="sm" className="size-12" />
            </div>
            <div>
              <p className="text-xs font-extrabold tracking-[0.16em] text-primary uppercase">
                Portal Guru
              </p>
              <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-ink">
                {mode === 'login' ? 'Masuk Dashboard' : 'Daftar Akun Guru'}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm text-ink-soft">
            Siswa cukup gabung pakai <strong className="text-ink">Kode Kelas</strong> tanpa login.
          </p>

          {/* Tombol Akun Juri / Demo */}
          <div className="mt-5 rounded-card border-2 border-ink bg-peach/35 p-4 shadow-soft">
            <p className="text-xs font-extrabold tracking-[0.12em] text-ink uppercase">
              Akses Cepat Demo / Juri
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              Kelas contoh <code className="font-bold">TT-8A42</code> ·{' '}
              <code className="font-bold">guru@thinktrail.id</code> /{' '}
              <code className="font-bold">thinktrail2027</code>
            </p>
            <Button
              type="button"
              size="sm"
              className="mt-3 w-full"
              disabled={isSubmitting}
              onClick={handleDemoLogin}
            >
              Masuk Guru Demo
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>

          {/* Tab Login / Daftar */}
          <div className="mt-6 flex gap-2">
            {[
              { id: 'login' as const, label: 'Masuk' },
              { id: 'register' as const, label: 'Daftar Guru Baru' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  setError(null);
                }}
                className={cn(
                  'flex-1 rounded-xl border-2 border-ink px-3 py-2 text-xs font-extrabold transition sm:text-sm',
                  mode === item.id
                    ? 'bg-ink text-white'
                    : 'bg-surface text-ink hover:bg-peach/25',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' ? (
              <div>
                <label htmlFor="teacher-name" className="block text-xs font-extrabold text-ink">
                  Nama Tampilan Guru
                </label>
                <input
                  id="teacher-name"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Mis. Pak Budi (Guru PPKn)"
                  className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>
            ) : null}

            <div>
              <label htmlFor="teacher-email" className="block text-xs font-extrabold text-ink">
                Email Guru
              </label>
              <input
                id="teacher-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@sekolah.sch.id"
                className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="teacher-password" className="block text-xs font-extrabold text-ink">
                Kata Sandi
              </label>
              <input
                id="teacher-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="mt-1.5 w-full rounded-field border-2 border-ink bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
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
              {isSubmitting
                ? 'Memproses…'
                : mode === 'login'
                  ? 'Masuk ke Dashboard'
                  : 'Daftar & Buat Kelas'}
              <ArrowRightIcon className="size-4" />
            </Button>
          </form>
        </article>
      </div>
    </SiteLayout>
  );
}
