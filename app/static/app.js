// HR AI Assistant & Authentication JavaScript Application

let currentUser = null;
let authToken = localStorage.getItem('access_token');

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkAuthSession();
    setupEventListeners();
});

// Theme Management
function initTheme() {
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const currentTheme = localStorage.getItem('theme') || 'dark';

    document.documentElement.setAttribute('data-bs-theme', currentTheme);
    updateThemeIcon(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const nextTheme = document.documentElement.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-bs-theme', nextTheme);
            localStorage.setItem('theme', nextTheme);
            updateThemeIcon(nextTheme);
        });
    }
}

function updateThemeIcon(theme) {
    const themeIcon = document.getElementById('themeIcon');
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun-fill';
    }
}

// -------------------------------------------------------------
// AUTHENTICATION MANAGEMENT
// -------------------------------------------------------------
async function checkAuthSession() {
    authToken = localStorage.getItem('access_token');
    if (!authToken) {
        showAuthScreen();
        return;
    }

    try {
        const res = await fetch('/auth/me', {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        if (res.ok) {
            currentUser = await res.json();
            showMainAppScreen();
        } else {
            handleLogout();
        }
    } catch (err) {
        console.error('Session verification error:', err);
        showAuthScreen();
    }
}

function showAuthScreen() {
    document.getElementById('authView').classList.remove('d-none');
    document.getElementById('mainAppView').classList.add('d-none');
}

function showMainAppScreen() {
    document.getElementById('authView').classList.add('d-none');
    document.getElementById('mainAppView').classList.remove('d-none');

    // Update User Profile Navigation
    if (currentUser) {
        const initials = currentUser.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
        document.getElementById('userAvatar').innerText = initials || 'HR';
        document.getElementById('userNameLabel').innerText = currentUser.full_name;
        document.getElementById('userRoleLabel').innerText = currentUser.role || 'HR Specialist';
        document.getElementById('dropdownUserName').innerText = currentUser.full_name;
        document.getElementById('dropdownUserEmail').innerText = currentUser.email;
    }

    loadDashboardStats();
    loadEmployeeTable();
}

function handleLogout() {
    localStorage.removeItem('access_token');
    authToken = null;
    currentUser = null;
    showAuthScreen();
}

function togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'bi bi-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'bi bi-eye';
    }
}

function fillDemoCredentials() {
    document.getElementById('loginEmail').value = 'hr.admin@company.com';
    document.getElementById('loginPassword').value = 'admin@123';
}

function showAuthAlert(msg) {
    const alertBox = document.getElementById('authAlert');
    alertBox.innerText = msg;
    alertBox.classList.remove('d-none');
}

function hideAuthAlert() {
    const alertBox = document.getElementById('authAlert');
    alertBox.classList.add('d-none');
}

// -------------------------------------------------------------
// EVENT LISTENERS
// -------------------------------------------------------------
function setupEventListeners() {
    // Login Form Submit
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideAuthAlert();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;

            try {
                const res = await fetch('/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();
                if (!res.ok) {
                    showAuthAlert(data.detail || 'Login failed.');
                    return;
                }
                localStorage.setItem('access_token', data.access_token);
                currentUser = data.user;
                showMainAppScreen();
            } catch (err) {
                showAuthAlert('Server error during login.');
            }
        });
    }

    // Register Form Submit
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            hideAuthAlert();
            const full_name = document.getElementById('regFullName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;

            try {
                const res = await fetch('/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ full_name, email, role: "HR Specialist", password })
                });
                const data = await res.json();
                if (!res.ok) {
                    showAuthAlert(data.detail || 'Registration failed.');
                    return;
                }
                // Auto login after successful registration
                const loginRes = await fetch('/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const loginData = await loginRes.json();
                if (loginRes.ok) {
                    localStorage.setItem('access_token', loginData.access_token);
                    currentUser = loginData.user;
                    showMainAppScreen();
                } else {
                    alert('Registration successful! Please log in.');
                    const loginTab = new bootstrap.Tab(document.getElementById('login-tab'));
                    loginTab.show();
                }
            } catch (err) {
                showAuthAlert('Server error during registration.');
            }
        });
    }

    // HR Filter Form
    const hrFilterForm = document.getElementById('hrFilterForm');
    if (hrFilterForm) {
        hrFilterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            loadEmployeeTable();
        });
    }

    // Employee Add/Edit Form
    const employeeForm = document.getElementById('employeeForm');
    if (employeeForm) {
        employeeForm.addEventListener('submit', handleSaveEmployee);
    }

    // Chat Form
    const chatForm = document.getElementById('chatForm');
    if (chatForm) {
        chatForm.addEventListener('submit', handleSendChatMessage);
    }
}

