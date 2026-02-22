// ===== MEETINGS MODULE =====

// Initialize meetings module
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Show add button only for teachers and CRs
    if (currentUser.role === 'teacher' || currentUser.role === 'cr') {
        document.getElementById('meetingActions').innerHTML = 
            '<button id="addMeetingBtn">➕ Schedule Meeting</button>';
        
        // Setup add meeting functionality
        document.getElementById('addMeetingBtn').addEventListener('click', openAddMeetingModal);
    }
    
    // Setup meeting mode toggle
    setupMeetingModeToggle();
    
    // Setup add meeting form
    setupAddMeetingForm();
    
    // Load and display meetings
    loadMeetings();
});

// Open add meeting modal
function openAddMeetingModal() {
    const modal = document.getElementById('addMeetingModal');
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

// Setup meeting mode toggle (show/hide link field)
function setupMeetingModeToggle() {
    const modeSelect = document.getElementById('meetingMode');
    const linkGroup = document.getElementById('meetingLinkGroup');
    const linkInput = document.getElementById('meetingLink');
    
    if (!modeSelect || !linkGroup) return;
    
    modeSelect.addEventListener('change', function() {
        if (this.value === 'online') {
            linkGroup.style.display = 'block';
            linkInput.required = true;
        } else {
            linkGroup.style.display = 'none';
            linkInput.required = false;
        }
    });
}

// Setup add meeting form submission
function setupAddMeetingForm() {
    const form = document.getElementById('addMeetingForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentUser = getCurrentUser();
        const topic = document.getElementById('meetingTopic').value.trim();
        const date = document.getElementById('meetingDate').value;
        const time = document.getElementById('meetingTime').value;
        const mode = document.getElementById('meetingMode').value;
        const link = document.getElementById('meetingLink').value.trim();
        
        if (!topic || !date || !time || !mode) {
            alert('Please fill all required fields!');
            return;
        }
        
        if (mode === 'online' && !link) {
            alert('Please provide meeting link for online meetings!');
            return;
        }
        
        // Create meeting object
        const meeting = {
            id: Date.now().toString(),
            topic: topic,
            date: date,
            time: time,
            mode: mode,
            link: mode === 'online' ? link : null,
            createdBy: currentUser.name,
            createdByRole: currentUser.role,
            createdAt: new Date().toISOString(),
            userId: currentUser.id
        };
        
        // Save meeting
        const meetings = JSON.parse(localStorage.getItem('meetings')) || [];
        meetings.push(meeting);
        localStorage.setItem('meetings', JSON.stringify(meetings));
        
        // Close modal and reset form
        document.getElementById('addMeetingModal').classList.remove('active');
        form.reset();
        document.getElementById('meetingLinkGroup').style.display = 'none';
        
        // Reload meetings
        loadMeetings();
        
        // Update dashboard stats
        loadDashboardStats(currentUser);
    });
}

// Load and display meetings
function loadMeetings() {
    const meetingsContainer = document.getElementById('meetingsList');
    const meetings = JSON.parse(localStorage.getItem('meetings')) || [];
    
    if (meetings.length === 0) {
        meetingsContainer.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">No meetings scheduled.</p>';
        return;
    }
    
    // Sort by date and time (upcoming first)
    meetings.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`);
        const dateB = new Date(`${b.date} ${b.time}`);
        return dateA - dateB;
    });
    
    let meetingsHTML = '';
    meetings.forEach(meeting => {
        meetingsHTML += createMeetingCard(meeting);
    });
    
    meetingsContainer.innerHTML = meetingsHTML;
}

// Create meeting card HTML
function createMeetingCard(meeting) {
    const meetingDateTime = new Date(`${meeting.date} ${meeting.time}`);
    const now = new Date();
    const isPast = meetingDateTime < now;
    
    return `
        <div class="meeting-card" style="${isPast ? 'opacity: 0.6;' : ''}">
            <div class="meeting-header">
                <div class="meeting-title">${meeting.topic}</div>
                <span class="meeting-mode ${meeting.mode}">${meeting.mode.toUpperCase()}</span>
            </div>
            <div class="meeting-details">
                <p><strong>📅 Date:</strong> ${formatMeetingDate(meeting.date)}</p>
                <p><strong>🕐 Time:</strong> ${formatMeetingTime(meeting.time)}</p>
                ${meeting.link ? `<p><strong>🔗 Link:</strong> <a href="${meeting.link}" target="_blank" class="meeting-link">${meeting.link}</a></p>` : ''}
                ${isPast ? '<p style="color: #e74c3c; font-weight: 600;">⚠️ This meeting has passed</p>' : ''}
            </div>
            <div class="meeting-footer">
                <span>Scheduled by: <span class="posted-by">${meeting.createdBy} (${meeting.createdByRole.toUpperCase()})</span></span>
            </div>
        </div>
    `;
}

// Format meeting date
function formatMeetingDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
    };
    return date.toLocaleDateString('en-US', options);
}

// Format meeting time
function formatMeetingTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}