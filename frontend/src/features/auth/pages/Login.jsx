import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Sparkles, Loader2, AlertCircle, BookOpen, FileText } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // /api/login uses OAuth2PasswordRequestForm — must send as form-encoded
      const formData = new URLSearchParams();
      formData.append('username', email);   // FastAPI OAuth2 uses 'username'
      formData.append('password', password);

      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });

      const data = await res.json();

      if (!res.ok) {
        // Backend returns { detail: "Incorrect email or password" }
        throw new Error(data.detail || 'Login failed. Please try again.');
      }

      // Fetch user profile to get the real name from DB
      const meRes = await fetch('/api/me', {
        headers: { 'Authorization': `Bearer ${data.access_token}` },
      });
      const meData = await meRes.json();

      // Store JWT token + real name in auth context
      login({ email, name: meData.name || email.split('@')[0], token: data.access_token });
      const destination = location.state?.from;
      navigate(destination ? `${destination.pathname}${destination.search || ''}${destination.hash || ''}` : '/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout className="login-auth-layout">
      <Motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.38, ease: 'easeOut' }}
        className="login-auth-content"
      >
        <section className="login-story" aria-label="EduMate assessment workflow">
          <span className="login-story-kicker"><Sparkles size={13} /> A WORKSPACE FOR EDUCATORS</span>
          <h2>Make room for more meaningful assessment.</h2>
          <p>Continue building questions around your learning materials, course focus, and Bloom’s taxonomy levels.</p>
          <div className="login-story-document" aria-hidden="true">
            <div className="story-document-top"><span className="story-file-icon"><FileText size={17} /></span><span><b>Teaching material</b><small>Source for your assessment</small></span><BookOpen size={16} /></div>
            <div className="story-document-lines"><i /><i /><i /><i /><i /></div>
            <div className="story-document-tags"><span>Remember</span><span>Understand</span><span>Apply</span></div>
          </div>
          <div className="login-story-caption"><span className="story-caption-rule" /> Thoughtful preparation, in one workflow</div>
        </section>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-heading">
            <span className="login-card-eyebrow">WELCOME BACK</span>
            <h1 id="login-title">Sign in to EduMate</h1>
            <p>Pick up where you left off with your assessment workspace.</p>
          </div>

          {/* Error banner */}
          {error && (
            <div className="login-error" role="alert" aria-live="polite">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {/* Email */}
            <div className="login-field">
              <label htmlFor="login-email">Email address</label>
              <div className="login-input-wrap">
                <Mail className="login-input-icon" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="professor@university.edu"
                  autoComplete="email"
                  required
                  className="login-input"
                />
              </div>
            </div>

            {/* Password */}
            <div className="login-field">
              <div className="login-password-heading">
                <label htmlFor="login-password">Password</label>
                <Link to="/forgot-password" className="login-forgot-link">
                  Forgot password?
                </Link>
              </div>
              <div className="login-input-wrap">
                <Lock className="login-input-icon" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="login-input login-input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="login-password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="login-submit"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="login-create-account">
            New to EduMate?{' '}
            <Link to="/signup" className="login-create-link">
              Create an account
            </Link>
          </p>
        </section>
      </Motion.div>
    </AuthLayout>
  );
}
