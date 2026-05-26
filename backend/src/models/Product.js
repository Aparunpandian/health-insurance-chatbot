/**
 * Product Model
 * Represents a health insurance product
 */
class Product {
  constructor(id, name, tier, basePrice, features, targetAudience, description) {
    this.id = id;
    this.name = name;
    this.tier = tier; // 1-4 (Basic, Bronze, Silver, Gold)
    this.basePrice = basePrice; // Monthly premium in AUD
    this.features = features || [];
    this.targetAudience = targetAudience || [];
    this.description = description || '';
  }

  /**
   * Calculate premium based on customer profile
   * @param {Object} customer - Customer object
   * @returns {number} Calculated monthly premium
   */
  calculatePremium(customer) {
    let premium = this.basePrice;

    // Age adjustments
    if (customer.age > 65) {
      premium *= 1.5;
    } else if (customer.age > 50) {
      premium *= 1.3;
    } else if (customer.age < 30) {
      premium *= 0.9;
    }

    // Family adjustments
    if (customer.relationshipStatus === 'family') {
      premium *= 1.2;
      premium += customer.dependents * 30; // $30 per dependent
    } else if (customer.relationshipStatus === 'couple') {
      premium *= 1.15;
    }

    // Existing insurance discount
    if (customer.existingInsurance) {
      premium *= 0.95; // 5% loyalty discount
    }

    return Math.round(premium);
  }

  /**
   * Convert to plain object
   * @returns {Object}
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      tier: this.tier,
      basePrice: this.basePrice,
      features: this.features,
      targetAudience: this.targetAudience,
      description: this.description
    };
  }
}

module.exports = Product;

// Made with Bob
