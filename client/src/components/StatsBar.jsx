const ITEMS = [
  ['open', 'Open'],
  ['in_progress', 'In progress'],
  ['done', 'Done'],
];

export default function StatsBar({ stats }) {
  return (
    <ul className="stats" aria-label="Issue counts">
      {ITEMS.map(([key, label]) => (
        <li key={key} className={`stat stat-${key}`}>
          <span className="stat-count">{stats[key]}</span>
          <span className="stat-label">{label}</span>
        </li>
      ))}
    </ul>
  );
}
