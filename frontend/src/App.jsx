// The top-level component: which page shows for which URL
import { Routes, Route } from 'react-router-dom';
import WelcomePage from './pages/WelcomePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AddModulePage from './pages/AddModulePage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path='/dashboard' element={<DashboardPage />} />
        <Route path='/modules/new' element={<AddModulePage />} />
      </Route>
      <Route path='*' element={<NotFoundPage />} />
    </Routes>
  );
}