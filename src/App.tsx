import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { StoryPlayerPage } from '@/pages/StoryPlayerPage';
import { RepositoryProvider } from '@/state/RepositoryProvider';

export default function App() {
  return (
    <RepositoryProvider>
      <BrowserRouter>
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
