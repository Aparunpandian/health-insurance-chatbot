/**
 * Recommendation Service
 * Applies business rules and scoring logic to recommend health insurance products
 */

const productsData = require('../config/products.json');
const Product = require('../models/Product');

class RecommendationService {
  constructor() {
    // Load products from configuration
    this.products = productsData.products.map(p => 
      new Product(p.id, p.name, p.tier, p.basePrice, p.features, p.targetAudience, p.description)
    );
  }

  /**
   * Generate product recommendation based on customer profile
   * @param {Object} customer - Customer object with all details
   * @returns {Object} Recommendation with product, score, reasoning, and alternatives
   */
  generateRecommendation(customer) {
    // Calculate scores for each product
    const scores = this.calculateScores(customer);
    
    // Get the highest scoring product
    const recommendedProduct = this.getHighestScoringProduct(scores);
    
    // Get product details
    const productDetails = this.products.find(p => p.id === recommendedProduct.id);
    
    // Generate reasoning
    const reasoning = this.generateReasoning(customer, recommendedProduct.id);
    
    // Calculate premium
    const estimatedPremium = productDetails.calculatePremium(customer);
    
    // Get alternatives
    const alternatives = this.getAlternatives(scores, recommendedProduct.id);
    
    return {
      product: productDetails.name,
      productId: productDetails.id,
      score: recommendedProduct.score,
      reasoning: reasoning,
      features: productDetails.features,
      estimatedPremium: `$${estimatedPremium}/month`,
      annualPremium: `$${estimatedPremium * 12}/year`,
      coverageLimit: productDetails.coverageLimit,
      excessAmount: productDetails.excessAmount,
      alternatives: alternatives,
      confidence: this.calculateConfidence(recommendedProduct.score)
    };
  }

  /**
   * Calculate scores for all products based on customer profile
   * @param {Object} customer - Customer object
   * @returns {Object} Scores for each product
   */
  calculateScores(customer) {
    const scores = {
      basic: 0,
      bronze: 0,
      silver: 0,
      gold: 0
    };

    // Age-based scoring
    if (customer.age < 30) {
      scores.basic += 30;
      scores.bronze += 20;
      scores.silver += 10;
      scores.gold += 5;
    } else if (customer.age >= 30 && customer.age < 50) {
      scores.basic += 10;
      scores.bronze += 25;
      scores.silver += 30;
      scores.gold += 20;
    } else if (customer.age >= 50 && customer.age < 65) {
      scores.basic += 5;
      scores.bronze += 15;
      scores.silver += 30;
      scores.gold += 35;
    } else {
      // 65+
      scores.silver += 20;
      scores.gold += 50;
    }

    // Relationship status and dependents scoring
    if (customer.relationshipStatus === 'single') {
      scores.basic += 25;
      scores.bronze += 30;
      scores.silver += 15;
      scores.gold += 10;
    } else if (customer.relationshipStatus === 'couple') {
      scores.bronze += 25;
      scores.silver += 30;
      scores.gold += 20;
    } else if (customer.relationshipStatus === 'family') {
      scores.silver += 40;
      scores.gold += 50;
      
      // Additional scoring for dependents
      if (customer.dependents > 0) {
        scores.silver += customer.dependents * 5;
        scores.gold += customer.dependents * 8;
      }
    }

    // Income-based scoring
    if (customer.income === 'low') {
      scores.basic += 40;
      scores.bronze += 20;
      scores.silver += 10;
      scores.gold += 5;
    } else if (customer.income === 'medium') {
      scores.basic += 15;
      scores.bronze += 30;
      scores.silver += 35;
      scores.gold += 20;
    } else if (customer.income === 'high') {
      scores.bronze += 15;
      scores.silver += 25;
      scores.gold += 60;
    }

    // Budget-based scoring
    if (customer.budget === 'low') {
      scores.basic += 50;
      scores.bronze += 25;
      scores.silver += 10;
      scores.gold += 5;
    } else if (customer.budget === 'medium') {
      scores.basic += 10;
      scores.bronze += 35;
      scores.silver += 40;
      scores.gold += 15;
    } else if (customer.budget === 'high') {
      scores.bronze += 10;
      scores.silver += 30;
      scores.gold += 60;
    }

    // Health needs scoring
    if (customer.healthNeeds === 'basic') {
      scores.basic += 45;
      scores.bronze += 30;
      scores.silver += 15;
      scores.gold += 10;
    } else if (customer.healthNeeds === 'medium') {
      scores.basic += 10;
      scores.bronze += 30;
      scores.silver += 40;
      scores.gold += 25;
    } else if (customer.healthNeeds === 'premium') {
      scores.bronze += 10;
      scores.silver += 30;
      scores.gold += 60;
    }

    // Existing insurance bonus (loyalty consideration)
    if (customer.existingInsurance) {
      // Slight boost to higher tiers for existing customers
      scores.bronze += 5;
      scores.silver += 8;
      scores.gold += 10;
    }

    // Location-based adjustments (some states have different healthcare costs)
    const highCostStates = ['NSW', 'VIC', 'ACT'];
    if (highCostStates.includes(customer.location)) {
      scores.silver += 5;
      scores.gold += 5;
    }

    return scores;
  }

