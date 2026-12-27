import React, { useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';

export default function AuthLayout({ children, className = '' }) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  return (
    <div className={`auth-layout min-h-screen w-full bg-[var(--bg-base)] flex items-center justify-center relative overflow-x-hidden ${className}`}>
      {/* Radial glow blobs */}
      <div className="auth-ambient absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[500px] rounded-full glow-primary blur-[120px]" />
        <div className="absolute bottom-[-10%] left-1/2 -translate-x-1/2 w-[500px] h-[400px] rounded-full glow-secondary blur-[100px]" />
      </div>
      <header className="auth-header fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/" className="auth-brand inline-flex items-center gap-3 rounded-lg text-white transition-opacity hover:opacity-85" aria-label="EduMate home">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-900/40">
            <BookOpen className="h-5 w-5 text-white" />
          </span>
          <span className="text-lg font-bold tracking-tight">EduMate</span>
        </Link>
        <Link to="/" className="auth-home-link inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </header>
      <div className="auth-content relative z-10 w-full flex items-center justify-center px-4 py-12">
        {children}
      </div>
    </div>
  );
}
