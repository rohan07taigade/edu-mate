import React from 'react';
import {
  BookOpen, LayoutDashboard, History, Settings, Info, ChevronRight, Lightbulb, LogOut,
} from 'lucide-react';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Sidebar({ activeNav, onReset, onOpenGuide }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { id: 'history', label: 'History', icon: History, path: '/history' },
    { id: 'bank', label: 'Question Bank', icon: LayoutDashboard, path: '/bank' },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
    { id: 'about', label: 'About', icon: Info, path: '/about' },
  ];

  return (
    <aside className="app-sidebar glass fixed left-0 top-0 h-screen w-[250px] flex flex-col z-40 rounded-none" style={{ borderRight: '1px solid var(--border-glass)', borderLeft: 'none', borderTop: 'none', borderBottom: 'none' }}>
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 py-6 cursor-pointer select-none"
        onClick={onReset}
      >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/50">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>EduMate</span>
      </div>

      {/* Nav links */}
      <nav className="px-3 space-y-1 mt-2 flex-1">
        {navItems.map(({ id, label, icon, path }) => (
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

        {/* Taxonomy Guide — opens modal */}
        <button
          onClick={onOpenGuide}
          className="nav-link w-full mt-1"
        >
          <Lightbulb className="w-4 h-4 flex-shrink-0 text-amber-400" />
          <span>Taxonomy Guide</span>
        </button>
      </nav>

      {/* Logout — pinned to bottom */}
      <div className="px-3 pb-5 pt-2">
        <button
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
