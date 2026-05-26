/**
 * Customer Model
 * Represents a customer's profile for health insurance recommendation
 */
class Customer {
  constructor() {
    this.age = null;
    this.gender = null;
    this.location = null; // Australian state
    this.income = null; // 'low' | 'medium' | 'high'
    this.relationshipStatus = null; // 'single' | 'couple' | 'family'
    this.dependents = 0;
    this.healthNeeds = null; // 'basic' | 'medium' | 'premium'
    this.existingInsurance = null; // boolean
    this.budget = null; // 'low' | 'medium' | 'high'
  }

  /**
   * Check if all required fields are filled
   * @returns {boolean}
   */
  isComplete() {
    return (
      this.age !== null &&
      this.location !== null &&
      this.income !== null &&
      this.relationshipStatus !== null &&
      this.healthNeeds !== null &&
      this.existingInsurance !== null &&
      this.budget !== null
    );
  }

  /**
   * Get completion percentage
   * @returns {number} Percentage of completed fields
   */
  getCompletionPercentage() {
    const requiredFields = [
      'age',
      'location',
      'income',
      'relationshipStatus',
      'healthNeeds',
      'existingInsurance',
      'budget'
    ];
    
    const completedFields = requiredFields.filter(field => this[field] !== null).length;
    return Math.round((completedFields / requiredFields.length) * 100);
  }

  /**
   * Convert to plain object
   * @returns {Object}
   */
  toJSON() {
    return {
      age: this.age,
      gender: this.gender,
      location: this.location,
      income: this.income,
      relationshipStatus: this.relationshipStatus,
      dependents: this.dependents,
      healthNeeds: this.healthNeeds,
      existingInsurance: this.existingInsurance,
      budget: this.budget
    };
  }
}

module.exports = Customer;

// Made with Bob
