let sessionToken = localStorage.getItem('auth_token');

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkAuthSession();
});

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

function checkAuthSession() {
    sessionToken = localStorage.getItem('auth_token');
    if (!sessionToken) {
        showAuthScreen();
    } else {
        showMainAppScreen();
    }
}

function showAuthScreen() {
    const authView = document.getElementById('authView');
    const mainAppView = document.getElementById('mainAppView');
    if (authView) authView.classList.remove('d-none');
    if (mainAppView) mainAppView.classList.add('d-none');
}

function showMainAppScreen() {
    const authView = document.getElementById('authView');
    const mainAppView = document.getElementById('mainAppView');
    if (authView) authView.classList.add('d-none');
    if (mainAppView) mainAppView.classList.remove('d-none');
    
    if (typeof loadDashboardStats === 'function') loadDashboardStats();
    if (typeof loadEmployeeTable === 'function') loadEmployeeTable();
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

function handleLogout() {
    localStorage.removeItem('auth_token');
    sessionToken = null;
    showAuthScreen();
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
