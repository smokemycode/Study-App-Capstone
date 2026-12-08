// One number with a label
export default function StatTile({ label, value =  0, tone = 'default' }) {
  return (
    <div className={`stat-tile stat-${tone}`}>
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}