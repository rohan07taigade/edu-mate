import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, Sparkles, Loader2, AlertCircle, CheckCircle, BookOpen, FileText } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import './Signup.css';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Backend returns { detail: "Email already registered" } etc.
        throw new Error(data.detail || 'Signup failed. Please try again.');
      }

      // Show success state briefly, then redirect to login
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout className="signup-auth-layout">
      <Motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.38, ease: 'easeOut' }}
        className="login-auth-content signup-auth-content"
      >
        <section className="login-story signup-story" aria-label="EduMate educator workspace">
          <span className="login-story-kicker"><Sparkles size={13} /> SET UP YOUR EDUCATOR WORKSPACE</span>
          <h2>Build assessments around the way you teach.</h2>
          <p>Create an educator account to work from your course materials, shape questions around learning goals, and return to saved assessments.</p>
          <div className="login-story-document signup-story-document" aria-hidden="true">
            <div className="story-document-top">
              <span className="story-file-icon"><BookOpen size={17} /></span>
              <span><b>Your course focus</b><small>Bring teaching material into your workflow</small></span>
              <FileText size={16} />
            </div>
            <div className="story-document-lines"><i /><i /><i /><i /><i /></div>
            <div className="story-document-tags"><span>Question types</span><span>Bloom’s levels</span><span>Saved history</span></div>
          </div>
          <div className="login-story-caption"><span className="story-caption-rule" /> A workspace shaped for thoughtful teaching</div>
        </section>

        <section className="signup-card" aria-labelledby="signup-title">
          {success ? (
            /* ── Success state ── */
            <Motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.25 }}
              className="signup-success"
              role="status"
              aria-live="polite"
            >
              <div className="signup-success-icon">
                <CheckCircle className="h-7 w-7" />
              </div>
              <span className="signup-eyebrow">REGISTRATION COMPLETE</span>
              <h1 id="signup-title">Account created</h1>
              <p>Redirecting you to sign in…</p>
            </Motion.div>
          ) : (
            <>
              <div className="signup-heading">
                <span className="signup-eyebrow">YOUR EDUCATOR WORKSPACE</span>
                <h1 id="signup-title">Create your account</h1>
                <p>Set up your EduMate account to start creating assessments from your learning materials.</p>
              </div>

              {/* Error banner */}
              {error && (
                <div className="signup-error" role="alert" aria-live="polite">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="signup-form">
                {/* Name */}
                <div className="signup-field">
                  <label htmlFor="signup-name">Full name</label>
                  <div className="signup-input-wrap">
                    <User className="signup-input-icon" aria-hidden="true" />
                    <input
                      id="signup-name"
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Professor Jane Smith"
                      autoComplete="name"
                      required
                      className="signup-input"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="signup-field">
                  <label htmlFor="signup-email">Email address</label>
                  <div className="signup-input-wrap">
                    <Mail className="signup-input-icon" aria-hidden="true" />
                    <input
                      id="signup-email"
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@school.edu"
                      autoComplete="email"
                      required
                      className="signup-input"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="signup-field">
                  <label htmlFor="signup-password">Password</label>
                  <div className="signup-input-wrap">
                    <Lock className="signup-input-icon" aria-hidden="true" />
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      className="signup-input signup-input-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="signup-password-toggle"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="signup-helper">Use at least 8 characters.</p>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="signup-submit"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {loading ? 'Creating account…' : 'Create Account'}
                </button>
              </form>

              <p className="signup-signin">
                Already have an account?{' '}
                <Link to="/login" className="signup-signin-link">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </section>
      </Motion.div>
    </AuthLayout>
  );
}
