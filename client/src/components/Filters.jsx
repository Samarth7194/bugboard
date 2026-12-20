export default function Filters({ filters, onChange, onReset, canReset }) {
  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <label className="field search">
        <span>Search titles</span>
        <input
          type="search"
          value={filters.q}
          placeholder="Search issues…"
          maxLength={100}
          onChange={(e) => onChange({ q: e.target.value })}
        />
      </label>
      <label className="field">
        <span>Status</span>
        <select value={filters.status} onChange={(e) => onChange({ status: e.target.value })}>
          <option value="">All</option>
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="done">Done</option>
        </select>
      </label>
      <label className="field">
        <span>Priority</span>
        <select value={filters.priority} onChange={(e) => onChange({ priority: e.target.value })}>
          <option value="">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </label>
      <label className="field">
        <span>Sort by</span>
        <select value={filters.sort} onChange={(e) => onChange({ sort: e.target.value })}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="priority">Priority</option>
        </select>
      </label>
      {canReset && (
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          Reset
        </button>
      )}
    </form>
  );
}
