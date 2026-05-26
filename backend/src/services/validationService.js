/**
 * Validation Service
 * Validates user inputs for the chatbot
 */

const AUSTRALIAN_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
const INCOME_LEVELS = ['low', 'medium', 'high'];
const RELATIONSHIP_STATUSES = ['single', 'couple', 'family'];
const HEALTH_NEEDS = ['basic', 'medium', 'premium'];
const BUDGET_LEVELS = ['low', 'medium', 'high'];

class ValidationService {
  /**
   * Validate age input
   * @param {string|number} input - User input
   * @returns {Object} { valid: boolean, value: number|null, error: string|null }
   */
  static validateAge(input) {
    const age = parseInt(input);
    
    if (isNaN(age)) {
      return { valid: false, value: null, error: 'Please enter a valid number for age.' };
    }
    
    if (age < 18) {
      return { valid: false, value: null, error: 'You must be at least 18 years old to apply.' };
    }
    
    if (age > 120) {
      return { valid: false, value: null, error: 'Please enter a valid age.' };
    }
    
    return { valid: true, value: age, error: null };
  }

  /**
   * Validate gender input
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: string|null, error: string|null }
   */
  static validateGender(input) {
    const gender = input.toLowerCase().trim();
    const validGenders = ['male', 'female', 'other', 'prefer not to say'];
    
    if (validGenders.includes(gender)) {
      return { valid: true, value: gender, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: 'Please select: Male, Female, Other, or Prefer not to say.' 
    };
  }

  /**
   * Validate Australian state
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: string|null, error: string|null }
   */
  static validateLocation(input) {
    const location = input.toUpperCase().trim();
    
    if (AUSTRALIAN_STATES.includes(location)) {
      return { valid: true, value: location, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: `Please enter a valid Australian state: ${AUSTRALIAN_STATES.join(', ')}.` 
    };
  }

  /**
   * Validate income level
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: string|null, error: string|null }
   */
  static validateIncome(input) {
    const income = input.toLowerCase().trim();
    
    if (INCOME_LEVELS.includes(income)) {
      return { valid: true, value: income, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: 'Please select: low, medium, or high.' 
    };
  }

  /**
   * Validate relationship status
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: string|null, error: string|null }
   */
  static validateRelationshipStatus(input) {
    const status = input.toLowerCase().trim();
    
    if (RELATIONSHIP_STATUSES.includes(status)) {
      return { valid: true, value: status, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: 'Please select: single, couple, or family.' 
    };
  }

  /**
   * Validate number of dependents
   * @param {string|number} input - User input
   * @returns {Object} { valid: boolean, value: number|null, error: string|null }
   */
  static validateDependents(input) {
    const dependents = parseInt(input);
    
    if (isNaN(dependents)) {
      return { valid: false, value: null, error: 'Please enter a valid number.' };
    }
    
    if (dependents < 0) {
      return { valid: false, value: null, error: 'Number of dependents cannot be negative.' };
    }
    
    if (dependents > 20) {
      return { valid: false, value: null, error: 'Please enter a reasonable number of dependents.' };
    }
    
    return { valid: true, value: dependents, error: null };
  }

  /**
   * Validate health needs
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: string|null, error: string|null }
   */
  static validateHealthNeeds(input) {
    const needs = input.toLowerCase().trim();
    
    if (HEALTH_NEEDS.includes(needs)) {
      return { valid: true, value: needs, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: 'Please select: basic, medium, or premium.' 
    };
  }

  /**
   * Validate existing insurance
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: boolean|null, error: string|null }
   */
  static validateExistingInsurance(input) {
    const answer = input.toLowerCase().trim();
    
    if (answer === 'yes' || answer === 'y' || answer === 'true') {
      return { valid: true, value: true, error: null };
    }
    
    if (answer === 'no' || answer === 'n' || answer === 'false') {
      return { valid: true, value: false, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: 'Please answer: yes or no.' 
    };
  }

  /**
   * Validate budget level
   * @param {string} input - User input
   * @returns {Object} { valid: boolean, value: string|null, error: string|null }
   */
  static validateBudget(input) {
    const budget = input.toLowerCase().trim();
    
    if (BUDGET_LEVELS.includes(budget)) {
      return { valid: true, value: budget, error: null };
    }
    
    return { 
      valid: false, 
      value: null, 
      error: 'Please select: low, medium, or high.' 
    };
  }
}

module.exports = ValidationService;

// Made with Bob
