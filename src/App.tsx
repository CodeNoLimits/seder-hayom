import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './store/useAppStore';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { StudiesPage } from './pages/StudiesPage';
import { BenedictionsPage } from './pages/BenedictionsPage';
import { ReaderPage } from './pages/ReaderPage';
import { ZmanimPage } from './pages/ZmanimPage';
import { HistoryPage } from './pages/HistoryPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/etudes" element={<StudiesPage />} />
            <Route path="/benedictions" element={<BenedictionsPage />} />
            <Route path="/lecture/:studyId" element={<ReaderPage />} />
            <Route path="/zmanim" element={<ZmanimPage />} />
            <Route path="/historique" element={<HistoryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
