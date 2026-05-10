document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    // Sign Up Logic
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const fullName = document.getElementById('fullname').value;
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            const users = JSON.parse(localStorage.getItem('astro_users') || '[]');
            
            if (users.find(u => u.username === username || u.email === email)) {
                alert('Cosmic ID or Email already exists!');
                return;
            }

            const newUser = {
                fullName,
                username,
                email,
                password,
                xp: 0,
                level: 1,
                coins: 100,
                accuracy: 100,
                quizzesPlayed: 0,
                unlockedLevels: [1],
                badges: []
            };

            users.push(newUser);
            localStorage.setItem('astro_users', JSON.stringify(users));
            localStorage.setItem('astro_current_user', JSON.stringify(newUser));

            alert('Profile Created! Welcome aboard, ' + fullName);
            window.location.href = 'dashboard.html';
        });
    }

    // Login Logic
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const identifier = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            const users = JSON.parse(localStorage.getItem('astro_users') || '[]');
            const user = users.find(u => (u.username === identifier || u.email === identifier) && u.password === password);

            if (user) {
                localStorage.setItem('astro_current_user', JSON.stringify(user));
                window.location.href = 'dashboard.html';
            } else {
                alert('Invalid Credentials! Check your galactic coordinates.');
            }
        });
    }
});

// Helper to get current user
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('astro_current_user'));
}

// Check if logged in
function checkAuth() {
    if (!localStorage.getItem('astro_current_user')) {
        window.location.href = 'login.html';
    }
}
