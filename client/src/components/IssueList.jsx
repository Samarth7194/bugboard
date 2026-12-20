import IssueCard from './IssueCard.jsx';

export default function IssueList({ issues, loading, error, hasFilters, onRetry, onStatus, onEdit, onDelete }) {
  if (loading && !issues.length && !error) {
    return (
      <p className="state" role="status">
        Loading issues…
      </p>
    );
  }

  if (error) {
    return (
      <div className="state state-error" role="alert">
        <p>{error}</p>
        <button className="btn" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (!issues.length) {
    return (
      <div className="state empty">
        <h2>{hasFilters ? 'No issues match' : 'No issues yet'}</h2>
        <p>
          {hasFilters
            ? 'Try a different search or clear the filters.'
            : 'Nothing is broken, or nothing has been reported. Add the first issue using the form.'}
        </p>
      </div>
    );
  }

  return (
    <ul className={`issues${loading ? ' is-loading' : ''}`} aria-busy={loading}>
      {issues.map((issue) => (
        <IssueCard key={issue._id} issue={issue} onStatus={onStatus} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  );
}
