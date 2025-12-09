// static/js/auth.js
const AUTH_BACKEND_URL = 'http://127.0.0.1:8000';

document.addEventListener('DOMContentLoaded', function() {
    updateNav();

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', handleLogout);
    }
    const forgotPasswordForm = document.getElementById('forgot-password-form');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    const resetPasswordForm = document.getElementById('reset-password-form');
    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', handleResetPassword);
    }
});

function updateNav() {
    const token = localStorage.getItem('accessToken');
    const historyLink = document.getElementById('history-link');
    const logoutLink = document.getElementById('logout-link');
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');

    if (token) {
        historyLink.classList.remove('hidden');
        logoutLink.classList.remove('hidden');
        loginLink.classList.add('hidden');
        registerLink.classList.add('hidden');
    } else {
        historyLink.classList.add('hidden');
        logoutLink.classList.add('hidden');
        loginLink.classList.remove('hidden');
        registerLink.classList.remove('hidden');
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();
    const email = e.target.email.value;
    const messageEl = document.getElementById('forgot-password-message');
    
    try {
        messageEl.textContent = "Sending email...";
        const response = await fetch(`${AUTH_BACKEND_URL}/password-recovery/${email}`, {
            method: 'POST',
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.detail || 'Failed to send email.');
        }

        messageEl.textContent = 'If an account with that email exists, a password reset link has been sent.';
        messageEl.style.color = 'green';
    } catch (error) {
        messageEl.textContent = error.message;
        messageEl.style.color = 'red';
    }
}

async function handleResetPassword(e) {
    e.preventDefault();
    const newPassword = e.target.new_password.value;
    const messageEl = document.getElementById('reset-password-message');
    
    // Get the token from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('token');

    if (!token) {
        messageEl.textContent = 'Invalid or missing reset token.';
        messageEl.style.color = 'red';
        return;
    }
    
    try {
        const response = await fetch(`${AUTH_BACKEND_URL}/reset-password/?token=${token}&new_password=${encodeURIComponent(newPassword)}`, {
            method: 'POST',
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'Password reset failed.');
        }

        messageEl.textContent = 'Password has been reset successfully! You can now log in.';
        messageEl.style.color = 'green';
        
        setTimeout(() => { window.location.href = '/login'; }, 3000);

    } catch (error) {
        messageEl.textContent = error.message;
        messageEl.style.color = 'red';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const username = e.target.username.value;
    const password = e.target.password.value;
    const errorEl = document.getElementById('login-error');

    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    try {
        const response = await fetch(`${AUTH_BACKEND_URL}/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Login failed');
        }

        const data = await response.json();
        localStorage.setItem('accessToken', data.access_token);
        window.location.href = '/'; // Redirect to home page
    } catch (error) {
        errorEl.textContent = error.message;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = e.target.name.value; // <-- ADD THIS
    const email = e.target.email.value;
    const username = e.target.username.value;
    const password = e.target.password.value;
    const errorEl = document.getElementById('register-error');

    try {
        const response = await fetch(`${AUTH_BACKEND_URL}/users/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, username, password }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Registration failed');
        }
        
        // Automatically log in after successful registration
        await handleLogin(e);

    } catch (error) {
        errorEl.textContent = error.message;
    }
}

function handleLogout(e) {
    e.preventDefault();
    localStorage.removeItem('accessToken');
    window.location.href = '/login';
}