// Helper headers for API requests
function getAuthHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
}

// -------------------------------------------------------------
// HR DASHBOARD & STATS
// -------------------------------------------------------------
async function loadDashboardStats() {
    try {
        const res = await fetch('/employees/stats', { headers: getAuthHeaders() });
        if (!res.ok) return;
        const stats = await res.json();

        document.getElementById('statTotalEmployees').innerText = stats.total_employees || 0;
        document.getElementById('statAvgSalary').innerText = `$${(stats.avg_salary || 0).toLocaleString()}`;
        document.getElementById('statAvgExp').innerText = `${stats.avg_experience || 0} Yrs`;

        const depts = stats.department_distribution || {};
        const deptKeys = Object.keys(depts);
        document.getElementById('statDeptCount').innerText = deptKeys.length;

        const container = document.getElementById('deptDistributionList');
        if (deptKeys.length === 0) {
            container.innerHTML = `<div class="text-center text-muted py-3">No departments found.</div>`;
            return;
        }

        const maxCount = Math.max(...Object.values(depts), 1);
        container.innerHTML = deptKeys.map(dept => {
            const count = depts[dept];
            const pct = Math.round((count / maxCount) * 100);
            return `
                <div>
                    <div class="d-flex justify-content-between small fw-semibold mb-1">
                        <span>${dept}</span>
                        <span>${count} employee${count > 1 ? 's' : ''}</span>
                    </div>
                    <div class="progress rounded-pill" style="height: 8px;">
                        <div class="progress-bar bg-primary rounded-pill" role="progressbar" style="width: ${pct}%;"></div>
                    </div>
                </div>
            `;
        }).join('');

    } catch (err) {
        console.error('Failed to load stats:', err);
    }
}

// -------------------------------------------------------------
// EMPLOYEE DIRECTORY & SEARCH
// -------------------------------------------------------------
async function loadEmployeeTable() {
    const tableBody = document.getElementById('employeeTableBody');
    tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-5"><div class="spinner-border spinner-border-sm text-primary me-2"></div> Loading records...</td></tr>`;

    const query = document.getElementById('filterQuery').value.trim();
    const department = document.getElementById('filterDept').value.trim();
    const designation = document.getElementById('filterDesignation').value.trim();
    const min_salary = document.getElementById('filterMinSalary').value;
    const max_salary = document.getElementById('filterMaxSalary').value;
    const min_experience = document.getElementById('filterMinExp').value;
    const max_experience = document.getElementById('filterMaxExp').value;

    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (department) params.append('department', department);
    if (designation) params.append('designation', designation);
    if (min_salary) params.append('min_salary', min_salary);
    if (max_salary) params.append('max_salary', max_salary);
    if (min_experience) params.append('min_experience', min_experience);
    if (max_experience) params.append('max_experience', max_experience);

    try {
        const res = await fetch(`/employees/search?${params.toString()}`, { headers: getAuthHeaders() });
        if (!res.ok) throw new Error('Failed to fetch employees');
        const data = await res.json();

        document.getElementById('empCountLabel').innerText = data.total;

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
        console.error('Error loading employees:', err);
        tableBody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-4">Error loading data.</td></tr>`;
    }
}

function resetHRFilters() {
    document.getElementById('hrFilterForm').reset();
    loadEmployeeTable();
}

// -------------------------------------------------------------
// ADD / EDIT / DELETE EMPLOYEE
// -------------------------------------------------------------
function openAddEmployeeModal() {
    document.getElementById('employeeModalTitle').innerText = 'Add New Employee';
    document.getElementById('employeeForm').reset();
    document.getElementById('empFormId').value = '';
}

function openEditEmployeeModal(id, name, email, dept, desig, salary, exp) {
    document.getElementById('employeeModalTitle').innerText = 'Edit Employee Record';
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
            headers: getAuthHeaders(),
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
        loadDashboardStats();
    } catch (err) {
        console.error('Save employee failed:', err);
        alert('Failed to save employee.');
    }
}

