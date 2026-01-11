export default function KPIcard({ title, value, color }) {
  return (
    <div className="kpi-card" style={{ borderLeft: `6px solid ${color}` }}>
      <h3>{title}</h3>
      <p>{value}</p>
    </div>
  );
}
