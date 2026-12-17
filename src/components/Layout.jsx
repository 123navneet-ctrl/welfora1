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

      <Sidebar />

      <main className="main" id="main-content" tabIndex={-1}>
        <Topbar />

        <div className="main-body">
          <ErrorBoundary key={location.pathname}>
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
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>

        <Footer />
      </main>

      {selectedScheme && (
        <SchemeModal
          scheme={selectedScheme}
          onClose={() => setSelectedScheme(null)}
          isSaved={saved.includes(selectedScheme.id)}
          onToggleSave={() => toggleSave(selectedScheme.id)}
          onApply={() => applyScheme(selectedScheme.id)}
        />
      )}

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
