// ===== GROUP CHAT MODULE (Students & CR Only) =====

let chatRefreshInterval;
let currentChatUser = null;

// Initialize chat module when DOM is loaded
window.addEventListener('DOMContentLoaded', function() {
    // Wait a bit to ensure getCurrentUser is available
    setTimeout(initializeChat, 100);
});

function initializeChat() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Store current user for chat
    currentChatUser = currentUser;
    
    // Only initialize chat for students and CRs
    if (currentUser.role === 'student' || currentUser.role === 'cr') {
        setupChatHandlers();
        
        // Update online count initially
        updateOnlineCount();
        
        // Update online count periodically
        setInterval(updateOnlineCount, 5000);
    }
}

// Setup all chat event handlers
function setupChatHandlers() {
    // Setup chat form submission
    const chatForm = document.getElementById('chatForm');
    if (chatForm) {
        chatForm.addEventListener('submit', function(e) {
            e.preventDefault();
            sendMessage();
        });
    }
    
    // Monitor navigation to chat section
    const allNavLinks = document.querySelectorAll('.nav-link');
    allNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            
            if (section === 'chat') {
                // Entering chat section
                setTimeout(() => {
                    loadMessages();
                    startAutoRefresh();
                }, 100);
            } else {
                // Leaving chat section
                stopAutoRefresh();
            }
        });
    });
}

// Send a message
function sendMessage() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    
    const messageText = input.value.trim();
    
    if (!messageText) return;
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Create message object
    const message = {
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 9),
        text: messageText,
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentUser.role,
        timestamp: new Date().toISOString()
    };
    
    // Get existing messages
    let messages = [];
    try {
        messages = JSON.parse(localStorage.getItem('chatMessages')) || [];
    } catch (e) {
        console.error('Error reading messages:', e);
        messages = [];
    }
    
    messages.push(message);
    
    // Save messages
    try {
        localStorage.setItem('chatMessages', JSON.stringify(messages));
    } catch (e) {
        console.error('Error saving message:', e);
        alert('Failed to send message. Please try again.');
        return;
    }
    
    // Clear input
    input.value = '';
    
    // Reload messages
    loadMessages();
    
    // Scroll to bottom
    setTimeout(() => scrollToBottom(), 100);
}

// Load and display messages
function loadMessages() {
    const messagesContainer = document.getElementById('chatMessages');
    if (!messagesContainer) return;
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    let messages = [];
    try {
        messages = JSON.parse(localStorage.getItem('chatMessages')) || [];
    } catch (e) {
        console.error('Error loading messages:', e);
        messages = [];
    }
    
    // Filter messages - only show messages from students and CRs
    const filteredMessages = messages.filter(msg => 
        msg.senderRole === 'student' || msg.senderRole === 'cr'
    );
    
    if (filteredMessages.length === 0) {
       
       messagesContainer.innerHTML = `
    <div class="chat-empty">
        <div class="chat-empty-icon">
            <i data-lucide="message-circle" style="width: 80px; height: 80px; color: #ccc;"></i>
        </div>
        <h3>No messages yet</h3>
        <p>Start a conversation with your classmates!</p>
    </div>
`;

        // Re-initialize icons after updating HTML
        lucide.createIcons();
        return;
    }
    
    // Group messages by date
    const groupedMessages = groupMessagesByDate(filteredMessages);
    
    let messagesHTML = '';
    
    Object.keys(groupedMessages).forEach(date => {
        // Add date divider
        messagesHTML += `
            <div class="chat-date-divider">
                <span>${date}</span>
            </div>
        `;
        
        // Add messages for this date
        groupedMessages[date].forEach(message => {
            messagesHTML += createMessageBubble(message, currentUser);
        });
    });
    
    messagesContainer.innerHTML = messagesHTML;
}

// Group messages by date
function groupMessagesByDate(messages) {
    const grouped = {};
    
    messages.forEach(message => {
        const date = new Date(message.timestamp);
        const dateKey = formatMessageDate(date);
        
        if (!grouped[dateKey]) {
            grouped[dateKey] = [];
        }
        grouped[dateKey].push(message);
    });
    
    return grouped;
}

// Format date for message grouping
function formatMessageDate(date) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const dateStr = date.toDateString();
    const todayStr = today.toDateString();
    const yesterdayStr = yesterday.toDateString();
    
    if (dateStr === todayStr) {
        return 'Today';
    } else if (dateStr === yesterdayStr) {
        return 'Yesterday';
    } else {
        const options = { month: 'long', day: 'numeric' };
        if (date.getFullYear() !== today.getFullYear()) {
            options.year = 'numeric';
        }
        return date.toLocaleDateString('en-US', options);
    }
}

// Create message bubble HTML
function createMessageBubble(message, currentUser) {
    const isOwnMessage = message.senderId === currentUser.id;
    const time = formatMessageTime(message.timestamp);
    
    // Escape HTML to prevent XSS
    const safeText = escapeHtml(message.text);
    
    // Determine display name
    const displayName = isOwnMessage ? 'You' : escapeHtml(message.senderName);
    
    return `
        <div class="chat-message ${isOwnMessage ? 'own' : 'other'}">
            <div class="message-header">
                <span class="message-sender ${message.senderRole} ${isOwnMessage ? 'own-name' : ''}">${displayName}</span>
                <span class="message-role ${message.senderRole}">${message.senderRole === 'cr' ? 'CR' : 'Student'}</span>
            </div>
            <div class="message-bubble">
                ${safeText}
            </div>
            <div class="message-time">${time}</div>
        </div>
    `;
}

// Format message time
function formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const minutesStr = minutes < 10 ? '0' + minutes : minutes;
    
    return `${hours}:${minutesStr} ${ampm}`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}

// Scroll chat to bottom
function scrollToBottom() {
    const messagesContainer = document.getElementById('chatMessages');
    if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

// Auto-refresh messages every 2 seconds when chat is open
function startAutoRefresh() {
    // Clear any existing interval
    stopAutoRefresh();
    
    // Set new interval
    chatRefreshInterval = setInterval(() => {
        // Only refresh if chat section is active
        const chatSection = document.getElementById('chat');
        if (chatSection && chatSection.classList.contains('active')) {
            const messagesContainer = document.getElementById('chatMessages');
            if (!messagesContainer) return;
            
            const scrolledToBottom = messagesContainer.scrollHeight - messagesContainer.scrollTop <= messagesContainer.clientHeight + 100;
            
            loadMessages();
            
            // Only auto-scroll if user was already at bottom
            if (scrolledToBottom) {
                setTimeout(() => scrollToBottom(), 50);
            }
        } else {
            // Stop refresh if not in chat section
            stopAutoRefresh();
        }
    }, 2000);
}

// Stop auto-refresh
function stopAutoRefresh() {
    if (chatRefreshInterval) {
        clearInterval(chatRefreshInterval);
        chatRefreshInterval = null;
    }
}

// Update online users count
function updateOnlineCount() {
    const currentUser = getCurrentUser();
    if (!currentUser || (currentUser.role !== 'student' && currentUser.role !== 'cr')) {
        return;
    }
    
    const onlineUsersElement = document.getElementById('onlineUsers');
    if (!onlineUsersElement) return;
    
    // Get all users
    let users = [];
    try {
        users = JSON.parse(localStorage.getItem('users')) || [];
    } catch (e) {
        users = [];
    }
    
    const studentAndCRCount = users.filter(u => u.role === 'student' || u.role === 'cr').length;
    
    if (studentAndCRCount > 1) {
        onlineUsersElement.textContent = `${studentAndCRCount} members`;
    } else {
        onlineUsersElement.textContent = 'You are online';
    }
}