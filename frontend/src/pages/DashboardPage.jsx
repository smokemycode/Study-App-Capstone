// Dashboard: greets you and lists your modules
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { useApi } from '../hooks/useApi.js';
import Alert from '../components/Alert.jsx';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { data: modules, loading, error, reload } = useApi('/api/modules');

  return (
    <main className='dashboard'>
      <header className='dashboard-header'>
        <h1>StudyForge</h1>
        <p>Welcome back, {user?.name}</p>
        <p>Keep up the good work!</p>
        <Link to='/progress' className='progress-link'>My Progress</Link>
        <button type='button' onClick={logout}>Log out</button>
      </header>

      <section className='dashboard-modules'>
        <h2>My Modules</h2>
        <Link to='/modules/new' className='add-module'>+ Add a module</Link>

        {loading && <p className='loading'>Loading your modules...</p>}

        {error && (
          <div>
          <Alert>{error}</Alert>
          <button type='button' onClick={reload}>Try again</button>
          </div>
        )}

        {!loading && !error && modules?.length === 0 && (
          <p className='empty'>No modules yet. Add your first one to start studying!</p>
        )}

        {modules?.length > 0 && (
          <ul className='module-list'>
            {modules.map((m) => (
              <li key={m._id} className='module-item'>
                <Link to={`/modules/${m._id}`}>{m.title}</Link>
                {m.link && <span className='module-link'> · {m.link}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}