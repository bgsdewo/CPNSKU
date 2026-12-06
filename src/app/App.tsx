import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExamPage } from '../features/exam/ExamPage';
import { HistoryPage } from '../features/history/HistoryPage';
import { HomePage } from '../features/home/HomePage';
import { MistakesPage } from '../features/mistakes/MistakesPage';
import { PracticePage } from '../features/practice/PracticePage';
import { ResultPage } from '../features/result/ResultPage';
import { ReviewPage } from '../features/result/ReviewPage';
import { useHydrated } from './store';

export function App() {
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/ujian" element={<ExamPage />} />
        <Route path="/hasil/:id" element={<ResultPage />} />
        <Route path="/hasil/:id/soal/:n" element={<ReviewPage />} />
        <Route path="/latihan" element={<PracticePage />} />
        <Route path="/kesalahan" element={<MistakesPage />} />
        <Route path="/riwayat" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
