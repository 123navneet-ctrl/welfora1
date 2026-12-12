// Topbar: Demonstrates <NavLink>, useLocation breadcrumbs, and accessible dropdown menu
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useWelfora } from '../context/WelforaContext';
import { BellIcon, SearchIcon } from './Icons';

const TOP_LINKS = [
  ['Dashboard', '/'],
  ['Explore Schemes', '/explore'],
  ['AI Assistant', '/chatbot'],
  ['About Us', '/about'],
];

const ROUTE_TITLES = {
  '/': 'Dashboard',
  '/explore': 'Explore Schemes',
  '/recommended': 'Recommended',
  '/saved': 'Saved & Tracked',
  '/deadlines': 'Deadlines',
  '/chatbot': 'AI Assistant',
  '/notifications': 'Notifications',
  '/profile': 'Profile',
  '/settings': 'Settings',
  '/eligibility': 'Eligibility Guide',
  '/about': 'About Us',
};

export default function Topbar() {
  const { profileName, visibleNotifications, setAuthSession } = useWelfora();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleOutsideClick(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  function handleLogout() {
    setMenuOpen(false);
    const confirmLogout = window.confirm('Are you sure you want to log out?');
    if (confirmLogout) {
      localStorage.removeItem('welfora-demo-session');
      setAuthSession(null);
      navigate('/login');
    }
  }

  const currentTitle =
    ROUTE_TITLES[location.pathname] ||
    (location.pathname.startsWith('/scheme/') ? 'Scheme Details' : 'Citizen Portal');

  return (
    <header className="topbar">
      <div className="crumb">
        <span>Citizen Portal</span>
        <b>/</b>
        <strong>{currentTitle}</strong>
      </div>

      <nav className="top-links">
        {TOP_LINKS.map(([label, path]) => (
          <NavLink
            key={label}
            to={path}
            end={path === '/'}
            className={({ isActive }) => (isActive ? 'chosen' : '')}
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="top-actions">
        <Link
          to="/explore"
          className="round"
          title="Search schemes"
          aria-label="Search schemes"
        >
          <SearchIcon size={16} />
        </Link>

        <Link
          to="/notifications"
          className="round round-bell"
          title={`Notifications (${visibleNotifications.length} active)`}
          aria-label={`Notifications (${visibleNotifications.length} active)`}
        >
          <BellIcon size={17} />
          {visibleNotifications.length > 0 && <i className="ping" />}
        </Link>

        {/* Citizen Account Dropdown */}
        <div className="top-dropdown-wrap" ref={menuRef}>
          <button
            type="button"
            className="top-profile-chip"
            onClick={() => setMenuOpen(prev => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Citizen account menu"
            title="Account & navigation menu"
          >
            <div className="mini-avatar">
              {profileName.charAt(0).toUpperCase()}
            </div>
            <span className="top-profile-name">{profileName.split(' ')[0]}</span>
            <span className="top-caret" aria-hidden="true">▾</span>
          </button>

          {menuOpen && (
            <div className="top-dropdown-menu" role="menu" aria-label="Citizen quick menu">
              <Link to="/profile" role="menuitem" onClick={() => setMenuOpen(false)}>
                My Profile
              </Link>
              <Link to="/saved" role="menuitem" onClick={() => setMenuOpen(false)}>
                Saved &amp; Application Tracker
              </Link>
              <Link to="/eligibility" role="menuitem" onClick={() => setMenuOpen(false)}>
                Eligibility Guide
              </Link>
              <Link to="/settings" role="menuitem" onClick={() => setMenuOpen(false)}>
                Settings
              </Link>
              <button type="button" role="menuitem" className="dropdown-logout" onClick={handleLogout}>
                Log Out
              </button>
            </div>
          )}
        </div>

        <Link
          to="/explore"
          className="primary-btn small"
        >
          Explore
        </Link>
      </div>
    </header>
  );
}
