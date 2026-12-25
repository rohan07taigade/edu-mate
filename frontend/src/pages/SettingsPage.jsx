import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, LockKeyhole, Moon, Sun, UserRound } from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useTheme } from '../app/theme/useTheme';

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  return <div className="phase8-page">
    <header className="app-page-heading">
      <span className="app-page-heading__eyebrow">YOUR ACCOUNT</span>
      <h2 className="app-page-heading__title">Profile &amp; Settings</h2>
      <p className="app-page-heading__description">Your account details and workspace appearance, together in one place.</p>
    </header>

    <section className="phase8-card account-profile-card" aria-labelledby="profile-heading">
      <div className="phase8-card-heading"><span className="phase8-icon"><UserRound size={19}/></span><div><h3 id="profile-heading">Profile</h3><p>Account information from your EduMate profile.</p></div></div>
      <dl className="profile-details">
        <div><dt>Name</dt><dd>{user?.name || 'Name not available'}</dd></div>
        <div><dt>Email address</dt><dd>{user?.email || 'Email not available'}</dd></div>
      </dl>
      <p className="phase8-note">Profile editing is not currently available.</p>
    </section>

    <section className="phase8-card" aria-labelledby="personalisation-heading">
      <div className="phase8-card-heading"><span className="phase8-icon"><Sun size={19}/></span><div><h3 id="personalisation-heading">Personalisation</h3><p>Choose the appearance used across the EduMate workspace.</p></div></div>
      <div className="theme-choice-list" role="group" aria-label="Application theme">
        <button type="button" aria-pressed={theme === 'dark'} className={`theme-choice ${theme === 'dark' ? 'is-selected' : ''}`} onClick={() => setTheme('dark')}>
          <Moon size={18}/><span><strong>Dark</strong><small>Midnight indigo surfaces with violet accents</small></span>{theme === 'dark' && <span className="theme-choice-current">Current</span>}
        </button>
        <button type="button" aria-pressed={theme === 'light'} className={`theme-choice ${theme === 'light' ? 'is-selected' : ''}`} onClick={() => setTheme('light')}>
          <Sun size={18}/><span><strong>Light</strong><small>Bright surfaces with the same EduMate accents</small></span>{theme === 'light' && <span className="theme-choice-current">Current</span>}
        </button>
      </div>
      <p className="phase8-note">Your choice is saved on this device and applies throughout the app.</p>
    </section>

    <section className="phase8-card" aria-labelledby="account-access-heading">
      <div className="phase8-card-heading"><span className="phase8-icon"><LockKeyhole size={19}/></span><div><h3 id="account-access-heading">Account access</h3><p>Use the existing password recovery flow if you need to reset your password.</p></div></div>
      <Link className="phase8-link-action" to="/forgot-password">Go to password reset <ArrowUpRight size={16}/></Link>
      <p className="phase8-note">EduMate does not currently provide an authenticated password-change form.</p>
    </section>
  </div>;
}
