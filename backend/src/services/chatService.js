/**
 * Chat Service
 * Manages the conversational flow of the chatbot
 */

const { CONVERSATION_STATES } = require('../models/Conversation');
const ValidationService = require('./validationService');

class ChatService {
  /**
   * Get the bot's message for the current conversation state
   * @param {string} state - Current conversation state
   * @param {Object} customer - Customer object (optional, for personalization)
   * @returns {Object} Bot message with options
   */
  getBotMessage(state, customer = null) {
    const messages = {
      [CONVERSATION_STATES.WELCOME]: {
        message: "👋 Welcome to Health Insurance Advisor! I'm here to help you find the perfect health insurance plan.\n\nI'll ask you a few questions to understand your needs and recommend the best coverage for you.\n\nLet's get started! What is your age?",
        options: null,
        inputType: 'number'
      },
      [CONVERSATION_STATES.ASK_AGE]: {
        message: "What is your age?",
        options: null,
        inputType: 'number'
      },
      [CONVERSATION_STATES.ASK_GENDER]: {
        message: "What is your gender? (This helps us provide more accurate recommendations)",
        options: ['Male', 'Female', 'Other', 'Prefer not to say'],
        inputType: 'select'
      },
      [CONVERSATION_STATES.ASK_LOCATION]: {
        message: "Which Australian state do you live in?",
        options: ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'],
        inputType: 'select'
      },
      [CONVERSATION_STATES.ASK_INCOME]: {
        message: "What is your income range?",
        options: ['Low (Under $50,000)', 'Medium ($50,000 - $100,000)', 'High (Over $100,000)'],
        inputType: 'select',
        values: ['low', 'medium', 'high']
      },
      [CONVERSATION_STATES.ASK_RELATIONSHIP]: {
        message: "What is your relationship status?",
        options: ['Single', 'Couple', 'Family'],
        inputType: 'select',
        values: ['single', 'couple', 'family']
      },
      [CONVERSATION_STATES.ASK_DEPENDENTS]: {
        message: customer && customer.relationshipStatus === 'single' 
          ? "How many dependents do you have? (Enter 0 if none)"
          : "How many dependents do you have?",
        options: null,
        inputType: 'number'
      },
      [CONVERSATION_STATES.ASK_HEALTH_NEEDS]: {
        message: "What level of health coverage do you need?",
        options: [
          'Basic (Emergency and essential care)',
          'Medium (Regular check-ups and specialist visits)',
          'Premium (Comprehensive coverage including dental, optical, and alternative therapies)'
        ],
        inputType: 'select',
        values: ['basic', 'medium', 'premium']
      },
      [CONVERSATION_STATES.ASK_EXISTING_INSURANCE]: {
        message: "Do you currently have health insurance?",
        options: ['Yes', 'No'],
        inputType: 'select',
        values: ['yes', 'no']
      },
      [CONVERSATION_STATES.ASK_BUDGET]: {
        message: "What is your monthly budget for health insurance?",
        options: [
          'Low (Under $100/month)',
          'Medium ($100 - $200/month)',
          'High (Over $200/month)'
        ],
        inputType: 'select',
        values: ['low', 'medium', 'high']
      },
      [CONVERSATION_STATES.GENERATE_RECOMMENDATION]: {
        message: "🎉 Great! I have all the information I need. Let me analyze your profile and find the best health insurance plan for you...",
        options: null,
        inputType: null
      },
      [CONVERSATION_STATES.COMPLETE]: {
        message: "Thank you for using Health Insurance Advisor! Your recommendation is ready.",
        options: null,
        inputType: null
      }
    };

    return messages[state] || messages[CONVERSATION_STATES.WELCOME];
  }

