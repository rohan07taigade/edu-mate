import React from 'react';
import {
  BookOpen, LayoutDashboard, ChevronRight, Lightbulb, LogOut,
  FilePlus2, ClipboardList, Library, Files, CircleHelp, UserRoundCog,
} from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ activeNav, onReset }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const groups = [
    { title: 'WORKSPACE', items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
      { id: 'create', label: 'Create New Assessment', icon: FilePlus2, path: '/create-assessment' },
      { id: 'history', label: 'My Assessments', icon: ClipboardList, path: '/history' },
      { id: 'bank', label: 'Question Bank', icon: Library, path: '/bank' },
      { id: 'templates', label: 'Templates', icon: Files, path: '/templates' },
    ] },
    { title: 'RESOURCES', items: [
      { id: 'blooms', label: "Bloom's Taxonomy Guide", icon: Lightbulb, path: '/resources/blooms-taxonomy' },
      { id: 'help', label: 'Help & Support', icon: CircleHelp, path: '/help' },
    ] },
  ];

  return (
    <aside className="app-sidebar glass fixed left-0 top-0 h-dvh w-[250px] flex flex-col z-40 rounded-none" style={{ borderRight: '1px solid var(--border-glass)', borderLeft: 'none', borderTop: 'none', borderBottom: 'none' }}>
      {/* Logo */}
      <button type="button" className="flex items-center gap-3 px-5 py-6 cursor-pointer select-none text-left" onClick={onReset} aria-label="EduMate Dashboard">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/50">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>EduMate</span>
      </button>

      {/* Nav links */}
      <nav className="sidebar-nav px-3 space-y-1 mt-2 flex-1" aria-label="Application navigation">
        {groups.map(group => <section className="sidebar-group" key={group.title} aria-label={group.title}>
        <p className="sidebar-group-title">{group.title}</p>
        {group.items.map(({ id, label, icon, path }) => (
          <button
            key={id}
            title={label}
            aria-label={label}
            aria-current={activeNav === id ? 'page' : undefined}
            onClick={() => navigate(path)}
            className={`nav-link w-full ${activeNav === id ? 'active' : ''}`}
          >
            {React.createElement(icon, { className: 'w-4 h-4 flex-shrink-0' })}
            <span>{label}</span>
            {activeNav === id && (
              <ChevronRight className="w-3.5 h-3.5 ml-auto" style={{ color: 'var(--text-muted)' }} />
            )}
          </button>
        ))}
        </section>)}
      </nav>

      {/* Account and sign out stay in the fixed footer while navigation scrolls. */}
      <div className="sidebar-account px-3 pb-5 pt-2">
        <p className="sidebar-group-title">ACCOUNT</p>
        <button
          type="button"
          title="Profile & Settings"
          aria-label="Profile & Settings"
          aria-current={activeNav === 'settings' ? 'page' : undefined}
          onClick={() => navigate('/settings')}
          className={`nav-link w-full ${activeNav === 'settings' ? 'active' : ''}`}
        >
          <UserRoundCog className="w-4 h-4 flex-shrink-0" />
          <span>Profile &amp; Settings</span>
          {activeNav === 'settings' && <ChevronRight className="w-3.5 h-3.5 ml-auto" style={{ color: 'var(--text-muted)' }} />}
        </button>
        <button
          type="button"
          title={`Sign out${user?.email ? ` (${user.email})` : ''}`}
          aria-label="Sign Out"
          onClick={() => { logout(); navigate('/', { replace: true }); }}
          className="nav-link w-full text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
