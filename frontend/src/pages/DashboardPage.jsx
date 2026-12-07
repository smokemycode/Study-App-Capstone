// Dashboard: greets you and lists your modules
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useApi } from "../hooks/useApi.js";
import Alert from "../components/Alert.jsx";
import Logo from "../components/Logo.jsx";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: modules, loading, error, reload } = useApi("/api/modules");

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className='dashboard-welcome'>
          <Logo size='large' />
          <h1 className='welcome-title'>Welcome back, {user?.name} !</h1>
          <p className="muted">Pick a module to study, or add a new one.</p>
        </div>
        <Link to="/progress" className="progress-link">
          My Progress
        </Link>
      </header>

      <div className="section-head">
        <h2>My Modules</h2>
        <Link to="/modules/new" className="add-module">
          + Add a module
        </Link>
      </div>

      <section className="dashboard-modules">
        {loading && <p className="loading">Loading your modules...</p>}

        {error && (
          <div>
            <Alert>{error}</Alert>
            <button type="button" onClick={reload}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && modules?.length === 0 && (
          <p className="empty">
            No modules yet. Add your first one to start studying!
          </p>
        )}

        {modules?.length > 0 && (
          <ul className="module-list">
            {modules.map((m) => (
              <li key={m._id} className="module-item">
                <Link to={`/modules/${m._id}`}>{m.title}</Link>
                {m.link && <span className="module-link"> · {m.link}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
