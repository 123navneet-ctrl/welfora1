import { memo } from 'react';

const QuickStat = memo(function QuickStat({ icon, title, number, color, onClick }) {
  return (
    <button type="button" className="quick-stat" onClick={onClick}>
      <span className={`quick-icon ${color}`} aria-hidden="true">{icon}</span>
      <span>
        <small>{title}</small>
        <b>{number}</b>
        <i>View all ↗</i>
      </span>
    </button>
  );
});

export default QuickStat;
