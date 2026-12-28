import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { CreateCasePage } from '@/pages/CreateCasePage';
import { HomePage } from '@/pages/HomePage';
import { JoinClassPage } from '@/pages/JoinClassPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { StoryPlayerPage } from '@/pages/StoryPlayerPage';
import { StudentClassPage } from '@/pages/StudentClassPage';
import { TeacherDashboardPage } from '@/pages/TeacherDashboardPage';
import { TeacherLoginPage } from '@/pages/TeacherLoginPage';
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
          <Route path="/gabung" element={<JoinClassPage />} />
          <Route path="/kelas" element={<StudentClassPage />} />
          <Route path="/masuk" element={<TeacherLoginPage />} />
          <Route path="/guru" element={<TeacherDashboardPage />} />
          <Route path="/buat-kasus" element={<CreateCasePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </RepositoryProvider>
  );
}
