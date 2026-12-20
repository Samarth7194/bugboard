import { useCallback, useEffect, useState } from 'react';
import * as api from './api/issues';
import StatsBar from './components/StatsBar.jsx';
import Filters from './components/Filters.jsx';
import IssueForm from './components/IssueForm.jsx';
import IssueList from './components/IssueList.jsx';

const DEFAULT_FILTERS = { q: '', status: '', priority: '', sort: 'newest' };

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [search, setSearch] = useState(''); // debounced copy of filters.q
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ open: 0, in_progress: 0, done: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [version, setVersion] = useState(0); // bump to refetch after a change

  // Wait until the user stops typing before hitting the API
  useEffect(() => {
    const timer = setTimeout(() => setSearch(filters.q), 300);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const { status, priority, sort } = filters;
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([
      api.listIssues({ q: search, status, priority, sort }, controller.signal),
      api.getStats(controller.signal),
    ])
      .then(([list, counts]) => {
        setIssues(list);
        setStats(counts);
        setError('');
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });
    return () => controller.abort(); // drops stale responses when filters change quickly
  }, [search, status, priority, sort, version]);

  const refresh = useCallback(() => setVersion((v) => v + 1), []);

  const changeStatus = async (issue, next) => {
    try {
      await api.updateIssue(issue._id, { status: next });
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (issue) => {
    if (!window.confirm(`Delete "${issue.title}"?`)) return;
    try {
      await api.deleteIssue(issue._id);
      if (editing?._id === issue._id) setEditing(null);
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  const hasFilters = Boolean(filters.q || status || priority);

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>BugBoard</h1>
          <p className="tagline">Every bug in one place, with a clear status.</p>
        </div>
        <StatsBar stats={stats} />
      </header>

      <div className="layout">
        <aside className="sidebar">
          <IssueForm
            key={editing?._id ?? 'new'}
            issue={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              refresh();
            }}
          />
        </aside>

        <main className="main">
          <Filters
            filters={filters}
            onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
            onReset={() => setFilters(DEFAULT_FILTERS)}
            canReset={hasFilters || sort !== 'newest'}
          />
          <IssueList
            issues={issues}
            loading={loading}
            error={error}
            hasFilters={hasFilters}
            onRetry={refresh}
            onStatus={changeStatus}
            onEdit={setEditing}
            onDelete={remove}
          />
        </main>
      </div>
    </div>
  );
}
