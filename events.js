// ===== EVENTS MODULE =====

// Initialize events module
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Show add button only for teachers and CRs (admin-like roles)
    if (currentUser.role === 'teacher' || currentUser.role === 'cr') {
        document.getElementById('eventActions').innerHTML = 
            '<button id="addEventBtn">➕ Add Event</button>';
        
        // Setup add event functionality
        document.getElementById('addEventBtn').addEventListener('click', openAddEventModal);
    }
    
    // Setup add event form
    setupAddEventForm();
    
    // Load and display events
    loadEvents();
});

// Open add event modal
function openAddEventModal() {
    const modal = document.getElementById('addEventModal');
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

// Setup add event form submission
function setupAddEventForm() {
    const form = document.getElementById('addEventForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentUser = getCurrentUser();
        const name = document.getElementById('eventName').value.trim();
        const date = document.getElementById('eventDate').value;
        const description = document.getElementById('eventDesc').value.trim();
        const venue = document.getElementById('eventVenue').value.trim();
        
        if (!name || !date || !description || !venue) {
            alert('Please fill all fields!');
            return;
        }
        
        // Create event object
        const event = {
            id: Date.now().toString(),
            name: name,
            date: date,
            description: description,
            venue: venue,
            createdBy: currentUser.name,
            createdByRole: currentUser.role,
            createdAt: new Date().toISOString(),
            userId: currentUser.id
        };
        
        // Save event
        const events = JSON.parse(localStorage.getItem('events')) || [];
        events.push(event);
        localStorage.setItem('events', JSON.stringify(events));
        
        // Close modal and reset form
        document.getElementById('addEventModal').classList.remove('active');
        form.reset();
        
        // Reload events
        loadEvents();
    });
}

// Load and display events
function loadEvents() {
    const eventsContainer = document.getElementById('eventsList');
    const events = JSON.parse(localStorage.getItem('events')) || [];
    
    if (events.length === 0) {
        eventsContainer.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">No events scheduled.</p>';
        return;
    }
    
    // Sort by date (upcoming first)
    events.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let eventsHTML = '';
    events.forEach(event => {
        eventsHTML += createEventCard(event);
    });
    
    eventsContainer.innerHTML = eventsHTML;
}

// Create event card HTML
function createEventCard(event) {
    const eventDate = new Date(event.date);
    const now = new Date();
    const isPast = eventDate < now;
    
    return `
        <div class="event-card" style="${isPast ? 'opacity: 0.6; border-left-color: #95a5a6;' : 'border-left-color: #e74c3c;'}">
            <div class="event-header">
                <div class="event-title">🎉 ${event.name}</div>
            </div>
            <div class="event-desc">${event.description}</div>
            <div class="event-details" style="margin: 15px 0;">
                <p><strong>📅 Date:</strong> ${formatEventDate(event.date)}</p>
                <p><strong>📍 Venue:</strong> ${event.venue}</p>
                ${isPast ? '<p style="color: #e74c3c; font-weight: 600;">⚠️ This event has passed</p>' : '<p style="color: #27ae60; font-weight: 600;">✨ Upcoming Event</p>'}
            </div>
            <div class="event-footer">
                <span>Created by: <span class="posted-by">${event.createdBy} (${event.createdByRole.toUpperCase()})</span></span>
            </div>
        </div>
    `;
}

// Format event date
function formatEventDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        weekday: 'long',
        year: 'numeric', 
        month: 'long', 
        day: 'numeric'
    };
    return date.toLocaleDateString('en-US', options);
}