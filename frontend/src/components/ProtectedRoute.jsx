import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <p className='loading'>Loading StudyForge...</p>;
  if (!user) return <Navigate to='/' replace />;
  return <Outlet />;
}