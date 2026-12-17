import { memo } from 'react';
import { CompassIcon } from './Icons';

const Empty = memo(function Empty({ title, text, action, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <CompassIcon size={28} />
      </div>
      <h2>{title}</h2>
      <p>{text}</p>
      {action && (
        <button type="button" className="primary-btn" onClick={onAction}>
          {action} →
        </button>
      )}
    </div>
  );
});

export default Empty;
