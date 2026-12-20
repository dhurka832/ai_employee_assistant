import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

export default function Dashboard({ refreshKey }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/employees/stats')
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [refreshKey]);

  if (error) return <div className="alert alert-danger rounded-3">{error}</div>;
  if (!stats) return <div className="text-muted py-5 text-center">Loading dashboard metrics...</div>;

  const departments = Object.entries(stats.department_distribution || {});
  const maxDept = Math.max(...departments.map(([, count]) => count), 1);

  const cards = [
    {
      label: 'Total Employees',
      value: stats.total_employees,
      icon: 'bi-people-fill',
      bg: '#eef2ff',
      color: '#4f46e5',
    },
    {
      label: 'Average Salary',
      value: `$${Number(stats.avg_salary || 0).toLocaleString()}`,
      icon: 'bi-cash-stack',
      bg: '#ecfdf5',
      color: '#059669',
    },
    {
      label: 'Average Experience',
      value: `${stats.avg_experience} yrs`,
      icon: 'bi-award-fill',
      bg: '#eff6ff',
      color: '#2563eb',
    },
    {
      label: 'Departments',
      value: departments.length,
      icon: 'bi-building-fill',
      bg: '#fef3c7',
      color: '#d97706',
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h4 className="fw-bold mb-1">Employee Dashboard</h4>
        <p className="text-muted small mb-0">Live headcount, compensation, and department metrics</p>
      </div>

      <div className="row g-3 mb-4">
        {cards.map((card) => (
          <div className="col-sm-6 col-lg-3" key={card.label}>
            <div className="modern-card p-3 h-100 d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium mb-1">{card.label}</div>
                <div className="fs-3 fw-bold">{card.value}</div>
              </div>
              <div className="kpi-icon" style={{ backgroundColor: card.bg, color: card.color }}>
                <i className={`bi ${card.icon}`}></i>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="modern-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0">Department Distribution</h6>
          <span className="text-muted small">{stats.total_employees} total staff</span>
        </div>

        {departments.length === 0 ? (
          <p className="text-muted mb-0">No department data available.</p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {departments.map(([dept, count]) => {
              const width = Math.round((count / maxDept) * 100);
              return (
                <div key={dept}>
                  <div className="d-flex justify-content-between small fw-semibold mb-1">
                    <span>{dept}</span>
                    <span className="text-muted">
                      {count} {count === 1 ? 'employee' : 'employees'}
                    </span>
                  </div>
                  <div className="progress rounded-pill" style={{ height: '9px', backgroundColor: '#f1f5f9' }}>
                    <div
                      className="progress-bar rounded-pill"
                      style={{
                        width: `${width}%`,
                        background: 'linear-gradient(90deg, #4f46e5, #6366f1)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
