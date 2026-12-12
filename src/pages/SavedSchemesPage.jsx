// SavedSchemesPage: Shortlist + Application Tracker (Full CRUD Workflow)
// Syllabus Topic: CRUD app workflows, Tabs, Zustand selector optimization
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageTitle from '../components/PageTitle';
import SchemeCard from '../components/SchemeCard';
import SchemeIcon from '../components/SchemeIcon';
import Empty from '../components/Empty';
import { useWelfora } from '../context/WelforaContext';
import { useWelforaStore } from '../store/useWelforaStore';

const STATUS_OPTIONS = [
  'Not started',
  'Preparing documents',
  'Submitted',
  'Under review',
  'Approved',
];

export default function SavedSchemesPage() {
  const navigate = useNavigate();

  // Zustand selectors: fine-grained subscriptions for saved & tracked CRUD slices
  const saved = useWelforaStore(state => state.saved);
  const applied = useWelforaStore(state => state.applied);
  const applicationStatuses = useWelforaStore(state => state.applicationStatuses);
  const documentChecks = useWelforaStore(state => state.documentChecks);
  const applicationNotes = useWelforaStore(state => state.applicationNotes);

  const {
    schemes,
    toggleSave,
    applyScheme,
    removeApplication,
    updateApplicationStatus,
    toggleDocumentCheck,
    saveApplicationNote,
    setSelectedScheme,
  } = useWelfora();

  const [activeTab, setActiveTab] = useState('saved'); // 'saved' | 'tracker'
  const [schemeToTrack, setSchemeToTrack] = useState('');
  const [noteDrafts, setNoteDrafts] = useState({});

  const savedSchemes = useMemo(
    () => schemes.filter(s => saved.includes(s.id)),
    [schemes, saved]
  );

  const trackedSchemes = useMemo(
    () => schemes.filter(s => applied.includes(s.id)),
    [schemes, applied]
  );

  const untrackedSchemes = useMemo(
    () => schemes.filter(s => !applied.includes(s.id)),
    [schemes, applied]
  );

  function handleCreateTracked(e) {
    e.preventDefault();
    if (!schemeToTrack) return;
    applyScheme(Number(schemeToTrack));
    setSchemeToTrack('');
    setActiveTab('tracker');
  }

  return (
    <section className="page-content">
      <PageTitle
        eyebrow="YOUR SHORTLIST & TRACKER"
        title="Saved Schemes & Applications"
        subtitle="Bookmark opportunities and track your application status, document checklists, and notes."
      />

      {/* Tabs: Saved Shortlist vs Application Tracker (CRUD) */}
      <div className="scheme-tabs" role="tablist" aria-label="Saved schemes sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'saved'}
          className={`scheme-tab-btn ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          Saved Schemes ({savedSchemes.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tracker'}
          className={`scheme-tab-btn ${activeTab === 'tracker' ? 'active' : ''}`}
          onClick={() => setActiveTab('tracker')}
        >
          Application Tracker ({trackedSchemes.length})
        </button>
      </div>

      {activeTab === 'saved' && (
        <div role="tabpanel" aria-label="Saved Schemes">
          <div className="scheme-grid">
            {savedSchemes.map(scheme => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                saved
                onSave={toggleSave}
                onOpen={setSelectedScheme}
              />
            ))}
          </div>

          {savedSchemes.length === 0 && (
            <Empty
              title="Nothing saved yet"
              text="Explore schemes and press the heart to save them here."
              action="Explore schemes"
              onAction={() => navigate('/explore')}
            />
          )}
        </div>
      )}

      {activeTab === 'tracker' && (
        <div role="tabpanel" aria-label="Application Tracker" className="tracker-tabpanel">
          {/* Create: Add a scheme to the Application Tracker */}
          <form className="panel tracker-create-bar" onSubmit={handleCreateTracked}>
            <div className="tracker-create-copy">
              <h2>Add Scheme to Application Tracker</h2>
              <p>Create a tracked application record to manage status, documents, and personal notes.</p>
            </div>
            <div className="tracker-create-controls">
              <select
                aria-label="Select scheme to track"
                value={schemeToTrack}
                onChange={e => setSchemeToTrack(e.target.value)}
              >
                <option value="">Select a scheme…</option>
                {untrackedSchemes.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.category})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="primary-btn"
                disabled={!schemeToTrack}
              >
                + Track Scheme
              </button>
            </div>
          </form>

          {/* Read / Update / Delete list */}
          {trackedSchemes.length > 0 ? (
            <div className="deadline-list">
              {trackedSchemes.map(scheme => {
                const status = applicationStatuses[scheme.id] || 'Not started';
                const docs = Array.isArray(scheme.documents) ? scheme.documents : [];
                const checkedDocs = documentChecks[scheme.id] || [];
                const progress = docs.length > 0
                  ? Math.round((checkedDocs.length / docs.length) * 100)
                  : 0;
                const currentNote = noteDrafts[scheme.id] ?? (applicationNotes[scheme.id] || '');

                return (
                  <article className="application-card tracker-card" key={scheme.id}>
                    <div className="tracker-card-top">
                      <div className={`scheme-symbol ${scheme.color}`} aria-hidden="true">
                        <SchemeIcon category={scheme.category} size={20} />
                      </div>

                      <div className="application-info">
                        <Link to={`/scheme/${scheme.id}`}>
                          <h3>{scheme.name}</h3>
                        </Link>
                        <p>{scheme.category} · Deadline: {scheme.deadline}</p>
                        {docs.length > 0 && (
                          <>
                            <div className="progress-track" aria-label={`Document checklist ${progress}% complete`}>
                              <span style={{ width: `${progress}%` }} />
                            </div>
                            <small>{checkedDocs.length} of {docs.length} documents ready ({progress}%)</small>
                          </>
                        )}
                      </div>

                      <div className="tracker-card-actions">
                        <select
                          aria-label={`Application status for ${scheme.name}`}
                          value={status}
                          onChange={e => updateApplicationStatus(scheme.id, e.target.value)}
                          className="tracker-status-select"
                        >
                          {STATUS_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        <span className="status-pill">{status}</span>
                        <button
                          type="button"
                          className="outline-btn small tracker-delete-btn"
                          onClick={() => removeApplication(scheme.id)}
                          aria-label={`Remove ${scheme.name} from tracker`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Update: Document Checklist */}
                    {docs.length > 0 && (
                      <div className="tracker-docs-grid">
                        {docs.map(doc => {
                          const isChecked = checkedDocs.includes(doc);
                          return (
                            <label key={doc} className={`tracker-doc-item ${isChecked ? 'checked' : ''}`}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleDocumentCheck(scheme.id, doc)}
                              />
                              <span>{doc}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* Update: Notes */}
                    <div className="tracker-note-row">
                      <input
                        type="text"
                        aria-label={`Application note for ${scheme.name}`}
                        value={currentNote}
                        onChange={e =>
                          setNoteDrafts(prev => ({ ...prev, [scheme.id]: e.target.value }))
                        }
                        placeholder="Add personal checklist note or reference ID…"
                      />
                      <button
                        type="button"
                        className="outline-btn small"
                        onClick={() => saveApplicationNote(scheme.id, currentNote)}
                      >
                        Save Note
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <Empty
              title="No applications tracked yet"
              text="Select a scheme above or click Track Scheme on any scheme detail page to manage your checklist and status."
              action="Explore schemes"
              onAction={() => navigate('/explore')}
            />
          )}
        </div>
      )}
    </section>
  );
}