async function deleteEmployeeRecord(id) {
    if (!confirm(`Are you sure you want to delete employee record #${id}?`)) return;

    try {
        const res = await fetch(`/employees/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
        if (res.ok) {
            loadEmployeeTable();
            loadDashboardStats();
        } else {
            alert('Failed to delete employee record.');
        }
    } catch (err) {
        console.error('Delete failed:', err);
    }
}

// -------------------------------------------------------------
// AI CHAT ASSISTANT
// -------------------------------------------------------------
function sendSampleQuery(queryText) {
    document.getElementById('chatInput').value = queryText;
    const chatTabBtn = document.getElementById('tab-chat-btn');
    const tab = new bootstrap.Tab(chatTabBtn);
    tab.show();
    document.getElementById('chatForm').requestSubmit();
}

async function handleSendChatMessage(e) {
    e.preventDefault();
    const input = document.getElementById('chatInput');
    const question = input.value.trim();
    if (!question) return;

    appendUserMessage(question);
    input.value = '';

    const typingId = appendTypingIndicator();

    try {
        const res = await fetch('/chat/', {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ question: question })
        });

        removeMessage(typingId);

        if (!res.ok) {
            appendAssistantMessage("Sorry, an error occurred while processing your request.", "error", []);
            return;
        }

        const data = await res.json();
        appendAssistantMessage(data.answer, data.type, data.sources, data.generated_sql);

    } catch (err) {
        removeMessage(typingId);
        appendAssistantMessage("Could not connect to backend server.", "error", []);
    }
}

function appendUserMessage(text) {
    const chatMessages = document.getElementById('chatMessages');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'd-flex justify-content-end mb-4';
    msgDiv.innerHTML = `
        <div class="user-bubble p-3 max-mw-80 shadow-sm">
            <p class="mb-0">${escapeHtml(text)}</p>
        </div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const id = 'typing-' + Date.now();
    const msgDiv = document.createElement('div');
    msgDiv.id = id;
    msgDiv.className = 'd-flex gap-3 mb-4';
    msgDiv.innerHTML = `
        <div class="avatar bg-primary text-white rounded-circle p-2 d-flex align-items-center justify-content-center" style="width:40px; height:40px;">
            <i class="bi bi-robot"></i>
        </div>
        <div class="bot-bubble p-3 max-mw-80">
            <div class="typing-indicator d-flex gap-1 py-1">
                <span></span><span></span><span></span>
            </div>
        </div>
    `;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return id;
}

function removeMessage(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

function appendAssistantMessage(answerText, type, sources = [], generatedSql = '') {
    const chatMessages = document.getElementById('chatMessages');
    const msgDiv = document.createElement('div');
    msgDiv.className = 'd-flex gap-3 mb-4';

    let badgeClass = 'bg-secondary';
    let badgeText = type ? type.toUpperCase() : 'ASSISTANT';
    if (type === 'employee') { badgeClass = 'bg-primary'; badgeText = 'EMPLOYEE DB'; }
    else if (type === 'policy') { badgeClass = 'bg-info text-dark'; badgeText = 'POLICY RAG'; }
    else if (type === 'hybrid') { badgeClass = 'bg-success'; badgeText = 'HYBRID AI'; }

    const formattedHtml = typeof marked !== 'undefined' ? marked.parse(answerText) : escapeHtml(answerText);

    let sourcesHtml = '';
    if (sources && sources.length > 0) {
        sourcesHtml = `
            <div class="mt-3 pt-2 border-top">
                <div class="small fw-bold text-info mb-2"><i class="bi bi-file-earmark-text me-1"></i> Verified Sources:</div>
                <div class="d-flex flex-wrap gap-2">
                    ${sources.map(s => `
                        <div class="source-card rounded-3 p-2 small">
                            <i class="bi bi-file-pdf text-danger me-1"></i> <strong>${escapeHtml(s.source)}</strong> (Page ${s.page})
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    let sqlHtml = '';
    if (generatedSql) {
        sqlHtml = `
            <div class="mt-2">
                <details>
                    <summary class="small text-body-secondary text-decoration-none" style="cursor:pointer;"><i class="bi bi-code-square me-1"></i> View Executed SQL</summary>
                    <pre class="bg-dark text-light p-2 rounded-3 small mt-1 mb-0"><code>${escapeHtml(generatedSql)}</code></pre>
                </details>
            </div>
        `;
    }

    msgDiv.innerHTML = `
        <div class="avatar bg-primary text-white rounded-circle p-2 d-flex align-items-center justify-content-center flex-shrink-0" style="width:40px; height:40px;">
            <i class="bi bi-robot"></i>
        </div>
        <div class="bot-bubble p-3 max-mw-80">
            <div class="d-flex align-items-center gap-2 mb-2">
                <span class="badge ${badgeClass} rounded-pill">${badgeText}</span>
            </div>
            <div class="markdown-body mb-0">
                ${formattedHtml}
            </div>
            ${sqlHtml}
            ${sourcesHtml}
        </div>
    `;

    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function clearChatHistory() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="d-flex gap-3 mb-4">
            <div class="avatar bg-primary text-white rounded-circle p-2 d-flex align-items-center justify-content-center" style="width:40px; height:40px;">
                <i class="bi bi-robot"></i>
            </div>
            <div class="message-content bg-body-tertiary p-3 rounded-4 border max-mw-80">
                <p class="mb-0">Chat history cleared. How can I assist you today?</p>
            </div>
        </div>
    `;
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
