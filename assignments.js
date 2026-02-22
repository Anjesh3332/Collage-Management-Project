// ===== ASSIGNMENTS MODULE =====

// Initialize assignments module
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Show add button only for teachers and CRs
    if (currentUser.role === 'teacher' || currentUser.role === 'cr') {
        document.getElementById('assignmentActions').innerHTML = 
            '<button id="addAssignmentBtn">➕ Add Assignment</button>';
        
        // Setup add assignment functionality
        document.getElementById('addAssignmentBtn').addEventListener('click', openAddAssignmentModal);
    }
    
    // Setup add assignment form
    setupAddAssignmentForm();
    
    // Load and display assignments
    loadAssignments();
});

// Open add assignment modal
function openAddAssignmentModal() {
    const modal = document.getElementById('addAssignmentModal');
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

// Setup add assignment form submission
function setupAddAssignmentForm() {
    const form = document.getElementById('addAssignmentForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentUser = getCurrentUser();
        const title = document.getElementById('assignmentTitle').value.trim();
        const subject = document.getElementById('assignmentSubject').value.trim();
        const deadline = document.getElementById('assignmentDeadline').value;
        const instructions = document.getElementById('assignmentInstructions').value.trim();
        
        if (!title || !subject || !deadline || !instructions) {
            alert('Please fill all fields!');
            return;
        }
        
        // Create assignment object
        const assignment = {
            id: Date.now().toString(),
            title: title,
            subject: subject,
            deadline: deadline,
            instructions: instructions,
            createdBy: currentUser.name,
            createdByRole: currentUser.role,
            createdAt: new Date().toISOString(),
            userId: currentUser.id
        };
        
        // Save assignment
        const assignments = JSON.parse(localStorage.getItem('assignments')) || [];
        assignments.push(assignment);
        localStorage.setItem('assignments', JSON.stringify(assignments));
        
        // Close modal and reset form
        document.getElementById('addAssignmentModal').classList.remove('active');
        form.reset();
        
        // Reload assignments
        loadAssignments();
        
        // Update dashboard stats
        loadDashboardStats(currentUser);
    });
}

// Load and display assignments
function loadAssignments() {
    const assignmentsContainer = document.getElementById('assignmentsList');
    const assignments = JSON.parse(localStorage.getItem('assignments')) || [];
    
    if (assignments.length === 0) {
        assignmentsContainer.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">No assignments yet.</p>';
        return;
    }
    
    // Sort by deadline (upcoming first)
    assignments.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    
    let assignmentsHTML = '';
    assignments.forEach(assignment => {
        assignmentsHTML += createAssignmentCard(assignment);
    });
    
    assignmentsContainer.innerHTML = assignmentsHTML;
}

// Create assignment card HTML
function createAssignmentCard(assignment) {
    const deadlineDate = new Date(assignment.deadline);
    const now = new Date();
    const isOverdue = deadlineDate < now;
    
    return `
        <div class="assignment-card">
            <div class="assignment-header">
                <div class="assignment-title">${assignment.title}</div>
                <span class="assignment-subject">${assignment.subject}</span>
            </div>
            <div class="assignment-instructions">${assignment.instructions}</div>
            <div class="assignment-footer">
                <span>Created by: <span class="posted-by">${assignment.createdBy} (${assignment.createdByRole.toUpperCase()})</span></span>
                <span class="deadline" style="color: ${isOverdue ? '#e74c3c' : '#27ae60'};">
                    ${isOverdue ? '⚠️ Overdue' : '📅'} ${formatDeadline(assignment.deadline)}
                </span>
            </div>
        </div>
    `;
}

// Format deadline
function formatDeadline(deadlineString) {
    const deadline = new Date(deadlineString);
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return deadline.toLocaleDateString('en-US', options);
}