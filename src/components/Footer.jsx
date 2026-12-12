import { memo } from 'react';
import { Link } from 'react-router-dom';
import { env } from '../config/env';
import {
  PhoneIcon,
  AlertCircleIcon,
  ExternalLinkIcon,
  SocialXIcon,
  SocialFacebookIcon,
  SocialInstagramIcon,
  SocialYoutubeIcon,
  SocialLinkedinIcon,
} from './Icons';

const SOCIAL_CHANNELS = [
  { id: 'x', label: 'X (Twitter)', Icon: SocialXIcon },
  { id: 'facebook', label: 'Facebook', Icon: SocialFacebookIcon },
  { id: 'instagram', label: 'Instagram', Icon: SocialInstagramIcon },
  { id: 'youtube', label: 'YouTube', Icon: SocialYoutubeIcon },
  { id: 'linkedin', label: 'LinkedIn', Icon: SocialLinkedinIcon },
];

const Footer = memo(function Footer() {
  return (
    <footer className="site-footer" aria-label="Portal Footer">
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          {/* Column 1: Brand, Helpline & Social Media Buttons (no links) */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-head">
              <span className="footer-brand-mark" aria-hidden="true">W</span>
              <span>
                <strong>WELFORA</strong>
                <small>Citizen Welfare Portal</small>
              </span>
            </Link>

            <p className="footer-desc">
              Finding the right government scheme is confusing when information is scattered across
              dozens of portals. Welfora organizes central and state benefits in plain language so
              citizens can discover the support they qualify for.
            </p>

            <div className="footer-helpline-box" aria-label="Citizen Helpline Information">
              <span className="footer-helpline-icon" aria-hidden="true">
                <PhoneIcon size={16} />
              </span>
              <div className="footer-helpline-meta">
                <span className="footer-helpline-label">Citizen Helpline (Toll-Free)</span>
                <div className="footer-helpline-numbers">
                  <strong>{env.helplineTollFree}</strong>
                  <span className="footer-helpline-sep" aria-hidden="true">·</span>
                  <span>Short Code: <strong>{env.helplineShort}</strong></span>
                </div>
                <small>Mon–Sat, 9:00 AM – 6:00 PM IST</small>
              </div>
            </div>

            <div className="footer-social-row" role="group" aria-label="Social Media">
              {SOCIAL_CHANNELS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className="footer-social-btn"
                  aria-label={label}
                  title={label}
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>

          {/* Column 2: Explore */}
          <div className="footer-link-col">
            <h3>Explore</h3>
            <ul>
              <li><Link to="/explore">All Schemes</Link></li>
              <li><Link to="/explore">Categories</Link></li>
              <li><Link to="/saved">Saved Schemes</Link></li>
              <li><Link to="/deadlines">Application Deadlines</Link></li>
              <li><Link to="/recommended">Recommended for You</Link></li>
            </ul>
          </div>

          {/* Column 3: Help & Guidance */}
          <div className="footer-link-col">
            <h3>Help &amp; Guidance</h3>
            <ul>
              <li><Link to="/#how-it-works">How It Works</Link></li>
              <li><Link to="/chatbot">Ask the AI Assistant</Link></li>
              <li><Link to="/eligibility">Eligibility Guide</Link></li>
              <li><Link to="/notifications">Notifications</Link></li>
              <li><Link to="/settings">Account &amp; Settings</Link></li>
            </ul>
          </div>

          {/* Column 4: About & Official Portals */}
          <div className="footer-link-col">
            <h3>About</h3>
            <ul>
              <li><Link to="/about">About This Portal</Link></li>
              <li>
                <a href="https://www.myscheme.gov.in" target="_blank" rel="noopener noreferrer">
                  myScheme Portal <ExternalLinkIcon size={12} />
                </a>
              </li>
              <li>
                <a href="https://scholarships.gov.in" target="_blank" rel="noopener noreferrer">
                  National Scholarship Portal <ExternalLinkIcon size={12} />
                </a>
              </li>
              <li>
                <a href="https://pmjay.gov.in" target="_blank" rel="noopener noreferrer">
                  Ayushman Bharat <ExternalLinkIcon size={12} />
                </a>
              </li>
              <li>
                <a href="https://www.india.gov.in" target="_blank" rel="noopener noreferrer">
                  National Portal of India <ExternalLinkIcon size={12} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Important Notice Callout */}
        <div className="footer-notice-box" role="note">
          <span className="footer-notice-icon" aria-hidden="true">
            <AlertCircleIcon size={18} />
          </span>
          <p>
            <strong>Important Notice:</strong> Welfora is a citizen welfare discovery tool and not
            an official government department website. Eligibility rules, documents, and deadlines
            can change. Always confirm details and submit applications on the scheme&apos;s official
            government portal.
          </p>
        </div>

        {/* Bottom Copyright Bar (left only — nothing on bottom right per specification) */}
        <div className="footer-bottom-bar">
          <span>© 2026 Welfora. Making public support simpler to navigate.</span>
        </div>
      </div>
    </footer>
  );
});

export default Footer;