  /**
   * Get the product with the highest score
   * @param {Object} scores - Scores object
   * @returns {Object} Product ID and score
   */
  getHighestScoringProduct(scores) {
    let maxScore = 0;
    let recommendedId = 'basic';

    for (const [id, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        recommendedId = id;
      }
    }

    return { id: recommendedId, score: maxScore };
  }

  /**
   * Generate reasoning for the recommendation
   * @param {Object} customer - Customer object
   * @param {string} productId - Recommended product ID
   * @returns {Array} Array of reasoning strings
   */
  generateReasoning(customer, productId) {
    const reasoning = [];

    // Age-based reasoning
    if (customer.age < 30) {
      reasoning.push(`At ${customer.age} years old, you're in a healthy age group with lower healthcare needs.`);
    } else if (customer.age >= 30 && customer.age < 50) {
      reasoning.push(`Your age group (${customer.age}) benefits from comprehensive coverage as health needs increase.`);
    } else if (customer.age >= 50) {
      reasoning.push(`At ${customer.age}, comprehensive coverage is important for age-related health concerns.`);
    }

    // Family status reasoning
    if (customer.relationshipStatus === 'family' && customer.dependents > 0) {
      reasoning.push(`With ${customer.dependents} dependent(s), family coverage provides essential protection for your loved ones.`);
    } else if (customer.relationshipStatus === 'couple') {
      reasoning.push(`As a couple, you benefit from shared coverage and partner benefits.`);
    } else {
      reasoning.push(`Individual coverage is tailored to your personal health needs.`);
    }

    // Health needs reasoning
    if (customer.healthNeeds === 'premium') {
      reasoning.push(`Your premium health needs require comprehensive coverage with extensive benefits.`);
    } else if (customer.healthNeeds === 'medium') {
      reasoning.push(`Medium health needs are well-matched with balanced coverage options.`);
    } else {
      reasoning.push(`Basic health needs can be effectively covered with essential benefits.`);
    }

    // Budget reasoning
    if (customer.budget === 'low') {
      reasoning.push(`This plan fits within your budget while providing essential coverage.`);
    } else if (customer.budget === 'high') {
      reasoning.push(`Your budget allows for premium coverage with maximum benefits.`);
    }

    // Income reasoning
    if (customer.income === 'high' && productId === 'gold') {
      reasoning.push(`Your income level supports premium coverage with tax benefits.`);
    }

    // Existing insurance
    if (customer.existingInsurance) {
      reasoning.push(`As an existing insurance holder, you may qualify for loyalty benefits and reduced waiting periods.`);
    }

    return reasoning;
  }

  /**
   * Get alternative product recommendations
   * @param {Object} scores - All product scores
   * @param {string} recommendedId - ID of recommended product
   * @returns {Array} Array of alternative products
   */
  getAlternatives(scores, recommendedId) {
    const alternatives = [];
    const sortedProducts = Object.entries(scores)
      .filter(([id]) => id !== recommendedId)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 2);

    for (const [id, score] of sortedProducts) {
      const product = this.products.find(p => p.id === id);
      let reason = '';

      if (product.tier > this.products.find(p => p.id === recommendedId).tier) {
        reason = 'For more comprehensive coverage and additional benefits';
      } else {
        reason = 'For a more budget-friendly option with essential coverage';
      }

      alternatives.push({
        product: product.name,
        productId: id,
        reason: reason,
        basePrice: `$${product.basePrice}/month`
      });
    }

    return alternatives;
  }

  /**
   * Calculate confidence level of recommendation
   * @param {number} score - Recommendation score
   * @returns {string} Confidence level
   */
  calculateConfidence(score) {
    if (score >= 150) return 'Very High';
    if (score >= 120) return 'High';
    if (score >= 90) return 'Medium';
    return 'Low';
  }

  /**
   * Get all available products
   * @returns {Array} Array of all products
   */
  getAllProducts() {
    return this.products.map(p => p.toJSON());
  }
}

module.exports = new RecommendationService();

// Made with Bob
