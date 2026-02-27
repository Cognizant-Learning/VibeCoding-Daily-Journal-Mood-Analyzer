import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import NewEntryPage from './pages/NewEntryPage'
import DailyInsightPage from './pages/DailyInsightPage'
import HistoryPage from './pages/HistoryPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/new" replace />} />
          <Route path="/new" element={<NewEntryPage />} />
          <Route path="/insight/:entryId" element={<DailyInsightPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/new" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
