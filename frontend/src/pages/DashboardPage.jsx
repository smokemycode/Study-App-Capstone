import { useAuth } from '../hooks/useAuth.js';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  return (
    <main>
      <h1>Hi {user?.name}, you're signed in 🎉</h1>
      <button type='button' onClick={logout}>Log out</button>
    </main>
  );
}