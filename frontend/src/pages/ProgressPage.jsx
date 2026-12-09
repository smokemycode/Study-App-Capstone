// /progress: how many questions are New, Learning and Mastered
import { Link } from "react-router-dom";
import { useApi } from "../hooks/useApi.js";
import Alert from "../components/Alert.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loading from "../components/Loading.jsx";

const STATUSES = ["New", "Learning", "Mastered"];

// Percent of questions mastered, as a whole number
function masteredPercent(counts) {
  if (counts.total === 0) return 0;
  return Math.round((counts.Mastered / counts.total) * 100);
}

// One row of New / Learning / Mastered counts
function StatusCounts({ counts }) {
  return (
    <ul className="status-counts">
      {STATUSES.map((s) => (
        <li key={s} className={`status status-${s.toLowerCase()}`}>
          <span className="status-number">{counts[s]}</span> {s}
        </li>
      ))}
    </ul>
  );
}

export default function ProgressPage() {
  const { data, loading, error, reload } = useApi("/api/progress");

  if (loading) return <Loading message="Loading your progress..." />;
  if (error) {
    return (
      <div className="progress-page">
        <Alert>{error}</Alert>
        <button type="button" onClick={reload}>
          Try again
        </button>
      </div>
    );
  }

  const { totals, modules, trophies = [] } = data;
  const earnedCount = trophies.filter((t) => t.earned).length;

  return (
    <div className="progress-page">
      <Link className="back-link" to="/dashboard">
        ‹ Back to dashboard
      </Link>
      <h1>My Progress</h1>
      <section className='trophies'>
        <h2>
          Trophies ({earnedCount} of {trophies.length})
        </h2>
        <ul className='trophy-list'>
          {trophies.map((t) => (
            <li key={t._id} className={t.earned ? 'trophy earned' : 'trophy'} >
              <span className='trophy-icon' aria-hidden='true'>
                {t.icon}
              </span>
              <strong>{t.name}</strong>
              <span className='trophy-hint'>
                {t.earned ? 'Earned' : t.hint}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {totals.total === 0 ? (
        <EmptyState
          icon="📈"
          title="Nothing to track yet"
          action={
            <Link to="/dashboard" className="button-link">
              Go to my modules
            </Link>
          }>
          Add questions to a module, then take a quiz to see your progress here.
        </EmptyState>
      ) : (
        <>
          <section className="progress-total">
            <p className="mastered-percent">
              {masteredPercent(totals)}% mastered
            </p>
            <progress value={totals.Mastered} max={totals.total} />
            <StatusCounts counts={totals} />
          </section>

          {modules.map((m) => (
            <section key={m.moduleId} className="progress-module">
              <h2>
                <Link to={`/modules/${m.moduleId}`}>{m.title}</Link>
              </h2>
              <p>
                {masteredPercent(m)}% mastered · {m.total} questions
              </p>
              <progress value={m.Mastered} max={m.total} />

              <table className="topic-table">
                <thead>
                  <tr>
                    <th>Topic</th>
                    {STATUSES.map((s) => (
                      <th key={s}>{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(m.topics).map(([topic, counts]) => (
                    <tr key={topic}>
                      <td>{topic}</td>
                      {STATUSES.map((s) => (
                        <td key={s}>{counts[s]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
