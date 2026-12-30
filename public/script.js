
const message = document.getElementById('message');
const authSection = document.getElementById('auth-section');
const dashboard = document.getElementById('dashboard');
const userDetails = document.getElementById('userDetails');

function showMessage(text, success = true) {
    message.textContent = text;
    message.style.color = success ? 'green' : 'red';
}

function showDashboard(user) {
    authSection.classList.add('hidden');
    dashboard.classList.remove('hidden');

    userDetails.textContent =
        `Name: ${user.name} | Email: ${user.email}`;

    message.textContent = '';
}

function showAuthForms() {
    dashboard.classList.add('hidden');
    authSection.classList.remove('hidden');
}

// Signup
document.getElementById('signupForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        name: document.getElementById('signupName').value,
        email: document.getElementById('signupEmail').value,
        password: document.getElementById('signupPassword').value
    };

    try {
        const response = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();
        showMessage(result.message, response.ok);

        if (response.ok) {
            e.target.reset();
        }
    } catch (error) {
        showMessage('Unable to connect to server', false);
    }
});

// Login
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            showDashboard(result.user);
            e.target.reset();
        } else {
            showMessage(result.message, false);
        }
    } catch (error) {
        showMessage('Unable to connect to server', false);
    }
});

// Forgot Password
document.getElementById('forgotForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('forgotEmail').value;

    try {
        const response = await fetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });

        const result = await response.json();
        showMessage(result.message, response.ok);

        if (response.ok) {
            e.target.reset();
        }
    } catch (error) {
        showMessage('Unable to connect to server', false);
    }
});

// Logout
document.getElementById('logoutButton').addEventListener('click', async () => {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });

        const result = await response.json();

        if (response.ok) {
            showAuthForms();
            showMessage(result.message);
        } else {
            showMessage(result.message, false);
        }
    } catch (error) {
        showMessage('Unable to connect to server', false);
    }
});

// Check existing login session
async function checkLogin() {
    try {
        const response = await fetch('/api/auth/me');

        if (response.ok) {
            const result = await response.json();
            showDashboard(result.user);
        }
    } catch (error) {
        showMessage('Unable to connect to server', false);
    }
}

checkLogin();
