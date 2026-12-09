// Dashboard: greets you and lists your modules
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useApi } from "../hooks/useApi.js";
import Alert from "../components/Alert.jsx";
import Loading from "../components/Loading.jsx";
import Logo from "../components/Logo.jsx";
import StatTile from "../components/StatTile.jsx";
import EmptyState from "../components/EmptyState.jsx";

// A card's question count and mastery bar
function ModuleStats({ counts }) {
  const total = counts?.total || 0;
  const mastered = counts?.Mastered || 0;

  if (total === 0) {
    return <p className="module-stats muted">No questions yet</p>;
  }

  const percent = Math.round((mastered / total) * 100);
  return (
    <div className="module-stats">
      <div className="module-stats-row">
        <span>
          {total} {total === 1 ? "question" : "questions"}
        </span>
        <span className="module-mastered">{percent}% mastered</span>
      </div>
      <progress
        value={mastered}
        max={total}
        aria-label={`${percent}% mastered`}
      />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: modules, loading, error, reload } = useApi("/api/modules");
  const progressReq = useApi("/api/progress");
  const totals = progressReq.data?.totals;
  const player = progressReq.data?.player;

  // Look up a module's question counts by its ID
  const countsById = {};
  for (const m of progressReq.data?.modules || []) {
    countsById[m.moduleId] = m;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-welcome">
          <Logo size="large" />
          <h1 className="welcome-title">Welcome back, {user?.name} !</h1>
          <p className="muted">Pick a module to study, or add a new one.</p>
        </div>
        <Link to="/progress" className="progress-link">
          My Progress
        </Link>
      </header>

      {totals && (
        <section className="stat-row" aria-label="Your progress">
          <StatTile label="Questions" value={totals.total} />
          <StatTile label="Mastered" value={totals.Mastered} tone="mastered" />
          <StatTile label="Learning" value={totals.Learning} tone="learning" />
          <StatTile label="New" value={totals.New} tone="new" />
          <StatTile label='XP' value={player?.xp ?? 0} tone='xp' />
          <StatTile label='Day Streak' value={`🔥 ${player?.streak ?? 0}`} tone='streak' />
        </section>
      )}

      <div className="section-head">
        <h2>My Modules</h2>
        <Link to="/modules/new" className="add-module">
          + Add a module
        </Link>
      </div>

      <section className="dashboard-modules">
        {loading && <Loading message="Loading your modules..." />}

        {error && (
          <div>
            <Alert>{error}</Alert>
            <button type="button" onClick={reload}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && modules?.length === 0 && (
          <EmptyState
            icon="📚"
            title="No modules yet"
            action={
              <Link to="/modules/new" className="button-link">
                Add your first module
              </Link>
            }>
            A module holds your notes and practice questions for one topic.
          </EmptyState>
        )}

        {modules?.length > 0 && (
          <ul className="module-list">
            {modules.map((m) => (
              <li key={m._id} className="module-item">
                <Link to={`/modules/${m._id}`} className="module-title">
                  {m.title}
                </Link>
                {m.link && <span className="module-link">{m.link}</span>}
                <ModuleStats counts={countsById[m._id]} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
