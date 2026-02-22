// ===== NOTICES MODULE =====

let currentFilter = 'all';

// Initialize notices module
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Show add button only for teachers and CRs
    if (currentUser.role === 'teacher' || currentUser.role === 'cr') {
        document.getElementById('noticeActions').innerHTML = 
            '<button id="addNoticeBtn">➕ Add Notice</button>';
        
        // Setup add notice functionality
        document.getElementById('addNoticeBtn').addEventListener('click', openAddNoticeModal);
    }
    
    // Setup notice filters
    setupNoticeFilters();
    
    // Setup add notice form
    setupAddNoticeForm();
    
    // Load and display notices
    loadNotices();
});

// Setup notice filter buttons
function setupNoticeFilters() {
    const filterButtons = document.querySelectorAll('.filters .filter-btn');
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Set current filter
            currentFilter = this.getAttribute('data-filter');
            
            // Reload notices with filter
            loadNotices();
        });
    });
}

// Open add notice modal
function openAddNoticeModal() {
    const modal = document.getElementById('addNoticeModal');
    modal.classList.add('active');
    
    // Setup close button
    const closeBtn = modal.querySelector('.close');
    closeBtn.onclick = function() {
        modal.classList.remove('active');
    };
    
    // Close on outside click
    window.onclick = function(event) {
        if (event.target === modal) {
            modal.classList.remove('active');
        }
    };
}

// Setup add notice form submission
function setupAddNoticeForm() {
    const form = document.getElementById('addNoticeForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentUser = getCurrentUser();
        const title = document.getElementById('noticeTitle').value.trim();
        const description = document.getElementById('noticeDesc').value.trim();
        const category = document.getElementById('noticeCategory').value;
        
        if (!title || !description) {
            alert('Please fill all fields!');
            return;
        }
        
        // Create notice object
        const notice = {
            id: Date.now().toString(),
            title: title,
            description: description,
            category: category,
            postedBy: currentUser.name,
            postedByRole: currentUser.role,
            date: new Date().toISOString(),
            userId: currentUser.id
        };
        
        // Save notice
        const notices = JSON.parse(localStorage.getItem('notices')) || [];
        notices.push(notice);
        localStorage.setItem('notices', JSON.stringify(notices));
        
        // Close modal and reset form
        document.getElementById('addNoticeModal').classList.remove('active');
        form.reset();
        
        // Reload notices
        loadNotices();
        
        // Update dashboard stats
        loadDashboardStats(currentUser);
    });
}

// Load and display notices
function loadNotices() {
    const noticesContainer = document.getElementById('noticesList');
    let notices = JSON.parse(localStorage.getItem('notices')) || [];
    
    // Apply filters
    const filteredNotices = filterNotices(notices);
    
    if (filteredNotices.length === 0) {
        noticesContainer.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">No notices found.</p>';
        return;
    }
    
    // Sort by date (newest first)
    filteredNotices.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    let noticesHTML = '';
    filteredNotices.forEach(notice => {
        noticesHTML += createNoticeCard(notice);
    });
    
    noticesContainer.innerHTML = noticesHTML;
}

// Filter notices based on current filter
function filterNotices(notices) {
    const today = new Date().toDateString();
    
    switch(currentFilter) {
        case 'today':
            return notices.filter(n => new Date(n.date).toDateString() === today);
        case 'teacher':
            return notices.filter(n => n.postedByRole === 'teacher');
        case 'cr':
            return notices.filter(n => n.postedByRole === 'cr');
        default:
            return notices;
    }
}

// Create notice card HTML
function createNoticeCard(notice) {
    return `
        <div class="notice-card">
            <div class="notice-header">
                <div class="notice-title">${notice.title}</div>
                <span class="notice-category ${notice.category}">${notice.category}</span>
            </div>
            <div class="notice-desc">${notice.description}</div>
            <div class="notice-footer">
                <span>Posted by: <span class="posted-by">${notice.postedBy} (${notice.postedByRole.toUpperCase()})</span></span>
                <span>${formatDate(notice.date)}</span>
            </div>
        </div>
    `;
}