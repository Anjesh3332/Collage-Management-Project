// ===== AUTHENTICATION LOGIC =====

// Initialize users array in localStorage if not exists
function initializeStorage() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
}

// Get all users from localStorage
function getUsers() {
    return JSON.parse(localStorage.getItem('users')) || [];
}

// Save users to localStorage
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show error message
function showError(message) {
    const errorMsg = document.getElementById('errorMsg');
    if (errorMsg) {
        errorMsg.textContent = message;
        errorMsg.style.display = 'block';
        setTimeout(() => {
            errorMsg.style.display = 'none';
        }, 5000);
    }
}

// Show success message
function showSuccess(message) {
    const successMsg = document.getElementById('successMsg');
    if (successMsg) {
        successMsg.textContent = message;
        successMsg.style.display = 'block';
        setTimeout(() => {
            successMsg.style.display = 'none';
        }, 3000);
    }
}

// ===== REGISTRATION LOGIC =====
if (document.getElementById('registerForm')) {
    initializeStorage();
    
    document.getElementById('registerForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        const role = document.getElementById('role').value;
        
        // Validation
        if (!name || !email || !password || !role) {
            showError('All fields are required!');
            return;
        }
        
        if (!isValidEmail(email)) {
            showError('Please enter a valid email address!');
            return;
        }
        
        if (password.length < 6) {
            showError('Password must be at least 6 characters long!');
            return;
        }
        
        // Check if user already exists
        const users = getUsers();
        const existingUser = users.find(u => u.email === email);
        
        if (existingUser) {
            showError('Email already registered! Please login.');
            return;
        }
        
        // Create new user object
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password,
            role: role,
            createdAt: new Date().toISOString()
        };
        
        // Save user
        users.push(newUser);
        saveUsers(users);
        
        showSuccess('Registration successful! Redirecting to login...');
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    });
}

// ===== LOGIN LOGIC =====
if (document.getElementById('loginForm')) {
    initializeStorage();
    
    // Check if user is already logged in
    const currentUser = localStorage.getItem('currentUser');
    if (currentUser) {
        window.location.href = 'dashboard.html';
    }
    
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim().toLowerCase();
        const password = document.getElementById('password').value;
        
        // Validation
        if (!email || !password) {
            showError('Please enter both email and password!');
            return;
        }
        
        if (!isValidEmail(email)) {
            showError('Please enter a valid email address!');
            return;
        }
        
        // Check credentials
        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            showError('Invalid email or password!');
            return;
        }
        
        // Save current user session (without password for security)
        const userSession = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };
        
        localStorage.setItem('currentUser', JSON.stringify(userSession));
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    });
}