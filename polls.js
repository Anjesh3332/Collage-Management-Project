// ===== POLLS MODULE =====

// Initialize polls module
document.addEventListener('DOMContentLoaded', function() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Show add button only for CRs
    if (currentUser.role === 'cr') {
        document.getElementById('pollActions').innerHTML = 
            '<button id="addPollBtn">➕ Create Poll</button>';
        
        // Setup add poll functionality
        document.getElementById('addPollBtn').addEventListener('click', openAddPollModal);
    }
    
    // Setup add poll form
    setupAddPollForm();
    
    // Load and display polls
    loadPolls();
});

// Open add poll modal
function openAddPollModal() {
    const modal = document.getElementById('addPollModal');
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
    
    // Setup add option button
    document.getElementById('addOptionBtn').onclick = function() {
        const container = document.getElementById('pollOptionsContainer');
        const optionCount = container.querySelectorAll('.poll-option-input').length;
        const newOption = document.createElement('input');
        newOption.type = 'text';
        newOption.className = 'poll-option-input';
        newOption.placeholder = `Option ${optionCount + 1}`;
        newOption.required = true;
        container.appendChild(newOption);
    };
}

// Setup add poll form submission
function setupAddPollForm() {
    const form = document.getElementById('addPollForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const currentUser = getCurrentUser();
        const question = document.getElementById('pollQuestion').value.trim();
        const optionInputs = document.querySelectorAll('.poll-option-input');
        
        // Collect options
        const options = [];
        optionInputs.forEach(input => {
            const value = input.value.trim();
            if (value) {
                options.push({
                    text: value,
                    votes: 0,
                    voters: []
                });
            }
        });
        
        if (!question) {
            alert('Please enter a question!');
            return;
        }
        
        if (options.length < 2) {
            alert('Please add at least 2 options!');
            return;
        }
        
        // Create poll object
        const poll = {
            id: Date.now().toString(),
            question: question,
            options: options,
            createdBy: currentUser.name,
            createdAt: new Date().toISOString(),
            userId: currentUser.id,
            totalVotes: 0
        };
        
        // Save poll
        const polls = JSON.parse(localStorage.getItem('polls')) || [];
        polls.push(poll);
        localStorage.setItem('polls', JSON.stringify(polls));
        
        // Close modal and reset form
        document.getElementById('addPollModal').classList.remove('active');
        form.reset();
        
        // Reset options to default 2
        const container = document.getElementById('pollOptionsContainer');
        container.innerHTML = `
            <input type="text" class="poll-option-input" placeholder="Option 1" required>
            <input type="text" class="poll-option-input" placeholder="Option 2" required>
        `;
        
        // Reload polls
        loadPolls();
        
        // Update dashboard stats
        loadDashboardStats(currentUser);
    });
}

// Load and display polls
function loadPolls() {
    const pollsContainer = document.getElementById('pollsList');
    const polls = JSON.parse(localStorage.getItem('polls')) || [];
    const currentUser = getCurrentUser();
    
    if (polls.length === 0) {
        pollsContainer.innerHTML = '<p style="color: #999; text-align: center; padding: 40px;">No polls available.</p>';
        return;
    }
    
    // Sort by date (newest first)
    polls.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    let pollsHTML = '';
    polls.forEach(poll => {
        pollsHTML += createPollCard(poll, currentUser);
    });
    
    pollsContainer.innerHTML = pollsHTML;
    
    // Setup voting functionality
    setupPollVoting();
}

// Create poll card HTML
function createPollCard(poll, currentUser) {
    // Check if user has already voted
    const hasVoted = poll.options.some(option => 
        option.voters.includes(currentUser.id)
    );
    
    let optionsHTML = '';
    poll.options.forEach((option, index) => {
        const percentage = poll.totalVotes > 0 
            ? Math.round((option.votes / poll.totalVotes) * 100) 
            : 0;
        
        optionsHTML += `
            <div class="poll-option ${hasVoted ? 'voted' : ''}" 
                 data-poll-id="${poll.id}" 
                 data-option-index="${index}">
                <div class="poll-option-text">
                    <span>${option.text}</span>
                    ${hasVoted ? `<span class="poll-votes">${percentage}% (${option.votes} votes)</span>` : ''}
                </div>
                ${hasVoted ? `
                    <div class="poll-bar-container">
                        <div class="poll-bar" style="width: ${percentage}%"></div>
                    </div>
                ` : ''}
            </div>
        `;
    });
    
    return `
        <div class="poll-card">
            <div class="poll-question">${poll.question}</div>
            <div class="poll-options">
                ${optionsHTML}
            </div>
            <div class="poll-footer">
                <span>Created by: <span class="posted-by">${poll.createdBy}</span></span>
                <span>${poll.totalVotes} total votes</span>
                <span>${formatDate(poll.createdAt)}</span>
            </div>
        </div>
    `;
}

// Setup poll voting functionality
function setupPollVoting() {
    const currentUser = getCurrentUser();
    
    // Only students can vote
    if (currentUser.role !== 'student') {
        return;
    }
    
    const pollOptions = document.querySelectorAll('.poll-option:not(.voted)');
    
    pollOptions.forEach(option => {
        option.addEventListener('click', function() {
            const pollId = this.getAttribute('data-poll-id');
            const optionIndex = parseInt(this.getAttribute('data-option-index'));
            
            votePoll(pollId, optionIndex, currentUser);
        });
    });
}

// Vote on a poll
function votePoll(pollId, optionIndex, currentUser) {
    const polls = JSON.parse(localStorage.getItem('polls')) || [];
    const pollIndex = polls.findIndex(p => p.id === pollId);
    
    if (pollIndex === -1) return;
    
    const poll = polls[pollIndex];
    
    // Check if user already voted
    const hasVoted = poll.options.some(option => 
        option.voters.includes(currentUser.id)
    );
    
    if (hasVoted) {
        alert('You have already voted in this poll!');
        return;
    }
    
    // Add vote
    poll.options[optionIndex].votes++;
    poll.options[optionIndex].voters.push(currentUser.id);
    poll.totalVotes++;
    
    // Save updated polls
    polls[pollIndex] = poll;
    localStorage.setItem('polls', JSON.stringify(polls));
    
    // Reload polls to show results
    loadPolls();
}