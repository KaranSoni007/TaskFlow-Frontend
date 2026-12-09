import { useState } from 'react';
import { AlertCircle, CheckCircle2, CheckSquare, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, signup, adminSignup } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'admin-signup'
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim();
    const cleanName = userName.trim();

    if (mode !== 'login' && cleanName.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }

    if (mode !== 'login' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(cleanEmail, password);
      } else if (mode === 'signup') {
        await signup({ user_name: cleanName, email: cleanEmail, password });
        await login(cleanEmail, password);
      } else {
        await adminSignup({ user_name: cleanName, email: cleanEmail, password });
        setSuccessMsg(
          'Admin request submitted! Your account is pending approval by a superadmin before you can sign in.'
        );
        setUserName('');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <CheckSquare size={22} />
          </div>
          <h1>TaskFlow</h1>
          <p>Stay organized with role-based task management</p>
        </div>

        <div className="segmented-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`segmented-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={`segmented-tab ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => switchMode('signup')}
          >
            Sign Up
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'admin-signup'}
            className={`segmented-tab ${mode === 'admin-signup' ? 'active' : ''}`}
            onClick={() => switchMode('admin-signup')}
          >
            Admin Request
          </button>
        </div>

        {mode === 'admin-signup' && !successMsg && (
          <div className="alert alert-info">
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Admin accounts start as <strong>pending</strong> and require superadmin approval
              before login.
            </span>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success" role="status">
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{successMsg}</span>
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          {mode !== 'login' && (
            <div className="form-field">
              <label className="form-label" htmlFor="auth-username">
                Full Name
              </label>
              <input
                id="auth-username"
                type="text"
                className="form-input"
                placeholder="Jane Doe"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                required
                minLength={3}
              />
            </div>
          )}

          <div className="form-field">
            <label className="form-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'login' ? 1 : 8}
            />
            {mode !== 'login' && <span className="form-hint">Minimum 8 characters</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Request Admin Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
