const PRIORITY_LABEL = { low: 'Low', medium: 'Medium', high: 'High' };

const formatDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export default function IssueCard({ issue, onStatus, onEdit, onDelete }) {
  return (
    <li className={`card issue status-${issue.status}`}>
      <div className="issue-top">
        <h3>{issue.title}</h3>
        <span className={`badge badge-${issue.priority}`}>{PRIORITY_LABEL[issue.priority]}</span>
      </div>

      {issue.description && <p className="desc">{issue.description}</p>}

      <p className="meta">
        <span>{issue.assignee ? `Assigned to ${issue.assignee}` : 'Unassigned'}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={issue.createdAt}>{formatDate(issue.createdAt)}</time>
      </p>

      <div className="issue-actions">
        <label className="field inline">
          <span className="sr-only">Status of {issue.title}</span>
          <select value={issue.status} onChange={(e) => onStatus(issue, e.target.value)}>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>
        <button className="btn btn-ghost" onClick={() => onEdit(issue)} aria-label={`Edit ${issue.title}`}>
          Edit
        </button>
        <button className="btn btn-ghost btn-danger" onClick={() => onDelete(issue)} aria-label={`Delete ${issue.title}`}>
          Delete
        </button>
      </div>
    </li>
  );
}
