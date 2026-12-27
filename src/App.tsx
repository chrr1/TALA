import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { StoryPlayerPage } from '@/pages/StoryPlayerPage';
import { RepositoryProvider } from '@/state/RepositoryProvider';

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
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/main/:caseId" element={<StoryPlayerPage />} />
          <Route path="/main" element={<Navigate to="/#kasus" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </RepositoryProvider>
  );
}
