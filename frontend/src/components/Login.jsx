import { useState } from 'react';
import { apiRequest } from '../api';

export default function Login({ onLoginSuccess }) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function fillDemo(demoEmail, demoPassword) {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const body =
        mode === 'login'
          ? { email, password }
          : { full_name: fullName, email, password, role };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });

      localStorage.setItem('auth_token', data.token);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-shell d-flex align-items-center justify-content-center p-3">
      <div className="modern-card p-4 p-md-5 w-100" style={{ maxWidth: '450px' }}>
        <div className="text-center mb-4">
          <div className="brand-badge mx-auto mb-3" style={{ width: '54px', height: '54px', fontSize: '1.4rem' }}>
            <i className="bi bi-people-fill"></i>
          </div>
          <h4 className="fw-bold mb-1">AI Powered Employee Database Assistant</h4>
          <p className="text-muted small mb-0">
            Smart workforce directory and insights portal
          </p>
        </div>

        <div className="bg-light p-1 rounded-3 d-flex gap-1 mb-4">
          <button
            type="button"
            className={`btn btn-sm flex-grow-1 fw-semibold rounded-2 ${
              mode === 'login' ? 'bg-white shadow-sm text-primary' : 'text-muted border-0'
            }`}
            onClick={() => setMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm flex-grow-1 fw-semibold rounded-2 ${
              mode === 'register' ? 'bg-white shadow-sm text-primary' : 'text-muted border-0'
            }`}
            onClick={() => setMode('register')}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small rounded-3 d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-circle"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="mb-3">
              <label className="form-label small fw-semibold">Full Name</label>
              <input
                type="text"
                className="form-control form-control-lg fs-6 rounded-3"
                placeholder="Jane Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control form-control-lg fs-6 rounded-3"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Password</label>
            <input
              type="password"
              className="form-control form-control-lg fs-6 rounded-3"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="mb-3">
              <label className="form-label small fw-semibold">Account Role</label>
              <select
                className="form-select rounded-3"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="user">Normal User (Search & Filter Only)</option>
                <option value="admin">Admin (Full Employee Management)</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn btn-brand w-100 py-2 mt-1" disabled={loading}>
            {loading ? 'Signing in...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top">
          <div className="text-center text-muted small mb-2">Quick Demo Access</div>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-dark btn-sm w-50 rounded-3 py-2"
              onClick={() => fillDemo('admin@company.com', 'admin123')}
            >
              <i className="bi bi-shield-check me-1"></i> Admin
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm w-50 rounded-3 py-2"
              onClick={() => fillDemo('user@company.com', 'user123')}
            >
              <i className="bi bi-person me-1"></i> Normal User
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
