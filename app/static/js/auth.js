document.addEventListener('DOMContentLoaded', () => {
    setupAuthListeners();
});

function setupAuthListeners() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const alertBox = document.getElementById('authAlert');
            alertBox.classList.add('d-none');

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
                    alertBox.innerText = data.detail || 'Login failed.';
                    alertBox.classList.remove('d-none');
                    return;
                }

                localStorage.setItem('auth_token', data.token);
                sessionToken = data.token;
                
                const userNameBadge = document.getElementById('userNameBadge');
                if (userNameBadge && data.user) {
                    userNameBadge.innerText = data.user.full_name;
                }

                showMainAppScreen();

            } catch (err) {
                alertBox.innerText = 'Server error during login.';
                alertBox.classList.remove('d-none');
            }
        });
    }
}

function fillDemoCredentials() {
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    if (emailInput) emailInput.value = 'hr.admin@company.com';
    if (passwordInput) passwordInput.value = 'hr.admin@123';
}
