document.addEventListener('DOMContentLoaded', () => {
    setupDirectoryListeners();
});

function setupDirectoryListeners() {
    const hrFilterForm = document.getElementById('hrFilterForm');
    if (hrFilterForm) {
        hrFilterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            loadEmployeeTable();
        });
    }

    const employeeForm = document.getElementById('employeeForm');
    if (employeeForm) {
        employeeForm.addEventListener('submit', handleSaveEmployee);
    }
}

async function loadEmployeeTable() {
    const tableBody = document.getElementById('employeeTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-5"><div class="spinner-border spinner-border-sm text-primary me-2"></div> Loading records...</td></tr>`;

    const query = document.getElementById('filterQuery')?.value.trim() || '';
    const department = document.getElementById('filterDept')?.value.trim() || '';
    const designation = document.getElementById('filterDesignation')?.value.trim() || '';
    const min_salary = document.getElementById('filterMinSalary')?.value || '';
    const max_salary = document.getElementById('filterMaxSalary')?.value || '';
    const min_experience = document.getElementById('filterMinExp')?.value || '';
    const max_experience = document.getElementById('filterMaxExp')?.value || '';

    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (department) params.append('department', department);
    if (designation) params.append('designation', designation);
    if (min_salary) params.append('min_salary', min_salary);
    if (max_salary) params.append('max_salary', max_salary);
    if (min_experience) params.append('min_experience', min_experience);
    if (max_experience) params.append('max_experience', max_experience);

    try {
        const res = await fetch(`/employees/search?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch employees');
        const data = await res.json();

        const countLabel = document.getElementById('empCountLabel');
        if (countLabel) countLabel.innerText = data.total;

        if (!data.employees || data.employees.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4"><i class="bi bi-inbox fs-4 d-block mb-2"></i>No employees found matching filter criteria.</td></tr>`;
            return;
        }

        tableBody.innerHTML = data.employees.map(emp => `
            <tr>
                <td class="ps-4 fw-semibold text-body-secondary">#${emp.id}</td>
                <td><div class="fw-bold">${escapeHtml(emp.name)}</div></td>
                <td class="text-body-secondary">${escapeHtml(emp.email)}</td>
                <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill px-3">${escapeHtml(emp.department)}</span></td>
                <td>${escapeHtml(emp.designation)}</td>
                <td class="fw-semibold text-success">$${emp.salary.toLocaleString()}</td>
                <td>${emp.experience} Yrs</td>
                <td class="pe-4 text-end">
                    <button class="btn btn-sm btn-outline-primary rounded-circle me-1" onclick="openEditEmployeeModal(${emp.id}, '${escapeHtml(emp.name)}', '${escapeHtml(emp.email)}', '${escapeHtml(emp.department)}', '${escapeHtml(emp.designation)}', ${emp.salary}, ${emp.experience})" title="Edit">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger rounded-circle" onclick="deleteEmployeeRecord(${emp.id})" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

    } catch (err) {
        tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-4">Error loading data.</td></tr>`;
    }
}

function resetHRFilters() {
    const filterForm = document.getElementById('hrFilterForm');
    if (filterForm) filterForm.reset();
    loadEmployeeTable();
}

function openAddEmployeeModal() {
    const modalTitle = document.getElementById('employeeModalTitle');
    const form = document.getElementById('employeeForm');
    const empIdInput = document.getElementById('empFormId');
    if (modalTitle) modalTitle.innerText = 'Add New Employee';
    if (form) form.reset();
    if (empIdInput) empIdInput.value = '';
}

function openEditEmployeeModal(id, name, email, dept, desig, salary, exp) {
    const modalTitle = document.getElementById('employeeModalTitle');
    if (modalTitle) modalTitle.innerText = 'Edit Employee Record';
    document.getElementById('empFormId').value = id;
    document.getElementById('empFormName').value = name;
    document.getElementById('empFormEmail').value = email;
    document.getElementById('empFormDept').value = dept;
    document.getElementById('empFormDesig').value = desig;
    document.getElementById('empFormSalary').value = salary;
    document.getElementById('empFormExp').value = exp;

    const modalEl = document.getElementById('employeeModal');
    const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    modal.show();
}

async function handleSaveEmployee(e) {
    e.preventDefault();
    const id = document.getElementById('empFormId').value;
    const payload = {
        name: document.getElementById('empFormName').value.trim(),
        email: document.getElementById('empFormEmail').value.trim(),
        department: document.getElementById('empFormDept').value.trim(),
        designation: document.getElementById('empFormDesig').value.trim(),
        salary: parseFloat(document.getElementById('empFormSalary').value),
        experience: parseInt(document.getElementById('empFormExp').value, 10)
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `/employees/${id}` : '/employees/';

    try {
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const err = await res.json();
            alert(`Error saving record: ${err.detail || 'Failed'}`);
            return;
        }

        const modalEl = document.getElementById('employeeModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();

        loadEmployeeTable();
        if (typeof loadDashboardStats === 'function') loadDashboardStats();
    } catch (err) {
        alert('Failed to save employee.');
    }
}

async function deleteEmployeeRecord(id) {
    if (!confirm(`Are you sure you want to delete employee record #${id}?`)) return;

    try {
        const res = await fetch(`/employees/${id}`, { method: 'DELETE' });
        if (res.ok) {
            loadEmployeeTable();
            if (typeof loadDashboardStats === 'function') loadDashboardStats();
        } else {
            alert('Failed to delete employee record.');
        }
    } catch (err) {
        alert('Delete failed.');
    }
}
