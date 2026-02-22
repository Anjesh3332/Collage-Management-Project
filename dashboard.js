// ===== DASHBOARD LOGIC =====

// Get current user from session
function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

// Check authentication
function checkAuth() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    return user;
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    // Display user info
    displayUserInfo(currentUser);
    
    // Show/hide chat based on role
    setupRoleBasedUI(currentUser);
    
    // Setup navigation
    setupNavigation();
    
    // Setup logout
    setupLogout();
    
    // Load dashboard stats
    loadDashboardStats(currentUser);
    
    // Load recent notices
    loadRecentNotices();
});

// Setup role-based UI visibility
function setupRoleBasedUI(user) {
    // Show chat only for students and CRs
    if (user.role === 'student' || user.role === 'cr') {
        const chatLinks = document.querySelectorAll('.student-cr-only');
        chatLinks.forEach(link => {
            link.style.display = 'block';
        });
    }
}

// Display user information
function displayUserInfo(user) {
    document.getElementById('userName').textContent = user.name;
    
    const roleElement = document.getElementById('userRole');
    roleElement.textContent = user.role.toUpperCase();
    
    // Add role-specific styling
    if (user.role === 'teacher') {
        roleElement.style.background = '#3498db';
    } else if (user.role === 'cr') {
        roleElement.style.background = '#e74c3c';
    }
}

// Setup navigation between sections
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all links and sections
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked link
            this.classList.add('active');
            
            // Show corresponding section
            const sectionId = this.getAttribute('data-section');
            const section = document.getElementById(sectionId);
            if (section) {
                section.classList.add('active');
            }
        });
    });
}

// Setup logout functionality
function setupLogout() {
    document.getElementById('logoutBtn').addEventListener('click', function() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    });
}

// Load dashboard statistics

// Load dashboard statistics
function loadDashboardStats(user) {
    const statsGrid = document.getElementById('statsGrid');
    
    // Get data from localStorage
    const notices = JSON.parse(localStorage.getItem('notices')) || [];
    const assignments = JSON.parse(localStorage.getItem('assignments')) || [];
    const polls = JSON.parse(localStorage.getItem('polls')) || [];
    const meetings = JSON.parse(localStorage.getItem('meetings')) || [];
    
    let statsHTML = '';
    
    // Stats for all users - now using Lucide icon names
    statsHTML += createStatCard('megaphone', 'Total Notices', notices.length);
    statsHTML += createStatCard('file-text', 'Assignments', assignments.length);
    statsHTML += createStatCard('bar-chart-2', 'Active Polls', polls.length);
    statsHTML += createStatCard('video', 'Meetings', meetings.length);
    
    statsGrid.innerHTML = statsHTML;
    
    // Re-initialize Lucide icons after updating HTML
    if (window.lucide) {
        lucide.createIcons();
    }
}



// Create stat card HTML
// Create stat card HTML with Lucide icons
function createStatCard(iconName, label, value) {
    return `
        <div class="stat-card">
            <div class="stat-icon">
                <i data-lucide="${iconName}"></i>
            </div>
            <h4>${label}</h4>
            <div class="stat-number">${value}</div>
        </div>
    `;
}
// Load recent notices for dashboard
function loadRecentNotices() {
    const recentNoticesContainer = document.getElementById('recentNotices');
    const notices = JSON.parse(localStorage.getItem('notices')) || [];
    
    // Get latest 3 notices
    const recentNotices = notices.slice(-3).reverse();
    
    if (recentNotices.length === 0) {
        recentNoticesContainer.innerHTML = '<p style="color: #999;">No notices yet.</p>';
        return;
    }
    
    let noticesHTML = '';
    recentNotices.forEach(notice => {
        noticesHTML += `
            <div class="notice-card">
                <div class="notice-header">
                    <div class="notice-title">${notice.title}</div>
                    <span class="notice-category ${notice.category}">${notice.category}</span>
                </div>
                <div class="notice-desc">${notice.description}</div>
                <div class="notice-footer">
                    <span>Posted by: <span class="posted-by">${notice.postedBy}</span></span>
                    <span>${formatDate(notice.date)}</span>
                </div>
            </div>
        `;
    });
    
    recentNoticesContainer.innerHTML = noticesHTML;
}

// Format date helper function
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return date.toLocaleDateString();
    }
}

// Setup reset functionality (only for CR)
function setupResetButton() {
    const currentUser = getCurrentUser();
    const resetBtn = document.getElementById('resetBtn');
    
    // Show reset button only for CR
    if (currentUser && currentUser.role === 'cr') {
        resetBtn.style.display = 'inline-block';
        
        resetBtn.addEventListener('click', function() {
            const confirmed = confirm('⚠️ WARNING: This will delete ALL data including users, messages, notices, assignments, polls, meetings, and events.\n\nAre you absolutely sure?');
            
            if (confirmed) {
                const doubleCheck = confirm('🚨 FINAL WARNING: This action cannot be undone!\n\nClick OK to permanently delete all data.');
                
                if (doubleCheck) {
                    // Clear all localStorage data
                    localStorage.clear();
                    
                    alert('✅ All data has been reset successfully!\n\nYou will now be redirected to the login page.');
                    
                    // Redirect to login
                    window.location.href = 'login.html';
                }
            }
        });
    }
}

// Users Views Button
// Setup view users functionality (only for CR)
function setupViewUsersButton() {
    const currentUser = getCurrentUser();
    const viewUsersBtn = document.getElementById('viewUsersBtn');
    
    // Show view users button only for CR
    if (currentUser && currentUser.role === 'cr') {
        viewUsersBtn.style.display = 'inline-flex';
        
        viewUsersBtn.addEventListener('click', function() {
            openViewUsersModal();
        });
    }
}

// function setupResetButton() {
//     const currentUser = getCurrentUser();
//     const resetBtn = document.getElementById('resetBtn');
    
    // Show reset button only for teachers (you can change this)
    if (currentUser && currentUser.role === 'teacher') {
        resetBtn.style.display = 'inline-block';
        
        resetBtn.addEventListener('click', function() {
            const confirmed = confirm('⚠️ WARNING: This will delete ALL data including users, messages, notices, assignments, polls, meetings, and events.\n\nAre you absolutely sure?');
            
            if (confirmed) {
                const doubleCheck = confirm('🚨 FINAL WARNING: This action cannot be undone!\n\nClick OK to permanently delete all data.');
                
                if (doubleCheck) {
                    // Clear all localStorage data
                    localStorage.clear();
                    
                    alert('✅ All data has been reset successfully!\n\nYou will now be redirected to the login page.');
                    
                    // Redirect to login
                    window.location.href = 'login.html';
                }
            }
        });
    }
// Call this function in DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = checkAuth();
    if (!currentUser) return;
    
    displayUserInfo(currentUser);
    setupRoleBasedUI(currentUser);
    setupNavigation();
    setupLogout();
    setupResetButton(); // ADD THIS LINE
    loadDashboardStats(currentUser);
    loadRecentNotices();
});