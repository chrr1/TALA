import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { HomePage } from '@/pages/HomePage';
import { RepositoryProvider } from '@/state/RepositoryProvider';

const StoryPlayerPage = lazy(() =>
  import('@/pages/StoryPlayerPage').then((m) => ({ default: m.StoryPlayerPage })),
);
const JoinClassPage = lazy(() =>
  import('@/pages/JoinClassPage').then((m) => ({ default: m.JoinClassPage })),
);
const StudentClassPage = lazy(() =>
  import('@/pages/StudentClassPage').then((m) => ({ default: m.StudentClassPage })),
);
const TeacherLoginPage = lazy(() =>
  import('@/pages/TeacherLoginPage').then((m) => ({ default: m.TeacherLoginPage })),
);
const TeacherDashboardPage = lazy(() =>
  import('@/pages/TeacherDashboardPage').then((m) => ({ default: m.TeacherDashboardPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

function RouteLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-chat-dots grid min-h-dvh w-full place-items-center px-6"
    >
      <div className="rounded-panel border-2 border-ink bg-surface px-8 py-8 text-center shadow-card">
        <span
          aria-hidden="true"
          className="mx-auto block size-9 animate-spin rounded-full border-4 border-primary-soft border-t-primary"
        />
        <p className="mt-4 text-sm font-extrabold text-ink">Memuat halaman…</p>
      </div>
    </div>
  );
}

/**
 * Di GitHub Pages aplikasi disajikan dari subpath (mis. `/thinktrail/`),
 * sedangkan di pengembangan lokal dari `/`. `BASE_URL` sudah membawa base
 * dari Vite; garis miring di akhir dibuang agar sesuai format `basename`
 * React Router.
 */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function App() {
  return (
    <RepositoryProvider>
      <BrowserRouter basename={basename}>
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/main/:caseId" element={<StoryPlayerPage />} />
            <Route path="/main" element={<Navigate to="/#kasus" replace />} />
            <Route path="/gabung" element={<JoinClassPage />} />
            <Route path="/kelas" element={<StudentClassPage />} />
            <Route path="/masuk" element={<TeacherLoginPage />} />
            <Route path="/guru" element={<TeacherDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </RepositoryProvider>
  );
}
