// SchemeCard: Memoized scheme card demonstrating <Link> to dynamic routes (/scheme/:id)
import { memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HeartIcon, ClockIcon, CheckCircleIcon } from './Icons';
import SchemeIcon from './SchemeIcon';

const SchemeCard = memo(function SchemeCard({ scheme, saved, onSave, onOpen }) {
  const fitScore = scheme.fit?.score ?? scheme.match;

  const handleSave = useCallback(() => {
    onSave?.(scheme.id);
  }, [onSave, scheme.id]);

  const handleOpen = useCallback(() => {
    onOpen?.(scheme);
  }, [onOpen, scheme]);

  return (
    <article className="scheme-card">
      <div className="scheme-card-top">
        <div className={`scheme-symbol ${scheme.color}`} aria-hidden="true">
          <SchemeIcon category={scheme.category} size={20} />
        </div>
        <button
          type="button"
          className={`save-heart ${saved ? 'saved' : ''}`}
          aria-pressed={Boolean(saved)}
          aria-label={saved ? `Remove ${scheme.name} from saved schemes` : `Save ${scheme.name}`}
          onClick={handleSave}
          title={saved ? 'Remove from saved' : 'Save scheme'}
        >
          <HeartIcon size={18} filled={Boolean(saved)} />
        </button>
      </div>

      <span className="category-tag">{scheme.category}</span>
      <Link to={`/scheme/${scheme.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <h3>{scheme.name}</h3>
      </Link>
      <p>{scheme.description}</p>

      <div className="scheme-card-foot">
        <span className="match-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <CheckCircleIcon size={12} /> {fitScore}% potential fit
        </span>
        <span className="scheme-deadline" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          <ClockIcon size={13} /> {scheme.deadline}
        </span>
      </div>

      <div className="scheme-card-actions">
        {onOpen && (
          <button type="button" className="outline-btn" onClick={handleOpen}>
            Details
          </button>
        )}
        {/* Link: Shareable URL navigation using React Router */}
        <Link to={`/scheme/${scheme.id}`} className="primary-btn">
          View Full Details
        </Link>
      </div>
    </article>
  );
});

export default SchemeCard;