  /**
   * Process user input and update customer data
   * @param {Object} session - Session object
   * @param {string} userInput - User's input
   * @returns {Object} Result with validation status and next message
   */
  processInput(session, userInput) {
    const { conversation, customer } = session;
    const currentState = conversation.getState();

    // Add user message to conversation
    conversation.addMessage('user', userInput);

    // Validate and process input based on current state
    let validation;
    let nextState = currentState;

    switch (currentState) {
      case CONVERSATION_STATES.WELCOME:
      case CONVERSATION_STATES.ASK_AGE:
        validation = ValidationService.validateAge(userInput);
        if (validation.valid) {
          customer.age = validation.value;
          nextState = CONVERSATION_STATES.ASK_GENDER;
        }
        break;

      case CONVERSATION_STATES.ASK_GENDER:
        validation = ValidationService.validateGender(userInput);
        if (validation.valid) {
          customer.gender = validation.value;
          nextState = CONVERSATION_STATES.ASK_LOCATION;
        }
        break;

      case CONVERSATION_STATES.ASK_LOCATION:
        validation = ValidationService.validateLocation(userInput);
        if (validation.valid) {
          customer.location = validation.value;
          nextState = CONVERSATION_STATES.ASK_INCOME;
        }
        break;

      case CONVERSATION_STATES.ASK_INCOME:
        validation = ValidationService.validateIncome(userInput);
        if (validation.valid) {
          customer.income = validation.value;
          nextState = CONVERSATION_STATES.ASK_RELATIONSHIP;
        }
        break;

      case CONVERSATION_STATES.ASK_RELATIONSHIP:
        validation = ValidationService.validateRelationshipStatus(userInput);
        if (validation.valid) {
          customer.relationshipStatus = validation.value;
          nextState = CONVERSATION_STATES.ASK_DEPENDENTS;
        }
        break;

      case CONVERSATION_STATES.ASK_DEPENDENTS:
        validation = ValidationService.validateDependents(userInput);
        if (validation.valid) {
          customer.dependents = validation.value;
          nextState = CONVERSATION_STATES.ASK_HEALTH_NEEDS;
        }
        break;

      case CONVERSATION_STATES.ASK_HEALTH_NEEDS:
        validation = ValidationService.validateHealthNeeds(userInput);
        if (validation.valid) {
          customer.healthNeeds = validation.value;
          nextState = CONVERSATION_STATES.ASK_EXISTING_INSURANCE;
        }
        break;

      case CONVERSATION_STATES.ASK_EXISTING_INSURANCE:
        validation = ValidationService.validateExistingInsurance(userInput);
        if (validation.valid) {
          customer.existingInsurance = validation.value;
          nextState = CONVERSATION_STATES.ASK_BUDGET;
        }
        break;

      case CONVERSATION_STATES.ASK_BUDGET:
        validation = ValidationService.validateBudget(userInput);
        if (validation.valid) {
          customer.budget = validation.value;
          nextState = CONVERSATION_STATES.GENERATE_RECOMMENDATION;
        }
        break;

      default:
        validation = { valid: false, error: 'Invalid conversation state' };
    }

    // If validation failed, return error
    if (!validation.valid) {
      const errorMessage = validation.error || 'Invalid input. Please try again.';
      conversation.addMessage('bot', errorMessage);
      
      return {
        success: false,
        error: errorMessage,
        botMessage: errorMessage,
        currentState: currentState,
        progress: conversation.getProgress(),
        options: this.getBotMessage(currentState, customer).options
      };
    }

    // Update conversation state
    conversation.setState(nextState);

    // Get next bot message
    const botMessageData = this.getBotMessage(nextState, customer);
    conversation.addMessage('bot', botMessageData.message);

    return {
      success: true,
      botMessage: botMessageData.message,
      currentState: nextState,
      progress: conversation.getProgress(),
      options: botMessageData.options,
      inputType: botMessageData.inputType,
      isComplete: customer.isComplete()
    };
  }

  /**
   * Initialize a new conversation
   * @param {Object} session - Session object
   * @returns {Object} Welcome message
   */
  initializeConversation(session) {
    const { conversation } = session;
    const welcomeMessage = this.getBotMessage(CONVERSATION_STATES.WELCOME);
    
    conversation.addMessage('bot', welcomeMessage.message);
    
    return {
      botMessage: welcomeMessage.message,
      currentState: CONVERSATION_STATES.WELCOME,
      progress: 0,
      options: welcomeMessage.options,
      inputType: welcomeMessage.inputType
    };
  }

  /**
   * Get a summary of collected customer information
   * @param {Object} customer - Customer object
   * @returns {string} Formatted summary
   */
  getCustomerSummary(customer) {
    return `
📋 Your Profile Summary:
• Age: ${customer.age}
• Gender: ${customer.gender || 'Not specified'}
• Location: ${customer.location}
• Income: ${customer.income}
• Status: ${customer.relationshipStatus}
• Dependents: ${customer.dependents}
• Health Needs: ${customer.healthNeeds}
• Existing Insurance: ${customer.existingInsurance ? 'Yes' : 'No'}
• Budget: ${customer.budget}
    `.trim();
  }
}

module.exports = new ChatService();

// Made with Bob
