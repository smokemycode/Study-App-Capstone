import { useAuth } from '../hooks/useAuth.js';

export default function DashboardPage() {
  const { user } = useAuth();
  return <h1>Hi {user?.name}, you're signed in 🎉</h1>
}