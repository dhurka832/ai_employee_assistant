import { useEffect, useState } from 'react';
import { apiRequest } from '../api';

const EMPTY_FILTERS = {
  query: '',
  department: '',
  designation: '',
  min_salary: '',
  max_salary: '',
  min_experience: '',
};

const EMPTY_FORM = {
  id: null,
  name: '',
  email: '',
  department: '',
  designation: '',
  salary: '',
  experience: '',
};

function getInitials(name) {
  return (name || 'E')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function EmployeeList({ user, refreshKey, onDataChanged }) {
  const isAdmin = user.role === 'admin';
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [employees, setEmployees] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  async function fetchEmployees(activeFilters = filters) {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      Object.entries(activeFilters).forEach(([key, value]) => {
        if (String(value).trim() !== '') params.append(key, value);
      });
      const data = await apiRequest(`/employees/search?${params.toString()}`);
      setEmployees(data.employees || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEmployees();
  }, [refreshKey]);

  function handleFilterSubmit(e) {
    e.preventDefault();
    fetchEmployees(filters);
  }

  function handleResetFilters() {
    setFilters(EMPTY_FILTERS);
    fetchEmployees(EMPTY_FILTERS);
  }

  function openAddModal() {
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEditModal(emp) {
    setForm({
      id: emp.id,
      name: emp.name,
      email: emp.email,
      department: emp.department,
      designation: emp.designation,
      salary: emp.salary,
      experience: emp.experience,
    });
    setShowModal(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      department: form.department.trim(),
      designation: form.designation.trim(),
      salary: Number(form.salary),
      experience: parseInt(form.experience, 10),
    };

    try {
      if (form.id) {
        await apiRequest(`/employees/${form.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest('/employees/', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setShowModal(false);
      fetchEmployees();
      onDataChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(emp) {
    if (!window.confirm(`Delete employee "${emp.name}"?`)) return;
    try {
      await apiRequest(`/employees/${emp.id}`, { method: 'DELETE' });
      fetchEmployees();
      onDataChanged();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h4 className="fw-bold mb-1">Employee Directory</h4>
          <p className="text-muted small mb-0">
            Search and filter team members across departments
          </p>
        </div>

        {isAdmin ? (
          <button className="btn btn-brand px-3 py-2" onClick={openAddModal}>
            <i className="bi bi-plus-lg me-1"></i> Add Employee
          </button>
        ) : (
          <span className="badge bg-light text-muted border px-3 py-2 rounded-pill">
            <i className="bi bi-eye me-1"></i> View & Filter Only
          </span>
        )}
      </div>

      {/* Filter Bar */}
      <div className="modern-card p-3 mb-3">
        <form onSubmit={handleFilterSubmit} className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small text-muted mb-1">Keyword</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="Name, email, role..."
              value={filters.query}
              onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small text-muted mb-1">Department</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="e.g. Engineering"
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small text-muted mb-1">Designation</label>
            <input
              type="text"
              className="form-control form-control-sm rounded-3"
              placeholder="e.g. Manager"
              value={filters.designation}
              onChange={(e) => setFilters({ ...filters, designation: e.target.value })}
            />
          </div>
          <div className="col-md-1">
            <label className="form-label small text-muted mb-1">Min $</label>
            <input
              type="number"
              className="form-control form-control-sm rounded-3"
              value={filters.min_salary}
              onChange={(e) => setFilters({ ...filters, min_salary: e.target.value })}
            />
          </div>
          <div className="col-md-1">
            <label className="form-label small text-muted mb-1">Max $</label>
            <input
              type="number"
              className="form-control form-control-sm rounded-3"
              value={filters.max_salary}
              onChange={(e) => setFilters({ ...filters, max_salary: e.target.value })}
            />
          </div>
          <div className="col-md-1">
            <label className="form-label small text-muted mb-1">Min Yrs</label>
            <input
              type="number"
              className="form-control form-control-sm rounded-3"
              value={filters.min_experience}
              onChange={(e) => setFilters({ ...filters, min_experience: e.target.value })}
            />
          </div>
          <div className="col-md-2 d-flex gap-2">
            <button type="submit" className="btn btn-brand btn-sm flex-grow-1">
              <i className="bi bi-search me-1"></i> Filter
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-3"
              onClick={handleResetFilters}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {error && <div className="alert alert-danger py-2 small rounded-3">{error}</div>}

      {/* Employee Table */}
      <div className="modern-card overflow-hidden">
        <div className="px-4 py-3 border-bottom d-flex justify-content-between align-items-center bg-white">
          <span className="fw-semibold">Team Members</span>
          <span className="badge bg-primary-subtle text-primary rounded-pill px-3">{total} records</span>
        </div>

        <div className="table-responsive">
          <table className="table table-hover table-modern align-middle mb-0">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Salary</th>
                <th>Experience</th>
                {isAdmin && <th className="text-end">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="text-center py-5 text-muted">
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="text-center py-5 text-muted">
                    No employees matched your filters.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div className="avatar-initials">{getInitials(emp.name)}</div>
                        <div>
                          <div className="fw-semibold">{emp.name}</div>
                          <div className="text-muted small">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary rounded-pill px-3 py-2 fw-medium">
                        {emp.department}
                      </span>
                    </td>
                    <td className="text-secondary">{emp.designation}</td>
                    <td className="fw-semibold text-success">${Number(emp.salary).toLocaleString()}</td>
                    <td className="text-muted">{emp.experience} yrs</td>
                    {isAdmin && (
                      <td className="text-end">
                        <button
                          className="btn btn-light btn-sm rounded-3 me-1 text-primary"
                          onClick={() => openEditModal(emp)}
                          title="Edit"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-light btn-sm rounded-3 text-danger"
                          onClick={() => handleDelete(emp)}
                          title="Delete"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal (Admin Only) */}
      {isAdmin && showModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">
              <form onSubmit={handleSave}>
                <div className="modal-header border-0 pb-0 px-4 pt-4">
                  <h5 className="modal-title fw-bold">
                    {form.id ? 'Edit Employee Details' : 'Add New Employee'}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  />
                </div>
                <div className="modal-body p-4 row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Email</label>
                    <input
                      type="email"
                      className="form-control rounded-3"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Department</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Designation</label>
                    <input
                      type="text"
                      className="form-control rounded-3"
                      value={form.designation}
                      onChange={(e) => setForm({ ...form, designation: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Salary ($)</label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={form.salary}
                      onChange={(e) => setForm({ ...form, salary: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Experience (Years)</label>
                    <input
                      type="number"
                      className="form-control rounded-3"
                      value={form.experience}
                      onChange={(e) => setForm({ ...form, experience: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="modal-footer border-0 px-4 pb-4 pt-0">
                  <button
                    type="button"
                    className="btn btn-light rounded-3 px-3"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-brand px-4" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Employee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
