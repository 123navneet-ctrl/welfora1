// Layout: Multi-page SPA shared layout shell using <Outlet /> for nested routing
import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Footer from './Footer';
import SchemeModal from './SchemeModal';
import ErrorBoundary from './ErrorBoundary';
import { useWelfora } from '../context/WelforaContext';

export default function Layout() {
  const location = useLocation();
  const {
    dark,
    selectedScheme,
    setSelectedScheme,
    saved,
    toggleSave,
    applyScheme,
    toast,
    toastType,
  } = useWelfora();

  // Scroll to top (or target hash section) on route change
  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname, location.hash]);

  return (
    <div className={`wf ${dark ? 'dark' : 'light'}`}>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      {/* Persistent SPA Sidebar */}
      <Sidebar />

      <main className="main" id="main-content" tabIndex={-1}>
        {/* Persistent SPA Topbar */}
        <Topbar />

        <div className="main-body">
          <ErrorBoundary key={location.pathname}>
            {/* Suspense: Fallback UI while lazy-loaded route chunks are fetched */}
            <Suspense
              fallback={
                <div className="page-content" style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
                  <div className="api-status-banner">
                    <span className="loading-dots"><span /><span /><span /></span>
                    Loading page content…
                  </div>
                </div>
              }
            >
              {/* Outlet: React Router renders matched child route components here */}
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>

        {/* Full-width persistent portal footer on every page */}
        <Footer />
      </main>

      {/* Global Quick Preview Modal */}
      {selectedScheme && (
        <SchemeModal
          scheme={selectedScheme}
          onClose={() => setSelectedScheme(null)}
          isSaved={saved.includes(selectedScheme.id)}
          onToggleSave={() => toggleSave(selectedScheme.id)}
          onApply={() => applyScheme(selectedScheme.id)}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <aside
          role="status"
          aria-live="polite"
          className={`toast toast-${toastType}`}
        >
          {toast}
        </aside>
      )}
    </div>
  );
}
