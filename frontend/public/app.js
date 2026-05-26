// API Configuration
const API_BASE_URL = 'http://localhost:3001/api';

// State
let sessionId = null;
let currentState = null;
let isWaitingForResponse = false;

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const optionsContainer = document.getElementById('optionsContainer');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const recommendationModal = document.getElementById('recommendationModal');
const closeModal = document.getElementById('closeModal');
const recommendationContent = document.getElementById('recommendationContent');

// Initialize chat on page load
window.addEventListener('DOMContentLoaded', initializeChat);

// Event listeners
sendButton.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !isWaitingForResponse) {
        sendMessage();
    }
});
closeModal.addEventListener('click', () => {
    recommendationModal.style.display = 'none';
});

// Initialize chat session
async function initializeChat() {
    try {
        showTypingIndicator();
        
        const response = await fetch(`${API_BASE_URL}/chat/init`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        
        if (data.success) {
            sessionId = data.sessionId;
            currentState = data.currentState;
            
            removeTypingIndicator();
            addBotMessage(data.botMessage);
            
            if (data.options) {
                showOptions(data.options);
            } else {
                enableInput();
            }
            
            updateProgress(data.progress || 0);
        } else {
            throw new Error(data.error || 'Failed to initialize chat');
        }
    } catch (error) {
        console.error('Error initializing chat:', error);
        removeTypingIndicator();
        addBotMessage('Sorry, I encountered an error. Please refresh the page to try again.');
    }
}

// Send user message
async function sendMessage() {
    const message = userInput.value.trim();
    
    if (!message || isWaitingForResponse || !sessionId) {
        return;
    }

    // Add user message to chat
    addUserMessage(message);
    userInput.value = '';
    disableInput();
    clearOptions();
    
    isWaitingForResponse = true;
    showTypingIndicator();

    try {
        const response = await fetch(`${API_BASE_URL}/chat/message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sessionId: sessionId,
                message: message
            })
        });

        const data = await response.json();
        
        removeTypingIndicator();
        
        if (data.success) {
            currentState = data.currentState;
            addBotMessage(data.botMessage);
            
            updateProgress(data.progress || 0);
            
            // Check if we need to generate recommendation
            if (data.currentState === 'generate_recommendation') {
                setTimeout(() => generateRecommendation(), 1500);
            } else if (data.options) {
                showOptions(data.options);
            } else {
                enableInput();
            }
        } else {
            addBotMessage(data.error || 'Sorry, I didn\'t understand that. Please try again.');
            
            if (data.options) {
                showOptions(data.options);
            } else {
                enableInput();
            }
        }
    } catch (error) {
        console.error('Error sending message:', error);
        removeTypingIndicator();
        addBotMessage('Sorry, I encountered an error. Please try again.');
        enableInput();
    } finally {
        isWaitingForResponse = false;
    }
}

// Generate recommendation
async function generateRecommendation() {
    showTypingIndicator();
    
    try {
        const response = await fetch(`${API_BASE_URL}/recommendation/${sessionId}`);
        const data = await response.json();
        
        removeTypingIndicator();
        
        if (data.success) {
            displayRecommendation(data.recommendation, data.customerProfile);
        } else {
            addBotMessage('Sorry, I couldn\'t generate a recommendation. Please try again.');
        }
    } catch (error) {
        console.error('Error generating recommendation:', error);
        removeTypingIndicator();
        addBotMessage('Sorry, I encountered an error generating your recommendation.');
    }
}

// Display recommendation in modal
function displayRecommendation(recommendation, profile) {
    const html = `
        <div class="recommendation-card">
            <div class="recommendation-header">
                <h2>🎉 ${recommendation.product}</h2>
                <span class="recommendation-badge">Confidence: ${recommendation.confidence}</span>
            </div>

            <div class="price-tag">
                <div class="price">${recommendation.estimatedPremium}</div>
                <div class="period">Annual: ${recommendation.annualPremium}</div>
            </div>

            <div class="recommendation-section">
                <h3>💡 Why This Plan?</h3>
                <ul>
                    ${recommendation.reasoning.map(reason => `<li>${reason}</li>`).join('')}
                </ul>
            </div>

            <div class="recommendation-section">
                <h3>✨ Key Features</h3>
                <ul>
                    ${recommendation.features.slice(0, 6).map(feature => `<li>${feature}</li>`).join('')}
                </ul>
            </div>

            <div class="recommendation-section">
                <h3>📊 Coverage Details</h3>
                <ul>
                    <li>Coverage Limit: ${typeof recommendation.coverageLimit === 'number' ? '$' + recommendation.coverageLimit.toLocaleString() : recommendation.coverageLimit}</li>
                    <li>Excess Amount: $${recommendation.excessAmount}</li>
                </ul>
            </div>

            ${recommendation.alternatives && recommendation.alternatives.length > 0 ? `
                <div class="alternatives">
                    <h3>🔄 Alternative Options</h3>
                    ${recommendation.alternatives.map(alt => `
                        <div class="alternative-item">
                            <strong>${alt.product}</strong> - ${alt.basePrice}<br>
                            <small>${alt.reason}</small>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;

    recommendationContent.innerHTML = html;
    recommendationModal.style.display = 'block';
    
    addBotMessage(`✅ I've prepared your personalized recommendation! Your best match is the **${recommendation.product}** at ${recommendation.estimatedPremium}. Click above to see the full details.`);
    
    updateProgress(100);
    progressText.textContent = 'Recommendation Complete! 🎉';
}

// UI Helper Functions
function addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';
    messageDiv.innerHTML = `
        <div class="message-bubble">${escapeHtml(message)}</div>
        <div class="message-avatar">👤</div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function addBotMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    messageDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-bubble">${formatMessage(message)}</div>
    `;
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot typing-indicator-message';
    typingDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-bubble">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

function removeTypingIndicator() {
    const typingIndicator = chatMessages.querySelector('.typing-indicator-message');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

function showOptions(options) {
    clearOptions();
    
    options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-button';
        button.textContent = option;
        button.addEventListener('click', () => selectOption(option));
        optionsContainer.appendChild(button);
    });
    
    disableInput();
}

function clearOptions() {
    optionsContainer.innerHTML = '';
}

function selectOption(option) {
    // Extract the value if it's a formatted option (e.g., "Low (Under $50,000)")
    let value = option;
    const match = option.match(/^(\w+)\s*\(/);
    if (match) {
        value = match[1];
    }
    
    userInput.value = value;
    sendMessage();
}

function enableInput() {
    userInput.disabled = false;
    sendButton.disabled = false;
    userInput.focus();
}

function disableInput() {
    userInput.disabled = true;
    sendButton.disabled = true;
}

function updateProgress(percentage) {
    progressFill.style.width = `${percentage}%`;
    
    if (percentage === 0) {
        progressText.textContent = 'Ready to start';
    } else if (percentage < 100) {
        progressText.textContent = `Progress: ${percentage}%`;
    } else {
        progressText.textContent = 'Complete! 🎉';
    }
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatMessage(message) {
    // Convert **text** to bold
    message = message.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Convert line breaks
    message = message.replace(/\n/g, '<br>');
    return message;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Close modal when clicking outside
window.addEventListener('click', (event) => {
    if (event.target === recommendationModal) {
        recommendationModal.style.display = 'none';
    }
});

// Made with Bob
