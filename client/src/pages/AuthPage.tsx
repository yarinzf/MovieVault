import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import {
  loginUser,
  registerUser,
  selectAuthLoading,
} from '../features/auth/authSlice';

type Mode = 'login' | 'register';

export default function AuthPage() {
  const dispatch  = useAppDispatch();
  const loading   = useAppSelector(selectAuthLoading);

  const [mode,      setMode]      = useState<Mode>('login');
  const [name,      setName]      = useState('');
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [formError, setFormError] = useState('');

  const clearForm = (newMode: Mode) => {
    setMode(newMode);
    setName('');
    setEmail('');
    setPassword('');
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Client-side validation
    if (mode === 'register' && !name.trim()) {
      setFormError('Name is required.'); return;
    }
    if (!email.trim()) {
      setFormError('Email is required.'); return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.'); return;
    }

    try {
      if (mode === 'login') {
        const res = await dispatch(loginUser({ email, password })).unwrap();
        toast.success(`Welcome back, ${res.user.name}!`);
      } else {
        const res = await dispatch(registerUser({ name, email, password })).unwrap();
        toast.success(`Account created — welcome, ${res.user.name}!`);
      }
    } catch (err) {
      const message =
        typeof err === 'string' ? err :
        (mode === 'login' ? 'Login failed.' : 'Registration failed.');
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-brand-icon">🎬</div>
          <div className="auth-brand-name">MovieVault</div>
          <div className="auth-brand-sub">Your personal movie library</div>
        </div>

        {/* Tab toggle */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab${mode === 'login' ? ' active' : ''}`}
            onClick={() => clearForm('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab${mode === 'register' ? ' active' : ''}`}
            onClick={() => clearForm('register')}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          {mode === 'register' && (
            <div className="auth-form-group">
              <label className="auth-label">Name</label>
              <input
                type="text"
                className="auth-input"
                placeholder="Your name"
                value={name}
                onChange={e => { setName(e.target.value); setFormError(''); }}
                autoComplete="name"
                disabled={loading}
              />
            </div>
          )}

          <div className="auth-form-group">
            <label className="auth-label">Email</label>
            <input
              type="email"
              className="auth-input"
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setFormError(''); }}
              autoComplete="email"
              disabled={loading}
            />
          </div>

          <div className="auth-form-group">
            <label className="auth-label">Password</label>
            <input
              type="password"
              className="auth-input"
              placeholder={mode === 'register' ? 'Minimum 6 characters' : 'Your password'}
              value={password}
              onChange={e => { setPassword(e.target.value); setFormError(''); }}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              disabled={loading}
            />
          </div>

          {formError && <div className="auth-error">{formError}</div>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? <span className="spinner" />
              : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-note">
          {mode === 'login'
            ? "Don't have an account? "
            : 'Already have an account? '}
          <button
            type="button"
            className="auth-switch-link"
            onClick={() => clearForm(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Register' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
