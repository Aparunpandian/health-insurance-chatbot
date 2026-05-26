/**
 * Conversation Model
 * Manages the state and flow of the chatbot conversation
 */

const CONVERSATION_STATES = {
  WELCOME: 'welcome',
  ASK_AGE: 'ask_age',
  ASK_GENDER: 'ask_gender',
  ASK_LOCATION: 'ask_location',
  ASK_INCOME: 'ask_income',
  ASK_RELATIONSHIP: 'ask_relationship',
  ASK_DEPENDENTS: 'ask_dependents',
  ASK_HEALTH_NEEDS: 'ask_health_needs',
  ASK_EXISTING_INSURANCE: 'ask_existing_insurance',
  ASK_BUDGET: 'ask_budget',
  GENERATE_RECOMMENDATION: 'generate_recommendation',
  COMPLETE: 'complete'
};

class Conversation {
  constructor(sessionId) {
    this.sessionId = sessionId;
    this.currentState = CONVERSATION_STATES.WELCOME;
    this.messages = [];
    this.createdAt = new Date();
    this.lastActivity = new Date();
  }

  /**
   * Add a message to the conversation history
   * @param {string} sender - 'user' or 'bot'
   * @param {string} message - The message content
   */
  addMessage(sender, message) {
    this.messages.push({
      sender,
      message,
      timestamp: new Date()
    });
    this.lastActivity = new Date();
  }

  /**
   * Move to the next state in the conversation flow
   */
  nextState() {
    const stateOrder = Object.values(CONVERSATION_STATES);
    const currentIndex = stateOrder.indexOf(this.currentState);
    
    if (currentIndex < stateOrder.length - 1) {
      this.currentState = stateOrder[currentIndex + 1];
    }
    
    this.lastActivity = new Date();
  }

  /**
   * Set a specific state
   * @param {string} state - The state to set
   */
  setState(state) {
    if (Object.values(CONVERSATION_STATES).includes(state)) {
      this.currentState = state;
      this.lastActivity = new Date();
    }
  }

  /**
   * Get the current state
   * @returns {string}
   */
  getState() {
    return this.currentState;
  }

  /**
   * Check if conversation is complete
   * @returns {boolean}
   */
  isComplete() {
    return this.currentState === CONVERSATION_STATES.COMPLETE;
  }

  /**
   * Get conversation progress percentage
   * @returns {number}
   */
  getProgress() {
    const stateOrder = Object.values(CONVERSATION_STATES);
    const currentIndex = stateOrder.indexOf(this.currentState);
    return Math.round((currentIndex / (stateOrder.length - 1)) * 100);
  }

  /**
   * Convert to plain object
   * @returns {Object}
   */
  toJSON() {
    return {
      sessionId: this.sessionId,
      currentState: this.currentState,
      messages: this.messages,
      createdAt: this.createdAt,
      lastActivity: this.lastActivity,
      progress: this.getProgress()
    };
  }
}

module.exports = { Conversation, CONVERSATION_STATES };

// Made with Bob
