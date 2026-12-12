import { memo } from 'react';

const Metric = memo(function Metric({ icon, color, value, label }) {
  return (
    <div className="metric">
      <span className={`metric-icon ${color}`} aria-hidden="true">{icon}</span>
      <span>
        <b>{value}</b>
        <small>{label}</small>
      </span>
    </div>
  );
});

export default Metric;
