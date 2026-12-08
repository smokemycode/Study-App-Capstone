// One number with a label
export default function StatTile({ label, value =  0, tone = 'default' }) {
  return (
    <div className={`stat-tile stat-${tone}`}>
      <div className="stat-tile__value">{value}</div>
      <div className="stat-tile__label">{label}</div>
    </div>
  );
}