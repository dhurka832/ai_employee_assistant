import { useEffect, useState } from 'react';
import { apiRequest } from './api';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import AiAssistant from './components/AiAssistant';

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    apiRequest('/auth/me')
      .then((userData) => setUser(userData))
      .catch(() => {
        localStorage.removeItem('auth_token');
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem('auth_token');
    setUser(null);
    setActiveTab('dashboard');
  }

  function handleDataChanged() {
    setRefreshKey((k) => k + 1);
  }

  if (checkingAuth) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center text-muted">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <Login onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  const isAdmin = user.role === 'admin';

  return (
    <div className="min-vh-100 d-flex flex-column">
      <header className="top-navbar sticky-top">
        <div className="container py-2 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2">
            <div className="brand-badge">
              <i className="bi bi-people-fill"></i>
            </div>
            <div>
              <div className="fw-bold lh-sm">AI Powered Employee Database Assistant</div>
              <small className="text-muted">Workforce Management Portal</small>
            </div>
          </div>

          <nav className="d-flex align-items-center gap-1">
            <button
              className={`nav-pill-modern ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <i className="bi bi-grid-1x2 me-1"></i> Dashboard
            </button>
            <button
              className={`nav-pill-modern ${activeTab === 'employees' ? 'active' : ''}`}
              onClick={() => setActiveTab('employees')}
            >
              <i className="bi bi-people me-1"></i> Directory
            </button>
            <button
              className={`nav-pill-modern ${activeTab === 'assistant' ? 'active' : ''}`}
              onClick={() => setActiveTab('assistant')}
            >
              <i className="bi bi-stars me-1"></i> AI Assistant
            </button>
          </nav>

          <div className="d-flex align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <div className="avatar-initials">
                {(user.full_name || 'U').slice(0, 2).toUpperCase()}
              </div>
              <div className="d-none d-sm-block lh-sm">
                <div className="small fw-semibold">{user.full_name}</div>
                <span
                  className={`badge rounded-pill ${
                    isAdmin ? 'bg-primary-subtle text-primary' : 'bg-secondary-subtle text-secondary'
                  }`}
                  style={{ fontSize: '0.68rem' }}
                >
                  {isAdmin ? 'Admin' : 'Normal User'}
                </span>
              </div>
            </div>
            <button className="btn btn-outline-secondary btn-sm rounded-3" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container py-4 flex-grow-1">
        {activeTab === 'dashboard' && <Dashboard refreshKey={refreshKey} />}
        {activeTab === 'employees' && (
          <EmployeeList user={user} refreshKey={refreshKey} onDataChanged={handleDataChanged} />
        )}
        {activeTab === 'assistant' && (
          <AiAssistant user={user} onDataChanged={handleDataChanged} />
        )}
      </main>
    </div>
  );
}
