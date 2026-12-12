import { useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Metric from '../components/Metric';
import QuickStat from '../components/QuickStat';
import Empty from '../components/Empty';
import SchemeIcon from '../components/SchemeIcon';
import {
  SearchIcon,
  LandmarkIcon,
  ShieldCheckIcon,
  MapPinIcon,
  LayersIcon,
  CheckCircleIcon,
  BookmarkIcon,
  ClockIcon,
  BotIcon,
  UserCheckIcon,
  DocumentChecklistIcon,
} from '../components/Icons';
import { categories } from '../data/categories';
import { ALL_INDIAN_STATES } from '../services/schemeService';
import { formatDaysRemaining } from '../utils/schemeUtils';
// Context API: Consuming shared state via custom useWelfora hook
import { useWelfora } from '../context/WelforaContext';

const HOW_IT_WORKS = [
  {
    step: '1',
    Icon: UserCheckIcon,
    title: 'Create Your Profile',
    desc: 'Enter basic information such as your state, age group, occupation and other details.',
    color: 'violet',
  },
  {
    step: '2',
    Icon: SearchIcon,
    title: 'Explore Schemes',
    desc: 'Browse government schemes using categories, search and state filters.',
    color: 'blue',
  },
  {
    step: '3',
    Icon: ShieldCheckIcon,
    title: 'Check Eligibility',
    desc: 'View the basic eligibility requirements and check whether a scheme may be suitable for you.',
    color: 'mint',
  },
  {
    step: '4',
    Icon: DocumentChecklistIcon,
    title: 'View Scheme Details',
    desc: 'Read important information such as benefits, eligibility, required documents and application details.',
    color: 'orange',
  },
];

export default function Dashboard() {
  // useNavigate: React Router hook for programmatic navigation
  const navigate = useNavigate();
  const {
    schemes,
    assessedSchemes,
    saved,
    profileName,
    deadlineItems,
    reminderPreferences,
    setSelectedScheme,
    setExploreCategory,
    apiLoading,
    apiError,
    loadSchemes,
  } = useWelfora();

  const totalSchemesCount = schemes?.length || 0;

  // useMemo: Memoizes filtered eligible schemes based on assessment fit score
  const eligibleSchemes = useMemo(() => {
    return (assessedSchemes || []).filter(s => (s.fit?.score || 0) >= 55);
  }, [assessedSchemes]);

  const eligibleCount = eligibleSchemes.length;

  // Derived metric for states & UTs (excluding 'All States' placeholder)
  const statesCoveredCount = useMemo(() => {
    return ALL_INDIAN_STATES.filter(s => s !== 'All States').length;
  }, []);

  const recommended = useMemo(() => {
    if (eligibleSchemes.length > 0) {
      return eligibleSchemes.slice(0, 4);
    }
    return [schemes[0], schemes[2], schemes[3], schemes[4]].filter(Boolean);
  }, [eligibleSchemes, schemes]);

  const visibleDeadlines = useMemo(() => {
    return reminderPreferences.upcomingDeadlines ? deadlineItems.slice(0, 3) : [];
  }, [reminderPreferences.upcomingDeadlines, deadlineItems]);

  const goToExplore = useCallback(() => navigate('/explore'), [navigate]);
  const goToRecommended = useCallback(() => navigate('/recommended'), [navigate]);
  const goToSaved = useCallback(() => navigate('/saved'), [navigate]);
  const goToDeadlines = useCallback(() => navigate('/deadlines'), [navigate]);
  const goToAssistant = useCallback(() => navigate('/chatbot'), [navigate]);

  const handleCategorySelect = useCallback((categoryName) => {
    setExploreCategory(categoryName);
    navigate('/explore');
  }, [setExploreCategory, navigate]);

  return (
    <section className="dashboard-content">
      {/* Hero Banner */}
      <div className="hero">
        <div className="hero-copy">
          <div className="hero-badge">
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>🇮🇳</span> EMPOWERING CITIZENS · {totalSchemesCount > 0 ? `${totalSchemesCount} ` : ''}VERIFIED SCHEMES
          </div>
          <h1>
            Find. Understand.<br /> Apply. <span>Succeed.</span>
          </h1>
          <p>
            Discover government schemes tailored for you and your family, understand eligibility in clear plain language, and navigate applications with confidence.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => navigate('/explore')}>
              Explore Schemes <span>→</span>
            </button>
            <button className="hero-secondary" onClick={() => navigate('/recommended')}>
              Recommended for you
            </button>
          </div>
        </div>

        <div className="hero-art">
          <div className="art-glow" />
          <div className="hero-showcase-card">
            <div className="showcase-header">
              <span className="showcase-dot-pulse" />
              <span className="showcase-status">Live Welfare Navigator</span>
              <span className="showcase-pill">🇮🇳 India</span>
            </div>

            <div className="showcase-body">
              <div className="showcase-avatar-row">
                <div className="showcase-avatar">{profileName.charAt(0).toUpperCase()}</div>
                <div>
                  <div className="showcase-user-title">{profileName}</div>
                  <div className="showcase-user-sub">Active Citizen Profile</div>
                </div>
              </div>

              <div className="showcase-stats-grid">
                <div className="showcase-stat-box">
                  <span className="stat-label">Eligible Match</span>
                  <strong className="stat-num">{eligibleCount} Schemes</strong>
                </div>
                <div className="showcase-stat-box">
                  <span className="stat-label">Total Available</span>
                  <strong className="stat-num">{totalSchemesCount} Schemes</strong>
                </div>
              </div>

              <div className="showcase-tags-list">
                <span>✓ Direct Benefit Transfer</span>
                <span>✓ 100% Free Guidance</span>
              </div>
            </div>
          </div>

          <div className="float-tag tag-edu"><span>🎓</span> Higher Education</div>
          <div className="float-tag tag-health"><span>🩺</span> Ayushman PM-JAY</div>
          <div className="float-tag tag-home"><span>🏠</span> PM Awas Housing</div>
          <div className="float-tag tag-money"><span>₹</span> PM-Kisan DBT</div>
        </div>
      </div>

      {/* API status */}
      {apiLoading && (
        <div className="api-status-banner">
          <span className="loading-dots"><span /><span /><span /></span>
          Loading government schemes…
        </div>
      )}
      {apiError && (
        <div className="api-status-banner api-error" role="alert">
          {apiError}{' '}
          <button className="outline-btn small" onClick={loadSchemes}>Retry</button>
        </div>
      )}

      {/* Metrics Row - Props: Reusable memoized Metric components parameterized via props */}
      <div className="metric-row">
        <Metric
          icon={<LandmarkIcon size={20} />}
          color="violet"
          value={apiLoading ? '...' : `${totalSchemesCount}`}
          label="Available Schemes"
        />
        <Metric
          icon={<ShieldCheckIcon size={20} />}
          color="mint"
          value={apiLoading ? '...' : `${eligibleCount}`}
          label="Eligible Schemes"
        />
        <Metric
          icon={<MapPinIcon size={20} />}
          color="blue"
          value={`${statesCoveredCount}`}
          label="States & UTs Covered"
        />
        <Metric
          icon={<LayersIcon size={20} />}
          color="pink"
          value={`${categories.length}`}
          label="Scheme Categories"
        />
      </div>

      {/* Welcome & Quick Stats */}
      <div className="welcome-panel">
        <div className="welcome-title">
          <div>
            <h2>
              Welcome, <span>{profileName}</span>
            </h2>
            <p>Citizen welfare summary and quick actions for your profile.</p>
          </div>
          <label className="searchbox welcome-search">
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              <SearchIcon size={16} />
            </span>
            <input
              readOnly
              onClick={goToExplore}
              placeholder="Search schemes, benefits…"
              style={{ cursor: 'pointer' }}
            />
            <button type="button" onClick={goToExplore} aria-label="Search and explore schemes">↗</button>
          </label>
        </div>

        <div className="quick-stats">
          <QuickStat
            icon={<LandmarkIcon size={19} />}
            title="Available Schemes"
            number={apiLoading ? '...' : totalSchemesCount}
            color="blue"
            onClick={goToExplore}
          />
          <QuickStat
            icon={<CheckCircleIcon size={19} />}
            title="Eligible Schemes"
            number={apiLoading ? '...' : eligibleCount}
            color="violet"
            onClick={goToRecommended}
          />
          <QuickStat
            icon={<BookmarkIcon size={19} />}
            title="Saved Schemes"
            number={saved.length}
            color="mint"
            onClick={goToSaved}
          />
          <QuickStat
            icon={<ClockIcon size={19} />}
            title="Upcoming Deadlines"
            number={reminderPreferences.upcomingDeadlines ? deadlineItems.length : 0}
            color="orange"
            onClick={goToDeadlines}
          />
        </div>
      </div>

      {/* Dashboard Lower Grid */}
      <div className="dashboard-lower">
        <div className="panel recommendation-panel">
          <div className="panel-heading">
            <h2>Top Recommended for You</h2>
            <button type="button" onClick={goToRecommended}>View all ↗</button>
          </div>
          {recommended.length > 0 ? (
            recommended.map(s => {
              const matchScore = s.fit?.score || s.match || 75;
              return (
                <button
                  type="button"
                  className="recommend-row"
                  key={s.id}
                  onClick={() => setSelectedScheme(s)}
                  aria-label={`View details for ${s.name}`}
                >
                  <span className={`scheme-symbol ${s.color}`} aria-hidden="true">
                    <SchemeIcon category={s.category} size={18} />
                  </span>
                  <span className="recommend-name">
                    <b>{s.name}</b>
                    <i>
                      <span style={{ width: `${matchScore}%` }} />
                    </i>
                  </span>
                  <span className="match">{matchScore}% match</span>
                  <span className="row-arrow" aria-hidden="true">›</span>
                </button>
              );
            })
          ) : (
            <Empty
              title="No recommendations yet"
              text="Complete your profile to receive tailored scheme suggestions."
              action="Explore Schemes"
              onAction={goToExplore}
            />
          )}
        </div>

        <div className="right-stack">
          <div className="panel deadlines-panel">
            <div className="panel-heading">
              <h2>Upcoming Deadlines</h2>
              <button type="button" onClick={goToDeadlines}>View all ↗</button>
            </div>
            {visibleDeadlines.map((s, i) => (
              <button
                type="button"
                className="deadline-mini"
                key={s.id}
                onClick={() => setSelectedScheme(s)}
                aria-label={`View deadline for ${s.name}: ${s.deadline}`}
              >
                <span className={`tiny-date ${['orange', 'pink', 'blue'][i] || 'blue'}`} aria-hidden="true">
                  <ClockIcon size={14} />
                </span>
                <b>{s.name}</b>
                <span>{s.deadline}</span>
                <i>{formatDaysRemaining(s.parsedDeadline)}</i>
              </button>
            ))}
            {(!reminderPreferences.upcomingDeadlines || deadlineItems.length === 0) && (
              <div className="deadline-empty-note">
                No dated reminders shown. Check official notices for current dates.
              </div>
            )}
          </div>

          {/* Welfora Assistant CTA */}
          <button type="button" className="assistant-banner" onClick={goToAssistant}>
            <span className="assistant-mini" aria-hidden="true">
              <BotIcon size={20} />
            </span>
            <span>
              <b>Ask Welfora Assistant</b>
              <small>Ask about schemes, eligibility, required documents…</small>
            </span>
            <span className="assistant-go" aria-hidden="true">↗</span>
          </button>

        </div>
      </div>

      {/* Category Strip */}
      <div className="category-strip">
        <div className="panel-heading">
          <div>
            <h2>Explore by category</h2>
            <p>Find support for what matters to you.</p>
          </div>
          <button type="button" onClick={goToExplore}>All categories ↗</button>
        </div>
        <div className="category-tiles">
          {categories.map(c => (
            <button
              type="button"
              className="category-tile"
              key={c[0]}
              onClick={() => handleCategorySelect(c[0])}
            >
              <span className={`category-icon ${c[3]}`} aria-hidden="true">
                <SchemeIcon category={c[0]} size={19} />
              </span>
              <b>{c[0]}</b>
              <small>{c[2]}</small>
            </button>
          ))}
        </div>
      </div>

      {/* How Welfora Works */}
      <div className="how-it-works" id="how-it-works">
        <div className="panel-heading">
          <div>
            <h2>How Welfora Works</h2>
            <p>Four simple steps to discover and understand government benefits.</p>
          </div>
        </div>
        <div className="hiw-grid">
          {HOW_IT_WORKS.map(({ step, Icon, title, desc, color }) => (
            <div className="hiw-card" key={step}>
              <div className={`hiw-step-num ${color}`}>{step}</div>
              <div className={`hiw-icon ${color}`} aria-hidden="true">
                <Icon size={22} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
        <div className="hiw-connector" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </section>
  );
}
